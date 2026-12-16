import {createAppWindowManager,APP_WINDOWS_KEY,APP_TRANSFER_KEY} from './app-windows.js';
import {APPS,KEY} from './model.js';
const manager=createAppWindowManager(chrome);
const LAST_PANEL='qd-last-panel-app-v1';
async function appById(id){const s=(await chrome.storage.local.get(KEY))[KEY];const a=s?.apps?.find(a=>a.id===id)||APPS.find(a=>a.id===id);if(!a)throw Error('Aplicativo não encontrado. Adicione-o à sua biblioteca.');const u=new URL(a.url);if(!['https:','http:'].includes(u.protocol))throw Error('Endereço de aplicativo inválido.');return {id:a.id,name:a.name,url:u.href};}
chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(console.error);
chrome.runtime.onInstalled.addListener(()=>chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(console.error));
async function broadcast(){try{await chrome.runtime.sendMessage({type:'QD_APPS_STATE',state:await manager.status()});}catch{}}
chrome.windows.onRemoved.addListener(id=>manager.removed(id).then(broadcast).catch(console.error));
async function handle(message,sender){
  const source={sourceWindowId:sender.tab?.windowId??message.sourceWindowId,screen:message.screen};
  if(message.type==='QD_APPS_STATUS')return {state:await manager.status()};
  if(message.type==='QD_APP_OPEN'){const a=await appById(message.appId);return {state:await manager.open(a,source)};}
  if(message.type==='QD_APP_MINIMIZE')return {state:await manager.minimize(message.appId)};
  if(message.type==='QD_APP_PANEL'){
    const a=await appById(message.appId),s=await manager.status();for(const w of s.apps)if(!w.minimized)await manager.minimize(w.appId);
    await chrome.storage.local.set({[LAST_PANEL]:a.id});await chrome.sidePanel.setOptions({path:`app-panel.html?app=${encodeURIComponent(a.id)}`,enabled:true});return {app:a,state:await manager.status()};
  }
  if(message.type==='QD_PANEL_APP')return {app:await appById(message.appId||(await chrome.storage.local.get(LAST_PANEL))[LAST_PANEL]||'Discord')};
  if(message.type==='QD_PANEL_TASKS'){await chrome.sidePanel.setOptions({path:'index.html?panel=1',enabled:true});return {};}
  if(message.type==='QD_PREPARE_UPDATE'){const s=(await chrome.storage.session.get(APP_WINDOWS_KEY))[APP_WINDOWS_KEY];if(s)await chrome.storage.local.set({[APP_TRANSFER_KEY]:{at:Date.now(),state:s}});return {};}
  throw Error('Comando desconhecido.');
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||!sender.url?.startsWith(chrome.runtime.getURL(''))||!['QD_APPS_STATUS','QD_APP_OPEN','QD_APP_MINIMIZE','QD_APP_PANEL','QD_PANEL_APP','QD_PANEL_TASKS','QD_PREPARE_UPDATE'].includes(message?.type))return;
  handle(message,sender).then(result=>{reply({ok:true,...result});if(!['QD_APPS_STATUS','QD_PANEL_APP','QD_PREPARE_UPDATE'].includes(message.type))broadcast();}).catch(e=>reply({ok:false,error:e.message}));return true;
});
