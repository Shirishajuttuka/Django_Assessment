import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export function Checkout({ token, onDone }){
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('idle')

  const placeOrder = async () => {
    setStatus('placing')
    const r = await fetch(`${API}/orders/`, { method:'POST', headers: { Authorization:`Bearer ${token}` } })
    if(r.ok){
      const o = await r.json()
      setOrder(o)
      setStatus('order_created')
      // mock stripe
      const intent = await fetch(`${API}/payments/stripe/intent/`, { method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body: JSON.stringify({ amount: o.total_amount, order_id: o.id }) }).then(r=>r.json())
      await fetch(`${API}/payments/stripe/confirm/`, { method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body: JSON.stringify({ order_id: o.id, client_secret: intent.client_secret }) })
      setStatus('paid')
      onDone?.(o.id)
    } else {
      setStatus('error')
    }
  }

  useEffect(()=>{ placeOrder() },[])

  return (
    <div>
      <h2>Checkout</h2>
      {status==='placing' && <div>Placing order...</div>}
      {status==='order_created' && <div>Processing payment...</div>}
      {status==='paid' && <div>Payment succeeded! Redirecting...</div>}
      {status==='error' && <div>Something went wrong.</div>}
    </div>
  )
}
