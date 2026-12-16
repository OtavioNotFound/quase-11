export const DEFAULT_THEME='aurora';
export const THEME_CACHE='qd-theme-v1';
const hsl=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};return '#'+f(0)+f(8)+f(4);};
const make=(id,name,description,hue,ambient,primary,accent,secondary)=>{
  const vars={'--bg':hsl(ambient,18,5),'--surface':hsl(ambient,16,8),'--elevated':hsl(ambient,16,11),'--text':hsl(ambient,20,95),'--muted':hsl(ambient,12,73),'--accent':accent,'--purple':primary,'--theme-secondary':secondary,'--theme-primary-hover':hsl(hue,53,48)};
  for(const level of [3,5,8,10,13,16,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95]){
    vars[`--tone-${level}`]=hsl(ambient,level<30?16:level<60?12:10,level);
    vars[`--tint-${level}`]=hsl(hue,level<30?30:level<50?38:55,level);
  }
  return {id,name,description,vars};
};
export const THEMES=[
  make('aurora','Aurora','Índigo e névoa azul, com um toque mineral.',252,248,'#6554bd','#b6acfa','#77c7c5'),
  make('ametista','Ametista','Roxo intenso, com a identidade original.',274,275,'#7c3aed','#c0a0ff','#b077ce'),
  make('oceano','Oceano','Azul profundo e detalhes de gelo.',210,220,'#216ba6','#8cc8f4','#78b8d3'),
  make('jade','Jade','Verde mineral, discreto e equilibrado.',162,170,'#176d59','#87d9bb','#b6d4a1'),
  make('cobre','Cobre','Tons de café e acentos de âmbar.',31,30,'#865520','#edc291','#cea579'),
  make('rosa','Rosa','Grafite rosado e um toque de framboesa.',333,325,'#a13668','#f1a8c8','#c9a8e3')
];
export const themeById=id=>THEMES.find(t=>t.id===id)||THEMES[0];
