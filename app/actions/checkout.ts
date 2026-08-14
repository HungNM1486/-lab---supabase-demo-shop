'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function checkoutAction() {
  const supabase = createClient()
  const { error } = await supabase.rpc('checkout')

  if (error) {
    redirect(`/cart?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/orders')
}
