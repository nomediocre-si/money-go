'use strict';
(()=>{
const TK='wdmm.todo',PC={1:'#c9695a',2:'#d6a03c',3:'#6f9bb5',0:'#a39a8b'},PN={1:'High',2:'Medium',3:'Low',0:'None'},
TABS=[['today','Today','📌'],['up','Upcoming','🗓️'],['all','All','🔎'],['done','Done','✅']],WK=['sun','mon','tue','wed','thu','fri','sat'];
const blank=()=>({tasks:[],del:{}});
let T=load(),tab='today',F={q:'',p:'',s:'due'};
function load(){try{const d=JSON.parse(localStorage.getItem(TK));if(d&&Array.isArray(d.tasks))return{...blank(),...d}}catch(e){}return blank()}
function persist(){try{localStorage.setItem(TK,JSON.stringify(T))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
const save=()=>{persist();queueSync()};
const addD=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((new Date(a+'T00:00')-new Date(b+'T00:00'))/864e5);
function dueTxt(d){const n=diff(d,today());if(n===0)return'Today';if(n===1)return'Tomorrow';if(n===-1)return'Yesterday';if(n<0)return`${-n} days overdue`;if(n<7)return new Date(d+'T00:00').toLocaleDateString('en-US',{weekday:'long'});return new Date(d+'T00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'})}
const open=()=>T.tasks.filter(t=>!t.dn),isOver=t=>!t.dn&&t.due&&t.due<today(),ovN=()=>open().filter(isOver).length;
const cmp=(a,b)=>(a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:(a.p||4)-(b.p||4)||(a.c||0)-(b.c||0);
const pcmp=(a,b)=>(a.p||4)-(b.p||4)||cmp(a,b);
/* "call mom tomorrow !high" -> title, due date, priority */
function parse(raw){let s=' '+raw+' ',p=0,due='';const t=today(),take=(re,f)=>{s=s.replace(re,(m,...g)=>{f(...g);return' '})};
 take(/\s!(high|h|1)(?=\s)/i,()=>p=1);take(/\s!(medium|med|m|2)(?=\s)/i,()=>p=2);take(/\s!(low|l|3)(?=\s)/i,()=>p=3);
 take(/\s(\d{4}-\d{2}-\d{2})(?=\s)/,d=>due=d);
 take(/\sin (\d+) (days?|weeks?)(?=\s)/i,(n,u)=>due=addD(t,+n*(/w/i.test(u)?7:1)));
 take(/\s(today|tonight)(?=\s)/i,()=>due=t);take(/\s(tomorrow|tmrw|tmr)(?=\s)/i,()=>due=addD(t,1));
 take(/\s(?:(?:on|next|this) (sun|mon|tue|wed|thu|fri|sat)[a-z]*|(sunday|monday|tuesday|wednesday|thursday|friday|saturday))(?=\s)/i,(a,b)=>{const i=WK.indexOf((a||b).toLowerCase().slice(0,3));let n=(i-new Date(t+'T00:00').getDay()+7)%7;if(n===0)n=7;due=addD(t,n)});
 return{title:s.replace(/\s+/g,' ').trim(),p,due}}

function row(t){const ov=isOver(t),subs=t.subs||[],sd=subs.filter(x=>x.d).length,meta=[t.due?`<span class="${ov?'ov':''}">${dueTxt(t.due)}</span>`:'',t.p?`<span style="color:${PC[t.p]}">⚑ ${PN[t.p]}</span>`:'',subs.length?`${sd}/${subs.length} steps`:'',t.note?'📝':''].filter(Boolean).join(' · ');
 return `<div class="tw"><div class="trow ${t.dn?'dn':''}" style="--c:${PC[t.p||0]}"><button class="tchk" data-act="tkdone" data-id="${t.id}" aria-label="${t.dn?'Mark not done':'Mark done'}">${t.dn?'✓':''}</button><button class="t" data-act="tkedit" data-id="${t.id}"><b>${esc(t.t)}</b>${meta?`<small>${meta}</small>`:''}</button></div>${!t.dn&&subs.length?`<div class="subs">${subs.map(s=>`<button class="sub ${s.d?'d':''}" data-act="tksub" data-id="${t.id}" data-s="${s.id}"><i>${s.d?'✓':''}</i>${esc(s.t)}</button>`).join('')}</div>`:''}</div>`}
const qa=()=>`<div class="tqa"><input id="tq" maxlength="120" placeholder="Add a task… try “call mom tomorrow !high”" enterkeyhint="done"><button class="btn" data-act="tkqa">Add</button></div>`;
const emptyT=m=>`<div class="empty"><div>🌤️</div><p>${m}</p></div>`;
const grp=(h,n)=>`<div class="day"><span>${h}</span><span>${n}</span></div>`;

function viewToday(){const t=today(),op=open(),ov=op.filter(isOver).sort(pcmp),td=op.filter(x=>x.due===t).sort(pcmp),dd=T.tasks.filter(x=>x.dn&&x.da===t).length,left=ov.length+td.length,tot=left+dd,first=[...ov,...td].sort(pcmp)[0];
 return `${qa()}<section class="card hero hh"><div class="rg lg" style="--c:#6f9bb5;--p:${tot?Math.round(dd/tot*100):100}%"><span>${dd}/${tot}</span></div><div><b>${!tot?'Nothing due today':!left?'All clear. Lovely.':left+' to go'}</b><small>${first?'Start with: '+esc(first.t):'Add something above, or enjoy the calm.'}</small></div></section>
${ov.length?`<div class="alert bad">⚠️ ${ov.length} overdue task${ov.length>1?'s':''}. Tackle ${ov.length>1?'them':'it'} first, or move the date.</div>${ov.map(row).join('')}`:''}
${td.length?grp('Due today',td.length)+td.map(row).join(''):''}${!ov.length&&!td.length?emptyT(dd?'Everything for today is done.':'Nothing due today.'):''}`}
function viewUp(){const t=today(),op=open().filter(x=>!x.due||x.due>t).sort(cmp);if(!op.length)return qa()+emptyT('Nothing coming up. Add a task with a date.');
 let h='',l='@';op.forEach(x=>{const k=x.due||'';if(k!==l){l=k;const n=op.filter(y=>(y.due||'')===k).length;h+=grp(k?dueTxt(k):'No date',n)}h+=row(x)});return qa()+h}
function viewAll(){return `<h1>All tasks</h1><div class="filters"><input id="tsearch" type="search" placeholder="Search tasks" value="${esc(F.q)}"><div class="row"><select id="tpri"><option value="">Any priority</option>${[1,2,3,0].map(p=>`<option value="${p}" ${F.p===String(p)?'selected':''}>${PN[p]}</option>`).join('')}</select><select id="tsort"><option value="due">By due date</option><option value="pri" ${F.s==='pri'?'selected':''}>By priority</option><option value="new" ${F.s==='new'?'selected':''}>Newest first</option></select></div></div><div id="tlist"></div>`}
function list(){const q=F.q.toLowerCase();let r=open().filter(x=>(!q||(x.t+' '+(x.note||'')+' '+(x.subs||[]).map(s=>s.t).join(' ')).toLowerCase().includes(q))&&(F.p===''||(x.p||0)===+F.p));
 r.sort(F.s==='pri'?pcmp:F.s==='new'?(a,b)=>b.c-a.c:cmp);$('#tlist').innerHTML=r.length?`<p class="muted s" style="margin:12px 0 8px">${r.length} open task${r.length>1?'s':''}</p>`+r.map(row).join(''):emptyT(T.tasks.length?'No tasks match these filters.':'No tasks yet. Tap + to add one.')}
function viewDone(){const d=T.tasks.filter(x=>x.dn).sort((a,b)=>(b.da||'').localeCompare(a.da||'')||b.u-a.u);if(!d.length)return '<h1>Done</h1>'+emptyT('Finished tasks will show up here.');
 let h='',l='@';d.forEach(x=>{if((x.da||'')!==l){l=x.da||'';h+=grp(l?(l===today()?'Today':dueTxt(l)):'Earlier',d.filter(y=>(y.da||'')===l).length)}h+=row(x)});
 return `<div class="sech"><h1>Done</h1><button class="btn sm ghost danger" data-act="tkclr">Clear all</button></div>${h}`}

function form(id){const x=T.tasks.find(k=>k.id===id)||{t:'',p:0,due:(route!=='todo'||tab==='today')?today():'',note:'',subs:[]};
 sheet(`<h3>${id?'Edit task':'New task'}</h3><label>Task<input id="tt" maxlength="120" placeholder="What needs doing?" value="${esc(x.t)}"></label>
<label>Priority</label><div class="chips" id="tpr" style="margin-top:6px">${[0,1,2,3].map(p=>`<button type="button" data-p="${p}" class="${(x.p||0)===p?'on':''}">${p?'⚑ ':''}${PN[p]}</button>`).join('')}</div>
<label>Due date<input id="tdu" type="date" value="${x.due||''}"></label><div class="chips" id="tdq" style="margin-top:6px"><button type="button" data-q="0">Today</button><button type="button" data-q="1">Tomorrow</button><button type="button" data-q="7">Next week</button><button type="button" data-q="">No date</button></div>
<label>Notes (optional)<input id="tn" maxlength="300" value="${esc(x.note||'')}"></label>
<label>Subtasks, one per line<textarea id="ts" rows="3" placeholder="Break it into small steps">${esc((x.subs||[]).map(s=>s.t).join('\n'))}</textarea></label>
<div class="row"><button class="btn" data-act="tksave" data-id="${id||''}">Save task</button>${id?`<button class="btn ghost danger" data-act="tkdel" data-id="${id}">Delete</button>`:''}</div>`)}

function render(keep){if(route!=='todo'){show(keep);return}applyTheme();const n=$('#nav'),o=ovN();n.style.display='';
 n.innerHTML=TABS.map(([k,l,i])=>`<button data-tt="${k}" class="${tab===k?'on':''}"><span>${i}</span>${l}${k==='today'&&o?`<em class="bdg">${o}</em>`:''}</button>`).join('');
 const v=$('#view');v.className='view';v.innerHTML=topbar('✅ To-dos')+({today:viewToday,up:viewUp,all:viewAll,done:viewDone})[tab]();if(tab==='all')list();
 const f=$('#fab');f.style.display=tab==='done'?'none':'';f.dataset.act='tkadd';if(!keep)scrollTo(0,0)}

const dueNow=()=>open().filter(x=>x.due&&x.due<=today()).length;
Object.assign(ACT,{
 tkadd:()=>form(),tkedit:b=>form(b.dataset.id),
 tkqa:()=>{const r=parse($('#tq').value);if(!r.title)return toast('Type a task first');const due=r.due||(tab==='today'?today():'');
  T.tasks.push({id:uid(),c:Date.now(),t:r.title,p:r.p,due,note:'',subs:[],dn:false,u:Date.now()});save();render(true);$('#tq')?.focus();toast('Added'+(due?' · '+dueTxt(due):'')+(r.p?' · '+PN[r.p]:''))},
 tkdone:b=>{const x=T.tasks.find(k=>k.id===b.dataset.id),had=dueNow();x.dn=!x.dn;x.da=x.dn?today():'';x.u=Date.now();if(x.dn)(x.subs||[]).forEach(s=>s.d=true);save();render(true);
  if(x.dn&&had>0&&dueNow()===0){confetti();toast('Cleared for today. Well done.')}},
 tksub:b=>{const s=T.tasks.find(k=>k.id===b.dataset.id).subs.find(z=>z.id===b.dataset.s);s.d=!s.d;T.tasks.find(k=>k.id===b.dataset.id).u=Date.now();save();render(true)},
 tksave:b=>{const id=b.dataset.id,title=$('#tt').value.trim();if(!title)return toast('Give your task a name');
  const old=(id&&T.tasks.find(k=>k.id===id)?.subs)||[],subs=$('#ts').value.split('\n').map(s=>s.trim()).filter(Boolean).map(l=>{const o=old.find(s=>s.t.toLowerCase()===l.toLowerCase());return o?{...o,t:l}:{id:uid(),t:l,d:false}}),
  o={t:title,p:+($('#tpr .on')?.dataset.p||0),due:$('#tdu').value,note:$('#tn').value.trim(),subs,u:Date.now()};
  if(id)Object.assign(T.tasks.find(k=>k.id===id),o);else T.tasks.push({id:uid(),c:Date.now(),dn:false,...o});save();close();render(true);toast(id?'Task updated':'Task added')},
 tkdel:async b=>{if(!await sure('Delete this task? This cannot be undone.'))return;const id=b.dataset.id;T.tasks=T.tasks.filter(k=>k.id!==id);T.del[id]=Date.now();save();close();render(true)},
 tkclr:async()=>{const d=T.tasks.filter(x=>x.dn);if(!await sure(`Delete ${d.length} completed task${d.length>1?'s':''}? This cannot be undone.`))return;d.forEach(x=>T.del[x.id]=Date.now());T.tasks=T.tasks.filter(x=>!x.dn);save();render(true)}});
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-tt],#tpr [data-p],#tdq [data-q]');if(!t)return;
 if(t.dataset.tt){tab=t.dataset.tt;render()}else if(t.parentElement.id==='tpr')t.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t));else $('#tdu').value=t.dataset.q===''?'':addD(today(),+t.dataset.q)});
