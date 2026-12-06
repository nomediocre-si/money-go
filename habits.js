'use strict';
(()=>{
const HK='wdmm.habits',COLORS=['#7d9b7f','#d6a03c','#6f9bb5','#b97f9c','#8d7bc0','#c98b5a'],
EMO=['💧','🚶','📖','🧘','😴','🥗','🏃','✍️','🦷','🧹','🎸','🙏'],
PRE=[['Drink water','💧'],['Walk 20 minutes','🚶'],['Read 10 pages','📖'],['Meditate','🧘'],['Sleep before 11','😴'],['Stretch','🤸']],
DAYS=['S','M','T','W','T','F','S'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ALLD=[0,1,2,3,4,5,6],
TABS=[['today','Today','🌿'],['prog','Progress','📊'],['hist','History','🗓️'],['manage','Habits','⚙️']];
const blank=()=>({habits:[],logs:[],del:{}});
let H=load(),M,tab='today',day=today(),per='week',hsel='all';
function load(){try{const d=JSON.parse(localStorage.getItem(HK));if(d&&Array.isArray(d.habits))return{...blank(),...d}}catch(e){}return blank()}
const mk=()=>{M=new Map(H.logs.map(l=>[l.id,l]))};mk();
function persist(){try{localStorage.setItem(HK,JSON.stringify(H))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
const save=()=>{persist();queueSync()};
const addD=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
const fmtD=d=>d===today()?'Today':d===addD(today(),-1)?'Yesterday':new Date(d+'T00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
const cur=()=>H.habits.filter(h=>!h.arch);
const sched=(h,d)=>d>=h.c&&(h.days||ALLD).includes(new Date(d+'T00:00').getDay());
const stt=(h,d)=>M.get(h.id+'|'+d)?.k||'';
const col=h=>h.col||COLORS[0];
const restUsed=(h,d)=>H.logs.filter(l=>l.h===h.id&&l.k==='r'&&l.date.slice(0,7)===d.slice(0,7)).length;
function streak(h){let n=0,d=today();const t=d;for(let i=0;i<800&&d>=h.c;i++,d=addD(d,-1)){if(!sched(h,d))continue;const s=stt(h,d);if(s==='d')n++;else if(s==='r'||d===t)continue;else break}return n}
function best(h){let b=0,n=0;const t=today();for(let d=h.c;d<=t;d=addD(d,1)){if(!sched(h,d))continue;const s=stt(h,d);if(s==='d'){n++;b=Math.max(b,n)}else if(s!=='r'&&d!==t)n=0}return b}
function dayStat(d,hs=cur()){const s=hs.filter(h=>sched(h,d)&&stt(h,d)!=='r'),dn=s.filter(h=>stt(h,d)==='d').length;return{n:s.length,dn,p:s.length?dn/s.length:null}}
function setS(h,d,k){const id=h.id+'|'+d,o=M.get(id);if(d<h.c){h.c=d;h.u=Date.now()}
 if(!k){if(o){H.logs=H.logs.filter(l=>l.id!==id);H.del[id]=Date.now();M.delete(id)}}
 else if(o){o.k=k;o.u=Date.now()}else{const l={id,h:h.id,date:d,k,u:Date.now()};H.logs.push(l);M.set(id,l)}save()}
const emptyH=()=>`<div class="empty"><div>🌱</div><p>Pick a habit to start, or build your own.</p><div class="chips" style="justify-content:center">${PRE.map((p,i)=>`<button data-act="hpre" data-i="${i}">${p[1]} ${p[0]}</button>`).join('')}</div><button class="btn" data-act="hadd">Create my own</button></div>`;

function viewToday(){if(!cur().length)return emptyH();
 const hs=cur().filter(h=>sched(h,day)),ds=dayStat(day),isT=day===today(),p=ds.n?Math.round(ds.dn/ds.n*100):100;
 return `<div class="mnav"><button data-act="hpd" aria-label="Previous day">‹</button><b>${fmtD(day)}</b><button data-act="hnd" aria-label="Next day" ${isT?'disabled style="opacity:.3"':''}>›</button></div>
<section class="card hero hh"><div class="rg lg" style="--c:#d6a03c;--p:${p}%"><span>${ds.dn}/${ds.n}</span></div><div><b>${!ds.n?'Nothing due today':ds.dn===ds.n?'All done. Lovely.':(ds.n-ds.dn)+' to go'}</b><small>${hs.length?'Tap the circle when it is done.':'Enjoy the breathing room.'}</small></div></section>
${hs.map(h=>{const s=stt(h,day),sk=streak(h);return `<div class="hrow ${s}" style="--c:${col(h)}"><button class="chk" data-act="htog" data-id="${h.id}" aria-label="Mark ${esc(h.name)}">${s==='d'?'✓':s==='r'?'💤':''}</button><span class="t"><b>${h.icon||'✨'} ${esc(h.name)}</b><small>${s==='r'?'Rest day. Your streak is safe.':sk?'🔥 '+sk+' day'+(sk>1?'s':'')+' in a row':'Start a streak today'}</small></span><button class="rest" data-act="hrest" data-id="${h.id}" aria-label="Rest day">💤</button></div>`}).join('')}
<p class="muted s">Rest days protect a streak. Each habit gets 2 per month (💤).</p>`}

function viewProg(){const hs=cur();if(!hs.length)return emptyH();
 const t=today(),n=per==='week'?7:30,ds=[...Array(n)].map((_,i)=>addD(t,i-n+1)),ss=ds.map(d=>dayStat(d)),A=ss.filter(s=>s.n),
 dn=A.reduce((a,s)=>a+s.dn,0),dd=A.reduce((a,s)=>a+s.n,0),pf=A.filter(s=>s.dn===s.n).length,rate=dd?Math.round(dn/dd*100):0,ms=Math.max(0,...hs.map(streak));
 const chart=per==='week'?`<div class="bars6">${ds.map((d,i)=>{const s=ss[i];return `<div><small>${s.n?Math.round(s.p*100)+'%':''}</small><span class="col"><i class="on" style="height:${s.n?Math.max(s.p*100,4):2}%;${s.p===1?'':'opacity:.55'}"></i></span><small>${DAYS[new Date(d+'T00:00').getDay()]}</small></div>`}).join('')}</div>`
 :`<div class="bars">${ss.map((s,i)=>`<i title="${ds[i]}: ${s.n?Math.round(s.p*100)+'%':'-'}" class="${s.n?'':'z'}" style="height:${s.n?Math.max(s.p*100,8):3}%"></i>`).join('')}</div><div class="axis"><span>${fmtD(ds[0])}</span><span>Today</span></div>`;
 const rows=hs.map(h=>{let a=0,b=0;ds.forEach(d=>{if(sched(h,d)&&stt(h,d)!=='r'){b++;if(stt(h,d)==='d')a++}});return{h,p:b?a/b:0,b}}).filter(r=>r.b).sort((x,y)=>y.p-x.p);
 return `<h1>Progress</h1><div class="seg"><button data-act="hper" data-p="week" class="${per==='week'?'on':''}">This week</button><button data-act="hper" data-p="month" class="${per==='month'?'on':''}">Last 30 days</button></div>
<div class="grid3"><div class="stat"><small>Completion</small><b>${rate}%</b></div><div class="stat"><small>Perfect days</small><b>${pf}</b></div><div class="stat"><small>Top streak</small><b>${ms} 🔥</b></div></div>
<section class="card"><h3>${per==='week'?'Day by day':'Daily completion'}</h3>${chart}</section>
<section class="card"><h3>By habit</h3>${rows.length?rows.map(r=>`<div class="cr"><div class="top"><span>${r.h.icon||'✨'} ${esc(r.h.name)}</span><b>${Math.round(r.p*100)}%</b></div><div class="bar"><i style="width:${r.p*100}%;background:${col(r.h)}"></i></div></div>`).join(''):'<p class="muted">Nothing scheduled in this period yet.</p>'}</section>`}

function viewHist(){const hs=cur();if(!hs.length)return emptyH();
 const h1=hs.find(h=>h.id===hsel),t=today(),start=addD(t,-(new Date(t+'T00:00').getDay()+52*7));let cells='';
 for(let i=0;i<371;i++){const d=addD(start,i);if(d>t){cells+='<i class="f"></i>';continue}let l=0;
  if(h1){if(sched(h1,d)){const s=stt(h1,d);l=s==='d'?100:s==='r'?35:0}}else{const s=dayStat(d);l=s.n?Math.round(s.p*100):0}
  cells+=`<i style="--l:${l}%" title="${d}"></i>`}
 const L=H.logs.filter(l=>l.k==='d'&&(!h1||l.h===h1.id)&&M.has(l.id)&&hs.some(h=>h.id===l.h)),days=[...Array(10)].map((_,i)=>addD(t,-i));
 let sum;if(h1){let a=0,b=0;for(let d=h1.c;d<=t;d=addD(d,1))if(sched(h1,d)&&stt(h1,d)!=='r'){b++;if(stt(h1,d)==='d')a++}
  sum=[['Current streak',streak(h1)+' 🔥'],['Best streak',best(h1)],['Success rate',(b?Math.round(a/b*100):0)+'%']]}
 else{const pd=[...Array(90)].map((_,i)=>dayStat(addD(t,-i))).filter(s=>s.n&&s.dn===s.n).length;sum=[['Check-ins',L.length],['Perfect days (90d)',pd],['Habits',hs.length]]}
 return `<h1>History</h1><select id="hsel"><option value="all">All habits</option>${hs.map(h=>`<option value="${h.id}" ${h.id===hsel?'selected':''}>${h.icon||''} ${esc(h.name)}</option>`).join('')}</select>
<div class="grid3">${sum.map(s=>`<div class="stat"><small>${s[0]}</small><b>${s[1]}</b></div>`).join('')}</div>
<section class="card"><h3>The last year</h3><div class="heatw"><div class="heat" style="--c:${h1?col(h1):'#7d9b7f'}">${cells}</div></div></section>
<section class="card"><h3>Recent days</h3>${days.map(d=>{let r;if(h1)r=!sched(h1,d)?'<span class="muted">not scheduled</span>':({d:'✓ done',r:'💤 rest'})[stt(h1,d)]||'<span class="muted">missed</span>';
  else{const s=dayStat(d);r=s.n?`${s.dn}/${s.n} ${hs.filter(h=>stt(h,d)==='d').map(h=>h.icon||'✨').join('')}`:'<span class="muted">nothing due</span>'}
  return `<div class="tip" style="display:flex;justify-content:space-between"><span>${fmtD(d)}</span><span>${r}</span></div>`}).join('')}</section>`}

function viewManage(){const sd=h=>h.days.length===7?'Every day':h.days.slice().sort((a,b)=>(a||7)-(b||7)).map(i=>WD[i]).join(', ');
 const row=h=>`<button class="ri" data-act="hedit" data-id="${h.id}" style="${h.arch?'opacity:.55':''}"><span class="ico" style="background:${col(h)}26">${h.icon||'✨'}</span><span class="t"><b>${esc(h.name)}</b><small>${sd(h)} · best ${best(h)} day${best(h)===1?'':'s'}</small></span><span class="muted">›</span></button>`,
 a=H.habits.filter(h=>!h.arch),z=H.habits.filter(h=>h.arch);
 return `<div class="sech"><h1>Habits</h1><button class="btn sm" data-act="hadd">+ New</button></div>${a.length?a.map(row).join(''):emptyH()}${z.length?`<h3 style="margin-top:18px">Archived</h3>${z.map(row).join('')}`:''}`}

function form(id){const h=H.habits.find(x=>x.id===id)||{icon:'✨',days:ALLD,col:COLORS[0],name:''};
 sheet(`<h3>${id?'Edit habit':'New habit'}</h3><label>Habit name<input id="hn" maxlength="40" placeholder="e.g. Read 10 pages" value="${esc(h.name)}"></label>
<div class="chips" id="hem">${EMO.map(e=>`<button type="button" data-e="${e}" class="${h.icon===e?'on':''}">${e}</button>`).join('')}</div>
<label>Repeat on</label><div class="chips" id="hdy" style="margin-top:6px">${[1,2,3,4,5,6,0].map(i=>`<button type="button" data-d="${i}" class="${h.days.includes(i)?'on':''}">${WD[i]}</button>`).join('')}</div>
<label>Colour</label><div class="chips" id="hcl" style="margin-top:6px">${COLORS.map(c=>`<button type="button" data-c="${c}" class="${col(h)===c?'on':''}" style="background:${c};width:36px;height:36px;padding:0"></button>`).join('')}</div>
<div class="row"><button class="btn" data-act="hsave" data-id="${id||''}">Save habit</button></div>${id?`<div class="row" style="margin-top:8px"><button class="btn ghost" data-act="harch" data-id="${id}">${h.arch?'Unarchive':'Archive'}</button><button class="btn ghost danger" data-act="hdel" data-id="${id}">Delete</button></div>`:''}`)}
const add=(name,icon)=>{H.habits.push({id:uid(),name,icon,days:ALLD,col:COLORS[H.habits.length%COLORS.length],c:today(),u:Date.now()});save()};

function render(keep){if(route!=='habits'){show(keep);return}applyTheme();mk();const n=$('#nav');n.style.display='';
 n.innerHTML=TABS.map(([k,l,i])=>`<button data-ht="${k}" class="${tab===k?'on':''}"><span>${i}</span>${l}</button>`).join('');
 const v=$('#view');v.className='view';v.innerHTML=topbar('🌱 Habits')+({today:viewToday,prog:viewProg,hist:viewHist,manage:viewManage})[tab]();
 const f=$('#fab');f.style.display=tab==='today'||tab==='manage'?'':'none';f.dataset.act='hadd';const hw=$('.heatw');if(hw)hw.scrollLeft=1e5;if(!keep)scrollTo(0,0)}

Object.assign(ACT,{
 hadd:()=>form(),hedit:t=>form(t.dataset.id),hpre:t=>{add(PRE[t.dataset.i][0],PRE[t.dataset.i][1]);render(true);toast('Habit added')},
 hpd:()=>{day=addD(day,-1);render(true)},hnd:()=>{if(day<today()){day=addD(day,1);render(true)}},
 hper:t=>{per=t.dataset.p;render(true)},
 htog:t=>{const h=H.habits.find(x=>x.id===t.dataset.id),was=dayStat(day),s=stt(h,day);setS(h,day,s==='d'?'':'d');const now=dayStat(day);render(true);if(now.n&&now.dn===now.n&&!(was.n&&was.dn===was.n)){confetti();toast('All habits done. Lovely.')}},
 hrest:t=>{const h=H.habits.find(x=>x.id===t.dataset.id),s=stt(h,day);if(s==='r')setS(h,day,'');else if(restUsed(h,day)>=2)return toast('No rest days left this month for this habit');else setS(h,day,'r');render(true)},
 hsave:t=>{const id=t.dataset.id,name=$('#hn').value.trim(),days=[...document.querySelectorAll('#hdy .on')].map(b=>+b.dataset.d);
  if(!name)return toast('Give your habit a name');if(!days.length)return toast('Pick at least one day');
  const o={name,icon:$('#hem .on')?.dataset.e||'✨',days,col:$('#hcl .on')?.dataset.c||COLORS[0],u:Date.now()};
  if(id)Object.assign(H.habits.find(x=>x.id===id),o);else H.habits.push({id:uid(),c:today(),...o});save();close();render(true);toast(id?'Habit updated':'Habit added')},
 harch:t=>{const h=H.habits.find(x=>x.id===t.dataset.id);h.arch=!h.arch;h.u=Date.now();save();close();render(true)},
 hdel:async t=>{if(!await sure('Delete this habit and its history? This cannot be undone.'))return;const id=t.dataset.id,n=Date.now();
  H.logs.filter(l=>l.h===id).forEach(l=>H.del[l.id]=n);H.logs=H.logs.filter(l=>l.h!==id);H.habits=H.habits.filter(x=>x.id!==id);H.del[id]=n;save();close();render(true)}});
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-ht],#hem [data-e],#hdy [data-d],#hcl [data-c]');if(!t)return;
 if(t.dataset.ht){tab=t.dataset.ht;render()}else if(t.parentElement.id==='hdy')t.classList.toggle('on');else t.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t))});
document.addEventListener('change',e=>{if(e.target.id==='hsel'){hsel=e.target.value;render(true)}});
reg({id:'habits',week(){mk();if(!cur().length)return null;let a=0,b=0;for(let i=0;i<7;i++){const s=dayStat(addD(today(),-i));a+=s.dn;b+=s.n}return b?{icon:'🌱',text:`${Math.round(a/b*100)}% of habits completed`}:null},name:'Habit Tracker',ql:'Check in on habits',icon:'🌱',color:'#d6a03c',tag:'Daily streaks and gentle progress',live:true,lists:['habits','logs'],sc:{},
 get:()=>H,set:v=>{H=v;mk()},persist,blank,render,quick:()=>go('habits'),dayP:d=>{mk();return dayStat(d).p},
 stat(){mk();const t=today(),c=cur();if(!c.length)return{line:'Start your first habit',sub:'Tap to begin',pct:null,done:false};
  const d=dayStat(t),b=Math.max(0,...c.map(streak));return{line:d.n?`${d.dn} of ${d.n} done today`:'Nothing due today',sub:b?`🔥 ${b}-day best streak`:'Build your first streak',pct:d.n?Math.round(d.dn/d.n*100):100,done:!d.n||d.dn===d.n}}});
})();
