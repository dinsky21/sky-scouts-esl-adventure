(() => {
  'use strict';
  const names={
    'crate-trail':['Cargo Coves','港口推箱','📦','Deliver the word parcel to the dock named by its meaning.','依字義把包裹推到正確的碼頭。'],
    'sky-mosaic':['Balloon Mosaic','熱氣球拼圖','🎈','Slide three word parts into the gold postmark on the postcard.','滑動三塊字片，在明信片的金色郵戳拼出目標字。'],
    'spring-pipes':['Spring Works','山泉水道','💧','Water the greenhouse that matches the clue.','把山泉引到線索指定的溫室。'],
    'mirror-beam':['Prism Post','稜鏡燈塔','🪞','Aim the beam at the word receiver named by the clue.','把光引到符合字義的接收站。'],
    'word-trail':['Letter Thicket','森林找字','🔎','Find the word that fits the clue among other hidden words.','從字陣裡的多個單字找出符合線索的字。'],
    'quilt-pack':['Patchwork Camp','營地拼布','🧩','Flip the fabric and stitch a word across the numbered pins.','翻轉字布，把單字依序縫進墊上的針位。'],
    'island-bridges':['Island Bridges','群島數橋','🌉','Build bridges to match every island number.','連接所有小島，讓橋數符合島上的數字。'],
    'pixel-picross':['Pixel Postcard','像素數織','🟪','Print a picture with the first and last letters of the mystery word.','用目標字的首尾字母蓋章，印出藏在數字裡的圖案。'],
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

  // Three printed parts keep the complete spelling legible on small tiles.
  function parts(word){
    const cut1=Math.ceil(word.length/3),cut2=cut1+Math.ceil((word.length-cut1)/2);
    return [word.slice(0,cut1),word.slice(cut1,cut2),word.slice(cut2)];
  }
  function startMosaic(g){
    const p=puzzle(g,'sky-mosaic','Slide tiles next to the open space. Spell the word for the clue across the gold postmark, from left to right.','滑動與空位相鄰的字塊，從左到右在金色郵戳列拼出符合線索的單字。');
    const terms=p.words(3),others=terms.filter(w=>w.word!==g.word.word),picture=mosaicArt(p.rng.int(3));
    p.legend(terms,['•','•','•']);
    const letters=[...parts(g.word.word),...parts(others[0].word),...p.rng.shuffle(parts(others[1].word)).slice(0,2)];
    const strip=[3,4,5],empty=8;
    function imprint(arr){return strip.map(i=>arr[i]===empty?'':letters[arr[i]]).join('');}
    function scramble(){
      // Begin at a legal solution, then scramble without immediately undoing a move.
      const spare=p.rng.shuffle([3,4,5,6,7,empty]),solved=[...spare.slice(0,3),0,1,2,...spare.slice(3)];
      const state=[...solved];let gap=state.indexOf(empty),from=-1;
      for(let n=0;n<128&&(n<12+variant(g)*4||strip.filter(i=>solved[i]===state[i]).length>1||terms.some(w=>w.word===imprint(state)));n++){
        const options=dirs.map((_,d)=>stepCell(gap,d,3,3)).filter(i=>i>=0&&i!==from),next=p.rng.pick(options);
        [state[next],state[gap]]=[state[gap],state[next]];from=gap;gap=next;
      }
      if(terms.some(w=>w.word===imprint(state))){
        const next=gap<3?gap+3:gap-3;[state[gap],state[next]]=[state[next],state[gap]];
      }
      return state;
    }
    const initial=scramble(),history=[];let state=[...initial];
    p.board.style.setProperty('--postcard','url('+picture+')');
    function draw(focus=-1){
      grid(p.board,3,'ap-mosaic ap-postcard');
      state.forEach((tile,i)=>{
        const inStrip=strip.includes(i),blank=tile===empty;
        const n=cell(p.board,blank?'':letters[tile],(blank?'Open space':'Stamp '+letters[tile])+', row '+(1+Math.floor(i/3))+', column '+(1+i%3),blank?null:()=>slide(i),'ap-mailtile'+(inStrip?' ap-print-row':'')+(blank?' ap-gap':''));
        if(!blank){n.dataset.tile=tile;n.dataset.chunk=letters[tile];n.lang='en';}
        if(inStrip)n.dataset.postmark=strip.indexOf(i)+1;
      });
      if(focus>=0)p.board.querySelector('[data-tile="'+focus+'"]')?.focus({preventScroll:true});
    }
    function slide(i){
      const gap=state.indexOf(empty);
      if(Math.abs(i%3-gap%3)+Math.abs(Math.floor(i/3)-Math.floor(gap/3))!==1){p.status('Only a tile beside the open space can slide.','只有空位旁的字塊可以滑入。');return;}
      history.push([...state]);const moved=state[i];[state[i],state[gap]]=[state[gap],state[i]];draw(moved);
      const word=imprint(state),other=strip.every(j=>state[j]!==empty)&&others.find(w=>w.word===word);
      if(!strip.some(j=>state[j]===empty)&&word===g.word.word){p.solved();return;}
      if(other){p.status('Your postmark says '+other.word+' ('+other.definition+'). Try the word on your dispatch.','郵戳拼成了 '+other.word+'（'+other.zh+'），再試試符合任務線索的字。');return;}
      const read=strip.map(j=>state[j]===empty?'□':letters[state[j]]).join(' · ');p.status('Postmark: '+read,'目前郵戳：'+read);
    }
    p.tools.append(p.button('Undo slide','退一步',()=>{if(history.length){state=history.pop();draw();p.status('Slide undone.','已退回上一步。');}}),p.button('Hear word','聽單字',()=>g.speak(g.word.word)),p.button('Reset','重來',()=>{state=[...initial];history.length=0;draw();p.status('Read the three gold squares from left to right.','由左往右讀三格金色郵戳。');}));
    draw();p.status('The gold squares print the postcard. Other tiles can sit anywhere.','金色三格會印成郵戳，其他字塊可停在任何位置。');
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
    const p=puzzle(g,'pixel-picross','Make a two-tone print. Use the first letter of the clue word in ☀ squares. Use its last letter in ☾ squares. Numbers count runs of stamped squares.','印製雙色圖案。☀ 格蓋線索單字的第一個字母，☾ 格蓋最後一個字母。數字表示連續蓋章的格數。');
    const patterns=[
      ['00100','01110','11111','01110','00100'],['01010','11111','11111','01110','00100'],['00100','10101','11111','00100','01110'],
      ['11111','10001','10101','10001','11111'],['00100','01110','11111','00100','00100'],['01110','10000','11110','10000','01110'],
      ['11110','10001','11110','10001','11110'],['00100','01110','00100','01110','11111']
    ];
    const art=transformRows(p.rng.pick(patterns),p.rng.int(8)),rows=art.map(s=>runs(s.map(c=>c==='1'))),cols=Array.from({length:5},(_,c)=>runs(art.map(s=>s[c]==='1')));
    const ends=w=>[w.word[0],w.word.at(-1)],wanted=ends(g.word),terms=p.words(3,w=>ends(w).join('')!==wanted.join(''));
    p.legend(terms,['•','•','•']);
    const letters=p.rng.shuffle([...new Set(terms.flatMap(ends))]),paints=['#7963a1','#437f71','#a15e47','#486b99','#9a567d','#7c713f'];
    const split=p.rng.int(4),zone=(r,c)=>Number([r>=2,c>=3,r<3,c<2][split]),values=Array(25).fill('');
    const keys=['☀','☾'];let mode='';
    const inks=letters.map((letter,i)=>{
      const b=el('button','ap-action ap-ink ap-letterstamp');b.type='button';b.lang='en';b.textContent=letter.toUpperCase();b.style.setProperty('--ink',paints[i]);b.dataset.ink=letter;
      b.addEventListener('click',()=>{mode=letter;sync();p.status('Stamp '+letter.toUpperCase()+' ready.','已裝上 '+letter.toUpperCase()+' 字母章。');});p.tools.append(b);return b;
    });
    const cross=p.button('Mark X','標記 X',()=>{mode='×';sync();});
    function sync(){inks.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.ink)));cross.setAttribute('aria-pressed',String(mode==='×'));}
    function draw(focus=-1){
      p.board.className='ap-board ap-picross';p.board.replaceChildren();
      const painted=v=>!!v&&v!=='×';
      const rowDone=rows.map((x,r)=>String(x)===String(runs(values.slice(r*5,r*5+5).map(painted))));
      const colDone=cols.map((x,c)=>String(x)===String(runs(art.map((_,r)=>painted(values[r*5+c])))));
      const corner=el('span','ap-clue ap-corner');corner.textContent='▦';p.board.append(corner);
      cols.forEach((nums,i)=>{const n=el('span','ap-clue'+(colDone[i]?' ap-clue-done':''));n.textContent=nums.join(' ');n.dataset.colClue=nums.join(',');n.setAttribute('aria-label','Column '+(i+1)+': '+nums.join(', '));p.board.append(n);});
      rows.forEach((nums,r)=>{
        const clue=el('span','ap-clue'+(rowDone[r]?' ap-clue-done':''));clue.textContent=nums.join(' ');clue.dataset.rowClue=nums.join(',');clue.setAttribute('aria-label','Row '+(r+1)+': '+nums.join(', '));p.board.append(clue);
        for(let c=0;c<5;c++){
          const i=r*5+c,v=values[i],side=zone(r,c),b=cell(p.board,v.toUpperCase(),'Row '+(r+1)+', column '+(c+1)+', '+(side?'moon, last letter':'sun, first letter')+', '+(v||'empty'),()=>{
            if(!mode){p.status('Choose a letter stamp first.','請先選字母章。');return;}values[i]=values[i]===mode?'':mode;draw(i);
          },'ap-pixel ap-duotone ap-zone-'+side);
          b.dataset.pixel=i;b.dataset.ink=v;b.dataset.zone=side?'last':'first';if(painted(v)){b.style.background=paints[letters.indexOf(v)];b.style.color='white';}
          const sigil=el('small','ap-lightmark');sigil.textContent=keys[side];sigil.setAttribute('aria-hidden','true');b.append(sigil);b.setAttribute('aria-pressed',String(painted(v)));
        }
      });
      if(rowDone.every(Boolean)&&colDone.every(Boolean)){
        const wrong=[0,0];values.forEach((v,i)=>{const z=zone(Math.floor(i/5),i%5);if(painted(v)&&v!==wanted[z])wrong[z]++;});
        if(!wrong[0]&&!wrong[1]){p.solved();return;}
        const signs=keys.filter((_,i)=>wrong[i]).join(' + ');
        p.status('The picture is ready. Check the letter stamps in '+signs+' squares.','圖案完成了！請檢查 '+signs+' 格裡的字母章。');
      }else p.status(rowDone.filter(Boolean).length+' / 5 rows · '+colDone.filter(Boolean).length+' / 5 columns',rowDone.filter(Boolean).length+' / 5 橫列 · '+colDone.filter(Boolean).length+' / 5 直行');
      if(focus>=0)p.board.querySelector('[data-pixel="'+focus+'"]')?.focus({preventScroll:true});
    }
    p.tools.append(cross,p.button('Reset','重來',()=>{values.fill('');mode='';sync();draw();}));sync();draw();
  }

  function startPacking(g){
    const p=puzzle(g,'quilt-pack','Sew the word from the clue. Cover pins 1, 2, 3 with its three parts in order. Each patch turns and flips to another printed part. Cover ★ with the star patch.','把符合線索的單字縫進野餐墊。依字母順序把三段字塊放在針位 1、2、3，星星片放在 ★。每片可以旋轉，也可翻面換字。');
    const cuts=[['AABB','ACCB','ADCB','DDCC'],['AAAB','CDAB','CDDB','CCDB'],['ABBB','AABC','DACC','DDDC'],
      ['AABB','ACBB','ACCC','DDDD'],['AAAB','DCCB','DCCB','DDDB']];
    const pattern=transformRows(p.rng.pick(cuts),p.rng.int(8)).flat(),goal=parts(g.word.word);
    const terms=p.words(2,w=>parts(w.word).every((s,i)=>s!==goal[i])),other=parts(terms.find(w=>w.word!==g.word.word).word);
    p.legend(terms,['•','•']);
    const ids=['A','B','C','D'],colors=['#bf7356','#5b9278','#8a7fac','#aa853e'],order=p.rng.shuffle([0,1,2,3]);
    function normalize(coords){
      const sorted=coords.map(x=>[...x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),[r,c]=sorted[0];return sorted.map(([y,x])=>[y-r,x-c]);
    }
    const pieces=ids.map((id,i)=>{
      const cells=pattern.flatMap((v,j)=>v===id?[j]:[]),pin=order[i],turn=p.rng.int(4),face=p.rng.int(2);
      const faces=pin===3?['★','★']:p.rng.shuffle([goal[pin],other[pin]]);
      return {id,color:colors[i],pin,anchor:p.rng.pick(cells),base:normalize(cells.map(v=>[Math.floor(v/4),v%4])),faces,turn,face,spin:turn,flip:face,placed:null};
    });
    const misprinted=pieces.find(q=>q.pin<3);
    if(pieces.every(q=>q.pin===3||q.faces[q.face]===goal[q.pin])){misprinted.face=1-misprinted.face;misprinted.flip=misprinted.face;}
    function shape(piece){let cells=piece.base;for(let i=0;i<piece.turn;i++)cells=normalize(cells.map(([r,c])=>[c,-r]));return cells;}
    function mark(pin){return pin===3?'★':String(pin+1);}
    let selected=0;const tray=el('div','ap-swatches ap-quilt-tray');p.tools.append(tray);
    function draw(focus=''){
      tray.replaceChildren();
      pieces.forEach((q,i)=>{
        const b=el('button','ap-swatch'+(selected===i?' ap-chosen':'')+(q.placed?' ap-laid':'')),coords=shape(q);
        b.type='button';b.dataset.piece=q.id;b.dataset.chunk=q.faces[q.face];b.setAttribute('aria-label',q.faces[q.face]+(q.placed?' · lift patch':' · select patch'));b.setAttribute('aria-pressed',String(selected===i));
        const sample=el('span','ap-mini-shape'),min=Math.min(...coords.map(([r,c])=>c)),max=Math.max(...coords.map(([r,c])=>c)),height=Math.max(...coords.map(([r,c])=>r))+1;
        sample.style.gridTemplateColumns='repeat('+(max-min+1)+',8px)';sample.style.gridTemplateRows='repeat('+height+',8px)';
        coords.forEach(([r,c],j)=>{const ql=el('i',j?'':'ap-dot');ql.style.gridRow=r+1;ql.style.gridColumn=c-min+1;ql.style.background=q.color;sample.append(ql);});
        const text=el('b');text.textContent=q.faces[q.face];text.lang='en';b.append(sample,text);b.addEventListener('click',()=>{q.placed=null;selected=i;draw('piece');p.status('Turn or flip the patch. Tap the blanket where the gold dot goes.','可以旋轉、翻面，再點墊子上金點要放的位置。');});tray.append(b);
      });
      grid(p.board,4,'ap-patchwork');
      for(let i=0;i<16;i++){
        const q=pieces.find(piece=>piece.placed?.includes(i)),pin=pieces.find(piece=>piece.anchor===i)?.pin;
        const b=cell(p.board,q&&pin!=null?q.faces[q.face]:'','Square '+(Math.floor(i/4)+1)+','+(i%4+1)+(pin!=null?' · pin '+mark(pin):'')+(q?' · '+q.faces[q.face]:''),
          ()=>place(i),q?'ap-sewn':'');b.dataset.square=i;if(pin!=null){b.dataset.pin=mark(pin);tag(b,mark(pin));}if(q){b.style.backgroundColor=q.color;b.dataset.patch=q.id;}
      }
      flip.disabled=selected<0||pieces[selected].pin===3;turn.disabled=selected<0;
      if(focus==='piece'&&selected>=0)tray.children[selected].focus({preventScroll:true});
    }
    function place(i){
      if(selected<0)return;
      const piece=pieces[selected],coords=shape(piece).map(([r,c])=>[Math.floor(i/4)+r,i%4+c]);
      if(coords.some(([r,c])=>!inBounds(r,c,4,4)||pieces.some(q=>q.placed?.includes(4*r+c)))){p.status('The patch overlaps fabric or hangs off an edge. Turn it or move the gold dot.','布片重疊或超出邊界。試著旋轉或更換金點位置。');return;}
      const cells=coords.map(([r,c])=>4*r+c),pins=pieces.filter(q=>cells.includes(q.anchor)).map(q=>q.pin),chunk=piece.faces[piece.face];
      if(pins.length!==1){p.status('Each patch must cover exactly one numbered pin or star.','每片布需要剛好蓋住一個數字針位或星星。');return;}
      const pin=pins[0];
      if(chunk!==(pin===3?'★':goal[pin])){
        p.status('Pin '+mark(pin)+' cannot read “'+chunk+'” there. Flip the fabric or try a different patch.','針位 '+mark(pin)+' 需要的不是「'+chunk+'」。試試翻面、換片或換位置。');return;
      }
      piece.placed=cells;selected=pieces.findIndex(q=>!q.placed);draw();
      if(selected<0){p.solved();return;}
      p.status('Stitched '+chunk+' at '+mark(pin)+'. You can lift a stitched patch from the tray.','已把 '+chunk+' 縫在 '+mark(pin)+'。點托盤裡縫好的布片可再拿起。');
    }
    const turn=p.button('↻ Turn','↻ 旋轉',()=>{if(selected>=0){const q=pieces[selected];q.turn=(q.turn+1)%4;draw();}});turn.dataset.turn='';
    const flip=p.button('⇄ Flip print','⇄ 翻面換字',()=>{if(selected>=0&&pieces[selected].pin<3){const q=pieces[selected];q.face=1-q.face;draw();p.status('This side reads '+q.faces[q.face]+'.','這一面印著 '+q.faces[q.face]+'。');}});flip.dataset.flip='';
    p.tools.append(turn,flip,p.button('Start over','重新鋪設',()=>{pieces.forEach(q=>{q.turn=q.spin;q.face=q.flip;q.placed=null;});selected=0;draw();p.status('Look for the first part of the word.','找出單字的第一段。');}));
    draw();p.status('The gold dot on a patch is the square to tap on the blanket.','托盤裡的金點是你要在墊子上點選的位置。');
  }

  register('crate-trail',startWarehouse);register('sky-mosaic',startMosaic);register('spring-pipes',startPipes);
  register('mirror-beam',startMirror);register('word-trail',startWordTrail);register('quilt-pack',startPacking);
  register('island-bridges',startBridges);register('pixel-picross',startPicross);register('key-maze',startMaze);
})();
