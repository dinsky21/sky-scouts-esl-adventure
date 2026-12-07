(() => {
  'use strict';
  const games=new Map();
  const areas={
    classic:['Hangar favorites','經典飛行'],action:['Action','動作'],puzzle:['Puzzles','解謎'],
    sound:['Sound lab','聲音'],field:['Field trips','課文探險'],table:['Game table','桌遊'],language:['Language arts','英文寫作']
  };
  const pair=(en,zh)=>Guide.html(en,zh);
  const shuffle=list=>{
    const a=Array.from(list);
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  function add(game){
    if(!/^[a-z0-9-]+$/.test(game.id)||games.has(game.id)||!areas[game.area]||typeof game.start!=='function')throw Error('Invalid arcade entry: '+game.id);
    if(game.wordPool){
      const pool=new Set(game.wordPool),approved=new Set(window.WORDS.map(w=>w.word));
      if(pool.size<3||[...pool].some(word=>!approved.has(word)))throw Error('Invalid exam word pool: '+game.id);
    }
    games.set(game.id,game);
  }
  let selectedArea='all';
  function catalog(parent,flightHref){
    const featured=[
      {id:'flight',icon:'🛩️',area:'classic',title:['Spelling Flight','飛行拼字'],help:['Steer through the letter gates.','穿過正確的字母飛行門。'],href:flightHref},
      {id:'stars',icon:'🌠',area:'classic',title:['Star Speller','星光拼字'],help:['Draw the word across the stars.','劃過星星，連成聽到的單字。'],href:'#mission/spelling'}
    ];
    const list=featured.concat([...games.values()]);
    const categories=Object.keys(areas).filter(k=>list.some(game=>game.area===k));
    parent.className='arc-catalog';
    parent.innerHTML='<div class="arc-heading"><h2>'+pair('Game hangar','遊戲大廳')+'</h2><span>'+pair(list.length+' games',list.length+' 款遊戲')+'</span></div><div class="arc-filters" role="group">'+[['all',['All','全部']],...categories.map(k=>[k,areas[k]])].map(([key,title])=>'<button type="button" data-area="'+key+'" aria-pressed="'+(key===selectedArea)+'">'+pair(...title)+'</button>').join('')+'</div><div class="arc-grid"></div>';
    const grid=parent.querySelector('.arc-grid');
    function render(area){
      grid.innerHTML=list.filter(item=>area==='all'||item.area===area).map(item=>{
        const record=Sky.arcadeRead(item.id);
        const saved=(item.wordPractice||item.wordPool)&&!record?.practice?null:record;
        return '<a data-cover="'+item.id+'" class="arc-card cat-'+item.area+'" href="'+(item.href||'#game/'+item.id)+'"><span class="arc-cover" aria-hidden="true"><i>'+item.icon+'</i></span><span class="arc-card-title">'+pair(...item.title)+'</span>'+ (saved?.index>0&&saved.index<3?'<span class="arc-check">'+saved.index+' / 3</span>':saved?.clears?'<span class="arc-check" aria-label="'+Guide.label('Cleared','已完成')+'">✓</span>':'')+'</a>';
      }).join('');
    }
    parent.querySelector('.arc-filters').onclick=e=>{
      const btn=e.target.closest('[data-area]');if(!btn)return;
      for(const it of parent.querySelectorAll('[data-area]'))it.setAttribute('aria-pressed',String(it===btn));
      selectedArea=btn.dataset.area;render(selectedArea);
    };
    render(selectedArea);
  }
  const wordAreas=new Set(['action','puzzle','sound','table']);
  const tracksWords=game=>wordAreas.has(game.area)||Boolean(game.wordPractice||game.wordPool);
  function practiceCounts(state){
    const counts={};
    if(!state)return counts;
    const exam=new Set(window.WORDS.map(w=>w.word));
    if(state.practice&&typeof state.practice==='object'){
      for(const [word,n] of Object.entries(state.practice))if(exam.has(word)&&Number.isSafeInteger(n)&&n>0)counts[word]=n;
    }else if(Array.isArray(state.deck)){
      for(const word of state.deck.slice(0,state.index||0))if(exam.has(word))counts[word]=(counts[word]||0)+1;
    }
    return counts;
  }
  function hangarCounts(){
    const counts={};
    for(const game of games.values())if(tracksWords(game)){
      const saved=Sky.arcadeRead(game.id);
      if(!wordAreas.has(game.area)&&!saved?.practice)continue;
      for(const [word,n] of Object.entries(practiceCounts(saved)))counts[word]=(counts[word]||0)+n;
    }
    return counts;
  }
  function play(root,id){
    const game=games.get(id);
    let state=Sky.arcadeRead(id)||{},live=true,stopRound=()=>{};
    const usesWords=tracksWords(game);
    const eligible=game.wordPool||window.WORDS.map(w=>w.word);
    const oldSubjectSave=usesWords&&!wordAreas.has(game.area)&&!state.practice;
    if(oldSubjectSave)state={};
    const fresh=()=>{
      const pool=shuffle(eligible);
      const next={index:0,clears:state.clears||0};
      if(usesWords){
        const counts=hangarCounts();
        pool.sort((a,b)=>(counts[a]||0)-(counts[b]||0));
        next.practice=practiceCounts(state);
      }
      return {...next,deck:pool.slice(0,3)};
    };
    if(!Array.isArray(state.deck)||state.deck.length!==3||!state.deck.every(v=>eligible.includes(v))||!Number.isInteger(state.index)||state.index<0||state.index>3)state=fresh();
    const save=()=>Sky.arcadeSave(id,{...state});
    function show(){
      stopRound();stopRound=()=>{};Radio.stopSpeech();
      const over=state.index===3;
      const top='<div class="arc-top"><a class="mini" href="#hangar">'+pair('Game hangar','遊戲大廳')+'</a><span>'+pair(...areas[game.area])+'</span></div>';
      root.innerHTML='<section class="arc-room cat-'+game.area+'">'+top+'<div class="arc-gamehead"><span aria-hidden="true" class="arc-bug">'+game.icon+'</span><h1>'+pair(...game.title)+'</h1><span class="arc-round">'+(over?'✓':(state.index+1)+' / 3')+'</span></div>'+(over?
        '<div class="arc-victory"><span aria-hidden="true">🏆</span><h2>'+pair('Three rounds cleared!','三回合通關！')+'</h2>'+(usesWords?'<div class="arc-word-log">'+state.deck.map(w=>'<button class="mini" data-word-audio="'+w+'">🔊 '+w+'</button>').join(' ')+'</div><p>'+pair('Exam words practised in the hangar: '+Object.keys(hangarCounts()).length+' / 32','已在遊戲大廳練過的考試單字：'+Object.keys(hangarCounts()).length+' / 32')+'</p>':'')+'<button class="primary-action" data-replay>'+pair('Play again','再玩一次')+'</button> <a class="mini" href="#hangar">'+pair('Choose a game','選下一款遊戲')+'</a></div>':
        '<p class="arc-rule">'+pair(...game.help)+'</p><div class="arc-stage"></div><div class="arc-foot"><span class="arc-feedback" aria-live="polite"></span><button class="mini" data-retry>'+pair('Restart round','本回合重來')+'</button><button class="primary-action" data-next hidden></button></div>')+'</section>';
      if(over){
        for(const button of root.querySelectorAll('[data-word-audio]'))button.onclick=()=>Radio.speak(button.dataset.wordAudio);
        root.querySelector('[data-replay]').onclick=()=>{state=fresh();save();show();};
        return;
      }
      const stage=root.querySelector('.arc-stage'), note=root.querySelector('.arc-feedback'),next=root.querySelector('[data-next]'),retry=root.querySelector('[data-retry]');
      const controller=new AbortController(), frames=new Set();
      let active=true,completed=false,cleanup;
      stopRound=()=>{if(!active)return;active=false;controller.abort();for(const frame of frames)cancelAnimationFrame(frame);frames.clear();cleanup?.();};
      const word=window.WORDS.find(w=>w.word===state.deck[state.index]);
      const g={stage,word,words:window.WORDS,round:state.index+1,pair,shuffle,pick:a=>a[Math.floor(Math.random()*a.length)],
        note:(en,zh)=>{if(active&&!completed)note.innerHTML=pair(en,zh);},
        speak:t=>active?Radio.speak(t):Promise.resolve(false),alive:()=>active&&live&&!completed,
        on:(target,type,fn,options={})=>{target.addEventListener(type,fn,typeof options==='boolean'?{capture:options,signal:controller.signal}:{...options,signal:controller.signal});},
        frame:fn=>{let last=0,elapsed=0,handle;function loop(stamp){frames.delete(handle);if(!active||completed)return;const dt=document.hidden?0:Math.min(.08,last?(stamp-last)/1000:0);last=stamp;elapsed+=dt;if(!document.hidden)fn(dt,elapsed);if(active&&!completed){handle=requestAnimationFrame(loop);frames.add(handle);}}handle=requestAnimationFrame(loop);frames.add(handle);},
        win:()=>{
          if(!active||completed||!live)return;completed=true;stage.inert=true;retry.hidden=true;Radio.effect('correct');
          if(usesWords){
            const previous=practiceCounts(state);
            state.practice={...previous,[word.word]:(previous[word.word]||0)+1};
          }
          state={...state,index:state.index+1};if(state.index===3)state.clears++;
          save();note.innerHTML='✓ '+pair('Round cleared!','本回合成功！');
          next.innerHTML=state.index===3?pair('Finish','完成'):pair('Next round','下一回合');next.hidden=false;next.focus({preventScroll:true});
        }
      };
      next.onclick=()=>{if(completed)show();};retry.onclick=show;
      cleanup=game.start(g);
      save();
    }
    show();
    return ()=>{live=false;stopRound();Radio.stopSpeech();};
  }
  window.Arcade={add,catalog,play,has:id=>games.has(id),get:id=>games.get(id),list:()=>Array.from(games.values())};
})();
