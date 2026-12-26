import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { Search, ShoppingCart, Menu, X, ArrowRight, Star, Package, LayoutDashboard, Boxes, ClipboardList, Users, Settings, LogOut, Copy, Share2, Plus, Minus, Trash2, ChevronRight, ShieldCheck, Truck, CheckCircle2, Film, Bookmark, Download, Volume2, VolumeX, Home, PlaySquare, LayoutGrid, Flame, Instagram, Facebook, Youtube, User, Sparkles, Info, Megaphone, Shirt, Footprints, Utensils, CookingPot, Zap, Plug, Headphones, Watch, Lamp, Smartphone, Glasses, Gem, ShoppingBag, CupSoda, Coffee, Tag } from 'lucide-react';
import './style.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnon ? createClient(supabaseUrl, supabaseAnon) : null;
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0));
const slugify = s => (s||'product').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const MAX_PHOTOS=5;
const photosOf=p=>p.images?.length?p.images:(p.image_url?[p.image_url]:[]);
const emptyProduct={name:'',category:'Accessories',price:'',mrp:'',stock:'',description:'',image_url:'',images:[],published:true,best_selling:false,affiliate_commission:''};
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
 const [myStatus,setMyStatus]=useState({});const [viewOrder,setViewOrder]=useState(null);const [affProducts,setAffProducts]=useState([]);const [affStats,setAffStats]=useState(null),[affStatsErr,setAffStatsErr]=useState(''),[affStatsBusy,setAffStatsBusy]=useState(false);
 const [reviews,setReviews]=useState([]),[reviewForm,setReviewForm]=useState({product_id:'',reviewer_name:'',rating:5,comment:''}),[adminReviews,setAdminReviews]=useState([]);
 const [productMap,setProductMap]=useState({});
 const [reels,setReels]=useState([]),[reelForm,setReelForm]=useState({title:'',product_id:''}),[reelUploading,setReelUploading]=useState(false);
 const [affiliate,setAffiliate]=useState(null),[affiliates,setAffiliates]=useState([]),[affSales,setAffSales]=useState([]),[affBusy,setAffBusy]=useState(false),[termsOk,setTermsOk]=useState(false);
 const [affForm,setAffForm]=useState({first_name:'',age:'',gender:'',qualification:'',state:'Kerala',district:'',city:'',languages:'',dob:'',phone:'',platforms:[],correct:''});
 const [affPay,setAffPay]=useState({method:'',gpay_number:'',gpay_name:'',bank_name:'',bank_holder:'',bank_account:'',bank_ifsc:''});
 const [authReady,setAuthReady]=useState(false),[loginOpen,setLoginOpen]=useState(false),[loginStep,setLoginStep]=useState('details'),[loginForm,setLoginForm]=useState({name:'',email:'',age:''}),[otp,setOtp]=useState(''),[loginBusy,setLoginBusy]=useState(false),[cool,setCool]=useState(0);
 const termsRef=useRef(null);
 const pageRef=useRef(page);pageRef.current=page;
 const [installEvt,setInstallEvt]=useState(null);
 const standalone=typeof window!=='undefined'&&((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true);
 const isOwner=session?.user?.email==='stikzoc@gmail.com';
 const isAffiliate=!!(affiliate&&affiliate.payout_method);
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
 useEffect(()=>{try{const ref=new URLSearchParams(location.search).get('ref');if(ref&&/^[A-Za-z0-9]{4,16}$/.test(ref))localStorage.setItem('stikzo-ref',JSON.stringify({code:ref.toUpperCase(),t:Date.now()}));}catch{}},[]);
 useEffect(()=>{loadProducts(); if(supabase){supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthReady(true);}); const {data:{subscription}}=supabase.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY')setRecovery(true);setSession(s);});return()=>subscription.unsubscribe();}},[]);
 useEffect(()=>{localStorage.setItem('stikzo-cart',JSON.stringify(cart));},[cart]);
 const [gateEmail,setGateEmail]=useState(''),[gatePass,setGatePass]=useState(''),[gateStep,setGateStep]=useState('email'),[gateBusy,setGateBusy]=useState(false),[gateMsg,setGateMsg]=useState(''),[recovery,setRecovery]=useState(()=>/type=recovery/.test(location.hash)),[newPass,setNewPass]=useState(''),[recBusy,setRecBusy]=useState(false),[newPass2,setNewPass2]=useState('');
 const productsRef=useRef(products);productsRef.current=products;
 useEffect(()=>{
   const slugNow=selected?.slug||(page==='orderdetail'?viewOrder:'')||'';const key=`${page}|${slugNow}|${category}`;
   const url=page==='product'&&selected?`/product/${selected.slug}`:(page==='reels'?'/#reels':'/');
   const st=history.state;
   if(st&&st.k===key)return;
   const entry={k:key,page,slug:slugNow||null,category,y:0};
   if(!st||!st.k){if(page==='home'&&/^\/product\//.test(location.pathname))return;history.replaceState(entry,'',url);return;}
   history.pushState(entry,'',url);
 },[page,selected,category,viewOrder]);
 useEffect(()=>{
   const on=e=>{const st=e.state;setDrawer(false);setCheckout(false);
     if(!st||!st.k){setSelected(null);setPage('home');setCategory('All products');return;}
     setCategory(st.category||'All products');
     if(st.page==='product'){const p=productsRef.current.find(x=>x.slug===st.slug);if(p){setSelected(p);setPage('product');}else{setSelected(null);setPage('home');}}
     else if(st.page==='orderdetail'&&st.slug){setSelected(null);setViewOrder(st.slug);setPage('orderdetail');}
     else{setSelected(null);setPage(st.page||'home');}
     const y=st.y||0;setTimeout(()=>window.scrollTo(0,y),60);setTimeout(()=>window.scrollTo(0,y),350);};
   window.addEventListener('popstate',on);return()=>window.removeEventListener('popstate',on);
 },[]);
 useEffect(()=>{let t;const on=()=>{clearTimeout(t);t=setTimeout(()=>{const s=history.state;if(s&&s.k)history.replaceState({...s,y:window.scrollY},'');},120)};window.addEventListener('scroll',on,{passive:true});return()=>{window.removeEventListener('scroll',on);clearTimeout(t);};},[]);
 const sendReset=async e=>{
   e.preventDefault();if(gateBusy)return;
   const em=gateEmail.trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){setGateMsg('Enter a valid Gmail address');return;}
   setGateEmail(em);setGateBusy(true);setGateMsg('');
   try{const {error}=await supabase.auth.resetPasswordForEmail(em,{redirectTo:location.origin});
     setGateMsg(error?(/rate|limit/i.test(error.message)?'Too many tries. Please wait a little and try again.':error.message):`Reset link sent to ${em}. Open that mail on this phone and tap the link.`);
   }catch{setGateMsg('Could not send the reset mail. Try again.');}
   setGateBusy(false);
 };
 const saveNewPass=async e=>{
   e.preventDefault();if(recBusy)return;
   if(!/^\d{6}$/.test(newPass)){setGateMsg('Enter exactly 6 digits');return;}
   if(newPass!==newPass2){setGateMsg('The two passwords do not match');return;}
   setRecBusy(true);setGateMsg('');
   const {error}=await supabase.auth.updateUser({password:newPass+'@Stikzo'});
   setRecBusy(false);
   if(error){setGateMsg(error.message);return;}
   try{history.replaceState(null,'',location.pathname);}catch{}
   setNewPass('');setNewPass2('');setRecovery(false);setGateMsg('');show('Password changed. You are logged in.');
 };
 const gateNext=e=>{e.preventDefault();const em=gateEmail.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){setGateMsg('Enter a valid Gmail address');return;}setGateEmail(em);setGateMsg('');setGatePass('');setGateStep('pass');};
 const gateSubmit=async e=>{
   e.preventDefault();if(gateBusy)return;
   if(gatePass.length<6){setGateMsg('Enter your 6-digit password');return;}
   setGateBusy(true);setGateMsg('');
   try{
     const six=/^\d{6}$/.test(gatePass),strong=gatePass+'@Stikzo';
     let res=await supabase.auth.signInWithPassword({email:gateEmail,password:six?strong:gatePass});
     if(res.error&&six&&/invalid login credentials/i.test(res.error.message))res=await supabase.auth.signInWithPassword({email:gateEmail,password:gatePass});
     if(!res.error){setSession(res.data.session);}
     else if(/invalid login credentials/i.test(res.error.message)){
       if(six){
         const r=await supabase.auth.signUp({email:gateEmail,password:strong});
         if(r.error)setGateMsg(/already|registered/i.test(r.error.message)?'Wrong password for this Gmail.':r.error.message);
         else if(r.data.session)setSession(r.data.session);
         else setGateMsg('Could not log in. Check your password. (Owner: turn OFF "Confirm email" in Supabase.)');
       }else setGateMsg('Wrong password. New here? Use exactly 6 digits.');
     }else setGateMsg(res.error.message);
   }catch{setGateMsg('Network problem. Try again.');}
   setGateBusy(false);
 };
 useEffect(()=>{localStorage.setItem('stikzo-my-orders',JSON.stringify(myOrders));},[myOrders]);
 useEffect(()=>{
   const match=location.pathname.match(/^\/product\/([^/]+)/);
   if(match){const p=products.find(x=>x.slug===match[1]); if(p){setSelected(p);setPage('product');}}
 },[products]);
 const filtered=useMemo(()=>products.filter(p=>(category==='All products'||(catKey(category)==='offers'?Number(p.mrp)>Number(p.price):catKey(p.category)===catKey(category)))&&(`${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()))),[products,category,query]);
 const categories=useMemo(()=>{const seen=new Set(),out=[];[...products.map(p=>p.category),'Offers'].forEach(c=>{const k=catKey(c);if(!k||seen.has(k))return;seen.add(k);out.push(String(c).trim().replace(/\s+/g,' '));});return out;},[products]);
 const bestList=useMemo(()=>products.filter(p=>p.best_selling),[products]);
 const newList=useMemo(()=>[...products].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,4),[products]);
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
 useEffect(()=>{if(page==='myorders'||page==='orderdetail')loadMyOrders();},[page]);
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
   const [{data:o},{data:c},{data:pr}]=await Promise.all([supabase.from('orders').select('*, order_items(*)').order('created_at',{ascending:false}),supabase.from('customers').select('*').order('created_at',{ascending:false}),supabase.from('products').select('id,name,image_url,affiliate_commission')]);
   setOrders(o||[]);setCustomers(c||[]);setProductMap(Object.fromEntries((pr||[]).map(x=>[String(x.id),x])));
 };
 const saveTracking=async(id,f)=>{
   if(f.tracking_url&&!/^https?:\/\//i.test(f.tracking_url)){show('Tracking link must start with https://');return;}
   let {error}=await supabase.from('orders').update(f).eq('id',id);
   if(error&&/expected_delivery/i.test(error.message)){const {expected_delivery,...rest}=f;const r2=await supabase.from('orders').update(rest).eq('id',id);if(!r2.error){show('Tracking saved, but delivery date needs the Supabase SQL step first');loadAdmin();return;}error=r2.error;}
   if(error)show(error.message);else{show('Saved');loadAdmin();}
 };
 useEffect(()=>{if(admin&&isOwner)loadAdmin();},[admin,session,adminTab]);
 const loadMyAffiliate=async()=>{if(!supabase||!session){setAffiliate(null);return null;}const {data}=await supabase.from('affiliates').select('*').eq('user_id',session.user.id).maybeSingle();setAffiliate(data||null);return data||null;};
 useEffect(()=>{loadMyAffiliate();},[session?.user?.id]);
 useEffect(()=>{if(!authReady||session)return;const t=Number(localStorage.getItem('stikzo-login-skip')||0);if(Date.now()-t<3*24*3600*1000)return;const id=setTimeout(()=>{if(!['login','admin','reels'].includes(pageRef.current))setLoginOpen(true);},1500);return()=>clearTimeout(id);},[authReady,session]);
 const closeLogin=()=>{localStorage.setItem('stikzo-login-skip',String(Date.now()));setLoginOpen(false);setLoginStep('details');setOtp('');};
 useEffect(()=>{if(cool<=0)return;const t=setTimeout(()=>setCool(c=>c-1),1000);return()=>clearTimeout(t);},[cool]);
 const sendOtp=async e=>{
   if(e)e.preventDefault();
   if(loginBusy||cool>0)return;
   const name=loginForm.name.trim(),email=loginForm.email.trim().toLowerCase(),age=Number(loginForm.age);
   if(name.length<2){show('Enter your name');return;}
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){show('Enter a valid Gmail address');return;}
   if(!(age>=10&&age<=100)){show('Enter a valid age');return;}
   if(!supabase){show('Not connected');return;}
   setLoginBusy(true);
   const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:true,data:{full_name:name,age}}});
   setLoginBusy(false);
   if(error){show(error.message);return;}
   setLoginForm({...loginForm,email});setLoginStep('otp');setCool(60);show('Code sent to your Gmail');
 };
 const verifyCode=async e=>{
   e.preventDefault();if(loginBusy)return;
   const token=otp.replace(/\s/g,'');
   if(!/^\d{6,10}$/.test(token)){show('Enter the code from your email');return;}
   setLoginBusy(true);
   const {error}=await supabase.auth.verifyOtp({email:loginForm.email,token,type:'email'});
   setLoginBusy(false);
   if(error){show('Wrong or expired code');return;}
   try{await supabase.auth.updateUser({data:{full_name:loginForm.name.trim(),age:Number(loginForm.age)}});}catch{}
   setLoginOpen(false);setLoginStep('details');setOtp('');show(`Welcome, ${loginForm.name.trim()}!`);
 };
 const startAffiliate=async()=>{
   if(!session){setLoginOpen(true);show('Please login first to join');return;}
   const a=await loadMyAffiliate();
   if(a&&a.payout_method){goHome();show('You are already a STIKZO affiliate');return;}
   if(a){goPage('aff-payout');return;}
   const m=session.user.user_metadata||{};
   setTermsOk(false);
   setAffForm(f=>({...f,first_name:f.first_name||String(m.full_name||'').split(' ')[0],age:f.age||String(m.age||'')}));
   goPage('aff-terms');
 };
 const onTermsScroll=e=>{const el=e.currentTarget;if(el.scrollTop+el.clientHeight>=el.scrollHeight-8)setTermsOk(true);};
 useEffect(()=>{if(page==='aff-terms'){const el=termsRef.current;if(el&&el.scrollHeight<=el.clientHeight+8)setTermsOk(true);}},[page]);
 const togglePlatform=p=>setAffForm(f=>({...f,platforms:f.platforms.includes(p)?f.platforms.filter(x=>x!==p):[...f.platforms,p]}));
 const saveAffiliateForm=async e=>{
   e.preventDefault();if(affBusy)return;
   const f=affForm;
   if(!f.gender){show('Select your gender');return;}
   if(!f.qualification){show('Select your qualification');return;}
   if(!/^[6-9]\d{9}$/.test(f.phone)){show('Enter a valid 10-digit phone number');return;}
   if(!f.platforms.length){show('Select at least one platform');return;}
   const years=(Date.now()-new Date(f.dob).getTime())/31557600000;
   if(!(years>=18)){show('You must be 18 years or older to join');return;}
   if(f.correct!=='yes'){show('Please confirm that your details are correct');return;}
   setAffBusy(true);
   const row={user_id:session.user.id,first_name:f.first_name.trim(),age:Number(f.age)||Math.floor(years),gender:f.gender,qualification:f.qualification,email:session.user.email,state:f.state.trim(),district:f.district.trim(),city:f.city.trim(),languages:f.languages.trim(),dob:f.dob,phone:f.phone,platforms:f.platforms,terms_accepted_at:new Date().toISOString()};
   const {error}=await supabase.from('affiliates').insert(row);
   setAffBusy(false);
   if(error){show(error.message);return;}
   await loadMyAffiliate();goPage('aff-payout');
 };
 const savePayout=async e=>{
   e.preventDefault();if(affBusy)return;
   const p=affPay;let upd;
   if(!p.method){show('Select how you want to receive your earnings');return;}
   if(p.method==='gpay'){
     if(!/^[6-9]\d{9}$/.test(p.gpay_number)){show('Enter a valid 10-digit GPay number');return;}
     if(p.gpay_name.trim().length<2){show('Enter the GPay account holder name');return;}
     upd={payout_method:'gpay',gpay_number:p.gpay_number,gpay_name:p.gpay_name.trim(),bank_name:null,bank_holder:null,bank_account:null,bank_ifsc:null};
   }else{
     const ifsc=p.bank_ifsc.trim().toUpperCase();
     if(p.bank_name.trim().length<2){show('Enter your bank name');return;}
     if(p.bank_holder.trim().length<2){show('Enter the account holder name');return;}
     if(!/^\d{9,18}$/.test(p.bank_account)){show('Enter a valid account number');return;}
     if(!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)){show('Enter a valid IFSC code');return;}
     upd={payout_method:'bank',bank_name:p.bank_name.trim(),bank_holder:p.bank_holder.trim(),bank_account:p.bank_account,bank_ifsc:ifsc,gpay_number:null,gpay_name:null};
   }
   setAffBusy(true);
   const {error}=await supabase.from('affiliates').update(upd).eq('user_id',session.user.id);
   setAffBusy(false);
   if(error){show(error.message);return;}
   await loadMyAffiliate();goHome();show('Welcome to the STIKZO Affiliate Program! 🎉');
 };
 const affKey=()=>`stikzo-aff-products-${session?.user?.id||'x'}`;
 const loadAffProducts=async()=>{
   if(!session||!isAffiliate){setAffProducts([]);return;}
   let local=[];try{local=JSON.parse(localStorage.getItem(affKey())||'[]');}catch{}
   let ids=local;
   try{const {data,error}=await supabase.from('affiliate_products').select('product_id,created_at').eq('user_id',session.user.id).order('created_at',{ascending:false});if(!error&&data){ids=[...data.map(r=>String(r.product_id)),...local.filter(x=>!data.some(r=>String(r.product_id)===x))];}}catch{}
   setAffProducts(ids);
 };
 useEffect(()=>{loadAffProducts();},[session?.user?.id,isAffiliate]);
 const loadAffStats=async()=>{
   if(!session||!isAffiliate)return;setAffStatsBusy(true);
   try{const res=await fetch('/api/affiliate-stats',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({product_ids:affProducts})});
     const d=await res.json().catch(()=>({}));
     if(res.ok){setAffStats(d);setAffStatsErr('');}else setAffStatsErr(d.error||'Could not load your sales');
   }catch{setAffStatsErr('Could not load your sales');}
   setAffStatsBusy(false);
 };
 useEffect(()=>{if(page==='affdash'&&isAffiliate)loadAffStats();},[page,isAffiliate,affProducts.join(',')]);
 const trackAffProduct=async p=>{
   if(!session||!p)return;const id=String(p.id);
   setAffProducts(old=>old.includes(id)?old:[id,...old]);
   try{const l=JSON.parse(localStorage.getItem(affKey())||'[]');if(!l.includes(id))localStorage.setItem(affKey(),JSON.stringify([id,...l]));}catch{}
   try{await supabase.from('affiliate_products').upsert({user_id:session.user.id,product_id:p.id},{onConflict:'user_id,product_id',ignoreDuplicates:true});}catch{}
 };
 const removeAffProduct=async p=>{
   const id=String(p.id);setAffProducts(old=>old.filter(x=>x!==id));
   try{const l=JSON.parse(localStorage.getItem(affKey())||'[]');localStorage.setItem(affKey(),JSON.stringify(l.filter(x=>x!==id)));}catch{}
   try{await supabase.from('affiliate_products').delete().eq('user_id',session.user.id).eq('product_id',p.id);}catch{}
 };
 const photoFile=async(u,name)=>{const r=await fetch(u,{mode:'cors'});if(!r.ok)throw new Error('img');const b=await r.blob();const ext=(b.type.split('/')[1]||'jpg').replace('jpeg','jpg').split('+')[0];return new File([b],`${name}.${ext}`,{type:b.type||'image/jpeg'});};
 const shareAffiliate=async p=>{
   if(!affiliate)return;trackAffProduct(p);
   const url=`${location.origin}/product/${p.slug}?ref=${affiliate.code}`;
   const c=Number(p.affiliate_commission||0);
   try{await navigator.clipboard.writeText(url);}catch{}
   const im=imgOf(p);
   if(im&&navigator.canShare){
     try{const f=await photoFile(im,p.slug||'product');
       if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:p.name,text:`${p.name}\n${url}`});show('Photo shared. Your link is copied: paste it as a link sticker in Instagram');return;}
     }catch(e){if(e&&e.name==='AbortError')return;}
   }
   if(navigator.share){try{await navigator.share({title:p.name,text:`Check out ${p.name} at STIKZO`,url});}catch{}return;}
   show(`Affiliate link copied${c?` – earn ₹${c} per sale`:''}`);
 };
 const downloadImages=async p=>{
   const list=photosOf(p);if(!list.length){show('No photos for this product');return;}
   let ok=0;
   for(let i=0;i<list.length;i++){
     try{const f=await photoFile(list[i],`${p.slug||'product'}-${i+1}`);const u=URL.createObjectURL(f);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok++;await new Promise(r=>setTimeout(r,350));}
     catch{window.open(list[i],'_blank');}
   }
   show(ok?`${ok} photo${ok>1?'s':''} downloaded`:'Photos opened. Long-press to save');
 };
 const loadAffiliatesAdmin=async()=>{if(!supabase||!isOwner)return;const [{data:a},{data:s}]=await Promise.all([supabase.from('affiliates').select('*').order('created_at',{ascending:false}),supabase.from('affiliate_sales').select('*').order('created_at',{ascending:false})]);setAffiliates(a||[]);setAffSales(s||[]);};
 useEffect(()=>{if(admin&&isOwner&&adminTab==='Affiliates')loadAffiliatesAdmin();},[admin,session,adminTab]);
 const deleteAffiliate=async id=>{if(!window.confirm('Delete this affiliate?'))return;const {error}=await supabase.from('affiliates').delete().eq('id',id);if(error)show(error.message);else{show('Deleted');loadAffiliatesAdmin();}};
 const salesOf=code=>affSales.filter(s=>s.affiliate_code===code);
 const earningsOf=code=>{let total=0,count=0;salesOf(code).forEach(s=>{const o=orders.find(x=>x.order_code===s.order_code);if(o&&o.status==='Delivered'){count++;(o.order_items||[]).forEach(it=>{const pr=productMap[String(it.product_id)];total+=Number(pr?.affiliate_commission||0)*Number(it.quantity||1);});}});return {total,count};};
 useEffect(()=>{
   if(!document.querySelector('link[rel="manifest"]')){const l=document.createElement('link');l.rel='manifest';l.href='/manifest.json';document.head.appendChild(l);}
   if(!document.querySelector('link[rel="apple-touch-icon"]')){const a=document.createElement('link');a.rel='apple-touch-icon';a.href='/icon-192.png';document.head.appendChild(a);}
   if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(()=>{});}
   const onPrompt=e=>{e.preventDefault();setInstallEvt(e);};
   const onInstalled=()=>setInstallEvt(null);
   window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);
   return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};
 },[]);
 const installApp=async()=>{
   if(installEvt){installEvt.prompt();try{await installEvt.userChoice;}catch{}setInstallEvt(null);setDrawer(false);return;}
   const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
   show(ios?'Tap Share, then "Add to Home Screen"':'Tap the browser menu (⋮), then "Install app" or "Add to Home screen"');
 };
 const signIn=async e=>{e.preventDefault();if(!supabase){show('Add Supabase settings to enable owner login');return;}const {data,error}=await supabase.auth.signInWithPassword({email:authEmail,password:authPassword});if(error){show(error.message);return;}const {data:isOwner,error:oe}=await supabase.rpc('is_owner');if(oe){show(oe.message);return;}if(!isOwner){show('This is not an owner account');return;}setSession(data.session);setAdmin(true);setPage('admin');};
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
   try{const rf=JSON.parse(localStorage.getItem('stikzo-ref')||'null');if(rf&&placed?.order_code&&Date.now()-rf.t<30*864e5&&!(affiliate&&affiliate.code===rf.code)){supabase.from('affiliate_sales').insert({order_code:placed.order_code,affiliate_code:rf.code}).then(()=>{});}}catch{}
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
   const row={...productForm,price:Number(productForm.price),mrp:Number(productForm.mrp||productForm.price),stock:Number(productForm.stock),slug:slugify(productForm.name),images,image_url:images[0],best_selling:!!productForm.best_selling,affiliate_commission:Number(productForm.affiliate_commission||0),quantity_prices:[]};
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
 const ProductCard=({p})=>{const save=Math.max(0,Number(p.mrp)-Number(p.price));return <article className="product-card" style={{display:'flex',flexDirection:'column',height:'100%'}}><button className="product-image" onClick={()=>openProduct(p)}>{p.image_url?<img src={p.image_url}/>:<span className="placeholder">STIKZO</span>}{isAffiliate?(Number(p.affiliate_commission)>0&&<b className="discount">Earn {money(p.affiliate_commission)}</b>):(save>0&&<b className="discount">Save {money(save)}</b>)}</button><div className="product-info" style={{display:'flex',flexDirection:'column',flex:1}}><h3 onClick={()=>openProduct(p)} style={{display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',lineHeight:1.3,minHeight:'2.6em',margin:'0 0 6px'}}>{p.name}</h3><div className="price">{money(p.price)} <del>{save>0?money(p.mrp):''}</del></div><div className="card-actions" style={{marginTop:'auto',paddingTop:10}}><button className="btn" style={{width:'100%'}} onClick={()=>{add(p);setPage('cart')}} disabled={!p.stock}>{p.stock?'Buy Now':'Out of stock'}</button></div></div></article>};
 const goAdmin=()=>{setPage('login');setAdmin(true);setDrawer(false)};
 const mItem={display:'flex',alignItems:'center',gap:12,width:'100%',textAlign:'left',padding:'12px 14px',background:'none',border:'none',borderBottom:'1px solid #2a2a2a',color:'#fff',fontSize:16,cursor:'pointer'};
 const mic=(I,filled=true)=><I size={22} color={filled?'#111':'#FF9500'} fill={filled?'#FF9500':'none'}/>;
 const navItem=(label,Icon,pg,onClick)=>{const on=page===pg;return <button key={label} onClick={onClick} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3,background:'none',border:'none',padding:'6px 2px',color:on?'#FF9500':'#fff',fontSize:12,fontWeight:on?700:500,whiteSpace:'nowrap',cursor:'pointer'}}><Icon size={24} color="#171717" fill="#FF9500" strokeWidth={2}/>{label}</button>};
 if(supabase&&recovery){
   const wrap={minHeight:'100vh',background:'#171717',display:'flex',alignItems:'center',justifyContent:'center',padding:20,fontFamily:"'DM Sans',sans-serif",position:'relative',overflow:'hidden'};
   const field={width:'100%',padding:'14px 16px',fontSize:16,borderRadius:12,border:'2px solid #FF9500',background:'#fff',color:'#171717',boxSizing:'border-box',marginBottom:12};
   return <div style={wrap}><GateBg/><form onSubmit={saveNewPass} style={{width:'100%',maxWidth:380,textAlign:'center',color:'#fff',position:'relative',zIndex:1}}>
     <h1 style={{margin:'0 0 6px',fontSize:28}}>STIK<span style={{color:'#FF9500'}}>ZO</span></h1>
     <p style={{color:'#ddd',margin:'0 0 20px'}}>Set a new 6-digit password</p>
     {!authReady||!session?<p style={{color:'#bbb'}}>Checking your reset link…</p>:<>
      <input type="password" inputMode="numeric" autoFocus required maxLength={6} placeholder="New 6-digit password" value={newPass} onChange={e=>setNewPass(e.target.value.replace(/\D/g,''))} style={field}/>
      <input type="password" inputMode="numeric" required maxLength={6} placeholder="Confirm new password" value={newPass2} onChange={e=>setNewPass2(e.target.value.replace(/\D/g,''))} style={field}/>
      <button style={{width:'100%',padding:14,fontSize:16,fontWeight:800,borderRadius:12,border:0,background:'#FF9500',color:'#171717',cursor:'pointer'}} disabled={recBusy}>{recBusy?'Please wait…':'Save password'}</button></>}
     {gateMsg&&<p style={{color:'#ff9e80',marginTop:14}}>{gateMsg}</p>}
     <button type="button" onClick={()=>{setRecovery(false);try{history.replaceState(null,'',location.pathname);}catch{}}} style={{background:'none',border:0,color:'#bbb',marginTop:16,cursor:'pointer'}}>Cancel</button>
   </form></div>;
 }
 if(supabase&&!session){
   const wrap={minHeight:'100vh',background:'#171717',display:'flex',alignItems:'center',justifyContent:'center',padding:20,fontFamily:"'DM Sans',sans-serif",position:'relative',overflow:'hidden'};
   const field={width:'100%',padding:'14px 16px',fontSize:16,borderRadius:12,border:'2px solid #FF9500',background:'#fff',color:'#171717',boxSizing:'border-box',marginBottom:12};
   const goBtn={width:'100%',padding:14,fontSize:16,fontWeight:800,borderRadius:12,border:0,background:'#FF9500',color:'#171717',cursor:'pointer'};
   const logoImg=<img src="/stikzo-logo-cut.png" alt="STIKZO" style={{width:210,maxWidth:'70%',display:'block',margin:'0 auto 14px'}}/>;
   if(!authReady)return <div style={{...wrap,textAlign:'center'}}><GateBg/><div style={{position:'relative'}}>{logoImg}</div></div>;
   return <div style={wrap}><GateBg/><form onSubmit={gateStep==='forgot'?sendReset:gateStep==='email'?gateNext:gateSubmit} style={{width:'100%',maxWidth:380,textAlign:'center',color:'#fff',position:'relative',zIndex:1}}>
     {logoImg}
     <h1 style={{margin:'0 0 4px',fontSize:28}}>STIK<span style={{color:'#FF9500'}}>ZO</span> Login</h1>
     <p style={{color:'#bbb',margin:'0 0 24px',fontSize:13,letterSpacing:1}}>SMART SHOPPING. BEST DEALS.</p>
     {gateStep==='forgot'?<>
       <p style={{margin:'0 0 14px',color:'#ddd'}}>Enter your Gmail. We will email you a link to set a new password.</p>
       <label style={{display:'block',textAlign:'left',fontWeight:700,marginBottom:6}}>Your Gmail address</label>
       <input type="email" autoFocus autoComplete="email" required placeholder="yourname@gmail.com" value={gateEmail} onChange={e=>setGateEmail(e.target.value)} style={field}/>
       <button style={goBtn} disabled={gateBusy}>{gateBusy?'Please wait…':'Send reset link'}</button>
       <button type="button" onClick={()=>{setGateStep('pass');setGateMsg('');}} style={{background:'none',border:0,color:'#FF9500',fontWeight:700,cursor:'pointer',marginTop:14,fontSize:14}}>‹ Back to login</button>
     </>:gateStep==='email'?<>
       <label style={{display:'block',textAlign:'left',fontWeight:700,marginBottom:6}}>Your Gmail address</label>
       <input type="email" autoFocus autoComplete="email" required placeholder="yourname@gmail.com" value={gateEmail} onChange={e=>setGateEmail(e.target.value)} style={field}/>
       <button style={goBtn}>Next</button>
     </>:<>
       <p style={{margin:'0 0 14px',color:'#ddd'}}>{gateEmail} <button type="button" onClick={()=>{setGateStep('email');setGateMsg('');}} style={{background:'none',border:0,color:'#FF9500',fontWeight:700,cursor:'pointer'}}>Change</button></p>
       <label style={{display:'block',textAlign:'left',fontWeight:700,marginBottom:6}}>6-digit password</label>
       <input type="password" inputMode="numeric" autoFocus autoComplete="current-password" required placeholder="••••••" value={gatePass} onChange={e=>setGatePass(e.target.value)} style={field}/>
       <p style={{color:'#aaa',fontSize:12,margin:'0 0 14px',textAlign:'left'}}>New here? Choose any 6 digits. Your account is created and you stay logged in on this phone.</p>
       <button style={goBtn} disabled={gateBusy}>{gateBusy?'Please wait…':'Login'}</button>
       <button type="button" onClick={()=>{setGateStep('forgot');setGateMsg('');}} style={{background:'none',border:0,color:'#FF9500',fontWeight:700,cursor:'pointer',marginTop:14,fontSize:14}}>Forgot password?</button>
     </>}
     {gateMsg&&<p style={{color:'#ff9e80',marginTop:14}}>{gateMsg}</p>}
   </form></div>;
 }
 return <><style>{`.search{padding:3px 4px 3px 11px!important;border-radius:10px!important}.search input{padding:5px 0!important;font-size:13px!important}.search input::placeholder{color:#FF9500!important;opacity:1!important;font-weight:600}.search svg{color:#FF9500!important}.search button{background:#171717!important;color:#fff!important;padding:7px 13px!important;font-size:12px!important}@media(min-width:621px){.search{max-width:380px!important}}`}</style><header className="topbar"><Logo/><div className="search"><Search size={17}/><input placeholder="Search for products" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>{setCategory('All products');goPage('home')}}>Search</button></div><button className="cart-button" onClick={()=>setPage('cart')}><ShoppingCart/><b>{cartCount}</b></button><button className="mobile-menu" onClick={()=>setDrawer(!drawer)}><Menu/></button></header>
 <nav className="nav" style={{display:'flex',justifyContent:'space-around',gap:0,padding:'6px 4px',overflowX:'visible'}}>{navItem('Home',Home,'home',goHome)}{navItem('Category',LayoutGrid,'category',()=>goPage('category'))}{navItem('Best selling',Flame,'best',()=>goPage('best'))}{navItem('My orders',Package,'myorders',()=>goPage('myorders'))}</nav>
 <main>
 {page==='home'&&<><section id="products"><div className="section-head"><div><h2>{category==='All products'?'Popular products':category}</h2></div></div>{loading?<p>Loading products…</p>:<div className="products-grid">{filtered.map(p=><ProductCard key={p.id} p={p}/>)}</div>}{!filtered.length&&<div className="empty">No products found. Try another search.</div>}</section></>}
 {page==='category'&&<><div className="section-head"><div><p className="eyebrow">BROWSE</p><h2>Category</h2></div></div><div className="category-row">{categories.map(c=><button key={c} className="category" onClick={()=>pickCategory(c)}>{c}<ChevronRight size={16}/></button>)}</div></>}
 {page==='best'&&<><div className="section-head"><div><p className="eyebrow">TOP PICKS</p><h2>Best selling</h2></div></div>{loading?<p>Loading products…</p>:<div className="products-grid">{bestList.map(p=><ProductCard key={p.id} p={p}/>)}</div>}{!bestList.length&&<div className="empty">No best selling products yet.</div>}</>}
 {page==='myorders'&&<><div className="section-head"><div><p className="eyebrow">YOUR PURCHASES</p><h2>My orders</h2></div></div>{!myOrders.length?<div className="empty">No orders yet. <button className="text-link" onClick={goHome}>Start shopping</button></div>:<div className="box">{myOrders.map(o=><OrderTrack key={o.order_code} o={o} s={myStatus[o.order_code]} products={products} onOpen={()=>{setViewOrder(o.order_code);goPage('orderdetail');}}/>)}<button className="btn outline" onClick={loadMyOrders}>Refresh status</button></div>}</>}
{page==='affdash'&&(!isAffiliate?<div className="empty">Affiliate dashboard is only for STIKZO affiliate partners. <button className="text-link" onClick={()=>goPage('partner')}>Join now</button></div>:(()=>{
  const nm=(affStats?.name||affiliate.first_name||session?.user?.user_metadata?.full_name||'Partner');
  const known=(affStats?.rows||[]);
  const extra=affProducts.filter(id=>!known.some(r=>r.product_id===id)).map(id=>products.find(p=>String(p.id)===id)).filter(Boolean).map(p=>({product_id:String(p.id),name:p.name,mrp:Number(p.mrp)||Number(p.price),commission:Number(p.affiliate_commission)||0,affiliated_at:null,first_sale:null,sales:0,today:0,month:0}));
  const rows=[...known,...extra];
  const tot=rows.reduce((t,r)=>({today:t.today+r.today,month:t.month+r.month,sales:t.sales+r.sales}),{today:0,month:0,sales:0});
  const th={padding:'10px 8px',textAlign:'left',fontSize:12,color:'#FF9500',whiteSpace:'nowrap',background:'#171717'};
  const td={padding:'10px 8px',fontSize:13,borderBottom:'1px solid #eee',verticalAlign:'top'};
  return <>
   <div style={{background:'#171717',borderRadius:18,padding:'26px 18px',textAlign:'center',color:'#fff',marginBottom:14}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
     <img src="/stikzo-logo-cut.png" alt="" onError={e=>e.currentTarget.style.display='none'} style={{width:100,height:'auto',objectFit:'contain'}}/>
     <span style={{fontSize:46,fontWeight:900,letterSpacing:-2,lineHeight:1}}>STIK<span style={{color:'#FF9500'}}>ZO</span></span>
    </div>
    <div style={{marginTop:8,color:'#FF9500',fontWeight:700,letterSpacing:1.5,fontSize:13,textTransform:'uppercase'}}>Affiliate Program Dashboard</div>
    <div style={{marginTop:16,fontSize:30,fontWeight:800,lineHeight:1.15,wordBreak:'break-word'}}>{String(nm).charAt(0).toUpperCase()+String(nm).slice(1)}</div>
    <small style={{color:'#bbb'}}>Code: <b style={{color:'#fff'}}>{affiliate.code}</b></small><CopyBtn text={affiliate.code}/>
   </div>
   <div className="box" style={{padding:0,overflow:'hidden'}}>
    <div style={{overflowX:'auto'}}>
     <table style={{width:'100%',minWidth:640,borderCollapse:'collapse'}}>
      <thead><tr><th style={th}>Date</th><th style={th}>Product name</th><th style={th}>MRP</th><th style={th}>Commission</th><th style={th}>No. of sales</th><th style={th}>Today's earnings</th><th style={th}>This month's earnings</th></tr></thead>
      <tbody>
       {!rows.length&&<tr><td style={{...td,textAlign:'center',padding:24}} colSpan={7}>{affStatsBusy?'Loading…':<>No affiliated products yet. Open a product and tap <b>Affiliate this product</b>.</>}</td></tr>}
       {rows.map(r=>{const pr=products.find(p=>String(p.id)===r.product_id);return <tr key={r.product_id}>
        <td style={td}>{fmtDate(r.affiliated_at||r.first_sale)||'—'}</td>
        <td style={{...td,minWidth:140}}><b style={{display:'block',cursor:pr?'pointer':'default'}} onClick={()=>pr&&openProduct(pr)}>{r.name}</b>{pr&&<><button type="button" className="text-link" style={{fontSize:12}} onClick={()=>shareAffiliate(pr)}>Share link</button> · <button type="button" className="text-link" style={{fontSize:12}} onClick={()=>removeAffProduct(pr)}>Remove</button></>}</td>
        <td style={td}>{money(r.mrp)}</td>
        <td style={{...td,color:'#FF7900',fontWeight:700}}>{money(r.commission)}</td>
        <td style={td}>{r.sales}</td>
        <td style={td}>{money(r.today)}</td>
        <td style={td}>{money(r.month)}</td>
       </tr>;})}
      </tbody>
      {!!rows.length&&<tfoot><tr style={{background:'#fff7ec',fontWeight:800}}><td style={td} colSpan={4}>Total</td><td style={td}>{tot.sales}</td><td style={td}>{money(tot.today)}</td><td style={td}>{money(tot.month)}</td></tr></tfoot>}
     </table>
    </div>
   </div>
   {affStatsErr&&<p style={{color:'#b00020',marginTop:10}}>{affStatsErr}</p>}
   <p className="muted" style={{fontSize:12,marginTop:10}}>Earnings are counted only for <b>Delivered</b> orders (cancelled orders are not counted). Today and this month use the order date.</p>
   <button type="button" className="btn outline" onClick={loadAffStats} disabled={affStatsBusy} style={{marginTop:6}}>{affStatsBusy?'Refreshing…':'Refresh'}</button>
  </>;})())}
 {page==='orderdetail'&&(()=>{const o=myOrders.find(x=>x.order_code===viewOrder);if(!o)return <div className="empty">Order not found. <button className="text-link" onClick={()=>goPage('myorders')}>My orders</button></div>;return <OrderDetail o={o} s={myStatus[o.order_code]} products={products} onBack={()=>goPage('myorders')}/>;})()}
 {page==='new'&&<><div className="section-head"><div><p className="eyebrow">JUST IN</p><h2>New arrivals</h2></div></div>{loading?<p>Loading products…</p>:<div className="products-grid">{newList.map(p=><ProductCard key={p.id} p={p}/>)}</div>}{!newList.length&&<div className="empty">No products yet.</div>}</>}
 {page==='about'&&<div className="box" style={{lineHeight:1.65}}><h2 style={{marginTop:0}}>About Us – STIKZO</h2><p>Welcome to STIKZO, your everyday shopping destination!</p><p>At STIKZO, we believe that shopping should be simple, affordable, and enjoyable. Our goal is to bring you carefully selected products that combine quality, style, and value at budget-friendly prices.</p><p>From everyday essentials to trending products, we aim to make your online shopping experience convenient and hassle-free.</p><h3>Why Choose STIKZO?</h3><ul style={{paddingLeft:20}}><li><b>Premium Picks:</b> Carefully selected products for everyday needs.</li><li><b>Budget-Friendly Deals:</b> Great value at affordable prices.</li><li><b>Quality Focus:</b> Products selected with customer satisfaction in mind.</li><li><b>Easy Shopping:</b> A simple and convenient online shopping experience.</li><li><b>Customer Support:</b> We are here to help you with your shopping queries.</li></ul><p>Our mission is to make quality shopping accessible to everyone without compromising on value.</p><p><b>STIKZO – Smart Shopping, Better Deals!</b></p><p>Thank you for choosing STIKZO. ❤️</p></div>}
 {page==='partner'&&<div className="box" style={{lineHeight:1.65}}><h2 style={{marginTop:0}}>Become a STIKZO Affiliate Partner! 🚀</h2><p>Want to earn money by promoting products online?</p><p>Join the STIKZO Affiliate Program and turn your social media presence into an earning opportunity!</p><h3>How It Works</h3><ol style={{paddingLeft:20}}><li>Join our affiliate program.</li><li>Choose products from our website.</li><li>Share product photos and videos on Instagram, WhatsApp and other social media platforms.</li><li>Bring customers to STIKZO.</li><li>Earn commission for every successful order through your promotion.</li></ol><h3>Commission Structure 💰</h3><ul style={{paddingLeft:20}}><li><b>First 10 Successful Orders:</b> Earn ₹10–₹20 per order, depending on the product.</li><li><b>After 10 Successful Orders:</b> Get a higher, product-specific percentage commission.</li></ul><h3>Payment Policy</h3><ul style={{paddingLeft:20}}><li>Commission is applicable only for successfully delivered orders.</li><li>Cancelled or returned orders are not eligible.</li><li>Payments will be processed within 7–10 working days after successful delivery.</li></ul><h3>Why Join STIKZO?</h3><ul style={{paddingLeft:20}}><li>No joining fee.</li><li>No need to purchase products or maintain stock.</li><li>Promote using your social media accounts.</li><li>Earn based on your successful sales.</li></ul><h3>Ready to Start?</h3><p>Become a part of the STIKZO family and grow with us!</p><p><b>STIKZO – Share, Promote &amp; Earn!</b></p>{isAffiliate&&<p style={{color:'#1b7f3b',fontWeight:700}}>✅ You are a STIKZO Affiliate. Your code: {affiliate.code}</p>}<button className="btn full" style={{background:'#FF9500',color:'#fff',border:'none'}} onClick={startAffiliate}>{isAffiliate?'Start promoting products':'Join STIKZO Affiliate Program'}</button></div>}
 {page==='aff-terms'&&<div className="box"><h2 style={{marginTop:0}}>Terms &amp; Conditions</h2><p className="muted">STIKZO Affiliate Program. Please read everything. Scroll to the bottom to continue.</p><div ref={termsRef} onScroll={onTermsScroll} style={{maxHeight:'55vh',overflowY:'auto',border:'1px solid #ddd',borderRadius:10,padding:12,lineHeight:1.6,fontSize:14}}>
  <p><b>1. Eligibility.</b> You must be 18 years or older and live in India. All details you give must be true and complete.</p>
  <p><b>2. Joining.</b> Joining is free. You do not need to buy products or keep stock. STIKZO may accept or reject any application, or remove any affiliate, at its discretion.</p>
  <p><b>3. How it works.</b> You choose products on the STIKZO website and share your personal affiliate link on Instagram, WhatsApp, YouTube, Facebook or other platforms. Orders placed through your link are tracked using your affiliate code.</p>
  <p><b>4. Commission.</b> The commission for each product is shown on the product. For your first 10 successful orders you earn ₹10–₹20 per order, depending on the product. After 10 successful orders you may get a higher, product-specific percentage commission as informed by STIKZO. Commission rates can change; the rate shown at the time of the order applies.</p>
  <p><b>5. Payment.</b> Commission is paid only for successfully delivered orders. Cancelled, returned or refused orders are not eligible. Payment is made within 7–10 working days after successful delivery, to the GPay number or bank account you provide. If your payment details are wrong, payment may be delayed and STIKZO is not responsible for it.</p>
  <p><b>6. Honest promotion.</b> Do not make false claims, show wrong prices or offers, spam people, or share illegal, adult or hateful content. Do not say you are a STIKZO employee. Use only the product photos and videos available on the STIKZO website for promotion.</p>
  <p><b>7. No fake orders.</b> Placing fake orders, ordering for yourself or your relatives only to earn commission, or any other misuse will cancel your commission and your account can be removed.</p>
  <p><b>8. Your data.</b> Your details are used only for verification, communication and payments. They are not sold to anyone. Your GPay or bank details can be seen only by the STIKZO owner.</p>
  <p><b>9. Taxes.</b> You are responsible for any tax on your earnings as required by law.</p>
  <p><b>10. Changes.</b> STIKZO may update these terms or the commission at any time. If you continue to promote STIKZO products, you accept the updated terms.</p>
  <p><b>By tapping “Join now”, you confirm that you have read and agree to these Terms &amp; Conditions.</b></p>
 </div><button className="btn full" style={{marginTop:12,background:termsOk?'#FF9500':'#ccc',color:'#fff',border:'none'}} disabled={!termsOk} onClick={()=>goPage('aff-form')}>Join now</button>{!termsOk&&<small className="muted">Scroll to the end of the terms to enable “Join now”.</small>}</div>}
 {page==='aff-form'&&<form className="box pf" onSubmit={saveAffiliateForm}><style>{AFFCSS}</style><div className="pf-hero"><img src="/stikzo-logo-cut.png" alt="" onError={e=>e.currentTarget.style.display='none'}/><div><b>STIK<span>ZO</span></b><small>Affiliate Partner Program</small></div></div><div className="pf-body"><h2>Affiliate details</h2><p className="pf-sub">Tell us about yourself to join the STIKZO Affiliate Program.</p><div className="form-grid">
  <label className="full">First name<input required value={affForm.first_name} onChange={e=>setAffForm({...affForm,first_name:e.target.value})}/></label>
  <label>Age<input required type="number" min="18" max="100" value={affForm.age} onChange={e=>setAffForm({...affForm,age:e.target.value})}/></label>
  <label>Gender<select required value={affForm.gender} onChange={e=>setAffForm({...affForm,gender:e.target.value})}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label>
  <label className="full">Qualification<select required value={affForm.qualification} onChange={e=>setAffForm({...affForm,qualification:e.target.value})}><option value="">Select</option><option>10th</option><option>12th</option><option>Diploma</option><option>Degree</option><option>Post Graduate</option><option>Other</option></select></label>
  <label className="full">Gmail ID<input readOnly value={session?.user?.email||''}/></label>
  <label>State<input required value={affForm.state} onChange={e=>setAffForm({...affForm,state:e.target.value})}/></label>
  <label>District<input required value={affForm.district} onChange={e=>setAffForm({...affForm,district:e.target.value})}/></label>
  <label>City<input required value={affForm.city} onChange={e=>setAffForm({...affForm,city:e.target.value})}/></label>
  <label className="full">Which languages do you know? (for example: Malayalam, English, Hindi)<input required value={affForm.languages} onChange={e=>setAffForm({...affForm,languages:e.target.value})}/></label>
  <label>Date of birth<input required type="date" value={affForm.dob} onChange={e=>setAffForm({...affForm,dob:e.target.value})}/></label>
  <label className="full">Phone number<input required inputMode="numeric" maxLength={10} value={affForm.phone} onChange={e=>setAffForm({...affForm,phone:e.target.value.replace(/\D/g,'')})}/></label>
 </div>
 <p className="pf-q">On which platforms do you want to do affiliate marketing? (You can select all)</p>
 <div className="pf-chips">{[['Instagram',Instagram],['YouTube',Youtube],['Facebook',Facebook],['WhatsApp',Share2]].map(([n,I])=>{const on=affForm.platforms.includes(n);return <button type="button" key={n} className={'pf-chip'+(on?' on':'')} onClick={()=>togglePlatform(n)}><I size={16}/>{n}{on?' ✓':''}</button>})}</div>
 <p className="pf-q">Are all the details you entered correct?</p>
 <div style={{display:'flex',gap:12}}><button type="button" className={'pf-chip'+(affForm.correct==='yes'?' on':'')} onClick={()=>setAffForm({...affForm,correct:'yes'})}>Yes</button><button type="button" className={'pf-chip'+(affForm.correct==='no'?' on':'')} onClick={()=>setAffForm({...affForm,correct:'no'})}>No</button></div>
 {affForm.correct==='no'&&<p style={{color:'#b00020',margin:'6px 0 0'}}>Please correct your details above, then select “Yes”.</p>}
 <button className="pf-save" disabled={affBusy}>{affBusy?'Saving…':'Save & continue'}</button></div></form>}
 {page==='aff-payout'&&<form className="box pf" onSubmit={savePayout}><style>{AFFCSS}</style><div className="pf-hero"><img src="/stikzo-logo-cut.png" alt="" onError={e=>e.currentTarget.style.display='none'}/><div><b>STIK<span>ZO</span></b><small>Affiliate Partner Program</small></div></div><div className="pf-body"><h2>Payment details</h2><p className="pf-sub">How would you like to receive your affiliate earnings?</p><div style={{display:'flex',gap:10,marginBottom:16}}>{[['gpay','GPay'],['bank','Bank account']].map(([k,l])=><button type="button" key={k} className={'pf-chip'+(affPay.method===k?' on':'')} style={{flex:1,justifyContent:'center'}} onClick={()=>setAffPay({...affPay,method:k})}>{l}</button>)}</div>
 {affPay.method==='gpay'&&<div className="form-grid"><label className="full">What is your GPay number?<input required inputMode="numeric" maxLength={10} value={affPay.gpay_number} onChange={e=>setAffPay({...affPay,gpay_number:e.target.value.replace(/\D/g,'')})}/></label><label className="full">What is the name of the person who uses this GPay?<input required value={affPay.gpay_name} onChange={e=>setAffPay({...affPay,gpay_name:e.target.value})}/></label></div>}
 {affPay.method==='bank'&&<div className="form-grid"><label className="full">What is the name of your bank?<input required value={affPay.bank_name} onChange={e=>setAffPay({...affPay,bank_name:e.target.value})}/></label><label className="full">What is the name of the person who uses this bank account?<input required value={affPay.bank_holder} onChange={e=>setAffPay({...affPay,bank_holder:e.target.value})}/></label><label className="full">What is your account number?<input required inputMode="numeric" maxLength={18} value={affPay.bank_account} onChange={e=>setAffPay({...affPay,bank_account:e.target.value.replace(/\D/g,'')})}/></label><label className="full">What is your IFSC code?<input required maxLength={11} value={affPay.bank_ifsc} onChange={e=>setAffPay({...affPay,bank_ifsc:e.target.value.toUpperCase()})}/></label></div>}
 <button className="pf-save" disabled={affBusy||!affPay.method}>{affBusy?'Saving…':'Save'}</button></div></form>}
 {page==='product'&&selected&&<><div className="crumb" onClick={()=>setPage('home')}>Home / {selected.category} / {selected.name}</div><div className="product-detail"><Gallery key={selected.id} product={selected}/><div className="detail-copy"><p className="eyebrow" style={{margin:'6px 0 2px'}}>{selected.category}</p><h1 style={{fontSize:22,lineHeight:1.25,margin:'2px 0 6px'}}>{selected.name}</h1><div style={{display:'flex',alignItems:'baseline',gap:12,flexWrap:'wrap'}}><div className="price big" style={{margin:0}}>{money(selected.price)} <del>{Number(selected.mrp)>Number(selected.price)?money(selected.mrp):''}</del></div>{isAffiliate?(Number(selected.affiliate_commission)>0&&<p className="save" style={{margin:0,color:'#FF7900',fontWeight:700}}>Earn {money(selected.affiliate_commission)} per sale</p>):<p className="save" style={{margin:0}}>You save {money(Math.max(0,selected.mrp-selected.price))}</p>}</div><p className={selected.stock<=5?'stock low':'stock'} style={{margin:'4px 0'}}>{selected.stock>0?`Only ${selected.stock} left in stock`:'Out of stock'}</p><QuantityBox key={selected.id} product={selected} onAdd={add} onBuy={(p,q)=>{add(p,q);setPage('cart')}} unitTotal={unitTotal} affiliate={isAffiliate?{onShare:()=>shareAffiliate(selected),onDownload:()=>downloadImages(selected)}:null}/><Description key={selected.id} text={selected.description}/>{isAffiliate&&<CollageMaker key={selected.id} product={selected} link={`${location.origin}/product/${selected.slug}?ref=${affiliate.code}`} onUse={()=>trackAffProduct(selected)}/>}<h3>Specifications</h3><div className="specs">{Object.entries(selected.specifications||{}).map(([k,v])=><div><b>{k}</b><span>{v}</span></div>)}</div><div className="share-row"><button className="btn outline" onClick={()=>copyLink(selected)}><Copy size={15}/> Copy product link</button><button className="btn outline" onClick={()=>shareLink(selected)}><Share2 size={15}/> Share</button></div></div></div><Reviews reviews={reviews}/>{(()=>{const others=products.filter(p=>p.id!==selected.id);const list=[...others.filter(p=>p.category===selected.category),...others.filter(p=>p.category!==selected.category)].slice(0,8);return list.length?<section style={{marginTop:24}}><div className="section-head"><div><p className="eyebrow">YOU MAY ALSO LIKE</p><h2>Similar products</h2></div></div><div className="products-grid">{list.map(p=><ProductCard key={p.id} p={p}/>)}</div></section>:null})()}</>}
 {page==='cart'&&<><div className="section-head"><div><p className="eyebrow">YOUR BAG</p><h2>Shopping cart</h2></div></div>{!cart.length?<div className="empty">Your cart is empty. <button className="text-link" onClick={()=>setPage('home')}>Continue shopping</button></div>:<div className="cart-layout"><div className="box">{cart.map(p=><div className="cart-line"><div className="cart-thumb">{p.image_url?<img src={p.image_url}/>:<span>STZ</span>}</div><div className="cart-product"><b>{p.name}</b><small>{money(unitTotal(p,p.qty))} for {p.qty}</small><div className="qty-control"><button onClick={()=>changeQty(p.id,-1)}><Minus size={14}/></button>{p.qty}<button onClick={()=>changeQty(p.id,1)}><Plus size={14}/></button></div></div><button className="icon-button" onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}><Trash2 size={17}/></button></div>)}</div><div className="box summary"><h3>Order summary</h3><div className="ln"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="ln"><span>Delivery</span><b>Calculated at checkout</b></div><div className="ln total"><span>Estimated total</span><b>{money(subtotal)}</b></div><button className="btn full" onClick={()=>setCheckout(true)}>Proceed to checkout</button><p className="muted">Cash on Delivery only</p></div></div>}</>}
 {page==='order'&&orderDone&&<div className="box order-view"><div className="success-icon"><CheckCircle2/></div><p className="eyebrow">ORDER DETAILS</p><h1>{orderDone.order_code||orderDone.id}</h1><p>Your COD order has been received.</p><div className="ln"><span>Status</span><b className="status">{orderDone.status||'Pending'}</b></div><div className="ln"><span>Total</span><b>{money(orderDone.total)}</b></div><button className="btn" onClick={()=>setPage('home')}>Continue shopping</button></div>}
 {page==='success'&&<div className="success-screen"><div className="success-icon"><CheckCircle2/></div><h1>Hey 👋 Your Order Has Been Confirmed!</h1><p>Thank you for shopping with STIKZO.</p><b>{orderDone?.order_code}</b><p>Redirecting to your order details…</p></div>}
 {page==='login'&&<div className="auth-wrap"><form className="box auth-card" onSubmit={signIn}><Logo/><p className="eyebrow">STIKZO OWNER PORTAL</p><h2>Welcome back</h2><label>Email address</label><input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} required/><label>Password</label><input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} required/><button className="btn full">Sign in to dashboard</button><small className="muted">Owner accounts are created in Supabase setup. Customer sign-in is not required to browse.</small></form></div>}
 {page==='admin'&&session&&isOwner&&<div className="admin-layout"><aside className="admin-side"><Logo/><p className="eyebrow">OWNER DASHBOARD</p>{[['Dashboard',LayoutDashboard],['Orders',ClipboardList],['Products',Boxes],['Reels',Film],['Affiliates',Star],['Customers',Users],['Settings',Settings]].map(([t,I])=><button className={adminTab===t?'selected':''} onClick={()=>setAdminTab(t)}><I size={17}/>{t}</button>)}<button onClick={signOut}><LogOut size={17}/>Sign out</button></aside><section className="admin-main"><div className="admin-head"><div><p className="eyebrow">STIKZO CONTROL CENTRE</p><h1>{adminTab}</h1></div><button className="btn outline" onClick={loadAdmin}>Refresh</button></div>
 {adminTab==='Dashboard'&&<><div className="stats"><Stat label="Total sales" value={money(orders.reduce((s,o)=>s+Number(o.total||0),0))}/><Stat label="Total orders" value={orders.length}/><Stat label="Today's orders" value={orders.filter(o=>new Date(o.created_at).toDateString()===new Date().toDateString()).length}/><Stat label="Pending orders" value={orders.filter(o=>o.status==='Pending').length}/></div><div className="stats status-stats">{['Pending','Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s=><Stat label={s} value={orders.filter(o=>o.status===s).length}/>)}</div><div className="box"><h3>Recent orders</h3><OrderTable orders={orders.slice(0,8)} customers={customers} productMap={productMap} updateStatus={updateStatus} saveTracking={saveTracking}/></div></>}
 {adminTab==='Orders'&&<div className="box"><OrderTable orders={orders.filter(o=>(o.order_code||'').toLowerCase().includes(ordersSearch.toLowerCase()))} customers={customers} productMap={productMap} updateStatus={updateStatus} saveTracking={saveTracking}/></div>}
 {adminTab==='Products'&&<><div className="box"><h3>{editing?'Edit product':'Add a product'}</h3><form className="product-form" onSubmit={saveProduct}><input placeholder="Product name" value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} required/><input placeholder="Category" value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}/><input type="number" placeholder="Selling price" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})} required/><input type="number" placeholder="MRP" value={productForm.mrp} onChange={e=>setProductForm({...productForm,mrp:e.target.value})}/><input type="number" placeholder="Stock" value={productForm.stock} onChange={e=>setProductForm({...productForm,stock:e.target.value})} required/><input type="number" placeholder="Affiliate commission (₹ per order)" value={productForm.affiliate_commission} onChange={e=>setProductForm({...productForm,affiliate_commission:e.target.value})}/><label style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',gap:8}}><input type="checkbox" checked={!!productForm.best_selling} onChange={e=>setProductForm({...productForm,best_selling:e.target.checked})} style={{width:'auto'}}/> Show in Best selling</label><div style={{gridColumn:'1 / -1'}}><b>Product photos ({(productForm.images||[]).length}/{MAX_PHOTOS}) · at least 1 required</b><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={uploadImages} disabled={uploading||(productForm.images||[]).length>=MAX_PHOTOS}/>{uploading&&<p>Uploading photos…</p>}<div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:10}}>{(productForm.images||[]).map((url,i)=><div key={url} style={{width:100}}><img src={url} alt={`Photo ${i+1}`} style={{width:100,height:100,objectFit:'cover',borderRadius:8}}/>{i===0?<small style={{display:'block'}}>Cover photo</small>:<button type="button" className="text-link" onClick={()=>makeCover(url)}>Make cover</button>}<button type="button" className="text-link" style={{display:'block'}} onClick={()=>removePhoto(url)}>Remove</button></div>)}</div></div><textarea placeholder="Description" value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/><button className="btn">Save product</button></form></div><div className="box"><h3>Products and share links</h3>{products.map(p=><div className="ln"><div><b>{p.name}{p.best_selling?' ⭐':''}</b><small className="block">{money(p.price)} · {p.stock} in stock</small><small className="block link">{productUrl(p)}</small></div><div className="share-row"><button className="btn outline" onClick={()=>copyLink(p)}><Copy size={14}/> Copy</button><button className="btn outline" onClick={()=>shareLink(p)}><Share2 size={14}/> Share</button><button className="btn outline" onClick={()=>{setEditing(p.id);setProductForm({...p,images:photosOf(p),price:String(p.price),mrp:String(p.mrp),stock:String(p.stock),best_selling:!!p.best_selling,affiliate_commission:String(p.affiliate_commission||'')});window.scrollTo({top:0,behavior:'smooth'})}}>Edit</button><button className="btn outline" onClick={()=>deleteProduct(p)}>Delete</button></div></div>)}</div><div className="box"><h3>Product reviews</h3><form className="product-form" onSubmit={addReview}><select value={reviewForm.product_id} onChange={e=>setReviewForm({...reviewForm,product_id:e.target.value})} required><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><input placeholder="Reviewer name" value={reviewForm.reviewer_name} onChange={e=>setReviewForm({...reviewForm,reviewer_name:e.target.value})} required/><select value={reviewForm.rating} onChange={e=>setReviewForm({...reviewForm,rating:e.target.value})}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} stars</option>)}</select><textarea placeholder="Review text" value={reviewForm.comment} onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})}/><button className="btn">Add review</button></form>{adminReviews.map(r=><div className="ln" key={r.id}><div><b>{r.reviewer_name}</b> {'★'.repeat(r.rating)}<small className="block">{r.comment}</small></div><button type="button" className="btn outline" onClick={()=>deleteReview(r.id)}>Delete</button></div>)}</div></>}
 {adminTab==='Reels'&&<><div className="box"><h3>Upload a reel</h3><div className="product-form"><input placeholder="Reel title (optional)" value={reelForm.title} onChange={e=>setReelForm({...reelForm,title:e.target.value})}/><select value={reelForm.product_id} onChange={e=>setReelForm({...reelForm,product_id:e.target.value})}><option value="">No product link</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><div style={{gridColumn:'1 / -1'}}><b>Choose video (MP4/WEBM/MOV, max 200 MB)</b><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={uploadReel} disabled={reelUploading}/>{reelUploading&&<p>Uploading video… please wait</p>}</div></div></div><div className="box"><h3>Your reels</h3>{!reels.length&&<p className="muted">No reels yet.</p>}{reels.map(r=><div className="ln" key={r.id}><div style={{display:'flex',gap:10,alignItems:'center'}}><video src={r.video_url+'#t=0.1'} muted playsInline preload="metadata" style={{width:60,height:100,objectFit:'cover',borderRadius:8,background:'#000'}}/><b>{r.title||'Untitled reel'}</b></div><button type="button" className="btn outline" onClick={()=>deleteReel(r)}>Delete</button></div>)}</div></>}
 {adminTab==='Affiliates'&&<div className="box"><h3>Affiliate partners</h3>{!affiliates.length&&<p className="muted">No affiliates yet.</p>}{affiliates.map(a=>{const e=earningsOf(a.code);const addr=[a.city,a.district,a.state].filter(Boolean).join(', ');return <div className="ln" key={a.id} style={{userSelect:'text',alignItems:'flex-start'}}><div><div><b>{a.first_name}</b> · Code <b>{a.code}</b><CopyBtn text={a.code}/></div><small className="block">📞 {a.phone}<CopyBtn text={a.phone||''}/></small><small className="block">✉ {a.email}<CopyBtn text={a.email||''}/></small><small className="block">📍 {addr}</small><small className="block">Age {a.age} · {a.gender} · {a.qualification} · DOB {a.dob}</small><small className="block">Languages: {a.languages}</small><small className="block">Platforms: {(a.platforms||[]).join(', ')}</small>{a.payout_method==='gpay'&&<small className="block">GPay: {a.gpay_number} ({a.gpay_name})<CopyBtn text={a.gpay_number||''}/></small>}{a.payout_method==='bank'&&<small className="block">Bank: {a.bank_name} · {a.bank_holder} · A/C {a.bank_account} · IFSC {a.bank_ifsc}<CopyBtn text={`${a.bank_holder}\n${a.bank_account}\n${a.bank_ifsc}\n${a.bank_name}`}/></small>}{!a.payout_method&&<small className="block" style={{color:'#b00020'}}>Payout details not added yet</small>}<small className="block"><b>Orders {salesOf(a.code).length} · Delivered {e.count} · Earned ₹{e.total}</b></small></div><button type="button" className="btn outline" onClick={()=>deleteAffiliate(a.id)}>Delete</button></div>})}</div>}
 {adminTab==='Customers'&&<div className="box"><h3>Customer records</h3>{customers.map(c=><div className="ln" style={{userSelect:'text'}}><div><div><b>{c.full_name}</b><CopyBtn text={c.full_name||''}/></div><small className="block">📞 {c.mobile}<CopyBtn text={c.mobile||''}/></small>{c.email&&<small className="block">✉ {c.email}<CopyBtn text={c.email}/></small>}<small className="block">📍 {[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')}<CopyBtn text={[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')}/></small><div style={{marginTop:6}}><CopyBtn all text={[c.full_name,c.mobile,[c.house_name,c.street,c.city,c.district,c.state,c.pincode].filter(Boolean).join(', ')].filter(Boolean).join('\n')}/></div></div></div>)}</div>}
 {adminTab==='Settings'&&<div className="box"><h3>Store settings</h3><p>Store branding: STIKZO · Orange / Black / White</p><p>Payment method: Cash on Delivery only</p><p>Product image uploads: configure the public product-images bucket in Supabase.</p></div>}
 </section></div>}
 </main>
 <footer><div className="footer-inner"><div><Logo/><p>Smart Shopping. Best Deals.</p></div><div><b>Shop</b><a onClick={goHome}>Home</a><a onClick={()=>setPage('cart')}>Your cart</a>{!standalone&&<a onClick={installApp}>Install app</a>}</div><div><b>Help</b><a onClick={()=>goPage('about')}>About us</a><a onClick={()=>goPage('partner')}>Become an Affiliate Partner</a><a>Contact us</a><a>Returns & refunds</a><a>Privacy</a><a onClick={goAdmin}>Owner login</a></div><div><b>Follow us</b><div style={{display:'flex',gap:18,marginTop:12}}><a href="https://www.instagram.com/stikzo.in" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{color:'#fff',display:'inline-flex'}}><Instagram size={30} color="#fff"/></a><a href="https://www.facebook.com/share/191TZYqUtV/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style={{color:'#fff',display:'inline-flex'}}><Facebook size={30} color="#fff"/></a><a href="https://youtube.com/@stikzo.in-hk8xh2wu9u" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style={{color:'#fff',display:'inline-flex'}}><Youtube size={30} color="#fff"/></a></div></div></div><p className="copyright">© {new Date().getFullYear()} STIKZO. All rights reserved.</p></footer>
 {checkout&&<div className="modal-backdrop"><form className="checkout-modal" onSubmit={submitOrder}><button type="button" className="close" onClick={()=>setCheckout(false)}><X/></button><p className="eyebrow">FINAL STEP</p><h2>Delivery details</h2><div className="form-grid">{[['full_name','Full name'],['mobile','Mobile number'],['email','Email (optional)'],['house_name','House name / Building'],['street','Street / Location'],['city','City'],['district','District'],['state','State'],['pincode','PIN code']].map(([k,l])=><label>{l}<input required={k!=='email'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}</div><div className="box payment"><b>Payment method</b><p><ShieldCheck size={16}/> Cash on Delivery only</p></div><div className="ln total"><span>Order total</span><b>{money(subtotal)}</b></div><button className="btn full">Confirm COD order</button><small className="muted">Your details are used to process and deliver your order.</small></form></div>}
 {loginOpen&&<div className="modal-backdrop" style={{zIndex:400}}><form className="checkout-modal" onSubmit={loginStep==='details'?sendOtp:verifyCode}><button type="button" className="close" onClick={closeLogin}><X/></button><p className="eyebrow">WELCOME TO STIKZO</p><h2>{loginStep==='details'?'Login / Sign up':'Enter the code'}</h2>
  {loginStep==='details'?<><div className="form-grid"><label>Your name<input required value={loginForm.name} onChange={e=>setLoginForm({...loginForm,name:e.target.value})}/></label><label>Gmail<input required type="email" value={loginForm.email} onChange={e=>setLoginForm({...loginForm,email:e.target.value})}/></label><label>Age<input required type="number" min="10" max="100" value={loginForm.age} onChange={e=>setLoginForm({...loginForm,age:e.target.value})}/></label></div><button className="btn full" style={{background:'#FF9500',color:'#fff',border:'none'}} disabled={loginBusy}>{loginBusy?'Sending…':'Send OTP'}</button><button type="button" className="text-link" style={{marginTop:10}} onClick={closeLogin}>Skip for now</button></>
  :<><p>We sent a code to <b>{loginForm.email}</b>. Open your Gmail and enter the code here.</p><div className="form-grid"><label>Code from email<input required inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))}/></label></div><button className="btn full" style={{background:'#FF9500',color:'#fff',border:'none'}} disabled={loginBusy}>{loginBusy?'Checking…':'Verify & continue'}</button><div style={{display:'flex',justifyContent:'space-between',marginTop:10}}><button type="button" className="text-link" disabled={cool>0||loginBusy} onClick={()=>sendOtp()}>{cool>0?`Resend code in ${cool}s`:'Resend code'}</button><button type="button" className="text-link" onClick={()=>{setLoginStep('details');setOtp('');}}>Change email</button></div></>}
 </form></div>}
 {drawer&&<div className="mobile-drawer" style={{background:'#111',color:'#fff',overflowY:'auto',maxHeight:'100dvh',padding:'14px 12px'}}>
  <button onClick={()=>setDrawer(false)} aria-label="Close" style={{background:'none',border:'none',color:'#fff',display:'block',marginLeft:'auto'}}><X/></button>
  {session?<div style={{padding:'6px 14px 12px',color:'#fff'}}>👋 Hi, <b>{session.user.user_metadata?.full_name||session.user.email}</b>{isAffiliate&&<span style={{marginLeft:8,color:'#FF9500',fontSize:12}}>● Affiliate</span>}</div>:<button style={mItem} onClick={()=>{setDrawer(false);setLoginOpen(true);}}>{mic(User)}Login / Sign up</button>}
  <button style={mItem} onClick={goHome}>{mic(Home)}Home</button>
  <button style={mItem} onClick={()=>goPage('new')}>{mic(Sparkles)}New arrivals</button>
  <button style={mItem} onClick={()=>goPage('category')}>{mic(LayoutGrid)}Category</button>
  <button style={mItem} onClick={()=>goPage('best')}>{mic(Flame)}Best selling</button>
  <button style={mItem} onClick={()=>goPage('myorders')}>{mic(Package)}My orders</button>
  <button style={mItem} onClick={()=>{setPage('cart');setDrawer(false)}}>{mic(ShoppingCart)}Cart ({cartCount})</button>
  {isAffiliate&&<button style={mItem} onClick={()=>goPage('affdash')}>{mic(Megaphone)}Affiliate dashboard</button>}
  <button style={mItem} onClick={()=>goPage('about')}>{mic(Info)}About us</button>
  <button style={mItem} onClick={()=>goPage('partner')}>{mic(Megaphone)}{isAffiliate?'STIKZO Affiliate Partner ✓':'Become a STIKZO Affiliate Partner'}</button>
  {!standalone&&<button style={mItem} onClick={installApp}>{mic(Download,false)}Install app</button>}
  <button style={mItem} onClick={goAdmin}>{mic(ShieldCheck)}Owner login</button>
  {session&&<button style={mItem} onClick={()=>{setDrawer(false);signOut();}}>{mic(LogOut,false)}Logout</button>}
 </div>}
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
function CollageMaker({product,link,onUse}){
 const [list,setList]=useState([]),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const make=async()=>{
  setBusy(true);setErr('');
  try{
   const imgs=await Promise.all(photosOf(product).map(async u=>{
    const r=await fetch(u);if(!r.ok)throw new Error();
    return createImageBitmap(await r.blob());
   }));
   if(!imgs.length)throw new Error();
   // [x,y,width,height]
   const layouts=[
    [[0,0,1000,850]],
    [[0,0,490,850],[510,0,490,850]],
    [[0,0,1000,520],[0,540,490,310],[510,540,490,310]],
    [[0,0,490,415],[510,0,490,415],[0,435,490,415],[510,435,490,415]],
    [[0,0,640,850],[660,0,340,270],[660,290,340,270],[660,580,340,270]]
   ];
   const out=[],price=Number(product.price),mrp=Number(product.mrp);
   for(let n=0;n<10;n++){
    const dark=n>=5,c=document.createElement('canvas');
    c.width=1080;c.height=1350;
    const g=c.getContext('2d');
    g.fillStyle=dark?'#171717':'#FFF4E3';g.fillRect(0,0,1080,1350);
    g.textAlign='center';
    g.fillStyle=dark?'#fff':'#171717';g.font='900 72px sans-serif';g.fillText('STIKZO',540,100);
    g.font='700 42px sans-serif';g.fillText(product.name,540,165,1000);
    layouts[n%5].forEach(([x,y,w,h],i)=>{
     const im=imgs[(i+(dark?1:0))%imgs.length],s=Math.min(w/im.width,h/im.height);
     g.fillStyle='#fff';g.fillRect(40+x,200+y,w,h);
     g.drawImage(im,40+x+(w-im.width*s)/2,200+y+(h-im.height*s)/2,im.width*s,im.height*s);
    });
    g.fillStyle='#FF9500';g.fillRect(0,1090,1080,260);
    g.fillStyle='#171717';
    if(mrp>price){
     const t=`MRP ${money(mrp)}`;g.font='600 46px sans-serif';g.fillText(t,540,1160);
     const w=g.measureText(t).width;g.fillRect(540-w/2,1143,w,5);
    }
    g.font='900 90px sans-serif';g.fillText(`Offer ${money(price)}`,540,1265);
    g.font='700 32px sans-serif';g.fillText('Cash on Delivery',540,1320);
    const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',0.9));
    const file=new File([blob],`${product.slug}-${n+1}.jpg`,{type:'image/jpeg'});
    out.push({file,url:URL.createObjectURL(blob)});
   }
   setList(out);onUse();
  }catch{setErr('Collage undaakkan pattiyilla. Photos check cheyyuka.');}
  setBusy(false);
 };
 const share=async o=>{
  try{await navigator.clipboard.writeText(link);}catch{}
  if(navigator.canShare?.({files:[o.file]})){try{await navigator.share({files:[o.file],text:link});}catch{}}
 };
 return <div style={{margin:'10px 0'}}>
  <button type="button" className="btn full" onClick={make} disabled={busy}>{busy?'Making…':'Get 10 ready collages'}</button>
  {err&&<p>{err}</p>}
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:10}}>
   {list.map(o=><div key={o.url}>
    <img src={o.url} alt="" style={{width:'100%',borderRadius:8}}/>
    <button type="button" className="btn outline full" onClick={()=>share(o)}>Share</button>
    <a className="btn outline full" href={o.url} download={o.file.name}>Save</a>
   </div>)}
  </div>
 </div>;
}function QuantityBox({product,onAdd,onBuy,unitTotal,affiliate}){const [qty,setQty]=useState(1);return <div className="quantity-box" style={{padding:'10px 12px',margin:'8px 0'}}><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:10}}><div style={{display:'flex',alignItems:'center',gap:10}}><b>Qty</b><div className="qty-control"><button onClick={()=>setQty(Math.max(1,qty-1))}><Minus size={14}/></button>{qty}<button onClick={()=>setQty(Math.min(Number(product.stock)||1,qty+1))}><Plus size={14}/></button></div></div><b>{money(unitTotal(product,qty))}</b></div>{affiliate&&<button type="button" className="btn outline full" style={{marginBottom:8,borderColor:'#FF9500',color:'#FF9500'}} onClick={affiliate.onShare}>Affiliate this product</button>}{affiliate&&affiliate.onDownload&&<button type="button" className="btn outline full" style={{marginBottom:8}} onClick={affiliate.onDownload}>Download product photos</button>}<button className="btn full" disabled={!product.stock} onClick={()=>onBuy(product,qty)}>Buy Now</button><button className="btn outline full" style={{marginTop:8}} disabled={!product.stock} onClick={()=>onAdd(product,qty)}>Add to Cart</button></div>}
function Description({text}){const [open,setOpen]=useState(false);const t=text||'';const clamp={whiteSpace:'pre-line',...(open?{}:{display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'})};return <div><p className="detail-description" style={clamp}>{t}</p>{(t.length>90||t.includes('\n'))&&<button type="button" className="btn" style={{background:'#111',color:'#fff',padding:'6px 14px',marginTop:6}} onClick={()=>setOpen(!open)}>{open?'See less':'See more'}</button>}</div>}
function Reviews({reviews}){const avg=reviews.length?(reviews.reduce((a,r)=>a+Number(r.rating),0)/reviews.length).toFixed(1):null;return <section className="box" style={{marginTop:20}}><h3>Customer reviews</h3>{avg&&<p><b>{avg} ★</b> · {reviews.length} review{reviews.length>1?'s':''}</p>}{!reviews.length&&<p className="muted">No reviews yet.</p>}{reviews.map(r=><div key={r.id} style={{borderTop:'1px solid #eee',padding:'10px 0'}}><b>{r.reviewer_name}</b><div style={{color:'#FF7900'}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>{r.comment&&<p style={{margin:'4px 0 0'}}>{r.comment}</p>}</div>)}</section>}
function CopyBtn({text,all}){const [done,setDone]=useState(false);const go=async()=>{try{await navigator.clipboard.writeText(text);}catch{const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');}catch{}t.remove();}setDone(true);setTimeout(()=>setDone(false),1500);};return <button type="button" onClick={go} style={{marginLeft:8,padding:'2px 8px',fontSize:12,border:'1px solid #bbb',borderRadius:6,background:done?'#e8f7e8':'#fff',color:'#111',cursor:'pointer'}}>{done?'Copied ✓':(all?'Copy all':'Copy')}</button>}
function Stat({label,value}){return <div className="stat"><small>{label}</small><b>{value}</b></div>}
function TrackingEditor({o,onSave}){const [c,setC]=useState(o.courier||''),[t,setT]=useState(o.tracking_id||''),[u,setU]=useState(o.tracking_url||''),[d,setD]=useState(o.expected_delivery||'');return <div style={{marginTop:8,display:'grid',gap:4,minWidth:170}}><input placeholder="Courier name" value={c} onChange={e=>setC(e.target.value)}/><input placeholder="Tracking ID" value={t} onChange={e=>setT(e.target.value)}/><input placeholder="Tracking link (https://...)" value={u} onChange={e=>setU(e.target.value)}/><label style={{fontSize:12,fontWeight:700}}>Expected delivery date</label><input type="date" value={d} onChange={e=>setD(e.target.value)}/><button type="button" className="btn outline" onClick={()=>onSave(o.id,{courier:c.trim(),tracking_id:t.trim(),tracking_url:u.trim(),expected_delivery:d||null})}>Save tracking &amp; delivery date</button></div>}
const AFFCSS=`
.pf{max-width:560px;margin:0 auto;padding:0!important;overflow:hidden;border-radius:22px!important;box-shadow:0 10px 30px rgba(0,0,0,.12);border:0!important;background:#fff}
.pf-hero{background:#171717;color:#fff;padding:22px 20px;display:flex;align-items:center;gap:14px}
.pf-hero img{width:92px;height:auto;object-fit:contain}
.pf-hero b{font-size:26px;font-weight:900;letter-spacing:-1px;display:block;line-height:1}.pf-hero b span{color:#FF9500}
.pf-hero small{color:#FF9500;font-weight:700;letter-spacing:1.2px;font-size:11px;text-transform:uppercase}
.pf-body{padding:20px}
.pf h2{margin:0 0 4px;font-size:22px}.pf .pf-sub{margin:0 0 18px;color:#777;font-size:14px}
.pf .form-grid{display:grid!important;grid-template-columns:1fr 1fr;gap:14px}
.pf label{display:flex!important;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#333;min-width:0}
.pf label.full{grid-column:1/-1}
.pf input:not([type=radio]),.pf select{width:100%!important;box-sizing:border-box;padding:13px 14px;font-size:16px;border:1.5px solid #e2e2e2;border-radius:12px;background:#fafafa;color:#171717;font-family:inherit;outline:none}
.pf input:focus,.pf select:focus{border-color:#FF9500;background:#fff;box-shadow:0 0 0 3px rgba(255,149,0,.18)}
.pf input[readonly]{background:#f0f0f0;color:#666}
.pf .pf-q{margin:20px 0 8px;font-weight:800;font-size:15px}
.pf .pf-chips{display:flex;flex-wrap:wrap;gap:8px}
.pf .pf-chip{display:flex;align-items:center;gap:6px;padding:10px 16px;border-radius:999px;border:2px solid #FF9500;background:#fff;color:#171717;font-weight:700;cursor:pointer;font-family:inherit;font-size:14px}
.pf .pf-chip.on{background:#FF9500;color:#171717}
.pf .pf-save{width:100%;margin-top:22px;padding:16px;border:0;border-radius:14px;background:#171717;color:#FF9500;font-size:17px;font-weight:900;letter-spacing:.3px;cursor:pointer;font-family:inherit}
.pf .pf-save:disabled{opacity:.6}
@media(max-width:380px){.pf .form-grid{grid-template-columns:1fr}}
`;
const GateBg=()=>{
 const lanes=[
  {top:'5%',dur:70,size:50,icons:[Shirt,Gem,Glasses,ShoppingBag,Shirt,Gem,Glasses,ShoppingBag]},
  {top:'27%',dur:52,size:58,icons:[Footprints,Tag,Footprints,Sparkles,Footprints,Tag,Footprints,Sparkles]},
  {top:'66%',dur:60,size:58,icons:[Utensils,CookingPot,CupSoda,Coffee,Utensils,CookingPot,CupSoda,Coffee]},
  {top:'86%',dur:46,size:50,icons:[Zap,Plug,Headphones,Smartphone,Lamp,Watch,Zap,Headphones]}];
 return <div aria-hidden="true" style={{position:'absolute',inset:0,overflow:'hidden',pointerEvents:'none',background:'radial-gradient(circle at 50% 38%,rgba(255,149,0,.16),transparent 55%)'}}>
  <style>{`@keyframes stzlane{from{transform:translateX(-50%)}to{transform:translateX(0)}}.stzlane{display:flex;gap:26px;width:max-content;animation:stzlane linear infinite}@media(prefers-reduced-motion:reduce){.stzlane{animation:none}}`}</style>
  {lanes.map((L,li)=><div key={li} style={{position:'absolute',left:0,top:L.top,opacity:li%2?.55:.8}}>
   <div className="stzlane" style={{animationDuration:`${L.dur}s`}}>
    {[0,1].flatMap(k=>L.icons.map((C,n)=><span key={k+'-'+n} style={{width:L.size,height:L.size,borderRadius:16,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(255,149,0,.07)',border:'1px solid rgba(255,149,0,.22)',color:(n+li)%2?'#ffffff':'#FF9500',boxShadow:'0 0 18px rgba(255,149,0,.10)'}}><C size={Math.round(L.size*.5)} strokeWidth={1.7}/></span>))}
   </div>
  </div>)}
 </div>;};
const catKey=c=>String(c||'').trim().replace(/\s+/g,' ').toLowerCase();
const imgOf=p=>(p&&(p.image_url||(Array.isArray(p.images)&&p.images[0])))||'';
const addrOf=a=>{if(!a||typeof a!=='object')return '';return [a.house_name,a.street,a.city,a.district,a.state,a.pincode].filter(Boolean).join(', ');};
const fmtDate=d=>{if(!d)return '';const x=new Date(String(d).length<=10?d+'T00:00:00':d);return isNaN(x)?'':x.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});};
function OrderTrack({o,s,products=[],onOpen}){const st=s?.status||'Pending';const steps=['Pending','Confirmed','Packed','Shipped','Delivered'];const idx=steps.indexOf(st);const safe=s?.tracking_url&&/^https?:\/\//i.test(s.tracking_url);return <div onClick={onOpen} style={{borderBottom:'1px solid #eee',padding:'14px 0',cursor:onOpen?'pointer':'default'}}><div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}><div><b>{o.order_code}</b><small className="block">{new Date(o.created_at).toLocaleString()}</small><small className="block">{money(s?.total??o.total)}</small></div><span className="status">{st}</span></div>{(s?.items||[]).map((it,n)=><div key={n} style={{display:'flex',gap:12,alignItems:'center',marginTop:12}}>{(()=>{const im=it.image_url||imgOf(products.find(x=>String(x.id)===String(it.product_id)||x.name===it.name));return im?<img src={im} alt="" style={{width:64,height:64,objectFit:'cover',borderRadius:8,border:'1px solid #eee'}}/>:<div style={{width:64,height:64,background:'#eee',borderRadius:8}}/>})()}<div><b style={{display:'block'}}>{it.name}</b><small>Qty: {it.quantity}</small></div></div>)}{st==='Cancelled'?<p style={{color:'#b00020',margin:'10px 0 0'}}>This order was cancelled.</p>:<div style={{display:'flex',marginTop:12}}>{steps.map((x,n)=><div key={x} style={{flex:1,textAlign:'center'}}><div style={{width:18,height:18,borderRadius:'50%',margin:'0 auto',background:n<=idx?'#FF7900':'#ddd'}}/><small style={{display:'block',fontSize:10,marginTop:4,color:n<=idx?'#111':'#888'}}>{x}</small></div>)}</div>}{onOpen&&<small style={{display:'block',marginTop:10,color:'#FF7900',fontWeight:700}}>View order details ›</small>}{(s?.courier||s?.tracking_id)?<div style={{marginTop:10}} onClick={e=>e.stopPropagation()}>{s.courier&&<small className="block">Courier: <b>{s.courier}</b></small>}{s.tracking_id&&<small className="block">Tracking ID: <b>{s.tracking_id}</b><CopyBtn text={s.tracking_id}/></small>}{safe&&<a className="btn" href={s.tracking_url} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',marginTop:8}}>Track order</a>}</div>:<small className="block" style={{marginTop:10,color:'#777'}}>Tracking details will appear here after your order is shipped.</small>}</div>}
function OrderDetail({o,s,products=[],onBack}){
 const st=s?.status||'Pending';const steps=['Pending','Confirmed','Packed','Shipped','Delivered'];const idx=steps.indexOf(st);
 const safe=s?.tracking_url&&/^https?:\/\//i.test(s.tracking_url);const addr=addrOf(s?.delivery_address);const ed=fmtDate(s?.expected_delivery);
 return <div className="box">
  <button type="button" className="text-link" onClick={onBack} style={{marginBottom:8}}>‹ My orders</button>
  <h2 style={{margin:'0 0 4px',wordBreak:'break-all'}}>{o.order_code}</h2>
  <small className="block">{new Date(s?.created_at||o.created_at).toLocaleString()}</small>
  <span className="status" style={{display:'inline-block',margin:'8px 0 4px'}}>{st}</span>
  {(s?.items||[]).map((it,n)=>{const pr=products.find(x=>String(x.id)===String(it.product_id)||x.name===it.name);const im=it.image_url||imgOf(pr);const line=it.line_total??(it.unit_price!=null?Number(it.unit_price)*Number(it.quantity):null);
   return <div key={n} style={{marginTop:14,borderTop:'1px solid #eee',paddingTop:14}}>
    {im?<img src={im} alt="" style={{width:'100%',maxHeight:320,objectFit:'contain',background:'#fafafa',borderRadius:10,border:'1px solid #eee'}}/>:<div style={{width:'100%',height:180,background:'#eee',borderRadius:10}}/>}
    <h3 style={{margin:'10px 0 4px'}}>{it.name}</h3>
    <div>Quantity: <b>{it.quantity}</b></div>
    {line!=null&&<div>Price: <b>{money(line)}</b>{Number(it.quantity)>1&&it.unit_price!=null&&<small> ({money(it.unit_price)} each)</small>}</div>}
   </div>;})}
  {!s&&<p className="muted" style={{marginTop:14}}>Loading order details…</p>}
  <div style={{marginTop:14,borderTop:'1px solid #eee',paddingTop:14}}><b>Total: {money(s?.total??o.total)}</b> <small>(Cash on Delivery)</small></div>
  <div style={{marginTop:14}}><b>Delivery address</b><p style={{margin:'4px 0 0'}}>{s?.delivery_address?.full_name&&<>{s.delivery_address.full_name}<br/></>}{addr||'Not available'}{s?.delivery_address?.mobile&&<><br/>📞 {s.delivery_address.mobile}</>}</p></div>
  <div style={{marginTop:14}}><b>Expected delivery date</b><p style={{margin:'4px 0 0'}}>{st==='Cancelled'?'Order cancelled':(ed||'Will be updated soon')}</p></div>
  {st!=='Cancelled'&&<div style={{display:'flex',marginTop:16}}>{steps.map((x,n)=><div key={x} style={{flex:1,textAlign:'center'}}><div style={{width:18,height:18,borderRadius:'50%',margin:'0 auto',background:n<=idx?'#FF7900':'#ddd'}}/><small style={{display:'block',fontSize:10,marginTop:4,color:n<=idx?'#111':'#888'}}>{x}</small></div>)}</div>}
  {(s?.courier||s?.tracking_id)&&<div style={{marginTop:14}}>{s.courier&&<small className="block">Courier: <b>{s.courier}</b></small>}{s.tracking_id&&<small className="block">Tracking ID: <b>{s.tracking_id}</b><CopyBtn text={s.tracking_id}/></small>}{safe&&<a className="btn" href={s.tracking_url} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',marginTop:8}}>Track order</a>}</div>}
 </div>;}
function OrderTable({orders,customers=[],productMap={},updateStatus,saveTracking}){return <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer details</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>{orders.map(o=>{const c=customers.find(x=>x.mobile===o.mobile)||{};const v=k=>c[k]||o[k]||'';const addr=[v('house_name'),v('street'),v('city'),v('district'),v('state'),v('pincode')].filter(Boolean).join(', ');return <tr key={o.id}><td><b>{o.order_code}</b><small className="block">{new Date(o.created_at).toLocaleString()}</small>{(o.order_items||[]).map((it,n)=>{const pr=productMap[String(it.product_id)]||{};return <div key={n} style={{display:'flex',gap:8,alignItems:'center',marginTop:6}}>{pr.image_url?<img src={pr.image_url} alt="" style={{width:44,height:44,objectFit:'cover',borderRadius:6}}/>:<div style={{width:44,height:44,background:'#eee',borderRadius:6}}/>}<small>{pr.name||it.product_name||it.product_id} × {it.quantity}</small></div>})}</td><td style={{userSelect:'text',minWidth:210}}>{(()=>{const nm=v('full_name')||o.customer_name||'';const ph=o.mobile||v('mobile')||'';return <><div><b>{nm}</b><CopyBtn text={nm}/></div><small className="block">📞 {ph}<CopyBtn text={ph}/></small>{v('email')&&<small className="block">✉ {v('email')}<CopyBtn text={v('email')}/></small>}{addr&&<small className="block">📍 {addr}<CopyBtn text={addr}/></small>}<div style={{marginTop:6}}><CopyBtn all text={[nm,ph,addr].filter(Boolean).join('\n')}/></div></>})()}</td><td>{money(o.total)}</td><td><span className="status">{o.status}</span></td><td><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{['Pending','Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s=><option>{s}</option>)}</select>{saveTracking&&<TrackingEditor o={o} onSave={saveTracking}/>}</td></tr>})}</tbody></table></div>}
createRoot(document.getElementById('root')).render(<App/>);
