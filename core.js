'use strict';
const $=(s,e=document)=>e.querySelector(s);
const r2=n=>Math.round((+n+Number.EPSILON)*100)/100,money=n=>'Rs '+r2(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)}
function confetti(){const c=['#7d9b7f','#d6a03c','#c98b5a','#8d7bc0','#6f9bb5'];for(let i=0;i<46;i++){const s=document.createElement('i');s.className='cf';s.style.cssText=`left:${Math.random()*100}%;background:${c[i%5]};animation-delay:${Math.random()*.6}s;animation-duration:${1.8+Math.random()}s`;document.body.append(s);setTimeout(()=>s.remove(),3200)}}
function sheet(h){const s=$('#sheet');s.innerHTML=`<div class="back" data-act="close"></div><div class="pane">${h}</div>`;s.classList.add('open');const i=$('.pane input',s);if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()}
const close=()=>{$('#sheet').classList.remove('open');$('#sheet').innerHTML=''};
function ask(title,fields,ok,cb){sheet(`<h3>${title}</h3>${fields.map(f=>`<label>${f[1]}<input id="a_${f[0]}" ${f[2]||''}></label>`).join('')}<div class="row"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="ok">${ok}</button></div>`);$('#ok').onclick=()=>{if(cb(Object.fromEntries(fields.map(f=>[f[0],$('#a_'+f[0]).value.trim()]))))close()}}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}


/* in-app confirmation dialog (works everywhere, unlike the browser's built-in one) */
function sure(msg,typed){return new Promise(res=>{const del=!/sign out|restore|^add /i.test(msg),ok=/^discard/i.test(msg)?'Discard':/sign out/i.test(msg)?'Sign out':/restore/i.test(msg)?'Restore':/^add /i.test(msg)?'Add':'Delete',d=document.createElement('div');d.className='dlg';
 d.innerHTML=`<div role="alertdialog"><h3>Are you sure?</h3><p class="muted" style="white-space:pre-line">${esc(msg)}</p>${typed?`<label class="jl">Type ${typed} to continue<input id="sure-t" autocomplete="off"></label>`:''}<div class="row"><button class="btn ghost" id="sure-n">Cancel</button><button class="btn ${del?'dg':''}" id="sure-y">${ok}</button></div></div>`;
 document.body.append(d);const f=v=>{document.removeEventListener('keydown',k,true);d.remove();res(v)},k=e=>{if(e.key==='Escape'){e.stopPropagation();f(false)}};document.addEventListener('keydown',k,true);
 $('#sure-n').onclick=()=>f(false);$('#sure-y').onclick=()=>{if(typed&&$('#sure-t').value.trim()!==typed)return toast('Type '+typed+' to continue');f(true)};d.onclick=e=>{if(e.target===d)f(false)}})}
const APP='Daybook',MODS={},ACT={},reg=m=>MODS[m.id]=m;
let route='hub',installEv=null;
let CORE=(()=>{try{const c=JSON.parse(localStorage.getItem('wdmm.core'));if(c)return c}catch(e){}let o={};try{o=JSON.parse(localStorage.getItem('wdmm.v1'))||{}}catch(e){}return{theme:o.theme||'auto',owner:o.owner||null}})();
const saveCore=()=>{try{localStorage.setItem('wdmm.core',JSON.stringify(CORE))}catch(e){}};
const topbar=t=>`<div class="topbar"><button class="bk" data-act="hub">‹ ${APP}</button><span>${t}</span></div>`;
function applyTheme(){const t=CORE.theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):CORE.theme;document.documentElement.dataset.theme=t;$('meta[name=theme-color]').content=t==='dark'?'#141714':'#f6f1e7'}
/* ---------- routing: #hub (empty), #settings, #expenses, ... ---------- */
const go=r=>{location.hash=r==='hub'?'':r};
function show(keep){applyTheme();const m=MODS[route];if(m&&m.live)m.render(keep);else hubRender(keep)}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);route=(h==='settings'||MODS[h]?.live)?h:'hub';close();show()});
/* ---------- optional accounts & sync (Supabase), one row per module ---------- */
const CFG=window.WDMM_CONFIG||{},HOME=location.origin+location.pathname;
const sb=(CFG.url&&CFG.key&&window.supabase)?window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
function accountCard(){if(!CFG.url||!CFG.key)return'';
 if(!sb)return '<section class="card"><h3>Account</h3><p class="muted s">Accounts need an internet connection the first time. Open the app once while online.</p></section>';
 return user?`<section class="card"><h3>Account</h3><p><b>${esc(user.email)}</b></p><p class="muted s">${lastSync?'Last synced '+new Date(lastSync).toLocaleString():'Not synced yet'}</p><button class="btn w" data-act="sync">Sync now</button><button class="btn ghost w" data-act="so">Sign out</button><button class="btn ghost danger w" data-act="da">Delete account and cloud data</button></section>`
 :'<section class="card"><h3>Account (optional)</h3><p class="muted s">Sign in to back up and sync your data across devices. The app works fine without one.</p><button class="btn w" data-act="si">Sign in or create account</button></section>'}
