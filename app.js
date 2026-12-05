'use strict';
const KEY='wdmm.v1',$=(s,e=document)=>e.querySelector(s);
const CATS={Food:['🍜','#c98b5a'],Transport:['🚌','#6f9bb5'],Shopping:['🛍️','#b97f9c'],Bills:['💡','#d3b25c'],Entertainment:['🎬','#8d7bc0'],Health:['🌿','#5fa384'],Education:['📚','#5f8f9a'],Other:['✨','#a39a8b']};
const TABS=[['home','Home','🏠'],['history','History','🧾'],['stats','Insights','📊'],['goals','Goals','🎯'],['more','Settings','⚙️']];
const r2=n=>Math.round((+n+Number.EPSILON)*100)/100,money=n=>'Rs '+r2(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const mLabel=m=>new Date(m+'-15').toLocaleDateString('en-US',{month:'long',year:'numeric'});
const shift=(m,n)=>{const[y,o]=m.split('-').map(Number),d=new Date(y,o-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const sum=a=>r2(a.reduce((t,e)=>t+e.amt,0)),inM=m=>S.x.filter(e=>e.date.startsWith(m));
const short=n=>n>=1e5?(n/1e5).toFixed(1)+'L':n>=1e3?(n/1e3).toFixed(1)+'k':Math.round(n);
const fmtDay=d=>d===today()?'Today':new Date(d+'T00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
let S=load(),tab='home',month=today().slice(0,7),F={q:'',cat:'',from:'',to:''},installEv=null;

function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.x))return{budget:0,goals:[],theme:'auto',del:{},bu:0,...d}}catch(e){}return{x:[],budget:0,goals:[],theme:'auto',del:{},bu:0}}
function save(){persist();queueSync()}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)}
function confetti(){const c=['#7d9b7f','#d6a03c','#c98b5a','#8d7bc0','#6f9bb5'];for(let i=0;i<46;i++){const s=document.createElement('i');s.className='cf';s.style.cssText=`left:${Math.random()*100}%;background:${c[i%5]};animation-delay:${Math.random()*.6}s;animation-duration:${1.8+Math.random()}s`;document.body.append(s);setTimeout(()=>s.remove(),3200)}}
function applyTheme(){const t=S.theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):S.theme;document.documentElement.dataset.theme=t;$('meta[name=theme-color]').content=t==='dark'?'#141714':'#f6f1e7'}

/* ---------- views ---------- */
const empty=(m='Nothing here yet.')=>`<div class="empty"><div>🌱</div><p>${m}</p><button class="btn" data-act="add">Add an expense</button></div>`;
const monthNav=()=>`<div class="mnav"><button data-act="pm" aria-label="Previous month">‹</button><b>${mLabel(month)}</b><button data-act="nm" aria-label="Next month">›</button></div>`;
const stat=(l,v,s='')=>`<div class="stat"><small>${l}</small><b>${v}</b>${s?`<small class="s">${s}</small>`:''}</div>`;
const greet=()=>{const h=new Date().getHours();return (h<12?'Good morning':h<18?'Good afternoon':'Good evening')+' 🙏'};
const byCat=ex=>{const m={};ex.forEach(e=>m[e.cat]=r2((m[e.cat]||0)+e.amt));return Object.entries(m).sort((a,b)=>b[1]-a[1])};
function streak(){if(!S.x.length)return 0;const ds=new Set(S.x.map(e=>e.date)),d=new Date();let n=0;while(n<400&&!ds.has(iso(d))){n++;d.setDate(d.getDate()-1)}return n}

