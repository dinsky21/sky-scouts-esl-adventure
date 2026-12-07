(() => {
  'use strict';

  const add=(id,title,icon,help,start)=>Arcade.add({id,title,area:'table',icon,help,start});
  const alternateLetters={a:'eou',b:'pd',c:'ks',d:'tb',e:'ia',f:'vp',g:'jk',h:'wf',i:'ey',j:'gz',k:'cg',l:'rn',m:'nw',n:'ml',o:'ua',p:'bf',q:'kg',r:'lw',s:'cz',t:'dk',u:'oa',v:'fb',w:'vr',x:'sz',y:'ie',z:'sj'};
  // All exam examples contain the exact target as a whole word.
  const sentence=w=>w.example.replace(new RegExp('\\b'+w.word+'\\b','gi'),'_____');
  function table(g){
    const board=document.createElement('div');
    board.className='tb-board';
    g.stage.append(board);
    const btn=(action,text,style='',disabled=false)=>'<button type="button" data-do="'+action+'" class="'+style+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
    const clue=w=>'<div class="stage-sign"><p class="tb-sentence" lang="en">'+sentence(w)+'</p><p class="tb-meaning">'+g.pair(w.definition,w.zh)+'</p></div>';
    const ear=()=>btn('hear','🔊 '+g.pair('Hear word','聽單字'));
    const tray=items=>'<div class="tray">'+items+'</div>';
    const stat=(en,zh)=>'<p class="tb-stat">'+g.pair(en,zh)+'</p>';
    const context=(en,zh)=>'<span class="tb-sr"> '+g.pair(en,zh)+'</span>';
    function listen(fn){
      g.on(board,'click',e=>{
        const b=e.target.closest('[data-do]');
        if(!b||b.disabled||!g.alive())return;
        const action=b.dataset.do,restoreFocus=e.detail===0&&document.activeElement===b;
        fn(action);
        if(restoreFocus&&!b.isConnected&&g.alive()){
          const target=board.querySelector('[data-do="'+action+'"]:enabled')||board.querySelector('button:enabled');
          target?.focus({preventScroll:true});
        }
      });
    }
    return {board,btn,clue,ear,tray,stat,context,listen};
  }

  add('word-vault',['Letter Vault','字母密碼鎖'],'🔐',
    ['Turn the dials to spell the clue. Each dial also turns its neighbor. Test the lock before your turns run out.',
     '轉動字盤拼出線索單字。每次也會帶動相鄰的字盤，趁轉數用完前試開鎖。'],g=>{
    const {board,btn,clue,ear,tray,stat,listen}=table(g),word=g.word.word;
    const count=Math.min(word.length,g.round+2),direction=g.round===2?-1:1;
    const faces=[],solution=[];
    for(let i=0;i<count;i++){
      const part=word.slice(Math.floor(i*word.length/count),Math.floor((i+1)*word.length/count));
      const bank=new Set();
      for(const w of g.words){
        for(let j=0;j<=w.word.length-part.length;j++)bank.add(w.word.slice(j,j+part.length));
      }
      bank.delete(part);
      const chunks=g.shuffle([...bank]);
      const similar=chunks.filter(c=>c[0]===part[0]||c.at(-1)===part.at(-1));
      const alternatives=[...new Set([...similar,...chunks])].slice(0,2);
      const options=g.shuffle([part,...alternatives]);
      faces.push(options);solution.push(options.indexOf(part));
    }
    const rings=solution.slice(),past=[],limit=count+2;
    let marks=null,scanned=false,tests=3;
    function twist(i,step){
      rings[i]=(rings[i]+step+3)%3;
      const next=i+direction;
      if(next>=0&&next<count)rings[next]=(rings[next]-step+3)%3;
    }
    function scramble(){
      rings.splice(0,rings.length,...solution);past.length=0;marks=null;scanned=false;tests=3;
      const directions=g.shuffle([-1,1,...Array.from({length:count-2},()=>g.pick([-1,0,1]))]);
      directions.forEach((step,i)=>twist(i,step));
    }
    scramble();
    function draw(){
      const dials=faces.map((fs,i)=>{
        const j=i+direction,neighbor=j>=0&&j<count?g.pair('Moves dial '+(j+1),'連動第 '+(j+1)+' 盤'):g.pair('Independent','獨立字盤');
        return '<div class="tb-dial"><small>'+g.pair('Dial '+(i+1),'第 '+(i+1)+' 盤')+'</small><b class="seal '+(marks?(marks[i]?'tm-ok':'tm-near'):'')+'">'+fs[rings[i]].toUpperCase()+(marks?(marks[i]?' ✓':' ↻'):'')+'</b><div>'+btn('left-'+i,'↶ <span class="tb-sr">'+g.pair('Reverse dial '+(i+1),'倒轉第 '+(i+1)+' 盤')+'</span>','',past.length>=limit)+btn('right-'+i,'↷ <span class="tb-sr">'+g.pair('Advance dial '+(i+1),'正轉第 '+(i+1)+' 盤')+'</span>','',past.length>=limit)+'</div><small>'+neighbor+'</small></div>';
      });
      board.innerHTML=clue(g.word)+tray(ear())+stat('Turns left: '+(limit-past.length)+' · Tests left: '+tests,'剩餘轉數：'+(limit-past.length)+'・剩餘試鎖：'+tests+' 次')+'<div class="tb-dials">'+dials.join('')+'</div>'+tray(btn('undo',g.pair('Undo turn','退回一轉'),'',!past.length)+btn('scan',g.pair('Scan dials once','掃描字盤一次'),'',scanned)+btn('test',g.pair('Test lock','試開鎖'),'ink'));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='scan'){
        scanned=true;marks=rings.map((p,i)=>p===solution[i]);draw();
        g.note('✓ fits here. Use the sentence and sound for the other chunks.','✓ 代表這一節正確。用例句和發音找出其他字塊。');return;
      }
      if(a==='test'){
        if(rings.every((p,i)=>p===solution[i])){g.speak(word);g.win();}
        else if(--tests===0){
          scramble();draw();g.note('The dials reset after three misses. The missing word is still the same.','三次試鎖未成功，字盤已重新排列；例句缺少的單字沒變。');
        }else{
          draw();g.note('The whole code must fit the missing word. Listen, or use your one scan.','整組密碼要拼出句中缺少的單字。可再聽發音，或使用一次掃描。');
        }
        return;
      }
      if(a==='undo'){const [i,d]=past.pop();twist(i,-d);}
      else{const [key,n]=a.split('-'),i=Number(n),d=key==='left'?-1:1;twist(i,d);past.push([i,d]);}
      marks=null;draw();if(past.length===limit)g.note('Test this code or undo a turn.','可以試開鎖，或退回一步重新調整。');
    });draw();
  });

  add('domino-ferry',['Domino Ferry','字義骨牌渡口'],'🁫',
    ['Reach the harbor with a stamp and enough fuel. Match your dock clue to the departure word; the ticket’s sentence describes your next stop.',
     '先收集郵戳，再帶著足夠的燃料抵港。從碼頭線索找出船票的出發單字；票上的英文句子提示下一站。'],g=>{
    const {board,btn,tray,clue,stat,listen}=table(g);
    const ports=[g.word,...g.shuffle(g.words.filter(w=>w.word!==g.word.word)).slice(0,5)];
    const first=g.pick([1,2]),other=3-first,stampPort=g.pick([3,4]),plain=7-stampPort;
    const prices=g.round===1?[1,1,2]:g.round===2?[2,1,1]:[1,2,1];
    const spend=prices.reduce((a,b)=>a+b,0),tank=spend+(g.round===1?1:0);
    const edges=g.shuffle([[0,first,prices[0]],[0,other,prices[0]],
      [first,plain,prices[1]],[first,stampPort,prices[1]+1],
      [other,stampPort,prices[1]],[other,plain,prices[1]],
      [first,other,1],[other,first,1],[plain,5,prices[2]],[stampPort,5,prices[2]]]);
    const stamped=p=>p===first||p===stampPort;
    let dock=0,fuel=tank,stamp=false;const path=[];
    function draw(){
      const tiles=edges.map(([from,to,cost],i)=>btn('tile-'+i,'<b lang="en">'+ports[from].word+'</b><span class="tb-ticket-clue">'+(to===5?'⚓ ':'→ ')+'<span lang="en">'+sentence(ports[to])+'</span></span><small>⛽ '+cost+(stamped(to)?' · '+g.pair('Stamp','郵戳'):'')+'</small>','domino'));
      const stops=path.filter(hop=>hop.sailed).map(hop=>ports[hop.dock].word);
      board.innerHTML=clue(ports[dock])+tray(btn('listen','🔊 '+g.pair('Hear dock clue','聽碼頭線索')))+stat('Fuel '+fuel+' / '+tank+' · '+(stamp?'Stamp aboard':'Collect a stamp'),'燃料 '+fuel+' / '+tank+'・'+(stamp?'已有郵戳':'需取得郵戳'))+'<div class="rail">⚓ '+(stops.length?stops.join(' → ')+' → ':'')+g.pair('This dock','目前碼頭')+'</div><div class="tb-tickets">'+tiles.join('')+'</div>'+tray(btn('undo',g.pair('Undo last move','退回上一步'),'',!path.length));
    }
    listen(a=>{
      if(a==='listen')return g.speak(ports[dock].definition);
      if(a==='undo'){const prev=path.pop();({dock,fuel,stamp}=prev);draw();return;}
      const [from,to,cost]=edges[Number(a.slice(5))];
      if(from!==dock){
        if(fuel){path.push({dock,fuel,stamp,sailed:false});fuel--;draw();}
        g.note('Wrong dock: the detour costs one fuel. Undo, then match the departure word to the clue.','走錯碼頭，繞路耗一格燃料。可退回，再選出符合線索的出發單字。');return;
      }
      if(to===5&&!stamp){g.note('The harbor needs a stamp. Sail back and visit a stamp dock.','進港要有郵戳。退回上一港，改走有郵戳的路線。');return;}
      if(cost>fuel){g.note('Not enough fuel for this crossing. Sail back to recover your fare.','燃料不足。退回上一港可拿回船資，再改走較省的路。');return;}
      path.push({dock,fuel,stamp,sailed:true});dock=to;fuel-=cost;stamp=stamp||stamped(to);draw();
      if(to===5){g.speak(g.word.example);g.win();}else g.speak(ports[to].definition);
    });draw();
  });

  add('letter-foundry',['Letter Foundry','鑄字工廠'],'🏭',
    ['Cast the missing word in order. Lift a top piece, flip a ↔ stamp to choose its letter, or move it aside. A correct cast cools the crane.',
     '依序鑄出例句缺少的字。吊起頂塊，遇到 ↔ 可以翻面選字母，也可先移到別疊。鑄對後吊車會冷卻。'],g=>{
    const {board,btn,clue,ear,tray,stat,context,listen}=table(g),word=g.word.word;
    const stacks=[[],[],[]],size=g.round===1?2:3,order=g.shuffle([0,1,2]),groups=[];
    const reverseSites=g.shuffle([...word].map((_,i)=>i)).slice(0,Math.min(word.length,g.round+1));
    const tiles=[...word].map((letter,i)=>{
      const twin=reverseSites.indexOf(i);
      if(twin<0)return {top:letter,back:null};
      const other=g.pick([...alternateLetters[letter]]);
      return twin===0||g.pick([false,true])?{top:other,back:letter}:{top:letter,back:other};
    });
    // At least one stamp must be flipped; an automatic unload cannot cast the order.
    if(tiles.map(t=>t.top).sort().join('')===[...word].sort().join('')){
      tiles.forEach((tile,i)=>{
        if(!tile.back)return;
        const shouldFlip=i===reverseSites[0]?tile.top===word[i]:tile.top!==word[i];
        if(shouldFlip)[tile.top,tile.back]=[tile.back,tile.top];
      });
    }
    for(let i=0;i<tiles.length;i+=size)groups.push(g.shuffle(tiles.slice(i,i+size)));
    for(let i=groups.length-1;i>=0;i--)stacks[order[i%2]].push(...groups[i]);
    const past=[],limit=g.round===3?2:3;
    let n=0,heat=0,sel=null;
    function draw(){
      const racks=stacks.map((s,i)=>'<div class="tb-rack '+(sel===i?'picked':'')+'"><b>'+g.pair('Stack '+(i+1),'第 '+(i+1)+' 疊')+'</b><div class="tb-pieces">'+[...s].reverse().map((c,j)=>'<span class="'+(j?'':'top-piece')+'">'+c.top.toUpperCase()+(c.back?'<i aria-hidden="true">↔</i>':'')+'</span>').join('')+'</div>'+btn('pick-'+i,(sel===i?g.pair('Selected','已選取'):g.pair('Lift','吊起'))+context('from stack '+(i+1),'第 '+(i+1)+' 疊的頂塊'),'',!s.length)+btn('place-'+i,g.pair('Move here','放到這裡')+context('on stack '+(i+1),'第 '+(i+1)+' 疊'),'',sel===null||i===sel)+'</div>');
      const lifted=sel===null?null:stacks[sel].at(-1);
      const flip=lifted?.back?btn('flip',g.pair('Flip '+lifted.top.toUpperCase()+' → '+lifted.back.toUpperCase(),'翻面 '+lifted.top.toUpperCase()+' → '+lifted.back.toUpperCase())):'';
      board.innerHTML=clue(g.word)+tray(ear())+'<div class="rail"><strong>'+word.slice(0,n).toUpperCase()+'</strong>'+'□ '.repeat(word.length-n)+'</div>'+stat('Transfers before cooling: '+(limit-heat),'冷卻前還可移疊 '+(limit-heat)+' 次')+'<div class="tb-racks">'+racks.join('')+'</div>'+tray(flip+btn('cast',g.pair('Cast selected letter','鑄入選取的字母'),'ink',sel===null)+btn('undo',g.pair('Undo last action','退回上一步'),'',!past.length));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='undo'){const prev=past.pop();prev.stacks.forEach((s,i)=>stacks[i]=s);n=prev.n;heat=prev.heat;sel=null;draw();return;}
      const [op,num]=a.split('-'),i=Number(num);
      if(op==='pick'){sel=sel===i?null:i;draw();return;}
      if(op==='flip'){
        const rack=stacks[sel],piece=rack.at(-1);
        if(piece.back){rack[rack.length-1]={top:piece.back,back:piece.top};draw();}
        return;
      }
      if(op==='cast'&&stacks[sel].at(-1).top!==word[n]){
        if(heat<limit){past.push({stacks:stacks.map(s=>[...s]),n,heat});heat++;draw();}
        g.note('That letter does not fit. A miscast heats the crane. Flip a stamp, undo, or try another stack.','字母接不上，誤鑄會使吊車升溫。可翻面、退回一步，或試另一疊。');return;
      }
      if(op==='place'&&heat>=limit){g.note('Crane too hot. Cast a letter to cool it, or undo a move.','吊車過熱。鑄對字母來冷卻，或退回一步。');return;}
      past.push({stacks:stacks.map(s=>[...s]),n,heat});
      const c=stacks[sel].pop();sel=null;
      if(op==='cast'){n++;heat=0;}else{stacks[i].push(c);heat++;}
      draw();if(n===word.length){g.speak(word);g.win();}
    });draw();
  });

  add('three-suns',['Three Suns','三陽連線'],'🌞',
    ['Choose the word that completes the sentence to earn a sun. A wrong word gives the clouds a turn. Make three in a row; a gust can clear a top cloud.',
     '選出例句缺少的單字取得太陽。選錯會輪到雲先走。搶先連成三顆；陣風能吹走欄頂的雲。'],g=>{
    const {board,btn,clue,tray,stat,listen}=table(g),cells=Array(16).fill(0);
    const seed=g.shuffle([0,1,2,3]),lines=[];
    for(let i=0;i<16;i++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
      const x=i%4+2*dx,y=(i>>2)+2*dy;
      if(x>=0&&x<4&&y<4)lines.push([i,i+4*dy+dx,i+8*dy+2*dx]);
    }
    let current,opts,charged,wind,aim,ended;
    const families=[
      ['glance','peek','spy','stare'],['decide','believe','trade','snatch'],
      ['cover','bury','escape','groom'],['friendship','relationship','lesson','story'],
      ['nature','habitat','journey','feast'],['proper','different','remarkable','restless','delicious','fond'],
      ['alive','adult','giant','different'],['fur','offspring','mammal','adult','habitat']
    ];
    function ask(w){
      current=w;
      const relatives=new Set(families.filter(f=>f.includes(w.word)).flat());
      const others=g.shuffle(g.words.filter(other=>other.word!==w.word));
      const nearest=others.filter(other=>relatives.has(other.word)).slice(0,g.round===1?1:2);
      opts=g.shuffle([w,...[...new Set([...nearest,...others])].slice(0,2)]);
      charged=false;aim=false;
    }
    function reset(){cells.fill(0);if(g.round>1){cells[12+seed[0]]=1;cells[12+seed[1]]=2;}if(g.round===3)cells[12+seed[2]]=2;wind=g.round===1?2:1;ended=false;ask(g.word);}
    function drop(c){for(let i=c+12;i>=0;i-=4)if(!cells[i])return i;return -1;}
    function top(c){for(let i=c;i<16;i+=4)if(cells[i])return i;return -1;}
    const three=p=>lines.some(line=>line.every(i=>cells[i]===p));
    const legal=()=>[0,1,2,3].map(drop).filter(i=>i>=0);
    function threats(p){return legal().filter(i=>{cells[i]=p;const win=three(p);cells[i]=0;return win;});}
    function cloudMove(){
      const free=legal(),take=threats(2),block=threats(1);
      if(take.length)return g.pick(take);
      if(block.length)return g.pick(block);
      let best=-Infinity,choices=[];
      for(const i of free){
        cells[i]=2;
        const forks=threats(2).length;
        let value=forks*(g.round+1)-threats(1).length*8;
        if(g.round>1)value+=lines.filter(line=>line.includes(i)&&!line.some(j=>cells[j]===1)).length*.3;
        cells[i]=0;
        if(value>best){best=value;choices=[i];}else if(value===best)choices.push(i);
      }
      return choices.length?g.pick(choices):-1;
    }
    function cloudTurn(){
      const reply=cloudMove();
      if(reply>=0)cells[reply]=2;
      if(three(2)||legal().length===0)ended=true;
    }
    function draw(){
      const column=c=>btn('col-'+c,(aim?'🌬 ':'↓ ')+(c+1)+'<span class="tb-sr">'+g.pair('Column '+(c+1),'第 '+(c+1)+' 欄')+'</span>','ink',ended||!charged||(aim?cells[top(c)]!==2:drop(c)<0));
      board.innerHTML=clue(current)+tray(btn('hear','🔊 '+g.pair('Hear clue','聽線索')))+tray(ended?g.pair('Clouds closed the sky. Try a different opening.','雲朵封住了天空。再試一次，換個開局。'):charged?g.pair(aim?'Choose a column topped by a cloud.':'Choose a column for your sun.',aim?'選擇頂端有雲的欄。':'選一欄放入太陽。'):opts.map((w,i)=>btn('word-'+i,w.word)).join(''))+
        '<div class="dropboard">'+[0,1,2,3].map(column).join('')+cells.map(v=>'<span class="port '+(['','sun','cloud'][v])+'">'+['·','☀','☁'][v]+'</span>').join('')+'</div>'+stat('Gusts left: '+wind,'剩餘陣風：'+wind)+tray(ended?btn('rematch',g.pair('Rematch','同盤再戰'),'ink'):btn('wind',aim?g.pair('Keep the gust','保留陣風'):g.pair('Use a gust','使用陣風'),'',!wind||!charged||![0,1,2,3].some(c=>cells[top(c)]===2)));
    }
    listen(a=>{
      if(a==='hear')return g.speak(current.definition);
      if(a==='rematch'){reset();draw();return;}
      if(a==='wind'){aim=!aim;draw();return;}
      const [op,value]=a.split('-'),i=Number(value);
      if(op==='word'){
        if(opts[i].word!==current.word){
          const miss=opts[i];opts=opts.filter(w=>w!==miss);cloudTurn();draw();
          g.note('Cloud took a turn. '+miss.word+' means '+miss.definition,'雲先走了一步。'+miss.word+' 是「'+miss.zh+'」。');return;
        }
        charged=true;g.speak(current.word);draw();return;
      }
      if(aim){cells[top(i)]=0;wind--;aim=false;draw();g.note('Cloud cleared. Now place your sun.','雲吹走了。現在可以放太陽。');return;}
      cells[drop(i)]=1;
      if(three(1)){draw();g.win();return;}
      cloudTurn();
      if(ended){draw();g.note('Study the final board, then try a rematch.','看看最後一盤，再來一場。');return;}
      ask(g.pick(g.words.filter(w=>w.word!==current.word)));draw();
    });reset();draw();
  });

  add('letter-dice',['Letter Dice','字母骰盅'],'🎲',
    ['Build the missing word one hand at a time. Lock letters you will need later. A wrong pick freezes that die until the next shake.',
     '分幾手拼出句中缺少的單字。鎖住稍後需要的字母；選錯的骰子要到下一次搖動後才能再用。'],g=>{
    const {board,btn,ear,clue,tray,stat,context,listen}=table(g),word=g.word.word,capacity=g.round+1;
    let base=0,picked=0,dice=[],turns=0;
    function deal(){
      const pack=[...word.slice(base,base+capacity)],other=[...'abcdefghijklmnopqrstuvwxyz'].filter(c=>!pack.includes(c));
      const steps=g.shuffle([0,1,2,3]);
      if(base===0){
        // A later letter starts face-up. It will not come around again in three shakes.
        const future=pack.map((c,i)=>c===pack[0]?-1:i).filter(i=>i>=0);
        if(future.length){const hold=g.pick(future),zero=steps.indexOf(0);[steps[hold],steps[zero]]=[steps[zero],steps[hold]];}
      }
      dice=g.shuffle(pack.map((c,i)=>{
        const neighbors=g.shuffle([...alternateLetters[c]].filter(letter=>other.includes(letter)));
        const faces=g.shuffle([...new Set([...neighbors,...g.shuffle(other)])].slice(0,3));faces.splice(steps[i],0,c);
        return {faces,face:0,locked:false,used:false,cooling:false};
      }));turns=0;
    }
    function resetHand(){dice.forEach(d=>{d.face=0;d.locked=false;d.used=false;d.cooling=false;});picked=0;turns=0;}
    function draw(){
      const n=base+picked,tiles=dice.map((d,i)=>{
        if(d.used)return '<div class="tb-die tb-used">✓</div>';
        return '<div class="tb-die '+(d.cooling?'tb-cooling':d.locked?'picked':'')+'"><b>'+d.faces[d.face].toUpperCase()+'</b><small>'+(d.cooling?g.pair('Cooling until a shake','搖骰後可取用'):g.pair('Next face: '+d.faces[(d.face+1)%4].toUpperCase(),'下一面：'+d.faces[(d.face+1)%4].toUpperCase()))+'</small>'+
          btn('take-'+i,g.pair('Collect','收下')+context('die '+(i+1)+', '+d.faces[d.face],'第 '+(i+1)+' 顆骰子，字母 '+d.faces[d.face]),'',d.cooling)+btn('hold-'+i,(d.locked?g.pair('Unlock','解鎖'):g.pair('Lock','鎖住'))+context('die '+(i+1),'第 '+(i+1)+' 顆骰子'),'',d.cooling)+'</div>';
      });
      board.innerHTML=clue(g.word)+tray(ear())+'<div class="rail">'+[...word].map((c,i)=>'<span class="seal '+(i===n?'tb-cursor':'')+'">'+(i<n?c.toUpperCase():'·')+'</span>').join('')+'</div>'+
        stat('Hand '+(1+Math.floor(base/capacity))+' · Shakes left: '+(3-turns),'第 '+(1+Math.floor(base/capacity))+' 手・剩餘搖骰次數：'+(3-turns))+'<div class="tb-dice">'+tiles.join('')+'</div>'+
        tray(btn('shake',g.pair('Shake unlocked dice','搖動未鎖的骰子'),'ink',turns===3||dice.every(d=>d.used||d.locked))+btn('recast',g.pair('Retry this hand','重來這一手'),'',!turns&&!picked&&!dice.some(d=>d.locked||d.cooling)));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='recast'){resetHand();draw();return;}
      if(a==='shake'){
        turns++;dice.forEach(d=>{if(!d.used&&!d.locked){d.face=(d.face+1)%4;d.cooling=false;}});draw();
        if(turns===3)g.note('Last faces. Collect your saved letters, or retry this hand.','這是最後一面。收下保留的字母，或只重來這一手。');return;
      }
      const [op,num]=a.split('-'),d=dice[Number(num)];
      if(op==='hold'){d.locked=!d.locked;draw();return;}
      if(d.faces[d.face]!==word[base+picked]){
        d.cooling=true;d.locked=false;draw();
        g.note('That letter does not fit. This die cools until your next shake.','這個字母接不上。這顆骰子暫時冷卻，搖骰後才可再用。');return;
      }
      d.used=true;picked++;
      if(base+picked===word.length){draw();g.speak(word);g.win();return;}
      if(picked===dice.length){base+=picked;picked=0;deal();g.note('Hand complete. Read the new dice before shaking.','這一手完成了。先看看新骰面，再決定是否搖動。');}
      draw();
    });deal();draw();
  });
})();
