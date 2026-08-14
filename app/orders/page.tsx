import { createClient } from '@/lib/supabase/server'

export default async function OrdersPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: orders } = await supabase
    .from('orders')
    .select(
      'id, status, total, created_at, order_items(id, quantity, unit_price, product:products(name))'
    )
    .eq('customer_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Đơn hàng của tôi</h1>
      {!orders || orders.length === 0 ? (
        <p>Chưa có đơn hàng nào.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded border p-4">
              <div className="flex justify-between font-medium">
                <span>
                  Đơn #{order.id} — {order.status}
                </span>
                <span>{order.total.toLocaleString('vi-VN')}₫</span>
              </div>
              <p className="text-xs text-gray-500">
                {new Date(order.created_at).toLocaleString('vi-VN')}
              </p>
              <ul className="mt-2 text-sm text-gray-700">
                {order.order_items.map((item) => (
                  <li key={item.id}>
                    {item.product.name} x {item.quantity} —{' '}
                    {item.unit_price.toLocaleString('vi-VN')}₫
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