function home(){
 const ex=inM(month),tot=sum(ex),[y,o]=month.split('-').map(Number),dim=new Date(y,o,0).getDate(),cur=month===today().slice(0,7),days=cur?+today().slice(8):dim;
 const big=ex.reduce((a,e)=>!a||e.amt>a.amt?e:a,null),b=S.budget,p=b?tot/b*100:0;
 const al=!b?'<p class="muted s">Set a monthly budget in Goals to get spending alerts.</p>':p>=100?`<div class="alert bad">Over budget by ${money(tot-b)}</div>`:p>=80?`<div class="alert warn">${Math.round(p)}% of your budget is used. ${money(b-tot)} left.</div>`:`<div class="alert">${money(b-tot)} left of your ${money(b)} budget</div>`;
 return `${monthNav()}<section class="card hero"><small>${greet()} You spent in ${mLabel(month)}</small><div class="big">${money(tot)}</div>${b?`<div class="bar"><i class="${p>=100?'bad':p>=80?'warn':''}" style="width:${Math.min(p,100)}%"></i></div>`:''}${al}</section>
 <div class="grid3">${stat('Transactions',ex.length)}${stat('Daily average',money(tot/days))}${stat('Biggest',big?money(big.amt):'-',big?esc(big.desc):'')}</div>
 ${ex.length?donut(ex,tot)+daily(ex,dim)+detective(ex,tot):empty('No expenses in this month.')}`}
function donut(ex,tot){let a=0;const bc=byCat(ex),g=bc.map(([c,v])=>{const s=a;a+=v/tot*100;return `${CATS[c][1]} ${s}% ${a}%`}).join(',');
 return `<section class="card"><h3>Where it went</h3><div class="donutw"><div class="donut" style="background:conic-gradient(${g})"><div><small>${bc.length} ${bc.length>1?'categories':'category'}</small></div></div><ul class="legend">${bc.map(([c,v])=>`<li><b style="background:${CATS[c][1]}"></b>${CATS[c][0]} ${c}<span>${Math.round(v/tot*100)}%</span></li>`).join('')}</ul></div></section>`}
function daily(ex,dim){const d=Array(dim).fill(0);ex.forEach(e=>d[+e.date.slice(8)-1]+=e.amt);const mx=Math.max(...d)||1;
 return `<section class="card"><h3>Day by day</h3><div class="bars">${d.map((v,i)=>`<i title="Day ${i+1}: ${money(v)}" class="${v?'':'z'}" style="height:${v?Math.max(v/mx*100,8):3}%"></i>`).join('')}</div><div class="axis"><span>1</span><span>${dim}</span></div></section>`}
function detective(ex,tot){const bc=byCat(ex),t=[`${CATS[bc[0][0]][0]} ${bc[0][0]} took ${Math.round(bc[0][1]/tot*100)}% of your money this month.`],w=Array(7).fill(0),WD=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
 ex.forEach(e=>w[new Date(e.date+'T00:00').getDay()]+=e.amt);t.push(`Your wallet feels it most on ${WD[w.indexOf(Math.max(...w))]}.`);
 const pv=sum(inM(shift(month,-1)));if(pv)t.push(tot>pv?`Spending is up ${Math.round((tot/pv-1)*100)}% compared with last month.`:`Spending is down ${Math.round((1-tot/pv)*100)}% from last month. Nicely done.`);
 const tiny=ex.filter(e=>e.amt<=200);if(tiny.length>=5)t.push(`${tiny.length} small buys (Rs 200 or less) added up to ${money(sum(tiny))}. Little things count.`);
 const s=streak();return `<section class="card"><h3>🕵️ Money detective</h3>${s>0?`<span class="chip">🔥 ${s} no-spend ${s>1?'days':'day'} running</span>`:''}${t.map(x=>`<div class="tip">${x}</div>`).join('')}</section>`}

