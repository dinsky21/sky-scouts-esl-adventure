(() => {
  'use strict';

  const docks=[17,50,83];
  const groups=[
    ['trade','snatch','bury','cover','groom','escape','decide','believe'],
    ['stare','glance','peek','spy'],
    ['friendship','relationship','journey','habitat','lesson','feast','story','nature'],
    ['adult','offspring','mammal','fur'],
    ['restless','alive','delicious','proper','different','remarkable','fond','giant']
  ];
  // These answers can both fit a short clue without the rest of the reading passage.
  const overlaps=[['glance','peek','spy'],['friendship','relationship'],['adult','mammal','offspring','alive'],['remarkable','different','giant']];
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const ease=t=>t*t*(3-2*t);

  function start(g){
    const word=g.word.word,scenes=window.AirmailScenes[word],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const options=g.words.filter(w=>w.word!==word&&!overlaps.some(set=>set.includes(word)&&set.includes(w.word)));
    const group=groups.find(set=>set.includes(word))||[];
    const near=g.shuffle(options.filter(w=>group.includes(w.word)));
    const foils=[...near,...g.shuffle(options.filter(w=>!group.includes(w.word)))].slice(0,2);
    const cabinet=document.createElement('div');
    cabinet.className='claw-machine';
    cabinet.innerHTML='<div class="claw-order"><button type="button" data-clue>🔊 '+g.pair('Clue','聽線索')+'</button><strong data-order></strong><span class="claw-count"></span></div>'+
      '<div class="claw-glass" aria-label="Claw machine / 夾娃娃機"><div class="claw-track"></div><div class="claw-chute" aria-hidden="true">▼</div><div class="claw-conveyor"></div>'+
      '<div class="claw-siderail"></div><div class="claw-hoist" aria-hidden="true"><i class="claw-cable"></i><i class="claw-head"><b></b><b></b></i><i class="claw-spot"></i></div>'+
      '<div class="claw-prizes"></div></div><div class="claw-deck"><div class="claw-drive"><button data-move="-1" aria-label="Left / 向左">◀</button><button data-drop>'+g.pair('Drop claw','下爪')+'</button><button data-move="1" aria-label="Right / 向右">▶</button></div>'+
      '<button class="claw-brake" type="button" data-brake></button></div><div class="claw-receipt" role="status" aria-live="polite"></div>';
    g.stage.replaceChildren(cabinet);
    const get=selector=>cabinet.querySelector(selector),glass=get('.claw-glass'),prizes=get('.claw-prizes');
    const hoist=get('.claw-hoist'),receipt=get('.claw-receipt'),brake=get('[data-brake]'),drop=get('[data-drop]');
    const order=get('[data-order]'),count=get('.claw-count'),movers=[...cabinet.querySelectorAll('[data-move]')];
    let parcel=0,toys=[],aim=50,x=50,depth=0,elapsed=0,belt=0,phase='aim',held=null,fromX=0,paused=reduced;
    let activeClue,readyMessage;
    function say(en,zh){receipt.innerHTML=g.pair(en,zh);}
    function changePhase(next){
      phase=next;elapsed=0;cabinet.dataset.phase=phase;
      drop.disabled=phase!=='aim';for(const button of movers)button.disabled=phase!=='aim';
      brake.disabled=phase!=='aim';
    }
    function restock(){
      const wordToy=w=>({en:w.word,zh:w.zh});
      const sceneToy=entry=>({en:entry[0],zh:entry[1]});
      const choices=parcel===0?[wordToy(g.word),...foils.map(wordToy)]:
        [sceneToy(scenes[0]),sceneToy(scenes[1]),sceneToy(window.AirmailScenes[foils[0].word][0])];
      const skins=g.shuffle([0,1,2,3]);
      toys=g.shuffle(choices.map((ticket,i)=>({...ticket,match:i===0}))).map((ticket,i)=>({...ticket,skin:skins[i],x:docks[i]}));
      prizes.replaceChildren();
      toys.forEach((toy,i)=>{
        const b=document.createElement('button');b.type='button';b.className='claw-toy';b.dataset.toy=i;
        const plush=document.createElement('span');plush.className='claw-plush plush-'+toy.skin;plush.setAttribute('aria-hidden','true');
        const tag=document.createElement('span');tag.className='claw-tag';tag.lang='en';tag.textContent=toy.en;
        b.append(plush,tag);b.setAttribute('aria-label',toy.en);prizes.append(b);toy.button=b;
      });
      cabinet.dataset.order=String(parcel+1);
      activeClue=parcel===0?[g.word.definition,g.word.zh]:[word,word];
      readyMessage=parcel===0?['Catch the word that fits the clue.','夾出符合線索的英文單字。']:['Now catch the scene that shows this word.','現在換你夾出符合這個單字的情境。'];
      order.innerHTML=g.pair(...activeClue);
      count.textContent=(parcel+1)+' / 2';
      brake.hidden=g.round===1;
      updateBrake();moveToys();placeClaw();
    }
    function updateBrake(){
      brake.setAttribute('aria-pressed',String(paused));
      brake.innerHTML=paused?g.pair('▶ Move belt','▶ 啟動輸送帶'):g.pair('Ⅱ Hold belt','Ⅱ 暫停輸送帶');
    }
    function moveToys(){
      for(const [i,toy] of toys.entries()){
        if(toy===held)continue;
        const amp=g.round===1?0:g.round===2?4.5:7.2;
        toy.x=docks[i]+amp*Math.sin(belt*.95+i*1.9);
        toy.button.style.left=toy.x+'%';
      }
    }
    function placeClaw(){
      hoist.style.left=x+'%';hoist.style.setProperty('--reach',depth+'%');
      if(held){
        held.button.style.left=x+'%';
        held.button.style.setProperty('--lift',((1-depth/100)*40)+'%');
      }
    }
    function beginDrop(){
      if(phase!=='aim')return;
      // Finish travelling to the chosen point before lowering the cable.
      changePhase('travel');receipt.textContent='';
    }
    function landClaw(){
      const nearest=toys.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
      if(Math.abs(nearest.x-x)<=10){
        held=nearest;held.button.classList.add('caught');
      }
      changePhase('raise');
    }
    function releasePrize(){
      const caught=held;held=null;
      if(caught.match){
        if(parcel===1){count.textContent='✓ 2 / 2';say(word+' · '+scenes[0][0],word+'・'+scenes[0][1]);changePhase('finished');g.speak(word);g.win();return;}
        parcel++;g.speak(word);restock();
        say('You caught '+word+'! Now find its scene.','你夾到了 '+word+'！再來找它的情境。');
      }else{
        const label=caught.en;g.speak(label);restock();
        say('You caught “'+label+'”. Listen to the order and try a different prize.','這次夾到「'+label+'」。再聽一次訂單，換一個目標。');
      }
      changePhase('aim');
    }
    function steer(direction){if(phase==='aim')aim=clamp(aim+direction*5,7,93);}
    movers.forEach(button=>g.on(button,'click',()=>steer(Number(button.dataset.move))));
    g.on(drop,'click',beginDrop);
    g.on(brake,'click',()=>{paused=!paused;updateBrake();});
    g.on(get('[data-clue]'),'click',()=>g.speak(activeClue[0]));
    g.on(prizes,'click',e=>{
      const button=e.target.closest('[data-toy]');
      if(phase!=='aim'||!button)return;
      const toy=toys[Number(button.dataset.toy)];aim=toy.x;g.speak(toy.en);
      say(toy.en,toy.zh);
    });
    function point(e){
      const rect=glass.getBoundingClientRect();
      aim=clamp((e.clientX-rect.left)*100/rect.width,7,93);
    }
    let dragId=null;
    g.on(glass,'pointerdown',e=>{
      if(phase!=='aim'||e.target.closest('button')||!e.isPrimary)return;
      dragId=e.pointerId;glass.setPointerCapture(dragId);point(e);
    });
    g.on(glass,'pointermove',e=>{if(phase==='aim'&&e.pointerId===dragId)point(e);});
    g.on(glass,'lostpointercapture',()=>{dragId=null;});
    g.on(window,'keydown',e=>{
      if(!g.alive()||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();steer(e.key==='ArrowLeft'?-1:1);}
      if(e.code==='Space'&&!e.target.closest?.('button,a,input,summary')){e.preventDefault();if(!e.repeat)beginDrop();}
    });
    restock();changePhase('aim');say(...readyMessage);g.speak(activeClue[0]);
    g.frame(dt=>{
      if(!paused)belt+=dt;
      moveToys();elapsed+=dt;
      if(phase==='aim'||phase==='travel'){
        const step=dt*(reduced?180:85);x+=clamp(aim-x,-step,step);
        if(phase==='travel'&&Math.abs(aim-x)<.01)changePhase('lower');
      }else if(phase==='lower'){
        const t=Math.min(1,elapsed/(reduced?.18:.53));depth=100*ease(t);
        if(t===1)landClaw();
      }else if(phase==='raise'){
        const t=Math.min(1,elapsed/(reduced?.2:.57));depth=100*(1-ease(t));
        if(t===1){
          if(held){fromX=x;changePhase('deliver');}
          else{changePhase('aim');say('Empty claw. Aim at the middle of a tag and drop again.','沒有夾到。對準標籤中央，再下一次爪。');}
        }
      }else if(phase==='deliver'){
        const t=Math.min(1,elapsed/(reduced?.24:.65));x=fromX+(8-fromX)*ease(t);
        if(t===1)releasePrize();
      }
      placeClaw();
    });
  }

  Arcade.add({id:'word-claw',area:'action',icon:'🧸',title:['Word Claw','單字夾娃娃機'],
    help:['Hear the clue. Tap a prize to aim, then drop the claw. Catch its word and its scene to fill the order.',
      '先聽線索。點娃娃瞄準，再按下爪。夾到正確單字和對應情境就能完成訂單。'],start});
})();
