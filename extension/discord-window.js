// Gerencia somente a janela criada pela extensão. Sem iframe ou script no Discord.
export const DISCORD_WINDOW_KEY='qd-discord-window-v1';
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const rect=w=>({left:w.left,top:w.top,width:w.width,height:w.height});
const closeRect=(a,b)=>a&&b&&['left','top','width','height'].every(k=>finite(a[k])&&finite(b[k])&&Math.abs(a[k]-b[k])<=8);
export function planDock(owner,screen){
  const fallback={left:owner.left??0,top:owner.top??0,width:owner.width??1280,height:owner.height??800};
  const area=screen&&['left','top','width','height'].every(k=>finite(screen[k]))&&screen.width>=320&&screen.height>=300?screen:fallback;
  const width=Math.min(440,Math.max(320,Math.floor(area.width*.31))),height=Math.min(area.height,Math.max(480,owner.height||area.height));
  const top=Math.max(area.top,Math.min(owner.top??area.top,area.top+area.height-height));
  const right=(owner.left??area.left)+(owner.width??area.width),gap=10;
  if(owner.state!=='maximized'&&right+gap+width<=area.left+area.width)return {popup:{left:right+gap,top,width,height},source:null,layout:'adjacent'};
  if(owner.type==='normal'&&owner.state!=='fullscreen'&&area.width>=1000){
    const source={left:area.left,top:area.top,width:area.width-width-gap,height:area.height};
    return {popup:{left:area.left+area.width-width,top:area.top,width,height:area.height},source,layout:'docked'};
  }
  return {popup:{left:area.left+area.width-width,top,width,height},source:null,layout:'overlap'};
}
export function createDiscordCompanion(api){
  let queue=Promise.resolve();
  const serial=fn=>{const result=queue.then(fn);queue=result.catch(()=>{});return result;};
  const get=async()=>(await api.storage.session.get(DISCORD_WINDOW_KEY))[DISCORD_WINDOW_KEY]||null;
  const save=value=>api.storage.session.set({[DISCORD_WINDOW_KEY]:value});
  const windowOrNull=async id=>{if(!Number.isInteger(id))return null;try{return await api.windows.get(id);}catch{return null;}};
  async function restoreOwner(record){
    if(!record?.owner||!record.docked)return;
    const current=await windowOrNull(record.owner.id);
    // Não desfaz um novo posicionamento feito pelo usuário.
    if(current?.state==='normal'&&closeRect(current,record.docked)){
      if(record.owner.state==='maximized')await api.windows.update(current.id,{state:'maximized'});
      else await api.windows.update(current.id,{state:'normal',...rect(record.owner)});
    }
    record.docked=null;
  }
  async function resolve(){
    const record=await get();if(!record)return {record:null,window:null};
    const window=await windowOrNull(record.id);
    if(!window||window.type!=='popup'){await restoreOwner(record);await save(null);return {record:null,window:null};}
    return {record,window};
  }
  async function ownerFor(sourceId,existingId){
    const candidate=await windowOrNull(sourceId);
    if(candidate?.type==='normal'&&candidate.id!==existingId)return candidate;
    const last=await api.windows.getLastFocused({windowTypes:['normal']});
    return last?.type==='normal'?last:null;
  }
  const statusOf=(record,window)=>({exists:!!window,minimized:window?.state==='minimized',windowId:window?.id??null,layout:record?.layout||null});
  async function status(){const {record,window}=await resolve();if(window?.state==='minimized'&&record?.docked){await restoreOwner(record);await save(record);}return statusOf(record,window);}
  async function open(input={}){
    let {record,window}=await resolve();
    const owner=await ownerFor(input.sourceWindowId,window?.id);
    if(!owner)throw Error('Abra o dashboard em uma janela normal do Chrome para posicionar o Discord.');
    const planningOwner=record?.owner?.id===owner.id&&closeRect(owner,record.docked)?{...owner,...record.owner}:owner;
    const dock=planDock(planningOwner,input.screen);
    if(record?.owner&&record.owner.id!==owner.id){await restoreOwner(record);record.owner=null;}
    if(dock.source){
      const alreadyDocked=record?.owner?.id===owner.id&&closeRect(owner,record.docked);
      const original=alreadyDocked?record.owner:{id:owner.id,state:owner.state,...rect(owner)};
      if(owner.state!=='normal')await api.windows.update(owner.id,{state:'normal'});
      await api.windows.update(owner.id,{...dock.source});
      record={...record,owner:original,docked:dock.source};
    }else if(record?.docked){await restoreOwner(record);}
    let created=false;
    try{
      if(window){
        // Não navega nem recarrega a janela existente.
        if(window.state!=='normal')await api.windows.update(window.id,{state:'normal'});
        window=await api.windows.update(window.id,{...dock.popup,focused:true});
      }else{
        window=await api.windows.create({url:'https://discord.com/app',type:'popup',...dock.popup,focused:true,incognito:!!owner.incognito});created=true;
      }
      record={...record,id:window.id,layout:dock.layout};await save(record);
      return {...statusOf(record,window),created};
    }catch(error){
      if(created&&window?.id)try{await save({...record,id:window.id,layout:dock.layout});}catch{}
      if(!window)await restoreOwner(record);
      throw error;
    }
  }
  async function minimize(){
    const {record,window}=await resolve();if(!window)return statusOf(null,null);
    const updated=await api.windows.update(window.id,{state:'minimized'});
    await restoreOwner(record);await save(record);
    return statusOf(record,updated);
  }
  async function removed(id){const record=await get();if(record?.id===id){await restoreOwner(record);await save(null);}}
  return {open:input=>serial(()=>open(input)),minimize:()=>serial(minimize),status:()=>serial(status),removed:id=>serial(()=>removed(id))};
}