function hist(){return `<h1>History</h1><div class="filters"><input id="q" type="search" placeholder="Search expenses" value="${esc(F.q)}"><select id="fc"><option value="">All categories</option>${Object.keys(CATS).map(c=>`<option ${F.cat===c?'selected':''}>${c}</option>`).join('')}</select><div class="row"><input id="ff" type="date" aria-label="From" value="${F.from}"><input id="ft" type="date" aria-label="To" value="${F.to}"></div></div><div id="list"></div>`}
function list(){const q=F.q.toLowerCase(),r=S.x.filter(e=>(!q||(e.desc+' '+(e.note||'')+' '+e.cat).toLowerCase().includes(q))&&(!F.cat||e.cat===F.cat)&&(!F.from||e.date>=F.from)&&(!F.to||e.date<=F.to)).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0));
 const dt={};r.forEach(e=>dt[e.date]=(dt[e.date]||0)+e.amt);let h='',l='';
 r.forEach(e=>{if(e.date!==l){l=e.date;h+=`<div class="day"><span>${fmtDay(l)}</span><span>${money(dt[l])}</span></div>`}h+=`<button class="ri" data-edit="${e.id}"><span class="ico" style="background:${CATS[e.cat][1]}26">${CATS[e.cat][0]}</span><span class="t"><b>${esc(e.desc)}</b><small>${e.cat}${e.note?' · '+esc(e.note):''}</small></span><b class="amt">${money(e.amt)}</b></button>`});
 $('#list').innerHTML=h?`<p class="muted s" style="margin-top:12px">${r.length} expenses totalling ${money(sum(r))}</p>${h}`:empty(S.x.length?'No expenses match these filters.':'Your history will appear here.')}

function stats(){const ms=[...Array(6)].map((_,i)=>shift(month,i-5)),tt=ms.map(m=>sum(inM(m))),mx=Math.max(...tt)||1,ex=inM(month),tot=sum(ex),pt=sum(inM(shift(month,-1))),a=Object.fromEntries(byCat(ex)),b=Object.fromEntries(byCat(inM(shift(month,-1)))),cs=Object.keys(CATS).filter(c=>a[c]||b[c]).sort((x,y)=>(a[y]||0)-(a[x]||0));
 const dl=(n,o)=>{const d=r2(n-o);return d===0?'<span class="muted">same</span>':`<span class="${d>0?'up':'dn'}">${d>0?'+':'-'}${money(Math.abs(d))}</span>`};
 return `${monthNav()}<h1>Insights</h1><section class="card"><h3>Last 6 months</h3><div class="bars6">${ms.map((m,i)=>`<div><small>${tt[i]?short(tt[i]):''}</small><span class="col"><i class="${m===month?'on':''}" style="height:${tt[i]?Math.max(tt[i]/mx*100,4):2}%"></i></span><small>${new Date(m+'-15').toLocaleDateString('en-US',{month:'short'})}</small></div>`).join('')}</div></section>
 <section class="card"><h3>Highest spending categories</h3>${cs.some(c=>a[c])?cs.filter(c=>a[c]).map(c=>`<div class="cr"><div class="top"><span>${CATS[c][0]} ${c}</span><b>${money(a[c])}</b></div><div class="bar"><i style="width:${a[c]/tot*100}%;background:${CATS[c][1]}"></i></div></div>`).join(''):'<p class="muted">No spending this month.</p>'}</section>
 <section class="card"><h3>Compared with ${mLabel(shift(month,-1))}</h3><div class="cr"><div class="top"><b>Total</b>${dl(tot,pt)}</div></div>${cs.map(c=>`<div class="cr"><div class="top"><span>${CATS[c][0]} ${c}</span>${dl(a[c]||0,b[c]||0)}</div></div>`).join('')}</section>`}

