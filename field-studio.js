(() => {
  'use strict';
  const pair=(en,zh)=>Guide.html(en,zh);
  function open({host,reading,key,terrain,items,spots,finish,missed,save,previous,classic}){
    const order=previous.edition==='expedition'&&Array.isArray(previous.deck)&&previous.deck.length===spots.length&&new Set(previous.deck).size===spots.length&&previous.deck.every(i=>Number.isInteger(i)&&i>=0&&i<spots.length)?previous.deck:[...spots.keys()].map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
    let found=previous.edition==='expedition'&&Number.isInteger(previous.found)?Math.max(0,Math.min(order.length,previous.found)):0;
    let manual=0,active=true,playing=false,playId=0;
    const css=reading?'studio':'field';
    host.innerHTML='<section class="quest '+css+'"><header class="quest-head"><div><small>'+pair(reading?'Story studio':'Field station',reading?'故事攝影棚':'自然調查站')+'</small><h2 lang="en"></h2></div><button data-classic class="mini">'+(reading?pair('Storyboard','故事排序'):pair('Build habitat','場景組裝'))+'</button></header>'+
      '<div class="quest-viewport"><div class="quest-world"></div><div class="quest-glass"></div><span class="quest-counter"></span></div><div class="quest-body"><div class="quest-prompt"></div><div class="quest-tools"></div><div class="quest-actions"></div><p class="quest-note" role="status"></p><div class="quest-collection"></div></div></section>';
    const q=s=>host.querySelector(s),world=q('.quest-world'),viewport=q('.quest-viewport'),prompt=q('.quest-prompt'),actions=q('.quest-actions'),tools=q('.quest-tools'),note=q('.quest-note'),collection=q('.quest-collection');
    q('h2').textContent=key;
    const scienceState=()=>({placed:spots.map((_,i)=>i),survey:true,discovered:order.slice(0,found),won:found===order.length});
    const game=reading?Story3D.mount(world,key.toLowerCase(),terrain,order[found]??0):Science3D.mount(world,key,scienceState());
    if(!game){host.replaceChildren();return null;}
    const persist=()=>save?.({edition:'expedition',deck:order.slice(),found,word:key,scene:reading?'reading':'science'});
    function button(container,html,fn){const b=document.createElement('button');b.type='button';b.className='mini';b.innerHTML=html;b.onclick=fn;container.append(b);return b;}
    function speak(text){Radio.speak(text);}
    function answer(i){
      if(!active||found>=order.length)return;
      const id=order[found];
      if(i!==id){missed?.();Radio.effect('wrong');note.innerHTML=reading?pair('Look at the action again, then choose its line.','再看一次角色的動作，找出符合的台詞。'):pair('Try another spot. Listen to the clue again.','再聽一次線索，調查另一個位置。');return;}
      found++;persist();Radio.effect('correct');render();
      note.innerHTML=reading?pair('Scene recorded.','鏡頭已收錄。'):pair('Field note added: '+items[i][1]+'.','調查手記已收錄「'+items[i][2]+'」。');
      speak(items[i][1]);
    }
    function inspect(i){if(!reading)answer(i);}
    world.addEventListener('sciencepick',e=>inspect(e.detail.index));
    function scrub(value){manual=Math.max(0,Math.min(1,value));game.seek?.(manual);const input=q('[data-reel]');if(input)input.value=String(Math.round(manual*100));}
    let drag=null;
    if(reading){
      viewport.style.touchAction='pan-y';
      viewport.onpointerdown=e=>{if(found===order.length||playing)return;drag=[e.pointerId,e.clientX,manual];};
      viewport.onpointermove=e=>{if(!drag||drag[0]!==e.pointerId)return;const dx=e.clientX-drag[1];if(Math.abs(dx)>4){viewport.setPointerCapture(e.pointerId);scrub(drag[2]+dx/(viewport.clientWidth*.65));}};
      viewport.onpointerup=viewport.onpointercancel=()=>{drag=null;};
    }
    async function premiere(){
      if(playing)return;playing=true;const ticket=++playId;
      for(let i=0;i<spots.length;i++){
        if(!active||ticket!==playId)break;
        game.setShot(i);note.innerHTML=pair(items[i][1],items[i][2]);if(!await Radio.speakToEnd(items[i][1]))break;
      }
      playing=false;
    }
    function render(){
      const done=found===order.length,id=order[found];
      tools.replaceChildren();actions.replaceChildren();note.replaceChildren();collection.replaceChildren();
      q('.quest-counter').textContent=found+' / '+order.length;
      order.slice(0,found).forEach(i=>button(collection,'✓ '+(reading?pair('Frame '+(i+1),'第 '+(i+1)+' 幕'):pair(items[i][1],items[i][2])),()=>{if(reading&&done){playId++;Radio.stopSpeech();game.setShot(i);}speak(items[i][1]);}));
      if(!reading)game.update(scienceState());
      if(done){
        prompt.innerHTML=reading?pair('Your film is ready.','你的電影拍好了。'):pair('Field survey complete.','這份自然調查完成了。');
        if(reading)button(actions,pair('Screen my film','放映我的電影'),premiere);
        button(actions,pair('Report to base','回報單字'),finish);return;
      }
      if(reading){
        manual=0;game.setShot(id);prompt.innerHTML=pair('Watch the actors. Which line fits this scene?','看看角色在做什麼，哪一句符合這個鏡頭？');
        button(tools,pair('Replay action','重演動作'),()=>{manual=0;game.setShot(id);q('[data-reel]').value='0';});
        const label=document.createElement('label');label.innerHTML=pair('Direct the action','拖動角色演出')+' <input data-reel type="range" min="0" max="100" value="0">';tools.append(label);
        label.querySelector('input').oninput=e=>scrub(Number(e.target.value)/100);
        const choices=[...spots.keys()].sort((a,b)=>((a+order[0]+found)%3)-((b+order[0]+found)%3));
        for(const i of choices){const row=document.createElement('div');row.className='quest-line';actions.append(row);button(row,pair(items[i][1],items[i][2]),()=>answer(i));button(row,'🔊',()=>speak(items[i][1])).setAttribute('aria-label',Guide.label('Hear line','聽台詞')+' '+(choices.indexOf(i)+1));}
      }else{
        prompt.innerHTML=pair('Find '+items[id][1]+'.','在場景中找出「'+items[id][2]+'」。');
        button(tools,pair('Hear clue','聽線索'),()=>speak(items[id][1]));
        for(const [direction,en,zh] of [[-15,'Turn left','向左觀察'],[15,'Turn right','向右觀察']])button(tools,pair(en,zh),()=>game.orbit(direction));
        spots.forEach((spot,i)=>{const b=button(actions,'<b>'+String(i+1)+'</b> '+pair(...spot),()=>answer(i));b.disabled=order.slice(0,found).includes(i);});
      }
    }
    q('[data-classic]').onclick=classic;render();persist();
    return ()=>{active=false;playId++;Radio.stopSpeech();game.dispose();};
  }
  window.FieldStudio={open};
})();
