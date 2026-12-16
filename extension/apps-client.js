import {APPS} from './model.js';
import {logo} from './ui.js';
import {APP_WINDOWS_KEY,APP_TRANSFER_KEY} from './app-windows.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function setupAppCompanions({toast,getWorkspace,setMode}){
  const $=s=>document.querySelector(s),launcher=$('#apps-launcher'),bar=$('#companion-bar'),select=$('#companion-select'),status=$('#companion-status'),hide=$('#companion-minimize'),show=$('#companion-restore'),dialog=$('#app-modes');
  const available=!!globalThis.chrome?.runtime?.id&&!!globalThis.chrome?.windows&&!!globalThis.chrome?.storage?.session;
  let busy=false,selected=null,live={apps:[]};
  const all=()=>[...APPS,...getWorkspace().apps.filter(a=>!APPS.some(p=>p.id===a.id))];
  const app=id=>getWorkspace().apps.find(a=>a.id===id)||APPS.find(a=>a.id===id);
  const mode=id=>getWorkspace().appModes?.[id]==='panel'?'panel':'window';
  function paint(s){live=s||{apps:[]};bar.hidden=!live.apps.length;launcher.classList.toggle('discord-is-open',live.apps.length>0);if(!live.apps.some(a=>a.appId===selected))selected=live.activeId||live.apps[0]?.appId;
    select.innerHTML=live.apps.map(a=>`<option value="${esc(a.appId)}">${esc(a.name)}${a.minimized?' · recolhido':''}</option>`).join('');if(selected)select.value=selected;
    const a=live.apps.find(a=>a.appId===selected);status.textContent=a?.minimized?'Janela recolhida · continua aberta':'Janela aberta';hide.disabled=!a||a.minimized;show.textContent=a?.minimized?'Reabrir':'Trazer à frente';
    document.querySelectorAll('[data-launch-app]').forEach(el=>{const w=live.apps.find(w=>w.appId===el.dataset.launchApp);if(w){el.dataset.windowState=w.minimized?'minimized':'open';el.title=`${w.name} · ${w.minimized?'janela recolhida':'janela aberta'}`;}else{delete el.dataset.windowState;el.title=`Abrir ${app(el.dataset.launchApp)?.name||'app'}`;}});
  }
  async function refresh(){if(!available)return;try{const r=await chrome.runtime.sendMessage({type:'QD_APPS_STATUS'});if(r?.ok)paint(r.state);}catch{}}
  async function request(type,id){
    if(!available){toast('O controle de janelas e painéis funciona com a extensão instalada. A prévia web não abre esses apps.');return;}
    if(busy)return;busy=true;show.disabled=true;hide.disabled=true;
    try{
      const source=await chrome.windows.getCurrent();
      // A abertura é iniciada pelo clique do usuário, antes de aguardar o worker.
      if(type==='QD_APP_PANEL')await chrome.sidePanel.open({windowId:source.id});
      const r=await chrome.runtime.sendMessage({type,appId:id,sourceWindowId:source.id,screen:{left:screen.availLeft??0,top:screen.availTop??0,width:screen.availWidth,height:screen.availHeight}});
      if(!r?.ok)throw Error(r?.error||'O processo da extensão não respondeu. Atualize a extensão.');
      if(r.state){selected=id;paint(r.state);}const name=app(id)?.name||'App';
      if(type==='QD_APP_OPEN')toast(r.state.created?`${name} aberto em sua própria janela.`:`A mesma janela de ${name} foi recuperada.`);
      if(type==='QD_APP_MINIMIZE')toast(`${name} recolhido. A janela continua aberta.`);
      if(type==='QD_APP_PANEL')toast(`${name} solicitado no painel. O site pode bloquear a incorporação.`);
    }catch(e){toast(e.message);}finally{busy=false;show.disabled=false;await refresh();}
  }
  function renderModes(){const query=$('#app-mode-search').value.trim().toLocaleLowerCase();const list=all().filter(a=>a.name.toLocaleLowerCase().includes(query));$('#app-mode-list').innerHTML=list.map(a=>`<article class="mode-row">${logo(a)}<div class="mode-name"><strong>${esc(a.name)}</strong><small>${esc(new URL(a.url).hostname)}</small></div><label><span class="sr-only">Modo de abertura de ${esc(a.name)}</span><select data-app-mode="${esc(a.id)}" aria-label="Modo de abertura de ${esc(a.name)}"><option value="window" ${mode(a.id)==='window'?'selected':''}>Janela reutilizável</option><option value="panel" ${mode(a.id)==='panel'?'selected':''}>Painel no Chrome</option></select></label><button class="secondary" data-launch-app="${esc(a.id)}" aria-label="Abrir ${esc(a.name)}">Abrir</button></article>`).join('');}
  function openModes(){$('#app-mode-search').value='';renderModes();dialog.showModal();}
  $('#app-mode-search').oninput=renderModes;
  document.addEventListener('click',e=>{const target=e.target.closest('[data-launch-app]');if(!target)return;e.preventDefault();const id=target.dataset.launchApp;if(!app(id))return;if(dialog.open)dialog.close();$('#command')?.close();request(mode(id)==='panel'?'QD_APP_PANEL':'QD_APP_OPEN',id);});
  $('#app-mode-list').addEventListener('change',async e=>{const id=e.target.dataset.appMode;if(!id)return;const chosen=e.target.value;const saved=await setMode(id,chosen);if(saved===false){renderModes();return;}toast(`Modo de ${app(id)?.name||'abertura'} salvo: ${chosen==='panel'?'painel no Chrome':'janela reutilizável'}.`);});
  document.addEventListener('qd-workspace-rendered',()=>paint(live));
  launcher.onclick=openModes;$('#library-modes').onclick=()=>{$('#library').close();openModes();};$('#settings-modes').onclick=()=>{$('#info').close();openModes();};
  select.onchange=()=>{selected=select.value;paint(live);};show.onclick=()=>request('QD_APP_OPEN',selected);hide.onclick=()=>request('QD_APP_MINIMIZE',selected);
  if(available&&chrome.runtime.getManifest().version!=='1.6.0'){
    const update=document.createElement('button');update.id='reload-extension';update.className='secondary extension-update';update.textContent='Atualizar extensão';launcher.insertAdjacentElement('afterend',update);
    update.onclick=async()=>{update.disabled=true;try{
      const values=await chrome.storage.session.get([APP_WINDOWS_KEY,'qd-discord-window-v1']);let state=values[APP_WINDOWS_KEY];
      const old=values['qd-discord-window-v1'];if(!state&&old?.id)state={version:1,windows:{Discord:{id:old.id,name:'Discord',url:'https://discord.com/app'}},activeId:'Discord',dock:old.docked?{appId:'Discord',owner:old.owner,bounds:old.docked}:null};
      if(state)await chrome.storage.local.set({[APP_TRANSFER_KEY]:{at:Date.now(),state}});chrome.runtime.reload();
    }catch(e){update.disabled=false;toast(e.message);}};
  }
  if(available){chrome.runtime.onMessage.addListener(m=>{if(m?.type==='QD_APPS_STATE')paint(m.state);});window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});refresh();}
}
