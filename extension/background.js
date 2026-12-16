import {createDiscordCompanion} from './discord-window.js';
const companion=createDiscordCompanion(chrome);
chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(console.error);
chrome.runtime.onInstalled.addListener(()=>chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(console.error));
chrome.windows.onRemoved.addListener(id=>{companion.removed(id).then(()=>broadcast()).catch(console.error);});
async function broadcast(){try{await chrome.runtime.sendMessage({type:'QD_DISCORD_STATE',state:await companion.status()});}catch{/* Nenhuma tela da extensão está aberta. */}}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if(sender.id!==chrome.runtime.id||!sender.url?.startsWith(chrome.runtime.getURL('')))return;
  if(!['QD_DISCORD_OPEN','QD_DISCORD_MINIMIZE','QD_DISCORD_STATUS'].includes(message?.type))return;
  const input={sourceWindowId:sender.tab?.windowId??message.sourceWindowId,screen:message.screen};
  const action=message.type==='QD_DISCORD_OPEN'?companion.open(input):message.type==='QD_DISCORD_MINIMIZE'?companion.minimize():companion.status();
  action.then(state=>{sendResponse({ok:true,state});if(message.type!=='QD_DISCORD_STATUS')broadcast();}).catch(error=>sendResponse({ok:false,error:error.message}));
  return true;
});
