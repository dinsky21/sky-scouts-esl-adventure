/* Original action games. Mechanics references appear beside each registration. */
(() => {
  'use strict';
  // Short observations fit on the field guide while its numbered tags move on the board.
  // The first observation illustrates the exam sense. Presentation order is shuffled.
  const fieldLog={
    decide:['de|cide',['Settle on the blue tent','選定藍色帳篷'],['Still weighing two tents','還在兩頂帳篷間猶豫'],['Ignore both tents','完全沒考慮兩頂帳篷']],
    different:['dif|fer|ent',['One round track, one square track','一個圓形足印和一個方形足印'],['Two identical circles','兩個一模一樣的圓'],['Matching paw marks','相同的腳印']],
    friendship:['friend|ship',['Two pals care for each other','兩位朋友彼此關照'],['Two strangers walk past','兩個陌生人擦身而過'],['A visitor reads a map alone','一名旅客獨自看地圖']],
    glance:['gl|ance',['Look up for a second','迅速往上瞥一眼'],['Watch the clock for an hour','盯著時鐘看了一小時'],['Walk with eyes closed','閉著眼睛走路']],
    proper:['prop|er',['Wear a helmet to ride','騎車時戴好安全帽'],['Wear slippers to skate','穿拖鞋去溜冰'],['Wear a scarf to swim','圍著圍巾游泳']],
    relationship:['re|la|tion|ship',['The cub is her daughter','幼熊是母熊的女兒'],['The cave feels cool','山洞裡涼涼的'],['The stone is gray','石頭是灰色的']],
    stare:['st|are',['Keep eyes on the owl','一直盯著貓頭鷹'],['Look away at once','馬上轉開目光'],['Sleep through the night','一覺睡到天亮']],
    trade:['tr|ade',['Swap a shell for a stone','用貝殼換石頭'],['Keep both shells','兩個貝殼都留著'],['Give a shell and get nothing','送出貝殼，沒換回東西']],
    believe:['be|lieve',['Trust the guide’s story','相信嚮導說的事'],['Think it is made up','認為這是編造的'],['Doubt every word','每句話都懷疑']],
    delicious:['de|li|cious',['The peach tastes wonderful','桃子吃起來很美味'],['The soup tastes awful','湯的味道很糟'],['The milk tastes spoiled','牛奶喝起來變質了']],
    feast:['f|east',['A long table full of food','長桌擺滿了豐盛的食物'],['One crumb for lunch','午餐只有一點麵包屑'],['An empty plate','一個空盤子']],
    fond:['f|ond',['Loves being with the fox','非常喜歡和狐狸相處'],['Dislikes the fox','不喜歡狐狸'],['Avoids the fox every day','每天都躲開狐狸']],
    lesson:['les|son',['Got soaked. Now I pack a coat.','淋濕過，現在會帶雨衣。'],['Count six raindrops','數出六滴雨'],['Forget the whole trip','把整趟旅程忘光了']],
    remarkable:['re|mark|able',['A chick swims across the bay','一隻雛鳥游過整個海灣'],['An ordinary plain box','一只普通素色箱子'],['The same old empty cup','那個平凡的空杯子']],
    snatch:['sn|atch',['Grab the berry in a flash','一把抓走莓果'],['Set the berry down','把莓果放下'],['Slowly roll it away','慢慢把莓果滾走']],
    story:['st|ory',['Tell how a lost pup got home','講迷路小狗如何回家的經過'],['Name four colors','列出四種顏色'],['Read a price tag','讀出標價']],
    bury:['bur|y',['Put the nut under soil','把堅果藏進泥土下'],['Set the nut on a bench','把堅果放在長凳上'],['Hold it above your head','把它舉過頭頂']],
    escape:['es|cape',['Slip out of the closed pen','從圍欄裡設法溜出來'],['Stay locked inside','繼續被關在裡頭'],['Wait inside the trap','在陷阱裡等待']],
    habitat:['hab|i|tat',['A marsh where herons live','蒼鷺生活的沼澤'],['A photo of the marsh','沼澤的照片'],['A postcard with a bird','印著鳥兒的明信片']],
    journey:['jour|ney',['A trip across the desert','一趟穿越沙漠的旅程'],['An afternoon on the sofa','在沙發上度過的午後'],['A nap in the same room','留在房裡睡午覺']],
    nature:['na|ture',['Wild trees along the stream','溪邊自然生長的樹木'],['A plastic model tree','塑膠模型樹'],['A brick wall indoors','室內的磚牆']],
    peek:['p|eek',['Look from behind a curtain','從簾子後探頭看一眼'],['Shut both eyes','閉上兩隻眼睛'],['Watch openly for an hour','當眾盯看一小時']],
    restless:['rest|less',['Cannot sit still on the bus','在公車上坐立難安'],['Nap calmly on the bus','在公車上安穩小睡'],['Relax without moving','一動也不動地放鬆']],
    spy:['s|py',['Spot the moth on the bark','發現藏在樹皮上的飛蛾'],['Miss the hidden moth','沒有看到藏著的飛蛾'],['Look away before it appears','在牠出現前就轉開目光']],
    adult:['a|dult',['A fully grown deer','一頭已成年的鹿'],['A newborn fawn','一隻剛出生的小鹿'],['An unhatched chick','還沒孵出來的雛鳥']],
    alive:['a|live',['The tadpole swims and grows','蝌蚪游動並慢慢長大'],['A painted stone','一顆塗了顏色的石頭'],['A paper frog','一隻紙青蛙']],
    cover:['cov|er',['Lay a cloth over the bowl','把布蓋在碗上'],['Lift the lid off','把蓋子掀開'],['Leave the bowl uncovered','讓碗敞開著']],
    fur:['f|ur',['The otter’s thick coat of hair','水獺身上濃密的毛'],['The trout’s scales','鱒魚身上的鱗片'],['The heron’s feathers','蒼鷺身上的羽毛']],
    giant:['gi|ant',['A shell as big as a boat','和船一樣巨大的貝殼'],['A shell smaller than a pea','比豌豆小的貝殼'],['A tiny grain of sand','一粒細小的沙']],
    groom:['gr|oom',['Lick mud off the fur','把毛上的泥巴舔乾淨'],['Bring water to the pup','拿水給小狗喝'],['Throw the pup a ball','丟球給小狗玩']],
    mammal:['mam|mal',['A seal nursing her pup','餵奶給幼崽的海豹'],['A trout laying eggs','產卵的鱒魚'],['A lizard warming on a rock','在石頭上取暖的蜥蜴']],
    offspring:['off|spring',['The robin’s chicks','知更鳥的雛鳥'],['The chicks’ parents','雛鳥的爸媽'],['Their grandparents','牠們的祖父母']]
  };
  const related=[
    ['glance','peek','stare','spy'],['trade','snatch','bury','cover','groom','escape'],
    ['decide','believe','trade'],['restless','proper','remarkable','giant','different','delicious','fond','alive'],
    ['adult','mammal','offspring','fur','habitat'],['nature','habitat','journey','story','feast','lesson'],
    ['friendship','relationship','lesson','story']
  ];
  const assignments={
    breaker:{steps:['parts','scene'],field:['Reef tablets','珊瑚石板'],action:['Break the matching tablet.','擊破符合線索的石板。']},
    docking:{steps:['signal','scene'],field:['Docking manifest','靠泊貨單'],action:['Dock at the matching port.','飛往正確的艙口。']},
    curling:{steps:['line','meaning'],field:['House calls','冰壺圓壘指令'],action:['Stop your stone in the matching house.','讓石頭停在符合指令的圓壘。']},
    lander:{steps:['report','scene'],field:['Moon mail','月球郵件'],action:['Land the mail on the matching pad.','把郵件降落在正確的停機坪。']},
    spring:{steps:['line','parts'],field:['Canopy trail','樹冠小徑'],action:['Jump to the mushroom that fits.','跳到符合線索的蘑菇。']},
    pinball:{steps:['signal','parts','scene'],field:['Comet locks','彗星鎖'],action:['Hit the matching bumper to open the lock.','擊中符合線索的碰碰墊以開鎖。']},
    fishing:{steps:['report','meaning'],field:['Lake field notes','湖泊觀察手記'],action:['Catch the fish with the matching tag.','釣起掛著正確標籤的魚。']},
    slalom:{steps:['meaning','line'],field:['Trail radio','雪道無線電'],action:['Ski through the matching numbered gate.','滑進符合指令的數字旗門。']},
    rail:{steps:['line','scene'],field:['Parcel routes','包裹路線'],action:['Route the red train to the matching depot.','讓紅色列車開往符合貨單的車站。']}
  };
  function build(g,{mission,theme='#317462',controls=[]}={}) {
    const assignment=assignments[mission],word=g.word,entry=fieldLog[word.word],parts=entry[0].split('|');
    const steps=assignment.steps.flatMap(kind=>kind==='parts'?parts.map((_,piece)=>({kind,piece})):[{kind}]);
    const strip=document.createElement('section'),panel=document.createElement('div');
    panel.className='aka-game';panel.style.setProperty('--aka-accent',theme);
    strip.className='aka-strip aka-order';strip.dataset.mission=mission;
    const holder=document.createElement('div');holder.className='aka-count';
    const targetLabel=document.createElement('div');targetLabel.className='aka-next';targetLabel.setAttribute('role','status');
    const detail=document.createElement('div');detail.className='aka-tip';detail.hidden=true;
    const audio=document.createElement('button');audio.type='button';audio.className='aka-hear';
    const hint=document.createElement('button');hint.type='button';hint.className='aka-hear';hint.innerHTML=g.pair('Clue','看提示');
    const buttonsRow=document.createElement('div');buttonsRow.className='aka-tools';buttonsRow.append(audio,hint);
    const tags=document.createElement('ol');tags.className='aka-tags';
    const mail=document.createElement('small');mail.className='aka-mail';mail.hidden=true;
    strip.append(holder,buttonsRow,targetLabel,detail,tags,mail);
    let pos=0,finished=false,current=null,missed=false;
    const stageKey=()=>steps[pos]?.kind;
    const optionsForWord=()=>{
      const relatedNames=related.filter(group=>group.includes(word.word)).flat();
      const byName=new Map(g.words.map(w=>[w.word,w]));
      return [...new Set([...g.shuffle(relatedNames),...g.shuffle([...byName.keys()])])]
        .filter(name=>name!==word.word&&byName.has(name)).slice(0,2).map(name=>byName.get(name));
    };
    function order(){
      const {kind,piece}=steps[pos];
      const field=assignment.field;
      let prompt,audioText,choices;
      const assess=(en,zh=en,correct=false)=>({en,zh,correct});
      if(kind==='scene'){
        prompt=g.pair('Which field note shows','哪項觀察符合')+' <strong lang="en">'+word.word+'</strong> ?';
        choices=entry.slice(1).map(([en,zh],i)=>assess(en,zh,i===0));audioText=word.word;
      }else if(kind==='meaning'){
        prompt=g.pair('Match the meaning of','找出這個詞的意思')+' <strong lang="en">'+word.word+'</strong>.';
        choices=[word,...optionsForWord()].map((w,i)=>assess(w.definition,w.zh,i===0));audioText=word.word;
      }else if(kind==='parts'){
        const assembled=parts.slice(0,piece).join(''),target=parts[piece];
        const sameLength=Object.values(fieldLog).flatMap(row=>row[0].split('|')).filter(s=>s.length===target.length&&s!==target);
        // With more than one chunk left, one distractor comes later in this same word.
        const decoys=[...new Set([...(parts.slice(piece+1).filter(s=>s!==target)),...g.shuffle(sameLength),...g.shuffle(['sh','ee','er','st','in','ing','ch','ar'])])].filter(s=>s!==target);
        choices=[target,...decoys.slice(0,2)].map((v,i)=>assess(v,v,i===0));
        prompt=g.pair(piece?'Continue the word you heard.':'Listen. Build the word in pieces.',piece?'繼續拼出聽到的單字。':'聽一聽，再依序拼接單字。')+
          ' <b class="aka-assembled" lang="en">'+(assembled||'')+'<span>▱</span></b>';
        audioText=word.word;
      }else{
        choices=[word,...optionsForWord()].map((w,i)=>assess(w.word,w.word,i===0));
        if(kind==='signal'){
          prompt=g.pair('Listen for the call sign. Find it on the board.','聽無線電呼號，在場上找出聽到的單字。');
          audioText=word.word;
        }else if(kind==='line'){
          prompt='<span lang="en" class="aka-line">'+word.example.replace(new RegExp('\\b'+word.word+'\\b','i'),'_____')+'</span>';
          prompt+='<small class="aka-context">'+g.pair(word.definition,word.zh)+'</small>';
          audioText=word.definition;
        }else{
          prompt=g.pair(word.sceneEn,word.scene);
          audioText=word.sceneEn;
        }
      }
      const list=g.shuffle(choices).map((option,i)=>({...option,code:String(i+1)}));
      current={kind,piece,prompt,audioText,list,key:list.find(o=>o.correct).code};
      mail.hidden=true;current.mail=null;
      if(mission==='rail'&&g.round>1&&kind==='line'){
        const parcel=g.pick(list.filter(o=>!o.correct)),station=g.words.find(item=>item.word===parcel.en);
        current.mail=parcel.code;mail.innerHTML='<b>✉</b> '+g.pair('Blue cart: '+station.definition,'藍色郵車：'+station.zh);
        mail.hidden=false;
      }
      holder.innerHTML=g.pair(...field)+' <b>'+(pos+1)+' / '+steps.length+'</b>';
      targetLabel.innerHTML=prompt;strip.dataset.index=pos;strip.dataset.kind=kind;strip.dataset.target=current.key;
      tags.innerHTML=list.map(o=>'<li data-tag="'+o.code+'"><b aria-hidden="true">'+o.code+'</b><div>'+g.pair(o.en,o.zh)+'</div></li>').join('');
      detail.hidden=true;hint.disabled=false;hint.setAttribute('aria-expanded','false');missed=false;
      audio.innerHTML='♪ '+(kind==='line'||kind==='report'?g.pair('Hear clue','聽線索'):g.pair('Hear word','聽單字'));
      if(kind==='signal'||kind==='parts'&&piece===0||pos===0&&kind==='meaning')play();
    }
    function showHint(){
      if(!current||finished)return;
      const alreadyShown=current.kind==='meaning'||current.kind==='scene';
      if(alreadyShown)detail.innerHTML=g.pair(word.example,word.zh);
      else if(current.kind==='parts')detail.innerHTML=g.pair(word.definition,word.zh)+' · '+g.pair(word.word.length+' letters',word.word.length+' 個字母');
      else detail.innerHTML=g.pair(word.definition,word.zh);
      detail.hidden=false;hint.disabled=true;hint.setAttribute('aria-expanded','true');
    }
    function play(){
      const active=current;
      Promise.resolve(g.speak(active.audioText)).then(ok=>{
        if(ok===false&&current===active&&g.alive()&&!finished)showHint();
      }).catch(()=>{if(current===active&&g.alive()&&!finished)showHint();});
    }
    g.on(audio,'click',play);g.on(hint,'click',showHint);
    const canvas=document.createElement('canvas');canvas.className='aka-canvas';canvas.tabIndex=0;
    canvas.width=600;canvas.height=340;
    const nameCanvas=()=>canvas.setAttribute('aria-label',window.Guide?.label?.('Action game playfield. Use the controls below.','動作遊戲區，可使用下方按鈕。')||'Action game playfield');
    nameCanvas();g.on(window,'guidechange',nameCanvas);
    const dpad=document.createElement('div');dpad.className='aka-controls';
    const buttons={},active=new Map(),edges=new Set(),pulses=new Map(),keys=new Map();
    const hold=(id,token)=>{
      if(finished||!g.alive())return;
      const tokens=active.get(id);if(!tokens.has(token)&&!tokens.size)edges.add(id);
      tokens.add(token);buttons[id].classList.add('is-held');
    };
    const release=(id,token)=>{const s=active.get(id);s.delete(token);if(!s.size)buttons[id].classList.remove('is-held');};
    controls.forEach(c=>{
      const b=document.createElement('button');b.type='button';b.className='aka-input';b.dataset.actionControl=c.id;b.innerHTML=g.pair(...c.label);
      buttons[c.id]=b;active.set(c.id,new Set());for(const k of c.keys||[])keys.set(k,c.id);
      g.on(b,'pointerdown',e=>{if(e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}hold(c.id,'p'+e.pointerId);});
      const up=e=>release(c.id,'p'+e.pointerId);g.on(b,'pointerup',up);g.on(b,'pointercancel',up);g.on(b,'lostpointercapture',up);
      g.on(b,'contextmenu',e=>e.preventDefault());
      g.on(b,'click',e=>{if(!e.detail&&!finished){edges.add(c.id);pulses.set(c.id,performance.now()+140);}});
      dpad.append(b);
    });
    const clear=()=>{for(const [id,s] of active){s.clear();buttons[id].classList.remove('is-held');}edges.clear();pulses.clear();};
    g.on(window,'blur',clear);g.on(document,'visibilitychange',()=>{if(document.hidden)clear();});
    g.on(window,'keydown',e=>{
      const id=keys.get(e.code), el=e.target;
      if(!id||finished||!g.alive()||e.altKey||e.metaKey||e.ctrlKey||el?.closest?.('input,textarea,select,[contenteditable=true]'))return;
      if(el?.closest?.('button,a')&&!panel.contains(el))return;
      if(el?.closest?.('.aka-hear')&&['Space','Enter'].includes(e.code))return;
      e.preventDefault();if(!e.repeat)hold(id,'k'+e.code);
    });
    g.on(window,'keyup',e=>{const id=keys.get(e.code);if(id)release(id,'k'+e.code);});
    panel.append(strip,canvas,dpad);g.stage.replaceChildren(panel);
    order();
    return {
      ctx:canvas.getContext('2d'),canvas,w:600,h:340,buttons,
      index:()=>pos,next:()=>current.key,done:()=>finished||!g.alive(),
      mailCode:()=>current.mail,
      drawCaption(c,code,x,y,maxWidth=102){
        const item=current.list.find(o=>o.code===code);
        if(!item||!['parts','line','signal','report'].includes(current.kind))return;
        c.save();c.font='bold 16px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
        const w=Math.min(maxWidth,Math.max(28,c.measureText(item.en).width+12));
        c.fillStyle='#183447';c.beginPath();c.roundRect(x-w/2,y-10,w,20,5);c.fill();
        c.fillStyle='#fff4cc';c.fillText(item.en,x,y,maxWidth-8);c.restore();
      },
      point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*600/r.width,y:(e.clientY-r.top)*340/r.height};},
      held:id=>!!active.get(id)?.size||(pulses.get(id)||0)>performance.now(),
      take(id){return edges.delete(id);},
      options(){return current.list.map(option=>option.code);},
      hit(code) {
        if(finished||!g.alive())return false;
        const choice=current.list.find(o=>o.code===code);
        if(!choice||!choice.correct){
          if(choice){
            const row=tags.querySelector('[data-tag="'+choice.code+'"]');row?.classList.add('aka-reconsider');
            if(!missed&&['signal','parts'].includes(stageKey()))play();
          }
          missed=true;
          if(stageKey()==='parts')g.note('That piece does not fit here. Listen again and keep what you have built.','這個片段不適合放這裡。再聽一次，已拼好的部分會保留。');
          else g.note('That destination does not fit the order. Try another tag or open the clue.','這個標籤不符合指令。可看提示，再試另一個。');
          return false;
        }
        const previous=current.kind;
        pos++;
        if(pos===steps.length){
          finished=true;clear();strip.dataset.index=pos;strip.dataset.target='';
          targetLabel.innerHTML='<strong lang="en">'+word.word+'</strong> · '+g.pair(word.definition,word.zh);
          holder.innerHTML=g.pair(...assignment.field)+' <b>✓</b>';tags.replaceChildren();detail.hidden=true;mail.hidden=true;buttonsRow.hidden=true;
          if(!['signal','parts'].includes(previous))g.speak(word.word);
          g.win();
        }else{
          order();
          if(['line','report'].includes(previous)&&current.kind!=='parts')g.speak(word.word);
          const [en,zh]=assignment.action;g.note(en,zh);
        }
        return true;
      },
      status:(en,zh)=>g.note(en,zh)
    };
  }
  window.ActionKit={build};
})();
(() => {
  'use strict';
  const W=600,H=340,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function ellipse(c,x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function line(c,x1,y1,x2,y2,color,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  function poly(c,points,fill,stroke){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
  }
  function box(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
  function text(c,s,x,y,size,color='#fff8dc'){
    c.font='800 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(String(s),x,y);
  }
  function background(c,a,b){
    const paint=c.createLinearGradient(0,0,W,H);paint.addColorStop(0,a);paint.addColorStop(1,b);c.fillStyle=paint;c.fillRect(0,0,W,H);
  }
  const controls=(id,en,zh,keys)=>({id,label:[en,zh],keys});
  const left=controls('left','◀ Left','◀ 左',['ArrowLeft','KeyA']),right=controls('right','Right ▶','右 ▶',['ArrowRight','KeyD']);
  // Paddle reflection, wall rebound and destructible bricks are the mechanics studied in
  // https://developer.mozilla.org/en-US/docs/Games/Tutorials/2D_breakout_game_pure_JavaScript
  Arcade.add({
    id:'action-breaker',title:['Coral Breaker','珊瑚打磚塊'],area:'action',icon:'🧱',
    help:['Listen and break word pieces in order. Then break the tablet that fits the word. Catch the pearl on the paddle to steer it.','先聽發音，依序擊破組成單字的片段，再擊中符合詞義的石板。用球拍的邊緣接球可改變方向。'],
    start(g){
      const k=ActionKit.build(g,{mission:'breaker',theme:'#438886',controls:[left,controls('serve','Serve','發球',['Space','Enter']),right]}),c=k.ctx;
      let paddle=300,bx=300,by=274,vx=0,vy=0,waiting=true,refresh=false,drag=false;
      const colors=['#efad70','#6ebca9','#bc91c4'];
      let bricks=[],clock=0,serves=0,fieldStep=0;
      const serveDrift=()=>((k.index()+serves)%2?1:-1)*(52+g.round*11);
      const reefX=()=>300+Math.sin(clock*(.72+.12*g.round))*142;
      const reefWidth=()=>g.round===2?50:76;
      function field(){
        const qs=k.options(3);bricks=[];fieldStep=k.index();
        for(let row=0;row<2;row++)for(let col=0;col<3;col++){
          bricks.push({x:26+col*185+(row?10:0),y:43+row*54,w:166,h:40,letter:qs[(col+row)%3],color:colors[(col+row)%3],live:true,glow:0});
        }
      }
      field();
      function serve(){if(waiting){waiting=false;bx=paddle;by=269;vx=serveDrift();vy=-219;serves++;}}
      g.on(k.canvas,'pointerdown',e=>{drag=true;try{k.canvas.setPointerCapture?.(e.pointerId);}catch{}paddle=clamp(k.point(e).x,45,555);serve();});
      g.on(k.canvas,'pointermove',e=>{if(drag||e.pointerType==='mouse')paddle=clamp(k.point(e).x,45,555);});
      g.on(k.canvas,'pointerup',()=>drag=false);g.on(k.canvas,'pointercancel',()=>drag=false);
      function paint(t){
        background(c,'#173d50','#235f63');
        for(let i=0;i<25;i++){
          const x=(i*71+29)%600,y=((i*51+360-t*(4+i%4))%340+340)%340;
          c.strokeStyle='#a1d1bb48';c.lineWidth=1.5;c.beginPath();c.arc(x,y,2+i%4,0,Math.PI*2);c.stroke();
        }
        for(let i=0;i<12;i++){const x=i*55-7;poly(c,[[x,340],[x+11,300-i%3*8],[x+15,316],[x+27,294],[x+21,333],[x+31,340]],i%2?'#30746c':'#327b74');}
        for(const b of bricks)if(b.live){
          box(c,b.x,b.y+4,b.w,b.h,7,'#183749');box(c,b.x,b.y,b.w,b.h,7,b.glow>clock?'#f1b89b':b.color);
          box(c,b.x+6,b.y+4,b.w-12,3,1,'#f4f2cb99');text(c,b.letter,b.x+21,b.y+21,23,'#203c44');if(fieldStep===k.index())k.drawCaption(c,b.letter,b.x+b.w*.61,b.y+21,112);
        }
        if(g.round>1){
          const cx=reefX(),w=reefWidth();
          box(c,cx-w/2,185,w,10,5,'#314857');
          for(let n=0;n<5;n++)ellipse(c,cx-w*.37+n*w*.18,186,4,3,'#7fbeb1');
        }
        if(waiting){c.setLineDash([4,7]);line(c,paddle,267,paddle+serveDrift()*.47,163,'#d1e7cd88',2);c.setLineDash([]);}
        ellipse(c,bx,by+3,7.5,7,'#26474e');ellipse(c,bx,by,7,7,'#fff5ca');ellipse(c,bx-1.8,by-2.1,2,2,'#fff');
        box(c,paddle-43,284,86,12,6,'#ad633e');box(c,paddle-43,280,86,11,5,'#ffa964');box(c,paddle-29,281,58,3,1,'#ffdda1');
      }
      function step(dt){
        clock+=dt;const dx=Number(k.held('right'))-Number(k.held('left'));paddle=clamp(paddle+dx*320*dt,45,555);
        if(k.take('serve'))serve();
        if(waiting){bx=paddle;by=271;return;}
        const prevX=bx,prevY=by;bx+=vx*dt;by+=vy*dt;
        if(bx<8){bx=8;vx=Math.abs(vx);}if(bx>592){bx=592;vx=-Math.abs(vx);}
        if(by<11){by=11;vy=Math.abs(vy);}
        if(g.round>1&&Math.abs(bx-reefX())<reefWidth()/2+5){
          if(vy<0&&prevY>=200&&by<200){by=200;vy=Math.abs(vy);vx+=Math.cos(clock)*24;}
          else if(vy>0&&prevY<=179&&by>179){by=179;vy=-Math.abs(vy);}
        }
        for(const b of bricks){
          if(!b.live||bx<b.x-6||bx>b.x+b.w+6||by<b.y-6||by>b.y+b.h+6)continue;
          if(fieldStep!==k.index())continue;
          if(prevY>b.y+b.h||prevY<b.y)vy=prevY>b.y+b.h?Math.abs(vy):-Math.abs(vy);
          else if(prevX<b.x||prevX>b.x+b.w)vx=-vx;
          if(k.hit(b.letter)){b.live=false;refresh=true;}else b.glow=clock+.4;
          break;
        }
        if(refresh&&by>159&&!k.done()){field();refresh=false;}
        if(vy>0&&prevY<280&&by>=274&&Math.abs(bx-paddle)<51){
          const angle=clamp((bx-paddle)/46,-.95,.95)*1.06;vx=241*Math.sin(angle);vy=-241*Math.cos(angle);by=272;
        }
        if(by>350){waiting=true;if(refresh&&!k.done()){field();refresh=false;}k.status('Move the paddle and serve again.','移動球拍，再發一次球。');}
      }
      paint(0);g.frame((dt,t)=>{for(let i=0;i<3&&!k.done();i++)step(dt/3);paint(t);});
    }
  });

  // Port alignment, translation and low approach speed are distinct goals in https://iss-sim.spacex.com/
  Arcade.add({
    id:'action-docking',title:['Orbital Dock','太空靠泊'],area:'action',icon:'🛰️',
    help:['Listen for your port’s call sign. Fly through the fence and slow down to dock. Then deliver the cargo to the matching field note.','聽艙口的呼號，穿過衛星網並減速靠泊。接著把貨物交到符合詞義的觀察站。'],
    start(g){
      const k=ActionKit.build(g,{mission:'docking',theme:'#6163a1',controls:[controls('up','▲ Up','▲ 上',['ArrowUp','KeyW']),controls('down','▼ Down','▼ 下',['ArrowDown','KeyS']),controls('thrust','Thrust ▶','推進 ▶',['Space','ArrowRight','KeyD']),controls('brake','Brake','煞車',['KeyB','ArrowLeft','KeyA'])]}),c=k.ctx;
      const portY=[78,163,248];let ports=k.options(3),x=84,y=163,vx=0,vy=0,delay=0,goalY=null,thrusting=false,braking=false;
      let clock=0,crossed=false,contact=0;
      const fenceX=285;
      function openings(){
        if(g.round===1)return [110+68*((k.index()+1)%2)];
        const sway=Math.sin(clock*(g.round===3?.89:.6)+k.index())*(g.round===3?37:23);
        return [87+sway,215+sway];
      }
      const gap=g.round===1?44:g.round===2?36:31;
      function restart(){x=84;vx=0;vy=0;delay=.3;goalY=null;crossed=false;}
      g.on(k.canvas,'pointerdown',e=>{
        const p=k.point(e);
        if(p.x>443)goalY=portY.reduce((a,b)=>Math.abs(b-p.y)<Math.abs(a-p.y)?b:a);
        else goalY=clamp(p.y,37,281);
      });
      function step(dt){
        clock+=dt;contact=Math.max(0,contact-dt);if(delay>0){delay-=dt;return;}
        const up=k.held('up'),down=k.held('down');
        if(up||down)goalY=null;
        if(goalY===null){vy+=(Number(down)-Number(up))*360*dt;vy*=Math.exp(-3.1*dt);}
        else vy=clamp((goalY-y)*3.5,-118,118);
        y=clamp(y+vy*dt,32,282);thrusting=k.held('thrust');braking=k.held('brake');
        if(thrusting&&!braking)vx+=116*dt;
        vx=clamp(vx,0,141);
        if(braking)vx=Math.max(0,vx-188*dt);
        else if(!thrusting)vx*=Math.exp(-.30*dt);
        x+=vx*dt;
        if(!crossed&&x>=fenceX){
          if(!openings().some(py=>Math.abs(py-y)<=gap-8)){
            x=fenceX-61;vx=0;vy=0;delay=.45;contact=.6;
            k.status('The fence bumped you back. Aim for a glowing opening.','衛星網把你彈回來了，對準發光的缺口再前進。');return;
          }
          crossed=true;k.status('Fence cleared. Coast toward your port, then tap Brake.','穿過衛星網了。滑向正確艙口，接近時點煞車。');
        }
        if(x<475)return;
        const channel=portY.findIndex(h=>Math.abs(h-y)<26);
        const gentle=vx<=79&&Math.abs(vy)<82;
        if(channel>=0&&gentle&&k.hit(ports[channel])){if(!k.done()){ports=k.options(3);restart();}}
        else{
          x=379;vx=0;vy=0;delay=.45;
          if(!gentle)k.status('Too fast! Use Brake before the port.','太快了！在艙口前按煞車。');
          else if(channel<0)k.status('Line up with the middle of a numbered port.','請對準數字艙口的中央。');
        }
      }
      function paint(t){
        background(c,'#11233d','#384362');
        for(let i=0;i<56;i++){const px=(i*73+71)%600,py=(i*i*4+13)%325;ellipse(c,px,py,1+i%3*.4,1+i%3*.4,'#b2c6d7');}
        ellipse(c,64,324,106,73,'#496d87');ellipse(c,60,332,106,67,'#557f94');ellipse(c,26,315,47,7,'#80a6a4');
        const gaps=openings();
        for(let py=19;py<288;py+=8){
          if(gaps.some(center=>Math.abs(py-center)<=gap))continue;
          box(c,fenceX-3,py,6,6,2,contact?'#ffd09d':'#b87988');
        }
        for(const center of gaps){
          for(const sign of [-1,1]){
            ellipse(c,fenceX,center+sign*gap,6,4,'#a4f0d5');
            line(c,fenceX-18,center+sign*(gap-4),fenceX,center+sign*gap,'#80c7c3',2);
          }
        }
        box(c,534,25,55,255,7,'#91a4b6');box(c,547,31,19,238,4,'#b6c1c4');
        for(const [i,py] of portY.entries()){
          for(let j=0;j<6;j++)box(c,545+j%2*14,py-27+Math.floor(j/2)*11,11,8,1,'#62748f');
          box(c,486,py-25,48,50,5,'#63778b');box(c,479,py-21,12,42,3,'#b5bbbc');box(c,491,py-17,34,34,4,'#293f59');
          text(c,ports[i],509,py,26,'#fce49a');k.drawCaption(c,ports[i],441,py-17,101);ellipse(c,478,py-22,3,3,'#9ee0bd');
        }
        c.setLineDash([5,7]);for(const py of portY)line(c,389,py,475,py,'#add0c16c',1.6);c.setLineDash([]);
        c.save();c.translate(x,y);c.rotate(clamp(vy/670,-.19,.19));
        if((thrusting&&!braking)||vx>65){const n=9+4*Math.sin(t*18);poly(c,[[-20,-7],[-28-n,0],[-20,7]],'#ffb16b');}
        poly(c,[[-23,-12],[-8,-16],[13,-12],[24,-3],[24,3],[12,12],[-8,16],[-23,11]],'#d1dcdb','#68808c');
        box(c,-6,-10,19,13,4,'#528396');box(c,-20,-15,9,30,2,'#dd9869');box(c,19,-4,9,8,1,'#f9d990');
        if(braking){poly(c,[[15,-10],[25,-15],[17,-5]],'#bce6ed');poly(c,[[15,10],[25,15],[17,5]],'#bce6ed');}
        c.restore();
        box(c,185,301,235,19,7,'#152c40');box(c,192,307,Math.max(1,vx/141*205),7,3,vx>79?'#ee9b73':'#88d5b6');line(c,307,302,307,319,'#f4e0ac',2);
        text(c,'⚡',171,310,20,'#e9ce91');
      }
      paint(0);g.frame((dt,t)=>{step(Math.min(.06,dt));paint(t);});
    }
  });

  // World Curling describes release weight, curl and the effect of sweeping on distance:
  // https://worldcurling.org/about/curling/
  Arcade.add({
    id:'action-curling',title:['Glacier Curling','冰川滑石'],area:'action',icon:'🥌',
    help:['Use the sentence to choose a word house. Hold Throw to aim the dotted path, then release. Next, draw to the word’s meaning.','根據句子選擇單字圓壘。按住蓄力，看虛線的停點再放開，下一投找出詞義圓壘。'],
    start(g){
      const k=ActionKit.build(g,{mission:'curling',theme:'#4f8ba7',controls:[controls('up','Aim ▲','瞄高 ▲',['ArrowUp','KeyW']),controls('down','Aim ▼','瞄低 ▼',['ArrowDown','KeyS']),controls('throw','Hold / throw','蓄力／擲石',['Space','Enter']),controls('sweep','Sweep','刷冰',['KeyB','ShiftLeft'])]}),c=k.ctx;
      const starts={x:74,y:163},ys=[76,163,250],houses=[0,0,0],guards=[];
      let labels=k.options(3),state='aim',angle=0,charge=0,charging=false,velocity=0,heading=0;
      let x=starts.x,y=starts.y,spin=0,tail=[],wait=0;
      let direction=1,friction=78,bend=.024;
      function setSheet(){
        const turn=k.index()+g.round-1;
        const distances=[370,443,515];
        houses.forEach((_,i)=>{houses[i]=distances[(i+turn)%3];});
        friction=[74,86,68][turn%3];direction=turn%2?-1:1;bend=g.round===3?.039:.027;
        guards.length=0;
        const count=g.round===3?2:1;
        for(let i=0;i<count;i++){
          const row=(turn+i+1)%3,u=i?.70:.49;
          guards.push({x:starts.x+(houses[row]-starts.x)*u,y:starts.y+(ys[row]-starts.y)*u,live:true});
        }
      }
      function power(){return 171+Math.min(1,charge/1.4)*139;}
      setSheet();
      function reset(){x=starts.x;y=starts.y;angle=0;velocity=0;charging=false;charge=0;tail=[];state='aim';}
      g.on(k.canvas,'pointerdown',e=>{
        const p=k.point(e);if(state==='aim')angle=clamp(Math.atan2(p.y-starts.y,Math.max(1,p.x-starts.x)),-.46,.46);
      });
      function release(){
        velocity=power();
        heading=angle;state='glide';charging=false;spin=0;
      }
      function stop(){
        const i=ys.findIndex((py,n)=>Math.hypot(x-houses[n],y-py)<37);
        const near=ys.reduce((best,py,n)=>Math.abs(y-py)<Math.abs(y-ys[best])?n:best,0),tx=houses[near];
        if(i>=0){if(k.hit(labels[i])&&!k.done()){labels=k.options(3);setSheet();}}
        else k.status(x<tx-33?'It stopped short. Add a little power or sweep.':'Try a softer throw or change your aim.',x<tx-33?'滑得不夠遠，再多蓄一點力或刷冰。':'試試少一點力道，或調整瞄準角度。');
        state='settled';wait=.74;
      }
      function step(dt){
        if(state==='settled'){if((wait-=dt)<=0)reset();return;}
        if(state==='aim'){
          angle=clamp(angle+(Number(k.held('down'))-Number(k.held('up')))*.45*dt,-.46,.46);
          if(k.take('throw')){charging=true;charge=0;}
          if(charging){if(k.held('throw'))charge+=dt;else release();}
          return;
        }
        const sweep=k.held('sweep'),old=velocity;
        velocity=Math.max(0,velocity-friction*(sweep?.64:1)*dt);
        heading+=direction*bend*(sweep?.27:1)*dt;spin+=velocity*.011*dt;
        x+=Math.cos(heading)*(old+velocity)*.5*dt;y+=Math.sin(heading)*(old+velocity)*.5*dt;
        const guard=guards.find(obstacle=>obstacle.live&&Math.hypot(x-obstacle.x,y-obstacle.y)<23);
        if(guard){
          guard.live=false;state='settled';wait=.8;
          guard.x+=34*Math.cos(heading);guard.y+=34*Math.sin(heading);
          k.status('Guard knocked aside! Your next stone has a clear path.','擋路的石頭被撞開了！下一次投擲可以從這裡通過。');return;
        }
        if(tail.length===0||Math.hypot(x-tail.at(-1).x,y-tail.at(-1).y)>9){tail.push({x,y});if(tail.length>25)tail.shift();}
        if(y<20||y>308||x>574||!velocity)stop();
      }
      function paint(t){
        background(c,'#bfdae1','#e3eee6');
        c.save();c.beginPath();c.roundRect(10,16,580,294,20);c.clip();
        for(let i=0;i<16;i++){line(c,12+i*46,10,-33+i*46,310,'#ebf4f280',2);}
        line(c,124,16,124,310,'#64a2b5',5);line(c,359,16,359,310,'#bd7f79',4);
        line(c,12,163,584,163,'#9fbac0',1.5);
        for(let i=0;i<3;i++){
          const py=ys[i],tx=houses[i];ellipse(c,tx,py,37,37,'#5386a3');ellipse(c,tx,py,26,26,'#f5eee0');ellipse(c,tx,py,15,15,'#bb7069');
          text(c,labels[i],tx,py-1,26,'#1c3547');k.drawCaption(c,labels[i],tx,py+32,100);
        }
        for(const guard of guards){
          c.save();c.globalAlpha=guard.live?1:.22;
          ellipse(c,guard.x+2,guard.y+4,14,11,'#648c94');ellipse(c,guard.x,guard.y,13,10,'#708093');
          box(c,guard.x-7,guard.y-6,14,5,2,'#f0c16d');c.restore();
        }
        if(state==='aim'){
          let gx=x,gy=y,ga=angle,v=charging?power():215;
          c.save();c.globalAlpha=charging?.9:.4;
          while(v>0){
            const tick=Math.min(.11,v/friction),next=v-friction*tick;
            ga+=direction*bend*tick;gx+=Math.cos(ga)*(v+next)*.5*tick;gy+=Math.sin(ga)*(v+next)*.5*tick;v=next;
            if(gx>580||gy>303||gy<22)break;
            ellipse(c,gx,gy,2,2,'#386987');
          }
          if(charging){
            c.beginPath();c.arc(gx,gy,10,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#325e77';c.stroke();
          }c.restore();
        }
        if(tail.length){c.beginPath();tail.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle='#fff9eb';c.lineWidth=5;c.stroke();}
        if(state==='glide'&&k.held('sweep')){
          const d=Math.sin(t*31)*6;line(c,x+16,y-19+d,x+23,y+9+d,'#846741',3);line(c,x+17,y+9+d,x+30,y+7+d,'#edb15d',6);
        }
        ellipse(c,x+2,y+5,16,12,'#627f8b55');ellipse(c,x,y+1,14,11,'#75848e');ellipse(c,x,y-2,13,9,'#b9c1be');
        c.save();c.translate(x,y-3);c.rotate(Math.sin(spin)*.3);box(c,-8,-6,16,5,2,'#c45e49');box(c,3,-4,4,5,1,'#aa4638');c.restore();c.restore();
        box(c,15,317,568,12,6,'#8baab1');box(c,22,321,Math.min(1,charge/1.4)*549,4,2,'#bd754a');
        for(let i=1;i<5;i++)line(c,22+i*110,317,22+i*110,329,'#466579',1);
      }
      paint(0);g.frame((dt,t)=>{step(Math.min(.07,dt));paint(t);});
    }
  });
})();

(() => {
  'use strict';
  const limit=(value,min,max)=>Math.max(min,Math.min(max,value));
  const control=(id,en,zh,keys)=>({id,label:[en,zh],keys});
  function poly(c,points,fill,stroke,width=2){
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function oval(c,x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function wordmark(c,text,x,y,size,color){
    c.save();c.font='bold '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);c.restore();
  }
  function sky(c,top,bottom){
    const gradient=c.createLinearGradient(0,0,0,340);gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
    c.fillStyle=gradient;c.fillRect(0,0,600,340);
  }
  function line(c,x1,y1,x2,y2,color,width){
    c.beginPath();c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  Arcade.add({
    // Mechanics reference: https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/box2d/lunar_lander.py
    id:'action-lander', title:['Moon Mail','月球郵差'], area:'action', icon:'🚀',
    help:['Read the scout’s report and land on the pad with its missing word. Then deliver the matching field note. Tap the engine for a soft landing.','讀偵察報告，降落在能描述現場的單字停機坪，再送達正確的觀察紀錄。點按引擎以安全著陸。'],
    start(g){
      const k=ActionKit.build(g,{mission:'lander',theme:'#534c90',controls:[
        control('left','◀ Drift','◀ 左移',['ArrowLeft','KeyA']),
        control('burn','▲ Engine','▲ 引擎',['Space','ArrowUp','KeyW']),
        control('right','Drift ▶','右移 ▶',['ArrowRight','KeyD'])
      ]});
      const c=k.ctx, xs=[109,300,491], floor=260;let x=300,y=80,vx=0,vy=12,pads=k.options(3),hold=.45,active=false,fuel=1,flightTime=0;
      function crosswind(){return g.round===1?0:Math.sin(flightTime*.6+k.index()+g.round)*(g.round===2?43:66);}
      function restart(newPads){
        if(newPads)pads=k.options(3);
        x=300;y=85;vx=0;vy=8;hold=.45;fuel=1;flightTime=0;
      }
      function paint(t){
        sky(c,'#14213c','#53547f');
        for(let i=0;i<47;i++)oval(c,(i*97+13)%600,(i*i*3+19)%201,1+(i%4===0),1+(i%4===0),'#e6edf3');
        oval(c,71,64,26,26,'#f4c697');oval(c,62,57,6,4,'#d99b79');oval(c,80,72,8,5,'#e3aa80');
        poly(c,[[0,221],[54,196],[105,211],[164,167],[203,190],[266,156],[320,186],[397,162],[451,189],[518,152],[600,196],[600,340],[0,340]],'#737490');
        poly(c,[[0,263],[70,241],[163,249],[217,232],[301,250],[380,233],[463,250],[520,230],[600,248],[600,340],[0,340]],'#aba2aa');
        c.fillStyle='#8a879e';c.fillRect(0,293,600,47);
        for(let i=0;i<11;i++)oval(c,(i*101+38)%600,303+(i*13)%31,8+(i%4)*3,2+(i%3),'#75778d');
        xs.forEach((px,i)=>{
          poly(c,[[px-59,260],[px-52,251],[px+52,251],[px+59,260],[px+52,269],[px-52,269]],'#30384f','#d7c8a8');
          c.fillStyle='#e8ad58';c.fillRect(px-50,252,100,4);
          for(const off of [-55,55]){line(c,px+off,261,px+off,240,'#35526b',3);oval(c,px+off,237,4,4,'#9ce7d1');}
          oval(c,px,282,21,20,'#4a4568');wordmark(c,pads[i],px,282,28,'#fff3dc');k.drawCaption(c,pads[i],px,312,130);
        });
        c.save();c.translate(x,y);c.rotate(limit(vx/420,-.23,.23));
        if(k.held('burn')&&active&&fuel>0)poly(c,[[-7,12],[-3,25],[0,20],[4,29+Math.sin(t*23)*4],[8,12]],'#ffca65');
        for(const side of [-1,1]){line(c,side*11,5,side*18,17,'#dce7e6',3);line(c,side*14,17,side*23,17,'#ffd38a',4);}
        poly(c,[[-13,7],[-11,-9],[-5,-17],[7,-17],[14,-7],[15,7],[9,12],[-9,12]],'#f4c77f','#37364f',3);
        oval(c,1,-6,7,6,'#458b9b');oval(c,-1,-8,2.5,1.8,'#e3ffef');
        c.restore();
        c.fillStyle='#334259';c.fillRect(205,27,98,11);c.fillStyle=fuel<.24?'#ee9574':'#a9d9c2';c.fillRect(207,29,94*fuel,7);
        poly(c,[[186,26],[192,24],[198,27],[198,39],[185,39]],'#e6c698');line(c,188,29,195,29,'#415269',2);
        if(g.round>1)for(let n=0;n<3;n++){const w=crosswind(),sx=332+n*18;line(c,sx,32,sx+w*.19,32,'#bfceda',2);wordmark(c,w>0?'›':'‹',sx+w*.2,31,14,'#bfceda');}
        const safe=vy<=47&&Math.abs(vx)<82;
        wordmark(c,Math.round(Math.abs(vy))+' ↓',535,37,18,safe?'#b4eed7':'#ffcdc0');
      }
      g.frame((dt,t)=>{
        if(!g.alive()||k.done())return;
        dt=Math.min(.045,dt);
        if(!active&&(k.held('left')||k.held('right')||k.held('burn')||k.take('left')||k.take('right')||k.take('burn')))active=true;
        if(hold>0)hold-=dt;
        else if(active){
          const side=Number(k.held('right'))-Number(k.held('left'));
          flightTime+=dt;const burn=k.held('burn')&&fuel>0;
          if(burn)fuel=Math.max(0,fuel-dt/(5.2-g.round*.45));
          vx=limit((vx+(side*330+crosswind())*dt)*Math.exp(-2.25*dt),-136,136);
          vy=limit(vy+(burn?-115:58)*dt,-83,82);
          x=limit(x+vx*dt,20,580);y+=vy*dt;if(y<35){y=35;vy=Math.max(vy,0);}
          if(y+17>=floor-8){
            const pad=xs.findIndex(px=>Math.abs(x-px)<52);
            if(pad>=0&&vy<=47&&Math.abs(vx)<82){const good=k.hit(pads[pad]);if(!k.done())restart(good);}
            else {g.note('Brake gently above the landing pad.','飛到停機坪上方，按引擎慢慢煞車。');restart(false);}
          }
        }
        paint(t);
      });
      paint(0);
    }
  });
  Arcade.add({
    // Mechanics reference: https://github.com/XY-Yue/DoodleJump
    id:'action-spring',title:['Canopy Springs','樹冠彈簧'],area:'action',icon:'🍄',
    help:['Jump to the mushroom that completes the trail sentence. Then rebuild that word from its pieces. Use a leaf to reach high caps.','先跳到能補完整句子的蘑菇，再跳向單字的各個片段。高處的菇傘要借助移動葉片。'],
    start(g){
      const k=ActionKit.build(g,{mission:'spring',theme:'#347d66',controls:[
        control('left','◀ Left','◀ 向左',['ArrowLeft','KeyA']),
        control('jump','↑ Jump','↑ 跳躍',['Space','ArrowUp','KeyW']),
        control('right','Right ▶','向右 ▶',['ArrowRight','KeyD'])
      ]});
      const c=k.ctx, floor=274,cap=g.round===1?178:103,bases=[105,300,495],leafY=204;
      let x=300,y=floor,vy=0,pad=-1,grounded=true,labels=k.options(3),rise=0,launchPad=-1,age=0;
      const px=i=>bases[i]+Math.sin(age*(.67+g.round*.12)+i*1.7)*(7+g.round*6);
      const leafX=i=>[167,433][i]+Math.sin(age*(g.round===3?1.1:.67)+i*Math.PI)*(g.round===3?65:36);
      function mushroom(i,dy){
        const cx=px(i),top=cap+dy;
        c.fillStyle='#deb78a';c.fillRect(cx-9,top+4,18,37);
        poly(c,[[cx-15,top+39],[cx+14,top+39],[cx+9,top+47],[cx-8,top+47]],'#a36b54');
        oval(c,cx,top+4,48,9,'#b66956');
        c.fillStyle=['#ee9271','#e9b859','#d991ae'][i];c.beginPath();c.moveTo(cx-48,top+2);c.bezierCurveTo(cx-35,top-45,cx+29,top-43,cx+48,top+2);c.closePath();c.fill();
        oval(c,cx-25,top-9,5,3,'#fff1c4');oval(c,cx+29,top-8,4,3,'#fff1c4');
        wordmark(c,labels[i],cx,top-15,26,'#342b36');k.drawCaption(c,labels[i],cx,top+22,101);
      }
      function paint(t){
        sky(c,'#a5dccc','#f4efd1');
        for(let i=0;i<6;i++){
          const bx=(i*113+44)%600,by=44+((i*37+k.index()*9)%100);
          oval(c,bx,by,32,8,'#f5f4dd');oval(c,bx-5,by-5,16,11,'#f5f4dd');
        }
        for(let i=0;i<9;i++){
          const cx=i*81-20,cy=158+Math.sin(i*3.6)*19;
          c.fillStyle='#8cbab0';c.fillRect(cx-3,cy,6,132);poly(c,[[cx-31,cy+35],[cx,cy-27],[cx+31,cy+35]],'#92c2ad');
        }
        const shift=rise?94*(1-rise/.4):0;
        poly(c,[[0,277+shift],[80,269+shift],[144,273+shift],[240,271+shift],[350,273+shift],[469,269+shift],[600,275+shift],[600,340+shift],[0,340+shift]],'#438164');
        for(let i=0;i<20;i++)oval(c,i*34-9,276+shift,24,7,'#59946a');
        for(let i=0;i<10;i++){const lx=(i*73)%600;line(c,lx,294+shift,lx+15,307+shift,'#39715e',3);}
        for(let i=0;i<3;i++)mushroom(i,shift);
        if(g.round>1)for(let i=0;i<2;i++){
          const lx=leafX(i),ly=leafY+shift;
          oval(c,lx,ly+4,38,9,'#367a6a');oval(c,lx,ly,37,7,'#82bd70');
          line(c,lx-32,ly+1,lx+31,ly-1,'#cee199',2);
        }
        // Boots meet the cap at the collision line, so a child can judge the landing.
        const py=y+shift,bob=grounded?Math.sin(t*4)*1.4:0;
        c.save();c.translate(x,py+bob);
        oval(c,0,-12,12,13,'#587f63');oval(c,0,-27,13,11,'#cc8d62');
        poly(c,[[-11,-31],[-15,-45],[-4,-35]],'#b77b58');poly(c,[[3,-35],[14,-44],[11,-30]],'#bc805a');
        oval(c,2,-24,8,4,'#f7d2a0');oval(c,-4,-29,1.4,2,'#352e31');oval(c,6,-29,1.4,2,'#352e31');
        poly(c,[[-11,-18],[-21,-16],[-17,-11],[-9,-13]],'#e8ab53');
        oval(c,-7,-2,6,3,'#614d45');oval(c,7,-2,6,3,'#614d45');c.restore();
      }
      g.frame((dt,t)=>{
        if(!g.alive()||k.done())return;dt=Math.min(.045,dt);
        const lastLeaf=pad>=3?leafX(pad-3):0;age+=dt;
        if(grounded&&pad>=3)x+=leafX(pad-3)-lastLeaf;
        if(rise>0){
          rise=Math.max(0,rise-dt);
          if(!rise){y=floor;pad=-1;launchPad=-1;grounded=true;labels=k.options(3);}
          paint(t);return;
        }
        const direction=Number(k.held('right'))-Number(k.held('left'));
        x=limit(x+direction*310*dt,16,584);
        if(grounded&&pad>=0&&Math.abs(x-(pad>=3?leafX(pad-3):px(pad)))>(pad>=3?39:48)){grounded=false;vy=2;}
        if(k.take('jump')&&grounded){vy=-355;grounded=false;launchPad=pad;pad=-1;}
        if(!grounded){
          const old=y;vy+=440*dt;y+=vy*dt;
          if(vy>0&&old<=cap+.001&&y>=cap){
            const i=bases.findIndex((_,n)=>Math.abs(x-px(n))<=45);
            if(i>=0){
              y=cap;vy=0;grounded=true;pad=i;
              if(i!==launchPad||labels[i]===k.next()){
                const correct=k.hit(labels[i]);
                if(correct&&!k.done())rise=.4;
              }
            }
          }
          if(g.round>1&&!grounded&&vy>0&&old<=leafY&&y>=leafY){
            const leaf=[0,1].find(n=>Math.abs(x-leafX(n))<39);
            if(leaf!==undefined){pad=3+leaf;grounded=true;vy=0;y=leafY;}
          }
          if(y>=floor){y=floor;vy=0;grounded=true;pad=-1;launchPad=-1;}
        }
        paint(t);
      });
      paint(0);
    }
  });
  Arcade.add({
    // Mechanics reference: https://github.com/k4zmu2a/SpaceCadetPinball/blob/master/SpaceCadetPinball/TFlipper.cpp and https://github.com/k4zmu2a/SpaceCadetPinball/blob/master/SpaceCadetPinball/TBumper.cpp
    id:'action-pinball',title:['Comet Pinball','彗星彈珠台'],area:'action',icon:'🪐',
    help:['Listen for the comet’s name, open its word-piece locks in order, then hit its matching scene. Flip the side holding the ball, or pass with the other side.','聽彗星的呼號，依序擊中組成單字的片段，再撞到符合詞義的場景。按有球的翻板擊球，另一側可傳球。'],
    start(g){
      const k=ActionKit.build(g,{mission:'pinball',theme:'#a0526f',controls:[
        control('left','Left flipper','左翻板',['ArrowLeft','KeyA']),
        control('right','Right flipper','右翻板',['ArrowRight','KeyD'])
      ]});
      const c=k.ctx, bumpers=[{x:139,y:100},{x:300,y:79},{x:461,y:100}],gravity=475;
      let opts=k.options(3),ball={x:249,y:242,vx:0,vy:0},state='cradle',used=false,flash=[0,0,0],flip=[0,0],slide=0,fromX=249,fromY=242;
      let side=0,clock=0,cradleAge=0,plateGlow=0;
      const trail=[];
      function seat(){return side?351:249;}
      function velocity(){
        const duration=side?.87:.68, phase=cradleAge*(1.13+.10*g.round);
        const marker=300+192*Math.sin(phase+(side?1.75:-.85));
        return {x:(marker-seat())/duration,y:(88-242-.5*gravity*duration*duration)/duration};
      }
      function plate(){
        return {x:300+67*Math.sin(clock*.91),y:157};
      }
      function settleAt(newSide){
        side=newSide;state='return';slide=0;fromX=ball.x;fromY=ball.y;
      }
      function shot(index){
        if(state!=='cradle')return;
        flip[index]=.22;
        if(index!==side){
          settleAt(index);k.status('Pass! Watch the guide from the other flipper.','傳球！從另一側翻板觀看拋物線。');return;
        }
        const v=velocity();ball.vx=v.x;ball.vy=v.y;state='flight';used=false;
      }
      function paint(t){
        sky(c,'#1c293e','#393145');
        poly(c,[[58,15],[541,15],[568,42],[568,247],[471,318],[129,318],[32,247],[32,42]],'#254456','#759d9f',4);
        poly(c,[[73,26],[525,26],[552,51],[552,233],[461,303],[139,303],[48,233],[48,51]],'#274b5c','#d99781',2);
        for(let i=0;i<34;i++)oval(c,71+(i*43)%457,39+(i*i*7)%182,1.5,1.5,'#759397');
        // Slingshots, side rails and a physically rising pair of cross-shot flippers.
        for(let i=0;i<2;i++){
          const side=i?1:-1;
          poly(c,[[300+side*231,164],[300+side*237,202],[300+side*139,232]],'#a46076','#f5c593',3);
          line(c,300+side*250,223,300+side*123,281,'#e7b172',6);
        }
        const ringGlow=Math.sin(t*2)*.5+.5;
        bumpers.forEach((b,i)=>{
          const lit=flash[i]>0;
          oval(c,b.x,b.y+4,39,39,'#1b3346');oval(c,b.x,b.y,37,37,lit?'#ffebaa':'#ddab7b');
          oval(c,b.x,b.y,31,31,lit?'#e38b75':'#bf7282');oval(c,b.x,b.y,22,22,lit?'#fff3c6':'#f3d1a3');
          wordmark(c,opts[i],b.x,b.y,27,'#393349');k.drawCaption(c,opts[i],b.x,b.y+46,116);
          for(let j=0;j<6;j++){const a=j*Math.PI/3+.1;oval(c,b.x+Math.cos(a)*33,b.y+Math.sin(a)*33,1.9,1.9,ringGlow>.4?'#fff4bc':'#d1877a');}
        });
        for(let i=0;i<2;i++){
          const side=i?1:-1,base=300+side*90,rise=flip[i]/.22;
          const tip=300+side*5,tipY=273-rise*50;
          line(c,base,239,tip,tipY,'#172f42',18);line(c,base,237,tip,tipY-3,'#e8b16f',13);
          oval(c,base,237,5,5,'#6d6874');
        }
        for(let i=0;i<trail.length;i++){c.save();c.globalAlpha=(i+1)/trail.length*.32;oval(c,trail[i].x,trail[i].y,3+i*.45,3+i*.45,'#ffe9b4');c.restore();}
        oval(c,ball.x,ball.y+3,8,8,'#1d364e');oval(c,ball.x,ball.y,8,8,'#ecf1de');oval(c,ball.x-2.5,ball.y-3,2.5,2,'#ffffff');
        if(state==='cradle'){
          const v=velocity();
          for(let n=1;n<=12;n++){
            const sec=n*(side?.079:.062),px=ball.x+v.x*sec,py=ball.y+v.y*sec+gravity*sec*sec*.5;
            if(py<28||px<65||px>533)break;
            oval(c,px,py,2,2,'#f1d4a5');
          }
          for(let n=0;n<2;n++){
            const cy=279+n*6;
            line(c,seat()-5,cy,seat(),cy-4,'#ffe2a0',2);
            line(c,seat(),cy-4,seat()+5,cy,'#ffe2a0',2);
          }
        }
        if(g.round>1){
          const p=plate();oval(c,p.x,p.y,18,8,plateGlow?'#ffdc95':'#a69ec1');
          oval(c,p.x,p.y-2,10,8,'#8e789f');oval(c,p.x-3,p.y-5,3,2,'#ddc8df');
        }
      }
      g.frame((dt,t)=>{
        if(!g.alive()||k.done())return;dt=Math.min(.035,dt);
        for(let i=0;i<2;i++){flash[i]=Math.max(0,flash[i]-dt);flip[i]=Math.max(0,flip[i]-dt);}
        clock+=dt;plateGlow=Math.max(0,plateGlow-dt);
        if(state==='cradle')cradleAge+=dt;
        const left=k.take('left'),right=k.take('right');
        if(left)shot(0);else if(right)shot(1);
        if(state==='flight'){
          ball.vy+=gravity*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
          if(ball.x<59||ball.x>541){ball.x=limit(ball.x,59,541);ball.vx*=-.82;}
          if(ball.y<34){ball.y=34;ball.vy=Math.abs(ball.vy)*.8;}
          for(let i=0;i<bumpers.length;i++){
            const b=bumpers[i],dx=ball.x-b.x,dy=ball.y-b.y,dist=Math.hypot(dx,dy)||1;
            if(dist>44)continue;
            const nx=dx/dist,ny=dy/dist,dot=ball.vx*nx+ball.vy*ny;
            if(dot>=0)continue;
            ball.x=b.x+nx*44;ball.y=b.y+ny*44;ball.vx=(ball.vx-2*dot*nx)*.82+nx*48;ball.vy=(ball.vy-2*dot*ny)*.82+ny*48;
            flash[i]=.35;
            if(!used){used=true;const good=k.hit(opts[i]);if(good&&!k.done())opts=k.options(3);}
          }
          if(g.round>1){
            const p=plate(),dx=ball.x-p.x,dy=ball.y-p.y;
            if(Math.abs(dx)<22&&Math.abs(dy)<13&&ball.vy<0){
              ball.y=p.y+14;ball.vy=Math.abs(ball.vy)*.62;ball.vx+=dx*2;plateGlow=.35;
              k.status('Satellite rebound! Wait for a clear shot or pass to the other flipper.','碰到衛星了！等球路清空，或傳到另一側再擊球。');
            }
          }
          if(ball.y>=253&&ball.vy>0)settleAt(ball.x>300?1:0);
        }else if(state==='return'){
          slide=Math.min(1,slide+dt*2.8);
          const eased=slide*(2-slide);ball.x=fromX+(seat()-fromX)*eased;ball.y=fromY+(242-fromY)*eased-Math.sin(slide*Math.PI)*9;
          if(slide===1){state='cradle';cradleAge=0;ball.vx=0;ball.vy=0;}
        }
        trail.push({x:ball.x,y:ball.y});if(trail.length>7)trail.shift();paint(t);
      });
      paint(0);
    }
  });
})();

(() => {
'use strict';
  const limit = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  const pi = Math.PI;
  function rect(c,x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function ball(c,x,y,rx,ry,color,angle=0) {c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*pi);c.fillStyle=color;c.fill();}
  function line(c,xy,color,width=2) {c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke();}
  function poly(c,xy,color) {c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=color;c.fill();}
  function sky(c,top,bottom) {const grad=c.createLinearGradient(0,0,0,340);grad.addColorStop(0,top);grad.addColorStop(1,bottom);rect(c,0,0,600,340,grad);}
  function letter(c,text,x,y,size,color) {c.save();c.font='900 '+size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);c.restore();}
  function control(id,label,keys) {return {id,label,keys};}
  const sideControls=()=>[control('left',['◀ Left','◀ 向左'],['ArrowLeft','KeyA']),control('right',['Right ▶','向右 ▶'],['ArrowRight','KeyD'])];
  function dragTo(g,k,onPoint,onEnd) {
    let id=null;
    g.on(k.canvas,'pointerdown',e=>{if(id!==null||e.button!==0)return;id=e.pointerId;e.preventDefault();k.canvas.focus({preventScroll:true});try{k.canvas.setPointerCapture(id);}catch{}onPoint(k.point(e),true);});
    g.on(k.canvas,'pointermove',e=>{if(e.pointerId===id)onPoint(k.point(e),false);});
    const release=e=>{if(e.pointerId===id){id=null;onEnd?.();}};
    g.on(k.canvas,'pointerup',release);g.on(k.canvas,'pointercancel',release);g.on(k.canvas,'lostpointercapture',release);k.canvas.style.touchAction='none';
  }
  // Mechanics reference: https://github.com/bridge-mind/tideline
  Arcade.add({
    id:'action-fishing',title:['Lantern Lake','燈影湖釣字'],area:'action',icon:'🎣',
    help:['Cast for the word in the scout’s field notes. Reel it in, then catch its meaning. Release when a tug strains the line.','釣起能描述偵察紀錄的單字，再釣起它的意思。魚拉緊時先放開，讓釣線鬆弛。'],
    start(g) {
      const k=ActionKit.build(g,{mission:'fishing',theme:'#187b81',controls:[...sideControls(),control('cast',['Cast / reel','拋鉤／收線'],['Space','Enter'])]});
      const c=k.ctx,motion=['#ffc96d','#91e2c6','#ffb1a3'];
      let boat=285,aim=null,hookX=boat,hookY=82,mode='ready',caught=null,clock=0,flash=0,wave=0,tension=0,fight=0;
      let fish=[];
      function stock() {
        fish=k.options(3).map((ch,i)=>({ch,y:144+68*i,x:300+218*Math.sin(clock*(.35+i*.046)+i*2.25+wave*.43),phase:(i*2.25+wave*.43),speed:.35+i*.046}));
      }
      stock();
      dragTo(g,k,p=>{aim=p.x;});
      function paintFish(f,t,attached=false) {
        const x=attached?hookX:f.x,y=attached?hookY+12:f.y+Math.sin(t*2+f.phase)*3;
        const dir=attached?1:(Math.cos(t*f.speed+f.phase)>0?1:-1);
        const i=fish.indexOf(f), col=motion[i];c.save();c.translate(x,y);c.scale(dir,1);
        poly(c,[-22,-1,-42,-16,-40,12],col);poly(c,[-7,-12,0,-24,9,-13],col);
        ball(c,0,0,30,18,col);ball(c,12,-2,13,13,col);ball(c,20,-5,2.6,2.6,'#17394b');
        line(c,[13,5,18,6,21,4],'#17394b',1.5);c.restore();
        letter(c,f.ch,x-dir*5,y+1,26,'#17394b');k.drawCaption(c,f.ch,x,y+24,104);
      }
      function draw(t) {
        sky(c,'#ffe3a5','#f1bba4');
        ball(c,492,36,23,23,'#fff3c5');poly(c,[0,69,0,54,49,44,81,49,135,31,212,63,270,48,333,64,409,39,461,55,523,46,600,58,600,79],'#9cb8ab');
        poly(c,[0,79,0,65,78,60,121,68,191,57,253,72,339,57,404,70,463,56,534,67,600,57,600,83],'#648d89');
        const gd=c.createLinearGradient(0,68,0,340);gd.addColorStop(0,'#51bdb2');gd.addColorStop(.4,'#297e91');gd.addColorStop(1,'#174661');rect(c,0,72,600,268,gd);
        for(let j=0;j<5;j++)poly(c,[75+j*142,73,94+j*142,73,28+j*142,286,-17+j*142,292],'#c3eed211');
        for(let i=0;i<22;i++){const x=(i*83+t*4)%626-10,y=75+(i*19)%61;line(c,[x,y,x+9,y-1,x+15,y],'#d3f4d862',1.3);}
        for(let i=0;i<12;i++){const x=(i*113)%600,y=319-(i*21+t*14)%192;c.strokeStyle='#bdf4e44a';c.lineWidth=1.5;c.beginPath();c.arc(x,y,2+i%3,0,2*pi);c.stroke();}
        poly(c,[0,327,83,317,161,331,219,322,294,334,391,319,498,327,600,314,600,340,0,340],'#235d65');
        for(let i=0;i<24;i++){const x=(i*71)%600;let y=324+i%6;line(c,[x,y,x+Math.sin(i+t)*3,y-10-i%14,x+Math.sin(i+t)*5,y-22-i%21],i%2?'#3e8d79':'#2a756f',3);}
        if(mode!=='ready'){
          const hard=g.round>1&&caught&&Math.sin(fight*3.0)>.15;
          if(caught&&g.round>1){
            rect(c,180,16,238,15,'#325867');rect(c,184,20,230*tension,7,tension>.67?'#ff946d':'#a1e2b7');
            letter(c,hard?'Ⅱ':'▲',435,24,18,hard?'#993e38':'#365e56');
            if(hard)for(let j=0;j<3;j++)line(c,[hookX-17+j*15,hookY-9,hookX-12+j*15,hookY-18],'#ffcc7c',3);
          }
          line(c,[boat+15,60,hookX,hookY],hard?'#ffc58a':caught?'#ffefd1':'#e5f2df',hard?3:1.8);
          c.beginPath();c.moveTo(hookX,hookY-4);c.lineTo(hookX,hookY+1);c.quadraticCurveTo(hookX,hookY+12,hookX-7,hookY+6);c.strokeStyle='#e5f2df';c.lineWidth=2.4;c.stroke();
        }
        fish.forEach(f=>{if(f!==caught)paintFish(f,t);});if(caught)paintFish(caught,t,true);
        const bob=Math.sin(t*2.8)*1.3;c.save();c.translate(boat,68+bob);
        ball(c,0,10,35,4,'#225d6f75');poly(c,[-37,-4,35,-4,24,10,-21,10],'#984f45');
        line(c,[-37,-4,35,-4],'#f9d19b',4);ball(c,-6,-9,9,11,'#46757d');
        ball(c,-6,-22,8,8,'#c17d55');ball(c,-10,-29,3,3,'#c17d55');ball(c,-1,-28,3,3,'#c17d55');ball(c,-2,-20,4,3,'#ffe1ac');
        line(c,[-3,-11,6,-15,15,-9],'#e7b57c',3);line(c,[5,-14,15,-9],'#573e39',2);c.restore();
        if(flash>0){c.globalAlpha=flash;ball(c,boat,43,9*(1-flash)+3,9*(1-flash)+3,'#fff3c4');c.globalAlpha=1;}
      }
      g.frame((delta)=>{
        if(k.done())return;const dt=Math.min(delta,.06);clock+=dt;
        const dx=Number(k.held('right'))-Number(k.held('left'));
        if(dx){aim=null;boat+=dx*225*dt;}else if(aim!==null){boat+=limit(aim-boat,-260*dt,260*dt);}
        boat=limit(boat,34,566);flash=Math.max(0,flash-dt*2.3);
        fish.forEach(f=>{f.x=300+218*Math.sin(clock*f.speed+f.phase);});
        if(k.take('cast')){
          if(mode==='ready'){mode='down';hookX=boat+15;hookY=81;}
          else if(mode==='down'||mode==='bite'&&g.round===1)mode='up';
        }
        if(mode==='down'){
          hookY+=151*dt;
          caught=fish.find(f=>Math.abs(f.x-hookX)<28&&Math.abs(f.y-hookY)<14)||null;
          if(caught){mode='bite';fight=-.6;tension=.12;
            if(g.round===1)k.status('Tag '+caught.ch+' is on the hook. Reel it in!','標籤 '+caught.ch+' 上鉤了，按收線！');
            else k.status('Hold Reel on ▲. Release on Ⅱ while the fish pulls.','看到 ▲ 按住收線。魚用力拉扯時會出現 Ⅱ，這時要放開。');
          }
          else if(hookY>=310){mode='up';}
        }else if(mode==='bite'&&g.round>1){
          fight+=dt;const reeling=k.held('cast'),hard=Math.sin(fight*3.0)>.15;
          tension=limit(tension+dt*(reeling?(hard?(g.round===3?1.4:1.18):-.42):-.95),0,1);
          if(reeling){hookY-=dt*(hard?18:98);hookX+=(boat+15-hookX)*Math.min(1,dt*3);}
          if(tension>=1){caught=null;mode='up';k.status('The line snapped! Wait for the fish to rest before reeling.','釣線斷了。再試一次，等魚休息時才收線。');}
          else if(hookY<=88)mode='up';
        }else if(mode==='up'){
          hookY-=201*dt;hookX+=(boat+15-hookX)*Math.min(1,dt*3);
          if(hookY<=79){mode='ready';if(caught){const ch=caught.ch;caught=null;flash=1;const ok=k.hit(ch);if(ok){wave++;if(!k.done())stock();}}}
        }
        if(!k.done())draw(clock);
      });draw(0);
    }
  });
  // Mechanics reference: https://github.com/tuler/slalom
  Arcade.add({
    id:'action-slalom',title:['Alpine Slalom','雪峰迴轉賽'],area:'action',icon:'⛷️',
    help:['Steer to start. Enter the gate with the word’s meaning, then carve to the blue diamond. The next run completes a trail sentence. Brake to turn on ice.','操作方向來出發。先穿過符合詞義的旗門，轉彎通過藍色菱形。下一趟要補完雪道紀錄的句子，冰上按煞車較好轉彎。'],
    start(g) {
      const k=ActionKit.build(g,{mission:'slalom',theme:'#386da9',controls:[...sideControls(),control('brake',['Brake','煞車'],['Space','ArrowDown'])]});
      const c=k.ctx;let x=300,vx=0,aim=null,gateY=54,travel=0,wave=0,choices=[],centers=[],spark=0;
      const skiy=263;
      let exit=null,chosen='',icy=false,started=false;
      function finishGate(entry) {
        const direction=entry===0?1:entry===2?-1:(wave%2?1:-1);
        const cx=centers[entry]+direction*(115+12*g.round);
        exit=limit(cx,65,535);chosen=choices[entry];gateY=63;
        icy=g.round>1&&(wave+g.round)%2===0;
        k.status('Tag collected! Carve to the blue diamond.','已取得正確標籤！轉彎滑向藍色菱形。');
      }
      function resetGates(){
        choices=k.options(3);
        const bend=Math.sin(wave*1.9)*16;
        centers=[125+bend,300-bend*.55,475+bend*.75];
        gateY=59;exit=null;started=false;icy=g.round===3&&wave%2===1;
      }
      resetGates();
      dragTo(g,k,p=>{started=true;aim=limit(p.x,47,553);});
      function tree(x,y,s) {
        rect(c,x-s*1.3,y-s*4,s*2.6,s*5,'#5a736f');poly(c,[x,y-s*23,x-s*9,y-s*3,x+s*9,y-s*3],'#477b77');
        poly(c,[x,y-s*22,x-s*5,y-s*12,x+s*5,y-s*12],'#a0c6bb');
      }
      function screenX(cx,y) {return 300+(cx-300)*(.42+.58*(y-55)/(skiy-55));}
      function gate(cx,y,ch,i) {
        const depth=limit((y-48)/215,0,1.1),s=.40+.60*depth,gx=screenX(cx,y),width=91*s,hi=42*s;
        const flag=ch==='◆'?'#23799f':i%2===0?'#ef775a':'#4a80cf';
        for(const sign of [-1,1]){
          const px=gx+sign*width/2;
          ball(c,px+5,y+2,7*s,2*s,'#aac5d0');line(c,[px,y,px,y-hi],flag,Math.max(2,4*s));
          poly(c,[px,y-hi,px+11*s,y-hi+3*s,px,y-hi+10*s],flag);
        }
        line(c,[gx-width/2,y-hi+4*s,gx+width/2,y-hi+4*s],'#526472',Math.max(1.5,s*2));
        rect(c,gx-16*s,y-hi-10*s,32*s,29*s,'#fcfcf5');letter(c,ch,gx,y-hi+4*s,Math.max(19,28*s),'#203b54');if(ch!=='◆'&&s>.6)k.drawCaption(c,ch,gx,y+10,105*s);
        c.save();c.setLineDash([5*s,4*s]);line(c,[gx-width/2+3,y,gx+width/2-3,y],'#8ebcce',1.5);c.restore();
      }
      function skier() {
        c.save();c.translate(x,skiy);c.rotate(vx*.00037);
        ball(c,4,4,20,6,'#aac4d0');
        line(c,[-9,-9,-12,12,-10,17],'#de735f',5);line(c,[9,-9,12,12,11,17],'#de735f',5);
        line(c,[-4,-9,-7,2,-9,5],'#314d61',5);line(c,[4,-9,7,2,9,5],'#314d61',5);
        poly(c,[-9,-27,10,-27,13,-11,5,-5,-7,-5,-13,-10],'#e5874d');
        line(c,[-7,-24,-14,-17,-17,-15],'#eaa05b',4);line(c,[7,-24,14,-17,17,-15],'#eaa05b',4);
        line(c,[-17,-17,-25,7],'#4f7589',2);line(c,[17,-17,25,7],'#4f7589',2);
        ball(c,0,-32,8,9,'#334d68');rect(c,-7,-32,14,3,'#a8e7ee');rect(c,-5,-23,10,3,'#f8d271');
        c.restore();
      }
      function draw() {
        sky(c,'#bcdcec','#f5f9ed');ball(c,474,37,19,19,'#fff6d3');
        poly(c,[0,77,0,47,50,28,90,53,133,15,178,47,210,27,250,48,292,17,338,50,372,31,426,58,480,24,557,58,600,25,600,92],'#91adc2');
        poly(c,[98,47,133,15,155,35,143,32,135,41,126,32],'#e8f1f4');poly(c,[266,35,292,17,314,35,301,31,294,37,284,28],'#f2f4ec');
        poly(c,[0,76,49,55,96,69,154,52,198,69,270,56,325,68,389,50,445,69,501,56,571,69,600,56,600,340,0,340],'#d1e2e1');
        poly(c,[206,59,392,59,675,340,-67,340],'#f1f5eb');
        for(let i=0;i<11;i++){
          const z=((i*.092+(travel*.0009))%1),y=58+z*z*300;
          const spread=75+z*z*289;
          if(i%3===0)line(c,[300-spread*.62,y,300-spread*.57,y+z*2],'#d6e4df',1+z);
          tree(300-spread-9-i%3*13,y,.18+z*.8);
          tree(300+spread+5+(i%4)*9,y+4,.21+z*.75);
        }
        for(let i=0;i<3;i++){const y=88+(i*67+travel*.4)%255;line(c,[18+i*13,y,38+i*13,y-1],'#bed4d8',2);line(c,[534-i*12,y+9,555-i*12,y+7],'#cbdadb',2);}
        // Grooves behind the skis show the direction of the last carve.
        for(const sign of [-1,1])line(c,[x+sign*10,skiy+15,x+sign*14-vx*.05,skiy+39,x+sign*20-vx*.13,338],'#ccdfdd',2);
        if(icy){
          poly(c,[227,73,372,73,556,318,44,318],'#90d5e955');
          for(let i=0;i<6;i++){const y=90+(i*37+travel)%225;line(c,[230+i*15,y,255+i*15,y-3],'#80bdd1',2);}
        }
        const showGates=()=>exit===null?choices.forEach((ch,i)=>gate(centers[i],gateY,ch,i)):gate(exit,gateY,'◆',1);
        showGates();
        skier();
        if(exit!==null){letter(c,chosen+'  →  ◆',300,23,20,'#254869');}
        if(spark>0){for(let i=0;i<9;i++){const a=i*.8;ball(c,x+Math.cos(a)*(32-18*spark),skiy-22+Math.sin(a)*(32-18*spark),2+spark,2+spark,'#e5b64b');}}
      }
      g.frame(dt=>{
        if(k.done())return;dt=Math.min(dt,.06);
        const pressed=Number(k.held('right'))-Number(k.held('left'));
        if(pressed)aim=null;
        const target=pressed*269+(aim===null?0:limit((aim-x)*6,-269,269));
        const braking=k.held('brake');
        vx+=(target-vx)*(1-Math.exp(-dt*(icy&&!braking?2.2:8)));x=limit(x+dt*vx,36,564);
        if(pressed||braking)started=true;
        const d=started?(braking?33:72+g.round*5+Math.min(9,wave))*dt:0;
        travel+=d;gateY+=d;spark=Math.max(0,spark-dt*2);
        if(gateY>=skiy){
          if(exit===null){
            const i=centers.findIndex(cx=>Math.abs(cx-x)<46);
            if(i>=0&&choices[i]===k.next())finishGate(i);
            else{
              if(i>=0)k.hit(choices[i]);else k.status('Pass between the poles. The same gates are coming back.','從兩根旗桿之間滑過，同一組旗門會再出現。');
              gateY=63;
            }
          }else if(Math.abs(x-exit)<46){
            k.hit(chosen);spark=1;if(k.done())return;wave++;resetGates();
          }else{
            gateY=63;k.status('Your tag is safe. Brake and try the blue gate again.','已保留你的標籤。按煞車，再試一次藍色旗門。');
          }
        }
        draw();
      });draw();
    }
  });
  // Mechanics reference: https://github.com/PrimitiveOS/kindle-primitive-switchyard
  Arcade.add({
    id:'action-rail',title:['Cedar Junction','杉林轉轍站'],area:'action',icon:'🚂',
    help:['Read the parcel’s missing word and route the red train to its depot. Check the blue mail order if a second cart follows.','找出貨單句子缺少的單字，切換道岔讓紅色列車送達正確車站。若跟著藍色郵車，另看它的郵件指令。'],
    start(g) {
      const k=ActionKit.build(g,{mission:'rail',theme:'#966546',controls:[control('switchA',['Switch A','切換 A'],['KeyA','Digit1']),control('switchB',['Switch B','切換 B'],['KeyB','Digit2']),control('dispatch',['Dispatch','發車'],['Space','Enter'])]});
      const c=k.ctx;
      const routes=[
        [40,164,179,164],  // depot to switch A
        [179,164,500,75],  // A up
        [179,164,336,211], // A down to B
        [336,211,500,179], // B up
        [336,211,500,288]  // B down
      ];
      function railPoint(id,u) {
        const [x,y,xx,yy]=routes[id], ease=u*u*(3-2*u);
        return {x:x+(xx-x)*u,y:y+(yy-y)*ease};
      }
      const tracks=routes.map((r,id)=>{
        const samples=[],dists=[0];let length=0,prev;
        for(let i=0;i<=40;i++){const p=railPoint(id,i/40);samples.push(p);if(prev){length+=Math.hypot(p.x-prev.x,p.y-prev.y);dists.push(length);}prev=p;}
        return {samples,dists,length};
      });
      let aDown=false,bDown=false,letters=k.options(3),rolling=false,wait=0,t=0,delivery=0;
      let mailStop=0,letterDone=false,mailDone=false,cars=[];
      function prepare(){
        letterDone=false;mailDone=g.round===1;
        const correct=letters.indexOf(k.next());
        const addressed=k.mailCode();mailStop=addressed?letters.indexOf(addressed):(correct+1+delivery%2)%3;cars=[];
      }
      prepare();
      function change(id) {
        if(id===0)aDown=!aDown;else bDown=!bDown;
      }
      function dispatch() {
        if(rolling||wait>0||k.done())return;
        cars=[];
        if(!letterDone)cars.push({mail:false,track:0,dist:0,delay:0,arrived:false});
        if(!mailDone)cars.push({mail:true,track:0,dist:0,delay:letterDone?0:g.round===2?1.6:1.23,arrived:false});
        rolling=true;
      }
      function tap(p) {
        if(Math.hypot(p.x-178,p.y-210)<38)change(0);
        else if(Math.hypot(p.x-336,p.y-249)<38)change(1);
        else if(!rolling&&p.x<118&&Math.abs(p.y-150)<49)dispatch();
      }
      g.on(k.canvas,'pointerdown',e=>{if(e.button===0){e.preventDefault();tap(k.point(e));}});
      function drawTrack(id,active) {
        const pts=tracks[id].samples, rails=[[],[]], color=active?'#267763':'#68706b';
        // Ties are perpendicular to each local tangent of the curved track.
        for(let i=0;i<pts.length;i++){
          const p=pts[i],prev=pts[Math.max(0,i-1)],next=pts[Math.min(pts.length-1,i+1)];
          const dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
          if(i%2===0)line(c,[p.x-8*nx,p.y-8*ny,p.x+8*nx,p.y+8*ny],active?'#ae8e60':'#ba9e75',4);
          [-1,1].forEach((sign,j)=>rails[j].push(p.x+sign*4.2*nx,p.y+sign*4.2*ny));
        }
        rails.forEach(r=>line(c,r,color,2.8));
      }
      function depot(x,y,ch,i) {
        const wall=['#f5c77d','#c0d8ae','#a7cddd'][i], roof=['#c87553','#628c75','#567f9c'][i];
        ball(c,x+2,y+9,44,8,'#a69d6b55');rect(c,x-35,y-38,67,43,wall);
        poly(c,[x-43,y-38,x-12,y-53,x+37,y-48,x+41,y-36],roof);
        rect(c,x-34,y-34,24,37,'#6b6c5f');line(c,[x-30,y-30,x-14,y-30],'#96947b',2);
        rect(c,x-5,y-32,31,26,'#fff1cf');letter(c,ch,x+11,y-19,25,'#303e42');k.drawCaption(c,ch,x-10,y+17,107);
        line(c,[x-38,y+5,x+34,y+5],'#947a51',4);
      }
      function signal(x,y,id,down) {
        ball(c,x,y,22,16,'#485c55');ball(c,x,y-2,21,15,'#f1d394');
        c.save();c.translate(x,y-2);c.rotate(down?.6:-.6);line(c,[0,0,0,-25],'#5a5148',4);ball(c,0,-25,6,6,down?'#dd7857':'#4d9a83');c.restore();
        letter(c,id,x,y,20,'#263e3b');
      }
      function train(x,y,angle,mail) {
        c.save();c.translate(x,y);c.rotate(angle*.6);
        for(let i=0;i<3;i++){const q=(t*1.3+i/3)%1;ball(c,10-q*19,-26-q*19,3+q*6,2+q*5,'rgba(255,249,222,'+(.65*(1-q))+')');}
        ball(c,0,1,24,5,'#897d6266');rect(c,-19,-16,35,15,mail?'#6b81a6':'#d96e50');rect(c,-17,-27,16,15,'#467779');rect(c,-15,-24,6,6,'#ffe2ad');rect(c,8,-23,5,8,'#5b5e55');rect(c,6,-26,9,4,'#5b5e55');
        line(c,[-20,-28,-1,-28],'#384a4e',4);line(c,[-22,-1,22,-1],'#465450',4);
        for(const wx of [-12,3,15]){ball(c,wx,1,4,4,'#3e4d50');ball(c,wx,1,1.5,1.5,'#efc17e');}
        if(mail){rect(c,-8,-15,14,10,'#fff3c9');line(c,[-8,-15,-1,-10,6,-15],'#766a75',1.5);}
        c.restore();
      }
      function draw() {
        sky(c,'#c9d8b3','#eaddbc');
        for(let i=0;i<45;i++){const x=(i*89+11)%595,y=(i*53)%338;line(c,[x,y,x+2,y-3,x+3,y],i%2?'#a6b892':'#c4ba96',1.2);}
        ball(c,74,49,69,24,'#9abfa7',-.14);ball(c,75,48,60,18,'#89b7ad',-.14);
        for(let i=0;i<3;i++)line(c,[42+i*21,54-i*6,52+i*21,54-i*6],'#c8ded0',1.5);
        for(const [x,y] of [[28,88],[53,83],[92,262],[116,271],[241,29],[271,30],[375,78],[385,83],[434,295],[56,310],[474,34]]){
          rect(c,x-1,y-8,3,10,'#9a8668');poly(c,[x,y-25,x-11,y-4,x+11,y-4],'#709477');poly(c,[x,y-26,x-8,y-12,x+8,y-12],'#83a588');
        }
        rect(c,3,132,53,23,'#cab28b');poly(c,[0,133,26,120,62,132,58,138,0,138],'#b17c65');
        const selected=[true,!aDown,aDown,aDown&&!bDown,aDown&&bDown];
        tracks.forEach((_,i)=>{if(!selected[i])drawTrack(i,false);});
        tracks.forEach((_,i)=>{if(selected[i])drawTrack(i,true);});
        [75,179,288].forEach((y,i)=>depot(532,y,letters[i],i));
        signal(178,210,'A',aDown);signal(336,249,'B',bDown);
        if(g.round>1&&!k.mailCode()){
          const flagY=[75,179,288][mailStop];
          rect(c,572,flagY-60,2,64,'#7b6961');rect(c,553,flagY-59,23,15,mailDone?'#cbd6ac':'#fff1bf');
          line(c,[553,flagY-58,564,flagY-49,576,flagY-58],'#746e74',2);
          if(mailDone)letter(c,'✓',567,flagY-37,14,'#377659');
        }
        const visible=cars.length?cars:[{mail:letterDone,track:0,dist:0,delay:0}];
        for(const car of visible){
          if(car.delay>0)continue;
          const tr=tracks[car.track];let index=1;while(index<40&&tr.dists[index]<car.dist)index++;
          const u=(index-1+limit((car.dist-tr.dists[index-1])/(tr.dists[index]-tr.dists[index-1]),0,1))/40;
          const p=railPoint(car.track,u),h=railPoint(car.track,Math.min(1,u+.02));
          train(p.x,p.y,Math.atan2(h.y-p.y,h.x-p.x),car.mail);
        }
      }
      function tickCar(car,dt){
        if(car.arrived)return;
        if(car.delay>0){car.delay-=dt;return;}
        car.dist+=dt*153;
        if(car.dist<tracks[car.track].length)return;
        const previous=car.track;
        car.dist-=tracks[previous].length;
        if(previous===0){car.track=aDown?2:1;return;}
        if(previous===2){car.track=bDown?4:3;return;}
        const dest=previous===1?0:previous===3?1:2;
        car.dist=tracks[previous].length;car.arrived=true;
        if(car.mail){
          mailDone=dest===mailStop;
          if(!mailDone)k.status('The blue cart needs another route. Check its order or envelope flag and dispatch again.','藍色郵車還沒送達。核對郵件指令或信封旗，再發一次車。');
        }else{
          letterDone=letters[dest]===k.next();
          if(!letterDone)k.hit(letters[dest]);
          else if(!mailDone)k.status('Red parcel delivered! Check the blue cart’s route.','紅色包裹已送達！請確認藍色郵車的路線。');
        }
      }
      g.frame(dt=>{
        if(k.done())return;dt=Math.min(dt,.06);t+=dt;
        if(k.take('switchA'))change(0);if(k.take('switchB'))change(1);
        if(k.take('dispatch'))dispatch();
        if(wait>0){wait-=dt;if(wait<=0)cars=[];}
        else if(rolling){
          cars.forEach(car=>tickCar(car,dt));
          if(cars.every(car=>car.arrived)){
            rolling=false;wait=.52;
            if(letterDone&&mailDone){
              k.hit(k.next());if(k.done())return;delivery++;letters=k.options(3);prepare();aDown=delivery%2===1;bDown=delivery%3===1;
            }
          }
        }
        draw();
      });draw();
    }
  });

})();
