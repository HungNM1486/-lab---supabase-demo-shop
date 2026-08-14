import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { signOutAction } from '@/app/actions/auth'

export default async function Header() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <header className="stitch border-b flex items-center justify-between px-6 py-5">
      <Link href="/" className="font-display text-2xl italic tracking-wide">
        Mộc
      </Link>
      <nav className="flex items-center gap-6 font-mono text-xs uppercase tracking-wider text-than">
        {user ? (
          <>
            <Link href="/cart" className="hover:text-cham">
              Giỏ hàng
            </Link>
            <Link href="/orders" className="hover:text-cham">
              Đơn hàng
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="hover:text-cham">
                Đăng xuất
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:text-cham">
              Đăng nhập
            </Link>
            <Link href="/signup" className="hover:text-cham">
              Đăng ký
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}
