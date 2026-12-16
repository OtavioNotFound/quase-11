import assert from 'node:assert/strict';
import {THEMES,DEFAULT_THEME,themeById} from '../extension/theme-config.js';
import {fresh,validate} from '../extension/model.js';
const lum=h=>{const c=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
for(const t of THEMES){const v=t.vars;for(const bg of ['--bg','--surface','--elevated'])for(const fg of ['--text','--muted','--accent'])assert.ok(contrast(v[fg],v[bg])>=4.5,`${t.id} ${fg}/${bg}`);assert.ok(contrast('#ffffff',v['--purple'])>=4.5,`${t.id}: botão`);const s=fresh();s.theme=t.id;assert.equal(validate(JSON.parse(JSON.stringify(s))).theme,t.id);console.log(`✓ ${t.name}: contraste e backup`);}
const old=fresh();delete old.theme;assert.equal(validate(old).theme,DEFAULT_THEME);assert.equal(validate({...old,theme:'inexistente'}).theme,DEFAULT_THEME);assert.equal(themeById('__proto__').id,DEFAULT_THEME);console.log('✓ Backups antigos e temas desconhecidos recebem uma paleta válida');
