(() => {
  'use strict';

  const descriptors = {
    spelling: { title: ['Star Speller','星光拼字航線'], subject:['Spelling','拼字'], instruction:'Listen to the word and collect the letters in order.' }
  };
  const recallInstruction = 'Listen and find the word that fits the scene.';
  const chapterSize = 5;
  const defaultState = () => ({
    cursor: 0, stage: 'act', mode: 'learn', mistakes: [],
    reviewQueue: [], reviewCursor: 0, returnStage: 'chapter', action: null
  });

  let active = null;
  let outlineKey = '';
  let replayTicket = 0;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const sky = () => window.Sky;
  const icon = (name, size = 18) => sky().icon(name,size);
  const api = () => window.Radio;
  const arts = () => window.IslandArt || {};
  const main = () => sky().main();
  const rand = array => {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const getWords = id => window.WORDS.filter(w => id === 'spelling' || w.subjects.includes(id));
  const seedOf = word => [...word].reduce((a,c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  const normalize = str => str.trim().replace(/\s+/g, ' ').toLowerCase();
  const chunkCount = game => Math.ceil(game.words.length / chapterSize);
  const wFor = game => game.state.mode === 'review' ? game.words.find(w => w.word === game.state.reviewQueue[game.state.reviewCursor]) : game.words[game.state.cursor];
  const saving = game => { if (!game.practice) sky().saveMission(game.id, { ...game.state }); };
  const markMistake = game => {
    const word = wFor(game)?.word;
    if (word && !game.state.mistakes.includes(word)) {
      game.state.mistakes.push(word);
      saving(game);
    }
  };
  function leave() {
    active?.dispose?.();
    active = null;
    outlineKey = '';
    replayTicket++;
    api()?.stopSpeech?.();
    api()?.closeMic?.();
  }
  function show(id) {
    leave();
    if (!descriptors[id]) return sky().home();
    const words = getWords(id);
    const cache = sky().loadMission(id) || {};
    const state = Object.assign(defaultState(), cache);
    state.cursor = Math.min(words.length, Math.max(0, Math.floor(Number(state.cursor) || 0)));
    const validStages = ['act','recall','log','chapter','complete'];
    if (!validStages.includes(state.stage)) state.stage = 'act';
    const known = new Set(words.map(w => w.word));
    for (const field of ['mistakes','reviewQueue']) {
      state[field] = [...new Set((Array.isArray(state[field]) ? state[field] : []).filter(w => known.has(w)))];
    }
    if (state.mode !== 'review' || !state.reviewQueue[state.reviewCursor]) state.mode = 'learn';
    if (state.mode === 'learn' && state.cursor >= words.length) state.stage = 'complete';
    active = { id, words, state };
    draw(active);
  }
  function practice(word) {
    leave();
    const target = window.WORDS.find(w => w.word === word);
    if (!target) return sky().finishPractice();
    active = {id:'spelling',words:[target],state:defaultState(),practice:true};
    draw(active);
  }
  const G = (en,zh) => window.Guide.html(en,zh);
  const copy = (en,zh) => '<span class="sm-copy">' + G(en,zh) + '</span>';
  function setText(node,en,zh) { node.innerHTML = G(en,zh); }
  function aria(en,zh) {
    return 'data-sm-en="' + esc(en) + '" data-sm-zh="' + esc(zh) + '" aria-label="' + esc(window.Guide.label(en,zh)) + '"';
  }
  function labelNode(node,en,zh) {
    node.dataset.smEn=en; node.dataset.smZh=zh;
    node.setAttribute('aria-label',window.Guide.label(en,zh));
  }
  window.addEventListener?.('guidechange',() => {
    if (!active) return;
    main().querySelectorAll('[data-sm-en]').forEach(n => n.setAttribute('aria-label',window.Guide.label(n.dataset.smEn,n.dataset.smZh)));
  });
  function audioButton(text,en,zh,slow=false,style='') {
    return '<button type="button" class="sm-audio ' + style + '" data-say="' + esc(text) + '"' + (slow ? ' data-slow="true"' : '') + '>' + icon('volume',16) + copy(en,zh) + '</button>';
  }
  const audioError = ['Sound could not play. Tap the speaker to try again.','語音暫時無法播放，請再點一次發音鍵。'];
  function listen(text,slow,scope) {
    const ticket = ++replayTicket;
    const status = scope?.querySelector('[data-radio-status]');
    if (status) status.textContent = '';
    const failed = () => { if (ticket === replayTicket && status?.isConnected) setText(status,...audioError); };
    Promise.resolve().then(() => api().speak(text,slow)).then(ok => {if (ok === false) failed();}).catch(failed);
  }
  function panelTitle(en,zh,inline='') {
    return '<div class="sm-panelhead"><h2>' + G(en,zh) + '</h2>' + inline + '</div>';
  }
  const micButton = () => '<button type="button" class="sm-mic" data-mic>' + icon('mic',16) + copy('Record my voice','跟讀錄音') + '</button>';
  function header(g) {
    const s = g.state;
    const total = g.words.length;
    const review = s.mode === 'review';
    const chapter = Math.min(chunkCount(g), Math.floor(Math.max(0,s.cursor - (s.stage === 'chapter' ? 1 : 0)) / chapterSize) + 1);
    const pos = review ? s.reviewCursor : s.cursor;
    const count = review ? s.reviewQueue.length : total;
    const answered = Math.min(count, pos + (s.stage === 'log' ? 1 : 0));
    const label = g.practice ? G('One word','單詞練習') : review ? G('Review flight','複習航段') : G('Leg ' + chapter + ' / ' + chunkCount(g), '第 ' + chapter + ' / ' + chunkCount(g) + ' 航段');
    return '<div class="sm-top"><button type="button" data-home class="sm-back"><span aria-hidden="true">←</span>' + copy('Back to base','返回基地') + '</button>' +
      '<span class="sm-save"><i aria-hidden="true"></i>' + (g.practice ? copy('Free practice','自由練習') : copy('Progress saved','進度自動儲存')) + '</span></div>' +
      '<header class="sm-heading"><div><p class="sm-kicker">' + G(...descriptors[g.id].subject) + '</p><h1 data-heading tabindex="-1">' + G(...descriptors[g.id].title) + '</h1></div>' +
      '<div class="sm-tracker"><div><b>' + label + '</b><span>' + G(answered+' / '+count+' words',answered+' / '+count+' 詞') + '</span></div><progress value="' + answered + '" max="' + count + '" ' + aria('Mission progress','任務進度') + '></progress></div></header>';
  }
  function draw(g, focus = false) {
    if (active !== g) return;
    g.dispose?.();
    g.dispose = null;
    const s = g.state;
    const w = wFor(g);
    const root = main();
    const step = s.stage;
    const shell = document.createElement('section');
    shell.className = 'sm-mission sm-' + g.id;
    shell.innerHTML = header(g) + '<div class="sm-main-area"></div><p class="sm-audio-status" aria-live="polite" data-radio-status></p>';
    root.replaceChildren(shell);
    const zone = shell.querySelector('.sm-main-area');
    if (step === 'chapter' || step === 'complete') recap(g, zone);
    else if (step === 'recall') recall(g,w,zone);
    else if (step === 'log') log(g,w,zone);
    else spelling(g,w,zone);
    shell.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || !shell.contains(btn)) return;
      if (btn.hasAttribute('data-home')) return sky().home();
      if (btn.hasAttribute('data-say')) return listen(btn.dataset.say, btn.hasAttribute('data-slow'),shell);
      if (btn.hasAttribute('data-mic') && w) {
        api().stopSpeech();
        return api().openMic(w.word);
      }
    });
    const key = [g.id,s.mode,s.cursor,s.reviewCursor,step].join('/');
    if (focus && key !== outlineKey) {
      const el = zone.querySelector('h2, h3') || shell.querySelector('[data-heading]');
      el.tabIndex = -1;
      el.focus({preventScroll:true});
      if (window.scrollY > shell.offsetTop + 100) shell.scrollIntoView({block:'start'});
    }
    outlineKey = key;
  }
  function actionWon(g) {
    if (active !== g || g.state.stage !== 'act') return;
    g.state.stage = 'recall';
    g.state.action = null;
    saving(g);
    api().stopSpeech();
    draw(g,true);
  }
  function recall(g,w,zone) {
    const candidates = g.practice ? getWords(g.id) : g.words;
    const ordered = [w, ...rand(candidates.filter(other => other !== w && normalize(other.word) !== normalize(w.word) && !['landform','landforms'].every(k => [w.word,other.word].includes(k)))).slice(0,2)];
    const options = rand(ordered);
    zone.innerHTML = '<div class="sm-transmission"><div class="sm-transcript">' +
      '<div class="sm-freq"><span class="sm-air">ON AIR</span>' + copy('Base calling','基地聯絡中') + '</div>' +
      panelTitle('Send a word to base','送出英文回報',audioButton(recallInstruction,'Hear directions','聽指令')) +
      '<div class="sm-fox-row">' + (arts().fox ? '<img src="' + esc(arts().fox) + '" alt="">' : '') +
      '<div><b>' + G('Your radio message','領航員的訊息') + '</b><p>' + G(w.sceneEn,w.scene) + '</p>' +
      audioButton(w.sceneEn,'Hear message','聽情境線索') + '</div></div>' +
      '<p class="sm-radio-prompt">' + G('Which word fits the message? Send it to base.','點選適合這個情境的英文詞，回報給基地。') + '</p><div class="sm-transmit-choices">' +
      options.map(o => '<button class="sm-call" type="button" data-recall-word="' + esc(o.word) + '"><span class="sm-led" aria-hidden="true"></span><b lang="en">' + esc(o.word) + '</b><span aria-hidden="true">↗</span></button>').join('') +
      '</div><p class="sm-inline-feedback" aria-live="polite" data-response></p></div></div>';
    zone.querySelectorAll('[data-recall-word]').forEach(btn => btn.addEventListener('click',() => {
      if (active !== g || g.state.stage !== 'recall') return;
      const choice = options.find(o => o.word === btn.dataset.recallWord);
      if (choice.word !== w.word) {
        api().effect('wrong');
        markMistake(g);
        btn.disabled = true;
        setText(zone.querySelector('[data-response]'),choice.word + ' — ' + choice.definition + ' Read the message and try another word.', choice.word + ' 是「' + choice.zh + '」。再看看領航員提到的情境。');
        return;
      }
      g.state.stage = 'log';
      if (g.state.mode === 'review') g.state.mistakes = g.state.mistakes.filter(t => t !== w.word);
      sky().award(g.id,w.word);
      saving(g);
      api().effect('correct');
      draw(g,true);
    }));
  }
  function next(g) {
    if (active !== g || g.state.stage !== 'log') return;
    if (g.practice) return sky().finishPractice();
    const s = g.state;
    s.action = null;
    if (s.mode === 'review') {
      s.reviewCursor++;
      if (s.reviewCursor === s.reviewQueue.length) {
        s.mode = 'learn';
        s.stage = s.returnStage;
        s.reviewQueue = [];
        s.reviewCursor = 0;
      } else s.stage = 'act';
    } else {
      s.cursor++;
      s.stage = s.cursor >= g.words.length ? 'complete' : s.cursor % chapterSize === 0 ? 'chapter' : 'act';
      if (s.stage === 'chapter' || s.stage === 'complete') api().effect('finish');
    }
    api().stopSpeech();
    saving(g);
    draw(g,true);
  }
  function log(g,w,zone) {
    const s = g.state;
    const isLast = s.mode === 'review' ? s.reviewCursor + 1 >= s.reviewQueue.length : s.cursor + 1 >= g.words.length;
    const nextName = g.practice ? ['Finish practice','結束自由練習'] : isLast || (s.mode !== 'review' && (s.cursor + 1) % chapterSize === 0) ? ['Open flight log','查看航段紀錄'] : ['Fly to the next stop','前往下一站'];
    zone.innerHTML = '<div class="sm-log"><div class="sm-log-body"><span class="sm-success">'+icon('check',19)+copy('Message received','回報成功')+'</span><h2>' + G('Word added to your log!','已收錄到飛行紀錄！') + '</h2>' +
      '<p class="sm-log-word" lang="en">' + esc(w.word) + '</p><p class="sm-log-meaning">' + G(w.definition,w.zh) + '</p>' +
      (Number.isInteger(s.sampleLog?.[w.word])?'<p>'+G((g.practice?'◆ Samples this flight: ':'◆ Best sample haul: ')+s.sampleLog[w.word]+' / 2',(g.practice?'◆ 本次採樣：':'◆ 最佳採樣紀錄：')+s.sampleLog[w.word]+' / 2')+'</p>':'')+
      (w.word==='Arctic' ? '<p class="sm-capital-note">' + G('Arctic is a place name. Start it with a capital A.','地名 Arctic 的第一個字母要大寫。') + '</p>' : '') + '<p lang="en">' + esc(w.example) + '</p>' +
      '<div class="sm-log-controls">' + audioButton(w.word,'Hear word','聽發音') + audioButton(w.example,'Hear example','聽例句') + micButton() + '</div>' +
      (g.id !== 'spelling' ? '<a class="sm-extraspell" href="#practice/' + encodeURIComponent(w.word) + '">' + copy('Spell this word','用這個詞練拼字') + '</a>' : '') +
      '<button type="button" class="sm-primary" data-continue>' + copy(...nextName) + '<span aria-hidden="true">→</span></button></div>' +
      '<div class="sm-log-art" aria-hidden="true">' + (arts()[g.id] ? '<img src="' + esc(arts()[g.id]) + '" alt="">' : '<span>★</span>') + '</div></div>';
    zone.querySelector('[data-continue]').onclick = () => next(g);
  }
  function recap(g,zone) {
    const s = g.state;
    const complete = s.stage === 'complete';
    const start = Math.floor(Math.max(0,s.cursor - 1) / chapterSize) * chapterSize;
    const terms = g.words.slice(start,s.cursor);
    const mistakes = [...s.mistakes];
    const status = complete ? G('Route complete','航線完成') : G('Leg complete','航段抵達');
    const summary = complete ? G('You finished all ' + g.words.length + ' word missions.','已完成 ' + g.words.length + ' 個單字的任務。') :
      G('You finished ' + s.cursor + ' of ' + g.words.length + ' words. You can rest at base or keep flying.', '已完成 ' + s.cursor + ' / ' + g.words.length + ' 個單字的任務，可以隨時回基地再出發。');
    zone.innerHTML = '<div class="sm-recap"><span class="sm-success">' + icon('flag',18) + '<span class="sm-copy">' + status + '</span></span>' +
      '<h2>' + (complete ? G('You flew the whole route!','你完成了整條航線！') : G('Time for a landing','在這一站稍作休息')) + '</h2><p>' + summary + '</p>' +
      '<h3>' + G('Words from this leg','這個航段的單字') + '</h3><div class="sm-recap-words">' +
      terms.map(w => '<button type="button" class="sm-audio" data-say="' + esc(w.word) + '">' + icon('volume',16) + '<span lang="en">' + esc(w.word) + '</span><span class="zh-guide" lang="zh-Hant">' + esc(w.zh) + '</span></button>').join('') + '</div>' +
      '<div class="sm-recap-controls">' + (!complete ? '<button type="button" class="sm-primary" data-continue>' + copy('Fly to the next leg','飛往下一航段') + ' →</button>' : '') +
      (mistakes.length ? '<button type="button" class="sm-secondary" data-review>' + copy('Review '+mistakes.length+(mistakes.length===1?' word':' words'),'重訪待複習的 '+mistakes.length+' 詞') + '</button>' : '') +
      (complete ? '<button type="button" class="sm-secondary" data-replay>' + copy('Fly again','再飛一次') + '</button>' : '') + '<button type="button" class="sm-secondary" data-home>' + copy('Back to base','返回基地') + '</button></div></div>';
    const go = (mode) => {
      if (active !== g || !['chapter','complete'].includes(s.stage)) return;
      if (mode === 'review') {
        s.returnStage = s.stage;
        s.mode = 'review';
        s.reviewQueue = mistakes;
        s.reviewCursor = 0;
      } else if (mode === 'replay') {
        s.cursor = 0;
        s.mode = 'learn';
      }
      s.action = null;
      s.stage = 'act';
      saving(g);
      draw(g,true);
    };
    zone.querySelector('[data-continue]')?.addEventListener('click',() => go('learn'));
    zone.querySelector('[data-review]')?.addEventListener('click',() => go('review'));
    zone.querySelector('[data-replay]')?.addEventListener('click',() => go('replay'));
  }

  function starChart(word,relay) {
    const letters=[...word.replace(/ /g,'')];
    const extras=rand([...'abcdefghijklmnopqrstuvwxyz'].filter(c=>!letters.includes(c))).slice(0,letters.length>=9?1:2);
    const chart={word,picked:[],hint:false,relay};
    if(!relay)return {...chart,pool:rand([...letters,...extras])};
    // Place one guaranteed route, including both samples, before shuffling the sky.
    const sampleAt=new Set([1,letters.length-1]);
    let orbit=Math.random()<.5?0:1;
    const stars=letters.map((letter,i)=>{
      const sample=sampleAt.has(i);
      if(!sample || i===letters.length-1&&letters.length===3)orbit=1-orbit;
      return {letter,orbit,sample};
    });
    const copies=stars.filter(s=>s.sample).map(s=>({...s,orbit:1-s.orbit,sample:false}));
    const shuffled=rand([...stars,...copies,...extras.map((letter,i)=>({letter,orbit:i%2,sample:false}))]);
    return {...chart,pool:shuffled.map(s=>s.letter),orbits:shuffled.map(s=>s.orbit),samples:shuffled.map(s=>s.sample)};
  }
  function chargeAfter(chart,trail) {
    let charge=1;
    for(let i=1;i<trail.length;i++)charge=chart.orbits[trail[i]]===chart.orbits[trail[i-1]]?charge-1:Math.min(2,charge+1);
    return charge;
  }
  function spelling(g,w,host) {
    const text = w.word.toLowerCase();
    const target = [...w.word.replace(/ /g,'')];
    let action = g.state.action;
    if (!action || action.word !== w.word) {
      action=starChart(w.word,g.state.relayPreference!==false);
      g.state.action=action;saving(g);
    }
    // Preserve progress from earlier sessions that displayed all star letters in lowercase.
    if (w.word === 'Arctic' && !action.pool.includes('A') && action.pool.includes('a')) {
      action.pool[action.pool.indexOf('a')] = 'A';
    }
    host.innerHTML = '<div class="sm-spell-layout"><div class="sm-spell-panel">' + panelTitle('Connect the stars','連起單字星座',audioButton(descriptors.spelling.instruction,'Hear directions','聽指令')) +
      '<div class="sm-chart-mode"><button type="button" class="sm-secondary" data-chart-mode></button><span data-chart-energy></span></div><div class="sm-stars"><div class="sm-spell-hint"><span class="sm-label">' + G('Word clue','無線電線索') + '</span><p>' + G(w.definition,w.zh) + '</p></div><div class="sm-slots" role="group" ' + aria('Letters collected','已排列的字母') + ' data-slots></div><button type="button" class="sm-secondary sm-relaunch" data-relaunch hidden>🔊 ' + G('Hear word and retry this stretch','重聽單字，再飛這一段') + '</button>' +
      '<div class="sm-star-frame"><div class="sm-flight-stage" data-flight-view="spelling"></div><div class="sm-starpool" role="group" ' + aria('Letter stars','選取字母星星') + '><svg class="sm-constellation" aria-hidden="true"><polyline fill="none" stroke="#f8d77a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 3"></polyline></svg>' +
      action.pool.map((c,i) => '<button type="button" class="sm-star" data-letter="' + esc(c) + '" data-index="' + i + '" ' + aria('Letter '+c,'字母 '+c) + '><span>' + esc(c) + '</span></button>').join('') + '</div></div></div>' +
      '<p class="sm-map-help">' + (action.relay?G('Cross from ☀ to ☾ or back to charge. Two stars in the same orbit use one charge. Bring home both ◆ samples if you can.','太陽、月亮之間跳躍可充電。同一軌道連跳會用掉一格電。試試把兩顆 ◆ 樣本都帶回家。'):G('Trace a path through the letter stars, or tap them in order.','用手指依序劃過字母星星，也可以逐顆點選。')) + '</p>' +
      '<div class="sm-spell-tools"><button type="button" class="sm-secondary" data-undo>↶ ' + copy('Undo','退回一顆') + '</button><button type="button" class="sm-secondary" data-hint>' + copy('Letter hint','看字母提示') + '</button>' + audioButton(w.definition,'Hear clue','聽英文線索') + '</div><p class="sm-inline-feedback" aria-live="polite" data-spell-note></p><button type="button" class="sm-primary" data-flight-end hidden>' + copy('Call base →','向基地回報 →') + '</button>' +
      '<form class="sm-type"><label for="sm-spelling-entry">' + G('Or type the word','也可以直接輸入英文') + '</label><div><input type="text" id="sm-spelling-entry" lang="en" data-answer-input autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit" class="sm-secondary" data-submit-spelling>' + copy('Check','確認') + '</button></div></form></div>' +
      '<aside class="sm-word-card sm-spell-radio"><span class="sm-label">' + G('Radio','聽力接收器') + '</span><h2>' + G('Listen and spell','聽音找星') + '</h2><p>' + G('Listen to the word. Then join the letter stars.','先聽一遍，再把散落的字母星星連起來。') + '</p><div class="sm-listen-panel">' +
      audioButton(w.word,'Hear word','播放單字',false,'sm-big-audio') + audioButton(w.word,'Slow','慢速播放',true) + '</div><p class="sm-small-note">' + G('Practice the 32 words on your exam list.','這條航線只練習指定的 32 個考試單字。') + '</p></aside></div>';
    const modeSwitch=host.querySelector('[data-chart-mode]'),energy=host.querySelector('[data-chart-energy]');
    modeSwitch.innerHTML=action.relay?G('☄ Sample hunt · switch to classic','☄ 彗星採樣・切換自由拼字'):G('☆ Classic · switch to sample hunt','☆ 自由拼字・切換彗星採樣');
    modeSwitch.setAttribute('aria-pressed',String(Boolean(action.relay)));
    modeSwitch.onclick=()=>{
      if(action.picked.length)return;
      g.state.relayPreference=!action.relay;
      g.state.action=starChart(w.word,g.state.relayPreference);
      saving(g);draw(g);
    };
    host.querySelector('.sm-type').hidden=Boolean(action.relay);
    const note = host.querySelector('[data-spell-note]');
    const slotHost = host.querySelector('[data-slots]');
    const starBtns = [...host.querySelectorAll('[data-index]')];
    if(action.relay)starBtns.forEach((btn,i)=>{
      const badge=document.createElement('small');badge.className='sm-orbit';
      badge.textContent=(action.orbits[i]?'☾':'☀')+(action.samples[i]?'◆':'');
      btn.dataset.orbit=String(action.orbits[i]);btn.append(badge);
      labelNode(btn,btn.dataset.letter+' · '+(action.orbits[i]?'Moon':'Sun')+(action.samples[i]?' · sample':''),btn.dataset.letter+'・'+(action.orbits[i]?'月亮':'太陽')+(action.samples[i]?'・樣本':''));
    });
    const undo = host.querySelector('[data-undo]');
    const hint = host.querySelector('[data-hint]');
    const pool = host.querySelector('.sm-starpool');
    const routeLine = pool.querySelector('polyline');
    function updateStarPath() {
      if (!pool.isConnected) return;
      const origin = pool.getBoundingClientRect();
      const points = action.picked.map(idx => {
        const rect = starBtns[idx].getBoundingClientRect();
        return [rect.left + rect.width / 2 - origin.left, rect.top + rect.height / 2 - origin.top].join(',');
      });
      routeLine.setAttribute('points', points.join(' '));
    }
    let starView=null, observer=null, completionTimer=0;
    const endFlight=host.querySelector('[data-flight-end]'),relaunch=host.querySelector('[data-relaunch]');
    relaunch.onclick=()=>{
      action.recovering=false;note.textContent='';
      listen(w.word,false,host.closest('.sm-mission'));renderSpelling();
      starBtns.find(b=>!b.disabled)?.focus({preventScroll:true});
    };
    const viewState=()=>({picked:action.picked,hintIndices:action.hint?starBtns.filter(b=>!b.disabled&&b.dataset.letter===target[action.picked.length]).map(b=>+b.dataset.index):[]});
    function renderSpelling() {
      const n = action.picked.length;
      modeSwitch.disabled=n>0;
      if(action.relay){
        const samples=action.picked.filter(i=>action.samples[i]).length,charge=chargeAfter(action,action.picked);
        const meter='●'.repeat(charge)+'○'.repeat(2-charge);
        energy.innerHTML=G('Power '+meter+' · ◆ '+samples+'/2','電量 '+meter+' ・ ◆ '+samples+'/2');
      }
      let at = 0;
      slotHost.innerHTML = w.word.split(' ').map(segment => {
        const blanks = [...segment].map(letter => {
          const j = at++;
          const filled = j < n;
          return '<span aria-hidden="true" class="sm-slot' + (filled ? ' sm-filled' : j === n ? ' sm-current' : '') + '">' + (filled ? esc(letter) : '·') + '</span>';
        }).join('');
        return '<span class="sm-slot-word">' + blanks + '</span>';
      }).join('<span class="sm-word-space" ' + aria('Space','空格') + '></span>');
      const collected=action.picked.map(i=>action.pool[i]).join(' ');
      labelNode(slotHost,n+' of '+target.length+' letters collected. '+collected,'已連起 '+n+' / '+target.length+' 個字母。'+collected);
      starBtns.forEach(btn => {
        btn.disabled = Boolean(action.recovering) || action.picked.includes(+btn.dataset.index) || n === target.length;
        btn.classList.toggle('sm-last-star', action.picked.length > 0 && Number(btn.dataset.index) === action.picked.at(-1));
        btn.classList.toggle('sm-star-hint', action.hint && btn.dataset.letter === target[n] && !btn.disabled);
      });
      relaunch.hidden=!action.recovering;undo.disabled = n === 0||action.recovering;hint.disabled=n===target.length||action.recovering;endFlight.hidden=n!==target.length;
      if (starView) starView.update(viewState());else updateStarPath();
      saving(g);
    }
    function finishSpelling() {
      if (active !== g || g.state.stage !== 'act') return;
      if(action.relay){
        g.state.sampleLog||={};
        const count=action.picked.filter(i=>action.samples[i]).length;
        g.state.sampleLog[w.word]=Math.max(g.state.sampleLog[w.word]||0,count);
      }
      api().effect('correct');
      actionWon(g);
    }
    function landSpelling() {
      if(action.relay){
        const count=action.picked.filter(i=>action.samples[i]).length;
        setText(note,count===2?'Both comet samples aboard! Call base.':'Word complete! Call base now, or undo to collect both samples.',count===2?'兩顆彗星樣本都到手了！可以向基地回報。':'拼字完成！直接向基地回報，或退回去找兩顆樣本。');
        endFlight.hidden=false;endFlight.onclick=finishSpelling;return;
      }
      if (!starView || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return finishSpelling();
      if (completionTimer) return;
      hint.disabled=true;undo.disabled=true;
      endFlight.hidden=false;endFlight.onclick=finishSpelling;
      completionTimer=setTimeout(finishSpelling,720);
    }
    starBtns.forEach(btn => btn.onclick = () => {
      const n = action.picked.length;
      if (btn.dataset.letter !== target[n]) {
        api().effect('wrong');
        markMistake(g);
        // Keep completed three-letter stretches. Stop the current swipe at the wrong turn.
        action.picked.length=n-n%3;action.hint=false;action.recovering=true;
        setText(note,'Off course. Your last checkpoint is saved. Listen, then trace this part again.','這個字母接不上。已保留上一個存檔點，重聽後再飛這一段。');
        renderSpelling();relaunch.focus({preventScroll:true});
        return;
      }
      const id=Number(btn.dataset.index);
      if(action.relay&&chargeAfter(action,[...action.picked,id])<0){
        api().effect('wrong');
        setText(note,'Battery empty. Cross to the other orbit, or undo a jump.','電量用完了。跳去另一個軌道，或退回一顆星改路線。');return;
      }
      action.picked.push(id);
      action.hint = false;
      note.textContent = '';
      renderSpelling();
      if (action.picked.length === target.length) landSpelling();
    });
    // Tap controls and a continuous finger stroke share the same letter validation.
    const field=host.querySelector('.sm-star-frame');
    let stroke=null,swallow=false;
    function starUnder(x,y){
      const exact=document.elementFromPoint(x,y)?.closest('[data-letter]');
      if(exact&&field.contains(exact))return exact;
      return starBtns.find(b=>{const r=b.getBoundingClientRect();return Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)<=Math.min(r.width,r.height)*.47;});
    }
    field.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      swallow=false;stroke={id:e.pointerId,x:e.clientX,y:e.clientY,first:starUnder(e.clientX,e.clientY),last:null,drag:false};
    },true);
    field.addEventListener('pointermove',e=>{
      if(!stroke||e.pointerId!==stroke.id)return;
      function collect(b){if(b&&b!==stroke.last&&!b.disabled)b.click();stroke.last=b;}
      if(!stroke.drag){
        if(Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)<8)return;
        stroke.drag=true;field.setPointerCapture(e.pointerId);collect(stroke.first);
      }
      collect(starUnder(e.clientX,e.clientY));
    },true);
    function endStroke(e){
      if(stroke?.id!==e.pointerId)return;
      swallow=stroke.drag;if(stroke.drag)e.stopPropagation();stroke=null;
    }
    field.addEventListener('pointerup',endStroke,true);
    field.addEventListener('pointercancel',endStroke,true);
    field.addEventListener('click',e=>{if(swallow&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation();swallow=false;}},true);
    undo.onclick = () => {
      action.picked.pop();
      action.hint = false;
      setText(note,'One star removed.','已退回一顆星。');
      renderSpelling();
    };
    hint.onclick = () => {
      action.hint = true;
      markMistake(g);
      const letter=target[action.picked.length];
      setText(note,'Find the glowing star with the letter '+letter+'.','下一個字母是 '+letter+'，找找亮起來的星星。');
      renderSpelling();
    };
    host.querySelector('.sm-type').onsubmit = e => {
      e.preventDefault();
      const input = host.querySelector('[data-answer-input]');
      if (!input.value.trim()) {
        setText(note,'Listen to the word, then type it here.','聽完單字後，輸入完整拼字。');
        input.focus();
      } else if (!action.relay && normalize(input.value) === text) {
        finishSpelling();
      } else {
        api().effect('wrong');
        markMistake(g);
        if (w.word.includes(' ')) setText(note,'Check the letters and the spaces between the words.','檢查每個詞的字母和中間的空格，再試一次。');
        else setText(note,'Listen slowly and check your letters.','還差一點。試著慢速聽一遍，再檢查拼字。');
        input.focus();
      }
    };
    const stage=host.querySelector('[data-flight-view="spelling"]');
    starView=window.Flight3D?.spelling(stage,{letters:action.pool,state:viewState(),buttons:starBtns,onPick:i=>starBtns[i]?.click()});
    if (starView) stage.parentElement.classList.add('sm-3d');
    else {
      stage.hidden=true;
      if (window.ResizeObserver) {observer=new ResizeObserver(updateStarPath);observer.observe(pool);}
    }
    g.dispose=()=>{clearTimeout(completionTimer);observer?.disconnect();starView?.dispose();};
    renderSpelling();
    if(action.picked.length===target.length)landSpelling();
    else listen(w.word,false,host.closest('.sm-mission'));
  }

  const coreInstructions = [...Object.values(descriptors).map(d=>d.instruction),recallInstruction];
  const guideLines = [...new Set([
    ...coreInstructions,
    ...window.WORDS.flatMap(w=>[w.sceneEn,w.definition])
  ])];
  window.Missions = {
    show, leave, practice,
    instructions: coreInstructions, guideLines
  };
})();
