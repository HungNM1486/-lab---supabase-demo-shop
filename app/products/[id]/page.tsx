import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import QuantityPicker from '@/app/components/QuantityPicker'

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const { data: product } = await supabase
    .from('products')
    .select('id, name, description, price, stock, image_url')
    .eq('id', params.id)
    .maybeSingle()

  if (!product) {
    notFound()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Link
        href="/"
        className="font-mono text-xs uppercase tracking-wider text-dat hover:text-cham"
      >
        ← Về trang chủ
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 sm:grid-cols-2">
        <div className="stitch relative aspect-[4/5] overflow-hidden border bg-than">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-sm uppercase tracking-[0.2em] text-nga">
              {product.name}
            </span>
          )}
        </div>

        <div>
          <h1 className="font-display text-4xl italic">{product.name}</h1>
          <p className="mt-4 text-dat">{product.description}</p>
          <div className="stitch mt-6 flex items-baseline justify-between border-t pt-4">
            <span className="font-mono text-2xl text-cham">
              {product.price.toLocaleString('vi-VN')}₫
            </span>
            <span className="font-mono text-xs text-dat">
              Còn {product.stock} sản phẩm
            </span>
          </div>

          {product.stock > 0 ? (
            <div className="mt-8">
              <QuantityPicker productId={product.id} maxQuantity={product.stock} />
            </div>
          ) : (
            <p className="mt-8 font-mono text-xs uppercase tracking-wider text-dat">
              Tạm hết hàng
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
