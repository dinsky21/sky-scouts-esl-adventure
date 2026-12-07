(() => {
  'use strict';

  const lines = {
    sleep: ['The giant is asleep. Hold to sneak.','巨人睡著了，按住按鈕偷偷前進。'],
    warn: ['The giant will peek!','巨人快要偷看了！放開按鈕。'],
    peek: ['Stay still. The giant is looking!','別動，巨人正在看！'],
    back: ['You have the acorn. Escape to your den!','你拿到橡果了，快逃回樹洞！'],
    caught: ['Spotted! Try again from the last bush.','被發現了！從上一個安全處再試一次。'],
    won: ['You escaped with the acorn!','你帶著橡果逃回樹洞了！']
  };
  const naps=[3.12,3.62,2.96,3.38];
  const warningTime=1.85,lookTime=2.52,speed=.154;
  const icons={
    leaf:'<path d="M20 3C9 2 4 6 4 12c0 4 3 7 6 7 7 0 10-8 10-16ZM3 21l11-12"/>',
    moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
    eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/>',
    alert:'<path d="m12 3 9 17H3zM12 9v4m0 3v.3"/>',
    acorn:'<path d="M5 11c0 6 4 9 7 11 3-2 7-5 7-11M3 10c0-4 4-6 9-6s9 2 9 6H3Zm9-6c0-1 1-3 4-3"/>',
    paw:'<ellipse cx="7" cy="8" rx="2" ry="3"/><ellipse cx="13" cy="6" rx="2" ry="3"/><ellipse cx="18.5" cy="10" rx="1.7" ry="2.5"/><path d="M4 17c0-3 3-3 5-6 1-1 3-1 4 0 2 4 5 5 4 8-1 3-4 1-6 1-3 0-7 2-7-3Z"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',
    play:'<path d="m7 4 13 8-13 8z"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    repeat:'<path d="M5 8a8 8 0 1 1-1 7M5 3v5h5"/>',
    home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>'
  };
  const svg=(key,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  const pair=(en,zh)=>window.Guide.html(en,zh);
  const label=(en,zh)=>window.Guide.label(en,zh);
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const words=[['giant','巨大的'],['peek','偷看'],['escape','逃脫']];

  function open(host,onWin) {
    const game=document.createElement('section');game.className='gg-game';
    game.innerHTML='<a class="gg-back" href="#home">'+svg('back',16)+pair('Back to base','返回基地')+'</a>'+
      '<header class="gg-title"><h1>'+pair('Hide from the Giant','別讓巨人看見')+'</h1><p>'+pair('Bring the giant acorn home.','把巨大的橡果帶回樹洞。')+'</p></header>'+
      '<div class="gg-play"><div class="gg-stage"><canvas data-giant="scene" role="img"></canvas>'+
      '<div class="gg-indicator" data-giant="indicator"><span class="gg-signal-icon"></span><span data-giant="clue" role="status" aria-live="polite"></span></div></div>'+
      '<div class="gg-path"><span class="gg-stop">'+svg('home',16)+pair('Den','樹洞')+'</span><div class="gg-rail" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span class="gg-fill"></span><i></i><i></i><i></i><b></b></div><span class="gg-stop">'+svg('acorn',16)+pair('Oak','橡樹')+'</span></div>'+
      '<div class="gg-controls"><button type="button" class="gg-action" data-giant="move">'+svg('paw',21)+pair('Hold to sneak','按住前進')+'</button>'+
      '<button type="button" class="gg-action" data-giant="retry" hidden>'+svg('repeat',19)+pair('Try again','再試一次')+'</button>'+
      '<button type="button" class="gg-action" data-giant="again" hidden>'+svg('repeat',19)+pair('Play again','再玩一次')+'</button>'+
      '<button type="button" class="gg-aux" data-giant="sound">'+svg('sound',17)+pair('Hear clue','聽提示')+'</button>'+
      '<button type="button" class="gg-aux" data-giant="pause">'+svg('pause',17)+pair('Pause','暫停')+'</button></div>'+
      '<p class="gg-keys">'+pair('Hold the button or Space to move. Let go to hide.','按住按鈕或空白鍵移動，放開就躲好。')+'</p>'+
      '<div class="gg-words" data-giant="words" hidden>'+words.map(([w,zh])=>'<button type="button" data-giant-word="'+w+'" class="gg-word">'+svg('sound',14)+'<span lang="en">'+w+'</span><span lang="zh-Hant" class="zh-guide">'+zh+'</span></button>').join('')+'</div></div>';
    host.replaceChildren(game);
    const get=id=>game.querySelector('[data-giant="'+id+'"]');
    const canvas=get('scene'),clue=get('clue'),rail=game.querySelector('.gg-rail');
    const moveButton=get('move'),retryButton=get('retry'),pauseButton=get('pause'),againButton=get('again'),audioButton=get('sound');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pressed=new Set(),events=new AbortController(),options={signal:events.signal};
    let frame=0,last=0,time=0,phaseClock=0,round=0,position=0,checkpoint=0,exposed=0;
    let state='ready',phase='sleep',carrying=false,turnClock=0,spoken='sleep',finished=false,disposed=false,lastProgress='',lastPaint=-1;

    function draw() {
      if(disposed)return;
      const rect=canvas.getBoundingClientRect();
      const ratio=Math.min(window.devicePixelRatio||1,2);
      const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));
      if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
      window.GiantWorld?.draw(canvas,{position,phase,carrying,running:pressed.size>0&&state==='playing'&&phase!=='peek'&&turnClock<=0,
        time,won:state==='won',caught:state==='caught',reduced:reduced.matches});
    }
    function publishProgress() {
      const value=Math.round(position*100), now=String(value)+'/'+carrying;
      game.dataset.position=position.toFixed(3);
      if(now===lastProgress)return; lastProgress=now;
      rail.style.setProperty('--at',value+'%');
      rail.setAttribute('aria-valuenow',String(value));
      rail.setAttribute('aria-valuetext',label(carrying?(100-value)+'% of the way home':value+'% of the way to the oak',carrying?'回家途中 '+(100-value)+'%':'前往橡樹 '+value+'%'));
    }
    function safeSpot(next) {
      if(checkpoint===next&&game.dataset.checkpoint!==undefined)return;
      checkpoint=next;game.dataset.checkpoint=String(checkpoint);
    }
    function say(key,voice=true) {
      spoken=key;clue.innerHTML=pair(...lines[key]);
      if(voice&&state!=='paused'&&!document.hidden)window.Radio?.speak(lines[key][0]);
    }
    function clearHold(){
      pressed.clear();moveButton.setAttribute('aria-pressed','false');game.dataset.running='false';exposed=0;
    }
    function sync(){
      game.dataset.state=state;game.dataset.phase=phase;game.dataset.leg=carrying?'back':'out';
      const playing=state==='playing';
      moveButton.hidden=state==='won'||state==='caught'||state==='paused';
      retryButton.hidden=state!=='caught';againButton.hidden=state!=='won';
      get('words').hidden=state!=='won';
      pauseButton.hidden=['ready','won','caught'].includes(state);
      pauseButton.innerHTML=svg(state==='paused'?'play':'pause',17)+(state==='paused'?pair('Resume','繼續'):pair('Pause','暫停'));
      pauseButton.classList.toggle('gg-action',state==='paused');
      const icon=state==='won'?'acorn':state==='caught'?'eye':state==='paused'?'pause':phase==='sleep'?'moon':phase==='warn'?'alert':'eye';
      game.querySelector('.gg-signal-icon').innerHTML=svg(icon,20);
      if(state==='paused')clue.innerHTML=pair('Paused','已暫停');
      const running=playing&&turnClock<=0&&phase!=='peek'&&pressed.size>0;
      moveButton.setAttribute('aria-pressed',String(pressed.size>0));game.dataset.running=String(running);
      publishProgress();draw();
    }
    function finish(){
      if(finished)return;
      finished=true;state='won';position=0;safeSpot(0);clearHold();say('won');sync();
      window.Radio?.effect('finish');
      onWin?.();
    }
    function caught(){
      state='caught';clearHold();position=checkpoint;
      window.Radio?.effect('wrong');say('caught');sync();
    }
    function phaseTo(value){
      phase=value;phaseClock=0;exposed=0;
      if(value==='sleep')round++;
      say(value);sync();
    }
    function tick(stamp){
      frame=0;
      if(disposed||state!=='playing'||document.hidden)return;
      // A delayed frame slows the game instead of skipping the giant's warning.
      const dt=last?Math.min(.085,Math.max(0,(stamp-last)/1000)):0;last=stamp;
      time+=dt;
      if(turnClock>0) {
        turnClock=Math.max(0,turnClock-dt);
        if(turnClock===0)sync();else if(stamp-lastPaint>=32){draw();lastPaint=stamp;}
        frame=requestAnimationFrame(tick);return;
      }
      phaseClock+=dt;
      if(phase==='sleep'&&phaseClock>=naps[round%naps.length])phaseTo('warn');
      else if(phase==='warn'&&phaseClock>=warningTime)phaseTo('peek');
      else if(phase==='peek'&&phaseClock>=lookTime)phaseTo('sleep');
      if(pressed.size){
        if(phase==='peek'){
          exposed+=dt;
          if(exposed>=.16){caught();return;}
        }else{
          position=clamp(position+dt*speed*(carrying?-1:1),0,1);
          safeSpot(carrying?Math.ceil((position-.000001)*4)/4:Math.floor((position+.000001)*4)/4);
          if(carrying&&position<=0){finish();return;}
          if(!carrying&&position>=1){
            carrying=true;turnClock=.55;phase='sleep';phaseClock=0;round++;safeSpot(1);
            window.Radio?.effect('correct');say('back');sync();
          }
        }
      }
      publishProgress();
      if(stamp-lastPaint>=32){draw();lastPaint=stamp;}
      frame=requestAnimationFrame(tick);
    }
    function schedule(){
      if(!frame&&!disposed&&state==='playing'&&!document.hidden){last=0;frame=requestAnimationFrame(tick);}
    }
    function cancelFrame(){cancelAnimationFrame(frame);frame=0;last=0;}
    function start(token) {
      if(disposed||document.hidden||!['ready','playing'].includes(state))return;
      if(state==='ready'){
        state='playing';phase='sleep';phaseClock=0;say('sleep');
      }
      pressed.add(token);sync();schedule();
    }
    function release(token) {
      if(!pressed.delete(token))return;
      if(!pressed.size)exposed=0;
      game.dataset.running=String(pressed.size>0&&turnClock<=0&&phase!=='peek');moveButton.setAttribute('aria-pressed',String(pressed.size>0));
      draw();
    }
    function retry() {
      if(state!=='caught')return;
      clearHold();state='playing';phase='sleep';phaseClock=0;round++;position=checkpoint;
      say(carrying?'back':'sleep');sync();moveButton.focus({preventScroll:true});schedule();
    }
    function reset() {
      if(state!=='won')return;
      cancelFrame();clearHold();time=0;phaseClock=0;round=0;position=0;state='ready';phase='sleep';
      carrying=false;turnClock=0;finished=false;lastPaint=-1;safeSpot(0);say('sleep',false);
      sync();moveButton.focus({preventScroll:true});
    }
    function pause(){
      if(state!=='playing')return;
      cancelFrame();clearHold();state='paused';window.Radio?.stopSpeech();sync();
    }
    function resume(){
      if(state!=='paused')return;
      clearHold();state='playing';
      if(phase==='warn')phaseClock=0;
      say(phase==='sleep'&&carrying?'back':phase);sync();
      moveButton.focus({preventScroll:true});schedule();
    }

    moveButton.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      e.preventDefault();moveButton.focus({preventScroll:true});
      try{moveButton.setPointerCapture(e.pointerId);}catch{}
      start('p'+e.pointerId);
    },options);
    const releasePointer=e=>release('p'+e.pointerId);
    moveButton.addEventListener('lostpointercapture',releasePointer,options);
    window.addEventListener('pointerup',releasePointer,options);
    window.addEventListener('pointercancel',releasePointer,options);
    moveButton.addEventListener('contextmenu',e=>e.preventDefault(),options);
    // Assistive technologies can activate a button without generating key or pointer events.
    moveButton.addEventListener('click',e=>{
      if(e.detail===0){if(pressed.has('toggle'))release('toggle');else start('toggle');}
    },options);
    const movementKeys=new Set(['Space','ArrowLeft','ArrowRight','Enter']);
    window.addEventListener('keydown',e=>{
      if(!movementKeys.has(e.code)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      const focused=document.activeElement;
      if(e.code==='Enter'&&focused!==moveButton)return;
      if(focused?.matches('input,textarea,select,[contenteditable=true]'))return;
      if(focused?.closest('a,button,[role=button]')&&focused!==moveButton)return;
      if(focused!==document.body&&focused!==host&&!game.contains(focused)&&!focused?.contains(game))return;
      if(state!=='playing'&&state!=='ready')return;
      e.preventDefault();if(!e.repeat)start('k'+e.code);
    },options);
    window.addEventListener('keyup',e=>{if(pressed.has('k'+e.code)){e.preventDefault();release('k'+e.code);}},options);
    window.addEventListener('blur',pause,options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
    pauseButton.addEventListener('click',()=>{if(state==='paused')resume();else pause();},options);
    retryButton.addEventListener('click',retry,options);againButton.addEventListener('click',reset,options);
    audioButton.addEventListener('click',()=>window.Radio?.speak(lines[spoken][0]),options);
    game.querySelectorAll('[data-giant-word]').forEach(b=>b.addEventListener('click',()=>window.Radio?.speak(b.dataset.giantWord),options));
    function labels(){
      canvas.setAttribute('aria-label',label('A squirrel sneaks between its den and an oak while a giant watches.','松鼠要趁巨人沒看時，在樹洞與橡樹之間移動。'));
      rail.setAttribute('aria-label',label('Position on the trail','小路上的位置'));lastProgress='';publishProgress();
    }
    window.addEventListener('guidechange',labels,options);
    const observer=new ResizeObserver(draw);observer.observe(canvas);
    const reduceChange=()=>draw();reduced.addEventListener('change',reduceChange,options);
    safeSpot(0);say('sleep',false);labels();sync();
    return ()=>{
      if(disposed)return;disposed=true;cancelFrame();clearHold();events.abort();observer.disconnect();
      window.Radio?.stopSpeech();window.GiantWorld?.release?.(canvas);game.remove();
    };
  }
  window.GiantGame={open,voiceLines:Object.values(lines).map(v=>v[0])};
})();
