import { createClient } from '@/lib/supabase/server'
import { updateCartItemAction, removeCartItemAction } from '@/app/actions/cart'
import { checkoutAction } from '@/app/actions/checkout'

export default async function CartPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: items } = await supabase
    .from('cart_items')
    .select('id, quantity, product:products(id, name, price)')
    .eq('customer_id', user!.id)
    .order('id')

  if (!items || items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <h1 className="mb-4 text-2xl font-bold">Giỏ hàng</h1>
        {searchParams.error && (
          <p className="mb-4 text-sm text-red-600">{searchParams.error}</p>
        )}
        <p>Giỏ hàng trống.</p>
      </main>
    )
  }

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Giỏ hàng</h1>
      {searchParams.error && (
        <p className="mb-4 text-sm text-red-600">{searchParams.error}</p>
      )}
      <ul className="divide-y">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium">{item.product.name}</p>
              <p className="text-sm text-gray-600">
                {item.product.price.toLocaleString('vi-VN')}₫ x {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <form
                action={updateCartItemAction.bind(null, item.id, item.quantity - 1)}
              >
                <button type="submit" className="rounded border px-2">
                  -
                </button>
              </form>
              <span>{item.quantity}</span>
              <form
                action={updateCartItemAction.bind(null, item.id, item.quantity + 1)}
              >
                <button type="submit" className="rounded border px-2">
                  +
                </button>
              </form>
              <form action={removeCartItemAction.bind(null, item.id)}>
                <button type="submit" className="text-sm text-red-600">
                  Xoá
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-lg font-bold">Tổng: {total.toLocaleString('vi-VN')}₫</p>
        <form action={checkoutAction}>
          <button type="submit" className="rounded bg-black px-4 py-2 text-white">
            Đặt hàng
          </button>
        </form>
      </div>
    </main>
  )
}
