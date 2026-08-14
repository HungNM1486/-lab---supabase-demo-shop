import { createClient } from '@/lib/supabase/server'
import { addToCartAction } from '@/app/actions/cart'
import SubmitButton from '@/app/components/SubmitButton'

export default async function HomePage() {
  const supabase = createClient()
  const { data: products } = await supabase
    .from('products')
    .select('id, name, description, price, stock, image_url')
    .order('id')

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Sản phẩm</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
        {products?.map((product) => (
          <div key={product.id} className="rounded border p-4">
            <h2 className="font-semibold">{product.name}</h2>
            <p className="text-sm text-gray-600">{product.description}</p>
            <p className="mt-2 font-bold">
              {product.price.toLocaleString('vi-VN')}₫
            </p>
            <p className="text-xs text-gray-500">
              Còn {product.stock} sản phẩm
            </p>
            <form action={addToCartAction.bind(null, product.id)}>
              <SubmitButton
                pendingText="Đang thêm..."
                className="mt-3 w-full rounded bg-black px-3 py-2 text-sm text-white"
              >
                Thêm vào giỏ
              </SubmitButton>
            </form>
          </div>
        ))}
      </div>
    </main>
  )
}
