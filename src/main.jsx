import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { Search, ShoppingCart, Menu, X, ArrowRight, Star, Package, LayoutDashboard, Boxes, ClipboardList, Users, Settings, LogOut, Copy, Share2, Plus, Minus, Trash2, ChevronRight, ShieldCheck, Truck, CheckCircle2, Film, Bookmark, Download, Volume2, VolumeX, Home, PlaySquare, LayoutGrid, Flame, Instagram, Facebook, Youtube } from 'lucide-react';
import './style.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnon ? createClient(supabaseUrl, supabaseAnon) : null;
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0));
const slugify = s => (s||'product').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const MAX_PHOTOS=5;
const photosOf=p=>p.images?.length?p.images:(p.image_url?[p.image_url]:[]);
const emptyProduct={name:'',category:'Accessories',price:'',mrp:'',stock:'',description:'',image_url:'',images:[],published:true,best_selling:false};
const sampleProducts = [
 {id:'demo-bag',name:'Test Backpack',slug:'test-backpack',category:'Accessories',price:750,mrp:1000,stock:4,description:'A smart everyday backpack with a clean, practical design.',image_url:'',published:true,featured:true,best_selling:true,specifications:{Colour:'Orange'},quantity_prices:[{qty:1,total:750},{qty:2,total:1400},{qty:3,total:2000},{qty:4,total:2500}]},
 {id:'demo-bottle',name:'Test Bottle',slug:'test-bottle',category:'Accessories',price:350,mrp:400,stock:3,description:'A handy everyday bottle.',image_url:'',published:true,featured:false,best_selling:false,specifications:{Colour:'Black'},quantity_prices:[{qty:1,total:350}]}
];
function App(){
 const [products,setProducts]=useState(sampleProducts),[loading,setLoading]=useState(false),[category,setCategory]=useState('All products'),[query,setQuery]=useState('');
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('stikzo-cart')||'[]')),[page,setPage]=useState(()=>location.hash==='#reels'?'reels':'home'),[selected,setSelected]=useState(null),[drawer,setDrawer]=useState(false);
 const [notice,setNotice]=useState(''),[checkout,setCheckout]=useState(false),[orderDone,setOrderDone]=useState(null),[admin,setAdmin]=useState(false),[session,setSession]=useState(null),[adminTab,setAdminTab]=useState('Dashboard');
 const [orders,setOrders]=useState([]),[customers,setCustomers]=useState([]),[authEmail,setAuthEmail]=useState(''),[authPassword,setAuthPassword]=useState('');
 const [form,setForm]=useState({full_name:'',mobile:'',email:'',house_name:'',street:'',city:'',district:'',state:'Kerala',pincode:''});
 const [productForm,setProductForm]=useState(emptyProduct);
 const [editing,setEditing]=useState(null);
 const [uploading,setUploading]=useState(false);
 const [ownerEmail,setOwnerEmail]=useState('');
 const [ordersSearch,setOrdersSearch]=useState('');
 const [myOrders,setMyOrders]=useState(()=>{try{return JSON.parse(localStorage.getItem('stikzo-my-orders')||'[]')}catch{return []}});
 const [myStatus,setMyStatus]=useState({});
 const [reviews,setReviews]=useState([]),[reviewForm,setReviewForm]=useState({product_id:'',reviewer_name:'',rating:5,comment:''}),[adminReviews,setAdminReviews]=useState([]);
 const [productMap,setProductMap]=useState({});
 const [reels,setReels]=useState([]),[reelForm,setReelForm]=useState({title:'',product_id:''}),[reelUploading,setReelUploading]=useState(false);
 const cartCount=cart.reduce((a,x)=>a+x.qty,0);
 const productUrl=p=>`${location.origin}/product/${p.slug}`;
 const show=n=>{setNotice(n);setTimeout(()=>setNotice(''),2600)};
 const loadProducts=async()=>{
   if(!supabase)return;
   setLoading(true);
   const {data,error}=await supabase.from('products').select('*').eq('published',true).order('created_at',{ascending:false});
   if(!error)setProducts(data || []);
   setLoading(false);
 };
 useEffect(()=>{loadProducts(); if(supabase){supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe();}},[]);
 useEffect(()=>{localStorage.setItem('stikzo-cart',JSON.stringify(cart));},[cart]);
 useEffect(()=>{localStorage.setItem('stikzo-my-orders',JSON.stringify(myOrders));},[myOrders]);
 useEffect(()=>{
   const match=location.pathname.match(/^\/product\/([^/]+)/);
   if(match){const p=products.find(x=>x.slug===match[1]); if(p){setSelected(p);setPage('product');}}
 },[products]);
 useEffect(()=>{if(page==='product'&&selected)history.replaceState({},'',`/product/${selected.slug}`); else if(page==='home')history.replaceState({},'','/');},[page,selected]);
 const filtered=useMemo(()=>products.filter(p=>(category==='All products'||(category==='Offers'?Number(p.mrp)>Number(p.price):p.category===category))&&(`${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()))),[products,category,query]);
 const categories=useMemo(()=>Array.from(new Set([...products.map(p=>p.category).filter(Boolean),'Offers'])),[products]);
 const bestList=useMemo(()=>products.filter(p=>p.best_selling),[products]);
 const unitTotal=(p,q)=>{const slabs=(p.quantity_prices||[]).slice().sort((a,b)=>Number(a.qty)-Number(b.qty));const exact=slabs.find(s=>Number(s.qty)===q);return exact?Number(exact.total):Number(p.price)*q;};
 const add=(p,q=1)=>{setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:Math.min(Number(p.stock)||99,x.qty+q)}:x):[...old,{...p,qty:q}];});show('Added to your cart');};
 const changeQty=(id,d)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:Math.max(1,Math.min(Number(x.stock)||99,x.qty+d))}:x));
 const subtotal=cart.reduce((s,p)=>s+unitTotal(p,p.qty),0);
 const openProduct=p=>{setSelected(p);setPage('product');setDrawer(false);window.scrollTo({top:0});};
 const goPage=p=>{setSelected(null);setPage(p);setDrawer(false);window.scrollTo({top:0});};
 const goHome=()=>{setCategory('All products');setQuery('');goPage('home');};
 const pickCategory=c=>{setCategory(c);goPage('home');setTimeout(()=>document.getElementById('products')?.scrollIntoView({behavior:'smooth'}),150);};
 const copyLink=async p=>{try{await navigator.clipboard.writeText(productUrl(p));show('Product link copied');}catch{show(productUrl(p));}};
 const shareLink=async p=>{if(navigator.share){try{await navigator.share({title:p.name,text:`Shop ${p.name} at STIKZO`,url:productUrl(p)});}catch{}}else copyLink(p);};
 const loadMyOrders=async()=>{
   if(!myOrders.length)return;
   try{
     const res=await fetch('/api/order-status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codes:myOrders.map(o=>o.order_code)})});
     const d=await res.json().catch(()=>({}));
     if(res.ok){const m={};(d.orders||[]).forEach(o=>{m[o.order_code]=o;});setMyStatus(m);}
     else show(d.error||'Could not load order status');
   }catch{show('Could not load order status');}
 };
 useEffect(()=>{if(page==='myorders')loadMyOrders();},[page]);
 const loadReels=async()=>{if(!supabase)return;const {data}=await supabase.from('reels').select('*').order('created_at',{ascending:false});setReels(data||[]);};
 useEffect(()=>{loadReels();},[]);
 const uploadReel=async e=>{
   const input=e.target,file=input.files?.[0];input.value='';
   if(!file)return;
   if(!supabase||!session){show('Owner login required');return;}
   const types={'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'};
   if(!types[file.type]){show('Use MP4, WEBM or MOV video');return;}
   if(file.size>200*1024*1024){show('Video must be under 200 MB');return;}
   setReelUploading(true);
   try{
     const path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${types[file.type]}`;
     const {error}=await supabase.storage.from('reels').upload(path,file,{contentType:file.type});
     if(error){show(error.message);return;}
     const url=supabase.storage.from('reels').getPublicUrl(path).data.publicUrl;
     const {error:e2}=await supabase.from('reels').insert({title:reelForm.title,video_url:url,storage_path:path,product_id:reelForm.product_id||null});
     if(e2){show(e2.message);return;}
     setReelForm({title:'',product_id:''});loadReels();show('Reel uploaded');
   }catch{show('Video upload failed');}
   finally{setReelUploading(false);}
 };
 const deleteReel=async r=>{if(!window.confirm('Delete this reel?'))return;if(r.storage_path)await supabase.storage.from('reels').remove([r.storage_path]);const {error}=await supabase.from('reels').delete().eq('id',r.id);if(error)show(error.message);else{show('Reel deleted');loadReels();}};
 const fetchReviews=async pid=>{if(!supabase||!pid)return [];const {data}=await supabase.from('reviews').select('*').eq('product_id',String(pid)).order('created_at',{ascending:false});return data||[];};
 useEffect(()=>{if(page==='product'&&selected)fetchReviews(selected.id).then(setReviews);},[page,selected]);
 const loadAdminReviews=()=>fetchReviews(reviewForm.product_id).then(setAdminReviews);
 useEffect(()=>{if(adminTab==='Products'&&reviewForm.product_id)loadAdminReviews();},[adminTab,reviewForm.product_id]);
 const addReview=async e=>{e.preventDefault();if(!supabase||!session){show('Owner login required');return;}if(!reviewForm.product_id){show('Select a product');return;}const {error}=await supabase.from('reviews').insert({product_id:String(reviewForm.product_id),reviewer_name:reviewForm.reviewer_name,rating:Number(reviewForm.rating),comment:reviewForm.comment});if(error){show(error.message);return;}setReviewForm({...reviewForm,reviewer_name:'',rating:5,comment:''});loadAdminReviews();show('Review added');};
 const deleteReview=async id=>{const {error}=await supabase.from('reviews').delete().eq('id',id);if(error)show(error.message);else{show('Review deleted');loadAdminReviews();}};
 const loadAdmin=async()=>{
   if(!supabase||!session)return;
   const [{data:o},{data:c},{data:pr}]=await Promise.all([supabase.from('orders').select('*, order_items(*)').order('created_at',{ascending:false}),supabase.from('customers').select('*').order('created_at',{ascending:false}),supabase.from('products').select('id,name,image_url')]);
   setOrders(o||[]);setCustomers(c||[]);setProductMap(Object.fromEntries((pr||[]).map(x=>[String(x.id),x])));
 };
 const saveTracking=async(id,f)=>{
   if(f.tracking_url&&!/^https?:\/\//i.test(f.tracking_url)){show('Tracking link must start with https://');return;}
   const {error}=await supabase.from('orders').update(f).eq('id',id);
   if(error)show(error.message);else{show('Tracking saved');loadAdmin();}
 };
 useEffect(()=>{if(admin&&session)loadAdmin();},[admin,session,adminTab]);
 const signIn=async e=>{e.preventDefault();if(!supabase){show('Add Supabase settings to enable owner login');return;}const {data,error}=await supabase.auth.signInWithPassword({email:authEmail,password:authPassword});if(error)show(error.message);else{setSession(data.session);setAdmin(true);setPage('admin');}};
 const signOut=async()=>{await supabase?.auth.signOut();setSession(null);setAdmin(false);setPage('home');};
 const submitOrder=async e=>{
   e.preventDefault(); if(!cart.length)return;
   if(!/^[6-9]\d{9}$/.test(form.mobile)){show('Enter a valid 10-digit mobile number');return;}
   if(!supabase){show('Connect Supabase to save real orders');return;}
   const payload={customer:form,items:cart.map(x=>({product_id:x.id,quantity:x.qty})),payment_method:'COD'};
   const res=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok){show(data.error||'Could not place order');return;}
   const placed=data.order;
   if(placed?.order_code){setMyOrders(old=>[{order_code:placed.order_code,total:placed.total,created_at:placed.created_at||new Date().toISOString()},...old.filter(x=>x.order_code!==placed.order_code)].slice(0,20));}
   setOrderDone(placed);setCart([]);setCheckout(false);setPage('success');
   setTimeout(()=>{setPage('order');},3000);
 };
 const uploadImages=async e=>{
   const input=e.target, files=Array.from(input.files||[]); input.value='';
   if(!files.length)return;
   if(!supabase||!session){show('Owner login required');return;}
   const left=MAX_PHOTOS-(productForm.images||[]).length;
   if(files.length>left){show(`Maximum ${MAX_PHOTOS} photos. You can add ${left} more`);return;}
   const types={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
   if(files.some(f=>!types[f.type])){show('Use JPG, PNG or WEBP photos');return;}
   if(files.some(f=>f.size>5*1024*1024)){show('Each photo must be under 5 MB');return;}
   setUploading(true);
   try{
     for(const file of files){
       const path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${types[file.type]}`;
       const {error}=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type});
       if(error){show(error.message);return;}
       const url=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
       setProductForm(f=>({...f,images:[...(f.images||[]),url]}));
     }
     show('Photos uploaded. Now tap Save product');
   }catch{show('Photo upload failed');}
   finally{setUploading(false);}
 };
 const removePhoto=url=>setProductForm(f=>({...f,images:f.images.filter(x=>x!==url)}));
 const makeCover=url=>setProductForm(f=>({...f,images:[url,...f.images.filter(x=>x!==url)]}));
 const saveProduct=async e=>{
   e.preventDefault();if(!supabase||!session){show('Owner login required');return;}
   if(uploading){show('Please wait, photos are uploading');return;}
   const images=productForm.images||[];
   if(!images.length){show('Add at least 1 product photo');return;}
   const row={...productForm,price:Number(productForm.price),mrp:Number(productForm.mrp||productForm.price),stock:Number(productForm.stock),slug:slugify(productForm.name),images,image_url:images[0],best_selling:!!productForm.best_selling,quantity_prices:[]};
   const result=editing?await supabase.from('products').update(row).eq('id',editing):await supabase.from('products').insert(row);
   if(result.error){show(result.error.message);return;}setProductForm(emptyProduct);setEditing(null);loadProducts();show('Product saved');
 };
 const updateStatus=async(id,status)=>{const {error}=await supabase.from('orders').update({status}).eq('id',id);if(error)show(error.message);else{show('Order status updated');loadAdmin();}};
 const deleteProduct=async p=>{
   if(!supabase||!session){show('Owner login required');return;}
   if(!window.confirm(`Delete "${p.name}"?`))return;
   const {error}=await supabase.from('products').delete().eq('id',p.id);
   if(error){const r=await supabase.from('products').update({published:false}).eq('id',p.id);if(r.error){show(r.error.message);return;}show('Product hidden from shop (it has orders, so full delete is not possible)');}
   else show('Product deleted');
   if(editing===p.id){setEditing(null);setProductForm(emptyProduct);}
   loadProducts();
 };
 const logo='/stikzo-logo.jpg';
 const Logo=()=> <div className="brand" onClick={goHome}><img src={logo} onError={e=>e.currentTarget.style.display='none'}/><span>STIK<span>ZO</span></span></div>;
 const ProductCard=({p})=>{const save=Math.max(0,Number(p.mrp)-Number(p.price));return <article className="product-card" style={{display:'flex',flexDirection:'column',height:'100%'}}><button className="product-image" onClick={()=>openProduct(p)}>{p.image_url?<img src={p.image_url}/>:<span className="placeholder">STIKZO</span>}{save>0&&<b className="discount">Save {money(save)}</b>}</button><div className="product-info" style={{display:'flex',flexDirection:'column',flex:1}}><h3 onClick={()=>openProduct(p)} style={{display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',lineHeight:1.3,minHeight:'2.6em',margin:'0 0 6px'}}>{p.name}</h3><div className="price">{money(p.price)} <del>{save>0?money(p.mrp):''}</del></div><div className="card-actions" style={{marginTop:'auto',paddingTop:10}}><button className="btn" style={{width:'100%'}} onClick={()=>{add(p);setPage('cart')}} disabled={!p.stock}>{p.stock?'Buy Now':'Out of stock'}</button></div></div></article>};
 const goAdmin=()=>{setPage('login');setAdmin(true);setDrawer(false)};
 const navItem=(label,Icon,pg,onClick)=>{const on=page===pg;return <button key={label} onClick={onClick} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3,background:'none',border:'none',padding:'6px 2px',color:on?'#FF9500':'#fff',fontSize:12,fontWeight:on?700:500,whiteSpace:'nowrap',cursor:'pointer'}}><Icon size={24} color="#171717" fill="#FF9500" strokeWidth={2}/>{label}</button>};
 return <><header className="topbar"><Logo/><div className="search"><Search size={17}/><input placeholder="Search for products" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>{setCategory('All products');goPage('home')}}>Search</button></div><button className="cart-button" onClick={()=>setPage('cart')}><ShoppingCart/><b>{cartCount}</b></button><button className="mobile-menu" onClick={()=>setDrawer(!drawer)}><Menu/></button></header>
 <nav className="nav" style={{display:'flex',justifyContent:'space-around',gap:0,padding:'6px 4px',overflowX:'visible'}}>{navItem('Home',Home,'home',goHome)}{navItem('Category',LayoutGrid,'category',()=>goPage('category'))}{navItem('Best selling',Flame,'best',()=>goPage('best'))}{navItem('My orders',Package,'myorders',()=>goPage('myorders'))}</nav>
 <main>
 {page==='home'&&<><section id="products"><div className="section-head"><div><p className="eyebrow">THE STIKZO EDIT</p><h2>{category==='All products'?'Popular products':category}</h2></div></div>{loading?<p>Loading products…</p>:<div className="products-grid">{filtered.map(p=><ProductCard key={p.id} p={p}/>)}</div>}{!filtered.length&&<div className="empty">No products found. Try another search.</div>}</section></>}
 {page==='category'&&<><div className="section-head"><div><p className="eyebrow">BROWSE</p><h2>Category</h2></div></div><div className="category-row">{categories.map(c=><button key={c} className="category" onClick={()=>pickCategory(c)}>{c}<ChevronRight size={16}/></button>)}</div></>}
 {page==='best'&&<><div className="section-head"><div><p className="eyebrow">TOP PICKS</p><h2>Best selling</h2></div></div>{loading?<p>Loading products…</p>:<div className="products-grid">{bestList.map(p=><ProductCard key={p.id} p={p}/>)}</div>}{!bestList.length&&<div className="empty">No best selling products yet.</div>}</>}
 {page==='myorders'&&<><div className="section-head"><div><p className="eyebrow">YOUR PURCHASES</p><h2>My orders</h2></div></div>{!myOrders.length?<div className="empty">No orders yet. <button className="text-link" onClick={goHome}>Start shopping</button></div>:<div className="box">{myOrders.map(o=><OrderTrack key={o.order_code} o={o} s={myStatus[o.order_code]}/>)}<button className="btn outline" onClick={loadMyOrders}>Refresh status</button></div>}</>}
 {page==='product'&&selected&&<><div className="crumb" onClick={()=>setPage('home')}>Home / {selected.category} / {selected.name}</div><div className="product-detail"><Gallery key={selected.id} product={selected}/><div className="detail-copy"><p className="eyebrow" style={{margin:'6px 0 2px'}}>{selected.category}</p><h1 style={{fontSize:22,lineHeight:1.25,margin:'2px 0 6px'}}>{selected.name}</h1><div style={{display:'flex',alignItems:'baseline',gap:12,flexWrap:'wrap'}}><div className="price big" style={{margin:0}}>{money(selected.price)} <del>{Number(selected.mrp)>Number(selected.price)?money(selected.mrp):''}</del></div><p className="save" style={{margin:0}}>You save {money(Math.max(0,selected.mrp-selected.price))}</p></div><p className={selected.stock<=5?'stock low':'stock'} style={{margin:'4px 0'}}>{selected.stock>0?`Only ${selected.stock} left in stock`:'Out of stock'}</p><QuantityBox key={selected.id} product={selected} onAdd={add} onBuy={(p,q)=>{add(p,q);setPage('cart')}} unitTotal={unitTotal}/><Description key={selected.id} text={selected.description}/><h3>Specifications</h3><div className="specs">{Object.entries(selected.specifications||{}).map(([k,v])=><div><b>{k}</b><span>{v}</span></div>)}</div><div className="share-row"><button className="btn outline" onClick={()=>copyLink(selected)}><Copy size={15}/> Copy product link</button><button className="btn outline" onClick={()=>shareLink(selected)}><Share2 size={15}/> Share</button></div></div></div><Reviews reviews={reviews}/>{(()=>{const others=products.filter(p=>p.id!==selected.id);const list=[...others.filter(p=>p.category===selected.category),...others.filter(p=>p.category!==selected.category)].slice(0,8);return list.length?<section style={{marginTop:24}}><div className="section-head"><div><p className="eyebrow">YOU MAY ALSO LIKE</p><h2>Similar products</h2></div></div><div className="products-grid">{list.map(p=><ProductCard key={p.id} p={p}/>)}</div></section>:null})()}</>}
 {page==='cart'&&<><div className="section-head"><div><p className="eyebrow">YOUR BAG</p><h2>Shopping cart</h2></div></div>{!cart.length?<div className="empty">Your cart is empty. <button className="text-link" onClick={()=>setPage('home')}>Continue shopping</button></div>:<div className="cart-layout"><div className="box">{cart.map(p=><div className="cart-line"><div className="cart-thumb">{p.image_url?<img src={p.image_url}/>:<span>STZ</span>}</div><div className="cart-product"><b>{p.name}</b><small>{money(unitTotal(p,p.qty))} for {p.qty}</small><div className="qty-control"><button onClick={()=>changeQty(p.id,-1)}><Minus size={14}/></button>{p.qty}<button onClick={()=>changeQty(p.id,1)}><Plus size={14}/></button></div></div><button className="icon-button" onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}><Trash2 size={17}/></button></div>)}</div><div className="box summary"><h3>Order summary</h3><div className="ln"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="ln"><span>Delivery</span><b>Calculated at checkout</b></div><div className="ln total"><span>Estimated total</span><b>{money(subtotal)}</b></div><button className="btn full" onClick={()=>setCheckout(true)}>Proceed to checkout</button><p className="muted">Cash on Delivery only</p></div></div>}</>}
 {page==='order'&&orderDone&&<div className="box order-view"><div className="success-icon"><CheckCircle2/></div><p className="eyebrow">ORDER DETAILS</p><h1>{orderDone.order_code||orderDone.id}</h1><p>Your COD order has been received.</p><div className="ln"><span>Status</span><b className="status">{orderDone.status||'Pending'}</b></div><div className="ln"><span>Total</span><b>{money(orderDone.total)}</b></div><button className="btn" onClick={()=>setPage('home')}>Continue shopping</button></div>}
 {page==='success'&&<div className="success-screen"><div className="success-icon"><CheckCircle2/></div><h1>Hey 👋 Your Order Has Been Confirmed!</h1><p>Thank you for shopping with STIKZO.</p><b>{orderDone?.order_code}</b><p>Redirecting to your order details…</p></div>}
 {page==='login'&&<div className="auth-wrap"><form className="box auth-card" onSubmit={signIn}><Logo/><p className="eyebrow">STIKZO OWNER PORTAL</p><h2>Welcome back</h2><label>Email address</label><input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} required/><label>Password</label><input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} required/><button className="btn full">Sign in to dashboard</button><small className="muted">Owner accounts are created in Supabase setup. Customer sign-in is not required to browse.</small></form></div>}
 {page==='admin'&&session&&<div className="admin-layout"><aside className="admin-side"><Logo/><p className="eyebrow">OWNER DASHBOARD</p>{[['Dashboard',LayoutDashboard],['Orders',ClipboardList],['Products',Boxes],['Reels',Film],['Customers',Users],['Settings',Settings]].map(([t,I])=><button className={adminTab===t?'selected':''} onClick={()=>setAdminTab(t)}><I size={17}/>{t}</button>)}<button onClick={signOut}><LogOut size={17}/>Sign out</button></aside><section className="admin-main"><div className="admin-head"><div><p className="eyebrow">STIKZO CONTROL CENTRE</p><h1>{adminTab}</h1></div><button className="btn outline" onClick={loadAdmin}>Refresh</button></div>
 {adminTab==='Dashboard'&&<><div className="stats"><Stat label="Total sales" value={money(orders.reduce((s,o)=>s+Number(o.total||0),0))}/><Stat label="Total orders" value={orders.length}/><Stat label="Today's orders" value={orders.filter(o=>new Date(o.created_at).toDateString()===new Date().toDateString()).length}/><Stat label="Pending orders" value={orders.filter(o=>o.status==='Pending').length}/></div><div className="stats status-stats">{['Pending','Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s=><Stat label={s} value={orders.filter(o=>o.status===s).length}/>)}</div><div className="box"><h3>Recent orders</h3><OrderTable orders={orders.slice(0,8)} customers={customers} productMap={productMap} updateStatus={updateStatus} saveTracking={saveTracking}/></div></>}
 {adminTab==='Orders'&&<div className="box"><OrderTable orders={orders.filter(o=>(o.order_code||'').toLowerCase().includes(ordersSearch.toLowerCase()))} customers={customers} productMap={productMap} updateStatus={updateStatus} saveTracking={saveTracking}/></div>}
 {adminTab==='Products'&&<><div className="box"><h3>{editing?'Edit product':'Add a product'}</h3><form className="product-form" onSubmit={saveProduct}><input placeholder="Product name" value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} required/><input placeholder="Category" value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}/><input type="number" placeholder="Selling price" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})} required/><input type="number" placeholder="MRP" value={productForm.mrp} onChange={e=>setProductForm({...productForm,mrp:e.target.value})}/><input type="number" placeholder="Stock" value={productForm.stock} onChange={e=>setProductForm({...productForm,stock:e.target.value})} required/><label style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',gap:8}}><input type="checkbox" checked={!!productForm.best_selling} onChange={e=>setProductForm({...productForm,best_selling:e.target.checked})} style={{width:'auto'}}/> Show in Best selling</label><div style={{gridColumn:'1 / -1'}}><b>Product photos ({(productForm.images||[]).length}/{MAX_PHOTOS}) · at least 1 required</b><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={uploadImages} disabled={uploading||(productForm.images||[]).length>=MAX_PHOTOS}/>{uploading&&<p>Uploading photos…</p>}<div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:10}}>{(productForm.images||[]).map((url,i)=><div key={url} style={{width:100}}><img src={url} alt={`Photo ${i+1}`} style={{width:100,height:100,objectFit:'cover',borderRadius:8}}/>{i===0?<small style={{display:'block'}}>Cover photo</small>:<button type="button" className="text-link" onClick={()=>makeCover(url)}>Make cover</button>}<button type="button" className="text-link" style={{display:'block'}} onClick={()=>removePhoto(url)}>Remove</button></div>)}</div></div><textarea placeholder="Description" value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/><button className="btn">Save product</button></form></div><div className="box"><h3>Products and share links</h3>{products.map(p=><div className="ln"><div><b>{p.name}{p.best_selling?' ⭐':''}</b><small className="block">{money(p.price)} · {p.stock} in stock</small><small className="block link">{productUrl(p)}</small></div><div className="share-row"><button className="btn outline" onClick={()=>copyLink(p)}><Copy size={14}/> Copy</button><button className="btn outline" onClick={()=>shareLink(p)}><Share2 size={14}/> Share</button><button className="btn outline" onClick={()=>{setEditing(p.id);setProductForm({...p,images:photosOf(p),price:String(p.price),mrp:String(p.mrp),stock:String(p.stock),best_selling:!!p.best_selling});window.scrollTo({top:0,behavior:'smooth'})}}>Edit</button><button className="btn outline" onClick={()=>deleteProduct(p)}>Delete</button></div></div>)}</div><div className="box"><h3>Product reviews</h3><form className="product-form" onSubmit={addReview}><select value={reviewForm.product_id} onChange={e=>setReviewForm({...reviewForm,product_id:e.target.value})} required><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><input placeholder="Reviewer name" value={reviewForm.reviewer_name} onChange={e=>setReviewForm({...reviewForm,reviewer_name:e.target.value})} required/><select value={reviewForm.rating} onChange={e=>setReviewForm({...reviewForm,rating:e.target.value})}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} stars</option>)}</select><textarea placeholder="Review text" value={reviewForm.comment} onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})}/><button className="btn">Add review</button></form>{adminReviews.map(r=><div className="ln" key={r.id}><div><b>{r.reviewer_name}</b> {'★'.repeat(r.rating)}<small className="block">{r.comment}</small></div><button type="button" className="btn outline" onClick={()=>deleteReview(r.id)}>Delete</button></div>)}</div></>}
 {adminTab==='Reels'&&<><div className="box"><h3>Upload a reel</h3><div className="product-form"><input placeholder="Reel title (optional)" value={reelForm.title} onChange={e=>setReelForm({...reelForm,title:e.target.value})}/><select value={reelForm.product_id} onChange={e=>setReelForm({...reelForm,product_id:e.target.value})}><option value="">No product link</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><div style={{gridColumn:'1 / -1'}}><b>Choose video (MP4/WEBM/MOV, max 200 MB)</b><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={uploadReel} disabled={reelUploading}/>{reelUploading&&<p>Uploading video… please wait</p>}</div></div></div><div className="box"><h3>Your reels</h3>{!reels.length&&<p className="muted">No reels yet.</p>}{reels.map(r=><div className="ln" key={r.id}><div style={{display:'flex',gap:10,alignItems:'center'}}><video src={r.video_url+'#t=0.1'} muted playsInline preload="metadata" style={{width:60,height:100,objectFit:'cover',borderRadius:8,background:'#000'}}/><b>{r.title||'Untitled reel'}</b></div><button type="button" className="btn outline" onClick={()=>deleteReel(r)}>Delete</button></div>)}</div></>}
 {adminTab==='Customers'&&<div className="box"><h3>Customer records</h3>{customers.map(c=><div className="ln" style={{userSelect:'text'}}><div><div><b>{c.full_name}</b><CopyBtn text={c.full_name||''}/></div><small className="block">📞 {c.mobile}<CopyBtn text={c.mobile||''}/></small>{c.email&&<small className="block">✉ {c.email}<CopyBtn text={c.email}/></small>}<small className="block">📍 {[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')}<CopyBtn text={[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')}/></small><div style={{marginTop:6}}><CopyBtn all text={[c.full_name,c.mobile,[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')].filter(Boolean).join('\n')}/></div></div></div>)}</div>}
 {adminTab==='Settings'&&<div className="box"><h3>Store settings</h3><p>Store branding: STIKZO · Orange / Black / White</p><p>Payment method: Cash on Delivery only</p><p>Product image uploads: configure the public product-images bucket in Supabase.</p></div>}
 </section></div>}
 {page==='newarrivals'&&<><div className="section-head"><div><p className="eyebrow">JUST IN</p><h2>New arrivals</h2></div></div><div className="products-grid">{products.slice(0,4).map(p=><ProductCard key={p.id} p={p}/>)}</div>{!products.length&&<div className="empty">No products yet.</div>}</>}
 {page==='about'&&<AboutPage goHome={goHome} goReseller={()=>goPage('reseller')}/>}
 {page==='reseller'&&<ResellerPage/>}
 </main>
 <footer><div className="footer-inner"><div><Logo/><p>Smart Shopping. Best Deals.</p></div><div><b>Shop</b><a onClick={goHome}>Home</a><a onClick={()=>setPage('cart')}>Your cart</a></div><div><b>Help</b><a>Contact us</a><a>Returns & refunds</a><a>Privacy</a><a onClick={goAdmin}>Owner login</a></div><div><b>Follow us</b><div style={{display:'flex',gap:18,marginTop:12}}><a href="https://www.instagram.com/stikzo.in" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{color:'#fff',display:'inline-flex'}}><Instagram size={30} color="#fff"/></a><a href="https://www.facebook.com/share/191TZYqUtV/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style={{color:'#fff',display:'inline-flex'}}><Facebook size={30} color="#fff"/></a><a href="https://youtube.com/@stikzo.in-hk8xh2wu9u" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style={{color:'#fff',display:'inline-flex'}}><Youtube size={30} color="#fff"/></a></div></div></div><p className="copyright">© {new Date().getFullYear()} STIKZO. All rights reserved.</p></footer>
 {checkout&&<div className="modal-backdrop"><form className="checkout-modal" onSubmit={submitOrder}><button type="button" className="close" onClick={()=>setCheckout(false)}><X/></button><p className="eyebrow">FINAL STEP</p><h2>Delivery details</h2><div className="form-grid">{[['full_name','Full name'],['mobile','Mobile number'],['email','Email (optional)'],['house_name','House name / Building'],['street','Street / Location'],['city','City'],['district','District'],['state','State'],['pincode','PIN code']].map(([k,l])=><label>{l}<input required={k!=='email'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}</div><div className="box payment"><b>Payment method</b><p><ShieldCheck size={16}/> Cash on Delivery only</p></div><div className="ln total"><span>Order total</span><b>{money(subtotal)}</b></div><button className="btn full">Confirm COD order</button><small className="muted">Your details are used to process and deliver your order.</small></form></div>}
 {drawer&&<div className="mobile-drawer"><button onClick={()=>setDrawer(false)}><X/></button><button onClick={goHome}>Home</button><button onClick={()=>goPage('category')}>Category</button><button onClick={()=>goPage('best')}>Best selling</button><button onClick={()=>goPage('newarrivals')}>New arrivals</button><button onClick={()=>goPage('myorders')}>My orders</button><button onClick={()=>{setPage('cart');setDrawer(false)}}>Cart ({cartCount})</button><button onClick={()=>goPage('about')}>About us</button><button onClick={goAdmin}>Owner login</button><button onClick={()=>goPage('reseller')} style={{background:'#FF9500',color:'#fff',fontWeight:700,borderRadius:8}}>Join as a STIKZO Reseller</button></div>}
 {page==='reels'&&<ReelsView reels={reels} products={products} openProduct={openProduct} onClose={goHome} show={show}/>}
 {notice&&<div className="toast" style={{zIndex:2000}}>{notice}</div>}
 </>;
}
function ReelItem({r,product,muted,saved,onSave,onShare,onDownload,onShop,onTap}){
 const ref=useRef(null);
 useEffect(()=>{const v=ref.current;if(!v)return;const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){v.play().catch(()=>{});}else{v.pause();}},{threshold:0.7});io.observe(v);return()=>io.disconnect();},[]);
 useEffect(()=>{if(ref.current)ref.current.muted=muted;},[muted]);
 const rb={width:46,height:46,borderRadius:'50%',background:'#000',color:'#fff',border:'1px solid rgba(255,255,255,.4)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',padding:0};
 const lb={color:'#fff',fontSize:11,textAlign:'center',marginTop:3,textShadow:'0 1px 3px #000'};
 const side=(icon,label,onClick)=><div style={{display:'flex',flexDirection:'column',alignItems:'center'}}><button type="button" aria-label={label} onClick={onClick} style={rb}>{icon}</button><span style={lb}>{label}</span></div>;
 return <div style={{height:'100dvh',scrollSnapAlign:'start',scrollSnapStop:'always',position:'relative',background:'#000'}}>
  <video ref={ref} src={r.video_url} loop playsInline muted preload="metadata" onClick={onTap} style={{width:'100%',height:'100%',objectFit:'contain',background:'#000'}}/>
  <div style={{position:'absolute',right:10,bottom:120,display:'flex',flexDirection:'column',gap:16,zIndex:3}}>
   {side(<Bookmark size={20} fill={saved?'#fff':'none'}/>,saved?'Saved':'Save',onSave)}
   {side(<Share2 size={20}/>,'Share',onShare)}
   {side(<Download size={20}/>,'Download',onDownload)}
   {side(muted?<VolumeX size={20}/>:<Volume2 size={20}/>,muted?'Sound off':'Sound on',onTap)}
  </div>
  {r.title&&<b style={{position:'absolute',left:14,right:80,bottom:92,color:'#fff',fontSize:15,textShadow:'0 1px 4px #000',zIndex:3}}>{r.title}</b>}
  {product&&<button className="btn" style={{position:'absolute',bottom:34,left:'50%',transform:'translateX(-50%)',minWidth:170,background:'#FF9500',color:'#fff',border:'none',zIndex:3}} onClick={onShop}>Shop now</button>}
 </div>}
function ReelsView({reels,products,openProduct,onClose,show}){
 const [muted,setMuted]=useState(true);
 const [tab,setTab]=useState('all');
 const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('stikzo-saved-reels')||'[]')}catch{return []}});
 useEffect(()=>{localStorage.setItem('stikzo-saved-reels',JSON.stringify(saved));},[saved]);
 useEffect(()=>{const o=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=o;};},[]);
 const rnd=useRef({});
 const rkey=id=>rnd.current[id]??(rnd.current[id]=Math.random());
 const list=(tab==='saved'?reels.filter(r=>saved.includes(r.id)):reels.slice()).sort((a,b)=>rkey(a.id)-rkey(b.id));
 const toggleSave=r=>{const was=saved.includes(r.id);setSaved(x=>was?x.filter(y=>y!==r.id):[...x,r.id]);show(was?'Removed from saved':'Reel saved');};
 const share=async r=>{const url=`${location.origin}/#reels`;try{if(navigator.share){await navigator.share({title:r.title||'STIKZO reel',text:'Watch this on STIKZO',url});}else{await navigator.clipboard.writeText(url);show('Link copied');}}catch{}};
 const download=async r=>{show('Downloading…');try{const res=await fetch(r.video_url);if(!res.ok)throw new Error('failed');const b=await res.blob();const ext=(r.video_url.split('.').pop()||'mp4').split('?')[0];const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`stikzo-reel.${ext}`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}catch{window.open(r.video_url,'_blank');}};
 const pill=on=>({padding:'6px 14px',borderRadius:20,border:'1px solid rgba(255,255,255,.4)',background:on?'#fff':'#000',color:on?'#000':'#fff',fontSize:13,cursor:'pointer'});
 return <div style={{position:'fixed',inset:0,zIndex:100,background:'#000'}}>
  <div style={{position:'absolute',top:0,left:0,right:0,zIndex:5,display:'flex',alignItems:'center',gap:8,padding:'12px 12px',background:'linear-gradient(#000a,transparent)'}}>
   <button type="button" aria-label="Close" onClick={onClose} style={{width:40,height:40,borderRadius:'50%',background:'#000',color:'#fff',border:'1px solid rgba(255,255,255,.4)',display:'flex',alignItems:'center',justifyContent:'center',padding:0}}><X size={20}/></button>
   <button type="button" style={pill(tab==='all')} onClick={()=>setTab('all')}>Reels</button>
   <button type="button" style={pill(tab==='saved')} onClick={()=>setTab('saved')}>Saved</button>
  </div>
  <div style={{height:'100%',overflowY:'scroll',scrollSnapType:'y mandatory'}}>
   {!list.length&&<div style={{height:'100dvh',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',padding:20,textAlign:'center'}}>{tab==='saved'?'No saved reels yet.':'No reels yet.'}</div>}
   {list.map(r=><ReelItem key={r.id} r={r} product={products.find(p=>String(p.id)===String(r.product_id))} muted={muted} saved={saved.includes(r.id)} onSave={()=>toggleSave(r)} onShare={()=>share(r)} onDownload={()=>download(r)} onShop={()=>openProduct(products.find(p=>String(p.id)===String(r.product_id)))} onTap={()=>setMuted(m=>!m)}/>)}
  </div>
 </div>}
function ImageViewer({images,start,onClose}){
 const sc=useRef(null);
 const [i,setI]=useState(start);
 const [zoom,setZoom]=useState(false);
 useEffect(()=>{const el=sc.current;if(el)el.scrollLeft=start*el.clientWidth;const o=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=o;};},[]);
 const onScroll=e=>{const el=e.currentTarget;const n=Math.round(el.scrollLeft/el.clientWidth);if(n!==i){setI(n);setZoom(false);}};
 return <div style={{position:'fixed',inset:0,zIndex:300,background:'#000'}}>
  <button type="button" aria-label="Close" onClick={()=>onClose(i)} style={{position:'absolute',top:14,left:14,zIndex:5,width:42,height:42,borderRadius:'50%',background:'#000',color:'#fff',border:'1px solid rgba(255,255,255,.4)',display:'flex',alignItems:'center',justifyContent:'center',padding:0}}><X size={22}/></button>
  <div style={{position:'absolute',top:22,right:16,zIndex:5,color:'#fff',fontSize:14}}>{i+1} / {images.length}</div>
  <div ref={sc} onScroll={onScroll} style={{height:'100%',display:'flex',overflowX:zoom?'hidden':'auto',scrollSnapType:'x mandatory'}}>
   {images.map((u,n)=><div key={u} style={{flex:'0 0 100%',height:'100%',scrollSnapAlign:'center',scrollSnapStop:'always',overflow:zoom&&n===i?'auto':'hidden',display:'flex'}}><img src={u} alt="" onClick={()=>setZoom(z=>!z)} style={zoom&&n===i?{width:'250%',maxWidth:'none',height:'auto',flex:'none',margin:'auto'}:{maxWidth:'100%',maxHeight:'100%',objectFit:'contain',margin:'auto'}}/></div>)}
  </div>
  <div style={{position:'absolute',bottom:22,left:0,right:0,textAlign:'center',color:'#fff',fontSize:12,opacity:.8}}>Tap to zoom · Swipe for next photo</div>
 </div>}
function Gallery({product}){const photos=photosOf(product),[active,setActive]=useState(0),[view,setView]=useState(false);return <div><div className="detail-image" style={{cursor:'zoom-in'}} onClick={()=>photos.length&&setView(true)}>{photos.length?<img src={photos[active]||photos[0]} alt={product.name}/>:<div className="placeholder large">STIKZO</div>}</div>{photos.length>1&&<div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>{photos.map((url,i)=><button type="button" key={url} aria-label={`Show photo ${i+1}`} onClick={()=>setActive(i)} style={{width:60,height:60,padding:0,overflow:'hidden',borderRadius:8,background:'#fff',border:i===active?'2px solid #FF7900':'1px solid #ddd'}}><img src={url} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/></button>)}</div>}{view&&<ImageViewer images={photos} start={active} onClose={n=>{setActive(n);setView(false);}}/>}</div>}
function QuantityBox({product,onAdd,onBuy,unitTotal}){const [qty,setQty]=useState(1);return <div className="quantity-box" style={{padding:'10px 12px',margin:'8px 0'}}><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:10}}><div style={{display:'flex',alignItems:'center',gap:10}}><b>Qty</b><div className="qty-control"><button onClick={()=>setQty(Math.max(1,qty-1))}><Minus size={14}/></button>{qty}<button onClick={()=>setQty(Math.min(Number(product.stock)||1,qty+1))}><Plus size={14}/></button></div></div><b>{money(unitTotal(product,qty))}</b></div><button className="btn full" disabled={!product.stock} onClick={()=>onBuy(product,qty)}>Buy Now</button><button className="btn outline full" style={{marginTop:8}} disabled={!product.stock} onClick={()=>onAdd(product,qty)}>Add to Cart</button></div>}
function Description({text}){const [open,setOpen]=useState(false);const t=text||'';const clamp={whiteSpace:'pre-line',...(open?{}:{display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'})};return <div><p className="detail-description" style={clamp}>{t}</p>{(t.length>90||t.includes('\n'))&&<button type="button" className="btn" style={{background:'#111',color:'#fff',padding:'6px 14px',marginTop:6}} onClick={()=>setOpen(!open)}>{open?'See less':'See more'}</button>}</div>}
function Reviews({reviews}){const avg=reviews.length?(reviews.reduce((a,r)=>a+Number(r.rating),0)/reviews.length).toFixed(1):null;return <section className="box" style={{marginTop:20}}><h3>Customer reviews</h3>{avg&&<p><b>{avg} ★</b> · {reviews.length} review{reviews.length>1?'s':''}</p>}{!reviews.length&&<p className="muted">No reviews yet.</p>}{reviews.map(r=><div key={r.id} style={{borderTop:'1px solid #eee',padding:'10px 0'}}><b>{r.reviewer_name}</b><div style={{color:'#FF7900'}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>{r.comment&&<p style={{margin:'4px 0 0'}}>{r.comment}</p>}</div>)}</section>}
function CopyBtn({text,all}){const [done,setDone]=useState(false);const go=async()=>{try{await navigator.clipboard.writeText(text);}catch{const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');}catch{}t.remove();}setDone(true);setTimeout(()=>setDone(false),1500);};return <button type="button" onClick={go} style={{marginLeft:8,padding:'2px 8px',fontSize:12,border:'1px solid #bbb',borderRadius:6,background:done?'#e8f7e8':'#fff',color:'#111',cursor:'pointer'}}>{done?'Copied ✓':(all?'Copy all':'Copy')}</button>}
function Stat({label,value}){return <div className="stat"><small>{label}</small><b>{value}</b></div>}
function TrackingEditor({o,onSave}){const [c,setC]=useState(o.courier||''),[t,setT]=useState(o.tracking_id||''),[u,setU]=useState(o.tracking_url||'');return <div style={{marginTop:8,display:'grid',gap:4,minWidth:170}}><input placeholder="Courier name" value={c} onChange={e=>setC(e.target.value)}/><input placeholder="Tracking ID" value={t} onChange={e=>setT(e.target.value)}/><input placeholder="Tracking link (https://...)" value={u} onChange={e=>setU(e.target.value)}/><button type="button" className="btn outline" onClick={()=>onSave(o.id,{courier:c.trim(),tracking_id:t.trim(),tracking_url:u.trim()})}>Save tracking</button></div>}
function OrderTrack({o,s}){const st=s?.status||'Pending';const steps=['Pending','Confirmed','Packed','Shipped','Delivered'];const idx=steps.indexOf(st);const safe=s?.tracking_url&&/^https?:\/\//i.test(s.tracking_url);return <div style={{borderBottom:'1px solid #eee',padding:'14px 0'}}><div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}><div><b>{o.order_code}</b><small className="block">{new Date(o.created_at).toLocaleString()}</small><small className="block">{money(s?.total??o.total)}</small></div><span className="status">{st}</span></div>{(s?.items||[]).map((it,n)=><div key={n} style={{display:'flex',gap:12,alignItems:'center',marginTop:12}}>{it.image_url?<img src={it.image_url} alt="" style={{width:64,height:64,objectFit:'cover',borderRadius:8,border:'1px solid #eee'}}/>:<div style={{width:64,height:64,background:'#eee',borderRadius:8}}/>}<div><b style={{display:'block'}}>{it.name}</b><small>Qty: {it.quantity}</small></div></div>)}{st==='Cancelled'?<p style={{color:'#b00020',margin:'10px 0 0'}}>This order was cancelled.</p>:<div style={{display:'flex',marginTop:12}}>{steps.map((x,n)=><div key={x} style={{flex:1,textAlign:'center'}}><div style={{width:18,height:18,borderRadius:'50%',margin:'0 auto',background:n<=idx?'#FF7900':'#ddd'}}/><small style={{display:'block',fontSize:10,marginTop:4,color:n<=idx?'#111':'#888'}}>{x}</small></div>)}</div>}{(s?.courier||s?.tracking_id)?<div style={{marginTop:10}}>{s.courier&&<small className="block">Courier: <b>{s.courier}</b></small>}{s.tracking_id&&<small className="block">Tracking ID: <b>{s.tracking_id}</b><CopyBtn text={s.tracking_id}/></small>}{safe&&<a className="btn" href={s.tracking_url} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',marginTop:8}}>Track order</a>}</div>:<small className="block" style={{marginTop:10,color:'#777'}}>Tracking details will appear here after your order is shipped.</small>}</div>}
function OrderTable({orders,customers=[],productMap={},updateStatus,saveTracking}){return <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer details</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>{orders.map(o=>{const c=customers.find(x=>x.mobile===o.mobile)||{};const v=k=>c[k]||o[k]||'';const addr=[v('house_name'),v('street'),v('city'),v('district'),v('state'),v('pincode')].filter(Boolean).join(', ');return <tr key={o.id}><td><b>{o.order_code}</b><small className="block">{new Date(o.created_at).toLocaleString()}</small>{(o.order_items||[]).map((it,n)=>{const pr=productMap[String(it.product_id)]||{};return <div key={n} style={{display:'flex',gap:8,alignItems:'center',marginTop:6}}>{pr.image_url?<img src={pr.image_url} alt="" style={{width:44,height:44,objectFit:'cover',borderRadius:6}}/>:<div style={{width:44,height:44,background:'#eee',borderRadius:6}}/>}<small>{pr.name||it.product_name||it.product_id} × {it.quantity}</small></div>})}</td><td style={{userSelect:'text',minWidth:210}}>{(()=>{const nm=v('full_name')||o.customer_name||'';const ph=o.mobile||v('mobile')||'';return <><div><b>{nm}</b><CopyBtn text={nm}/></div><small className="block">📞 {ph}<CopyBtn text={ph}/></small>{v('email')&&<small className="block">✉ {v('email')}<CopyBtn text={v('email')}/></small>}{addr&&<small className="block">📍 {addr}<CopyBtn text={addr}/></small>}<div style={{marginTop:6}}><CopyBtn all text={[nm,ph,addr].filter(Boolean).join('\n')}/></div></>})()}</td><td>{money(o.total)}</td><td><span className="status">{o.status}</span></td><td><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{['Pending','Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s=><option>{s}</option>)}</select>{saveTracking&&<TrackingEditor o={o} onSave={saveTracking}/>}</td></tr>})}</tbody></table></div>}
function AboutPage({goHome,goReseller}){return <div className="box" style={{maxWidth:720,margin:'0 auto',lineHeight:1.6}}><p className="eyebrow">ABOUT US</p><h2>About Us – STIKZO</h2><p><b>Welcome to STIKZO, your everyday shopping destination!</b></p><p>At STIKZO, we believe that shopping should be simple, affordable, and enjoyable. Our goal is to bring you carefully selected products that combine quality, style, and value at budget-friendly prices.</p><p>From everyday essentials to trending products, we aim to make your online shopping experience convenient and hassle-free.</p><h3>Why Choose STIKZO?</h3><ul style={{paddingLeft:20}}><li><b>Premium Picks:</b> Carefully selected products for everyday needs.</li><li><b>Budget-Friendly Deals:</b> Great value at affordable prices.</li><li><b>Quality Focus:</b> Products selected with customer satisfaction in mind.</li><li><b>Easy Shopping:</b> A simple and convenient online shopping experience.</li><li><b>Customer Support:</b> We are here to help you with your shopping queries.</li></ul><p>Our mission is to make quality shopping accessible to everyone without compromising on value.</p><p><b>STIKZO – Smart Shopping, Better Deals!</b></p><p>Thank you for choosing STIKZO. ❤️</p><button className="btn" style={{background:'#FF9500',color:'#fff',border:'none'}} onClick={goReseller}>Become a STIKZO Reseller Partner</button> <button className="btn outline" onClick={goHome}>Continue shopping</button></div>}
function ResellerPage(){const h={color:'#FF7900'};return <div className="box" style={{maxWidth:720,margin:'0 auto',lineHeight:1.6}}><p className="eyebrow" style={h}>PARTNER PROGRAM</p><h2>Become a STIKZO Reseller Partner! 🚀</h2><p>Want to earn money by promoting products online?</p><p>Join the STIKZO Partner Program and turn your social media presence into an earning opportunity!</p><h3 style={h}>How It Works</h3><ol style={{paddingLeft:20}}><li>Join our partner program.</li><li>Choose products from our website.</li><li>Share product photos and videos on Instagram, WhatsApp and other social media platforms.</li><li>Bring customers to STIKZO.</li><li>Earn commission for every successful order through your promotion.</li></ol><h3 style={h}>Commission Structure 💰</h3><ul style={{paddingLeft:20}}><li><b>First 10 Successful Orders:</b> Earn ₹10–₹20 per order, depending on the product.</li><li><b>After 10 Successful Orders:</b> Get a higher, product-specific percentage commission.</li></ul><h3 style={h}>Payment Policy</h3><ul style={{paddingLeft:20}}><li>Commission is applicable only for successfully delivered orders.</li><li>Cancelled or returned orders are not eligible.</li><li>Payments will be processed within 7–10 working days after successful delivery.</li></ul><h3 style={h}>Why Join STIKZO?</h3><ul style={{paddingLeft:20}}><li>No joining fee.</li><li>No need to purchase products or maintain stock.</li><li>Promote using your social media accounts.</li><li>Earn based on your successful sales.</li></ul><h3 style={h}>Ready to Start?</h3><p>Become a part of the STIKZO family and grow with us!</p><p><b>STIKZO – Share, Promote & Earn!</b></p></div>}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}
createRoot(document.getElementById('root')).render(<App/>); 