document.addEventListener('input',e=>{const m={tsearch:'q',tpri:'p',tsort:'s'}[e.target.id];if(m){F[m]=e.target.value;list()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='tq'){e.preventDefault();ACT.tkqa()}});
reg({id:'todo',week(){const s=addD(today(),-6),n=T.tasks.filter(x=>x.dn&&x.da>=s).length,o=ovN();return T.tasks.length?{icon:'✅',text:`${n} task${n===1?'':'s'} finished`+(o?`, ${o} overdue`:'')}:null},name:'To-Do Manager',ql:'Add a task',icon:'✅',color:'#6f9bb5',tag:'Tasks, priorities and due dates',live:true,lists:['tasks'],sc:{},
 get:()=>T,set:v=>{T=v},persist,blank,render,quick:()=>form(),
 stat(){const t=today(),ov=ovN(),due=dueNow(),dd=T.tasks.filter(x=>x.dn&&x.da===t).length;if(!T.tasks.length)return{line:'Add your first task',sub:'Tap to begin',pct:null,done:false};
  const tot=due+dd;return{line:due?`${due} to do today`:'Nothing due today',sub:ov?`⚠️ ${ov} overdue`:open().length?`${open().length} open in total`:'All caught up',pct:tot?Math.round(dd/tot*100):null,done:!due}}});
})();
