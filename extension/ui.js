const paths={
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.2-3.6 1.5 1.5 0 0 1 1-2.6H18a3 3 0 0 0 3-3C21 6.9 17 3 12 3Z"/><circle cx="7.5" cy="10" r=".7"/><circle cx="11" cy="6.8" r=".7"/><circle cx="15.5" cy="7.8" r=".7"/>',
 home:'<path d="m3 10 9-7 9 7v10H14v-7h-4v7H3z"/>',
 search:'<circle cx="10.8" cy="10.8" r="7"/><path d="m16 16 5 5"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 checkring:'<circle cx="12" cy="12" r="9"/><path d="m7 12 3.5 3.5 6-7"/>',
 task:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 12 3 3 5-6M9 3h6"/>',
 folder:'<path d="M3 8V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1"/><path d="M3 10h17a1 1 0 0 1 1 1l-2 8a2 2 0 0 1-2 1H5a2 2 0 0 1-2-2L2 12a2 2 0 0 1 1-2Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 11h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
 spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/><path d="M20 2v4M18 4h4"/>',
 activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 users:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 settings:'<path d="m9 3 1-1h4l1 3 3 1 3 1v4l-2 2-1 3-1 3h-4l-2-2-3-1-3-1v-4l2-2 1-3Z"/><circle cx="12" cy="11" r="3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
 play:'<path d="m8 4 12 8-12 8Z"/>',
 sliders:'<path d="M3 6h8m4 0h6M3 12h3m4 0h11M3 18h12m4 0h2"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'
};
export function icon(name,cls=''){return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.grid}</svg>`;}
export function drawIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});}
const logos={'Google Calendar':'googlecalendar','Google Drive':'googledrive',WhatsApp:'whatsapp',GitHub:'github',Notion:'notion',Trello:'trello',Figma:'figma',Linear:'linear',Asana:'asana',Spotify:'spotify',Confluence:'confluence',Airtable:'airtable',GitLab:'gitlab',Discord:'discord',Slack:'slack',Canva:'canva'};
const colors={Asana:'#fa6472',Linear:'#f3f3f8',Confluence:'#f3f3f8',Airtable:'#f7bc32',GitLab:'#fafafa',Discord:'#7b73ff',Figma:'#f3f3f8',GitHub:'#fafafa',Notion:'#f3f3f8',Trello:'#3694f5',WhatsApp:'#39ca81',Spotify:'#36cd76','Google Calendar':'#7ba9ff','Google Drive':'#79ca9c',Slack:'#d697ce',Canva:'#52d2db'};
export function logo(a){const slug=Object.hasOwn(logos,a.name)?logos[a.name]:null;return slug?`<span class="app-logo" style="--logo:url('assets/apps/${slug}.svg');color:${colors[a.name]||'#fff'}" aria-hidden="true"></span>`:icon('grid','custom-app-icon');}
