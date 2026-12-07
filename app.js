(() => {
  'use strict';
  const {html:pair,label}=window.Guide;
  const routes = {
    social: {title:'社會課文聽讀', name:'Social Studies Reader', guide:'Listen to sentences about people and places.', english:'Social Studies', day:'週三', desc:'聽人物與地點的例句，理解意思。', accent:'#237d72', mist:'#e1f1e7'},
    reading: {title:'別讓巨人看見', name:'Hide from the Giant', guide:'Sneak past the giant and bring the giant acorn home.', english:'Reading', day:'週三', desc:'趁巨人閉眼時，把巨大的橡果帶回樹洞。', accent:'#8264a1', mist:'#efe7f5'},
    science: {title:'自然課文探索', name:'Science Explorer', guide:'Listen to examples and explore the food web.', english:'Science', day:'週四', desc:'聽自然例句、觀察食物網。', accent:'#4a8048', mist:'#e8f0da'},
    spelling: {title:'星光拼字航線', name:'Star Speller', guide:'Trace a constellation to spell the word you hear.', english:'Spelling', day:'週四', desc:'聽單字，用手指劃出字母星座。', accent:'#5469a7', mist:'#e7eaf5'}
  };
  const icons = {
    home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v15l-6 3-6-3-6 3zM9 3v15M15 5v16"/>',
    book:'<path d="M12 6c-3-2-6-3-10-2v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2zm0 0v14"/>',
    log:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M8 3v18m4-12h4m-4 4h4"/>',
    music:'<path d="M9 18V6l11-3v12M9 9l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="16" rx="3" ry="2.4"/>',
    plane:'<path d="m2 15 8-4 1-8 3-1 1 8 6-2 1 2-7 4-1 6-2 1-2-5-6 2z"/>',
    tower:'<path d="m8 21 4-13 4 13m-7-4h6m-10 4h14m-4-17a5 5 0 0 1 0 8M9 4a5 5 0 0 0 0 8m9-11a9 9 0 0 1 0 14M6 1a9 9 0 0 0 0 14"/>',
    volume:'<path d="M3 9h4l5-5v16l-5-5H3zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
    mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',chevron:'<path d="m9 5 7 7-7 7"/>',
    star:'<path d="m12 2 3.1 6.3L22 9.4l-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.3l-5-4.9 6.9-1.1z"/>',
    flag:'<path d="M5 22V3m0 1c6-5 9 5 15 0v10c-6 5-9-5-15 0"/>',
    trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4M12 14v5m-5 2h10"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 7-2.4 6.6L7 17l3-7z"/>',
    radio:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="m5 7 13-5M6 11h9"/><circle cx="16" cy="15" r="3"/><path d="M6 15h3m-3 3h3"/>',
    play:'<path d="m6 3 14 9-14 9z" fill="currentColor" stroke="none"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.1 2c-1.5 1-1.6 1.2-1.6 2.8m0 2.5v.2"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    close:'<path d="m5 5 14 14m0-14L5 19"/>',
    check:'<path d="m3 12 6 6L21 5"/>',repeat:'<path d="M19 8a8 8 0 1 0 1 7M19 3v5h-5"/>',
    headphones:'<path d="M3 16v-5a9 9 0 0 1 18 0v5"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };
  function icon(name,size=20){
    return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.compass)+'</svg>';
  }
  const root = document.getElementById('main');
  document.querySelector('.skip').addEventListener('click',event=>{
    event.preventDefault();root.focus({preventScroll:true});root.scrollIntoView();
  });
  const words = window.WORDS;
  const escape = str => String(str ?? '').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const px = window.IslandArt || {};
  const getArt = id => (window.RouteCovers || {})[id] || px[id] || '';
  let forestCover='';
  function missionCover(id){
    if(id!=='reading')return getArt(id);
    if(!forestCover){
      const canvas=document.createElement('canvas');
      canvas.width=640;canvas.height=320;
      if(!canvas.getContext('2d'))return getArt(id);
      GiantWorld.draw(canvas,{position:.33,phase:'warn',carrying:false,running:true,time:1,won:false,caught:false,reduced:true});
      forestCover=canvas.toDataURL('image/png');
    }
    return forestCover;
  }
  const examNames=new Set(words.map(w=>w.word));
  const contextOnly=id=>id==='social'||id==='science';
  const examRoutes=['reading','spelling'];
  const key = 'sky-scouts.esl2.v1';
  function emptyState(){return {missions:{},earned:{},events:[],last:''};}
  function read(){
    try{
      const state = JSON.parse(localStorage.getItem(key));
      if(state && typeof state==='object' && state.missions && state.earned && Array.isArray(state.events)){
        for(const group of [state.earned,state.flights||{}]){
          for(const id of Object.keys(group))group[id]=(Array.isArray(group[id])?group[id]:[]).filter(w=>examNames.has(w));
        }
        state.events=state.events.filter(e=>examNames.has(e.word));
        const m=state.missions.spelling;
        if(m){
          const queue=Array.isArray(m.reviewQueue)?m.reviewQueue:[];
          const current=queue[m.reviewCursor];
          m.reviewQueue=queue.filter(w=>examNames.has(w));
          m.mistakes=(m.mistakes||[]).filter(w=>examNames.has(w));
          if(m.mode==='review'&&!m.reviewQueue.includes(current)){m.mode='learn';m.stage='act';m.action=null;}
          else if(m.mode==='review')m.reviewCursor=m.reviewQueue.indexOf(current);
          if(m.cursor>=words.length){m.cursor=words.length;if(m.mode!=='review'){m.stage='complete';m.action=null;}}
        }
        return state;
      }
    }catch{}
    return emptyState();
  }
  let state=read(),toastTimer=0,storageNotice=false;
  function notify(message){
    const box=document.getElementById('announcements');
    box.textContent=message;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{box.textContent='';},4200);
  }
  function write(){
    try{localStorage.setItem(key,JSON.stringify(state));}
    catch{if(!storageNotice){storageNotice=true;notify(label('Keep this tab open. Your browser cannot save progress here.','這個瀏覽器只能暫存本次進度，請保持分頁開啟。'));}}
  }
  function loadMission(id){return state.missions[id] ? JSON.parse(JSON.stringify(state.missions[id])) : null;}
  function saveMission(id,value){if(!routes[id])return;state.missions[id]=JSON.parse(JSON.stringify(value));state.last=id;
    if(value.stage==='complete'){state.finished ||= [];if(!state.finished.includes(id))state.finished.push(id);}
    write();}
  function award(id,word){
    if(!routes[id] || !words.some(w=>w.word===word))return;
    const gained=state.earned[id]||(state.earned[id]=[]);
    if(gained.includes(word))return;
    gained.push(word);state.events.unshift({id,word,at:Date.now()});write();
  }
  function count(id){return words.filter(w=>id==='spelling'||w.subjects.includes(id)).length;}
  function earned(id){return (state.earned[id]||[]).length;}
  function unique(){return new Set([...Object.values(state.earned).flat(),...Object.values(state.flights||{}).flat()].filter(w=>examNames.has(w))).size;}
  function routeLink(id){return '#mission/'+id;}
  function homeFlight(){
    const flights=state.flights||{};
    const id=(flights.reading?.length||0)>(flights.spelling?.length||0)?'reading':'spelling';
    const done=flights[id]||[];
    const next=flightWords(id).find(w=>!done.includes(w.word));
    return {href:flightLink(id,next||words[0]),resumed:done.length>0&&Boolean(next)};
  }
  function styles(r){return '--accent:'+r.accent+';--mist:'+r.mist;}
  function routeCard(id){
    const r=routes[id],n=earned(id),total=count(id);
    const day=id==='reading'||id==='social'?'Wed':'Thu';
    const progress=id==='reading' ? (state.giantCleared?pair('Acorn brought home','已帶橡果回家'):pair('Bring the acorn home','把橡果帶回家')) :
      contextOnly(id)?pair('Listen and understand','課文理解'):pair(n+' / '+total+' words',n+' / '+total+' 詞已完成');
    const percent=id==='reading'?(state.giantCleared?100:0):total?Math.round(n/total*100):0;
    return '<a data-subject="'+id+'" class="mission-card" style="'+styles(r)+'" href="'+routeLink(id)+'"><div class="mission-cover"><img alt="" src="'+missionCover(id)+'"><span class="day-tag">'+pair(day,r.day+'考科')+'</span></div><div class="mc-body"><span class="mc-en" lang="en">'+r.english+'</span><h3>'+pair(r.name,r.title)+'</h3><p>'+pair(r.guide,r.desc)+'</p><div class="mc-foot"><div class="mc-progress"><small>'+progress+'</small><div class="bar"><i style="width:'+percent+'%"></i></div></div><span class="card-arrow">'+icon('arrow',16)+'</span></div></div></a>';
  }
  let hangar=null, closeSimulator=null;
  function home(){
    const flight=homeFlight();
    root.innerHTML='<div class="hub"><section class="hub-hero" aria-labelledby="hero-head"><div class="sky-fallback"></div><img class="sky-layer" src="sky.webp?v=2b75bb3f4f73" alt=""><div class="hero-fade"></div><div class="hangar-stage" aria-hidden="true"></div><div class="hero-copy"><span class="exam-tag">'+icon('star',13)+' ESL 2 &nbsp;·&nbsp; '+pair('EXAM 2','第二次評量')+'</span><h1 id="hero-head"><span class="en-guide" lang="en">Ready for<br><span class="hero-emphasis">takeoff?</span></span><span class="zh-guide title-translation" lang="zh-Hant">小小飛行員，<span class="hero-emphasis">準備起飛！</span></span></h1><p>'+pair('Steer around obstacles and fly through the letters to spell each word.','用搖桿閃過障礙，依序飛過字母，拼出考試單字。')+'</p><div class="hero-buttons"><a class="primary-action" href="'+flight.href+'">'+icon('play',15)+(flight.resumed?pair('Keep flying','繼續飛行'):pair('Take off','開始飛行'))+'</a><button class="link-action" data-how>'+icon('help',17)+pair('How to play','玩法說明')+'</button></div></div></section>'+
    '<aside class="duty-strip"><strong>'+icon('tower',17)+pair('Tower radio','塔台廣播')+'</strong><i class="duty-sep"></i><div class="dates">'+pair('Dec 9 · Social Studies & Reading','12/9 週三 · 社會、閱讀')+pair('Dec 10 · Science & Spelling','12/10 週四 · 自然、拼字')+'</div></aside>'+
    '<section aria-labelledby="missions-title"><div class="section-line"><div class="heading-lock"><span class="heading-icon">'+icon('map',20)+'</span><h2 id="missions-title">'+pair('Choose a mission','選擇飛行任務')+'</h2></div><span class="section-count">'+icon('compass',15)+pair('4 routes','4 條航線')+'</span></div><div class="mission-grid">'+Object.keys(routes).map(routeCard).join('')+'</div></section>'+
    '<div class="utility"><div class="util-card"><span class="util-icon">'+icon('log',26)+'</span><div><h2>'+pair('My flight log','我的飛行紀錄')+'</h2><p>'+pair(unique()+' / 32 words learned','已完成 '+unique()+' / 32 個不同的單字')+'</p></div><a class="mini util-end" href="#log">'+pair('Open log','查看紀錄')+icon('chevron',15)+'</a></div><div class="util-card"><span class="util-icon">'+icon('radio',26)+'</span><div><h2>'+pair('Pilot radio','飛行員對講機')+'</h2><p>'+pair('Listen to “decide.” Then record your voice.','聽聽 decide，再錄下自己的聲音。')+'</p></div><button class="mini util-end" data-demo>'+pair('Try it','試試跟讀')+icon('mic',14)+'</button></div></div></div>';
    if(location.protocol!=='file:' && !document.documentElement.hasAttribute('data-offline')){
      const foot=document.createElement('footer');
      foot.className='hub-footer';
      foot.innerHTML='<a class="download-link" href="Sky-Scouts.html" download="Sky-Scouts.html">'+pair('Download the offline game','下載離線版遊戲')+'</a>';
      root.querySelector('.hub').append(foot);
    }
    const hero=root.querySelector('.sky-layer');
    hero.onerror=()=>hero.remove();
    root.querySelectorAll('a[data-subject]').forEach(card=>{
      const group=document.createElement('div');group.className='mission-options';card.before(group);group.append(card);
      const link=document.createElement('a');link.className='mini';link.href='#flights/'+card.dataset.subject;link.innerHTML=icon('play',15)+pair('Fly these words','飛這科的單字');if(!contextOnly(card.dataset.subject))group.append(link);if(card.dataset.subject==='reading')group.insertAdjacentHTML('beforeend',storyPracticeLink());if(card.dataset.subject==='science')group.insertAdjacentHTML('beforeend',scienceLabLink());
    });
    const viewport=root.querySelector('.hangar-stage');
    hangar=window.ScoutHangar?.mount(viewport);
    if(!hangar && px.hero){
      const fallback=new Image();fallback.alt='';fallback.src=px.hero;viewport.append(fallback);
    }
    const trainer=document.createElement('a');trainer.className='mini';trainer.href='#flights';trainer.innerHTML=pair('Explore all games','所有玩法');root.querySelector('.hero-buttons').append(trainer);
    root.querySelector('[data-how]').onclick=showHow;
    root.querySelector('[data-demo]').onclick=()=>openMic('decide');
  }
  let sheet=null;
  function closeSheet(){
    if(sheet){const dialog=sheet;sheet=null;dialog.close();}
  }
  function modal(html){
    closeSheet();
    const d=document.createElement('dialog');
    d.className='sheet';
    d.setAttribute('aria-labelledby','sheet-title');
    d.innerHTML='<button aria-label="'+escape(label('Close','關閉'))+'" class="mini sheet-close">'+icon('close',16)+'</button>'+window.Guide.controls()+html;
    d.querySelector('.sheet-close').onclick=()=>d.close();
    d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
    d.addEventListener('close',()=>{if(sheet===d)sheet=null;d.remove();},{once:true});
    document.body.append(d);sheet=d;d.showModal();return d;
  }
  const howSteps=[
    ['Listen to the word and collect the letters in order.','聽單字，用搖桿上下左右飛，依序穿過正確的字母。'],
    ['Tap the speaker to try the word again.','點喇叭可以再聽一次單字。']
  ];
  function showHow(){
    const d=modal('<h2 id="sheet-title">'+pair('How to play','飛行員入門')+'</h2><ol class="how-steps">'+howSteps.map(([en,zh],i)=>'<li><div class="how-step">'+pair(en,zh)+'<button class="mini" data-speak-guide="'+i+'" aria-label="'+escape(label('Listen: '+en,'聽英文指令：'+zh))+'">'+icon('volume',16)+'</button></div></li>').join('')+'</ol><button class="primary-action" data-start>'+icon('play',15)+pair('Take off','開始飛行')+'</button>');
    d.querySelectorAll('[data-speak-guide]').forEach(btn=>btn.onclick=()=>say(howSteps[Number(btn.dataset.speakGuide)][0]));
    d.querySelector('[data-start]').onclick=()=>{closeSheet();location.hash=homeFlight().href;};
  }
  async function say(text,slow=false){if(!await window.Radio.speak(text,slow))notify(label('Tap again to play the sound.','聲音暫時無法播放，請再點一次。'));}
  function openMic(word){closeSheet();window.Radio.openMic(word);}
  let libFilter='all',query='';
  function detail(word){
    const w=words.find(x=>x.word===word);if(!w)return;
    const d=modal('<h2 id="sheet-title" lang="en">'+escape(w.word)+'</h2><p>'+pair(w.definition,w.zh)+'</p><div class="tone-box"><small>'+pair('Example','任務例句')+'</small><p lang="en">'+escape(w.example)+'</p><button class="mini" data-example>'+icon('volume',16)+pair('Listen to the sentence','聽例句')+'</button></div><div class="sheet-actions"><button class="mini" data-normal>'+icon('volume',16)+pair('Listen','聽發音')+'</button><button class="mini" data-slow>'+pair('Slow','慢速')+'</button><button class="mini" data-mic>'+icon('mic',16)+pair('Record','跟讀錄音')+'</button></div><a class="practice-link" data-practice>'+icon('star',14)+pair('Spell this word','用這個詞練拼字')+icon('arrow',14)+'</a>');
    const practice=d.querySelector('[data-practice]');
    if(practice)practice.href='#practice/'+encodeURIComponent(w.word);
    d.querySelector('[data-example]').onclick=()=>say(w.example);
    d.querySelector('[data-normal]').onclick=()=>say(w.word);
    d.querySelector('[data-slow]').onclick=()=>say(w.word,true);
    d.querySelector('[data-mic]').onclick=()=>openMic(w.word);
  }
  function library(){
    root.innerHTML='<section class="subpage"><div class="subhead"><span class="heading-icon">'+icon('book',25)+'</span><div><h1>'+pair('Word book','單字圖鑑')+'</h1><p>'+pair('Listen to a word and its sentence. Then try saying it yourself.','聽聽單字和例句，再用對講機跟讀。')+'</p></div></div><div class="filters">'+[['all','32 exam words','32 個必背單字']].map(([v,en,zh])=>'<button data-filter="'+v+'" class="filter-button">'+pair(en,zh)+'</button>').join('')+'<label class="searchbox">'+icon('search',16)+'<input type="search" aria-label="'+escape(label('Search words','搜尋單字'))+'" placeholder="'+escape(label('Search words','搜尋英文或中文'))+'"></label></div><div class="word-grid" id="words"></div></section>';
    const search=root.querySelector('input');search.value=query;
    search.oninput=()=>{query=search.value;refreshWords();};
    root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{libFilter=b.dataset.filter;refreshWords();});
    refreshWords();
  }
  function refreshWords(){
    root.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===libFilter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});
    const q=query.toLowerCase().trim();
    const list=words.filter(w=>(libFilter==='all'||w.subjects.includes(libFilter))&&(!q||w.word.toLowerCase().includes(q)||w.zh.includes(q)));
    const slot=root.querySelector('#words');
    slot.innerHTML=list.length?list.map(w=>'<article class="word-card" data-word="'+escape(w.word)+'"><div class="tags">'+w.subjects.map(s=>'<span class="tiny-tag">'+routes[s].english+'</span>').join('')+'</div><h2 lang="en">'+escape(w.word)+'</h2><p>'+pair(w.definition,w.zh)+'</p><div class="word-controls"><button class="mini" data-listen aria-label="'+escape(label('Hear '+w.word,'聽 '+w.word))+'">'+icon('volume',15)+pair('Hear','發音')+'</button><button class="word-detail-link" data-detail>'+pair('Practice','例句與跟讀')+'</button></div></article>').join(''):'<p class="empty">'+pair('No words found. Try another word or choose All.','找不到這個詞。可以換個字，或切到「全部」再找一次。')+'</p>';
    slot.onclick=e=>{const card=e.target.closest('[data-word]');if(!card)return;const w=card.dataset.word;if(e.target.closest('[data-listen]'))say(w);if(e.target.closest('[data-detail]'))detail(w);};
  }
  function log(){
    const finished=examRoutes.filter(id=>state.missions[id]?.stage==='complete' || state.finished?.includes(id)).length;
    const mistakes=examRoutes.reduce((n,id)=>n+(state.missions[id]?.mistakes?.filter(w=>examNames.has(w)).length||0),0);
    root.innerHTML='<section class="subpage"><div class="subhead"><span class="heading-icon">'+icon('log',25)+'</span><div><h1>'+pair('Flight log','飛行紀錄')+'</h1><p>'+pair('Your progress is saved in this browser.','進度會保存在目前使用的瀏覽器。')+'</p></div></div><div class="log-summary"><div><strong>'+unique()+' / 32</strong>'+pair('Words learned','已完成單字')+'</div><div><strong>'+finished+' / 2</strong>'+pair('Routes finished','完成整條航線')+'</div><div><strong>'+mistakes+'</strong>'+pair('Words to revisit','航線中的待複習詞次')+'</div></div><div class="log-list">'+Object.entries(routes).filter(([id])=>!contextOnly(id)).map(([id,r])=>'<article class="log-row" style="'+styles(r)+'"><img alt="" src="'+getArt(id)+'"><div><span class="mc-en" lang="en">'+r.english+'</span><h2>'+(id==='reading'?pair('Word stories','單字故事'):pair(r.name,r.title))+'</h2><p>'+pair(earned(id)+' / '+count(id)+' words',earned(id)+' / '+count(id)+' 詞完成')+'</p></div><a class="mini" href="'+(id==='reading'?'#stories':routeLink(id))+'">'+(state.missions[id]?pair('Resume','回航線'):pair('Fly','出發'))+icon('arrow',14)+'</a></article>').join('')+'</div><div class="section-line"><div class="heading-lock"><span class="heading-icon">'+icon('star',18)+'</span><h2>'+pair('Recent words','最近完成的單字')+'</h2></div></div>'+(state.events.length?'<div class="recent">'+[...new Set(state.events.map(ev=>ev.word))].slice(0,18).map(w=>'<button class="mini" data-recent="'+escape(w)+'">'+escape(w)+' '+icon('book',14)+'</button>').join('')+'</div>':'<p class="empty">'+pair('Finish your first word to see it here.','完成第一個詞的任務後，它就會出現在這裡。')+'</p>')+'</section>';
    const footer=document.createElement('footer');
    footer.className='log-footer';
    footer.innerHTML='<button class="mini" type="button" data-reset-progress>'+icon('repeat',16)+pair('Reset game progress','重置遊戲進度')+'</button>';
    root.querySelector('.subpage').append(footer);
    footer.querySelector('button').onclick=confirmReset;
    root.querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>detail(b.dataset.recent));
  }
  function confirmReset(){
    const d=modal('<h2 id="sheet-title">'+pair('Reset all progress?','重置全部進度？')+'</h2>'+
      '<p id="reset-detail">'+pair('This will erase progress for all four subjects, learned words, and review lists in this browser. This cannot be undone.','這會清除這個瀏覽器裡四科的闖關進度、已完成單字和待複習清單。清除後無法復原。')+'</p>'+
      '<div class="sheet-actions"><button class="mini" type="button" data-reset-cancel>'+pair('Cancel','取消')+'</button>'+
      '<button class="mini reset-confirm" type="button" data-reset-confirm>'+pair('Reset all progress','確認重置')+'</button></div>');
    d.setAttribute('aria-describedby','reset-detail');
    const cancel=d.querySelector('[data-reset-cancel]');
    cancel.onclick=()=>d.close();
    cancel.focus();
    d.querySelector('[data-reset-confirm]').onclick=()=>{
      let saved=true;
      try{localStorage.removeItem(key);}catch{saved=false;}
      state=emptyState();
      closeSheet();
      log();
      root.querySelector('[data-reset-progress]').focus({preventScroll:true});
      notify(saved?label('Game progress reset.','遊戲進度已重置。'):label('Progress was reset in this tab. Browser storage is unavailable.','本分頁的進度已重置，目前無法存取瀏覽器儲存空間。'));
    };
  }
  window.Sky={routes,guideLines:howSteps.map(step=>step[0]),icon,main:()=>root,loadMission,saveMission,award,home:()=>{location.hash='home';}};
  const names={home:['home','Base','任務基地'],library:['book','Word book','單字圖鑑'],log:['log','Flight log','飛行紀錄']};
  const links=[...document.querySelectorAll('.topnav [data-view]')];
  links.forEach(a=>{const [i,en,zh]=names[a.dataset.view];a.innerHTML=icon(i,17)+pair(en,zh);});
  if(px.fox)document.getElementById('avatar').src=px.fox;
  const music=document.getElementById('music-toggle');
  function updateMusic(){
    const on=Boolean(window.Radio?.getMusic());
    music.setAttribute('aria-pressed',on);
    const description=label(on?'Turn music off':'Turn music on',on?'關閉背景音樂':'開啟背景音樂');
    music.setAttribute('aria-label',description);music.title=description;
    music.innerHTML=icon('music',15)+pair('Music','背景音樂')+' <i class="music-light" aria-hidden="true"></i>';
  }
  music.onclick=async()=>{try{await window.Radio.toggleMusic();updateMusic();}catch{notify(label('Tap again to play the music.','音樂暫時無法播放，請再試一次。'));}};
  let page='', previousHash='', practiceReturn='#library';
  function finishPractice(){location.hash=practiceReturn || '#library';}
  window.Sky.finishPractice=finishPractice;
  const flightNames={social:'社會',reading:'閱讀',science:'自然',spelling:'拼字'};
  function flightWords(id){return contextOnly(id)?[]:words;}
  function flightLink(id,w){return '#flights/'+id+'/'+encodeURIComponent(w.word);}
  function storyPracticeLink(){return '<a class="mini" href="#stories">'+pair('32 word stories','32 個單字故事')+'</a>';}
  function scienceLabLink(){return '<a class="mini" href="#foodweb">'+pair('Food web detective','食物網偵探')+'</a><a class="mini" href="#quarry">'+pair('Fossil quarry','化石挖掘場')+'</a>';}
  function flightMenu(id){
    const subject=Object.hasOwn(routes,id)?id:null;
    if(!subject){
      root.innerHTML='<section class="subpage"><a class="mini" href="#home">'+pair('Back to base','回任務基地')+'</a><div class="subhead"><h1>'+pair('Choose your adventure','選擇你的冒險')+'</h1></div><div class="adventure-list">'+Object.entries(routes).map(([k,r])=>{
        return '<article class="adventure-row"><img src="'+missionCover(k)+'" alt=""><div><small>'+pair(r.english,flightNames[k])+'</small><h2>'+pair(r.name,r.title)+'</h2><p>'+pair(r.guide,r.desc)+'</p><div class="adventure-links"><a class="mini" href="'+routeLink(k)+'">'+pair('Play mission','進入任務')+'</a>'+
          (k==='science'?scienceLabLink():k==='reading'?storyPracticeLink():'')+(contextOnly(k)?'':'<a class="mini" href="#flights/'+k+'">'+pair('Fly the words','飛行拼字')+'</a>')+'</div></div></article>';
      }).join('')+'</div></section>' ;return;
    }
    const list=flightWords(subject),done=state.flights?.[subject]||[];
    const next=list.find(w=>!done.includes(w.word));
    root.innerHTML='<section class="subpage"><a class="mini" href="#flights">'+pair('Choose subject','選科目')+'</a><div class="subhead"><div><h1>'+pair(routes[subject].english+' spelling flights',flightNames[subject]+'飛行拼字')+'</h1><p>'+pair(done.length+' / '+list.length+' words flown',done.length+' / '+list.length+' 詞已完成')+'</p></div></div>'+
      '<div class="adventure-links"><a class="mini" href="'+routeLink(subject)+'">'+pair(routes[subject].name,routes[subject].title)+'</a>'+(subject==='science'?scienceLabLink():'')+'</div>'+
      (next?'<a class="primary-action" href="'+flightLink(subject,next)+'">'+icon('play',16)+pair('Fly next','接著飛')+' · '+escape(next.word)+'</a>':'<p>'+pair('Route complete! Pick any word to fly again.','整條航線完成！點單字就能再飛一次。')+'</p>')+
      '<div class="flight-word-list">'+list.map(w=>'<a class="mini" href="'+flightLink(subject,w)+'">'+(done.includes(w.word)?icon('check',16):'')+escape(w.word)+'</a>').join('')+'</div></section>';
  }
  function lessonReading(id){
    const list=window.LESSON_ENTRIES.filter(w=>w.subjects.includes(id));
    root.innerHTML='<section class="subpage"><a class="mini" href="#flights">'+pair('All activities','所有玩法')+'</a><div class="subhead"><div><h1>'+pair(routes[id].english+' · Listen and understand',flightNames[id]+'・課文理解')+'</h1><p>'+pair('Listen to the example sentences for meaning.','這裡用例句幫助理解，只需聽讀。')+'</p></div></div>'+(id==='science'?'<div class="adventure-links">'+scienceLabLink()+'</div>':'')+'<div class="word-grid">'+list.map((w,i)=>'<article class="word-card"><p lang="en">'+escape(w.example)+'</p><button class="mini" data-passage="'+i+'">'+icon('volume',15)+pair('Listen','聽例句')+'</button></article>').join('')+'</div></section>';
    root.querySelectorAll('[data-passage]').forEach(b=>b.onclick=()=>say(list[b.dataset.passage].example));
  }
  function subjectFlight(id,encoded){
    const list=flightWords(id),w=list.find(w=>encodeURIComponent(w.word)===encoded);
    if(!w)return;
    const back=()=>{location.hash='flights/'+id;};
    function record(){
      state.flights ||= {};const done=state.flights[id] ||= [];
      if(!done.includes(w.word)){done.push(w.word);write();}
    }
    function advance(){
      const remaining=list.slice(list.indexOf(w)+1).concat(list).find(v=>!state.flights?.[id]?.includes(v.word));
      if(remaining)location.hash=flightLink(id,remaining);else back();
    }
    closeSimulator=SkySimulator.open([routes[id].english,flightNames[id]],Math.floor(Math.random()*90),advance,back,w.word,record);
  }

  function navigate(){
    const [view,id,encoded]=location.hash.slice(1).split('/');
    let practiceWord='';
    if(view==='practice'){
      try{const candidate=decodeURIComponent(id||'');practiceWord=words.find(w=>w.word===candidate)?.word||'';}catch{}
    }
    if(practiceWord && page!=='practice')practiceReturn=previousHash && previousHash.startsWith('#')?previousHash:'#library';
    const current=practiceWord?'practice':view==='mission' && Object.hasOwn(routes,id)?'mission':view==='library'||view==='log'?view:'home';
    closeSimulator?.();closeSimulator=null;hangar?.dispose();hangar=null;closeSheet();window.Missions?.leave();window.Radio?.closeMic();window.Radio?.stopSpeech();
    links.forEach(a=>{const active=a.dataset.view===(current==='mission'?'home':current==='practice'?'library':current);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(view==='mission' && id==='reading'){
      state.last='reading';write();
      closeSimulator=GiantGame.open(root,()=>{state.giantCleared=true;write();});
    }
    else if(view==='stories'){window.Missions.show('reading');}
    else if(current==='mission'){if(contextOnly(id))lessonReading(id);else{state.last=id;write();window.Missions.show(id);}}
    else if(current==='practice'){window.Missions.practice(practiceWord);}
    else if(view==='quarry'){FossilDig.open(root);}
    else if(view==='foodweb'){closeSimulator=FoodWebLab.open(root);}
    else if(view==='flights'){if(contextOnly(id))lessonReading(id);else{flightMenu(id);if(Object.hasOwn(routes,id))subjectFlight(id,encoded);}}
    else if(current==='library')library();else if(current==='log')log();else home();
    if(view==='simulator'){const list=words.map(w=>w.word);const n=Math.max(0,list.findIndex(w=>encodeURIComponent(w)===id));const end=()=>{location.hash='home';};closeSimulator=SkySimulator.open(['Island airstrip','海島機場'],Math.floor(Math.random()*90),()=>{location.hash='simulator/'+encodeURIComponent(list[(n+1)%list.length]);},end,list[n]);}
    pageTitle(current,id);
    if(page){root.focus({preventScroll:true});window.scrollTo(0,0);}
    page=current;previousHash=location.hash||'#home';
    updateMusic();
  }
  function pageTitle(current,id){
    if(location.hash==='#stories'){document.title=label('Word stories','單字故事')+' · Sky Scouts';return;}
    const activeRoute=routes[id];
    document.title=(current==='mission'&&activeRoute?label(activeRoute.name,activeRoute.title):current==='practice'?label('Spelling practice','指定單字拼字'):label(names[current][1],names[current][2]))+' · Sky Scouts';
  }
  function updateLanguage(){
    const skip=document.querySelector('.skip');
    skip.textContent=label('Skip to game','跳到主要內容');
    document.querySelector('.brand').setAttribute('aria-label',label('Sky Scouts base','飛行探險隊任務基地'));
    document.querySelector('.topnav').setAttribute('aria-label',label('Main menu','主要導覽'));
    if(sheet){
      sheet.querySelector('.sheet-close').setAttribute('aria-label',label('Close','關閉'));
      sheet.querySelectorAll('[data-speak-guide]').forEach(btn=>{
        const [en,zh]=howSteps[Number(btn.dataset.speakGuide)];
        btn.setAttribute('aria-label',label('Listen: '+en,'聽英文指令：'+zh));
      });
    }
    const search=root.querySelector('.searchbox input');
    if(search){
      search.placeholder=label('Search words','搜尋英文或中文');
      search.setAttribute('aria-label',label('Search words','搜尋單字'));
      root.querySelectorAll('.word-card [data-listen]').forEach(b=>{
        const word=b.closest('[data-word]').dataset.word;
        b.setAttribute('aria-label',label('Hear '+word,'聽 '+word));
      });
    }
    if(page)pageTitle(page,location.hash.slice(1).split('/')[1]);
    updateMusic();
  }
  window.addEventListener('guidechange',updateLanguage);
  window.addEventListener('storage',event=>{
    if(event.key!==key || event.newValue!==null)return;
    state=emptyState();
    if(page==='mission'){window.Missions.leave();location.hash='#log';}
    else if(location.hash.startsWith('#flights'))location.hash='flights';else if(page==='home'||page==='log')navigate();
  });
  window.addEventListener('hashchange',navigate);navigate();updateLanguage();
})();
