# Shop Demo App — Design Spec

Date: 2026-08-14
Status: Approved

## Purpose

Build a Next.js frontend that demos a Supabase-backed shop, wired to the
existing `shop-demo` Supabase project (schema already created via the
Supabase dashboard — see `/home/hungnm/projects/supabase/supabase_cloud/*.md`
for the source of truth on `products`, `customers`, `orders`, `order_items`,
RLS policies, and the `handle_new_user` trigger).

Success criteria: a locally-runnable Next.js app where a visitor can browse
products, sign up/log in, add products to a DB-backed cart, check out, and
view their own order history — with RLS correctly isolating each user's
cart and orders.

## Scope

In scope:
- Product catalog (public, read-only)
- Auth: sign up / log in / log out (Supabase Auth)
- DB-backed cart (new `cart_items` table)
- Checkout flow (creates `orders` + `order_items`, clears cart)
- Order history page (own orders only)

Out of scope (explicitly deferred, not needed for this demo):
- Guest/anonymous cart (cart requires login — see Decisions)
- Payment processing (checkout just records the order; no real payment)
- Admin/seller UI (managing products, updating order status)
- Product search/filtering, pagination

## Database changes

The existing schema (`products`, `customers`, `orders`, `order_items`) and
its RLS policies and trigger are unchanged. One new table is added:

```sql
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
```

The `unique (customer_id, product_id)` constraint lets "add to cart" be
implemented as an `upsert` that increments `quantity` when the product is
already in the cart, instead of creating duplicate rows.

### Checkout as a Postgres function

Checkout must be atomic (cart items → order + order_items → cart cleared,
all-or-nothing). Implemented as a `security definer` Postgres function
called via `supabase.rpc('checkout')`:

```sql
create function public.checkout()
returns bigint
language plpgsql
security definer
as $$
declare
  v_customer_id uuid := auth.uid();
  v_order_id bigint;
  v_total numeric(10,2);
begin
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
```

This function runs as the definer but still scopes everything to
`auth.uid()` internally, so RLS on the underlying tables isn't bypassed in
a way that leaks data across users.

## Decisions (from brainstorming)

- **Supabase client pattern:** `@supabase/ssr` with Server Components for
  reads and Server Actions for writes (the officially recommended pattern
  for Next.js App Router + Supabase). Rejected plain client-side
  `useEffect` + `supabase-js` — more loading-state boilerplate and manual
  session handling.
- **Cart storage:** DB-backed (`cart_items` table), not local
  state/localStorage. Chosen so the cart is durable and demonstrates RLS,
  at the cost of one extra table beyond the original schema.
- **Guest cart:** not supported. "Add to cart" when logged out redirects to
  `/login`. Rejected merging a localStorage cart into the DB on login as
  unnecessary complexity for a demo.

## Architecture

- Next.js 14, App Router.
- `lib/supabase/server.ts` — server-side Supabase client (reads cookies,
  used in Server Components and Server Actions).
- `lib/supabase/client.ts` — browser Supabase client (used only where a
  Client Component needs it, e.g. interactive quantity steppers).
- `middleware.ts` — refreshes the Supabase session cookie on every
  request (standard Supabase/Next.js pattern), and redirects
  unauthenticated requests to `/cart` or `/orders` to `/login`.
- Tailwind CSS for styling.
- Env vars in `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (values come from the Supabase dashboard
  under Settings → API, on the `shop-demo` project).

## Routes

| Route | Type | Content | Access |
|---|---|---|---|
| `/` | Server Component | Product grid, `select * from products` | Public |
| `/login` | Server Component + form → Server Action | `signInWithPassword` | Public |
| `/signup` | Server Component + form → Server Action | `signUp` | Public |
| `/cart` | Server Component | `cart_items` joined with `products` for current user, quantity controls, "Checkout" button | Requires auth (middleware redirect) |
| `/orders` | Server Component | Current user's `orders`, each expandable to its `order_items` | Requires auth (middleware redirect) |

Server Actions (colocated with the routes that use them, or in
`app/actions.ts`):
- `signUpAction`, `signInAction`, `signOutAction`
- `addToCartAction(productId)` — upsert into `cart_items`, increments
  quantity on conflict
- `updateCartItemAction(cartItemId, quantity)` / `removeCartItemAction(cartItemId)`
- `checkoutAction()` — calls `supabase.rpc('checkout')`, then redirects to
  `/orders`

## Data flow summary

1. **Sign up** → `auth.users` row created → `handle_new_user` trigger
   inserts matching `customers` row (already built, unchanged).
2. **Browse** → `/` reads `products` (public, no auth needed).
3. **Add to cart** → must be logged in; Server Action upserts
   `cart_items`; `revalidatePath('/cart')`.
4. **View/edit cart** → `/cart` reads `cart_items` joined to `products`
   for `auth.uid()`; edits go through update/remove Server Actions.
5. **Checkout** → `checkoutAction` calls the `checkout()` RPC, which
   atomically creates `orders` + `order_items` and clears `cart_items`.
6. **Order history** → `/orders` reads `orders` (and `order_items` on
   expand) scoped to `auth.uid()` via existing RLS policies.

## Error handling

- Server Actions return `{ error: string }` on failure (e.g. Supabase
  auth errors, empty-cart checkout) instead of throwing, so pages can
  render inline error messages.
- Middleware redirects unauthenticated access to `/cart` and `/orders` to
  `/login` rather than rendering an error page.
- RLS is the backstop for data isolation — even if a route/action has a
  bug, Postgres policies prevent cross-user data access.

## Testing (manual verification)

1. `npm run dev`; sign up a new user; confirm a matching row appears in
   `customers` (trigger check).
2. Add several products to the cart, change quantities, remove one item;
   confirm `/cart` reflects DB state correctly (including upsert
   incrementing quantity on duplicate add).
3. Check out; confirm `orders` and `order_items` are populated correctly
   and `cart_items` is emptied.
4. Sign up a second user; confirm they cannot see the first user's cart
   or orders (RLS isolation check).