function authSheet(mode='in'){const up=mode==='up';
 sheet(`<h3>${up?'Create your account':'Welcome back'}</h3><label>Email<input id="em" type="email" autocomplete="email"></label><label>Password${up?' (8+ characters)':''}<input id="pw" type="password" autocomplete="${up?'new-password':'current-password'}"></label><div class="row"><button class="btn" id="go">${up?'Create account':'Sign in'}</button></div><button class="btn ghost w" id="gg">Continue with Google</button><p class="s muted" style="margin-top:14px;text-align:center"><a href="#" id="sw">${up?'I already have an account':'Create an account'}</a>${up?'':' · <a href="#" id="fp">Forgot password?</a>'}</p>`);
 $('#sw').onclick=e=>{e.preventDefault();authSheet(up?'in':'up')};
 if(!up)$('#fp').onclick=async e=>{e.preventDefault();const em=$('#em').value.trim();if(!em)return toast('Enter your email first');const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:HOME});toast(error?error.message:'Check your email for a reset link')};
 $('#gg').onclick=()=>sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:HOME}});
 $('#go').onclick=async()=>{const email=$('#em').value.trim(),password=$('#pw').value;if(!email||password.length<8)return toast('Enter your email and a password of 8+ characters');
  $('#go').disabled=true;const r=up?await sb.auth.signUp({email,password,options:{emailRedirectTo:HOME}}):await sb.auth.signInWithPassword({email,password});
  if(r.error){$('#go').disabled=false;return toast(r.error.message)}
  close();if(up&&!r.data.session)toast('Check your email to confirm your account')}}
const newPw=()=>ask('Choose a new password',[['p','New password','type=password autocomplete=new-password']],'Update',v=>{if(v.p.length<8){toast('Use at least 8 characters');return false}sb.auth.updateUser({password:v.p}).then(r=>toast(r.error?r.error.message:'Password updated'));return true});
const pick=(a=[],b=[],del)=>{const m=new Map();[...a,...b].forEach(e=>{const o=m.get(e.id);if(!o||(e.u||0)>(o.u||0))m.set(e.id,e)});return[...m.values()].filter(e=>!(del[e.id]>(e.u||0)))};
let user=null,syncing=false,syncT,lastSync=localStorage.getItem('wdmm.ls')||localStorage.getItem('wdmm.v1.ls')||'';
const dataOf=(m,s)=>{const o={del:s.del||{}};m.lists.forEach(l=>o[l]=s[l]||[]);for(const k in m.sc){o[k]=s[k]||0;o[m.sc[k]]=s[m.sc[k]]||0}return o};
function mergeMod(m,a,b){const del={...a.del};for(const k in (b.del||{}))del[k]=Math.max(del[k]||0,b.del[k]);const o={del};m.lists.forEach(l=>o[l]=pick(a[l],b[l],del));for(const k in m.sc){const t=m.sc[k],nb=(b[t]||0)>(a[t]||0);o[k]=nb?b[k]:(a[k]||0);o[t]=Math.max(a[t]||0,b[t]||0)}return o}
async function syncMod(m){const{data,error}=await sb.from('user_data').select('data').eq('user_id',user.id).eq('module',m.id).maybeSingle();if(error)throw error;
 const s=m.get(),before=JSON.stringify(dataOf(m,s));m.set({...s,...mergeMod(m,s,data?.data||{})});m.persist();
 const d=dataOf(m,m.get()),{error:e2}=await sb.from('user_data').upsert({user_id:user.id,module:m.id,data:d,updated_at:new Date().toISOString()},{onConflict:'user_id,module'});if(e2)throw e2;
 return JSON.stringify(d)!==before}
