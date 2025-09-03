import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export function ProductList({ onOpen }){
  const [items, setItems] = useState([])
  useEffect(()=>{ fetch(`${API}/products/`).then(r=>r.json()).then(j=>setItems(j)) },[])
  return (
    <div>
      <h2>Products</h2>
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:16}}>
        {items.map(p=>(
          <div key={p.id} style={{border:'1px solid #eee', padding:12, borderRadius:12, boxShadow:'0 1px 4px rgba(0,0,0,0.06)'}}>
            <strong>{p.name}</strong>
            <div>₹{p.price}</div>
            <button onClick={()=>onOpen(p.id)}>View</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProductDetail({ id, token }){
  const [p, setP] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(()=>{ fetch(`${API}/products/${id}/`).then(r=>r.json()).then(setP) },[id])
  const addToCart = async () =>{
    if(!token){ setMsg('Please login'); return }
    await fetch(`${API}/cart/items/`, { method:'POST', headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` }, body: JSON.stringify({ product_id: id, quantity: 1 }) })
    setMsg('Added to cart ✅')
  }
  if(!p) return <div>Loading...</div>
  return (
    <div>
      <h2>{p.name}</h2>
      <p>{p.description}</p>
      <div style={{fontSize:18, fontWeight:600}}>₹{p.price}</div>
      <button onClick={addToCart}>Add to Cart</button>
      {msg && <div>{msg}</div>}
    </div>
  )
}
