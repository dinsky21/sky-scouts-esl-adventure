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
    if(!reverse)tools.append(button('Hear word clue','聽單字線索',()=>{
      g.speak(g.word.definition);
      status(g.word.definition,'單字線索：'+g.word.zh);
    },'ap-radio'));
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
    const map=maps[variant(g)],cols=map[0].length,flat=map.join('');let player,hasKey,opened;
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
      player=i;if(c==='k')hasKey=true;if(c==='D')opened=true;
      if(c==='B'){p.solved();return;}draw();
      if(opened)p.status('Gate open. Find the lighthouse.','門已經打開，去找燈塔！');
      else if(hasKey)p.status('Key collected! Head for the blue gate.','拿到鑰匙了！去找藍色大門。');
      else p.status('Look for the brass key.','找找黃銅鑰匙。');
    }
    function reset(){player=flat.indexOf('@');hasKey=false;opened=false;draw();p.status('Find the key.','先拿鑰匙。');}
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
  function portMark(n,d,type){
    const bit=el('i','ap-branch ap-br-'+d+' '+type);bit.setAttribute('aria-hidden','true');n.append(bit);
  }
  function direction(a,b,cols){return b===a-cols?0:b===a+1?1:b===a+cols?2:3;}
  function stepCell(i,d,rows,cols){const r=Math.floor(i/cols)+dirs[d][0],c=i%cols+dirs[d][1];return inBounds(r,c,rows,cols)?r*cols+c:-1;}
  const rotMask=(m,n=1)=>((m<<n)|(m>>(4-n)))&15;
  function startPipes(g){
    const p=puzzle(g,'spring-pipes','Turn a pipe one quarter-turn with each tap. Carry water from the spring at the upper left to the flag at the lower right. Spare pipes can stay dry.','每點一次，水管順時鐘轉四分之一圈。從左上方泉源接到右下方旗子，不必用到所有水管。');
    const routes=[[0,1,5,6,10,11,15],[0,4,5,1,2,6,10,9,13,14,15],[0,1,5,4,8,9,10,6,2,3,7,11,15]];
    const k=variant(g),route=routes[k],goal=[],initial=[];let masks;
    for(let i=0;i<16;i++){
      const j=route.indexOf(i);
      if(j>=0){const prev=j?direction(i,route[j-1],4):3,next=j<route.length-1?direction(i,route[j+1],4):1;goal[i]=(1<<prev)|(1<<next);}
      else goal[i]=[3,5,6,9][(i+k)%4];
      initial[i]=rotMask(goal[i],(i*7+k+1)%4);
    }
    function flow(){
      const wet=new Set(),q=[];if(masks[0]&8){q.push(0);wet.add(0);}
      while(q.length){const i=q.shift();for(let d=0;d<4;d++){const n=stepCell(i,d,4,4);
        if((masks[i]&(1<<d))&&n>=0&&(masks[n]&(1<<((d+2)%4)))&&!wet.has(n)){wet.add(n);q.push(n);}
      }}return wet;
    }
    function draw(focus=-1){
      const wet=flow();grid(p.board,4,'ap-pipes');
      masks.forEach((m,i)=>{
        const ends=['N','E','S','W'].filter((_,j)=>m&(1<<j)).join(' + ');
        const n=cell(p.board,'','Pipe '+(Math.floor(i/4)+1)+','+(i%4+1)+' · '+ends,()=>{masks[i]=rotMask(masks[i]);draw(i);},wet.has(i)?'ap-wet':'');
        n.dataset.cell=i;n.dataset.mask=m;
        for(let d=0;d<4;d++)if(m&(1<<d))portMark(n,d,'ap-pipe');
        n.append(el('i','ap-joint'));if(i===0||i===15){const flag=el('b','ap-pin');flag.textContent=i===0?'💧':'⚑';n.append(flag);}
      });
      if(wet.has(15)&&(masks[15]&2)){p.solved();return;}
      if(focus>=0)p.board.children[focus]?.focus({preventScroll:true});
      p.status(wet.size+' pipes have water.',wet.size+' 格水管已通水。');
    }
    p.tools.append(p.button('Pipe hint','水管提示',()=>{
      const i=route.find(i=>masks[i]!==goal[i]);if(i===undefined)return;
      const dir=['N','E','S','W'].filter((_,d)=>goal[i]&(1<<d)).join(' + '),cell=p.board.children[i];
      cell?.classList.add('ap-hint-cell');cell?.focus({preventScroll:true});
      p.status('Try joining '+dir+' in the marked pipe.','標出的水管可連接 '+dir+'。N 北、E 東、S 南、W 西。');
    }),p.button('Reset','重來',()=>{masks=[...initial];draw();}));masks=[...initial];draw();
  }
  function startMirror(g){
    const p=puzzle(g,'mirror-beam','Tap a mirror to flip its slope. A beam turns at each mirror and stops at a rock. Guide it to the glowing crystal.','點鏡子改變斜面。光遇到鏡子會轉彎，碰到岩石會停止。請讓光照到水晶。');
    const cfg=[
      {source:15,target:9,d:1,mirrors:[[17,1],[7,1]],rock:[18,10,2,11]},
      {source:20,target:1,d:1,mirrors:[[23,1],[13,0],[11,0]],rock:[24,19,15,3]},
      {source:0,target:7,d:1,mirrors:[[3,0],[18,1],[16,0],[6,1]],rock:[4,14,21,10]}
    ][variant(g)];
    let mirrors;
    function reset(){mirrors=new Map(cfg.mirrors.map(([i,v])=>[i,1-v]));draw();}
    function beam(){
      const edges=Array(25).fill(0),touched=new Set(),guards=new Set();let i=cfg.source,d=cfg.d;
      for(let n=0;n<110;n++){
        const signature=i*4+d;if(guards.has(signature))break;guards.add(signature);
        edges[i]|=1<<d;i=stepCell(i,d,5,5);if(i<0)break;edges[i]|=1<<((d+2)%4);
        if(i===cfg.target)return {edges,touched,hit:true};
        if(cfg.rock.includes(i))break;
        if(mirrors.has(i)){touched.add(i);d=mirrors.get(i)?(d^1):3-d;}
      }
      return {edges,touched,hit:false};
    }
    function draw(restore=-1){
      const light=beam();grid(p.board,5,'ap-optics');
      for(let i=0;i<25;i++){
        const mirror=mirrors.has(i),rock=cfg.rock.includes(i);
        const label=mirror?'Mirror '+(Math.floor(i/5)+1)+','+(i%5+1)+(mirrors.get(i)?' slash':' backslash'):i===cfg.target?'Crystal':i===cfg.source?'Light source':rock?'Rock':'';
        const n=cell(p.board,'',label,mirror?()=>{mirrors.set(i,1-mirrors.get(i));draw(i);}:null,mirror?'ap-mirr-cell':rock?'ap-boulder':'');n.dataset.cell=i;
        if(mirror)n.dataset.slash=mirrors.get(i);
        for(let d=0;d<4;d++)if(light.edges[i]&(1<<d))portMark(n,d,'ap-ray');
        if(mirror){const bar=el('i','ap-glass');bar.style.transform='translate(-50%,-50%) rotate('+(mirrors.get(i)?-45:45)+'deg)';n.append(bar);}
        else if(i===cfg.target||i===cfg.source||rock){const marker=el('span','ap-optic-marker');marker.textContent=i===cfg.target?'💎':i===cfg.source?'🔦':'🪨';n.append(marker);}
      }
      if(light.hit){p.solved();return;}
      if(restore>=0)p.board.children[restore]?.focus({preventScroll:true});
      p.status(light.touched.size+' mirrors reflect the beam.',light.touched.size+' 面鏡子正在反射光線。');
    }
    p.tools.append(p.button('Mirror hint','鏡面提示',()=>{
      const entry=cfg.mirrors.find(([i,r])=>mirrors.get(i)!==r);if(entry){p.board.children[entry[0]].classList.add('ap-hint-cell');p.board.children[entry[0]].focus({preventScroll:true});p.status('Flip the marked mirror.','請翻轉標出的鏡子。');}
    }),p.button('Reset','重來',reset));reset();
  }
  function startWordTrail(g){
    const p=puzzle(g,'word-trail','Listen to the word. Tap its first and last letter in a straight line across, down, or diagonally.','聽單字，沿橫向、直向或斜向尋找連續字母，再點選第一個與最後一個字母。',true);
    const text=g.word.word.toUpperCase().replace(/[^A-Z]/g,''),k=variant(g),n=text.length;
    const horizontal=n>8||k===0,rows=horizontal?Math.min(7,5+k):Math.max(7,n),cols=horizontal?Math.max(7,n+1):Math.max(7,k===2?n:6);
    const d=horizontal?[0,1]:k===1?[1,0]:[1,1],row=horizontal?1+(n+k)%(rows-2):0,col=horizontal?Math.min(cols-n,1):k===1?(n+1)%(cols-1):0;
    const letters=Array.from({length:rows*cols},()=>g.pick('AEIOULRNSTCEHMPTFIGDBYKW'.split('')));
    const positions=[];for(let j=0;j<n;j++){const i=(row+j*d[0])*cols+col+j*d[1];letters[i]=text[j];positions.push(i);}
    let start=-1;
    function draw(focus=-1){grid(p.board,cols,'ap-thicket');p.board.style.setProperty('--letters',cols);
      letters.forEach((c,i)=>{const b=cell(p.board,c,'Letter '+c+', row '+(Math.floor(i/cols)+1)+', column '+(i%cols+1),()=>select(i),start===i?'ap-letter-on':'');b.dataset.cell=i;b.setAttribute('aria-pressed',String(i===start));});
      if(focus>=0)p.board.children[focus]?.focus({preventScroll:true});
    }
    function select(i){
      if(start<0){start=i;draw(i);p.status('Now tap the final letter of the word.','接著點選這個單字的最後一個字母。');return;}
      const r0=Math.floor(start/cols),c0=start%cols,r1=Math.floor(i/cols),c1=i%cols,dr=r1-r0,dc=c1-c0;
      if((!dr||!dc||Math.abs(dr)===Math.abs(dc))&&Math.max(Math.abs(dr),Math.abs(dc))+1===n){
        let attempt='';for(let j=0;j<n;j++)attempt+=letters[(r0+j*Math.sign(dr))*cols+c0+j*Math.sign(dc)];
        if(attempt===text){p.solved();return;}
      }
      start=-1;draw(i);p.status('That line does not spell the word. Choose a new first letter.','這條線沒有拼出目標單字，請重新選第一個字母。');
    }
    const wordButton=p.button('Hear the word','聽目標字',()=>g.speak(g.word.word));
    const show=p.button('Show spelling','看拼字',()=>p.status(text.split('').join(' · '),'單字拼法：'+text));
    p.tools.append(wordButton,show,p.button('First letter','首字提示',()=>{const f=positions[0];start=f;draw(f);p.status('Start here. Find the last letter.','從這個字母開始，找最後一個字母。');}));
    draw();p.status(n+' letters · '+g.word.definition,n+' 個字母 · '+g.word.zh);g.speak(g.word.word);
  }
  function startBridges(g){
    const p=puzzle(g,'island-bridges','Tap two islands in a straight line to cycle through one, two, or no bridges. Match each number and connect the whole map. Bridges cannot cross.','點同列或同行的兩座島，切換一座橋、兩座橋或拆除。每座島的橋數須剛好符合數字，所有小島要相通，橋不能交叉。');
    const maps=[
      {points:[[0,0],[4,0],[0,4],[4,4]],links:[[0,1,1],[0,2,2],[2,3,1]]},
      {points:[[0,0],[2,0],[4,0],[0,4],[2,4],[4,4]],links:[[0,1,1],[1,2,2],[1,4,2],[2,5,1],[3,4,1],[4,5,2]]},
      {points:[[0,0],[2,0],[4,0],[0,2],[4,2],[0,4],[2,4],[4,4]],links:[[0,1,1],[0,3,2],[1,2,1],[3,4,2],[3,5,1],[4,7,1],[5,6,1],[6,7,2]]}
    ];
    const {points,links}=maps[variant(g)],target=points.map(()=>0);links.forEach(([a,b,n])=>{target[a]+=n;target[b]+=n;});
    const edges=new Map();
    for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++){
      const [ax,ay]=points[a],[bx,by]=points[b];if(ax!==bx&&ay!==by)continue;
      const blocked=points.some(([x,y],i)=>i!==a&&i!==b&&((ay===by&&y===ay&&x>Math.min(ax,bx)&&x<Math.max(ax,bx))||(ax===bx&&x===ax&&y>Math.min(ay,by)&&y<Math.max(ay,by))));
      if(!blocked)edges.set(a+'-'+b,{a,b,n:0});
    }
    let chosen=-1;
    function crossing(e,f){
      const [a,b,c,d]=[e.a,e.b,f.a,f.b].map(i=>points[i]);
      const h=a[1]===b[1],h2=c[1]===d[1];if(h===h2)return false;
      const [h0,h1,v0,v1]=h?[a,b,c,d]:[c,d,a,b];
      return v0[0]>Math.min(h0[0],h1[0])&&v0[0]<Math.max(h0[0],h1[0])&&h0[1]>Math.min(v0[1],v1[1])&&h0[1]<Math.max(v0[1],v1[1]);
    }
    const loc=n=>13+n*18.5;
    function draw(focus=-1){
      p.board.replaceChildren();p.board.className='ap-board ap-archipelago';
      const degrees=points.map(()=>0),neighbors=points.map(()=>[]);
      for(const e of edges.values()){
        if(!e.n)continue;degrees[e.a]+=e.n;degrees[e.b]+=e.n;neighbors[e.a].push(e.b);neighbors[e.b].push(e.a);
        const [a,b]=[points[e.a],points[e.b]],h=a[1]===b[1],line=el('span','ap-bridge-line '+(h?'ap-h':'ap-v')+(e.n===2?' ap-double':''));
        line.style.left=loc(Math.min(a[0],b[0]))+'%';line.style.top=loc(Math.min(a[1],b[1]))+'%';line.style[h?'width':'height']=Math.abs(loc(h?a[0]:a[1])-loc(h?b[0]:b[1]))+'%';p.board.append(line);
      }
      points.forEach(([x,y],i)=>{
        const b=el('button','ap-island'+(chosen===i?' ap-island-selected':'')+(degrees[i]===target[i]?' ap-island-done':''));
        b.type='button';b.style.left=loc(x)+'%';b.style.top=loc(y)+'%';b.dataset.island=i;
        b.innerHTML='<b>'+target[i]+'</b><small>'+degrees[i]+' / '+target[i]+'</small>';
        b.setAttribute('aria-label','Island '+(i+1)+', bridges '+degrees[i]+' of '+target[i]);b.setAttribute('aria-pressed',String(i===chosen));
        b.addEventListener('click',()=>pick(i));p.board.append(b);
      });
      if(focus>=0)p.board.querySelector('[data-island="'+focus+'"]')?.focus({preventScroll:true});
      if(degrees.every((n,i)=>n===target[i])){
        const seen=new Set([0]),q=[0];while(q.length){for(const j of neighbors[q.pop()])if(!seen.has(j)){seen.add(j);q.push(j);}}
        if(seen.size===points.length)p.solved();else p.status('All numbers match. Connect the separate island groups.','數字都正確了，請把分開的島群接起來。');
      }
    }
    function pick(i){
      if(chosen<0||chosen===i){chosen=chosen===i?-1:i;draw(i);p.status('Choose a second island on the same row or column.','再點同一橫列或直行上的另一座島。');return;}
      const e=edges.get(Math.min(chosen,i)+'-'+Math.max(chosen,i));
      if(!e){chosen=i;draw(i);p.status('A bridge must go straight to the next island.','橋要沿直線連到相鄰小島，中間不能跳過其他島嶼。');return;}
      const n=(e.n+1)%3;
      if(n&&Array.from(edges.values()).some(f=>f.n&&crossing(e,f))){chosen=-1;draw(i);p.status('Two bridges would cross here.','這裡的橋會交叉，請改選另一對島。');return;}
      e.n=n;chosen=-1;
      p.status('The small count shows bridges built / bridges needed.','小數字代表已建橋數／需要的橋數。');draw(i);
    }
    p.tools.append(p.button('Clear bridges','拆除全部',()=>{for(const e of edges.values())e.n=0;chosen=-1;draw();p.status('Choose two islands to start a bridge.','點兩座島開始搭橋。');}));
    draw();p.status('Start with an island that has only two possible neighbors.','先從只有兩個可能鄰居的小島開始。');
  }
  function runs(bits){
    const result=[];let n=0;for(const x of [...bits,false]){if(x)n++;else if(n){result.push(n);n=0;}}
    return result.length?result:[0];
  }
  function startPicross(g){
    const p=puzzle(g,'pixel-picross','The clues count consecutive painted squares. Leave at least one gap between two groups. Match every row and column.','數字表示連續塗色的格數。兩組之間至少留一格，橫列與直行要同時符合。');
    const art=[['00100','01110','11111','01110','00100'],['01010','11111','11111','01110','00100'],['00100','10101','11111','00100','01110']][variant(g)];
    const rows=art.map(s=>runs([...s].map(c=>c==='1'))),cols=Array.from({length:5},(_,c)=>runs(art.map(s=>s[c]==='1')));
    const values=Array(25).fill(0);let mode=1;
    function match(n,i){return n.join(',')===i.join(',');}
    const paint=p.button('Paint','塗色',()=>{mode=1;updateMode();}),cross=p.button('Mark X','標記 X',()=>{mode=2;updateMode();});
    function updateMode(){paint.setAttribute('aria-pressed',String(mode===1));cross.setAttribute('aria-pressed',String(mode===2));}
    function draw(focus=-1){
      p.board.className='ap-board ap-picross';p.board.replaceChildren();
      const rowDone=rows.map((x,r)=>match(x,runs(values.slice(r*5,r*5+5).map(v=>v===1))));
      const colDone=cols.map((x,c)=>match(x,runs(art.map((_,r)=>values[r*5+c]===1))));
      const corner=el('span','ap-clue ap-corner');corner.textContent='▦';p.board.append(corner);
      cols.forEach((nums,i)=>{const n=el('span','ap-clue'+(colDone[i]?' ap-clue-done':''));n.textContent=nums.join(' ');n.setAttribute('aria-label','Column '+(i+1)+': '+nums.join(', '));p.board.append(n);});
      rows.forEach((nums,r)=>{
        const clue=el('span','ap-clue'+(rowDone[r]?' ap-clue-done':''));clue.textContent=nums.join(' ');clue.setAttribute('aria-label','Row '+(r+1)+': '+nums.join(', '));p.board.append(clue);
        for(let c=0;c<5;c++){
          const i=r*5+c,v=values[i];
          const b=cell(p.board,v===2?'×':'','Row '+(r+1)+' column '+(c+1)+': '+['empty','painted','marked X'][v],()=>{values[i]=values[i]===mode?0:mode;draw(i);},'ap-pixel ap-val-'+v);b.dataset.pixel=i;b.setAttribute('aria-pressed',String(v===1));
        }
      });
      if(rowDone.every(Boolean)&&colDone.every(Boolean)){p.solved();return;}
      if(focus>=0)p.board.querySelector('[data-pixel="'+focus+'"]')?.focus({preventScroll:true});
      p.status(rowDone.filter(Boolean).length+' / 5 rows · '+colDone.filter(Boolean).length+' / 5 columns',rowDone.filter(Boolean).length+' / 5 橫列 · '+colDone.filter(Boolean).length+' / 5 直行');
    }
    p.tools.append(paint,cross,p.button('Reset','重來',()=>{values.fill(0);draw();}));updateMode();draw();
  }
  function startPacking(g){
    const p=puzzle(g,'quilt-pack','Choose a fabric piece. Turn it if needed, then tap where its gold dot should land. Cover all squares without overlap. Choose a placed piece to lift it.','先選一片布，必要時旋轉，再點墊子上要對齊金點的位置。不可重疊；點已鋪好的布片可拿起。');
    const patterns=[['AABB','ACCB','ADCB','DDCC'],['AAAB','CDAB','CDDB','CCDB'],['ABBB','AABC','DACC','DDDC']][variant(g)];
    const all=[...new Set(patterns.join(''))],colors=['#d78a63','#72a88b','#9091bd','#d2b35f'];
    function normalize(cells){
      const sorted=cells.map(x=>[...x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const [r,c]=sorted[0];return sorted.map(([y,x])=>[y-r,x-c]);
    }
    const pieces=all.map((ch,i)=>{
      const points=[];patterns.forEach((row,r)=>[...row].forEach((v,c)=>{if(v===ch)points.push([r,c]);}));
      return {name:ch,color:colors[i],base:normalize(points),turn:(i+variant(g)+1)%4,placed:null};
    });
    function shape(piece){
      let cells=piece.base;for(let i=0;i<piece.turn;i++)cells=normalize(cells.map(([r,c])=>[c,-r]));return cells;
    }
    let selected=0;
    const tray=el('div','ap-swatches');p.tools.append(tray);
    function miniature(piece){
      const coords=shape(piece),minC=Math.min(...coords.map(x=>x[1])),maxC=Math.max(...coords.map(x=>x[1])),maxR=Math.max(...coords.map(x=>x[0]));
      const sample=el('span','ap-mini-shape');sample.style.gridTemplateColumns='repeat('+(maxC-minC+1)+',9px)';sample.style.gridTemplateRows='repeat('+(maxR+1)+',9px)';
      coords.forEach(([r,c],i)=>{const q=el('i',i?'':'ap-dot');q.style.gridRow=r+1;q.style.gridColumn=c-minC+1;q.style.backgroundColor=piece.color;sample.append(q);});return sample;
    }
    function repaint(){
      tray.replaceChildren();
      pieces.forEach((piece,i)=>{
        const b=el('button','ap-swatch'+(selected===i?' ap-chosen':'')+(piece.placed?' ap-laid':''));b.type='button';b.dataset.piece=piece.name;
        b.setAttribute('aria-label','Piece '+piece.name+(piece.placed?' · lift':' · select'));b.setAttribute('aria-pressed',String(selected===i));
        const label=el('b');label.textContent=piece.name+(piece.placed?' ✓':'');b.append(miniature(piece),label);b.addEventListener('click',()=>{piece.placed=null;selected=i;repaint();p.status('Tap a square for the gold dot.','點一下金點要放的位置。');});tray.append(b);
      });
      grid(p.board,4,'ap-patchwork');
      for(let i=0;i<16;i++){
        const occupant=pieces.find(piece=>piece.placed?.includes(i));
        const b=cell(p.board,occupant?.name||'','Square '+(Math.floor(i/4)+1)+','+(i%4+1)+(occupant?' · piece '+occupant.name:''),()=>place(i),occupant?'ap-sewn':'');b.dataset.square=i;
        if(occupant)b.style.backgroundColor=occupant.color;
      }
    }
    function place(i){
      if(selected<0){
        const q=pieces.findIndex(t=>t.placed?.includes(i));if(q<0)return;pieces[q].placed=null;selected=q;repaint();return;
      }
      const piece=pieces[selected],r=Math.floor(i/4),c=i%4,points=shape(piece).map(([yy,xx])=>[r+yy,c+xx]);
      if(points.some(([yy,xx])=>!inBounds(yy,xx,4,4)||pieces.some(other=>other.placed?.includes(yy*4+xx)))){p.status('This piece hangs over the edge or overlaps another. Rotate it or choose another anchor.','這片布超出邊界或與其他布重疊。試著旋轉或換個金點位置。');return;}
      piece.placed=points.map(([yy,xx])=>yy*4+xx);selected=pieces.findIndex(q=>!q.placed);
      if(selected===-1){p.solved();return;}
      repaint();p.status('Piece '+pieces[selected].name+' is ready.', '接著放入 '+pieces[selected].name+' 號拼片。');
    }
    p.tools.append(p.button('↻ Turn piece','↻ 轉動拼片',()=>{if(selected>=0){const piece=pieces[selected];piece.turn=(piece.turn+1)%4;repaint();}}),
      p.button('Start over','重新鋪設',()=>{pieces.forEach((piece,i)=>{piece.turn=(i+variant(g)+1)%4;piece.placed=null;});selected=0;repaint();p.status('Choose where to place A.','選擇 A 片的位置。');}));
    repaint();p.status('The gold dot marks the square you tap.','金點是你要在墊子上點選的位置。');
  }
  register('crate-trail',startWarehouse);register('sky-mosaic',startMosaic);register('spring-pipes',startPipes);
  register('mirror-beam',startMirror);register('word-trail',startWordTrail);register('quilt-pack',startPacking);
  register('island-bridges',startBridges);register('pixel-picross',startPicross);register('key-maze',startMaze);
})();
