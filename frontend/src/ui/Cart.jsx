import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export function Cart({ token }){
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)

  const load = async () => {
    if(!token) return
    const list = await fetch(`${API}/cart/items/`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json())
    setItems(list)
    setTotal(list.reduce((s, it)=> s + parseFloat(it.product.price) * it.quantity, 0))
  }
  useEffect(()=>{ load() },[token])

  const updateQty = async (id, quantity) => {
    await fetch(`${API}/cart/items/${id}/`, { method:'PATCH', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body: JSON.stringify({quantity}) })
    load()
  }
  const remove = async (id) => {
    await fetch(`${API}/cart/items/${id}/`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` } })
    load()
  }

  return (
    <div>
      <h2>Cart</h2>
      {!token && <div>Please login to view your cart.</div>}
      {items.map(it=>(
        <div key={it.id} style={{display:'flex', gap:12, alignItems:'center', borderBottom:'1px solid #eee', padding:'8px 0'}}>
          <div style={{flex:1}}>{it.product.name}</div>
          <div>₹{it.product.price}</div>
          <input type='number' min='1' value={it.quantity} onChange={e=>updateQty(it.id, parseInt(e.target.value||1))} style={{width:64}}/>
          <button onClick={()=>remove(it.id)}>Remove</button>
        </div>
      ))}
      <h3>Total: ₹{total.toFixed(2)}</h3>
      {items.length>0 && <a href="#" onClick={()=>window.dispatchEvent(new CustomEvent('route', { detail: 'checkout' }))}>Proceed to Checkout</a>}
    </div>
  )
}
