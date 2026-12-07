(() => {
  'use strict';

  const add=(id,title,icon,help,start)=>Arcade.add({id,title,area:'table',icon,help,start});
  function table(g){
    const board=document.createElement('div');
    board.className='tb-board';
    g.stage.append(board);
    const btn=(action,text,style='',disabled=false)=>'<button type="button" data-do="'+action+'" class="'+style+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
    const clue=w=>'<p class="stage-sign">'+g.pair(w.definition,w.zh)+'</p>';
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
      const pool=g.shuffle([...new Set(g.words.flatMap(w=>[...w.word]))]).filter(c=>c!==part[0]);
      const options=g.shuffle([part,pool[0]+part.slice(1),pool[1]+part.slice(1)]);
      faces.push(options);solution.push(options.indexOf(part));
    }
    const rings=solution.slice(),past=[],limit=count+2;
    let marks=null;
    function twist(i,step){
      rings[i]=(rings[i]+step+3)%3;
      const next=i+direction;
      if(next>=0&&next<count)rings[next]=(rings[next]-step+3)%3;
    }
    g.shuffle(rings.map((_,i)=>i)).forEach(i=>twist(i,g.pick([-1,1])));
    function draw(){
      const dials=faces.map((fs,i)=>{
        const j=i+direction,neighbor=j>=0&&j<count?g.pair('Moves dial '+(j+1),'連動第 '+(j+1)+' 盤'):g.pair('Independent','獨立字盤');
        return '<div class="tb-dial"><small>'+g.pair('Dial '+(i+1),'第 '+(i+1)+' 盤')+'</small><b class="seal '+(marks?(marks[i]?'tm-ok':'tm-near'):'')+'">'+fs[rings[i]].toUpperCase()+(marks?(marks[i]?' ✓':' ↻'):'')+'</b><div>'+btn('left-'+i,'↶ <span class="tb-sr">'+g.pair('Reverse dial '+(i+1),'倒轉第 '+(i+1)+' 盤')+'</span>','',past.length>=limit)+btn('right-'+i,'↷ <span class="tb-sr">'+g.pair('Advance dial '+(i+1),'正轉第 '+(i+1)+' 盤')+'</span>','',past.length>=limit)+'</div><small>'+neighbor+'</small></div>';
      });
      board.innerHTML=clue(g.word)+tray(ear())+stat('Turns left: '+(limit-past.length),'剩餘轉數：'+(limit-past.length))+'<div class="tb-dials">'+dials.join('')+'</div>'+tray(btn('undo',g.pair('Undo turn','退回一轉'),'',!past.length)+btn('test',g.pair('Test lock','試開鎖'),'ink'));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='test'){
        marks=rings.map((p,i)=>p===solution[i]);draw();
        if(marks.every(Boolean)){g.speak(word);g.win();}else g.note('✓ fits. Start at the end that no other dial moves.','✓ 表示正確。先處理不會被其他盤帶動的那一端。');
        return;
      }
      if(a==='undo'){const [i,d]=past.pop();twist(i,-d);}
      else{const [key,n]=a.split('-'),i=Number(n),d=key==='left'?-1:1;twist(i,d);past.push([i,d]);}
      marks=null;draw();if(past.length===limit)g.note('Test this code or undo a turn.','可以試開鎖，或退回一步重新調整。');
    });draw();
  });

  add('domino-ferry',['Domino Ferry','字義骨牌渡口'],'🁫',
    ['Reach the harbor with a stamp and enough fuel. Choose a ticket whose departure word matches your dock clue.',
     '先收集郵戳，再帶著足夠的燃料抵港。船票的出發單字要符合碼頭線索。'],g=>{
    const {board,btn,tray,clue,stat,listen}=table(g);
    const ports=[...g.shuffle(g.words.filter(w=>w.word!==g.word.word)).slice(0,5),g.word];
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
      const tiles=edges.map(([from,to,cost],i)=>btn('tile-'+i,'<b>'+ports[from].word+' → '+ports[to].word+'</b><small>⛽ '+cost+(stamped(to)?' · '+g.pair('Stamp','郵戳'):'')+'</small>','domino'));
      board.innerHTML=clue(ports[dock])+tray(btn('listen','🔊 '+g.pair('Hear dock clue','聽碼頭線索')))+stat('Fuel '+fuel+' / '+tank+' · '+(stamp?'Stamp aboard':'Collect a stamp')+' · Harbor: '+g.word.word,'燃料 '+fuel+' / '+tank+'・'+(stamp?'已有郵戳':'需取得郵戳')+'・終點：'+g.word.word)+'<div class="rail">⚓ '+(path.length?path.map(s=>ports[s.dock].word).join(' → ')+' → ':'')+g.pair('This dock','目前碼頭')+'</div><div class="tb-tickets">'+tiles.join('')+'</div>'+tray(btn('undo',g.pair('Sail back one stop','退回上一港'),'',!path.length));
    }
    listen(a=>{
      if(a==='listen')return g.speak(ports[dock].definition);
      if(a==='undo'){const prev=path.pop();({dock,fuel,stamp}=prev);draw();return;}
      const [from,to,cost]=edges[Number(a.slice(5))];
      if(from!==dock){g.note('That ticket leaves a different dock. Match the departure word to the clue.','這張票從別的碼頭出發。請把出發單字和線索配對。');return;}
      if(to===5&&!stamp){g.note('The harbor needs a stamp. Sail back and visit a stamp dock.','進港要有郵戳。退回上一港，改走有郵戳的路線。');return;}
      if(cost>fuel){g.note('Not enough fuel for this crossing. Sail back to recover your fare.','燃料不足。退回上一港可拿回船資，再改走較省的路。');return;}
      path.push({dock,fuel,stamp});dock=to;fuel-=cost;stamp=stamp||stamped(to);g.speak(ports[to].word);draw();if(to===5)g.win();
    });draw();
  });

  add('letter-foundry',['Letter Foundry','鑄字工廠'],'🏭',
    ['Cast the word from the tops of three stacks. Select a piece, then cast it or move it to another stack. Each correct cast cools the crane.',
     '從三疊頂端依序鑄出單字。選取字塊後可鑄字或移到另一疊；每鑄對一個字母，吊車就會冷卻。'],g=>{
    const {board,btn,clue,ear,tray,stat,context,listen}=table(g),word=g.word.word;
    const stacks=[[],[],[]],size=g.round===1?2:3,order=g.shuffle([0,1,2]),groups=[];
    for(let i=0;i<word.length;i+=size)groups.push([...word.slice(i,i+size)]);
    for(let i=groups.length-1;i>=0;i--){
      const block=groups[i];if(g.round===3&&block.length===3)[block[1],block[2]]=[block[2],block[1]];
      stacks[order[i%2]].push(...block);
    }
    const past=[],limit=g.round===3?2:3;
    let n=0,heat=0,sel=null;
    function draw(){
      const racks=stacks.map((s,i)=>'<div class="tb-rack '+(sel===i?'picked':'')+'"><b>'+g.pair('Stack '+(i+1),'第 '+(i+1)+' 疊')+'</b><div class="tb-pieces">'+[...s].reverse().map((c,j)=>'<span class="'+(j?'':'top-piece')+'">'+c.toUpperCase()+'</span>').join('')+'</div>'+btn('pick-'+i,(sel===i?g.pair('Selected','已選取'):g.pair('Lift','吊起'))+context('from stack '+(i+1),'第 '+(i+1)+' 疊的頂塊'),'',!s.length)+btn('place-'+i,g.pair('Move here','放到這裡')+context('on stack '+(i+1),'第 '+(i+1)+' 疊'),'',sel===null||i===sel)+'</div>');
      board.innerHTML=clue(g.word)+tray(ear())+'<div class="rail"><strong>'+word.slice(0,n).toUpperCase()+'</strong>'+'□ '.repeat(word.length-n)+'</div>'+stat('Transfers before cooling: '+(limit-heat),'冷卻前還可移疊 '+(limit-heat)+' 次')+'<div class="tb-racks">'+racks.join('')+'</div>'+tray(btn('cast',g.pair('Cast selected letter','鑄入選取的字母'),'ink',sel===null)+btn('undo',g.pair('Undo last action','退回上一步'),'',!past.length));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='undo'){const prev=past.pop();prev.stacks.forEach((s,i)=>stacks[i]=s);n=prev.n;heat=prev.heat;sel=null;draw();return;}
      const [op,num]=a.split('-'),i=Number(num);
      if(op==='pick'){sel=sel===i?null:i;draw();return;}
      if(op==='cast'&&stacks[sel].at(-1)!==word[n]){g.note('That letter does not fit yet. Park it or select a different stack.','這個字母還接不上。先暫放到別疊，或從另一疊吊字。');return;}
      if(op==='place'&&heat>=limit){g.note('Crane too hot. Cast a letter to cool it, or undo a move.','吊車過熱。鑄對字母來冷卻，或退回一步。');return;}
      past.push({stacks:stacks.map(s=>[...s]),n,heat});
      const c=stacks[sel].pop();sel=null;
      if(op==='cast'){n++;heat=0;}else{stacks[i].push(c);heat++;}
      draw();if(n===word.length){g.speak(word);g.win();}
    });draw();
  });

  add('three-suns',['Three Suns','三陽連線'],'🌞',
    ['Match a clue for a sun, then drop it to make three in a row before the clouds. A gust removes an exposed cloud.',
     '認出單字以取得太陽，再選欄落子。搶先連成三顆；陣風能吹走欄頂的雲。'],g=>{
    const {board,btn,clue,tray,stat,listen}=table(g),cells=Array(16).fill(0);
    const seed=g.shuffle([0,1,2,3]),lines=[];
    for(let i=0;i<16;i++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
      const x=i%4+2*dx,y=(i>>2)+2*dy;
      if(x>=0&&x<4&&y<4)lines.push([i,i+4*dy+dx,i+8*dy+2*dx]);
    }
    let current,opts,charged,wind,aim,ended;
    function ask(w){current=w;opts=g.shuffle([w,...g.shuffle(g.words.filter(other=>other.word!==w.word)).slice(0,2)]);charged=false;aim=false;}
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
        if(opts[i].word!==current.word){g.note('Try the word that fits this clue.','再找找符合這個意思的單字。');return;}
        charged=true;g.speak(current.word);draw();return;
      }
      if(aim){cells[top(i)]=0;wind--;aim=false;draw();g.note('Cloud cleared. Now place your sun.','雲吹走了。現在可以放太陽。');return;}
      cells[drop(i)]=1;
      if(three(1)){draw();g.win();return;}
      const reply=cloudMove();if(reply>=0)cells[reply]=2;
      if(three(2)||legal().length===0){ended=true;draw();g.note('Study the final board, then try a rematch.','看看最後一盤，再來一場。');return;}
      ask(g.pick(g.words.filter(w=>w.word!==current.word)));draw();
    });reset();draw();
  });

  add('letter-dice',['Letter Dice','字母骰盅'],'🎲',
    ['Collect the letters in order over several hands. Lock dice you need later. Each shake turns every unlocked die to its next face.',
     '分幾手依序收集單字的字母。可以鎖住稍後會用的骰子；每次搖動，所有未鎖的骰子就翻到下一面。'],g=>{
    const {board,btn,ear,clue,tray,stat,context,listen}=table(g),word=g.word.word,capacity=g.round+1;
    let base=0,picked=0,dice=[],turns=0;
    function deal(){
      const pack=[...word.slice(base,base+capacity)],other=[...'abcdefghijklmnopqrstuvwxyz'].filter(c=>!pack.includes(c));
      const steps=g.shuffle([0,1,2,3]);
      dice=g.shuffle(pack.map((c,i)=>{
        const faces=g.shuffle(other).slice(0,3);faces.splice(steps[i],0,c);
        return {faces,face:0,locked:false,used:false};
      }));turns=0;
    }
    function resetHand(){dice.forEach(d=>{d.face=0;d.locked=false;d.used=false;});picked=0;turns=0;}
    function draw(){
      const n=base+picked,tiles=dice.map((d,i)=>{
        if(d.used)return '<div class="tb-die tb-used">✓</div>';
        return '<div class="tb-die '+(d.locked?'picked':'')+'"><b>'+d.faces[d.face].toUpperCase()+'</b><small>'+g.pair('Next face: '+d.faces[(d.face+1)%4].toUpperCase(),'下一面：'+d.faces[(d.face+1)%4].toUpperCase())+'</small>'+
          btn('take-'+i,g.pair('Collect','收下')+context('die '+(i+1)+', '+d.faces[d.face],'第 '+(i+1)+' 顆骰子，字母 '+d.faces[d.face]))+btn('hold-'+i,(d.locked?g.pair('Unlock','解鎖'):g.pair('Lock','鎖住'))+context('die '+(i+1),'第 '+(i+1)+' 顆骰子'))+'</div>';
      });
      board.innerHTML=clue(g.word)+tray(ear())+'<div class="rail">'+[...word].map((c,i)=>'<span class="seal '+(i===n?'tb-cursor':'')+'">'+(i<n?c.toUpperCase():'·')+'</span>').join('')+'</div>'+
        stat('Hand '+(1+Math.floor(base/capacity))+' · Shakes left: '+(3-turns),'第 '+(1+Math.floor(base/capacity))+' 手・剩餘搖骰次數：'+(3-turns))+'<div class="tb-dice">'+tiles.join('')+'</div>'+
        tray(btn('shake',g.pair('Shake unlocked dice','搖動未鎖的骰子'),'ink',turns===3||dice.every(d=>d.used||d.locked))+btn('recast',g.pair('Retry this hand','重來這一手'),'',!turns&&!picked&&!dice.some(d=>d.locked)));
    }
    listen(a=>{
      if(a==='hear')return g.speak(word);
      if(a==='recast'){resetHand();draw();return;}
      if(a==='shake'){
        turns++;dice.forEach(d=>{if(!d.used&&!d.locked)d.face=(d.face+1)%4;});draw();
        if(turns===3)g.note('Last faces. Collect your saved letters, or retry this hand.','這是最後一面。收下保留的字母，或只重來這一手。');return;
      }
      const [op,num]=a.split('-'),d=dice[Number(num)];
      if(op==='hold'){d.locked=!d.locked;draw();return;}
      if(d.faces[d.face]!==word[base+picked]){g.note('That is not the next letter. You can lock it for later.','這不是下一個字母。若稍後會用到，可以先鎖住。');return;}
      d.used=true;picked++;
      if(base+picked===word.length){draw();g.speak(word);g.win();return;}
      if(picked===dice.length){base+=picked;picked=0;deal();g.note('Hand complete. Read the new dice before shaking.','這一手完成了。先看看新骰面，再決定是否搖動。');}
      draw();
    });deal();draw();
  });
})();