function queueSync(){if(!sb||!user)return;clearTimeout(syncT);syncT=setTimeout(()=>sync(),1500)}
async function sync(manual){if(!sb||!user||syncing)return false;if(!navigator.onLine){manual&&toast('You are offline');return false}
 syncing=true;try{
  if(CORE.owner&&CORE.owner!==user.id)clearAll(); // never mix two people's data on one device
  CORE.owner=user.id;saveCore();let ch=false;
  for(const m of Object.values(MODS))ch=(await syncMod(m))||ch;
  lastSync=new Date().toISOString();localStorage.setItem('wdmm.ls',lastSync);
  if(ch||route==='settings')show('bg');
  manual&&toast('Synced ✓');return true}
 catch(e){manual&&toast('Sync failed: '+(e.message||'please try again'));return false}finally{syncing=false}}
const clearAll=()=>Object.values(MODS).forEach(m=>{m.set(m.blank());m.persist()});
Object.assign(ACT,{
 close,hub:()=>go('hub'),settings:()=>go('settings'),open:t=>go(t.dataset.m),
 th:t=>{CORE.theme=t.dataset.th;saveCore();show(true)},
 si:()=>authSheet(),sync:()=>sync(true),
 install:()=>{installEv.prompt();installEv=null;show(true)},
 qa:()=>{const q=Object.values(MODS).filter(m=>m.live&&m.quick);if(q.length===1)q[0].quick();else sheet(`<h3>Add something</h3>${q.map(m=>`<button class="btn ghost w" data-act="qm" data-m="${m.id}">${m.icon} ${m.ql||m.name}</button>`).join('')}`)},
 qm:t=>{close();MODS[t.dataset.m].quick()},
 so:async()=>{if(!(await sure('Sign out? Your data stays safe in your account and is cleared from this device.')))return;
  if(!(await sync(true)))return toast('Could not sync first, so nothing was cleared. Try again online.');
  await sb.auth.signOut();user=null;clearAll();CORE.owner=null;saveCore();show();toast('Signed out')},
 da:async()=>{if(!(await sure('Permanently delete your account and all cloud data? This cannot be undone. Data on this device is kept.','DELETE')))return;
  const{error}=await sb.rpc('delete_my_account');if(error)return toast('Could not delete: '+error.message);
  await sb.auth.signOut({scope:'local'});user=null;CORE.owner=null;saveCore();show(true);toast('Account deleted')}});
function initAuth(){addEventListener('online',queueSync);if(!sb)return;
 sb.auth.onAuthStateChange((ev,s)=>{user=s?.user||null;if(ev==='PASSWORD_RECOVERY')setTimeout(newPw,0);else if(user&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))setTimeout(()=>sync(),0);if(route==='settings')show(true)})}
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act]');if(t)ACT[t.dataset.act]?.(t)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.pane[data-lock]'))close();if(e.key==='Enter'&&e.target.closest('.pane')&&e.target.tagName==='INPUT')($('.pane [data-act=saveX]')||$('.pane [data-act=hsave]')||$('.pane [data-act=tksave]')||$('#ok')||$('#go'))?.click()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;if(route==='settings')show(true)});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>{applyTheme()});