const goalCard=g=>{const p=Math.min(g.saved/g.target*100,100);return `<section class="card goal"><div class="top"><h3 style="margin:0">${esc(g.name)}</h3><b class="amt">${Math.round(p)}%</b></div><div class="bar"><i style="width:${p}%"></i></div><p class="muted s" style="margin-top:8px">${money(g.saved)} of ${money(g.target)}${g.saved>=g.target?' · Reached 🎉':''}</p><div class="row"><button class="btn sm" data-act="gadd" data-id="${g.id}">Add money</button><button class="btn sm ghost" data-act="gtake" data-id="${g.id}">Withdraw</button><button class="btn sm ghost danger" data-act="gdel" data-id="${g.id}">Delete</button></div></section>`};
const goals=()=>`<h1>Goals</h1><section class="card"><h3>Monthly budget</h3><p class="muted s" style="margin-bottom:10px">You get a gentle alert at 80% and again when you go over.</p><div class="row"><input id="bud" type="number" inputmode="decimal" min="0" placeholder="e.g. 40000 (NPR)" value="${S.budget||''}"><button class="btn" data-act="bud">Save</button></div></section><div class="sech"><h3 style="margin:0">Savings goals</h3><button class="btn sm" data-act="ng">+ New goal</button></div>${S.goals.length?S.goals.map(goalCard).join(''):'<div class="empty"><div>🎯</div><p>Saving for something? A phone, a trek, a rainy day. Add a goal and watch it fill up.</p></div>'}`;
const more=()=>`<h1>Settings</h1><section class="card"><h3>Appearance</h3><div class="seg">${['auto','light','dark'].map(t=>`<button data-theme="${t}" class="${S.theme===t?'on':''}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div></section>
${accountCard()}<section class="card"><h3>Your data</h3><p class="muted s">${user?'Synced to your account and saved on this device.':CFG.url?'Saved on this device only. Sign in to sync across devices.':'Everything stays on this device. Nothing is sent anywhere.'}</p><button class="btn w" data-act="csv">Export CSV</button><button class="btn ghost w" data-act="json">Download JSON backup</button><button class="btn ghost w" data-act="imp">Import CSV or restore JSON</button><input id="file" type="file" accept=".csv,.json,text/csv,application/json" hidden></section>
${installEv?'<section class="card"><h3>Install</h3><button class="btn w" data-act="install">Install app</button></section>':''}
<section class="card"><h3>Danger zone</h3><button class="btn ghost danger w" data-act="wipe">Delete all data</button><p class="muted s" style="margin-top:10px">${S.x.length} expenses · ${S.goals.length} goals saved on this device</p></section>`;

function render(keepScroll){applyTheme();$('#nav').innerHTML=TABS.map(([k,l,i])=>`<button data-tab="${k}" class="${tab===k?'on':''}"><span>${i}</span>${l}</button>`).join('');const v=$('#view');v.className='view';v.innerHTML=({home,history:hist,stats,goals,more})[tab]();if(tab==='history')list();$('#fab').style.display=tab==='more'?'none':'';if(!keepScroll)scrollTo(0,0)}

/* ---------- sheets & forms ---------- */
function sheet(h){const s=$('#sheet');s.innerHTML=`<div class="back" data-act="close"></div><div class="pane">${h}</div>`;s.classList.add('open');const i=$('.pane input',s);if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()}
const close=()=>{$('#sheet').classList.remove('open');$('#sheet').innerHTML=''};
function ask(title,fields,ok,cb){sheet(`<h3>${title}</h3>${fields.map(f=>`<label>${f[1]}<input id="a_${f[0]}" ${f[2]||''}></label>`).join('')}<div class="row"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="ok">${ok}</button></div>`);$('#ok').onclick=()=>{if(cb(Object.fromEntries(fields.map(f=>[f[0],$('#a_'+f[0]).value.trim()]))))close()}}
function form(id){const e=S.x.find(z=>z.id===id)||{date:today(),cat:'Food'};
 sheet(`<h3>${id?'Edit expense':'Add expense'}</h3><label>Amount (NPR)<input id="fa" class="amtin" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0" value="${e.amt||''}"></label><label>What was it for?<input id="fd" maxlength="80" placeholder="e.g. Momo with friends" value="${esc(e.desc||'')}"></label><div class="chips" id="fcat">${Object.entries(CATS).map(([c,v])=>`<button type="button" data-cat="${c}" class="${e.cat===c?'on':''}">${v[0]} ${c}</button>`).join('')}</div><label>Date<input id="fdt" type="date" value="${e.date}"></label><label>Notes (optional)<input id="fn" maxlength="200" value="${esc(e.note||'')}"></label><div class="row"><button class="btn" data-act="saveX" data-id="${id||''}">Save expense</button>${id?'<button class="btn ghost danger" data-act="delX" data-id="'+id+'">Delete</button>':''}</div>`)}
