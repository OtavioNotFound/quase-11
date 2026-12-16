import {applyTheme} from './themes.js';
import {APPS,KEY} from './model.js';
let app,frame;
const $=s=>document.querySelector(s),native=!!globalThis.chrome?.runtime?.id;
async function call(type,extra={}){if(!native)throw Error('Este controle exige a extensão instalada.');const source=await chrome.windows.getCurrent();const r=await chrome.runtime.sendMessage({type,sourceWindowId:source.id,screen:{left:screen.availLeft??0,top:screen.availTop??0,width:screen.availWidth,height:screen.availHeight},...extra});if(!r?.ok)throw Error(r?.error||'Não foi possível concluir a ação.');return r;}
async function load(){try{
  if(native)app=(await call('QD_PANEL_APP',{appId:new URLSearchParams(location.search).get('app')})).app;else{const id=new URLSearchParams(location.search).get('app')||'Discord';const s=JSON.parse(localStorage.getItem(KEY)||'null');app=s?.apps?.find(a=>a.id===id)||APPS.find(a=>a.id===id);}
  if(!app)throw Error('App não encontrado.');const u=new URL(app.url);if(!['https:','http:'].includes(u.protocol))throw Error('Endereço inválido.');
  $('#app-name').textContent=app.name;document.title=`${app.name} · Painel Quase 11`;
  frame=document.createElement('iframe');frame.title=`${app.name} dentro do painel`;frame.src=u.href;frame.referrerPolicy='no-referrer';$('#frame-area').append(frame);
  $('#status').textContent='Solicitação enviada ao site. Verifique visualmente se ele permitiu a abertura.';
}catch(e){$('#status').textContent=e.message;}}
$('#back').onclick=async()=>{try{await call('QD_PANEL_TASKS');}catch(e){$('#status').textContent=e.message;}};
$('#window-mode').onclick=async()=>{try{await call('QD_APP_OPEN',{appId:app.id});$('#status').textContent=`${app.name} aberto ou recuperado em sua janela reutilizável.`;}catch(e){$('#status').textContent=e.message;}};
$('#fold').onclick=()=>{if(!frame)return;frame.hidden=!frame.hidden;$('#fold').textContent=frame.hidden?'Reabrir conteúdo':'Recolher conteúdo';$('#status').textContent=frame.hidden?'Conteúdo oculto sem remover o iframe.':'Mesmo iframe exibido novamente; isso não confirma que o site carregou.';};
$('#reload').onclick=()=>{if(frame){frame.src=app.url;$('#status').textContent='Nova tentativa de carregamento solicitada.';}};
load();

async function syncPanelTheme(){try{const s=native?(await chrome.storage.local.get(KEY))[KEY]:JSON.parse(localStorage.getItem(KEY)||'null');applyTheme(s?.theme);}catch{applyTheme();}}
syncPanelTheme();
if(native)chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes[KEY])applyTheme(changes[KEY].newValue?.theme);});else window.addEventListener('storage',e=>{if(e.key===KEY)syncPanelTheme();});
