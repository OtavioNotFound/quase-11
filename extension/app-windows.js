import {planDock} from './discord-window.js';
export const APP_WINDOWS_KEY='qd-app-windows-v1';
export const APP_TRANSFER_KEY='qd-app-windows-transfer-v1';
const rect=w=>({left:w.left,top:w.top,width:w.width,height:w.height});
const sameRect=(a,b)=>a&&b&&['left','top','width','height'].every(k=>Number.isFinite(a[k])&&Number.isFinite(b[k])&&Math.abs(a[k]-b[k])<=8);
const blank=()=>({version:1,windows:{},dock:null,activeId:null});
export function createAppWindowManager(api){
  let tail=Promise.resolve(),initialized=false;
  const serial=fn=>{const p=tail.then(fn);tail=p.catch(()=>{});return p;};
  const getWindow=async id=>{if(!Number.isInteger(id))return null;try{return await api.windows.get(id);}catch{return null;}};
  const save=s=>api.storage.session.set({[APP_WINDOWS_KEY]:s});
  async function read(){
    let s=(await api.storage.session.get(APP_WINDOWS_KEY))[APP_WINDOWS_KEY];
    if(!initialized){
      initialized=true;
      if(!s){const transfer=(await api.storage.local.get(APP_TRANSFER_KEY))[APP_TRANSFER_KEY];
        if(transfer&&Date.now()-transfer.at>=0&&Date.now()-transfer.at<60000&&transfer.state?.version===1)s=transfer.state;
        if(transfer)await api.storage.local.remove(APP_TRANSFER_KEY);
      }
      if(!s){const old=(await api.storage.session.get('qd-discord-window-v1'))['qd-discord-window-v1'];if(old?.id){s=blank();s.windows.Discord={id:old.id,name:'Discord',url:'https://discord.com/app'};s.activeId='Discord';if(old.docked)s.dock={appId:'Discord',owner:old.owner,bounds:old.docked};}}
    }
    return s&&s.version===1&&s.windows?s:blank();
  }
  async function restoreDock(s){
    if(!s.dock)return;
    const owner=await getWindow(s.dock.owner?.id);
    if(owner?.state==='normal'&&sameRect(owner,s.dock.bounds)){
      const original=s.dock.owner;
      await api.windows.update(owner.id,original.state==='maximized'?{state:'maximized'}:{state:'normal',...rect(original)});
    }
    s.dock=null;
  }
  async function collect(){
    const s=await read(),live={};
    for(const appId of Object.keys(s.windows)){
      const w=await getWindow(s.windows[appId].id);
      if(w?.type==='popup')live[appId]=w;else delete s.windows[appId];
    }
    if(s.dock&&(!live[s.dock.appId]||live[s.dock.appId].state==='minimized'))await restoreDock(s);
    if(s.activeId&&!live[s.activeId])s.activeId=null;
    return {s,live};
  }
  const snapshot=(s,live)=>({activeId:s.activeId,apps:Object.keys(live).map(appId=>({appId,name:s.windows[appId].name,windowId:live[appId].id,minimized:live[appId].state==='minimized'})),layout:s.dock?'docked':null});
  async function status(){const {s,live}=await collect();await save(s);return snapshot(s,live);}
  async function open(app,input={}){
    const url=new URL(app.url);if(!['https:','http:'].includes(url.protocol)||typeof app.id!=='string'||!app.id||['__proto__','constructor','prototype'].includes(app.id)||!app.name)throw Error('Aplicativo inválido.');
    const {s,live}=await collect();
    let owner=await getWindow(input.sourceWindowId);
    if(owner?.type!=='normal')owner=await api.windows.getLastFocused({windowTypes:['normal']});
    if(!owner||owner.type!=='normal')throw Error('Abra o app pelo dashboard ou painel de uma janela normal do Chrome.');
    // Somente uma janela auxiliar fica em destaque. As outras continuam vivas, minimizadas.
    for(const id of Object.keys(live))if(id!==app.id&&live[id].state!=='minimized')live[id]=await api.windows.update(live[id].id,{state:'minimized'});
    if(s.dock&&s.dock.owner.id!==owner.id)await restoreDock(s);
    const inherited=s.dock&&sameRect(owner,s.dock.bounds)?s.dock.owner:null;
    const plan=planDock(inherited?{...owner,...inherited}:owner,input.screen);
    if(plan.source){
      const original=inherited||{id:owner.id,state:owner.state,...rect(owner)};
      if(owner.state!=='normal')await api.windows.update(owner.id,{state:'normal'});
      await api.windows.update(owner.id,plan.source);
      s.dock={appId:app.id,owner:original,bounds:plan.source};
    }else if(s.dock)await restoreDock(s);
    let w=live[app.id],created=false;
    try{
      if(w){if(w.state!=='normal')await api.windows.update(w.id,{state:'normal'});w=await api.windows.update(w.id,{...plan.popup,focused:true});}
      else{w=await api.windows.create({url:url.href,type:'popup',...plan.popup,focused:true,incognito:!!owner.incognito});created=true;}
      s.windows[app.id]={id:w.id,name:app.name,url:url.href};s.activeId=app.id;live[app.id]=w;await save(s);
      return {...snapshot(s,live),created,openedAppId:app.id};
    }catch(e){if(!w)await restoreDock(s);await save(s);throw e;}
  }
  async function minimize(appId){const {s,live}=await collect();if(live[appId])live[appId]=await api.windows.update(live[appId].id,{state:'minimized'});if(s.dock?.appId===appId)await restoreDock(s);await save(s);return snapshot(s,live);}
  async function removed(windowId){const {s,live}=await collect();for(const id of Object.keys(s.windows))if(s.windows[id].id===windowId){delete s.windows[id];delete live[id];}if(s.dock&&!s.windows[s.dock.appId])await restoreDock(s);await save(s);return snapshot(s,live);}
  return {open:(app,input)=>serial(()=>open(app,input)),minimize:id=>serial(()=>minimize(id)),status:()=>serial(status),removed:id=>serial(()=>removed(id))};
}
