'use strict';
(()=>{
const NK='wdmm.notes',COL=['','#7d9b7f','#d6a03c','#6f9bb5','#b97f9c','#8d7bc0','#c98b5a'],TABS=[['wall','Notes','🗒️'],['arch','Archive','🗄️']],
TPL=[['✅ Checklist','- [ ] \n- [ ] \n- [ ] '],['📝 Meeting','# Meeting\nDate: \nWho: \n\n## Notes\n- \n\n## Next steps\n- [ ] '],['💡 Ideas','# Ideas\n- \n- \n- '],['🧳 Packing','# Packing list\n- [ ] Phone and charger\n- [ ] Clothes\n- [ ] Documents\n- [ ] Toiletries'],['📅 Plan','# Plan for today\n- [ ] Top priority\n- [ ] \n- [ ] \n\n#plan']];
const blank=()=>({notes:[],del:{}});
let N=load(),tab='wall',F={q:'',t:''},ED=null;
function load(){try{const d=JSON.parse(localStorage.getItem(NK));if(d&&Array.isArray(d.notes))return{...blank(),...d}}catch(e){}return blank()}
function persist(){try{localStorage.setItem(NK,JSON.stringify(N))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
const save=()=>{persist();queueSync()};
const lines=b=>(b||'').split('\n'),isChk=l=>/^\s*[-*] \[[ xX]\]( |$)/.test(l),isBul=l=>/^\s*[-*] /.test(l),get=b=>N.notes.find(x=>x.id===b.dataset.id);
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(t).toLocaleDateString('en-US',{day:'numeric',month:'short'})};
const inline=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)#([\p{L}\p{N}_-]{2,24})/gu,'$1<span class="ntag">#$2</span>');
const tagsOf=n=>[...new Set([...((n.title||'')+' '+(n.body||'')).matchAll(/(?:^|\s)#([\p{L}\p{N}_-]{2,24})/gu)].map(m=>m[1].toLowerCase()))];
const allTags=()=>{const c={};N.notes.filter(n=>!n.arch).forEach(n=>tagsOf(n).forEach(t=>c[t]=(c[t]||0)+1));return Object.keys(c).sort((a,b)=>c[b]-c[a])};
/* title: the note's own, else its first plain line */
function split(n){if(n.title)return{t:n.title,skip:-1};const ls=lines(n.body),i=ls.findIndex(x=>x.trim());return i>=0&&!isChk(ls[i])&&!isBul(ls[i])?{t:ls[i].replace(/^#+ /,'').slice(0,70),skip:i}:{t:'',skip:-1}}
function rich(n,max,skip){let out='',k=0;lines(n.body).forEach((l,i)=>{if(i===skip||(max&&k>=max))return;if(!l.trim()){if(!max)out+='<div class="nsp"></div>';return}k++;
 const m=l.match(/^\s*[-*] \[([ xX])\] ?(.*)$/);
 if(m)out+=`<button class="nck ${m[1]!==' '?'d':''}" data-act="nchk" data-id="${n.id}" data-i="${i}"><i>${m[1]!==' '?'✓':''}</i><span>${inline(m[2])}</span></button>`;
 else if(/^#{1,3} /.test(l))out+=`<div class="nh">${inline(l.replace(/^#+ /,''))}</div>`;
 else if(isBul(l))out+=`<div class="nbl">• ${inline(l.replace(/^\s*[-*] /,''))}</div>`;
 else out+=`<div>${inline(l)}</div>`});return out}
function card(n){const s=split(n),ck=lines(n.body).filter(isChk),dn=ck.filter(l=>/\[[xX]\]/.test(l)).length;
 return `<div class="nc" data-act="nopen" data-id="${n.id}" style="${n.col?'--c:'+n.col:''}">${n.pin?'<em class="pin">📌</em>':''}${s.t?`<b class="ntl">${inline(s.t)}</b>`:''}<div class="nb">${rich(n,8,s.skip)}</div>${ck.length?`<small class="muted">☑ ${dn}/${ck.length}</small>`:''}</div>`}

const viewWall=()=>{const tg=allTags();return `<div class="nj"><input id="nj" maxlength="200" placeholder="Jot something down…" enterkeyhint="done"><button class="btn" data-act="njot">Add</button></div><input id="nsearch" type="search" placeholder="Search notes" value="${esc(F.q)}">${tg.length?`<div class="chips" style="margin-top:0">${tg.slice(0,10).map(t=>`<button type="button" data-ntag="${esc(t)}" class="${F.t===t?'on':''}">#${esc(t)}</button>`).join('')}</div>`:''}<div id="nwall"></div>`};
const viewArch=()=>`<h1>Archive</h1><input id="nsearch" type="search" placeholder="Search archived notes" value="${esc(F.q)}"><div id="nwall"></div>`;
function list(){const a=tab==='arch',q=F.q.toLowerCase(),r=N.notes.filter(n=>!!n.arch===a&&(!q||((n.title||'')+' '+n.body).toLowerCase().includes(q))&&(!F.t||tagsOf(n).includes(F.t))).sort((x,y)=>(y.pin?1:0)-(x.pin?1:0)||(y.s||y.c)-(x.s||x.c));
 $('#nwall').innerHTML=r.length?`<div class="wall">${r.map(card).join('')}</div>`:`<div class="empty"><div>${a?'🗄️':'🗒️'}</div><p>${N.notes.length?(a?'Nothing archived.':'No notes match.'):'Nothing here yet. Jot a thought above, or tap + for a full note.'}</p></div>`}

function viewSheet(id){const n=N.notes.find(x=>x.id===id);if(!n)return close();const s=split(n),ck=lines(n.body).filter(l=>/^\s*[-*] \[ \]( |$)/.test(l)&&l.replace(/^\s*[-*] \[ \] ?/,'').trim()).length;
 sheet(`<div id="nview" data-id="${id}">${s.t?`<h3 style="font-size:21px">${inline(s.t)}</h3>`:''}<div class="nbody">${rich(n,0,s.skip)}</div><p class="muted s">Edited ${ago(n.s||n.c)}</p>
<div class="row"><button class="btn ghost" data-act="nedit" data-id="${id}">✏️ Edit</button><button class="btn ghost" data-act="npin" data-id="${id}">${n.pin?'Unpin':'📌 Pin'}</button><button class="btn ghost" data-act="ncopy" data-id="${id}">Copy</button></div>
<div class="row" style="margin-top:8px">${ck?`<button class="btn ghost" data-act="ntask" data-id="${id}">➕ ${ck} to To-Do</button>`:''}<button class="btn ghost" data-act="narch" data-id="${id}">${n.arch?'Restore':'Archive'}</button><button class="btn ghost danger" data-act="ndel" data-id="${id}">Delete</button></div></div>`)}
const cur=()=>({t:$('#nt').value.trim(),b:$('#nbd').value,c:$('#ncl .on')?.dataset.nc||''}),dirty=()=>ED&&JSON.stringify(cur())!==JSON.stringify(ED);
function editSheet(id){const n=N.notes.find(x=>x.id===id)||{title:'',body:'',col:''};ED={t:n.title||'',b:n.body||'',c:n.col||''};
 sheet(`<div id="ned"><input id="nt" maxlength="80" placeholder="Title (optional)" value="${esc(n.title||'')}" style="font:600 20px var(--serif)">
<div class="chips ntb" style="margin-top:10px"><button type="button" data-ins="- [ ] ">☑ Checklist</button><button type="button" data-ins="- ">• Bullet</button><button type="button" data-ins="# ">H Heading</button><button type="button" data-ins="**|**">B Bold</button><button type="button" data-ins="#">＃ Tag</button><button type="button" data-ins="${today()}">📅 Today</button></div>
<textarea id="nbd" rows="10" placeholder="Write anything. Start a line with - [ ] to make a tick box.">${esc(n.body||'')}</textarea>
${!id?`<div class="chips" id="ntp"><small class="muted" style="align-self:center">Start from:</small>${TPL.map((t,i)=>`<button type="button" data-tp="${i}">${t[0]}</button>`).join('')}</div>`:''}
<div class="chips" id="ncl" style="margin-top:12px">${COL.map(c=>`<button type="button" data-nc="${c}" class="${(n.col||'')===c?'on':''}" aria-label="Colour" style="background:${c||'var(--card)'};width:34px;height:34px;padding:0"></button>`).join('')}</div>
<div class="row"><button class="btn ghost" data-act="ncancel">Cancel</button><button class="btn" data-act="nsave" data-id="${id||''}">Save note</button></div></div>`);
 $('#sheet .pane').dataset.lock='1';$('#sheet .back').removeAttribute('data-act')}

function render(keep){if(route!=='notes'){show(keep);return}applyTheme();$('#nav').style.display='';$('#nav').innerHTML=TABS.map(([k,l,i])=>`<button data-nt="${k}" class="${tab===k?'on':''}"><span>${i}</span>${l}</button>`).join('');
 const v=$('#view');v.className='view';v.innerHTML=topbar('🗒️ Notes')+(tab==='wall'?viewWall():viewArch());list();const f=$('#fab');f.style.display=tab==='wall'?'':'none';f.dataset.act='nnew';if(!keep)scrollTo(0,0)}
const refresh=id=>$('#nview')?viewSheet(id):render(true);
Object.assign(ACT,{
 nnew:()=>editSheet(),nopen:b=>viewSheet(b.dataset.id),nedit:b=>editSheet(b.dataset.id),
 njot:()=>{const i=$('#nj'),t=i.value.trim();if(!t)return toast('Type something first');N.notes.push({id:uid(),c:Date.now(),s:Date.now(),u:Date.now(),title:'',body:t,col:'',pin:false,arch:false});save();render(true);$('#nj')?.focus();toast('Note added')},
 nsave:b=>{const id=b.dataset.id,c=cur();if(!c.b.trim()&&!c.t)return toast('Write something first');const o={title:c.t,body:c.b,col:c.c,s:Date.now(),u:Date.now()};
  if(id)Object.assign(N.notes.find(x=>x.id===id),o);else N.notes.push({id:uid(),c:Date.now(),pin:false,arch:false,...o});ED=null;save();close();render(true);toast('Note saved')},
 ncancel:async()=>{if(dirty()&&!await sure('Discard this note? Your changes will be lost.'))return;ED=null;close()},
 nchk:b=>{const n=get(b),ls=lines(n.body),i=+b.dataset.i;ls[i]=/\[ \]/.test(ls[i])?ls[i].replace('[ ]','[x]'):ls[i].replace(/\[[xX]\]/,'[ ]');n.body=ls.join('\n');n.u=Date.now();save();refresh(n.id)},
 npin:b=>{const n=get(b);n.pin=!n.pin;n.u=Date.now();save();viewSheet(n.id);render(true)},
 narch:b=>{const n=get(b);n.arch=!n.arch;n.pin=false;n.u=Date.now();save();close();render(true);toast(n.arch?'Archived':'Restored')},
 ndel:async b=>{if(!await sure('Delete this note? This cannot be undone.'))return;const id=b.dataset.id;N.notes=N.notes.filter(x=>x.id!==id);N.del[id]=Date.now();save();close();render(true);toast('Note deleted')},
 ncopy:b=>{const t=get(b).body,ok=()=>toast('Copied');if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(ok,()=>toast('Could not copy'));else{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Could not copy')}a.remove()}},
 ntask:b=>{const n=get(b),T=MODS.todo?.get();if(!T)return;const it=lines(n.body).filter(l=>/^\s*[-*] \[ \] ./.test(l)).map(l=>l.replace(/^\s*[-*] \[ \] /,'').trim()).filter(Boolean);if(!it.length)return toast('No open checklist items');
  it.forEach(t=>T.tasks.push({id:uid(),c:Date.now(),t,p:0,due:'',note:'From note: '+(split(n).t||'untitled'),subs:[],dn:false,u:Date.now()}));MODS.todo.persist();queueSync();toast(it.length+' task'+(it.length>1?'s':'')+' added to To-Do')}});
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-nt],[data-ntag],[data-ins],[data-tp],#ncl [data-nc]');if(!t)return;const d=t.dataset;
 if(d.nt){tab=d.nt;render()}else if(d.ntag!==undefined){F.t=F.t===d.ntag?'':d.ntag;render(true)}
 else if(d.nc!==undefined)t.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t));
 else if(d.tp!==undefined){const ta=$('#nbd');if(ta.value.trim()&&!ta.value.endsWith('\n'))ta.value+='\n';ta.value+=TPL[d.tp][1];$('#ntp')?.remove();ta.focus()}
 else if(d.ins!==undefined){const ta=$('#nbd'),s=ta.selectionStart,e=ta.selectionEnd,v=ta.value,k=d.ins;
  if(k.includes('|')){const[a,b]=k.split('|');ta.value=v.slice(0,s)+a+v.slice(s,e)+b+v.slice(e);ta.setSelectionRange(s+a.length,e+a.length)}
  else if(/^(- \[ \] |- |# )$/.test(k)){const ls=v.lastIndexOf('\n',s-1)+1;ta.value=v.slice(0,ls)+k+v.slice(ls);ta.setSelectionRange(s+k.length,s+k.length)}
  else{ta.value=v.slice(0,s)+k+v.slice(e);ta.setSelectionRange(s+k.length,s+k.length)}ta.focus()}});
document.addEventListener('input',e=>{if(e.target.id==='nsearch'){F.q=e.target.value;list()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;
 if(e.target.id==='nj'){e.preventDefault();ACT.njot();return}
 if(e.target.id!=='nbd'||e.shiftKey)return;const ta=e.target,s=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',s-1)+1,m=v.slice(ls,s).match(/^(\s*[-*] (?:\[[ xX]\] )?)(.*)$/);if(!m)return;e.preventDefault();
 if(!m[2].trim()){ta.value=v.slice(0,ls)+v.slice(s);ta.setSelectionRange(ls,ls)}else{const k='\n'+m[1].replace(/\[[xX]\]/,'[ ]');ta.value=v.slice(0,s)+k+v.slice(ta.selectionEnd);ta.setSelectionRange(s+k.length,s+k.length)}});
reg({id:'notes',name:'Notes',ql:'Jot a note',icon:'🗒️',color:'#b97f9c',tag:'Smart notes, checklists and ideas',live:true,lists:['notes'],sc:{},
 get:()=>N,set:v=>{N=v},persist,blank,render,quick:()=>editSheet(),
 week(){const s=Date.now()-6048e5,n=N.notes.filter(x=>x.c>=s).length;return N.notes.length?{icon:'🗒️',text:`${n} new note${n===1?'':'s'}, ${N.notes.filter(x=>!x.arch).length} in total`}:null},
 stat(){const a=N.notes.filter(x=>!x.arch),p=a.filter(x=>x.pin).length;return{line:a.length?`${a.length} note${a.length===1?'':'s'}`:'Capture your first note',sub:p?`📌 ${p} pinned`:a.length?'Tap to open your wall':'Ideas, lists, anything',pct:null,done:false}}});
})();
