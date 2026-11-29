import {useEffect,useState,useCallback} from 'react'
import {createClient} from '@supabase/supabase-js'
const sb=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY)
const ADDRESS='C 101, Staff Quarters, GMERS Hospital, Gotri, Vadodara'
const EMAIL='jigishapatel21792@gmail.com'
const TIMES={lunch:'12:00 PM',dinner:'8:00 PM'}
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})
const nowT=()=>new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour12:false}).slice(0,5)
const inp='w-full rounded-xl border border-leaf/30 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron'
const btn='rounded-xl bg-leaf px-5 py-2.5 font-bold text-white hover:bg-leaf/90 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-saffron'
const card='rounded-2xl bg-white p-4 shadow-sm ring-1 ring-leaf/10'
const cap=s=>s[0].toUpperCase()+s.slice(1)

export default function App(){
 const [admin,setAdmin]=useState(location.hash==='#admin')
 useEffect(()=>{const f=()=>setAdmin(location.hash==='#admin');addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 return admin?<Admin/>:<Site/>
}

function Site(){
 const [s,setS]=useState(null),[areas,setAreas]=useState([]),[menus,setMenus]=useState({}),[left,setLeft]=useState({})
 const [done,setDone]=useState(null)
 const load=useCallback(async()=>{
  const [a,b,c]=await Promise.all([sb.from('settings').select('*').single(),sb.from('areas').select('*').eq('active',true).order('name'),sb.from('menus').select('*').eq('menu_date',today())])
  setS(a.data);setAreas(b.data||[]);setMenus(Object.fromEntries((c.data||[]).map(m=>[m.meal,m])))
  const [l,d]=await Promise.all([sb.rpc('slots_left',{m:'lunch'}),sb.rpc('slots_left',{m:'dinner'})]);setLeft({lunch:l.data,dinner:d.data})
 },[]);useEffect(()=>{load()},[load])
 const isOpen=m=>s&&s.reg_open&&nowT()>=s[m+'_open'].slice(0,5)&&nowT()<=s[m+'_close'].slice(0,5)&&left[m]>0
 const why=m=>!s?'':!s.reg_open?'Registrations are closed today':left[m]<=0?'Today\'s tiffins are full':nowT()<s[m+'_open'].slice(0,5)?'Opens at '+s[m+'_open'].slice(0,5):'Registration closed for today'
 if(!s)return <p className="p-10 text-center">Loading…</p>
 const wa=`https://wa.me/${s.whatsapp}?text=${encodeURIComponent('Namaste! I have a question about Maitri Tiffin Service.')}`
 return <div>
  <header className="sticky top-0 z-10 flex items-center justify-between bg-leaf px-4 py-3 text-white">
   <b className="font-display text-xl">Maitri Tiffin</b>
   <a href={wa} className="rounded-full bg-saffron px-4 py-1.5 text-sm font-bold">WhatsApp us</a></header>
  <section className="bg-gradient-to-b from-cream to-orange-100 px-5 py-14 text-center">
   <h1 className="font-display text-4xl font-extrabold text-leaf sm:text-5xl">Ghar jaisa khana,<br/>delivered warm to your door</h1>
   <p className="mx-auto mt-4 max-w-md text-lg">Homemade tiffin cooked fresh every day in Gotri, Vadodara. Delivery within 2 km of GMERS Hospital.</p>
   <div className="mt-6 flex justify-center gap-3"><a href="#order" className={btn+' bg-saffron'}>Register for tiffin</a><a href="#menu" className="rounded-xl border-2 border-leaf px-5 py-2.5 font-bold text-leaf">Today's menu</a></div>
   <p className="mt-5 text-sm">Limited tiffins every day – registration closes when full.</p></section>

  <section id="menu" className="mx-auto max-w-4xl px-4 py-12">
   <h2 className="font-display text-3xl font-bold text-leaf">Today's menu</h2>
   <p className="mb-6 text-sm">One complete thali, changes every day. Half tiffin ₹{s.half_price} · Full tiffin ₹{s.full_price}</p>
   <div className="grid gap-5 sm:grid-cols-2">{['lunch','dinner'].map(m=><div key={m} className={card+' overflow-hidden !p-0'}>
    {menus[m]?.image_url?<img src={menus[m].image_url} alt={m+' menu'} className="h-48 w-full object-cover"/>:<div className="grid h-48 place-items-center bg-orange-50 text-6xl">🍱</div>}
    <div className="p-4"><div className="flex justify-between"><h3 className="font-display text-xl font-bold">{cap(m)}</h3><span className="text-sm font-semibold text-saffron">Delivery {TIMES[m]}</span></div>
     <p className="mt-2 whitespace-pre-line">{menus[m]?.items||'Menu will be updated soon.'}</p>
     <p className="mt-3 text-sm font-semibold">{isOpen(m)?`${left[m]} tiffins left · registration open till ${s[m+'_close'].slice(0,5)}`:why(m)}</p></div></div>)}</div></section>

  <section id="order" className="mx-auto max-w-xl px-4 pb-12">
   <h2 className="mb-4 font-display text-3xl font-bold text-leaf">Register for today's tiffin</h2>
   {done?<Done d={done} s={s} reset={()=>{setDone(null);load()}}/>:<Form s={s} areas={areas} isOpen={isOpen} why={why} onDone={setDone} reload={load}/>}</section>

  <footer className="bg-leaf px-5 py-8 text-center text-sm text-white">
   <p className="font-display text-lg font-bold">Maitri Tiffin Service</p><p className="mt-1">{ADDRESS}</p>
   <p><a href={'mailto:'+EMAIL} className="underline">{EMAIL}</a> · <a href={wa} className="underline">WhatsApp</a></p>
   <p className="mt-1">Lunch delivery 12 PM · Dinner delivery 8 PM · Delivery within 2 km</p><a href="#admin" className="mt-3 inline-block opacity-60">Owner login</a></footer></div>
}

function Form({s,areas,isOpen,why,onDone,reload}){
 const [f,setF]=useState({name:'',phone:'',address:'',area:'',meal:'lunch',tiffin:'Full',qty:1}),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
 const up=k=>e=>setF({...f,[k]:e.target.value}),price=f.tiffin==='Full'?s.full_price:s.half_price
 const submit=async e=>{e.preventDefault();setErr('');setBusy(true)
  const {data,error}=await sb.rpc('place_order',{p_name:f.name,p_phone:f.phone.replace(/\D/g,''),p_address:f.address,p_area:f.area,p_meal:f.meal,p_type:f.tiffin,p_qty:+f.qty})
  setBusy(false);if(error){setErr(error.message);reload()}else onDone({...f,...data})}
 const open=isOpen(f.meal)
 return <form onSubmit={submit} className={card+' space-y-3'}>
  <div className="grid grid-cols-2 gap-2">{['lunch','dinner'].map(m=><button type="button" key={m} onClick={()=>setF({...f,meal:m})} className={'rounded-xl border-2 py-2 font-bold '+(f.meal===m?'border-leaf bg-leaf text-white':'border-leaf/30')}>{cap(m)} · {TIMES[m]}</button>)}</div>
  {!open&&<p className="rounded-xl bg-orange-100 p-3 font-semibold text-orange-800">{why(f.meal)}</p>}
  <div className="grid grid-cols-2 gap-2">{[['Full',s.full_price],['Half',s.half_price]].map(([t,p])=><button type="button" key={t} onClick={()=>setF({...f,tiffin:t})} className={'rounded-xl border-2 py-2 font-bold '+(f.tiffin===t?'border-saffron bg-saffron text-white':'border-saffron/40')}>{t} tiffin · ₹{p}</button>)}</div>
  <input required className={inp} placeholder="Your name" value={f.name} onChange={up('name')}/>
  <input required className={inp} type="tel" inputMode="numeric" pattern="[0-9 +]{10,14}" placeholder="Mobile number" value={f.phone} onChange={up('phone')}/>
  <input required className={inp} placeholder="Flat / house no, building, landmark" value={f.address} onChange={up('address')}/>
  <select required className={inp} value={f.area} onChange={up('area')}><option value="">Select your area</option>{areas.map(a=><option key={a.id}>{a.name}</option>)}</select>
  <label className="flex items-center gap-3 font-semibold">Quantity<input className={inp+' !w-24'} type="number" min="1" max="10" value={f.qty} onChange={up('qty')}/></label>
  <p className="text-lg font-bold text-leaf">Total: ₹{price*f.qty} <span className="text-sm font-normal">(pay on delivery)</span></p>
  {err&&<p className="font-semibold text-red-700">{err}</p>}
  <button disabled={busy||!open} className={btn+' w-full'}>{busy?'Placing order…':'Confirm registration'}</button></form>
}

function Done({d,s,reset}){
 const msg=`Namaste! Order #${d.id}: ${d.qty} ${d.tiffin} tiffin (${d.meal}) – ₹${d.total}. Name: ${d.name}, ${d.address}, ${d.area}.`
 return <div className={card+' space-y-2 text-center'}><div className="text-5xl">✅</div>
  <h3 className="font-display text-2xl font-bold text-leaf">Order confirmed!</h3>
  <p>Order #{d.id} · {d.qty} {d.tiffin} tiffin · {cap(d.meal)}</p><p className="text-xl font-bold">₹{d.total} to pay on delivery</p>
  <p>Delivery at {TIMES[d.meal]} to {d.address}, {d.area}.</p>
  <a className={btn+' block'} href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(msg)}`}>Send details on WhatsApp</a>
  <button className="font-semibold text-leaf underline" onClick={reset}>Register another</button></div>
}

function Admin(){
 const [user,setUser]=useState(undefined),[tab,setTab]=useState('orders')
 useEffect(()=>{sb.auth.getSession().then(({data})=>setUser(data.session?.user||null));const {data}=sb.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[])
 if(user===undefined)return null
 if(!user)return <Login/>
 return <div className="mx-auto max-w-3xl p-4"><div className="mb-4 flex items-center justify-between"><h1 className="font-display text-2xl font-bold text-leaf">Owner dashboard</h1>
  <div className="flex gap-3 text-sm font-bold"><a href="#" className="text-leaf underline">View site</a><button onClick={()=>sb.auth.signOut()} className="text-red-700 underline">Log out</button></div></div>
  <div className="mb-4 grid grid-cols-4 gap-1">{[['orders','Orders'],['menu','Menu'],['settings','Settings'],['areas','Areas']].map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={'rounded-xl py-2 font-bold '+(tab===k?'bg-leaf text-white':'bg-white ring-1 ring-leaf/20')}>{l}</button>)}</div>
  {tab==='orders'&&<Orders/>}{tab==='menu'&&<MenuEd/>}{tab==='settings'&&<Settings/>}{tab==='areas'&&<Areas/>}</div>
}

function Login(){
 const [e,setE]=useState(''),[p,setP]=useState(''),[err,setErr]=useState('')
 const go=async ev=>{ev.preventDefault();const {error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)setErr('Wrong email or password')}
 return <form onSubmit={go} className={card+' mx-auto mt-20 max-w-sm space-y-3'}><h1 className="font-display text-2xl font-bold text-leaf">Owner login</h1>
  <input className={inp} type="email" placeholder="Email" value={e} onChange={x=>setE(x.target.value)}/><input className={inp} type="password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/>
  {err&&<p className="text-red-700">{err}</p>}<button className={btn+' w-full'}>Log in</button></form>
}

function Orders(){
 const [d,setD]=useState(today()),[rows,setRows]=useState([])
 const load=useCallback(async()=>{const {data}=await sb.from('orders').select('*').eq('order_date',d).order('meal').order('id');setRows(data||[])},[d]);useEffect(()=>{load()},[load])
 const set=async(id,status)=>{await sb.from('orders').update({status}).eq('id',id);load()}
 const live=rows.filter(r=>r.status!=='Cancelled')
 return <div className="space-y-3"><div className="flex items-center gap-3"><input type="date" className={inp+' !w-auto'} value={d} onChange={e=>setD(e.target.value)}/>
  <b>{['lunch','dinner'].map(m=>`${cap(m)}: ${live.filter(r=>r.meal===m).reduce((a,r)=>a+r.qty,0)}`).join(' · ')} · ₹{live.reduce((a,r)=>a+r.total,0)}</b></div>
  {!rows.length&&<p className={card}>No orders for this date.</p>}
  {rows.map(r=><div key={r.id} className={card}><div className="flex justify-between"><b>#{r.id} {r.name}</b><span className="font-bold text-saffron">{cap(r.meal)}</span></div>
   <p>{r.qty} × {r.tiffin} tiffin = ₹{r.total}</p><p className="text-sm">{r.address}, {r.area}</p>
   <div className="mt-2 flex items-center gap-2"><a className="font-bold text-leaf underline" href={'tel:'+r.phone}>{r.phone}</a>
    <select className={inp+' !w-auto'} value={r.status} onChange={e=>set(r.id,e.target.value)}>{['New','Confirmed','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></div></div>)}</div>
}

function MenuEd(){
 const [d,setD]=useState(today()),[m,setM]=useState('lunch'),[items,setItems]=useState(''),[img,setImg]=useState(''),[msg,setMsg]=useState('')
 useEffect(()=>{sb.from('menus').select('*').eq('menu_date',d).eq('meal',m).maybeSingle().then(({data})=>{setItems(data?.items||'');setImg(data?.image_url||'')})},[d,m])
 const upload=async e=>{const f=e.target.files[0];if(!f)return;setMsg('Uploading photo…');const path=`${Date.now()}-${f.name.replace(/\W/g,'')}`
  const {error}=await sb.storage.from('menu').upload(path,f);if(error)return setMsg(error.message);setImg(sb.storage.from('menu').getPublicUrl(path).data.publicUrl);setMsg('Photo added – press Save menu')}
 const save=async()=>{const {error}=await sb.from('menus').upsert({menu_date:d,meal:m,items,image_url:img||null},{onConflict:'menu_date,meal'});setMsg(error?error.message:'Menu saved ✓')}
 return <div className={card+' space-y-3'}><div className="flex gap-2"><input type="date" className={inp} value={d} onChange={e=>setD(e.target.value)}/>
  <select className={inp} value={m} onChange={e=>setM(e.target.value)}><option value="lunch">Lunch</option><option value="dinner">Dinner</option></select></div>
  <textarea rows="6" className={inp} placeholder={'Dal\nRice\n3 Rotli\nSabji\nSalad'} value={items} onChange={e=>setItems(e.target.value)}/>
  {img&&<img src={img} alt="" className="h-40 w-full rounded-xl object-cover"/>}<input type="file" accept="image/*" onChange={upload}/>
  <button className={btn+' w-full'} onClick={save}>Save menu</button>{msg&&<p className="font-semibold">{msg}</p>}</div>
}

function Settings(){
 const [s,setS]=useState(null),[msg,setMsg]=useState('')
 useEffect(()=>{sb.from('settings').select('*').single().then(({data})=>setS(data))},[])
 if(!s)return null
 const up=k=>e=>setS({...s,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value})
 const save=async()=>{const {error}=await sb.from('settings').update({...s,half_price:+s.half_price,full_price:+s.full_price,lunch_limit:+s.lunch_limit,dinner_limit:+s.dinner_limit}).eq('id',1);setMsg(error?error.message:'Saved ✓')}
 const F=(l,k,t='text')=><label className="block text-sm font-semibold">{l}<input type={t} className={inp+' mt-1'} value={s[k]} onChange={up(k)}/></label>
 return <div className={card+' space-y-3'}>
  <label className="flex items-center gap-3 text-lg font-bold"><input type="checkbox" className="h-6 w-6" checked={s.reg_open} onChange={up('reg_open')}/>Registrations open (master switch)</label>
  <div className="grid grid-cols-2 gap-3">{F('Half tiffin price ₹','half_price','number')}{F('Full tiffin price ₹','full_price','number')}
   {F('Lunch opens','lunch_open','time')}{F('Lunch closes','lunch_close','time')}{F('Lunch daily limit','lunch_limit','number')}<div/>
   {F('Dinner opens','dinner_open','time')}{F('Dinner closes','dinner_close','time')}{F('Dinner daily limit','dinner_limit','number')}</div>
  {F('WhatsApp number (with 91, no +)','whatsapp')}<button className={btn+' w-full'} onClick={save}>Save settings</button>{msg&&<p className="font-semibold">{msg}</p>}</div>
}

function Areas(){
 const [rows,setRows]=useState([]),[n,setN]=useState('')
 const load=async()=>{const {data}=await sb.from('areas').select('*').order('name');setRows(data||[])};useEffect(()=>{load()},[])
 const add=async()=>{if(!n.trim())return;await sb.from('areas').insert({name:n.trim()});setN('');load()}
 return <div className={card+' space-y-2'}><div className="flex gap-2"><input className={inp} placeholder="New delivery area" value={n} onChange={e=>setN(e.target.value)}/><button className={btn} onClick={add}>Add</button></div>
  {rows.map(a=><div key={a.id} className="flex items-center justify-between border-t border-leaf/10 pt-2"><span className={a.active?'':'line-through opacity-50'}>{a.name}</span>
   <span className="flex gap-3 text-sm font-bold"><button className="text-leaf" onClick={async()=>{await sb.from('areas').update({active:!a.active}).eq('id',a.id);load()}}>{a.active?'Pause':'Enable'}</button>
   <button className="text-red-700" onClick={async()=>{await sb.from('areas').delete().eq('id',a.id);load()}}>Delete</button></span></div>)}</div>
}
