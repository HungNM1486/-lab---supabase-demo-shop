'use client'

import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { signInAction } from '@/app/actions/auth'

const initialState = { error: null as string | null }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50"
    >
      {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
    </button>
  )
}

export default function LoginPage() {
  const [state, formAction] = useFormState(signInAction, initialState)

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-bold">Đăng nhập</h1>
      <form action={formAction} className="space-y-3">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded border px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Mật khẩu"
          required
          className="w-full rounded border px-3 py-2"
        />
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        <SubmitButton />
      </form>
      <p className="mt-4 text-sm">
        Chưa có tài khoản?{' '}
        <Link href="/signup" className="underline">
          Đăng ký
        </Link>
      </p>
    </main>
  )
}
