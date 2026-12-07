import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import vm from 'node:vm';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>readFileSync(join(root,name),'utf8');
const index=read('index.html');
const offline=read('Sky-Scouts.html');
const resources=[...index.matchAll(/(?:src|href)="([^"#?]+\.(?:js|css))\?v=([a-f0-9]+)"/g)];
assert(resources.length>12,'No versioned app resources found');
const ctx=vm.createContext({});ctx.window=ctx;
for(const [,file,hash] of resources){
  const source=read(file);
  assert.equal(createHash('sha256').update(source).digest('hex').slice(0,12),hash,file+' needs repacking');
  if(file.endsWith('.js'))new vm.Script(source,{filename:file});
  if(file==='words.js'||(file.startsWith('arcade')&&file.endsWith('.js')))vm.runInContext(source,ctx,{filename:file});
  if(file.startsWith('arcade')&&file.endsWith('.js'))assert(offline.includes(source),file+' missing from offline version');
}
const words='decide different friendship glance proper relationship stare trade believe delicious feast fond lesson remarkable snatch story bury escape habitat journey nature peek restless spy adult alive cover fur giant groom mammal offspring'.split(' ');
assert.deepEqual(Array.from(ctx.WORDS,w=>w.word),words,'Exam word list changed');
const games=ctx.Arcade.list();
assert.equal(games.length+2,50,'Visible games including the two originals');
for(const game of games){
  for(const key of ['title','help'])assert.equal(game[key].filter(Boolean).length,2,game.id+' bilingual '+key);
  assert.equal(typeof game.start,'function',game.id);
}
for(const old of ['scenes.js','dig.js','field-studio.js','giant-game.js','foodweb-lab.js','story-play.js','globe.js']){
  assert(!existsSync(join(root,old))&&!index.includes('"'+old),'Retired game: '+old);
}
assert(!/<script [^>]*src=|<link rel="stylesheet" href=/.test(offline),'Standalone page must embed scripts and styles');
console.log('50 catalog entries, 32 exam words, bilingual instructions, asset hashes and offline scripts verified.');
