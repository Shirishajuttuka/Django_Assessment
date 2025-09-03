import React, { useState } from 'react'
const API = import.meta.env.VITE_API_BASE || "http://localhost:8000/api"

export function Login({ onLogin }){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')

  const submit = async e => {
    e.preventDefault()
    setErr('')
    const r = await fetch(`${API}/auth/login/`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username, password}) })
    if(r.ok){
      const j = await r.json()
      onLogin(j.access)
    } else setErr('Invalid credentials')
  }

  return (
    <form onSubmit={submit} style={{display:'grid', gap:8, maxWidth:320}}>
      <h2>Login</h2>
      <input placeholder='Username' value={username} onChange={e=>setUsername(e.target.value)} />
      <input placeholder='Password' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
      {err && <div style={{color:'crimson'}}>{err}</div>}
      <button>Login</button>
    </form>
  )
}

export function Signup({ onSignup }){
  const [form, setForm] = useState({ username:'', email:'', password:'' })
  const [msg, setMsg] = useState('')
  const submit = async e => {
    e.preventDefault()
    const r = await fetch(`${API}/auth/register/`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if(r.ok){ setMsg('Account created!'); onSignup?.() } else setMsg('Failed. Try another username/password.')
  }
  return (
    <form onSubmit={submit} style={{display:'grid', gap:8, maxWidth:360}}>
      <h2>Sign Up</h2>
      <input placeholder='Username' value={form.username} onChange={e=>setForm({...form, username:e.target.value})} />
      <input placeholder='Email (optional)' value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
      <input placeholder='Password' type='password' value={form.password} onChange={e=>setForm({...form, password:e.target.value})} />
      <button>Create Account</button>
      {msg && <div>{msg}</div>}
    </form>
  )
}
