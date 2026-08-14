-- Giỏ hàng
create table cart_items (
  id bigint generated always as identity primary key,
  customer_id uuid not null references customers(id) on delete cascade,
  product_id bigint not null references products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique (customer_id, product_id)
);

alter table cart_items enable row level security;

create policy "Users manage own cart"
on cart_items for all
using (auth.uid() = customer_id)
with check (auth.uid() = customer_id);

-- Checkout: gộp cart_items thành 1 order + order_items, xoá cart, atomic.
create or replace function public.checkout()
returns bigint
language plpgsql
security definer
as $$
declare
  v_customer_id uuid := auth.uid();
  v_order_id bigint;
  v_total numeric(10,2);
begin
  -- Lock the customer's cart rows first so a concurrent checkout() call
  -- blocks until this transaction commits (and then finds an empty cart,
  -- safely hitting the "Cart is empty" exception below) instead of racing
  -- to both read the same cart and create duplicate orders.
  perform 1 from cart_items where customer_id = v_customer_id for update;

  select coalesce(sum(p.price * c.quantity), 0) into v_total
  from cart_items c join products p on p.id = c.product_id
  where c.customer_id = v_customer_id;

  if v_total = 0 then
    raise exception 'Cart is empty';
  end if;

  insert into orders (customer_id, status, total)
  values (v_customer_id, 'pending', v_total)
  returning id into v_order_id;

  insert into order_items (order_id, product_id, quantity, unit_price)
  select v_order_id, c.product_id, c.quantity, p.price
  from cart_items c join products p on p.id = c.product_id
  where c.customer_id = v_customer_id;

  delete from cart_items where customer_id = v_customer_id;

  return v_order_id;
end;
$$;
