import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type OrderRow = {
  id: number
  status: string
  total: number
  created_at: string
  order_items: {
    id: number
    quantity: number
    unit_price: number
    product: { name: string }
  }[]
}

export default async function OrdersPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: orders } = await supabase
    .from('orders')
    .select(
      'id, status, total, created_at, order_items(id, quantity, unit_price, product:products(name))'
    )
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })
    .returns<OrderRow[]>()

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl italic">Đơn hàng của tôi</h1>
      {!orders || orders.length === 0 ? (
        <p className="mt-6 text-dat">Chưa có đơn hàng nào.</p>
      ) : (
        <ul className="stitch border-t mt-8">
          {orders.map((order) => (
            <li key={order.id} className="stitch border-b py-6">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-dat">
                  Đơn #{order.id} · {order.status}
                </span>
                <span className="font-mono text-base text-cham">
                  {order.total.toLocaleString('vi-VN')}₫
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-dat">
                {new Date(order.created_at).toLocaleString('vi-VN')}
              </p>
              <ul className="mt-4 space-y-1">
                {order.order_items.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm">
                    <span className="font-display italic">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-mono text-dat">
                      {item.unit_price.toLocaleString('vi-VN')}₫
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
