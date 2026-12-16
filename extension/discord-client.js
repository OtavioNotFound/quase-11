export function setupDiscordCompanion(toast){
  const button=document.querySelector('#discord-launch');
  const bar=document.querySelector('#discord-bar');
  const status=document.querySelector('#discord-status');
  const hide=document.querySelector('#discord-minimize');
  const show=document.querySelector('#discord-restore');
  const available=!!globalThis.chrome?.runtime?.id&&!!globalThis.chrome?.windows&&!!globalThis.chrome?.storage?.session;
  if(available&&chrome.runtime.getManifest().version!=='1.2.0'){
    const update=document.createElement('button');update.className='secondary extension-update';update.id='reload-extension';update.textContent='Atualizar extensão';update.title='Recarregar esta extensão para ativar a versão 1.2';
    button.insertAdjacentElement('afterend',update);update.addEventListener('click',()=>chrome.runtime.reload());
  }
  let busy=false;
  function paint(state){
    bar.hidden=!state?.exists;
    button.classList.toggle('discord-is-open',!!state?.exists);
    status.textContent=state?.minimized?'Discord recolhido · página mantida aberta':'Discord em janela compacta';
    hide.disabled=!state?.exists||state.minimized;
    show.textContent=state?.minimized?'Reabrir':'Trazer à frente';
  }
  async function request(type){
    if(!available){toast('Instale ou recarregue a extensão para usar a janela compacta do Discord. A prévia web não controla janelas.');return;}
    if(busy)return;
    busy=true;button.disabled=true;show.disabled=true;hide.disabled=true;
    try{
      const source=await chrome.windows.getCurrent();
      const reply=await chrome.runtime.sendMessage({type,sourceWindowId:source.id,screen:{left:screen.availLeft??0,top:screen.availTop??0,width:screen.availWidth,height:screen.availHeight}});
      if(!reply?.ok)throw Error(reply?.error||'O processo da extensão não respondeu. Recarregue-a no Chrome.');
      paint(reply.state);
      if(type==='QD_DISCORD_OPEN')toast(reply.state.created?'Discord aberto em uma janela compacta.':'A mesma janela do Discord foi recuperada, sem recarregar.');
      if(type==='QD_DISCORD_MINIMIZE')toast('Discord minimizado. Use Reabrir para recuperar a mesma janela.');
    }catch(error){toast(`Discord: ${error.message}`);}finally{busy=false;button.disabled=false;show.disabled=false;if(available)await refresh();}
  }
  async function refresh(){if(!available)return;try{const r=await chrome.runtime.sendMessage({type:'QD_DISCORD_STATUS'});if(r?.ok)paint(r.state);}catch{/* A extensão pode estar sendo recarregada. */}}
  document.addEventListener('click',e=>{const link=e.target.closest('[data-discord-window]');if(link){e.preventDefault();document.querySelector('#command')?.close();request('QD_DISCORD_OPEN');}});
  button.addEventListener('click',()=>request('QD_DISCORD_OPEN'));
  hide.addEventListener('click',()=>request('QD_DISCORD_MINIMIZE'));
  show.addEventListener('click',()=>request('QD_DISCORD_OPEN'));
  if(available){chrome.runtime.onMessage.addListener(message=>{if(message?.type==='QD_DISCORD_STATE')paint(message.state);});window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});refresh();}
}
