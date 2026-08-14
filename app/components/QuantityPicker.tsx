'use client'

import { useState } from 'react'
import { addToCartAction } from '@/app/actions/cart'
import SubmitButton from '@/app/components/SubmitButton'

export default function QuantityPicker({
  productId,
  maxQuantity,
}: {
  productId: number
  maxQuantity: number
}) {
  const [quantity, setQuantity] = useState(1)

  return (
    <form action={addToCartAction.bind(null, productId, quantity)}>
      <div className="flex items-center gap-3 font-mono text-sm">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="stitch border px-3 py-1 hover:text-cham"
        >
          −
        </button>
        <span className="w-6 text-center">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
          className="stitch border px-3 py-1 hover:text-cham"
        >
          +
        </button>
      </div>
      <SubmitButton
        pendingText="Đang thêm..."
        className="mt-4 w-full bg-than py-3 font-mono text-xs uppercase tracking-wider text-nga transition hover:bg-cham"
      >
        Thêm vào giỏ
      </SubmitButton>
    </form>
  )
}
