(() => {
  'use strict';
  const names={
    'crate-trail':['Cargo Coves','港口推箱','📦','Push crates onto every gold landing pad.','把箱子推到全部金色停機坪上。'],
    'sky-mosaic':['Balloon Mosaic','熱氣球拼圖','🎈','Slide tiles into the gap to restore the picture.','把滑塊移進空格，還原完整的圖片。'],
    'spring-pipes':['Spring Works','山泉水道','💧','Rotate pipes to guide the spring to the flag.','轉動水管，把山泉引到旗子。'],
    'mirror-beam':['Prism Post','稜鏡燈塔','🪞','Turn the mirrors to light the crystal.','轉動鏡子，把光束引到水晶。'],
    'word-trail':['Letter Thicket','森林找字','🔎','Listen and join the two ends of the hidden word.','聽單字，選出藏在字陣裡的起點和終點。'],
    'quilt-pack':['Patchwork Camp','營地拼布','🧩','Turn the pieces to fill the blanket without gaps.','旋轉拼片，把整張野餐墊鋪滿。'],
    'island-bridges':['Island Bridges','群島數橋','🌉','Build bridges to match every island number.','連接所有小島，讓橋數符合島上的數字。'],
    'pixel-picross':['Pixel Postcard','像素數織','🟪','Use the row and column clues to uncover a picture.','看橫列和直行數字，塗出隱藏圖案。'],
    'key-maze':['Lighthouse Keys','燈塔鑰匙','🗝️','Find the brass key, unlock the gate, and reach the light.','拿到黃銅鑰匙，通過大門，到達燈塔。']
  };
  function el(tag,cls=''){
    const n=document.createElement(tag);if(cls)n.className=cls;return n;
  }
  const dirs=[[-1,0],[0,1],[1,0],[0,-1]];
  const inBounds=(r,c,rows,cols)=>r>=0&&r<rows&&c>=0&&c<cols;
  const variant=g=>(Math.max(1,Number(g.round)||1)-1)%3;
  function order(g,list){return g.shuffle([...list]);}
  function puzzle(g,id,goalEN,goalZH,reverse=false){
    const root=el('section','ap-stage ap-'+id),board=el('div','ap-board'),tools=el('div','ap-tools'),info=el('p','ap-status');
    const instruction=el('p','ap-goal');instruction.innerHTML=g.pair(goalEN,goalZH);
    board.setAttribute('role','group');board.setAttribute('aria-label',names[id][0]+' / '+names[id][1]);
    info.setAttribute('role','status');info.setAttribute('aria-live','polite');
    root.append(instruction,board,tools,info);g.stage.replaceChildren(root);
    let finished=false;
    function button(en,zh,handler,cls=''){
      const b=el('button','ap-action '+cls);b.type='button';b.innerHTML=g.pair(en,zh);b.addEventListener('click',handler);return b;
    }
    function status(en,zh){info.innerHTML=g.pair(en,zh);}
    function solved(){
      if(finished||!g.alive())return;finished=true;
      if(root.contains(document.activeElement))document.activeElement.blur();
      root.replaceChildren();
      const quiz=el('section','ap-quiz');quiz.setAttribute('aria-label','Word rescue / 單字解鎖');
      const stamp=el('div','ap-stamp');stamp.textContent=names[id][2];stamp.setAttribute('aria-hidden','true');
      const q=el('h3');q.innerHTML=g.pair(reverse?'What does this word mean?':'Which word matches this meaning?',reverse?'這個字是什麼意思？':'哪一個單字符合這個意思？');
      const clue=el('p','ap-quiz-clue');clue.lang='en';clue.textContent=reverse?g.word.word:g.word.definition;
      const sound=button('Hear the clue','聽線索',()=>g.speak(clue.textContent),'ap-hear');
      const choices=el('div','ap-choices'),feedback=el('p','ap-status');feedback.setAttribute('role','status');
      const bank=order(g,g.words.filter(x=>x.word!==g.word.word&&x.definition!==g.word.definition));
      const ds=[],seen=new Set();
      for(const x of bank){const k=reverse?x.definition:x.word;if(!k||seen.has(k))continue;seen.add(k);ds.push(x);if(ds.length===2)break;}
      let scored=false;
      for(const x of order(g,[g.word,...ds])){
        const b=el('button','ap-answer');b.type='button';b.lang='en';b.textContent=reverse?x.definition:x.word;
        b.addEventListener('click',()=>{
          if(scored||!g.alive())return;
          if(x.word===g.word.word){scored=true;g.speak(g.word.word);g.win();}
          else{b.disabled=true;feedback.innerHTML=g.pair('Try another answer. You can listen to the clue again.','再選一次，也可以再聽一次線索。');}
        });choices.append(b);
      }
      quiz.append(stamp,q,clue,sound,choices,feedback);root.append(quiz);
      choices.querySelector('button')?.focus({preventScroll:true});
    }
    return {root,board,tools,info,button,status,solved};
  }
  function grid(board,cols,style=''){
    board.replaceChildren();board.className='ap-board ap-grid '+style;board.style.setProperty('--cols',cols);
  }
  function cell(board,text,aria,handler,cls=''){
    const n=el(handler?'button':'span','ap-cell '+cls);n.textContent=text;
    if(handler){n.type='button';n.addEventListener('click',handler);}
    if(aria)n.setAttribute('aria-label',aria);board.append(n);return n;
  }
  function arrowPad(g,p,move){
    const pad=el('div','ap-arrows');
    const symbols=['↑','→','↓','←'],labels=[['Up','向上'],['Right','向右'],['Down','向下'],['Left','向左']];
    [3,0,2,1].forEach(d=>{
      const b=el('button','ap-arrow');b.type='button';b.textContent=symbols[d];b.dataset.direction=d;b.setAttribute('aria-label',labels[d].join(' / '));b.addEventListener('click',()=>move(d));pad.append(b);
    });
    p.tools.append(pad);
    g.on(document,'keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||!g.alive()||!p.root.contains(pad)||e.target?.matches('input,textarea,select'))return;
      const n={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(n===undefined)return;
      if(e.target!==document.body&&!p.root.contains(e.target)&&!g.stage.contains(e.target))return;
      e.preventDefault();move(n);
    });
  }
  function register(id,start){const [en,zh,icon,h,z]=names[id];Arcade.add({id,title:[en,zh],area:'puzzle',icon,help:[h,z],start});}
  function startWarehouse(g){
    const p=puzzle(g,'crate-trail','Push each crate onto a gold pad. Use the arrows, or tap next to your scout. You can undo a push.','用方向鍵移動，或點隊員旁邊的格子。只能推箱子，金色圓圈是目的地。');
    const levels=[
      ['######','#    #','# @$ #','#   .#','######'],
      ['#######','#   . #','# $   #','# @ $ #','#   . #','#######'],
      ['#######','#  .  #','#  $  #','# @#  #','#  $ .#','#######']
    ];
    const lines=levels[variant(g)],cols=lines[0].length,layout=lines.join('');let player,crates,history;
    function reset(){player=layout.indexOf('@');crates=[...layout].flatMap((ch,i)=>ch==='$'?[i]:[]);history=[];draw();p.status('Gold rings are landing pads.','金色圓圈是停機坪。');}
    function draw(){
      grid(p.board,cols,'ap-docks');
      [...layout].forEach((ch,i)=>{
        const goal=ch==='.',box=crates.includes(i),wall=ch==='#';
        const icon=wall?'':i===player?'🦊':box?'📦':goal?'◎':'';
        const cls=wall?'ap-wall':(goal?'ap-pad ':'')+(box?(goal?'ap-box ap-on':'ap-box'):i===player?'ap-scout':'ap-floor');
        const d=dirs.findIndex(([r,c])=>i===player+r*cols+c && Math.abs(i%cols-player%cols)<=1);
        cell(p.board,icon,wall?'Wall':(i===player?'Scout':box?'Crate':goal?'Landing pad':'Dock')+' '+(Math.floor(i/cols)+1)+','+(i%cols+1),!wall&&d>=0?()=>move(d):null,cls);
      });
    }
    function move(d){
      const offset=dirs[d][0]*cols+dirs[d][1],next=player+offset;if(layout[next]==='#')return;
      const b=crates.indexOf(next),beyond=next+offset;
      if(b>=0&&(layout[beyond]==='#'||crates.includes(beyond))){p.status('That crate needs an empty square behind it.','箱子前面要有空位才能推。');return;}
      history.push([player,[...crates]]);if(b>=0)crates[b]=beyond;player=next;draw();
      const n=crates.filter(i=>layout[i]==='.').length;
      if(n===crates.length)p.solved();else p.status(n+' / '+crates.length+' crates on pads',n+' / '+crates.length+' 箱已送達');
    }
    arrowPad(g,p,move);p.tools.append(p.button('Undo','復原',()=>{const h=history.pop();if(h){[player,crates]=h;draw();p.status('Last move undone.','已退回上一步。');}}),p.button('Reset','重來',reset));reset();
  }
  function startMaze(g){
    const p=puzzle(g,'key-maze','Guide the scout to the key, through the locked blue gate, then to the lighthouse. Use the arrows or tap a neighboring square.','用方向鍵或輕點相鄰格子。先找到鑰匙，再通過藍門到達燈塔。');
    const maps=[
      ['#######','#@ # B#','#  #  #','# #D# #','#   # #','# k   #','#######'],
      ['########','#@  # B#','# # #  #','# # D ##','#  ##  #','## k#  #','########'],
      ['########','#@ #  B#','#  # # #','## D   #','#  ### #','# k#   #','########']
    ];
    const map=maps[variant(g)],cols=map[0].length,flat=map.join('');let player,hasKey,opened,steps;
    function draw(){
      grid(p.board,cols,'ap-maze');[...flat].forEach((ch,i)=>{
        const d=dirs.findIndex(([r,c])=>i===player+r*cols+c&&Math.abs(i%cols-player%cols)<=1);
        const text=player===i?'🦊':ch==='B'?'🗼':ch==='k'&&!hasKey?'🗝️':ch==='D'&&!opened?'🔒':'';
        cell(p.board,text,(text||'Corridor')+' '+(Math.floor(i/cols)+1)+','+(i%cols+1),ch!=='#'&&d>=0?()=>move(d):null,ch==='#'?'ap-maze-wall':ch==='D'?'ap-door':ch==='B'?'ap-target':'');
      });
    }
    function move(d){const i=player+dirs[d][0]*cols+dirs[d][1],c=flat[i];if(!c||c==='#')return;
      if(c==='D'&&!hasKey){p.status('Locked! Find the brass key.','門鎖住了！先找到黃銅鑰匙。');return;}
      if(c==='B'&&(!hasKey||!opened)){p.status('Visit the blue gate with the brass key first.','請先帶鑰匙通過藍門。');return;}
      player=i;steps++;if(c==='k')hasKey=true;if(c==='D')opened=true;
      if(c==='B'){p.solved();return;}draw();
      if(opened)p.status('Gate open. Find the lighthouse.','門已經打開，去找燈塔！');
      else if(hasKey)p.status('Key collected! Head for the blue gate.','拿到鑰匙了！去找藍色大門。');
      else p.status('Look for the brass key.','找找黃銅鑰匙。');
    }
    function reset(){player=flat.indexOf('@');hasKey=false;opened=false;steps=0;draw();p.status('Find the key.','先拿鑰匙。');}
    arrowPad(g,p,move);p.tools.append(p.button('Reset','重來',reset));reset();
  }
  const artCache=new Map();
  function mosaicArt(k){
    if(artCache.has(k))return artCache.get(k);
    const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');
    const palettes=[['#82cfce','#fff1ad','#6d9e7a','#286c6c','#e78552'],['#b2a2d7','#f8c8aa','#927c9b','#555c87','#e8b252'],['#ffd09b','#fff2bc','#b2a370','#628476','#d47451']];
    const [sky,cloud,far,near,balloon]=palettes[k];
    const gradient=x.createLinearGradient(0,0,0,360);gradient.addColorStop(0,sky);gradient.addColorStop(1,cloud);x.fillStyle=gradient;x.fillRect(0,0,360,360);
    function ellipse(a,b,rx,ry,color){x.fillStyle=color;x.beginPath();x.ellipse(a,b,rx,ry,0,0,Math.PI*2);x.fill();}
    ellipse(80+k*28,75,30,30,cloud);
    for(let i=0;i<4;i++){const a=(i*97+23)%360,b=43+i%3*33;ellipse(a,b,25,7,'#fff3cd');ellipse(a+7,b-7,14,11,'#fff3cd');}
    function ridge(y,s,phase,col){x.fillStyle=col;x.beginPath();x.moveTo(0,360);for(let i=0;i<=361;i+=10)x.lineTo(i,y+Math.sin(i/31+phase)*s+Math.sin(i/75)*s*.7);x.lineTo(360,360);x.fill();}
    ridge(172,24,.7,far);ridge(215,20,2,near);ridge(273,8,.3,'#a2c67d');
    x.fillStyle='#93cfcb';x.beginPath();x.moveTo(197,230);x.bezierCurveTo(238,257,79,265,137,289);x.bezierCurveTo(177,309,240,319,199,360);x.lineTo(275,360);x.bezierCurveTo(301,316,191,295,168,287);x.bezierCurveTo(133,266,256,252,201,230);x.fill();
    for(const [tx,ty,s] of [[20,270,45],[56,251,33],[307,282,42],[345,251,31],[39,331,32]]){x.fillStyle='#557752';x.fillRect(tx-2,ty-24,4,26);for(const j of [0,1,2]){x.beginPath();x.moveTo(tx,ty-s+j*7-10);x.lineTo(tx+s*.24*(.7+j*.16),ty-s*.3+j*7);x.lineTo(tx-s*.24*(.7+j*.16),ty-s*.3+j*7);x.fill();}}
    const a=220-k*12,b=107+k*4;ellipse(a,b,44,51,balloon);ellipse(a,b,26,51,'#ffd684');ellipse(a,b,10,51,balloon);x.strokeStyle='#7c694f';x.lineWidth=3;x.beginPath();x.moveTo(a-15,b+45);x.lineTo(a-8,b+65);x.lineTo(a+8,b+65);x.lineTo(a+15,b+45);x.stroke();x.fillStyle='#9c734e';x.fillRect(a-11,b+64,22,12);
    const path=c.toDataURL('image/png');artCache.set(k,path);return path;
  }
  function startMosaic(g){
    const p=puzzle(g,'sky-mosaic','Tap a tile next to the empty square. Restore the postcard in reading order, 1 through 8.','點空格旁的拼片，把圖片照從左到右、從上到下的 1 到 8 順序拼好。');
    const k=variant(g),picture=mosaicArt(k);
    const scrambles=[[7,4,3,6,7,4],[5,4,1,0,3,4,7,8,5],[7,6,3,4,1,2,5,4,7,6,3]];
    let state,steps;
    function draw(){
      const before=document.activeElement?.dataset?.tile;grid(p.board,3,'ap-mosaic');
      state.forEach((tile,pos)=>{
        const n=cell(p.board,tile===8?'':String(tile+1),tile===8?'Empty space':'Tile '+(tile+1),tile===8?null:()=>slide(pos),'ap-tile'+(tile===8?' ap-gap':''));
        if(tile!==8){n.dataset.tile=tile;n.style.backgroundImage='url('+picture+')';n.style.backgroundPosition=((tile%3)*50)+'% '+(Math.floor(tile/3)*50)+'%';}
      });
      if(before)p.board.querySelector('[data-tile="'+before+'"]')?.focus({preventScroll:true});
    }
    function slide(i){const gap=state.indexOf(8);if(Math.abs(i%3-gap%3)+Math.abs(Math.floor(i/3)-Math.floor(gap/3))!==1){p.status('Choose a tile touching the gap.','選與空格共用一條邊的拼片。');return;}
      [state[i],state[gap]]=[state[gap],state[i]];steps++;if(state.every((n,j)=>n===j))p.solved();else{draw();p.status(steps+' slides',steps+' 次移動');}
    }
    function reset(){state=[0,1,2,3,4,5,6,7,8];let blank=8;for(const i of scrambles[k]){[state[blank],state[i]]=[state[i],state[blank]];blank=i;}steps=0;draw();p.status('The gap belongs at the lower right.','最後空格要留在右下角。');}
    const reference=el('img','ap-reference');reference.src=picture;reference.alt='Completed balloon postcard / 完整熱氣球明信片';reference.hidden=true;
    const toggle=p.button('Show picture','看完整圖片',()=>{reference.hidden=!reference.hidden;toggle.setAttribute('aria-expanded',String(!reference.hidden));});
    toggle.setAttribute('aria-expanded','false');p.tools.append(toggle,p.button('Reset','重來',reset),reference);reset();
  }
  register('crate-trail',startWarehouse);register('key-maze',startMaze);register('sky-mosaic',startMosaic);
})();
