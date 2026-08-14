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
    <main>
      <section className="stitch border-b px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-dat">
            Bộ sưu tập cơ bản
          </p>
          <h1 className="font-display text-5xl leading-[1.1] sm:text-7xl">
            Đồ cơ bản.
            <br />
            <em className="text-cham">Làm tử tế.</em>
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 md:grid-cols-3">
          {products?.map((product) => (
            <div key={product.id}>
              <div className="stitch flex aspect-[4/5] items-center justify-center border bg-than px-6 text-center">
                <span className="font-mono text-sm uppercase tracking-[0.2em] text-nga">
                  {product.name}
                </span>
              </div>
              <div className="mt-4">
                <h2 className="font-display text-lg italic">{product.name}</h2>
                <p className="mt-1 text-sm text-dat">{product.description}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono text-base text-cham">
                    {product.price.toLocaleString('vi-VN')}₫
                  </span>
                  <span className="font-mono text-xs text-dat">
                    Còn {product.stock}
                  </span>
                </div>
                <form action={addToCartAction.bind(null, product.id)}>
                  <SubmitButton
                    pendingText="Đang thêm..."
                    className="stitch border-t mt-4 w-full py-3 text-left font-mono text-xs uppercase tracking-wider text-than transition hover:text-cham"
                  >
                    Thêm vào giỏ →
                  </SubmitButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
