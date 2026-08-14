-- Bucket công khai chứa ảnh sản phẩm. Public bucket => object đọc được qua
-- URL công khai mà không cần policy RLS riêng cho SELECT.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
