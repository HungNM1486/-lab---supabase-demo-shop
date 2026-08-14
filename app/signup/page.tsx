'use client'

import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { signUpAction } from '@/app/actions/auth'

const initialState = { error: null as string | null }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 w-full bg-than py-3 font-mono text-xs uppercase tracking-wider text-nga transition hover:bg-cham disabled:opacity-50"
    >
      {pending ? 'Đang đăng ký...' : 'Đăng ký'}
    </button>
  )
}

export default function SignupPage() {
  const [state, formAction] = useFormState(signUpAction, initialState)

  return (
    <main className="mx-auto max-w-sm px-6 py-24">
      <h1 className="font-display text-3xl italic">Đăng ký</h1>
      <form action={formAction} className="mt-8 space-y-5">
        <input
          name="fullName"
          type="text"
          placeholder="Họ tên"
          required
          className="stitch border-b w-full bg-transparent py-2 placeholder-dat outline-none focus:border-cham"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="stitch border-b w-full bg-transparent py-2 placeholder-dat outline-none focus:border-cham"
        />
        <input
          name="password"
          type="password"
          placeholder="Mật khẩu"
          required
          minLength={6}
          className="stitch border-b w-full bg-transparent py-2 placeholder-dat outline-none focus:border-cham"
        />
        {state.error && (
          <p className="font-mono text-sm text-cham">{state.error}</p>
        )}
        <SubmitButton />
      </form>
      <p className="mt-6 font-mono text-xs text-dat">
        Đã có tài khoản?{' '}
        <Link href="/login" className="text-than underline">
          Đăng nhập
        </Link>
      </p>
    </main>
  )
}