function saveX(id){const amt=r2($('#fa').value),date=$('#fdt').value,cat=$('#fcat .on')?.dataset.cat||'Other';
 if(!(amt>0))return toast('Enter an amount above zero');if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return toast('Pick a date');
 const o={amt,date,cat,desc:$('#fd').value.trim()||cat,note:$('#fn').value.trim(),u:Date.now()},m=date.slice(0,7),b=S.budget,before=sum(inM(m));
 if(id){Object.assign(S.x.find(z=>z.id===id),o)}else S.x.push({id:uid(),ts:Date.now(),...o});
 save();close();month=m;const after=sum(inM(m));render(true);
 if(b&&!id&&before<b&&after>=b)toast('⚠️ You are over your monthly budget');else if(b&&!id&&before<b*.8&&after>=b*.8)toast('⚠️ 80% of your monthly budget is used');else toast(id?'Expense updated':'Expense added')}

/* ---------- data in / out ---------- */
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const q=s=>`"${String(s??'').replace(/"/g,'""')}"`;
function parseCSV(t){const rows=[];let r=[],c='',inq=false;t=t.replace(/^\uFEFF/,'');for(let i=0;i<t.length;i++){const h=t[i];if(inq){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else inq=false}else c+=h}else if(h=='"')inq=true;else if(h==','){r.push(c);c=''}else if(h=='\n'||h=='\r'){if(h=='\r'&&t[i+1]=='\n')i++;r.push(c);c='';rows.push(r);r=[]}else c+=h}if(c||r.length){r.push(c);rows.push(r)}return rows.filter(r=>r.some(x=>x.trim()))}
function importText(t){t=t.trim();
 if(t[0]==='{'){let d;try{d=JSON.parse(t)}catch(e){return toast('That file is not a valid backup')}
  if(!d||!Array.isArray(d.x))return toast('That file is not a Where Did My Money Go backup');
  if(confirm(`Restore this backup?\n\nIt will replace your current data (${S.x.length} expenses) with ${d.x.length} expenses.`)){S={budget:0,goals:[],del:{},bu:0,...d,theme:S.theme,owner:S.owner};[...S.x,...S.goals].forEach(e=>e.u=Date.now());S.bu=Date.now();save();render();toast('Backup restored')}return}
 const rows=parseCSV(t);if(rows.length&&!/^\d{4}-\d{2}-\d{2}/.test(rows[0][0]))rows.shift();
 const ok=rows.map(r=>({id:uid(),ts:Date.now(),u:Date.now(),date:(r[0]||'').trim(),desc:(r[1]||'').trim(),cat:CATS[(r[2]||'').trim()]?(r[2]).trim():'Other',amt:r2(String(r[3]||'').replace(/,/g,'')),note:(r[4]||'').trim()})).filter(e=>/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.amt>0);
 if(!ok.length)return toast('No valid rows found. Expected: Date, Description, Category, Amount, Notes');
 const dup=new Set(S.x.map(e=>[e.date,e.desc,e.amt,e.cat].join('|'))),add=ok.filter(e=>!dup.has([e.date,e.desc,e.amt,e.cat].join('|')));
 if(confirm(`Add ${add.length} expenses from this file?${ok.length-add.length?`\n${ok.length-add.length} duplicates will be skipped.`:''}\nYour existing data stays untouched.`)){S.x.push(...add);save();render();toast(`${add.length} expenses imported`)}}

