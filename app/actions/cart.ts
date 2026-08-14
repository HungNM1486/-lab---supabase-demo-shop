'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function addToCartAction(productId: number, quantity: number) {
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
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: existing.quantity + quantity })
      .eq('id', existing.id)
      .eq('customer_id', user.id)

    if (error) {
      redirect(`/cart?error=${encodeURIComponent(error.message)}`)
    }
  } else {
    const { error } = await supabase
      .from('cart_items')
      .insert({ customer_id: user.id, product_id: productId, quantity })

    if (error) {
      redirect(`/cart?error=${encodeURIComponent(error.message)}`)
    }
  }

  revalidatePath('/cart')
}

export async function updateCartItemAction(cartItemId: number, quantity: number) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  if (quantity <= 0) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId)
      .eq('customer_id', user.id)

    if (error) {
      redirect(`/cart?error=${encodeURIComponent(error.message)}`)
    }
  } else {
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', cartItemId)
      .eq('customer_id', user.id)

    if (error) {
      redirect(`/cart?error=${encodeURIComponent(error.message)}`)
    }
  }

  revalidatePath('/cart')
}

export async function removeCartItemAction(cartItemId: number) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', cartItemId)
    .eq('customer_id', user.id)

  if (error) {
    redirect(`/cart?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/cart')
}
