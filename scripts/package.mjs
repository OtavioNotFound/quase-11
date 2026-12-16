import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {deflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const source=path.join(root,'extension');
const version=JSON.parse(fs.readFileSync(path.join(source,'manifest.json'),'utf8')).version;
const output=path.join(root,'dist');fs.mkdirSync(output,{recursive:true});
const table=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
const crc32=data=>{let crc=0xffffffff;for(const byte of data)crc=table[(crc^byte)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;};
const walk=(dir,prefix='')=>fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en')).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name),prefix+e.name+'/'):[{path:path.join(dir,e.name),name:'quase-11/'+prefix+e.name}]);
const local=[],central=[];let offset=0;const files=walk(source);
for(const file of files){
 const name=Buffer.from(file.name),data=fs.readFileSync(file.path),compressed=deflateRawSync(data,{level:9}),crc=crc32(data);
 const head=Buffer.alloc(30);head.writeUInt32LE(0x04034b50,0);head.writeUInt16LE(20,4);head.writeUInt16LE(0x800,6);head.writeUInt16LE(8,8);head.writeUInt16LE(0x21,12);head.writeUInt32LE(crc,14);head.writeUInt32LE(compressed.length,18);head.writeUInt32LE(data.length,22);head.writeUInt16LE(name.length,26);
 local.push(head,name,compressed);
 const entry=Buffer.alloc(46);entry.writeUInt32LE(0x02014b50,0);entry.writeUInt16LE(20,4);entry.writeUInt16LE(20,6);entry.writeUInt16LE(0x800,8);entry.writeUInt16LE(8,10);entry.writeUInt16LE(0x21,14);entry.writeUInt32LE(crc,16);entry.writeUInt32LE(compressed.length,20);entry.writeUInt32LE(data.length,24);entry.writeUInt16LE(name.length,28);entry.writeUInt32LE(0x20,38);entry.writeUInt32LE(offset,42);central.push(entry,name);offset+=head.length+name.length+compressed.length;
}
const centralData=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(centralData.length,12);end.writeUInt32LE(offset,16);
const zip=Buffer.concat([...local,centralData,end]),name=`quase-11-v${version}.zip`,target=path.join(output,name);fs.writeFileSync(target,zip);
fs.writeFileSync(target+'.sha256',createHash('sha256').update(zip).digest('hex')+'  '+name+'\n');
console.log(`Pacote: dist/${name} (${files.length} arquivos, ${zip.length} bytes)`);
