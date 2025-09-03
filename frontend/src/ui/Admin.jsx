import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export function Admin({ token }){
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [catName, setCatName] = useState('')
  const [catSlug, setCatSlug] = useState('')
  const [newProduct, setNewProduct] = useState({ name:'', price:'', category_id:'' })

  const authed = { headers: { Authorization:`Bearer ${token}`, 'Content-Type': 'application/json' } }

  const load = async ()=>{
    const ps = await fetch(`${API}/products/`).then(r=>r.json())
    const cs = await fetch(`${API}/categories/`).then(r=>r.json())
    const os = await fetch(`${API}/orders/`, authed).then(r=>r.json()).catch(()=>[])
    setProducts(ps); setCategories(cs); setOrders(os)
  }
  useEffect(()=>{ load() },[])

  const addCategory = async ()=>{
    await fetch(`${API}/categories/`, { method:'POST', ...authed, body: JSON.stringify({name: catName, slug: catSlug}) })
    setCatName(''); setCatSlug(''); load()
  }
  const addProduct = async ()=>{
    await fetch(`${API}/products/`, { method:'POST', ...authed, body: JSON.stringify(newProduct)})
    setNewProduct({ name:'', price:'', category_id:'' }); load()
  }

  return (
    <div>
      <h2>Admin</h2>
      <section style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:24}}>
        <div style={{border:'1px solid #eee', padding:12, borderRadius:12}}>
          <h3>Categories</h3>
          <div style={{display:'flex', gap:8}}>
            <input placeholder='Name' value={catName} onChange={e=>setCatName(e.target.value)} />
            <input placeholder='slug' value={catSlug} onChange={e=>setCatSlug(e.target.value)} />
            <button onClick={addCategory}>Add</button>
          </div>
          <ul>{categories.map(c=><li key={c.id}>{c.name} ({c.slug})</li>)}</ul>
        </div>
        <div style={{border:'1px solid #eee', padding:12, borderRadius:12}}>
          <h3>Products</h3>
          <div style={{display:'grid', gap:8, gridTemplateColumns:'1fr 1fr 1fr auto'}}>
            <input placeholder='Name' value={newProduct.name} onChange={e=>setNewProduct({...newProduct, name:e.target.value})} />
            <input placeholder='Price' value={newProduct.price} onChange={e=>setNewProduct({...newProduct, price:e.target.value})} />
            <select value={newProduct.category_id} onChange={e=>setNewProduct({...newProduct, category_id:e.target.value})}>
              <option value=''>Category</option>
              {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button onClick={addProduct}>Add</button>
          </div>
          <ul>{products.map(p=><li key={p.id}>{p.name} - ₹{p.price}</li>)}</ul>
        </div>
      </section>

      <section style={{marginTop:24}}>
        <h3>Orders (mine)</h3>
        <ul>
          {orders.map(o=>(
            <li key={o.id}>#{o.id} - {o.status} - ₹{o.total_amount} <a href={`${API}/orders/${o.id}/receipt/`} target="_blank">PDF</a></li>
          ))}
        </ul>
      </section>
    </div>
  )
}
