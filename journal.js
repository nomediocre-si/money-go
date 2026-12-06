'use strict';
(()=>{
const JK='wdmm.journal',MO=[['😞','Rough','#c9695a'],['😕','Low','#d6a03c'],['😐','Okay','#b8bf7a'],['🙂','Good','#8fb58f'],['😄','Great','#5f9f78']],
TABS=[['write','Write','✍️'],['cal','Calendar','🗓️'],['list','Entries','🔎'],['ins','Insights','📈']],WDL=['S','M','T','W','T','F','S'],HINT='Tap one. You can skip it too.';
const blank=()=>({entries:[],del:{}});
let J=load(),tab='write',day=today(),cm=today().slice(0,7),F={q:'',m:'',t:''},timer=0;
function load(){try{const d=JSON.parse(localStorage.getItem(JK));if(d&&Array.isArray(d.entries))return{...blank(),...d}}catch(e){}return blank()}
function persist(){try{localStorage.setItem(JK,JSON.stringify(J))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
const save=()=>{persist();queueSync()};
const addD=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
const fmtD=d=>d===today()?'Today':d===addD(today(),-1)?'Yesterday':new Date(d+'T00:00').toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long'});
const shiftM=(m,n)=>{const[y,o]=m.split('-').map(Number),d=new Date(y,o-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mlab=m=>new Date(m+'-15').toLocaleDateString('en-US',{month:'long',year:'numeric'});
const ent=d=>J.entries.find(e=>e.id===d),avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1),face=v=>MO[Math.min(5,Math.max(1,Math.round(v)))-1][0];
const tagsOf=(txt,list)=>[...new Set([...(list||'').split(/[,\s]+/),...[...txt.matchAll(/#([\p{L}\p{N}_-]{2,24})/gu)].map(m=>m[1])].map(s=>s.replace(/^#/,'').toLowerCase()).filter(Boolean))].slice(0,10);
const allTags=()=>{const c={};J.entries.forEach(e=>(e.tags||[]).forEach(t=>c[t]=(c[t]||0)+1));return Object.keys(c).sort((a,b)=>c[b]-c[a])};
function streak(){let d=ent(today())?today():addD(today(),-1),n=0;while(ent(d)){n++;d=addD(d,-1)}return n}

/* drafts stay on this device only; an entry joins your journal when you press Save entry */
const DK='wdmm.jdraft';let DR={};try{DR=JSON.parse(localStorage.getItem(DK))||{}}catch(e){}
const saveDR=()=>{try{localStorage.setItem(DK,JSON.stringify(DR))}catch(e){}};
const form=()=>({mood:+($('#jm .on')?.dataset.m||0),text:$('#jt').value,good:$('#jg').value.trim(),tags:$('#jtg').value});
const same=(a,b)=>a.mood===b.mood&&a.text===b.text&&a.good===b.good&&tagsOf(a.text,a.tags).join()===tagsOf(b.text,b.tags).join();
function status(){const s=$('#jst');if(!s)return;const dirty=!!(DR[day]||timer),has=!!ent(day);s.textContent=dirty?(has?'Unsaved changes':'Draft, not saved yet'):(has?'Saved ✓':'');s.className=dirty?'warn-t':'muted';const b=$('[data-act=jdisc]');if(b)b.hidden=!dirty}
function auto(){clearTimeout(timer);timer=setTimeout(commit,300);status()}
function flush(){if(timer){clearTimeout(timer);commit()}}
function commit(){timer=0;if(route!=='journal'||tab!=='write'||!$('#jt'))return;const f=form(),e=ent(day),base=e?{mood:e.mood,text:e.text,good:e.good||'',tags:(e.tags||[]).join(', ')}:{mood:0,text:'',good:'',tags:''};
 if(same(f,base))delete DR[day];else DR[day]=f;saveDR();status()}


function viewWrite(){const dr=DR[day],sv=ent(day),has=!!sv,e=dr?{mood:dr.mood,text:dr.text,good:dr.good,tags:dr.tags.split(/[,\s]+/).filter(Boolean)}:sv||{mood:0,text:'',good:'',tags:[]},isT=day===today(),all=allTags();
 return `<div class="mnav"><button data-act="jpd" aria-label="Previous day">‹</button><b>${fmtD(day)}</b><button data-act="jnd" aria-label="Next day" ${isT?'disabled style="opacity:.3"':''}>›</button></div>
<section class="card"><h3>How are you feeling?</h3><div class="moods" id="jm">${MO.map((m,i)=>`<button class="mo ${e.mood===i+1?'on':''}" data-m="${i+1}" style="--c:${m[2]}" aria-label="${m[1]}">${m[0]}</button>`).join('')}</div><p class="muted s" id="jml" style="margin-top:10px">${e.mood?MO[e.mood-1][1]:HINT}</p></section>
<section class="card"><textarea id="jt" rows="9" placeholder="Write what is on your mind…">${esc(e.text)}</textarea>
<label class="jl">One good thing today<input id="jg" maxlength="140" placeholder="Even a small one counts" value="${esc(e.good||'')}"></label>
<label class="jl">Tags<input id="jtg" maxlength="80" placeholder="family, work, travel" value="${esc((e.tags||[]).join(', '))}"></label>
${all.length?`<div class="chips" id="jts">${all.slice(0,8).map(t=>`<button type="button" data-tg="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}
<div class="jfoot"><small id="jst" class="${dr?'warn-t':'muted'}">${dr?(has?'Unsaved changes':'Draft, not saved yet'):(has?'Saved ✓':'')}</small></div>
<div class="row" style="margin-top:12px"><button class="btn" data-act="jsave">${has?'Update entry':'Save entry'}</button></div>
<div class="row" style="margin-top:8px"><button class="btn ghost" data-act="jdisc" ${dr?'':'hidden'}>${has?'Discard changes':'Clear draft'}</button>${has?'<button class="btn ghost danger" data-act="jdel">Delete entry</button>':''}</div>
<p class="muted s" style="margin-top:12px">${has?'':'Your words are kept as a private draft on this device. They join your journal when you press Save entry.'}</p></section>`}

function viewCal(){const[y,o]=cm.split('-').map(Number),first=new Date(y,o-1,1).getDay(),dim=new Date(y,o,0).getDate(),t=today(),es=J.entries.filter(e=>e.date.startsWith(cm)),ms=es.filter(e=>e.mood).map(e=>e.mood);let cells='<i></i>'.repeat(first);
 for(let d=1;d<=dim;d++){const ds=cm+'-'+String(d).padStart(2,'0'),e=ent(ds);cells+=`<button class="cd ${ds===t?'t':''}" ${ds>t?'disabled':''} data-act="jgo" data-d="${ds}" style="${e?.mood?`--c:${MO[e.mood-1][2]}`:''}"><small>${d}</small><span>${e?(e.mood?MO[e.mood-1][0]:'•'):''}</span></button>`}
 return `<div class="mnav"><button data-act="jpm" aria-label="Previous month">‹</button><b>${mlab(cm)}</b><button data-act="jnm" aria-label="Next month" ${cm>=t.slice(0,7)?'disabled style="opacity:.3"':''}>›</button></div>
<section class="card"><div class="cal calh">${WDL.map(w=>`<small>${w}</small>`).join('')}</div><div class="cal">${cells}</div></section>
<div class="grid3"><div class="stat"><small>Entries</small><b>${es.length}</b></div><div class="stat"><small>Average mood</small><b>${ms.length?face(avg(ms))+' '+avg(ms):'-'}</b></div><div class="stat"><small>Days left</small><b>${cm===t.slice(0,7)?dim-+t.slice(8):0}</b></div></div>
<p class="muted s">Tap a day to read or write its entry.</p>`}

function viewList(){return `<h1>Entries</h1><div class="filters"><input id="jsearch" type="search" placeholder="Search your entries" value="${esc(F.q)}"><div class="row"><select id="jmood"><option value="">Any mood</option>${MO.map((m,i)=>`<option value="${i+1}" ${F.m===String(i+1)?'selected':''}>${m[0]} ${m[1]}</option>`).join('')}</select><select id="jtag"><option value="">Any tag</option>${allTags().map(t=>`<option ${F.t===t?'selected':''}>${esc(t)}</option>`).join('')}</select></div></div><div id="jlist"></div>`}
function list(){const q=F.q.toLowerCase(),r=J.entries.filter(e=>(!q||(e.text+' '+(e.good||'')+' '+(e.tags||[]).join(' ')).toLowerCase().includes(q))&&(!F.m||e.mood===+F.m)&&(!F.t||(e.tags||[]).includes(F.t))).sort((a,b)=>b.date.localeCompare(a.date));
 $('#jlist').innerHTML=r.length?`<p class="muted s" style="margin:12px 0 8px">${r.length} entr${r.length>1?'ies':'y'}</p>`+r.map(e=>`<button class="ri" data-act="jgo" data-d="${e.date}"><span class="ico" style="background:${e.mood?MO[e.mood-1][2]+'33':'var(--sage-l)'}">${e.mood?MO[e.mood-1][0]:'📝'}</span><span class="t"><b>${fmtD(e.date)}</b><small>${esc((e.text||e.good||'').replace(/\s+/g,' ').slice(0,90))||'No text'}</small>${(e.tags||[]).length?`<small>${e.tags.map(g=>'#'+esc(g)).join(' ')}</small>`:''}</span></button>`).join('')+`<button class="btn ghost w" data-act="jexp" style="margin-top:12px">Export as text file</button>`
  :`<div class="empty"><div>📖</div><p>${J.entries.length?'No entries match these filters.':'Your entries will gather here.'}</p></div>`}

function links(){const out=[],pts=J.entries.filter(e=>e.mood),hb=MODS.habits,ex=MODS.expenses?.get?.().x||[];
 if(hb?.dayP){const a=[],b=[];pts.forEach(e=>{const p=hb.dayP(e.date);if(p==null)return;(p>=.999?a:b).push(e.mood)});if(a.length>=5&&b.length>=5)out.push(`On days you finished every habit, your mood averaged ${avg(a)} ${face(avg(a))}, against ${avg(b)} ${face(avg(b))} on other days.`)}
 if(ex.length&&pts.length>=10){const sp={};ex.forEach(x=>sp[x.date]=(sp[x.date]||0)+x.amt);const v=pts.map(e=>({m:e.mood,s:sp[e.date]||0})),med=v.map(z=>z.s).sort((x,y)=>x-y)[Math.floor(v.length/2)],hi=v.filter(z=>z.s>med).map(z=>z.m),lo=v.filter(z=>z.s<=med).map(z=>z.m);
  if(hi.length>=4&&lo.length>=4)out.push(`On higher-spending days your mood averaged ${avg(hi)} ${face(avg(hi))}, versus ${avg(lo)} ${face(avg(lo))} on quieter days.`)}
 return `<section class="card"><h3>🔗 Patterns across Daybook</h3>${out.length?out.map(t=>`<div class="tip">${t}</div>`).join('')+'<p class="muted s" style="margin-top:8px">Patterns, not rules. Two things moving together is not proof that one causes the other.</p>':'<p class="muted">Keep logging your mood next to your habits and expenses. After a few weeks, gentle patterns will show up here.</p>'}</section>`}
function viewIns(){const t=today(),days=[...Array(30)].map((_,i)=>addD(t,i-29)),mv=days.map(d=>ent(d)?.mood||0),m30=mv.filter(Boolean),es=J.entries,dist=[1,2,3,4,5].map(k=>es.filter(e=>e.mood===k).length),dm=Math.max(1,...dist),tg={};
 es.forEach(e=>(e.tags||[]).forEach(g=>{const o=tg[g]=tg[g]||{n:0,s:0,m:0};o.n++;if(e.mood){o.s+=e.mood;o.m++}}));const top=Object.entries(tg).sort((a,b)=>b[1].n-a[1].n).slice(0,8),sk=streak();
 return `<h1>Insights</h1><div class="grid3"><div class="stat"><small>Entries</small><b>${es.length}</b></div><div class="stat"><small>Writing streak</small><b>${sk} ${sk?'🔥':''}</b></div><div class="stat"><small>Mood, 30 days</small><b>${m30.length?face(avg(m30))+' '+avg(m30):'-'}</b></div></div>
<section class="card"><h3>Mood, last 30 days</h3><div class="bars">${days.map((d,i)=>`<i title="${d}" class="${mv[i]?'':'z'}" style="height:${mv[i]?mv[i]*20:3}%;${mv[i]?'background:'+MO[mv[i]-1][2]:''}"></i>`).join('')}</div><div class="axis"><span>30 days ago</span><span>Today</span></div></section>
<section class="card"><h3>How your days have felt</h3>${dist.map((n,i)=>`<div class="cr"><div class="top"><span>${MO[i][0]} ${MO[i][1]}</span><b>${n}</b></div><div class="bar"><i style="width:${n/dm*100}%;background:${MO[i][2]}"></i></div></div>`).join('')}</section>
${top.length?`<section class="card"><h3>Your tags</h3><div class="chips" style="margin-top:0">${top.map(([g,v])=>`<span class="chip" style="margin:0">#${esc(g)} · ${v.n}${v.m?' · '+face(v.s/v.m):''}</span>`).join('')}</div></section>`:''}${links()}`}

function render(keep){if(route!=='journal'){show(keep);return}if(keep==='bg'&&tab==='write'&&document.activeElement?.id==='jt')return;
 applyTheme();$('#nav').style.display='';$('#nav').innerHTML=TABS.map(([k,l,i])=>`<button data-jt="${k}" class="${tab===k?'on':''}"><span>${i}</span>${l}</button>`).join('');
 const v=$('#view');v.className='view';v.innerHTML=topbar('📖 Journal')+({write:viewWrite,cal:viewCal,list:viewList,ins:viewIns})[tab]();if(tab==='list')list();$('#fab').style.display='none';if(!keep)scrollTo(0,0)}

Object.assign(ACT,{
 jpd:()=>{day=addD(day,-1);render(true)},jnd:()=>{if(day<today()){day=addD(day,1);render(true)}},
 jpm:()=>{cm=shiftM(cm,-1);render(true)},jnm:()=>{if(cm<today().slice(0,7)){cm=shiftM(cm,1);render(true)}},
 jgo:b=>{day=b.dataset.d;tab='write';render()},
 jsave:()=>{clearTimeout(timer);timer=0;const f=form(),tags=tagsOf(f.text,f.tags);if(!f.mood&&!f.text.trim()&&!f.good&&!tags.length)return toast('Write something or pick a mood first');
  const e=ent(day),o={id:day,date:day,mood:f.mood,text:f.text,good:f.good,tags,u:Date.now()};if(e)Object.assign(e,o);else J.entries.push(o);delete DR[day];saveDR();save();document.activeElement?.blur();render(true);toast(e?'Entry updated':'Entry saved')},
 jdisc:()=>{clearTimeout(timer);timer=0;delete DR[day];saveDR();render(true)},
 jdel:async()=>{if(!await sure('Delete this entry? This cannot be undone.'))return;J.entries=J.entries.filter(x=>x.id!==day);J.del[day]=Date.now();delete DR[day];saveDR();document.activeElement?.blur();save();render(true);toast('Entry deleted')},
 jexp:()=>download(`journal-${today()}.txt`,[...J.entries].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`${e.date}${e.mood?'  '+MO[e.mood-1][0]+' '+MO[e.mood-1][1]:''}${(e.tags||[]).length?'  '+e.tags.map(g=>'#'+g).join(' '):''}\n${e.text||''}${e.good?'\nOne good thing: '+e.good:''}`).join('\n\n----------\n\n'),'text/plain')});
document.addEventListener('click',flush,true);
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-jt],#jm [data-m],#jts [data-tg]');if(!t)return;
 if(t.dataset.jt){tab=t.dataset.jt;render()}
 else if(t.dataset.m){const on=t.classList.contains('on');document.querySelectorAll('#jm .mo').forEach(b=>b.classList.remove('on'));if(!on)t.classList.add('on');$('#jml').textContent=on?HINT:MO[+t.dataset.m-1][1];auto()}
 else{const i=$('#jtg'),c=i.value.split(/[,\s]+/).filter(Boolean);if(!c.includes(t.dataset.tg))i.value=[...c,t.dataset.tg].join(', ');auto()}});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&e.target.id==='jt'){e.preventDefault();ACT.jsave()}});
document.addEventListener('input',e=>{if(['jt','jg','jtg'].includes(e.target.id))auto();const m={jsearch:'q',jmood:'m',jtag:'t'}[e.target.id];if(m){F[m]=e.target.value;list()}});
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
reg({id:'journal',week(){const s=addD(today(),-6),es=J.entries.filter(e=>e.date>=s),ms=es.filter(e=>e.mood).map(e=>e.mood);return es.length?{icon:'📖',text:`${es.length} entr${es.length>1?'ies':'y'}`+(ms.length?`, average mood ${face(avg(ms))} ${avg(ms)}`:'')}:null},name:'Personal Journal',ql:'Write in journal',icon:'📖',color:'#8d7bc0',tag:'Moods, tags and reflections',live:true,lists:['entries'],sc:{},
 get:()=>J,set:v=>{J=v},persist,blank,render,quick:()=>{day=today();tab='write';go('journal')},
 stat(){const e=ent(today()),s=streak();return{line:e?(e.mood?`Feeling ${MO[e.mood-1][1].toLowerCase()} ${MO[e.mood-1][0]}`:'Entry written ✓'):'Not written yet',sub:s>1?`✍️ ${s}-day writing streak`:e?'Nicely done today':'A few lines is plenty',pct:null,done:!!e}}});
})();