/* ---------- events ---------- */
const ACT={
 add:()=>form(),close,pm:()=>{month=shift(month,-1);render(true)},nm:()=>{month=shift(month,1);render(true)},
 saveX:e=>saveX(e.dataset.id),
 delX:e=>{if(confirm('Delete this expense? This cannot be undone.')){S.x=S.x.filter(z=>z.id!==e.dataset.id);S.del[e.dataset.id]=Date.now();save();close();render(true);toast('Expense deleted')}},
 bud:()=>{S.budget=Math.max(0,r2($('#bud').value)||0);S.bu=Date.now();save();toast(S.budget?'Budget saved':'Budget cleared')},
 ng:()=>ask('New savings goal',[['n','What are you saving for?','maxlength=60 placeholder="e.g. New phone"'],['t','Target (NPR)','type=number inputmode=decimal min=0']],'Create goal',v=>{const t=r2(v.t);if(!v.n||!(t>0)){toast('Add a name and a target');return false}S.goals.push({id:uid(),name:v.n,target:t,saved:0,u:Date.now()});save();render(true);return true}),
 gadd:e=>ask('Add money',[['m','Amount (NPR)','type=number inputmode=decimal min=0']],'Add',v=>{const m=r2(v.m),g=S.goals.find(z=>z.id===e.dataset.id);if(!(m>0)){toast('Enter an amount');return false}const was=g.saved>=g.target;g.saved=r2(g.saved+m);g.u=Date.now();save();render(true);if(!was&&g.saved>=g.target){confetti();toast('🎉 Goal reached: '+g.name)}else toast('Saved');return true}),
 gtake:e=>ask('Withdraw money',[['m','Amount (NPR)','type=number inputmode=decimal min=0']],'Withdraw',v=>{const m=r2(v.m),g=S.goals.find(z=>z.id===e.dataset.id);if(!(m>0)||m>g.saved){toast('Enter an amount up to '+money(g.saved));return false}g.saved=r2(g.saved-m);g.u=Date.now();save();render(true);return true}),
 gdel:e=>{if(confirm('Delete this goal?')){S.goals=S.goals.filter(z=>z.id!==e.dataset.id);S.del[e.dataset.id]=Date.now();save();render(true)}},
 csv:()=>{if(!S.x.length)return toast('No expenses to export yet');const r=[...S.x].sort((a,b)=>a.date.localeCompare(b.date));download(`expenses-${today()}.csv`,'\uFEFF'+['Date,Description,Category,Amount (NPR),Notes',...r.map(e=>[e.date,q(e.desc),e.cat,e.amt,q(e.note)].join(','))].join('\n'),'text/csv')},
 json:()=>download(`money-backup-${today()}.json`,JSON.stringify(S,null,1),'application/json'),
 imp:()=>$('#file').click(),
 install:()=>{installEv.prompt();installEv=null;render(true)},
 wipe:()=>{if(confirm(`Delete ALL data (${S.x.length} expenses, ${S.goals.length} goals)?\n\nTip: download a JSON backup first.${user?'\nThis also removes it from your account.':''}`)&&prompt('Type DELETE to confirm')==='DELETE'){S={x:[],budget:0,goals:[],theme:S.theme,owner:S.owner,bu:Date.now(),del:{...S.del,...Object.fromEntries([...S.x,...S.goals].map(e=>[e.id,Date.now()]))}};save();render();toast('All data deleted')}}
};
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act],[data-tab],[data-edit],[data-cat],[data-theme]');if(!t)return;const d=t.dataset;
 if(d.act)ACT[d.act]?.(t);else if(d.tab){tab=d.tab;render()}else if(d.edit)form(d.edit);else if(d.cat){document.querySelectorAll('#fcat button').forEach(b=>b.classList.toggle('on',b===t))}else if(d.theme){S.theme=d.theme;save();render(true)}});
