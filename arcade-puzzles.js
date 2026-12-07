(() => {
  'use strict';
  const names={
    'crate-trail':['Cargo Coves','港口推箱','📦','Deliver the word parcel to the dock named by its meaning.','依字義把包裹推到正確的碼頭。'],
    'sky-mosaic':['Balloon Mosaic','熱氣球拼圖','🎈','Restore the postcard, leaving the clue’s stamp corner empty.','還原明信片，為線索指定的郵票留出角落。'],
    'spring-pipes':['Spring Works','山泉水道','💧','Water the greenhouse that matches the clue.','把山泉引到線索指定的溫室。'],
    'mirror-beam':['Prism Post','稜鏡燈塔','🪞','Aim the beam at the word receiver named by the clue.','把光引到符合字義的接收站。'],
    'word-trail':['Letter Thicket','森林找字','🔎','Find the word that fits the clue among other hidden words.','從字陣裡的多個單字找出符合線索的字。'],
    'quilt-pack':['Patchwork Camp','營地拼布','🧩','Turn the pieces to fill the blanket without gaps.','旋轉拼片，把整張野餐墊鋪滿。'],
    'island-bridges':['Island Bridges','群島數橋','🌉','Build bridges to match every island number.','連接所有小島，讓橋數符合島上的數字。'],
    'pixel-picross':['Pixel Postcard','像素數織','🟪','Use the row and column clues to uncover a picture.','看橫列和直行數字，塗出隱藏圖案。'],
    'key-maze':['Lighthouse Keys','燈塔鑰匙','🗝️','Find the matching word key to unlock the lighthouse.','用線索選對單字鑰匙，開門前往燈塔。']
  };
  function el(tag,cls=''){
    const n=document.createElement(tag);if(cls)n.className=cls;return n;
  }
  const dirs=[[-1,0],[0,1],[1,0],[0,-1]];
  const inBounds=(r,c,rows,cols)=>r>=0&&r<rows&&c>=0&&c<cols;
  const variant=g=>(Math.max(1,Number(g.round)||1)-1)%3;
  // Keeps a reset reproducible inside a round, while another visit offers a new layout.
  function randomLayout(g,id){
    let seed=(Math.random()*0x100000000)>>>0;
    for(const ch of id+g.word.word+g.round)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    function int(limit){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*limit);}
    function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=int(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;}
    return {int,shuffle,pick:a=>a[int(a.length)]};
  }
  function transformRows(rows,t){
    let result=rows.map(row=>Array.from(row));
    if(t&4)result=result.map(row=>row.reverse());
    for(let n=0;n<t%4;n++)result=Array.from({length:result[0].length},(_,c)=>result.map(r=>r[c]).reverse());
    return result;
  }
  function puzzle(g,id,goalEN,goalZH){
    const root=el('section','ap-stage ap-'+id),board=el('div','ap-board'),tools=el('div','ap-tools'),info=el('p','ap-status');
    const instruction=el('p','ap-goal');instruction.innerHTML=g.pair(goalEN,goalZH);
    const briefing=el('div','ap-dispatch'),clue=el('div','ap-dispatch-text'),speaker=button('Hear clue','聽線索',()=>g.speak(g.word.definition),'ap-audio-clue');
    clue.innerHTML=g.pair(g.word.definition,g.word.zh);
    briefing.append(clue,speaker);
    board.setAttribute('role','group');board.setAttribute('aria-label',names[id][0]+' / '+names[id][1]);
    info.setAttribute('role','status');info.setAttribute('aria-live','polite');
    root.append(instruction,briefing,board,tools,info);g.stage.replaceChildren(root);
    const rng=randomLayout(g,id);
    let finished=false;
    function button(en,zh,handler,cls=''){
      const b=el('button','ap-action '+cls);b.type='button';b.innerHTML=g.pair(en,zh);b.addEventListener('click',handler);return b;
    }
    function status(en,zh){info.innerHTML=g.pair(en,zh);}
    function solved(){
      if(finished||!g.alive())return;finished=true;
      status(g.word.word+' · '+g.word.definition,g.word.word+' · '+g.word.zh);
      g.speak(g.word.word);g.win();
    }
    function words(count,filter=()=>true){
      const options=rng.shuffle(g.words.filter(w=>w.word!==g.word.word&&w.definition!==g.word.definition&&filter(w)));
      return rng.shuffle([g.word,...options.slice(0,count-1)]);
    }
    function legend(terms,codes){
      const box=el('div','ap-manifest');
      terms.forEach((w,i)=>{const item=el('span','ap-manifest-item'),label=el('b'),name=el('span');label.textContent=codes[i];name.textContent=w.word;name.lang='en';item.append(label,name);box.append(item);});
      briefing.after(box);
    }
    return {root,board,tools,info,button,status,solved,words,legend,rng};
  }
  function tag(n,s){const t=el('small','ap-board-tag');t.textContent=s;n.append(t);}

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
    const p=puzzle(g,'crate-trail','The clue is the address of the parcel 📦. Push it to the matching lettered dock. If there is a battery, push it to ⚡ as well.','包裹 📦 要送到符合線索的碼頭。有電池時，還要推到 ⚡ 充電站。');
    const levels=[
      ['#######','#A   B#','#  $  #','# @ C #','#######'],
      ['########','#A  . B#','# $  % #','# @ #  #','#  C   #','########'],
      ['########','# A#  B#','#  $   #','#  # % #','#@   . #','#  C   #','########']
    ];
    const lines=transformRows(levels[variant(g)],p.rng.int(8)),cols=lines[0].length,layout=lines.flat().join('');
    const codes=['A','B','C'],terms=p.words(3),target=codes[terms.findIndex(w=>w.word===g.word.word)];
    p.legend(terms,codes);let player,parcel,battery,history;
    function reset(){player=layout.indexOf('@');parcel=layout.indexOf('$');battery=layout.indexOf('%');history=[];draw();p.status('The letters on the harbor chart name the docks.','用港口圖上的字母找到目的地。');}
    function draw(){
      grid(p.board,cols,'ap-docks');
      [...layout].forEach((ch,i)=>{
        const dock=codes.includes(ch),wall=ch==='#';
        const icon=i===player?'🦊':i===parcel?'📦':i===battery?'🔋':ch==='.'?'⚡':'';
        const cls=wall?'ap-wall':(dock||ch==='.'?'ap-pad ':'')+(i===parcel||i===battery?'ap-box':i===player?'ap-scout':'ap-floor');
        const d=dirs.findIndex(([r,c])=>i===player+r*cols+c&&Math.abs(i%cols-player%cols)<=1);
        const n=cell(p.board,icon,[dock?'Dock '+ch:'',ch==='.'?'Charger':'',i===parcel?'Parcel':i===battery?'Battery':i===player?'Scout':wall?'Wall':'Floor'].filter(Boolean).join(' · '),!wall&&d>=0?()=>move(d):null,cls);
        if(dock){tag(n,ch);n.dataset.dock=ch;}
        if(ch==='.')n.dataset.charger='1';if(i===parcel)n.dataset.parcel='1';if(i===battery)n.dataset.battery='1';if(i===player)n.dataset.scout='1';
      });
    }
    function move(d){
      const offset=dirs[d][0]*cols+dirs[d][1],next=player+offset;if(layout[next]==='#')return;
      const pushing=next===parcel||next===battery,beyond=next+offset;
      if(pushing&&(layout[beyond]==='#'||beyond===parcel||beyond===battery)){p.status('The space behind this load is blocked. Try pushing from another side.','貨物前方有障礙，換一側來推。');return;}
      history.push([player,parcel,battery]);if(next===parcel)parcel=beyond;else if(next===battery)battery=beyond;player=next;draw();
      const delivered=layout[parcel]===target,charged=battery<0||layout[battery]==='.';
      if(delivered&&charged){p.solved();return;}
      if(codes.includes(layout[parcel])&&!delivered){
        const w=terms[codes.indexOf(layout[parcel])];
        p.status('Dock '+layout[parcel]+' delivers '+w.word+' ('+w.definition+'). Try the dock from your clue.','目前是「'+w.zh+'」碼頭。找出符合包裹線索的碼頭。');
      }else if(delivered)p.status('Parcel delivered! The battery still needs its charger.','包裹送對了！再把電池推到充電站。');
      else if(battery>=0&&charged)p.status('Battery charged. Deliver the word parcel.','電池充好電了，接著送包裹。');
      else p.status('Read the clue and choose a dock for the parcel.','讀線索，決定包裹要送哪個碼頭。');
    }
    arrowPad(g,p,move);p.tools.append(p.button('Undo','復原',()=>{const h=history.pop();if(h){[player,parcel,battery]=h;draw();p.status('Move undone.','已退回上一步。');}}),p.button('Reset','重來',reset));reset();
  }

  function startMaze(g){
    const p=puzzle(g,'key-maze','Explore the maze. Carry the key whose word matches the clue. Stand on a key and choose Take key. Open the gate and reach the lighthouse.','探索迷宮，拿與線索相符的單字鑰匙。站在單字鑰匙上按「拿鑰匙」，再開門前往燈塔。');
    const cols=variant(g)===0?7:9,layout=Array(cols*cols).fill('#'),start=cols+1,stack=[start];layout[start]=' ';
    while(stack.length){
      const i=stack.at(-1),r=Math.floor(i/cols),c=i%cols;
      const options=dirs.filter(([dy,dx])=>{const rr=r+2*dy,cc=c+2*dx;return rr>0&&rr<cols-1&&cc>0&&cc<cols-1&&layout[rr*cols+cc]==='#';});
      if(!options.length){stack.pop();continue;}
      const [dy,dx]=p.rng.pick(options),off=dy*cols+dx;layout[i+off]=layout[i+2*off]=' ';stack.push(i+2*off);
    }
    const q=[start],parent=new Map([[start,-1]]);
    for(let j=0;j<q.length;j++)for(const [dy,dx] of dirs){const n=q[j]+dy*cols+dx;if(layout[n]===' '&&!parent.has(n)){q.push(n);parent.set(n,q[j]);}}
    const exit=q.at(-1),door=parent.get(exit),candidates=q.filter(i=>i!==start&&i!==exit&&i!==door&&i%2===0&&Math.floor(i/cols)%2===1);
    const keySpots=p.rng.shuffle(candidates).slice(0,3),terms=p.words(3),codes=['A','B','C'];
    p.legend(terms,codes);let player,held,opened;
    const take=p.button('Take key','拿鑰匙',()=>{
      const index=keySpots.indexOf(player);if(index<0)return;
      held=index;draw();p.status('Carrying '+terms[held].word+'. Try the blue gate.','拿到 '+terms[held].word+'，前往藍門試試。');
    },'ap-take-key');
    function draw(){
      take.disabled=!keySpots.includes(player)||held===keySpots.indexOf(player);
      grid(p.board,cols,'ap-maze');
      layout.forEach((ch,i)=>{
        const key=keySpots.indexOf(i),d=dirs.findIndex(([r,c])=>i===player+r*cols+c&&Math.abs(i%cols-player%cols)<=1);
        const icon=player===i?'🦊':i===exit?'🗼':i===door?(opened?'🚪':'🔒'):key>=0?'🗝️':'';
        const n=cell(p.board,icon,(key>=0?'Key '+codes[key]+', '+terms[key].word:icon||'Corridor')+' '+(Math.floor(i/cols)+1)+','+(i%cols+1),ch!=='#'&&d>=0?()=>move(d):null,ch==='#'?'ap-maze-wall':i===door?'ap-door':i===exit?'ap-target':'');
        if(i===player)n.dataset.scout='1';if(key>=0){tag(n,codes[key]);n.dataset.key=codes[key];}if(i===door)n.dataset.gate='1';if(i===exit)n.dataset.exit='1';
      });
    }
    function move(d){
      const i=player+dirs[d][0]*cols+dirs[d][1];if(layout[i]!==' ')return;
      if(i===door&&!opened){
        if(held<0){p.status('The gate needs a word key.','先拿一把單字鑰匙再開門。');return;}
        if(terms[held].word!==g.word.word){p.status(terms[held].word+' means “'+terms[held].definition+'” This key does not fit. Bring another.','這把鑰匙是「'+terms[held].zh+'」，不符合鎖的線索，請帶另一把。');return;}
        opened=true;
      }
      player=i;const next=keySpots.indexOf(i);draw();
      if(i===exit){p.solved();return;}
      if(opened)p.status('The word key fits. Head to the lighthouse.','鑰匙正確，門已打開！前往燈塔。');
      else if(next>=0&&held!==next)p.status('This key reads '+terms[next].word+'. Take it or walk past.','這把鑰匙是 '+terms[next].word+'。可以按「拿鑰匙」，也可以走過去。');
      else if(held>=0)p.status('Carrying key '+codes[held]+' · '+terms[held].word,'持有鑰匙 '+codes[held]+' · '+terms[held].word);
      else p.status('Locate a key using the word chart.','看單字圖例，尋找對應的鑰匙。');
    }
    function reset(){player=start;held=-1;opened=false;draw();p.status('The word clue opens the blue gate.','藍門需要符合線索的鑰匙。');}
    arrowPad(g,p,move);p.tools.append(take,p.button('Reset','重來',reset));reset();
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
    const p=puzzle(g,'sky-mosaic','The stamp belongs in one lettered corner. Read the clue to find it. Slide the tiles into order 1–8 from top left, skipping that stamp square.','找出符合線索的郵票角落。滑動拼片，從左上依序排好 1 到 8，留下郵票角落當空格。');
    const terms=p.words(3),codes=['A','B','C'],homes=p.rng.shuffle([0,2,6,8]).slice(0,3),home=homes[terms.findIndex(w=>w.word===g.word.word)];
    const picture=mosaicArt(p.rng.int(3)),goal=[],initial=[];let number=0;for(let i=0;i<9;i++)goal.push(i===home?8:number++);
    p.legend(terms,codes);
    initial.push(...goal);let gap=home,previous=-1;
    for(let s=0;s<10+variant(g)*4;s++){
      const next=p.rng.pick(dirs.map((_,d)=>stepCell(gap,d,3,3)).filter(i=>i>=0&&i!==previous));
      [initial[gap],initial[next]]=[initial[next],initial[gap]];previous=gap;gap=next;
    }
    if(initial.every((v,i)=>v===goal[i])){const n=dirs.map((_,d)=>stepCell(gap,d,3,3)).find(j=>j>=0);[initial[n],initial[gap]]=[initial[gap],initial[n]];}
    let state,steps;
    function draw(focusTile=-1){
      grid(p.board,3,'ap-mosaic');
      state.forEach((tile,pos)=>{
        const addr=homes.indexOf(pos),n=cell(p.board,tile===8?'':String(tile+1),(tile===8?'Empty':'Tile '+(tile+1))+(addr>=0?', stamp '+codes[addr]:''),tile===8?null:()=>slide(pos),'ap-tile'+(tile===8?' ap-gap':''));
        if(tile!==8){const spot=goal.indexOf(tile);n.dataset.tile=tile;n.style.backgroundImage='url('+picture+')';n.style.backgroundPosition=((spot%3)*50)+'% '+(Math.floor(spot/3)*50)+'%';}
        if(addr>=0){tag(n,codes[addr]);n.dataset.home=codes[addr];}
      });
      if(focusTile>=0)p.board.querySelector('[data-tile="'+focusTile+'"]')?.focus({preventScroll:true});
    }
    function slide(i){
      const blank=state.indexOf(8);if(Math.abs(i%3-blank%3)+Math.abs(Math.floor(i/3)-Math.floor(blank/3))!==1){p.status('Slide a tile touching the gap.','滑動與空格相鄰的拼片。');return;}
      const tile=state[i];[state[i],state[blank]]=[state[blank],state[i]];steps++;draw(tile);
      if(state.every((v,j)=>v===goal[j])){p.solved();return;}
      const stamp=homes.indexOf(i),ordered=state.filter(n=>n!==8).every((n,j)=>n===j);
      if(ordered&&stamp>=0)p.status('That corner is for '+terms[stamp].word+'. Move the gap to the stamp matching the clue.','這個角落是「'+terms[stamp].zh+'」。請依線索更換郵票位置。');
      else p.status(steps+' slides · Leave the stamp corner empty.',steps+' 次移動 · 把郵票角落留空。');
    }
    function reset(){state=[...initial];steps=0;draw();p.status('The letters mark possible stamp corners.','字母標出郵票可放的角落。');}
    const reference=el('img','ap-reference');reference.src=picture;reference.alt='Completed balloon postcard / 完整熱氣球明信片';reference.hidden=true;
    const toggle=p.button('Show picture','看完整圖片',()=>{reference.hidden=!reference.hidden;toggle.setAttribute('aria-expanded',String(!reference.hidden));});
    toggle.setAttribute('aria-expanded','false');p.tools.append(toggle,p.button('Reset','重來',reset),reference);reset();
  }

  function portMark(n,d,type){
    const bit=el('i','ap-branch ap-br-'+d+' '+type);bit.setAttribute('aria-hidden','true');n.append(bit);
  }
  function direction(a,b,cols){return Math.floor(a/cols)===Math.floor(b/cols)?b>a?1:3:b>a?2:0;}
  function stepCell(i,d,rows,cols){const r=Math.floor(i/cols)+dirs[d][0],c=i%cols+dirs[d][1];return inBounds(r,c,rows,cols)?r*cols+c:-1;}
  const rotMask=(m,n=1)=>((m<<n)|(m>>(4-n)))&15;
  function startPipes(g){
    const p=puzzle(g,'spring-pipes','Match the clue to a greenhouse. Turn pipes to fill the main line, then tap the three-way valve to send water down the right branch.','從線索找出目標溫室。轉動水管接通主線，再點三向閥選擇支線，把水送到正確的溫室。');
    const cols=5,indices=Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>r*5+c));
    const gridMap=transformRows(indices,p.rng.int(8)).flat(),at=i=>gridMap.indexOf(i);
    const inPath=[10,5,6,11,12].map(at),routes=[
      [[7,2],[13,14,19],[17,22,21,20]],[[7,8,3,4],[13,14],[17,16,21,20]],[[7,2,1,0],[13,8,9,4],[17,18,23,24]]
    ][variant(g)].map(path=>path.map(at));
    const terms=p.words(3),codes=['A','B','C'],wanted=terms.findIndex(w=>w.word===g.word.word),valve=inPath.at(-1),source=inPath[0],sinks=routes.map(a=>a.at(-1));
    p.legend(terms,codes);
    const base=Array(25),initial=[],seq=[...inPath.slice(0,-1),...routes[wanted].slice(0,-1)];
    function setLine(line){for(let i=1;i<line.length-1;i++){const cell=line[i];base[cell]=(1<<direction(cell,line[i-1],cols))|(1<<direction(cell,line[i+1],cols));}}
    setLine(inPath);base[source]=1<<direction(source,inPath[1],cols);
    routes.forEach(route=>{setLine([valve,...route]);base[route.at(-1)]=1<<direction(route.at(-1),route.at(-2),cols);});
    for(let i=0;i<25;i++){
      if(base[i]===undefined)base[i]=p.rng.pick([3,5,6,9,10,12]);
      initial[i]=i===source||sinks.includes(i)?base[i]:rotMask(base[i],p.rng.int(4));
    }
    const guard=inPath[1],inletDirection=direction(guard,source,cols);
    initial[guard]=[0,1,2,3].map(r=>rotMask(base[guard],r)).find(m=>(m&1<<inletDirection)===0);
    const rotateFrom=(wanted+1+p.rng.int(2))%3;let masks,branch;
    function draw(focus=-1){
      masks[valve]=(1<<direction(valve,inPath.at(-2),cols))|(1<<direction(valve,routes[branch][0],cols));
      const wet=new Set([source]),q=[source];
      for(let j=0;j<q.length;j++){const i=q[j];for(let d=0;d<4;d++){const n=stepCell(i,d,5,5);if(n>=0&&(masks[i]&1<<d)&&(masks[n]&1<<((d+2)%4))&&!wet.has(n)){wet.add(n);q.push(n);}}}
      grid(p.board,5,'ap-pipes');
      masks.forEach((m,i)=>{
        const outlet=sinks.indexOf(i),fixed=i===source||outlet>=0,title=i===source?'Spring':i===valve?'Valve':outlet>=0?'Greenhouse '+codes[outlet]:'Pipe';
        const ends=['N','E','S','W'].filter((_,j)=>m&(1<<j)).join(' + ');
        const n=cell(p.board,'',title+' '+(Math.floor(i/5)+1)+','+(i%5+1)+' · '+ends,fixed?null:()=>{if(i===valve)branch=(branch+1)%3;else masks[i]=rotMask(m);draw(i);},(wet.has(i)?'ap-wet ':'')+(i===valve?'ap-valve':''));
        n.dataset.cell=i;n.dataset.mask=m;
        if(i===source)n.dataset.source='1';if(i===valve)n.dataset.valve='1';if(outlet>=0)n.dataset.sink=codes[outlet];
        for(let d=0;d<4;d++)if(m&(1<<d))portMark(n,d,'ap-pipe');
        n.append(el('i','ap-joint'));if(i===source||i===valve||outlet>=0)tag(n,i===source?'💧':i===valve?'⟳':codes[outlet]);
      });
      if(wet.has(sinks[wanted])){p.solved();return;}
      if(focus>=0)p.board.children[focus]?.focus({preventScroll:true});
      const other=sinks.findIndex(i=>wet.has(i));
      if(other>=0)p.status('Greenhouse '+codes[other]+' grows '+terms[other].word+'. Reroute the water for the clue.','水流到了「'+terms[other].zh+'」溫室。依線索調整閥門與水管。');
      else p.status(wet.size+' pipes carry water. The gold wheel switches branches.',wet.size+' 格已通水。金色轉輪可以切換支線。');
    }
    function reset(){masks=[...initial];branch=rotateFrom;draw();}
    p.tools.append(p.button('Pipe hint','水管提示',()=>{
      const first=seq.find(i=>masks[i]!==base[i]),i=first??valve;
      p.board.children[i]?.classList.add('ap-hint-cell');p.board.children[i]?.focus({preventScroll:true});
      if(first===undefined)p.status('Now set the valve for the greenhouse in your clue.','水管已經接好，請將閥門轉向符合線索的溫室。');
      else{const ds=['N','E','S','W'].filter((_,j)=>base[i]&1<<j).join(' + ');p.status('Connect '+ds+' at the marked pipe.','標出的水管可連接 '+ds+'。N 北、E 東、S 南、W 西。');}
    }),p.button('Reset','重來',reset));reset();
  }

  function startMirror(g){
    const p=puzzle(g,'mirror-beam','Each receiver has a word. Use its meaning to choose the destination. Flip mirrors to steer photons to that receiver.','每座接收站有專屬單字。讀線索決定目的地，翻轉鏡片，把光束導向相應的站點。');
    const setups=[
      {size:5,source:10,mirrors:[12,7,17],exits:[9,5,15,19],rocks:[2,22,4]},
      {size:6,source:24,mirrors:[26,14,16,10,22],exits:[11,7,19,23],rocks:[27,2,30,34]},
      {size:7,source:42,mirrors:[44,30,32,18,16,9,23],exits:[13,7,21,27],rocks:[46,29,4,34,38]}
    ];
    const setup=setups[variant(g)],cols=setup.size;
    const indices=Array.from({length:cols},(_,r)=>Array.from({length:cols},(_,c)=>r*cols+c));
    const coords=transformRows(indices,p.rng.int(8)).flat(),at=i=>coords.indexOf(i);
    const source=at(setup.source),baseMirrors=setup.mirrors.map(at),first=direction(source,baseMirrors[0],cols),exits=setup.exits.map(at),boulders=setup.rocks.map(at);
    const terms=p.words(4),codes=['A','B','C','D'],wanted=terms.findIndex(w=>w.word===g.word.word);
    p.legend(terms,codes);const initial=new Map(baseMirrors.map(i=>[i,p.rng.int(2)]));
    // Always start with the first reflector turned away from the rest of the optics.
    const firstMirror=baseMirrors[0],afterFirst=direction(firstMirror,baseMirrors[1],cols);
    initial.set(firstMirror,(first^1)===afterFirst?0:1);
    let mirrors=new Map(initial);
    if(beam().out===wanted){initial.set(firstMirror,1-initial.get(firstMirror));mirrors=new Map(initial);}
    function beam(){
      const edges=Array(cols*cols).fill(0),visited=new Set();let i=source,d=first;
      while(!visited.has(i*4+d)){
        visited.add(i*4+d);edges[i]|=1<<d;i=stepCell(i,d,cols,cols);if(i<0)break;edges[i]|=1<<((d+2)%4);
        if(exits.includes(i))return {edges,out:exits.indexOf(i)};if(boulders.includes(i))break;
        if(mirrors.has(i))d=mirrors.get(i)?(d^1):3-d;
      }
      return {edges,out:-1};
    }
    function draw(focus=-1){
      const {edges,out}=beam();grid(p.board,cols,'ap-optics');
      for(let i=0;i<cols*cols;i++){
        const mirror=mirrors.has(i),rock=boulders.includes(i),receiver=exits.indexOf(i);
        const title=mirror?'Mirror '+(Math.floor(i/cols)+1)+','+(i%cols+1):receiver>=0?'Receiver '+codes[receiver]:i===source?'Light source':rock?'Rock':'';
        const n=cell(p.board,'',title,mirror?()=>{mirrors.set(i,1-mirrors.get(i));draw(i);}:null,mirror?'ap-mirr-cell':rock?'ap-boulder':'');n.dataset.cell=i;
        if(mirror)n.dataset.slash=mirrors.get(i);if(i===source)n.dataset.direction=first;if(rock)n.dataset.rock='1';if(receiver>=0)n.dataset.outlet=codes[receiver];
        for(let d=0;d<4;d++)if(edges[i]&(1<<d))portMark(n,d,'ap-ray');
        if(mirror){const bar=el('i','ap-glass');bar.style.transform='translate(-50%,-50%) rotate('+(mirrors.get(i)?-45:45)+'deg)';n.append(bar);}
        else if(receiver>=0||i===source||rock){const marker=el('span','ap-optic-marker');marker.textContent=receiver>=0?'💎':i===source?'🔦':'🪨';n.append(marker);if(receiver>=0)tag(n,codes[receiver]);}
      }
      if(out===wanted){p.solved();return;}if(focus>=0)p.board.children[focus]?.focus({preventScroll:true});
      if(out>=0)p.status('Receiver '+codes[out]+' decoded '+terms[out].word+' ('+terms[out].definition+'). Change the beam’s route.','接收站 '+codes[out]+' 讀到「'+terms[out].zh+'」。試著把光導向符合線索的站。');
      else p.status('Follow the light to the first mirror that sends it off course.','沿著光找到第一面把光帶離航線的鏡子。');
    }
    p.tools.append(p.button('Trace the beam','追蹤光束',()=>{
      const r=beam();let last=-1;for(const i of baseMirrors)if(r.edges[i])last=i;if(last>=0){p.board.children[last].classList.add('ap-hint-cell');p.board.children[last].focus({preventScroll:true});}
      p.status('The highlighted mirror is receiving light. Test its other direction.','亮框的鏡子接到了光，可以試試另一個方向。');
    }),p.button('Reset','重來',()=>{mirrors=new Map(initial);draw();}));mirrors=new Map(initial);draw();
  }

  function startWordTrail(g){
    const p=puzzle(g,'word-trail','Three exam words are hiding here. Use the meaning to decide which one to collect. Tap the first and last letters along one straight line; a word may run backwards.','字陣中藏著三個考試單字。讀線索找出要收集的那個字，沿直線點起點和終點，字也可能反向排列。');
    const terms=p.words(3,w=>w.word.length<=8),codes=['•','•','•'];p.legend(terms,codes);
    const longest=Math.max(...terms.map(w=>w.word.length)),cols=Math.max(7,longest),rows=Math.min(8,cols);
    const letters=Array(rows*cols).fill(''),paths=new Map(),allDirs=[...dirs,[1,1],[1,-1],[-1,1],[-1,-1]];
    for(const term of [...terms].sort((a,b)=>b.word.length-a.word.length)){
      const word=term.word.toUpperCase(),pathsForWord=[];
      for(let i=0;i<letters.length;i++)for(const [dr,dc] of allDirs){
        const r=Math.floor(i/cols),c=i%cols;
        if(!inBounds(r+(word.length-1)*dr,c+(word.length-1)*dc,rows,cols))continue;
        const path=Array.from(word,(_,j)=>(r+j*dr)*cols+c+j*dc);
        if(path.every((v,j)=>!letters[v]||letters[v]===word[j]))pathsForWord.push(path);
      }
      if(!pathsForWord.length){
        // Three separate rows are always available even for the longest exam word.
        letters.fill('');paths.clear();
        const rr=p.rng.shuffle(Array.from({length:rows},(_,j)=>j));
        terms.forEach((w,k)=>{const t=w.word.toUpperCase(),start=p.rng.int(cols-t.length+1),back=p.rng.int(2);
          const path=Array.from(t,(ch,j)=>rr[k]*cols+start+(back?t.length-1-j:j));path.forEach((v,j)=>letters[v]=t[j]);paths.set(t,path);});
        break;
      }
      const path=p.rng.pick(pathsForWord);path.forEach((v,j)=>letters[v]=word[j]);paths.set(word,path);
    }
    for(let i=0;i<letters.length;i++)if(!letters[i])letters[i]=p.rng.pick([... 'AEIOULNRSTCHMFPGBKYW']);
    let start=-1;const excluded=new Set(),collected=new Set();
    function draw(focus=-1){
      grid(p.board,cols,'ap-thicket');
      letters.forEach((ch,i)=>{const n=cell(p.board,ch,'Letter '+ch+', row '+(Math.floor(i/cols)+1)+', column '+(i%cols+1),()=>select(i),start===i?'ap-letter-on':excluded.has(i)?'ap-decoy-word':collected.has(i)?'ap-found-word':'');n.dataset.cell=i;n.setAttribute('aria-pressed',String(start===i));});
      if(focus>=0)p.board.children[focus]?.focus({preventScroll:true});
    }
    function select(i){
      if(start<0){start=i;draw(i);p.status('Now choose the last letter.','再點最後一個字母。');return;}
      const r=Math.floor(start/cols),c=start%cols,dy=Math.floor(i/cols)-r,dx=i%cols-c,n=Math.max(Math.abs(dy),Math.abs(dx))+1;
      const straight=!dy||!dx||Math.abs(dy)===Math.abs(dx);
      const track=straight?Array.from({length:n},(_,j)=>(r+j*Math.sign(dy))*cols+c+j*Math.sign(dx)):[];
      const attempt=track.map(v=>letters[v]).join('').toLowerCase();start=-1;
      const term=terms.find(w=>w.word===attempt);
      if(term?.word===g.word.word){track.forEach(v=>collected.add(v));draw(i);p.solved();return;}
      if(term){track.forEach(v=>excluded.add(v));draw(i);p.status('You found '+term.word+'! It means “'+term.definition+'” Find the word for your clue.','找到了 '+term.word+'，意思是「'+term.zh+'」。再找符合本關線索的字。');}
      else{draw(i);p.status('No listed word follows that line. Try another start or direction.','這條線上沒有圖例中的單字，試試其他起點或方向。');}
    }
    p.tools.append(p.button('Hear target','聽目標字',()=>g.speak(g.word.word)),p.button('Find the first letter','首字提示',()=>{
      start=paths.get(g.word.word.toUpperCase())[0];draw(start);p.status('Start here and follow the letters in a straight line.','從這格沿直線尋找後續字母。');
    }));draw();p.status('Choose the word that matches the dispatch.','找出符合任務線索的單字。');
  }

  function startBridges(g){
    const p=puzzle(g,'island-bridges','Tap two islands in a straight line to cycle through one, two, or no bridges. Match each number and connect the whole map. Then move the scout along the bridges to the word on the dispatch.','點同列或同行的兩座島，切換一座橋、兩座橋或拆除。每座島的橋數須剛好符合數字，所有小島要相通，橋不能交叉。完成後，帶隊員沿橋走到符合線索的碼頭。');
    const k=variant(g),pointsByLevel=[
      [[0,0],[4,0],[0,4],[4,4]],
      [[0,0],[2,0],[4,0],[0,4],[2,4],[4,4]],
      [[0,0],[2,0],[4,0],[0,2],[4,2],[0,4],[2,4],[4,4]]
    ];
    // Each set of island totals was exhaustively checked for one connected solution.
    const totals=[
      ['3131','3243','2244','2424','3423','1313','2143','4242','1133','4343'],
      ['222442','453244','323213','124344','111243','144144','443454','353144','241153','122331'],
      ['21245433','31244112','31254232','23342343','14222454','42244211','12342431','21253232','12224454','22154312']
    ];
    const transformed=transformRows(Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>r*5+c)),p.rng.int(8)).flat();
    const points=pointsByLevel[k].map(([x,y])=>{const i=transformed.indexOf(y*5+x);return [i%5,Math.floor(i/5)];});
    const target=Array.from(p.rng.pick(totals[k]),Number);
    const stations=p.rng.shuffle(points.map((_,i)=>i)),ports=stations.slice(0,3),home=stations[3];
    const terms=p.words(3),codes=['A','B','C'];p.legend(terms,codes);
    let sailing=false,boat=home;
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
      if(!sailing&&degrees.every((n,i)=>n===target[i])){
        const seen=new Set([0]),q=[0];while(q.length){for(const j of neighbors[q.pop()])if(!seen.has(j)){seen.add(j);q.push(j);}}
        if(seen.size===points.length){sailing=true;chosen=-1;p.status('Bridges ready! Follow the connected islands to the word port.','橋已通行！帶隊員沿已建好的橋前往目標碼頭。');}
        else p.status('The totals match. Connect the separate island groups.','數字正確了，還要連接分開的島群。');
      }
      points.forEach(([x,y],i)=>{
        const b=el('button','ap-island'+(chosen===i?' ap-island-selected':'')+(degrees[i]===target[i]?' ap-island-done':''));
        b.type='button';b.dataset.target=target[i];b.dataset.x=x;b.dataset.y=y;if(sailing){b.classList.toggle('ap-hop',neighbors[boat].includes(i));if(boat===i)b.dataset.scout='1';}b.style.left=loc(x)+'%';b.style.top=loc(y)+'%';b.dataset.island=i;
        b.innerHTML='<b>'+target[i]+'</b><small>'+degrees[i]+' / '+target[i]+'</small>';
        const port=ports.indexOf(i);if(port>=0){tag(b,codes[port]);b.dataset.port=codes[port];}
        if(sailing&&i===boat){const ship=el('span','ap-bridge-scout');ship.textContent='🦊';b.append(ship);}
        b.setAttribute('aria-label',(port>=0?'Port '+codes[port]+' '+terms[port].word+' · ':'')+'Island '+(i+1)+', bridges '+degrees[i]+' of '+target[i]);b.setAttribute('aria-pressed',String(i===chosen));
        b.addEventListener('click',()=>{
          if(!sailing){pick(i);return;}
          if(!neighbors[boat].includes(i)){p.status('Step to an island joined to yours by a bridge.','只能走到有橋直接相連的島。');return;}
          boat=i;draw(i);
          if(port>=0&&terms[port].word===g.word.word){p.solved();return;}
          if(port>=0)p.status('This is '+terms[port].word+' ('+terms[port].definition+'). Continue to the matching port.','目前在「'+terms[port].zh+'」碼頭，再走到符合線索的碼頭。');
          else p.status('Choose the next connected island.','選擇下一座相連的島。');
        });p.board.append(b);
      });
      if(focus>=0)p.board.querySelector('[data-island="'+focus+'"]')?.focus({preventScroll:true});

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
    p.tools.append(p.button('Clear bridges','拆除全部',()=>{for(const e of edges.values())e.n=0;chosen=-1;sailing=false;boat=home;draw();p.status('Choose two islands to start a bridge.','點兩座島開始搭橋。');}));
    draw();p.status('Start with an island that has only two possible neighbors.','先從只有兩個可能鄰居的小島開始。');
  }
  function runs(bits){
    const result=[];let n=0;for(const x of [...bits,false]){if(x)n++;else if(n){result.push(n);n=0;}}
    return result.length?result:[0];
  }
  function startPicross(g){
    const p=puzzle(g,'pixel-picross','Choose the ink named by the clue. Each number counts a run of painted squares. Finish the picture in the right ink; tap a square with another ink to repaint it.','先找出線索指定的墨水。數字代表連續塗色格數，用正確墨水完成圖畫。選新墨水後點舊格即可改色。');
    const patterns=[
      ['00100','01110','11111','01110','00100'],['01010','11111','11111','01110','00100'],['00100','10101','11111','00100','01110'],
      ['11111','10001','10101','10001','11111'],['00100','01110','11111','00100','00100'],['01110','10000','11110','10000','01110'],
      ['11110','10001','11110','10001','11110'],['00100','01110','00100','01110','11111']
    ];
    const art=transformRows(p.rng.pick(patterns),p.rng.int(8)),rows=art.map(s=>runs(s.map(c=>c==='1'))),cols=Array.from({length:5},(_,c)=>runs(art.map(s=>s[c]==='1')));
    const terms=p.words(3),target=terms.findIndex(w=>w.word===g.word.word)+1,colors=['#775d94','#38857a','#b56b4e'],values=Array(25).fill(0);
    let mode=0;
    const inks=terms.map((w,i)=>{
      const b=el('button','ap-action ap-ink');b.type='button';b.lang='en';b.textContent=w.word;b.style.setProperty('--ink',colors[i]);b.dataset.ink=i+1;b.dataset.code=String.fromCharCode(65+i);
      b.addEventListener('click',()=>{mode=i+1;sync();p.status('Brush loaded with '+w.word+'.','畫筆已換上 '+w.word+' 墨水。');});p.tools.append(b);return b;
    });
    const cross=p.button('Mark X','標記 X',()=>{mode=-1;sync();});
    function sync(){inks.forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i+1)));cross.setAttribute('aria-pressed',String(mode===-1));}
    function draw(focus=-1){
      p.board.className='ap-board ap-picross';p.board.replaceChildren();
      const rowDone=rows.map((x,r)=>String(x)===String(runs(values.slice(r*5,r*5+5).map(v=>v>0))));
      const colDone=cols.map((x,c)=>String(x)===String(runs(art.map((_,r)=>values[r*5+c]>0))));
      const corner=el('span','ap-clue ap-corner');corner.textContent='▦';p.board.append(corner);
      cols.forEach((nums,i)=>{const n=el('span','ap-clue'+(colDone[i]?' ap-clue-done':''));n.textContent=nums.join(' ');n.dataset.colClue=nums.join(',');n.setAttribute('aria-label','Column '+(i+1)+': '+nums.join(', '));p.board.append(n);});
      rows.forEach((nums,r)=>{
        const clue=el('span','ap-clue'+(rowDone[r]?' ap-clue-done':''));clue.textContent=nums.join(' ');clue.dataset.rowClue=nums.join(',');clue.setAttribute('aria-label','Row '+(r+1)+': '+nums.join(', '));p.board.append(clue);
        for(let c=0;c<5;c++){
          const i=r*5+c,v=values[i],name=v>0?terms[v-1].word:v<0?'X':'empty';
          const b=cell(p.board,v<0?'×':v>0?String.fromCharCode(64+v):'','Row '+(r+1)+' column '+(c+1)+', '+name,()=>{
            if(!mode){p.status('Choose a word ink first.','請先選一種單字墨水。');return;}
            values[i]=values[i]===mode?0:mode;draw(i);
          },'ap-pixel ap-val-'+(v>0?1:v<0?2:0));
          b.dataset.pixel=i;b.dataset.ink=v;if(v>0){b.style.background=colors[v-1];b.style.color='#fff';}b.setAttribute('aria-pressed',String(v>0));
        }
      });
      const mismatch=values.filter(v=>v>0&&v!==target).length;
      if(rowDone.every(Boolean)&&colDone.every(Boolean)){
        if(!mismatch){p.solved();return;}
        p.status('Picture complete! Repaint the '+mismatch+' squares whose ink does not match the clue.','圖形正確了！還有 '+mismatch+' 格需要改成線索指定的墨水。');
      }else p.status(rowDone.filter(Boolean).length+' / 5 rows · '+colDone.filter(Boolean).length+' / 5 columns',rowDone.filter(Boolean).length+' / 5 橫列 · '+colDone.filter(Boolean).length+' / 5 直行');
      if(focus>=0)p.board.querySelector('[data-pixel="'+focus+'"]')?.focus({preventScroll:true});
    }
    p.tools.append(cross,p.button('Reset','重來',()=>{values.fill(0);mode=0;sync();draw();}));sync();draw();
  }

  function startPacking(g){
    const p=puzzle(g,'quilt-pack','Pick the word fabric for patch A. Turn and fit four pieces onto the blanket. The gold dot marks the square you tap. Lift a piece by tapping it in the tray.','A 片要用符合線索的單字布。旋轉拼片，把金點對齊想放的格子，鋪滿整張墊。點托盤裡的拼片可拿起。');
    const choices=[['AABB','ACCB','ADCB','DDCC'],['AAAB','CDAB','CDDB','CCDB'],['ABBB','AABC','DACC','DDDC'],
      ['AABB','ACBB','ACCC','DDDD'],['AAAB','DCCB','DCCB','DDDB']];
    // A solvable cut of the blanket is reflected or turned before its pieces are mixed.
    const patterns=transformRows(p.rng.pick(choices),p.rng.int(8)).map(row=>row.join(''));
    const all=['A','B','C','D'],colors=['#d78a63','#72a88b','#9091bd','#d2b35f'];
    const terms=p.words(3),fabrics=['#ca7856','#528d94','#9d74a5'];
    let dye=-1;
    function normalize(cells){
      const sorted=cells.map(x=>[...x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const [r,c]=sorted[0];return sorted.map(([y,x])=>[y-r,x-c]);
    }
    const pieces=all.map((ch,i)=>{
      const points=[];patterns.forEach((row,r)=>[...row].forEach((v,c)=>{if(v===ch)points.push([r,c]);}));
      const spin=p.rng.int(4);return {name:ch,color:colors[i],base:normalize(points),turn:spin,spin,placed:null};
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
        const label=el('b');label.textContent=piece.name+(piece.placed?' ✓':'');b.dataset.rotation=piece.turn;b.append(miniature(piece),label);b.addEventListener('click',()=>{piece.placed=null;selected=i;repaint();p.status('Tap a square for the gold dot.','點一下金點要放的位置。');});tray.append(b);
      });
      grid(p.board,4,'ap-patchwork');
      for(let i=0;i<16;i++){
        const occupant=pieces.find(piece=>piece.placed?.includes(i));
        const b=cell(p.board,occupant?.name||'','Square '+(Math.floor(i/4)+1)+','+(i%4+1)+(occupant?' · piece '+occupant.name:''),()=>place(i),occupant?'ap-sewn':'');b.dataset.square=i;
        if(occupant){b.style.backgroundColor=occupant.color;if(occupant.name==='A'&&dye>=0)b.title=terms[dye].word;}
      }
    }
    function place(i){
      if(selected<0){
        const q=pieces.findIndex(t=>t.placed?.includes(i));if(q<0)return;pieces[q].placed=null;selected=q;repaint();return;
      }
      if(selected===0&&dye<0){p.status('Choose the word fabric for A before sewing it.','請先選 A 片的單字布，再縫到墊子上。');return;}
      const piece=pieces[selected],r=Math.floor(i/4),c=i%4,points=shape(piece).map(([yy,xx])=>[r+yy,c+xx]);
      if(points.some(([yy,xx])=>!inBounds(yy,xx,4,4)||pieces.some(other=>other.placed?.includes(yy*4+xx)))){p.status('This piece hangs over the edge or overlaps another. Rotate it or choose another anchor.','這片布超出邊界或與其他布重疊。試著旋轉或換個金點位置。');return;}
      piece.placed=points.map(([yy,xx])=>yy*4+xx);selected=pieces.findIndex(q=>!q.placed);
      if(selected===-1){
        repaint();if(terms[dye]?.word===g.word.word){p.solved();return;}
        p.status('The pieces fit, but A says '+terms[dye].word+' ('+terms[dye].definition+'). Choose a different fabric for A and replace it.','拼圖形狀正確，A 片是「'+terms[dye].zh+'」。換成線索指定的布，再把 A 片放回去。');return;
      }
      repaint();p.status('Piece '+pieces[selected].name+' is ready.', '接著放入 '+pieces[selected].name+' 號拼片。');
    }
    const fabricsRow=el('div','ap-fabrics');p.tools.prepend(fabricsRow);
    const labels=terms.map((w,i)=>{
      const b=el('button','ap-action ap-ink');b.type='button';b.textContent=w.word;b.lang='en';b.dataset.fabric=i;b.style.setProperty('--ink',fabrics[i]);b.setAttribute('aria-pressed','false');
      b.addEventListener('click',()=>{
        dye=i;pieces[0].placed=null;pieces[0].color=fabrics[i];selected=0;
        labels.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)));
        repaint();p.status('Patch A is now printed with '+w.word+'. Position it on the blanket.','A 片已換成 '+w.word+' 單字布，請放上墊子。');
      });fabricsRow.append(b);return b;
    });
    p.tools.append(p.button('↻ Turn piece','↻ 轉動拼片',()=>{if(selected>=0){const piece=pieces[selected];piece.turn=(piece.turn+1)%4;repaint();}}),
      p.button('Start over','重新鋪設',()=>{pieces.forEach((piece,i)=>{piece.turn=piece.spin;piece.placed=null;});dye=-1;pieces[0].color=colors[0];labels.forEach(n=>n.setAttribute('aria-pressed','false'));selected=0;repaint();p.status('Choose where to place A.','選擇 A 片的位置。');}));
    repaint();p.status('The gold dot marks the square you tap.','金點是你要在墊子上點選的位置。');
  }
  register('crate-trail',startWarehouse);register('sky-mosaic',startMosaic);register('spring-pipes',startPipes);
  register('mirror-beam',startMirror);register('word-trail',startWordTrail);register('quilt-pack',startPacking);
  register('island-bridges',startBridges);register('pixel-picross',startPicross);register('key-maze',startMaze);
})();
