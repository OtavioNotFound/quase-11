import {DEFAULT_THEME,themeById} from './theme-config.js';
export const KEY = 'qd-workspace-v1';
export const APPS = [
  ['Asana','https://app.asana.com','As','#ff9aab'],
  ['Linear','https://linear.app','Li','#aaa1ff'],
  ['Confluence','https://www.atlassian.com/software/confluence','Co','#ffffff'],
  ['Airtable','https://airtable.com','Ai','#f6c143'],
  ['GitLab','https://gitlab.com','GL','#ffffff'],
  ['Discord','https://discord.com/app','Di','#8372ff'],
  ['Figma','https://www.figma.com','Fi','#ff9b85'],
  ['GitHub','https://github.com','GH','#d9dce7'],
  ['Notion','https://www.notion.so','N','#ffffff'],
  ['Trello','https://trello.com','Tr','#61a9ff'],
  ['Google Calendar','https://calendar.google.com','31','#77aeff'],
  ['Google Drive','https://drive.google.com','Dr','#8fdda4'],
  ['Slack','https://app.slack.com','Sl','#dda2d8'],
  ['WhatsApp','https://web.whatsapp.com','W','#79d5a3'],
  ['Canva','https://www.canva.com','Ca','#6ee0e0'],
  ['Spotify','https://open.spotify.com','Sp','#7bde9e']
].map(([name,url,mark,color])=>({id:name,name,url,mark,color}));
export const fresh = () => ({version:1,name:'Seu espaço',theme:DEFAULT_THEME,tasks:[],projects:[],apps:APPS.slice(0,7),appModes:{},focus:{end:0,remaining:1500,running:false},activity:[]});
export const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const uid = () => crypto.randomUUID();
export function safeURL(value) { const u=new URL(value); if(!['https:','http:'].includes(u.protocol)) throw Error('Use um endereço https:// ou http://.'); return u.href; }
export function validate(value) {
  if(!value||value.version!==1||!Array.isArray(value.tasks)||!Array.isArray(value.projects)||!Array.isArray(value.apps)) throw Error('Este arquivo não é um backup válido desta extensão.');
  if(value.tasks.length>5000||value.projects.length>500||value.apps.length>200) throw Error('O backup excede os limites desta demonstração.');
  const s=fresh(); s.theme=themeById(value.theme).id; s.name=String(value.name||'Seu espaço').slice(0,60);
  if(value.appModes&&typeof value.appModes==='object'&&!Array.isArray(value.appModes))s.appModes=Object.fromEntries(Object.entries(value.appModes).filter(([id,mode])=>id.length<=100&&!['__proto__','constructor','prototype'].includes(id)&&['window','panel'].includes(mode)).slice(0,200));
  const text=(v,max)=>String(v??'').slice(0,max);
  s.projects=value.projects.map(p=>({id:text(p.id,80),name:text(p.name,100),description:text(p.description,400)}));
  if(s.projects.some(p=>!p.id||!p.name.trim())||new Set(s.projects.map(p=>p.id)).size!==s.projects.length) throw Error('Projetos inválidos ou duplicados.');
  s.tasks=value.tasks.map(t=>({id:text(t.id,80),title:text(t.title,200),project:s.projects.some(p=>p.id===t.project)?t.project:'',priority:['Alta','Média','Baixa'].includes(t.priority)?t.priority:'Média',date:/^\d{4}-\d{2}-\d{2}$/.test(t.date)?t.date:'',done:t.done===true,created:Number(t.created)||Date.now()}));
  if(s.tasks.some(t=>!t.id||!t.title.trim())||new Set(s.tasks.map(t=>t.id)).size!==s.tasks.length) throw Error('Tarefas inválidas ou duplicadas.');
  s.apps=value.apps.map(a=>({id:text(a.id,100),name:text(a.name,60),url:safeURL(a.url),mark:text(a.mark||a.name,2),color:/^#[a-f0-9]{6}$/i.test(a.color)?a.color:'#bca6ff'}));
  if(s.apps.some(a=>!a.id||!a.name.trim())||new Set(s.apps.map(a=>a.id)).size!==s.apps.length) throw Error('Aplicativos inválidos ou duplicados.');
  s.activity=Array.isArray(value.activity)?value.activity.slice(0,30).map(a=>({text:text(a.text,250),at:Number(a.at)||Date.now()})):[];
  return s;
}
export function visibleTasks(state,{query='',status='open',project='all'}={}) {
  const q=query.toLocaleLowerCase('pt-BR');
  return state.tasks.filter(t=>(status==='all'||(status==='done'?t.done:status==='late'?!t.done&&t.date&&t.date<today():!t.done))&&(project==='all'||t.project===project)&&t.title.toLocaleLowerCase('pt-BR').includes(q)).sort((a,b)=>Number(a.done)-Number(b.done)||(a.date||'9999').localeCompare(b.date||'9999')||({Alta:0,Média:1,Baixa:2}[a.priority]-{Alta:0,Média:1,Baixa:2}[b.priority])||b.created-a.created);
}
