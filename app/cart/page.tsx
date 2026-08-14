import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateCartItemAction, removeCartItemAction } from '@/app/actions/cart'
import { checkoutAction } from '@/app/actions/checkout'
import SubmitButton from '@/app/components/SubmitButton'

type CartItemRow = {
  id: number
  quantity: number
  product: { id: number; name: string; price: number }
}

export default async function CartPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: items } = await supabase
    .from('cart_items')
    .select('id, quantity, product:products(id, name, price)')
    .eq('customer_id', user.id)
    .order('id')
    .returns<CartItemRow[]>()

  if (!items || items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-3xl italic">Giỏ hàng</h1>
        {searchParams.error && (
          <p className="mt-4 font-mono text-sm text-cham">{searchParams.error}</p>
        )}
        <p className="mt-6 text-dat">Giỏ hàng trống.</p>
      </main>
    )
  }

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl italic">Giỏ hàng</h1>
      {searchParams.error && (
        <p className="mt-4 font-mono text-sm text-cham">{searchParams.error}</p>
      )}
      <ul className="stitch border-t mt-8">
        {items.map((item) => (
          <li key={item.id} className="stitch border-b flex items-center justify-between py-5">
            <div>
              <p className="font-display text-lg italic">{item.product.name}</p>
              <p className="mt-1 font-mono text-xs text-dat">
                {item.product.price.toLocaleString('vi-VN')}₫ × {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm">
              <form
                action={updateCartItemAction.bind(null, item.id, item.quantity - 1)}
              >
                <SubmitButton pendingText="…" className="stitch border px-3 py-1 hover:text-cham">
                  −
                </SubmitButton>
              </form>
              <span className="w-4 text-center">{item.quantity}</span>
              <form
                action={updateCartItemAction.bind(null, item.id, item.quantity + 1)}
              >
                <SubmitButton pendingText="…" className="stitch border px-3 py-1 hover:text-cham">
                  +
                </SubmitButton>
              </form>
              <form action={removeCartItemAction.bind(null, item.id)}>
                <SubmitButton
                  pendingText="Đang xoá..."
                  className="ml-2 text-xs uppercase tracking-wider text-dat hover:text-cham"
                >
                  Xoá
                </SubmitButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex items-center justify-between">
        <p className="font-mono text-lg">
          Tổng <span className="text-cham">{total.toLocaleString('vi-VN')}₫</span>
        </p>
        <form action={checkoutAction}>
          <SubmitButton
            pendingText="Đang đặt hàng..."
            className="bg-than px-8 py-3 font-mono text-xs uppercase tracking-wider text-nga transition hover:bg-cham"
          >
            Đặt hàng
          </SubmitButton>
        </form>
      </div>
    </main>
  )
}
