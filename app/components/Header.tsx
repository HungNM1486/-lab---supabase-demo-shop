import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { signOutAction } from '@/app/actions/auth'

export default async function Header() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <header className="flex items-center justify-between border-b p-4">
      <Link href="/" className="text-lg font-bold">
        Shop Demo
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            <Link href="/cart">Giỏ hàng</Link>
            <Link href="/orders">Đơn hàng</Link>
            <form action={signOutAction}>
              <button type="submit">Đăng xuất</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login">Đăng nhập</Link>
            <Link href="/signup">Đăng ký</Link>
          </>
        )}
      </nav>
    </header>
  )
}
