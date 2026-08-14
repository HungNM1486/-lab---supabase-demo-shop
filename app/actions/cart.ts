'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function addToCartAction(productId: number) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: existing } = await supabase
    .from('cart_items')
    .select('id, quantity')
    .eq('customer_id', user.id)
    .eq('product_id', productId)
    .maybeSingle()

  if (existing) {
    await supabase
      .from('cart_items')
      .update({ quantity: existing.quantity + 1 })
      .eq('id', existing.id)
  } else {
    await supabase
      .from('cart_items')
      .insert({ customer_id: user.id, product_id: productId, quantity: 1 })
  }

  revalidatePath('/cart')
}

export async function updateCartItemAction(cartItemId: number, quantity: number) {
  const supabase = createClient()

  if (quantity <= 0) {
    await supabase.from('cart_items').delete().eq('id', cartItemId)
  } else {
    await supabase.from('cart_items').update({ quantity }).eq('id', cartItemId)
  }

  revalidatePath('/cart')
}

export async function removeCartItemAction(cartItemId: number) {
  const supabase = createClient()
  await supabase.from('cart_items').delete().eq('id', cartItemId)
  revalidatePath('/cart')
}
