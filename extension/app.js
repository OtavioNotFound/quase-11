import {setupThemes} from './themes.js';
import {KEY,APPS,fresh,today,uid,safeURL,validate,visibleTasks} from './model.js';
import {icon,logo,drawIcons} from './ui.js';
import {setupAppCompanions} from './apps-client.js';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ext=!!globalThis.chrome?.storage?.local;
let state=fresh(),filter={query:'',status:'open',project:'all'},edit=null,toastTimer,confirmAction=null,weekOffset=0,pickedDay=null,activityExpanded=false;
const read=async()=>ext?(await chrome.storage.local.get(KEY))[KEY]:JSON.parse(localStorage.getItem(KEY)||'null');
const write=async s=>{if(ext) await chrome.storage.local.set({[KEY]:s}); else localStorage.setItem(KEY,JSON.stringify(s));};
function toast(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,4200);}
function record(s,text){s.activity.unshift({text,at:Date.now()});s.activity=s.activity.slice(0,30);}
async function change(fn,message){try{await navigator.locks.request(KEY,async()=>{const latest=await read(); const next=latest?structuredClone(latest):fresh();fn(next);await write(next);state=next;});render();if(message)toast(message);return true;}catch(e){toast(`Não foi possível salvar: ${e.message}`);return false;}}
const niceDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short'}):'Sem prazo';
function openDialog(id){const d=$(id);if(!d.open)d.showModal();}
function confirm(title,text,fn){$('#confirm-title').textContent=title;$('#confirm-text').textContent=text;confirmAction=fn;openDialog('#confirm');}
function projectName(id){return state.projects.find(p=>p.id===id)?.name||'Pessoal';}
function setView(view){document.body.dataset.view=view;$$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);b.setAttribute('aria-current',b.dataset.view===view?'page':'false');});$('#view-title').textContent=({overview:'Início',tasks:'Tarefas',projects:'Projetos'})[view];}
function appLink(a){return `href="#app-${encodeURIComponent(a.id)}" data-launch-app="${esc(a.id)}"`;}
function appHTML(a){return `<a class="app-link" ${appLink(a)} title="Abrir ${esc(a.name)}">${logo(a)}<span class="app-name">${esc(a.name)}</span></a>`;}
function render(){
  $('#apps-grid').innerHTML=state.apps.length?state.apps.map(appHTML).join(''):'<button class="secondary" id="empty-apps">＋ Escolher ferramentas</button>';
  $('#apps-count').textContent=state.apps.length;
  $('#rail-apps').innerHTML=state.apps.map(a=>`<a class="rail-app" ${appLink(a)} aria-label="Abrir ${esc(a.name)}" title="${esc(a.name)}">${logo(a)}</a>`).join('');
  const done=state.tasks.filter(t=>t.done).length;
  $('#metric-open').textContent=state.tasks.length-done;$('#metric-done').textContent=done;$('#metric-projects').textContent=state.projects.length;
  $('#metric-progress').textContent=state.tasks.length?`${Math.round(done/state.tasks.length*100)}% das tarefas concluídas`:'Seu progresso começa aqui';
  const name=state.name==='Seu espaço'?'seu espaço':state.name;
  $('#greeting').innerHTML=`${esc(name)}<span>.</span>`;
  const initials=state.name==='Seu espaço'?'Q11':state.name.split(/\s+/).filter(p=>/\p{L}|\p{N}/u.test(p)).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  $('#profile-button').textContent=initials;$('#performance-avatar').textContent=initials;$('#performance-name').textContent=state.name;
  const selected=filter.project;
  $('#project-filter').innerHTML='<option value="all">Todos os projetos</option><option value="">Pessoal</option>'+state.projects.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  if(selected==='all'||selected===''||state.projects.some(p=>p.id===selected))$('#project-filter').value=selected;else filter.project='all';
  renderTasks();renderProjects();renderAgenda();renderTimer();renderSummary();renderActivity();document.dispatchEvent(new Event('qd-workspace-rendered'));
}
function renderTasks(){
  const tasks=visibleTasks(state,filter);$('#task-count').textContent=tasks.length;
  $('#task-section').classList.toggle('is-empty',!tasks.length);
  $('#task-list').innerHTML=tasks.length?tasks.map(t=>`<article class="task-row ${t.done?'done':''}"><input class="task-check" type="checkbox" data-toggle="${esc(t.id)}" ${t.done?'checked':''} aria-label="${esc((t.done?'Reabrir: ':'Concluir: ')+t.title)}"><div class="task-copy"><button class="task-title" data-edit="${esc(t.id)}" title="Editar tarefa">${esc(t.title)}</button><div class="task-meta"><span>${esc(projectName(t.project))}</span><span>·</span><span class="${!t.done&&t.date&&t.date<today()?'late':''}">${esc(niceDate(t.date))}${!t.done&&t.date&&t.date<today()?' · atrasada':''}</span></div></div><span class="priority ${t.priority}">${t.priority}</span><button class="delete-task" data-delete="${esc(t.id)}" aria-label="Excluir: ${esc(t.title)}" title="Excluir tarefa">×</button></article>`).join(''):`<div class="empty-state"><div class="empty-symbol">${icon('task')}</div><strong>${state.tasks.length?'Nenhuma tarefa neste filtro':'O próximo passo é seu'}</strong><p>${state.tasks.length?'Experimente outro status, projeto ou busca.':'Crie uma tarefa, escolha um prazo e tire a ideia do papel.'}</p><button class="secondary" id="empty-task">Nova tarefa</button></div>`;
  const pending=state.tasks.length-doneCount();$('#list-caption').textContent=`${tasks.length} ${tasks.length===1?'tarefa exibida':'tarefas exibidas'} · ${pending} ${pending===1?'pendente':'pendentes'} no espaço`;
}
const doneCount=()=>state.tasks.filter(t=>t.done).length;
function renderProjects(){
  $('#project-count').textContent=state.projects.length;
  $('#projects-section').classList.toggle('is-empty',!state.projects.length);
  $('#projects-grid').innerHTML=state.projects.length?state.projects.map(p=>{const tasks=state.tasks.filter(t=>t.project===p.id),done=tasks.filter(t=>t.done).length,percent=tasks.length?Math.round(done/tasks.length*100):0;return `<article class="project-card"><div class="project-top"><button data-edit-project="${esc(p.id)}" class="text-button" aria-label="Editar projeto ${esc(p.name)}">Editar ↗</button></div><h3>${esc(p.name)}</h3><p>${esc(p.description||'Seu próximo passo começa aqui.')}</p><div class="progress" role="progressbar" aria-label="Conclusão de ${esc(p.name)}" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div><div class="project-actions"><small>${done}/${tasks.length} tarefas · ${percent}%</small><button data-project-tasks="${esc(p.id)}">Ver tarefas ↗</button></div></article>`;}).join(''):`<div class="empty-state"><div class="empty-symbol">${icon('folder')}</div><strong>Espaço para suas ideias</strong><p>Reúna tarefas e entregas em um projeto.</p></div>`;
}
function renderAgenda(){
  const start=new Date();start.setHours(12,0,0,0);start.setDate(start.getDate()-start.getDay()+weekOffset*7);
  const local=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  $('#calendar-month').textContent=start.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  $('#week-days').innerHTML=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const key=local(d);return `<button class="day-button ${key===today()?'today':''} ${key===(pickedDay||today())?'selected':''}" data-day="${key}" aria-label="${esc(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}" aria-pressed="${pickedDay===key}"><span>${d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</span><strong>${d.getDate()}</strong></button>`;}).join('');
  const end=new Date(start);end.setDate(end.getDate()+6);const from=local(start),to=local(end);
  $('#agenda-day-title').textContent=pickedDay?new Date(pickedDay+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}):weekOffset?'Prazos desta semana':'Próximos prazos';
  const upcoming=state.tasks.filter(t=>!t.done&&t.date&&(pickedDay?t.date===pickedDay:!weekOffset||(t.date>=from&&t.date<=to))).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
  $('#agenda').innerHTML=upcoming.length?upcoming.map(t=>{const date=new Date(t.date+'T12:00:00');return `<div class="agenda-item"><div class="agenda-date"><strong>${date.getDate()}</strong><span>${date.toLocaleDateString('pt-BR',{month:'short'}).toUpperCase()}</span></div><div><p>${esc(t.title)}</p><small class="${t.date<today()?'late':''}">${t.date<today()?'Prazo vencido':esc(projectName(t.project))}</small></div></div>`;}).join(''):`<div class="agenda-empty">${pickedDay?'Nenhuma tarefa com prazo neste dia.':'Nenhum prazo por enquanto.'}<br>Adicione uma data para organizar sua rotina.</div>`;
}
function renderSummary(){
  const total=state.tasks.length,done=doneCount(),open=total-done,percent=total?Math.round(done/total*100):0;
  $('#summary-section').classList.toggle('has-tasks',total>0);
  const next=visibleTasks(state,{status:'open'})[0];
  $('#summary-body').innerHTML=total?`<div class="summary-insight"><div class="summary-ring" style="--completion:${percent}%"><span>${percent}%</span></div><div><strong>${open?`${open} ${open===1?'tarefa em andamento':'tarefas em andamento'}`:'Tudo em dia. Bom trabalho!'}</strong><p>${done} de ${total} tarefas concluídas no seu espaço.</p></div></div>${next?`<button class="summary-next" data-edit="${esc(next.id)}">${icon('task')}<span>${esc(next.title)}</span><small>${esc(niceDate(next.date))}</small>${icon('chevron')}</button>`:'<p class="muted-text">Crie uma nova tarefa quando estiver pronto.</p>'}`:`<div class="summary-empty"><div class="empty-symbol">${icon('checkring')}</div><strong>Um bom começo.</strong><p>Adicione sua primeira tarefa e acompanhe cada passo por aqui.</p><button class="secondary" id="summary-new">Nova tarefa</button></div>`;
  $('#performance-percent').textContent=`${percent}%`;$('#performance-bar').style.width=`${percent}%`;$('#performance-caption').textContent=total?`${done} concluídas · ${open} pendentes`:'Seu progresso aparece conforme você usa o espaço.';
}
function renderActivity(){
  $('#activity-section').classList.toggle('expanded',activityExpanded);
  const list=activityExpanded?state.activity:state.activity.slice(0,4);
  $('#activity-all').innerHTML=`${activityExpanded?'Recolher':'Ver tudo'} ${icon('arrow')}`;
  $('#activity-list').className=list.length?'activity-list':'';
  $('#activity-list').innerHTML=list.length?list.map(a=>`<div class="activity-row"><span class="activity-dot">${icon('check')}</span><div><p>${esc(a.text)}</p><time datetime="${new Date(a.at).toISOString()}">${new Date(a.at).toLocaleString('pt-BR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</time></div></div>`).join(''):`<div class="empty-state activity-empty"><div class="empty-symbol">${icon('clock')}</div><strong>Seu ritmo, registrado</strong><p>Criações e conclusões aparecem aqui enquanto você avança.</p></div>`;
}
function renderTimer(){const f=state.focus,seconds=f.running?Math.max(0,Math.ceil((f.end-Date.now())/1000)):f.remaining;$('#timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;$('#focus-toggle').textContent=f.running&&seconds>0?'Pausar':seconds===0?'Novo ciclo':'Iniciar foco';$('#focus-caption').textContent=seconds===0?'Ciclo concluído. Hora de uma pausa.':'O tempo continua ao trocar de aba.';}
function taskEditor(id){const t=state.tasks.find(t=>t.id===id);edit={type:'task',id:t?.id};$('#editor-title').textContent=t?'Editar tarefa':'Nova tarefa';$('#editor-save').textContent=t?'Salvar alterações':'Criar tarefa';$('#editor-error').textContent='';$('#editor-fields').innerHTML=`<label class="field">O que precisa ser feito?<input name="title" required maxlength="200" placeholder="Ex.: preparar apresentação do PI" value="${esc(t?.title)}"></label><label class="field">Projeto<select name="project"><option value="">Pessoal</option>${state.projects.map(p=>`<option value="${esc(p.id)}" ${p.id===(t?.project||($('#project-filter').value==='all'?'':$('#project-filter').value))?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><div class="field-row"><label class="field">Prioridade<select name="priority">${['Baixa','Média','Alta'].map(v=>`<option ${(t?.priority||'Média')===v?'selected':''}>${v}</option>`).join('')}</select></label><label class="field">Prazo<input name="date" type="date" value="${esc(t?.date)}"></label></div>`;openDialog('#editor');}
function projectEditor(id){const p=state.projects.find(p=>p.id===id);edit={type:'project',id:p?.id};$('#editor-title').textContent=p?'Editar projeto':'Novo projeto';$('#editor-save').textContent=p?'Salvar alterações':'Criar projeto';$('#editor-error').textContent='';$('#editor-fields').innerHTML=`<label class="field">Nome do projeto<input name="name" required maxlength="100" placeholder="Ex.: Projeto Integrador" value="${esc(p?.name)}"></label><label class="field">Objetivo<input name="description" maxlength="400" placeholder="O que vocês querem entregar?" value="${esc(p?.description)}"></label>${p?'<button class="text-button late" type="button" id="remove-project">Excluir projeto…</button>':''}`;openDialog('#editor');}
function customApp(){edit={type:'app'};$('#editor-title').textContent='Adicionar site';$('#editor-save').textContent='Adicionar app';$('#editor-error').textContent='';$('#editor-fields').innerHTML='<label class="field">Nome<input name="name" required maxlength="60" placeholder="Ex.: Portal da faculdade"></label><label class="field">Endereço<input name="url" type="url" required placeholder="https://"></label>';$('#library').close();openDialog('#editor');}
function profileEditor(){edit={type:'profile'};$('#editor-title').textContent='Seu espaço';$('#editor-save').textContent='Salvar nome';$('#editor-error').textContent='';$('#editor-fields').innerHTML=`<label class="field">Como seu espaço se chama?<input name="name" required maxlength="60" value="${esc(state.name)}"></label>`;openDialog('#editor');}
async function saveEditor(e){e.preventDefault();const data=Object.fromEntries(new FormData(e.target));Object.keys(data).forEach(k=>data[k]=data[k].trim());if((data.title!==undefined&&!data.title)||(data.name!==undefined&&!data.name)){$('#editor-error').textContent='Preencha o nome sem usar apenas espaços.';return;}let url;try{if(edit.type==='app')url=safeURL(data.url);}catch(e){$('#editor-error').textContent=e.message;return;}
  $('#editor-save').disabled=true;
  const ok=await change(s=>{
    if(edit.type==='task'){const t=s.tasks.find(t=>t.id===edit.id);if(edit.id&&!t)throw Error('Esta tarefa foi excluída em outra aba.');if(data.project&&!s.projects.some(p=>p.id===data.project))throw Error('O projeto foi excluído em outra aba.');if(t)Object.assign(t,data);else s.tasks.push({...data,id:uid(),done:false,created:Date.now()});record(s,`Tarefa ${t?'atualizada':'criada'}: ${data.title}`);}
    if(edit.type==='project'){const p=s.projects.find(p=>p.id===edit.id);if(edit.id&&!p)throw Error('Este projeto foi excluído em outra aba.');if(p)Object.assign(p,data);else s.projects.push({...data,id:uid()});record(s,`Projeto ${p?'atualizado':'criado'}: ${data.name}`);}
    if(edit.type==='app')s.apps.push({id:uid(),name:data.name,url,mark:data.name.slice(0,2).toUpperCase(),color:'#bca6ff'});
    if(edit.type==='profile')s.name=data.name;
  },'Salvo no seu espaço.');$('#editor-save').disabled=false;if(ok)$('#editor').close();
}
function showLibrary(){renderLibrary();openDialog('#library');}
function renderLibrary(){const all=[...APPS,...state.apps.filter(a=>!APPS.some(p=>p.id===a.id))];$('#library-list').innerHTML=all.map(a=>`<div class="library-row">${logo(a)}<span>${esc(a.name)}<small>${esc(new URL(a.url).hostname)}</small></span><button data-app="${esc(a.id)}" aria-label="${state.apps.some(p=>p.id===a.id)?'Remover':'Adicionar'} ${esc(a.name)}">${state.apps.some(p=>p.id===a.id)?'Remover':'Adicionar'}</button></div>`).join('');}
function exportBackup(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`quase-11-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup preparado para download.');}
function commands(){const q=$('#command-input').value.toLocaleLowerCase('pt-BR');const actions=[['Nova tarefa','Ação','task'],['Novo projeto','Ação','project'],['Biblioteca de apps','Ação','apps'],['Exportar backup','Ação','export'],['Sobre este conceito','Informações','info']];$('#command-results').innerHTML=actions.filter(a=>a[0].toLocaleLowerCase('pt-BR').includes(q)).map(a=>`<button class="command-row" data-command="${a[2]}">${a[0]}<span>${a[1]} ↗</span></button>`).join('')+state.apps.filter(a=>a.name.toLocaleLowerCase('pt-BR').includes(q)).map(a=>`<a class="command-row" ${appLink(a)}>${logo(a)}<span class="command-label">${esc(a.name)}</span><span>Abrir app ↗</span></a>`).join('')+(q?state.tasks.filter(t=>t.title.toLocaleLowerCase('pt-BR').includes(q)).slice(0,12).map(t=>`<button class="command-row" data-command-task="${esc(t.id)}">${esc(t.title)}<span>Editar tarefa ↗</span></button>`).join(''):'');if(!$('#command-results').children.length)$('#command-results').innerHTML='<p class="muted-text">Nenhum resultado. Experimente outro app ou tarefa.</p>';}
function openCommands(){commands();openDialog('#command');$('#command-input').focus();}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close')){b.closest('dialog').close();return;}
  if(b.dataset.view){setView(b.dataset.view);return;}
  if(b.dataset.status){filter.status=b.dataset.status;$$('[data-status]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});renderTasks();}
  if(b.dataset.edit)taskEditor(b.dataset.edit);
  if(b.dataset.commandTask){$('#command').close();taskEditor(b.dataset.commandTask);}
  if(b.dataset.day){pickedDay=pickedDay===b.dataset.day?null:b.dataset.day;renderAgenda();}
  if(b.id==='summary-new')taskEditor();
  if(b.dataset.delete){const t=state.tasks.find(t=>t.id===b.dataset.delete);if(t)confirm('Excluir tarefa?',`“${t.title}” será removida deste espaço.`,()=>change(s=>s.tasks=s.tasks.filter(x=>x.id!==t.id),'Tarefa excluída.'));}
  if(b.dataset.editProject)projectEditor(b.dataset.editProject);
  if(b.dataset.projectTasks){filter.project=b.dataset.projectTasks;filter.status='all';$$('[data-status]').forEach(x=>{x.classList.toggle('selected',x.dataset.status==='all');x.setAttribute('aria-pressed',String(x.dataset.status==='all'));});setView('tasks');render();}
  if(b.dataset.app){const a=state.apps.find(a=>a.id===b.dataset.app)||APPS.find(a=>a.id===b.dataset.app);await change(s=>{const exists=s.apps.some(x=>x.id===a.id);s.apps=exists?s.apps.filter(x=>x.id!==a.id):[...s.apps,a];},'Biblioteca atualizada.');renderLibrary();}
  if(b.dataset.command){$('#command').close();({task:()=>taskEditor(),project:()=>projectEditor(),apps:showLibrary,export:exportBackup,info:()=>openDialog('#info')})[b.dataset.command]();}
  if(b.id==='remove-project'){const id=edit.id;$('#editor').close();confirm('Excluir projeto?','As tarefas serão mantidas e passarão para Pessoal.',()=>change(s=>{s.projects=s.projects.filter(p=>p.id!==id);s.tasks.forEach(t=>{if(t.project===id)t.project='';});},'Projeto excluído. As tarefas foram mantidas.'));}
});
$('#task-list').addEventListener('change',async e=>{const id=e.target.dataset.toggle;if(id){const checked=e.target.checked;await change(s=>{const t=s.tasks.find(t=>t.id===id);if(t){t.done=checked;record(s,`Tarefa ${checked?'concluída':'reaberta'}: ${t.title}`);}},checked?'Tarefa concluída. Bom trabalho!':'Tarefa reaberta.');}});
$('#new-task').onclick=()=>taskEditor();$('#new-project').onclick=()=>projectEditor();
$('#task-list').addEventListener('click',e=>{if(e.target.id==='empty-task')taskEditor();});$('#apps-grid').addEventListener('click',e=>{if(e.target.id==='empty-apps')showLibrary();});
$('#manage-apps').onclick=showLibrary;$('#apps-rail').onclick=showLibrary;$('#panel-apps').onclick=showLibrary;$('#custom-app').onclick=customApp;
$('#profile-button').onclick=profileEditor;$('#editor-form').onsubmit=saveEditor;
$('#hero-settings').onclick=profileEditor;$('#calendar-add').onclick=()=>taskEditor();
$('#summary-tasks').onclick=()=>setView('tasks');$('#all-projects').onclick=()=>setView('projects');
$('#performance-details').onclick=()=>{setView('tasks');filter.status='done';$$('[data-status]').forEach(b=>{b.classList.toggle('selected',b.dataset.status==='done');b.setAttribute('aria-pressed',String(b.dataset.status==='done'));});renderTasks();};
$('#week-back').onclick=()=>{weekOffset--;pickedDay=null;renderAgenda();};$('#week-next').onclick=()=>{weekOffset++;pickedDay=null;renderAgenda();};
$('#activity-all').onclick=()=>{activityExpanded=!activityExpanded;renderActivity();};
$('#hero-search').onsubmit=e=>{e.preventDefault();$('#command-input').value=$('#hero-query').value;openCommands();};
for(const id of ['info-button','limits-button','settings-button'])$('#'+id).onclick=()=>openDialog('#info');
$('#command-button').onclick=openCommands;$('#command-input').oninput=commands;
$('#project-filter').onchange=e=>{filter.project=e.target.value;renderTasks();};$('#task-search').oninput=e=>{filter.query=e.target.value;renderTasks();};
$('#focus-toggle').onclick=()=>change(s=>{const f=s.focus,remaining=f.running?Math.max(0,Math.ceil((f.end-Date.now())/1000)):f.remaining;if(f.running&&remaining>0)s.focus={end:0,remaining,running:false};else{const duration=remaining||1500;s.focus={end:Date.now()+duration*1000,remaining:duration,running:true};}},'Timer atualizado.');
$('#focus-reset').onclick=()=>change(s=>s.focus={end:0,remaining:1500,running:false},'Timer reiniciado.');
$('#backup-button').onclick=exportBackup;$('#export-button').onclick=exportBackup;
$('#import-file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>3e6)throw Error('Use um arquivo JSON menor que 3 MB.');const imported=validate(JSON.parse(await file.text()));$('#info').close();confirm('Substituir seu espaço?',`Importar ${imported.tasks.length} tarefas e ${imported.projects.length} projetos? Os dados atuais serão substituídos. Exporte um backup antes se quiser preservá-los.`,()=>change(s=>Object.assign(s,imported),'Backup importado.'));}catch(e){toast(e.message);}};
$('#confirm-no').onclick=()=>{$('#confirm').close();confirmAction=null;};$('#confirm-yes').onclick=async()=>{const fn=confirmAction;confirmAction=null;$('#confirm').close();if(fn)await fn();};
document.addEventListener('keydown',e=>{const typing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$$('dialog[open]').length)openCommands();}if(e.key.toLowerCase()==='n'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$$('dialog[open]').length){e.preventDefault();taskEditor();}});
if(ext)chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes[KEY]?.newValue){state=changes[KEY].newValue;render();if($('#library').open)renderLibrary();}});else window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){state=JSON.parse(e.newValue);render();}});
function clock(){const d=new Date();$('#salutation').textContent=d.getHours()<12?'Bom dia,':d.getHours()<18?'Boa tarde,':'Boa noite,';$('#clock').textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});$('#date-label').textContent=d.toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'long'});renderTimer();}
async function init(){drawIcons();document.body.classList.toggle('panel',new URLSearchParams(location.search).has('panel'));setView('overview');try{await navigator.locks.request(KEY,async()=>{const stored=await read();if(stored)state=stored;else{state=fresh();await write(state);}});}catch(e){toast('Armazenamento indisponível. Alterações podem não ser salvas.');console.error(e);}if(!ext){$('.local-status').innerHTML='<i></i> Prévia web · dados locais';}render();clock();setInterval(clock,1000);}
setupThemes({toast,getWorkspace:()=>state,setTheme:id=>change(s=>{s.theme=id;})});
setupAppCompanions({toast,getWorkspace:()=>state,setMode:(id,mode)=>change(s=>{s.appModes??={};s.appModes[id]=mode;})});
init();
