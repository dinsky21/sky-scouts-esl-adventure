(() => {
  'use strict';
  // Each move names the prop, possible destinations, and the consequence in the story.
  const move=(prop,good,other,en,zh,kind='drag')=>({prop,good,other,en,zh,kind});
  const tasks={
    decide:[move('🐿️','🏡','🌊','Pip wants to go home. Guide him to the cottage.','皮皮要回家。把松鼠帶到小屋。')],
    different:[move('🔎','🔵','🟡','The first egg is yellow. Find the different-colored egg.','第一顆蛋是黃色的。用放大鏡找出顏色不同的一顆。')],
    friendship:[move('🦔','🐇','❄️','The hedgehog is cold. Bring it to its friend.','刺蝟好冷，帶牠去找願意分享地洞的兔子。')],
    glance:[move('👀','🕰️','🧺','Glance at the clock before takeoff.','起飛前，迅速瞄一眼時鐘。','catch')],
    proper:[move('🪛','🔩','🍎','Use the proper tool to tighten the loose screw.','拿螺絲起子，把木門上的螺絲鎖緊。')],
    relationship:[move('🐻','🐻‍❄️','🦆','The bear cub is calling. Reunite the cub with a bear parent.','小熊在呼喚家人，把牠帶到熊媽媽身邊。')],
    stare:[move('👀','🦉','⛺','Keep watching the owl until the meter fills.','持續按住貓頭鷹，直到觀察圈填滿。','hold')],
    trade:[move('🍎','👧','🧺','Give your apple to the girl who has a pear.','把你的蘋果交給有梨子的女孩。'),move('🍐','🧺','👧','Bring her pear back to your basket.','把她的梨子帶回你的籃子，完成交換。')],
    believe:[move('🥾','⛰️','🏠','Trust the guide. Follow her map to the mountain cave.','相信嚮導，跟著地圖走向山洞。')],
    delicious:[move('🥄','🍲','🫙','Dip your spoon in the soup.','把湯匙伸進湯裡。'),move('🥄','😋','🫙','Taste the soup you scooped up.','把湯匙送到嘴邊，嚐嚐美味的湯。')],
    feast:[move('🍞','🍽️','🗑️','Set the bread on the feast table.','把麵包放上大家一起用餐的長桌。'),move('🍇','🍽️','🎒','Add the grapes for everyone to share.','把葡萄也擺上桌，讓大家分享。')],
    fond:[move('👧','🐢','🏠','Nina is fond of her turtle. Take her to visit it.','妮娜很喜歡池塘的烏龜。帶她去探望牠。')],
    lesson:[move('🪢','👟','🎩','Fox tripped. Tie the loose shoelace before he walks again.','小狐剛絆倒了，把鞋帶繫好再出發。')],
    remarkable:[move('🐦','⬅️','➡️','Make the hummingbird fly backward to show its special skill.','讓面向右邊的蜂鳥向左倒飛，展示牠的本領。')],
    snatch:[move('🪽','🥪','🪨','Snatch the sandwich as the picnic raft drifts past.','趁野餐筏漂過時，點中三明治把它叼走。','catch')],
    story:[move('🐈','💡','🌲','Guide the lost cat toward the light.','迷路的小貓看到燈光，帶牠靠近。'),move('🐈','🏠','🌲','Finish the story by getting the cat home.','把小貓帶回家，完成故事的結尾。')],
    bury:[move('🌰','🕳️','🌿','Drop the acorn in the hole.','把橡實放進洞裡。'),move('🟫','🕳️','🌳','Cover the hole with soil to bury the acorn.','把泥土蓋回洞口，把橡實埋起來。')],
    escape:[move('🐸','🪷','🐍','Help the frog escape to the lily pad.','蛇來了！把青蛙帶到浮葉下躲好。')],
    habitat:[move('🐸','🪷','🏜️','Find a habitat with water and shelter for the frog.','替青蛙找有水又能躲藏的家。')],
    journey:[move('🎒','🥾','🛏️','Get the backpack to the hiker.','把背包交給要出發的登山客。'),move('🥾','🏘️','🛏️','Cross the hills to reach the village.','越過山丘，把登山客帶到村莊。')],
    nature:[move('🔎','🐦','🚗','Look for a living thing on the nature trail.','用放大鏡在步道上找出一種生物。')],
    peek:[move('🦊','🪺','🏡','Peek at the nest when it comes into view.','鳥巢出現在視野裡時，點一下偷看。','catch')],
    restless:[move('🐕','🛏️','⚽','The restless puppy keeps getting up. Hold its bed to settle it.','小狗一直爬起來。按住狗床陪牠安定下來。','hold')],
    spy:[move('🔭','🦅','☁️','Spot the eagle with your telescope.','老鷹飛過時，點中牠完成觀察。','catch')],
    adult:[move('🐣','🪶','🪨','Help the chick grow its flight feathers.','讓雛鳥長出飛羽。'),move('🪶','🦅','🥚','Find the grown-up eagle.','找出已經成年的鷹。')],
    alive:[move('🫘','🟫','🪨','Plant the bean in soil.','把豆子種進土裡。'),move('💧','🌱','🪨','Water the shoot and watch it grow.','澆水給幼苗，看它長大。')],
    cover:[move('☂️','🗺️','🌲','Cover the map before the rain soaks it.','下雨了！把傘移到地圖上方。')],
    fur:[move('🔎','🐇','🪨','Look closely at the rabbit’s thick fur.','持續按住兔子，觀察牠保暖的濃毛。','hold')],
    giant:[move('📏','🌲','🌱','Measure the giant tree, from the ground up.','持續按住巨樹，把觀測尺升到樹頂。','hold')],
    groom:[move('🐾','🐈','🍂','Groom the dusty cat. Hold until its coat is clean.','持續按住貓咪幫牠理毛，直到清乾淨。','hold')],
    mammal:[move('🥛','🐋','🐟','Feed milk to the baby mammal.','把乳汁送給需要喝奶的小哺乳動物。')],
    offspring:[move('🥚','🪺','🌊','Place the egg in the nest.','把鴨蛋放進巢裡。'),move('🐤','🦆','🐟','Reunite the duckling with its mother.','把小鴨送回媽媽身邊。')]
  };
  function open({host,key,terrain,items,previous,save,finish}){
    const P=Guide.html,steps=tasks[key];
    const saved=previous.edition==='story-play'?previous.step:0;
    let step=Number.isInteger(saved)?Math.max(0,Math.min(steps.length,saved)):0,drag=null,timer=0,raf=0,selected=false,live=true;
    host.innerHTML='<section class="quest studio story-play"><header class="quest-head"><h2></h2><button class="mini" data-hear>🔊 '+P('Hear word','聽單字')+'</button></header><div class="story-order" role="status"></div><div class="story-arena"><div class="quest-world"></div><div class="story-pieces"></div></div><p class="story-response" aria-live="polite"></p><div class="story-foot"></div></section>';
    const q=s=>host.querySelector(s),arena=q('.story-arena'),world=q('.quest-world'),pieces=q('.story-pieces'),order=q('.story-order'),note=q('.story-response'),foot=q('.story-foot');
    q('h2').textContent=key;q('[data-hear]').onclick=()=>Radio.speak(key);
    const game=window.Story3D?.mount(world,key,terrain,step===steps.length?2:0);
    function stopHold(){cancelAnimationFrame(raf);raf=0;pieces.style.setProperty('--hold','0%');}
    function clear(){stopHold();drag=null;selected=false;pieces.replaceChildren();foot.replaceChildren();}
    function piece(symbol,role,desc){const b=document.createElement('button');b.type='button';b.className='story-piece '+role;b.textContent=symbol;b.setAttribute('aria-label',desc);pieces.append(b);return b;}
    function achieved(){
      if(!live||step>=steps.length||timer)return;stopHold();step++;save?.({scene:'reading',word:key,edition:'story-play',step});
      pieces.classList.add('landed');pieces.inert=true;Radio.effect('correct');game?.setShot(step===steps.length?2:1);
      note.innerHTML=P(...items[step===steps.length?2:1].slice(1));Radio.speak(items[step===steps.length?2:1][1]);
      timer=setTimeout(()=>{timer=0;if(live)render();},650);
    }
    function render(){
      clear();pieces.inert=false;pieces.classList.remove('landed');
      if(step===steps.length){order.innerHTML='✓ '+P('Story complete','故事完成');note.innerHTML=P(...items[2].slice(1));const b=document.createElement('button');b.className='primary-action';b.innerHTML=P('Next adventure','下一個冒險');b.onclick=()=>{if(live){live=false;finish();}};foot.append(b);return;}
      const t=steps[step];order.innerHTML=P(t.en,t.zh);note.innerHTML=t.kind==='drag'?P('Drag the glowing piece, or tap it and then its destination.','拖動發光的物件，或先點它、再點目的地。'):t.kind==='hold'?P('Press and hold. With a keyboard, hold Space.','按住目標；鍵盤可按住空白鍵。'):P('Tap the moving target.','點中移動的目標。');
      const source=t.kind==='drag'?piece(t.prop,'source',t.prop):null;
      const reversed=key!=='decide'&&(key.charCodeAt(0)+step)%2===0;
      const good=piece(t.good,'target '+(reversed?'right':'left'),t.good),other=piece(t.other,'target '+(reversed?'left':'right'),t.other);
      function wrong(){Radio.effect('wrong');note.innerHTML=P(t.en,t.zh);other.animate?.([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:200});}
      other.onclick=wrong;
      if(t.kind==='drag'){
        source.onclick=()=>{selected=true;source.classList.add('selected');};
        source.onpointerdown=e=>{if(!e.isPrimary)return;selected=true;source.classList.add('selected');source.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};};
        source.onpointermove=e=>{if(drag?.id===e.pointerId)source.style.translate=(e.clientX-drag.x)+'px '+(e.clientY-drag.y)+'px';};
        source.onpointerup=e=>{if(drag?.id!==e.pointerId)return;drag=null;source.style.translate='';const hit=document.elementFromPoint(e.clientX,e.clientY);if(good.contains(hit))achieved();else if(other.contains(hit))wrong();};
        source.onpointercancel=()=>{drag=null;source.style.translate='';};
        good.onclick=()=>{if(selected)achieved();else {source.focus();note.innerHTML=P('Pick up '+t.prop+' first.','先拿起 '+t.prop+'。');}};
      }else if(t.kind==='hold'){
        function hold(){if(raf||timer)return;const start=performance.now();function tick(now){const pct=Math.min(1,(now-start)/900);pieces.style.setProperty('--hold',pct*100+'%');if(pct===1)achieved();else raf=requestAnimationFrame(tick);}raf=requestAnimationFrame(tick);}
        good.classList.add('hold');good.onpointerdown=e=>{good.setPointerCapture(e.pointerId);hold();};good.onpointerup=good.onpointercancel=good.onlostpointercapture=stopHold;good.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();hold();}};good.onkeyup=good.onblur=stopHold;
      }else{good.classList.add('moving');other.classList.add('moving');good.onclick=achieved;}
    }
    render();return ()=>{live=false;cancelAnimationFrame(raf);clearTimeout(timer);game?.dispose();Radio.stopSpeech();};
  }
  window.StoryPlay={open};
})();
