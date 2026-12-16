import {THEMES,THEME_CACHE,themeById} from './theme-config.js';
export function applyTheme(id){const theme=themeById(id);document.documentElement.dataset.theme=theme.id;try{localStorage.setItem(THEME_CACHE,theme.id);}catch{}return theme;}
export function setupThemes({getWorkspace,setTheme,toast}){
  const dialog=document.querySelector('#themes'),grid=document.querySelector('#theme-list'),current=document.querySelector('#theme-current');let busy=false;
  grid.innerHTML=THEMES.map(t=>`<button class="theme-card" data-select-theme="${t.id}" aria-label="Usar tema ${t.name}" aria-pressed="false" style="--sample-bg:${t.vars['--bg']};--sample-surface:${t.vars['--surface']};--sample-line:${t.vars['--tone-20']};--sample-accent:${t.vars['--accent']};--sample-primary:${t.vars['--purple']};--sample-secondary:${t.vars['--theme-secondary']}"><span class="theme-preview" aria-hidden="true"><span class="theme-mini-rail"><i></i><i></i><i></i></span><span class="theme-mini-main"><span class="theme-mini-title"></span><span class="theme-mini-search"></span><span class="theme-mini-cards"><i></i><i></i><i></i></span></span></span><span class="theme-card-heading"><strong>${t.name}</strong><span class="theme-selected" aria-hidden="true">✓</span></span><span class="theme-description">${t.description}</span></button>`).join('');
  function sync(){const t=applyTheme(getWorkspace().theme);grid.querySelectorAll('[data-select-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.selectTheme===t.id)));current.textContent=`Tema atual: ${t.name}`;}
  grid.addEventListener('click',async e=>{const b=e.target.closest('[data-select-theme]');if(!b||busy)return;busy=true;grid.setAttribute('aria-busy','true');const id=b.dataset.selectTheme;try{const ok=await setTheme(id);if(ok!==false){sync();toast(`Tema ${themeById(id).name} salvo.`);}}finally{busy=false;grid.removeAttribute('aria-busy');sync();}});
  function open(){sync();if(!dialog.open)dialog.showModal();}
  document.querySelector('#theme-button').onclick=open;
  document.querySelector('#settings-themes').onclick=()=>{document.querySelector('#info').close();open();};
  document.addEventListener('qd-workspace-rendered',sync);
}