document.addEventListener('input',e=>{const m={q:'q',fc:'cat',ff:'from',ft:'to'}[e.target.id];if(m){F[m]=e.target.value;list()}});
document.addEventListener('change',e=>{if(e.target.id==='file'&&e.target.files[0]){const f=e.target.files[0],r=new FileReader();r.onload=()=>importText(String(r.result));r.readAsText(f);e.target.value=''}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'&&e.target.closest('.pane')&&e.target.tagName==='INPUT')($('.pane [data-act=saveX]')||$('#ok')||$('#go'))?.click()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;if(tab==='more')render(true)});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',applyTheme);
/* ---------- optional accounts & sync (Supabase) ---------- */
const CFG=window.WDMM_CONFIG||{},HOME=location.origin+location.pathname;
const sb=(CFG.url&&CFG.key&&window.supabase)?window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
let user=null,syncing=false,syncT,lastSync=localStorage.getItem(KEY+'.ls')||'';
const blank=()=>({x:[],goals:[],budget:0,bu:0,del:{},theme:S.theme,owner:null});
function accountCard(){if(!CFG.url||!CFG.key)return'';
 if(!sb)return '<section class="card"><h3>Account</h3><p class="muted s">Accounts need an internet connection the first time. Open the app once while online.</p></section>';
 return user?`<section class="card"><h3>Account</h3><p><b>${esc(user.email)}</b></p><p class="muted s">${lastSync?'Last synced '+new Date(lastSync).toLocaleString():'Not synced yet'}</p><button class="btn w" data-act="sync">Sync now</button><button class="btn ghost w" data-act="so">Sign out</button><button class="btn ghost danger w" data-act="da">Delete account and cloud data</button></section>`
 :'<section class="card"><h3>Account (optional)</h3><p class="muted s">Sign in to back up and sync your expenses across devices. The app works fine without one.</p><button class="btn w" data-act="si">Sign in or create account</button></section>'}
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
/* Merge by item id: newest edit wins, deletions are remembered so they stay deleted on every device. */
const pick=(a=[],b=[],del)=>{const m=new Map();[...a,...b].forEach(e=>{const o=m.get(e.id);if(!o||(e.u||0)>(o.u||0))m.set(e.id,e)});return[...m.values()].filter(e=>!(del[e.id]>(e.u||0)))};
function merge(a,b){const del={...a.del};for(const k in b.del)del[k]=Math.max(del[k]||0,b.del[k]);const nb=(b.bu||0)>(a.bu||0);return{x:pick(a.x,b.x,del),goals:pick(a.goals,b.goals,del),del,budget:nb?b.budget:a.budget,bu:Math.max(a.bu||0,b.bu||0)}}
function queueSync(){if(!sb||!user)return;clearTimeout(syncT);syncT=setTimeout(()=>sync(),1500)}
async function sync(manual){if(!sb||!user||syncing)return false;if(!navigator.onLine){manual&&toast('You are offline');return false}
 syncing=true;try{const{data,error}=await sb.from('user_data').select('data').eq('user_id',user.id).maybeSingle();if(error)throw error;
  if(S.owner&&S.owner!==user.id)S=blank(); // never mix two people's data on one device
  const before=JSON.stringify([S.x,S.goals,S.budget]),m=merge(S,{x:[],goals:[],del:{},...(data?.data||{})});
  S={...S,...m,owner:user.id};persist();
  const{error:e2}=await sb.from('user_data').upsert({user_id:user.id,data:m,updated_at:new Date().toISOString()});if(e2)throw e2;
  lastSync=new Date().toISOString();localStorage.setItem(KEY+'.ls',lastSync);
  if(JSON.stringify([S.x,S.goals,S.budget])!==before||tab==='more')render(true);
  manual&&toast('Synced ✓');return true}
 catch(e){manual&&toast('Sync failed: '+(e.message||'please try again'));return false}finally{syncing=false}}
Object.assign(ACT,{
 si:()=>authSheet(),sync:()=>sync(true),
 so:async()=>{if(!confirm('Sign out? Your data stays safe in your account and is cleared from this device.'))return;
  if(!(await sync(true)))return toast('Could not sync first, so nothing was cleared. Try again online.');
  await sb.auth.signOut();user=null;S=blank();persist();render();toast('Signed out')},
 da:async()=>{if(!confirm('Permanently delete your account and all cloud data? This cannot be undone. Data on this device is kept.')||prompt('Type DELETE to confirm')!=='DELETE')return;
  const{error}=await sb.rpc('delete_my_account');if(error)return toast('Could not delete: '+error.message);
  await sb.auth.signOut({scope:'local'});user=null;S.owner=null;persist();render();toast('Account deleted')}});
if(sb){sb.auth.onAuthStateChange((ev,s)=>{user=s?.user||null;
  if(ev==='PASSWORD_RECOVERY')setTimeout(newPw,0);else if(user&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))setTimeout(()=>sync(),0);
  if(tab==='more')render(true)});addEventListener('online',queueSync)}
render();setTimeout(()=>$('#splash').classList.add('hide'),1100);
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
