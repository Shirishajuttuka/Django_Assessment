import React, { useEffect, useState } from 'react'
import { Login, Signup } from './Auth'
import { ProductList, ProductDetail } from './Products'
import { Cart } from './Cart'
import { Checkout } from './Checkout'
import { Admin } from './Admin'

const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export default function App(){
  const [route, setRoute] = useState({ name: 'home' })
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(null)
  const [productId, setProductId] = useState(null)
  const authed = !!token

  useEffect(() => {
    if(token){
      fetch(`${API}/auth/me/`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(setUser)
        .catch(()=>{})
    } else setUser(null)
  }, [token])

  const nav = (name, params={}) => setRoute({ name, ...params })
  const logout = () => { localStorage.removeItem('token'); setToken(''); }

  return (
    <div style={{fontFamily:'Inter, system-ui, Arial', maxWidth: 1100, margin:'0 auto', padding: 16}}>
      <header style={{display:'flex', gap:16, alignItems:'center', justifyContent:'space-between'}}>
        <h1 style={{margin:0, fontSize:28}}>🛍️ MiniMart</h1>
        <nav style={{display:'flex', gap:12}}>
          <button onClick={()=>nav('home')}>Products</button>
          <button onClick={()=>nav('cart')}>Cart</button>
          {user?.is_staff && <button onClick={()=>nav('admin')}>Admin</button>}
          {!authed ? (
            <>
              <button onClick={()=>nav('login')}>Login</button>
              <button onClick={()=>nav('signup')}>Sign Up</button>
            </>
          ) : (
            <>
              <span>Hi, {user?.username}</span>
              <button onClick={logout}>Logout</button>
            </>
          )}
        </nav>
      </header>
      <hr/>
      {route.name === 'home' && <ProductList onOpen={(id)=>{setProductId(id); nav('detail')}} />}
      {route.name === 'detail' && <ProductDetail id={productId} token={token} />}
      {route.name === 'cart' && <Cart token={token} />}
      {route.name === 'checkout' && <Checkout token={token} onDone={(id)=>nav('order-confirm', {orderId:id})} />}
      {route.name === 'order-confirm' && <OrderConfirm token={token} orderId={route.orderId} />}
      {route.name === 'login' && <Login onLogin={(t)=>{ localStorage.setItem('token', t); setToken(t); nav('home') }} />}
      {route.name === 'signup' && <Signup onSignup={()=>nav('login')} />}
      {route.name === 'admin' && <Admin token={token} />}
    </div>
  )
}

function OrderConfirm({ token, orderId }){
  const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"
  return (
    <div>
      <h2>Order Confirmed 🎉</h2>
      <p>Your order #{orderId} has been placed.</p>
      <a href={`${API}/orders/${orderId}/receipt/`} target="_blank" rel="noreferrer">Download Receipt (PDF)</a>
    </div>
  )
}
