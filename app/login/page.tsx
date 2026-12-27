"use client";
import {useState} from "react";
import {signIn} from "next-auth/react";
export default function LoginPage(){const [username,setUsername]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError("");const r=await signIn("credentials",{username,password,redirect:false,callbackUrl:"/admin"});if(r?.error)setError("نام کاربری یا رمز عبور اشتباه است");else location.href="/admin";setBusy(false)};
 return <main className="login-shell"><div className="login-card"><div className="mark login-mark">ا</div><h1>ورود مدیر</h1><p>پنل مدیریت نظرسنجی الکتروکویـر</p><form onSubmit={submit}><label>نام کاربری<input required value={username} onChange={e=>setUsername(e.target.value)} placeholder="نام کاربری"/></label><label>رمز عبور<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="رمز عبور"/></label>{error&&<div className="form-error">{error}</div>}<button className="submit-btn" disabled={busy}>{busy?"در حال ورود...":"ورود به پنل"}</button></form></div></main>}
