(() => {
  'use strict';
  const add=(id,title,icon,help,start)=>Arcade.add({id,title,area:'table',icon,help,start});
  const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function table(g){
    const board=document.createElement('div');board.className='tb-board';g.stage.append(board);
    const btn=(action,text,style='')=>'<button type="button" data-do="'+action+'" class="'+style+'">'+text+'</button>';
    const clue=w=>'<p class="stage-sign">'+g.pair(w.definition,w.zh)+'</p>';
    const ear=w=>btn('hear','🔊 '+g.pair('Hear word','聽單字'));
    function listen(fn){g.on(board,'click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled&&g.alive())fn(b.dataset.do);});}
    return {board,btn,clue,ear,listen};
  }
  add('word-vault',['Letter Vault','字母密碼鎖'],'🔐',
    ['Build the secret word. Green locks are exact; amber letters belong elsewhere.','排出密碼單字。綠色代表位置正確，黃色代表字母要換位置。'],g=>{
    const {board,btn,clue,ear,listen}=table(g),word=g.word.word;
    const alphabet=g.shuffle([...new Set(word+'aeir')]);let guess='',history=[];
    function markers(input){
      const pool=[...word],out=[...input].map((c,i)=>{if(c!==word[i])return 'no';pool[i]='';return 'ok';});
      [...input].forEach((c,i)=>{if(out[i]==='ok')return;const j=pool.indexOf(c);if(j!==-1){out[i]='near';pool[j]='';}});return out;
    }
    function draw(){
      board.innerHTML=clue(g.word)+'<div class="tray">'+ear(g.word)+'</div>'+history.slice(-3).map(v=>'<div class="rail">'+[...v].map((c,i)=>'<span class="seal tm-'+markers(v)[i]+'">'+c.toUpperCase()+({ok:'✓',near:'↔',no:'·'}[markers(v)[i]])+'</span>').join('')+'</div>').join('')+
        '<div class="rail">'+clean(guess.toUpperCase())+'<span>'+('＿'.repeat(word.length-guess.length))+'</span></div><div class="tray">'+alphabet.map(c=>btn(c,c.toUpperCase())).join('')+'</div><div class="tray">'+btn('undo',g.pair('Erase one','退一格'))+btn('try',g.pair('Unlock','試開鎖'),'ink')+'</div>';
    }
    listen(a=>{if(a==='hear'){g.speak(word);return;}if(a==='undo')guess=guess.slice(0,-1);
      else if(a==='try'){if(guess.length!==word.length){g.note('Fill each slot first.','先填滿每個空格。');return;}history.push(guess);if(guess===word){draw();g.win();return;}guess='';g.note('Use the marks to change your code.','看上一排記號，調整你的密碼。');}
      else if(guess.length<word.length)guess+=a;draw();});draw();
  });
  add('domino-ferry',['Domino Ferry','字義骨牌渡口'],'🁫',
    ['Extend the pier. Match each definition to the word on the next tile.','把碼頭接長。上一塊牌的字義，要接到下一塊牌的英文。'],g=>{
    const {board,btn,listen}=table(g);
    const seq=[g.word,...g.shuffle(g.words.filter(v=>v!==g.word)).slice(0,2+g.round)],tiles=g.shuffle(seq.map((w,i)=>i));let step=0;
    function draw(){board.innerHTML='<div class="rail">⚓ '+seq.slice(0,step).map(w=>'<span class="seal">'+w.word+'</span>').join(' ')+' ⛴</div><p class="stage-sign">'+g.pair(seq[step].definition,seq[step].zh)+'</p><div class="tray">'+btn('listen','🔊 '+g.pair('Hear clue','聽線索'))+'</div><div class="tray">'+tiles.filter(i=>i>=step).map(i=>btn(i,'<b>'+seq[i].word+'</b><small>'+ (seq[i+1]?g.pair(seq[i+1].definition,seq[i+1].zh):'⚓ '+g.pair('Harbor','港口'))+'</small>','domino')).join('')+'</div>';}
    listen(a=>{if(a==='listen'){g.speak(seq[step].definition);return;}if(+a!==step){g.note('That joint does not match the open end.','這張牌接不上碼頭最前端的線索。');return;}g.speak(seq[step].word);if(++step===seq.length){board.innerHTML='<p class="stage-sign">⛴ '+seq.map(v=>v.word).join(' · ')+'</p>';g.win();}else draw();});draw();
  });
  add('letter-foundry',['Letter Foundry','鑄字工廠'],'🏭',
    ['Unload the top of each stack to cast the word in order. Undo if a stack gets blocked.','依序從各疊頂端取字，鑄出聽到的單字。卡住可以退回。'],g=>{
    const {board,btn,clue,ear,listen}=table(g),w=g.word.word,stacks=[[],[],[]],picks=[];
    [...w].reverse().forEach((c,i)=>stacks[(i+Math.floor(i/3)+g.round)%3].push(c));
    function draw(){board.innerHTML=clue(g.word)+'<div class="tray">'+ear(g.word)+'</div><div class="rail">'+clean(w.slice(0,picks.length).toUpperCase())+' '+ '□'.repeat(w.length-picks.length)+'</div><div class="tray">'+stacks.map((s,i)=>'<div class="stack">'+(s.length?btn(i,s.at(-1).toUpperCase(),'ink'):'·')+s.slice(0,-1).reverse().map(c=>'<small>'+c.toUpperCase()+'</small>').join('')+'</div>').join('')+'</div><div class="tray">'+btn('undo',g.pair('Lift last piece back','放回最後一塊'))+'</div>';}
    listen(a=>{if(a==='hear')return g.speak(w);if(a==='undo'){if(picks.length){const i=picks.pop();stacks[i].push(w[picks.length]);}draw();return;}const i=+a;
      if(stacks[i].at(-1)!==w[picks.length]){g.note('Listen for the next letter. You can return a piece.','再聽一次，找下一個字母；也可以把上一塊放回去。');return;}
      stacks[i].pop();picks.push(i);draw();if(picks.length===w.length)g.win();});draw();
  });
  add('three-suns',['Three Suns','三陽連線'],'🌞',
    ['Earn a sun by matching its clue, then drop it into a column. Line up three before the clouds do.','認出線索的字，拿到太陽棋子，再選欄落子。搶先把三顆連成線。'],g=>{
    const {board,btn,clue,listen}=table(g),cells=Array(16).fill(0);
    let current=g.word,opts=[],charged=false,ended=false;
    const ask=()=>{opts=g.shuffle([current,...g.shuffle(g.words.filter(v=>v!==current)).slice(0,2)]);charged=false;};ask();
    const drop=(col)=>{for(let y=3;y>=0;y--)if(!cells[y*4+col])return y*4+col;return -1;};
    function three(player){return cells.some((v,i)=>v===player&&[[1,0],[0,1],[1,1],[-1,1]].some(([dx,dy])=>{const x=i%4,y=i>>2;return x+2*dx>=0&&x+2*dx<4&&y+2*dy<4&&cells[(y+dy)*4+x+dx]===player&&cells[(y+2*dy)*4+x+2*dx]===player;}));}
    function draw(){board.innerHTML=clue(current)+'<div class="tray">'+(charged?g.pair('Choose a column for your sun.','選一欄放太陽。'):opts.map((w,i)=>btn('word'+i,w.word)).join(''))+'</div><div class="dropboard">'+[0,1,2,3].map(i=>btn('col'+i,'↓ '+(i+1),'ink')).join('')+cells.map(v=>'<span class="port '+(['','sun','cloud'][v])+'">'+['·','☀','☁'][v]+'</span>').join('')+'</div>';}
    listen(a=>{if(ended)return;if(a.startsWith('word')){if(opts[+a.slice(4)].word!==current.word){g.note('Read the clue and try another word.','看看線索，再選一個字。');return;}charged=true;draw();return;}
      if(!charged){g.note('Earn a sun first.','先認出正確的字來拿太陽。');return;}const i=drop(+a.slice(3));if(i<0)return;cells[i]=1;
      if(three(1)){draw();g.win();return;}const free=g.shuffle([0,1,2,3]).map(drop).filter(v=>v>=0);
      if(free.length){const threat=free.find(i=>{cells[i]=2;const yes=three(2);cells[i]=0;return yes;});cells[threat??free[0]]=2;}
      if(three(2)||cells.every(Boolean)){ended=true;draw();g.note('Clouds closed the sky. Restart this round to play again.','雲朵擋住了，按「本回合重來」再挑戰。');return;}
      current=g.pick(g.words.filter(v=>v!==current));ask();draw();});draw();
  });
  add('letter-dice',['Letter Dice','字母骰盅'],'🎲',
    ['Keep a die for the next letter. Shake the rest to find the missing letters.','留下能接在後面的字母骰，重搖其餘骰子，把單字湊齊。'],g=>{
    const {board,btn,clue,ear,listen}=table(g),w=g.word.word;let n=0,dice=[];
    function roll(){const rest=w.slice(n);dice=g.shuffle([rest[0],rest[1]||g.pick([...w]),g.pick([...w]),g.pick([...'aeiourst']),g.pick([...w])]);}
    function draw(){board.innerHTML=clue(g.word)+'<div class="tray">'+ear(g.word)+'</div><div class="rail">'+[...w].map((c,i)=>'<span class="seal">'+(i<n?c.toUpperCase():'·')+'</span>').join('')+'</div><div class="tray">'+dice.map((c,i)=>c?btn(i,'⚄ '+c.toUpperCase()):'<span>·</span>').join('')+'</div><div class="tray">'+btn('shake','🎲 '+g.pair('Shake remaining dice','重搖骰盅'),'ink')+'</div>';}
    listen(a=>{if(a==='hear')return g.speak(w);if(a==='shake'){roll();draw();return;}if(dice[+a]!==w[n]){g.note('Keep a die that comes next, or shake.','找下一個需要的字母，或重搖。');return;}dice[+a]='';n++;draw();if(n===w.length)g.win();});roll();draw();
  });
})();
