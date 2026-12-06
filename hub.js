'use strict';
const ALL=[
 {id:'expenses',name:'Expense Tracker',short:'Money',icon:'💸',color:'#7d9b7f',tag:'See where your money goes'},
 {id:'habits',name:'Habit Tracker',short:'Habits',icon:'🌱',color:'#d6a03c',tag:'Daily streaks and gentle progress'},
 {id:'todo',name:'To-Do Manager',short:'Tasks',icon:'✅',color:'#6f9bb5',tag:'Tasks, priorities and due dates'},
 {id:'journal',name:'Personal Journal',short:'Journal',icon:'📖',color:'#8d7bc0',tag:'Moods, tags and reflections'},
 {id:'notes',name:'Notes',short:'Notes',icon:'🗒️',color:'#b97f9c',tag:'Smart notes, checklists and ideas',noring:true}];
const NUDGES=['Small steps still count.','Write it down and it gets lighter.','Progress beats perfect.','A calm look at your day is already a win.','Future you says thanks.','Little and often wins.','Be kind to today’s you.','Clarity is a kind of calm.','One thing at a time.','Rest is part of the plan.','Start before you feel ready.','Count what counts.','You showed up. That matters.','Notice first, judge never.'];
const liveMods=()=>ALL.filter(a=>MODS[a.id]?.live);

function hubHtml(){const d=new Date(),h=d.getHours(),live=liveMods(),wk=liveMods().map(a=>MODS[a.id].week?.()).filter(Boolean),st=Object.fromEntries(live.map(a=>[a.id,MODS[a.id].stat()])),open=live.filter(a=>!a.noring&&!st[a.id].done),sk=st.expenses?.streak||0,doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
 return `<header class="hhead"><div><small>${d.toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long'})}</small><h1>${h<12?'Good morning':h<18?'Good afternoon':'Good evening'}</h1></div><button class="gear" data-act="settings" aria-label="Settings">⚙️</button></header>
<section class="card today"><h3>Today</h3><div class="rings">${ALL.filter(a=>!a.noring).map(a=>{const s=st[a.id];return `<div class="rgw ${s?'':'off'}"><div class="rg" style="--c:${a.color};--p:${s&&s.done?100:0}%"><span>${a.icon}</span></div><small>${a.short}</small></div>`}).join('')}</div>
<p class="muted s">${open.length?'Still open: '+open.map(a=>a.short.toLowerCase()).join(', ')+'.':'Every ring is closed today. Nice.'}</p>${sk>0?`<span class="chip">🔥 ${sk} no-spend ${sk>1?'days':'day'} running</span>`:''}</section>
<div class="tiles">${ALL.map(a=>{const m=MODS[a.id];if(m?.live){const s=st[a.id];return `<button class="tile" data-act="open" data-m="${a.id}" style="--c:${a.color}"><span class="mic">${a.icon}</span><b>${a.name}</b><small>${s.line}</small><small>${s.sub}</small>${s.pct!=null?`<i class="mini"><u style="width:${s.pct}%"></u></i>`:''}</button>`}
 return `<div class="tile soon" style="--c:${a.color}"><span class="mic">${a.icon}</span><b>${a.name}</b><small>${a.tag}</small><em>Coming soon</em></div>`}).join('')}</div>
${wk.length?`<section class="card"><h3>Your week</h3>${wk.map(w=>`<div class="tip">${w.icon} ${w.text}</div>`).join('')}</section>`:''}
<p class="nudge">${NUDGES[doy%NUDGES.length]}</p>`}

const settings=()=>`${topbar('Settings')}<h1>Settings</h1><section class="card"><h3>Appearance</h3><div class="seg">${['auto','light','dark'].map(t=>`<button data-act="th" data-th="${t}" class="${CORE.theme===t?'on':''}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div></section>${accountCard()}${installEv?'<section class="card"><h3>Install</h3><button class="btn w" data-act="install">Install app</button></section>':''}
<section class="card"><h3>Back up everything</h3><p class="muted s">One file holding the data from every module.</p><button class="btn w" data-act="bak">Download full backup</button><button class="btn ghost w" data-act="rest">Restore from full backup</button><input id="fullfile" type="file" accept=".json,application/json" hidden></section>
<section class="card"><h3>Privacy</h3><p class="muted s">Your data is saved on this device. If you sign in, it is also saved in your private account so it can sync. The app never shares it with anyone.</p></section>`;

function hubRender(keep){applyTheme();$('#nav').style.display='none';const f=$('#fab');f.style.display=route==='hub'?'':'none';f.dataset.act='qa';
 const v=$('#view');v.className='view';v.innerHTML=route==='settings'?settings():hubHtml();if(!keep)scrollTo(0,0);if(route==='hub')celebrate()}
function celebrate(){const l=liveMods().filter(a=>!a.noring);if(l.length>1&&l.every(a=>MODS[a.id].stat().done)&&CORE.cel!==today()){CORE.cel=today();saveCore();confetti();toast('All rings closed. Lovely day.')}}

Object.assign(ACT,{
 bak:()=>download(`daybook-backup-${today()}.json`,JSON.stringify({app:'daybook',v:2,modules:Object.fromEntries(Object.entries(MODS).map(([k,m])=>[k,m.get()]))},null,1),'application/json'),
 rest:()=>$('#fullfile').click()});
async function restoreAll(t){let d;try{d=JSON.parse(t)}catch(e){return toast('That file is not a valid backup')}
 if(d?.app!=='daybook'||!d.modules)return toast('That is not a full Daybook backup');
 const ks=Object.keys(d.modules).filter(k=>MODS[k]);if(!ks.length)return toast('Nothing to restore in that file');
 if(!await sure(`Restore ${ks.map(k=>MODS[k].name).join(', ')} from this backup?\n\nThis replaces the current data in those modules.`))return;
 ks.forEach(k=>{const m=MODS[k],s={...m.blank(),...d.modules[k]};m.lists.forEach(l=>(s[l]||[]).forEach(e=>e.u=Date.now()));for(const c in m.sc)s[m.sc[c]]=Date.now();m.set(s);m.persist()});
 queueSync();show(true);toast('Backup restored')}
document.addEventListener('change',e=>{if(e.target.id==='fullfile'&&e.target.files[0]){const r=new FileReader();r.onload=()=>restoreAll(String(r.result));r.readAsText(e.target.files[0]);e.target.value=''}});

(function boot(){const h=location.hash.slice(1),qm={'add-expense':'expenses','add-task':'todo','add-note':'notes'}[h];
 route=qm||((h==='settings'||MODS[h]?.live)?h:'hub');if(qm)history.replaceState(null,'','#'+qm);
 initAuth();show();if(qm)setTimeout(()=>MODS[qm].quick(),350);
 setTimeout(()=>$('#splash').classList.add('hide'),900);
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))})();
