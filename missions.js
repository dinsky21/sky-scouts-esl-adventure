(() => {
  'use strict';

  const descriptors = {
    social: { title: ['Cargo Flight','飛行補給線'], subject:['Social Studies','社會'], instruction:'Fly to the destination and deliver the cargo.' },
    reading: { title: ['Story Adventures','故事冒險'], subject:['Reading','閱讀'], instruction:'Read the story and direct the action.' },
    science: { title: ['Habitat Rescue','生態救援隊'], subject:['Science','自然'], instruction:'Explore the habitat and complete the experiment.' },
    spelling: { title: ['Star Speller','星光拼字航線'], subject:['Spelling','拼字'], instruction:'Listen to the word and collect the letters in order.' }
  };
  const recallInstruction = 'Listen and find the word that fits the scene.';
  const chapterSize = 5;
  const deliveryOrders = {
    license: {
      store:['License Office','證件室'], cargo:['flight permit','許可證'], dock:['Control Tower','塔台'],
      order:['The tower needs proof that the pilot may fly. Take the permit to the tower crew.','塔台要確認飛行員已取得飛行許可，將簽發的證件交給管制員。']
    },
    flight: {
      store:['Airport','航空站'], cargo:['flight log','航班紀錄'], dock:['Air Museum','飛行博物館'],
      order:['Our trip through the sky is over. Take the log to the place that keeps stories of old planes.','今天的空中旅程結束了，將航班紀錄交給典藏飛行歷史的地方。']
    },
    pilot: {
      store:['Uniform Shop','制服倉庫'], cargo:['flying cap','飛行帽'], dock:['Cockpit','駕駛艙'],
      order:['The plane is ready. Take the cap to the person at the controls.','飛機即將起飛，把帽子送給坐在操縱桿前、負責駕駛的人。']
    },
    property: {
      store:['Town Hall','鎮公所'], cargo:['boat tag','所有權標籤'], dock:['Boat Yard','船塢'],
      order:['The rescue boat belongs to the town. Take its new tag to the place where people fix boats.','鎮上的救援船剛修好，把代表這艘船屬於小鎮的標籤交給修船的人。']
    },
    guardian: {
      store:['School','學校'], cargo:['trip form','出遊同意書'], dock:['Family Home','監護人之家'],
      order:['A child is going on a trip. Take the form to the adult who cares for the child and can sign it.','小隊員想參加出遊，將表格交給負責照顧他、能簽名同意的大人。']
    },
    map: {
      store:['Map Shop','製圖室'], cargo:['trail map','步道圖'], dock:['Trail Start','登山口'],
      order:['Hikers need a drawing of the paths and rivers. Take it to the start of the trail.','登山隊準備上山。他們需要一張畫出步道與河流位置的圖來找路。']
    },
    location: {
      store:['Rescue Center','救援中心'], cargo:['camp coordinates','營地座標'], dock:['Search Station','搜救站'],
      order:['A search team needs to find the camp. Take the coordinates to their station.','搜救員正在找營地。把標示營地所在位置的座標交到他們的站點。']
    },
    landforms: {
      store:['Survey Station','測量站'], cargo:['hill and valley models','山谷與丘陵模型'], dock:['Landform Museum','地形館'],
      order:['These models show the shapes of the land. Take them to the museum with hills and valleys.','要展出不同的天然地表形狀。把山谷和丘陵模型運到收藏地形的展館。']
    }
  };
  const landmarks = [['Pine Woods','松林'],['Lighthouse','燈塔'],['Windmill','風車村'],['Valley','溪谷'],['Orchard','果園'],['Lake','水庫'],['Harbor','港口'],['Hilltop','山頂']];
  const columns = 'ABC';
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
  const coord = i => columns[i % 3] + (Math.floor(i / 3) + 1);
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
  function wordPanel(w) {
    const mobile = window.matchMedia('(max-width:760px)').matches;
    return '<aside class="sm-word-card"><div class="sm-definition-title"><div><span class="sm-label">' + G('Word card','飛行詞卡') + '</span><h2 lang="en">' + esc(w.word) + '</h2></div>' +
      '<span class="sm-meaning zh-guide" lang="zh-Hant">' + esc(w.zh) + '</span></div>' +
      '<div class="sm-audio-group sm-word-audio">' + audioButton(w.word,'Hear word','聽發音') + audioButton(w.word,'Slow','慢速',true) + micButton() + '</div>' +
      '<details class="sm-word-details"' + (mobile ? '' : ' open') + '><summary>' + G('Meaning and example','英文解釋與例句') + '</summary><p lang="en">' + esc(w.definition) + '</p>' +
      '<div class="sm-example"><span class="sm-label">' + G('Example','例句') + '</span><p lang="en">' + esc(w.example) + '</p>' + audioButton(w.example,'Hear example','聽例句') + '</div></details></aside>';
  }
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
    else if (g.id === 'spelling') spelling(g,w,zone);
    else {
      zone.innerHTML = '<div class="sm-mission-layout"><div class="sm-gamepane"></div>' + wordPanel(w) + '</div>';
      const p = zone.querySelector('.sm-gamepane');
      const saveAction = value => {
        if (g !== active || g.state.stage !== 'act' || wFor(g)?.word !== w.word) return;
        g.state.action = value;
        saving(g);
      };
      if (g.id === 'social') {
        if (['equator','continent','globe'].includes(w.word) && window.GlobeFlight) {
          g.dispose = window.GlobeFlight.mount(p,w,() => actionWon(g),() => markMistake(g),{value:s.action,save:saveAction});
        } else flight(g,w,p);
      } else {
        const scene=window.SkyScenes.render(g.id,w,p,() => actionWon(g),() => markMistake(g),s.action,saveAction);
        g.dispose=typeof scene==='function'?scene:()=>window.SkyScenes.leave?.();
      }
    }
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
    if(g.id==='reading'){
      const word=wFor(g).word;sky().award('reading',word);
      if(g.state.mode==='review')g.state.mistakes=g.state.mistakes.filter(v=>v!==word);
      g.state.stage='log';next(g);return;
    }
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

  function courierLines(word) {
    const order=deliveryOrders[word];
    const pickup=seedOf(word)%9;
    return {
      pickup:['Fly to ' + coord(pickup) + '. Pick up the ' + order.cargo[0] + ' at the ' + order.store[0] + '.', '先飛往 ' + coord(pickup) + ' 的' + order.store[1] + '，領取「' + order.cargo[1] + '」。'],
      drop:order.order,
      done:['Cargo delivered! Send a word back to base.', '貨物已送到' + order.dock[1] + '。向基地回報你學會的單字。']
    };
  }
  function flight(g,w,host) {
    const seed = seedOf(w.word);
    const order = deliveryOrders[w.word];
    const pickup = seed % 9;
    const drop = (pickup + 1 + (seed % 7)) % 9;
    const start = (drop + 1) % 9 === pickup ? (drop + 2) % 9 : (drop + 1) % 9;
    let action = g.state.action;
    if (!action || action.word !== w.word) {
      action = {word:w.word,position:start, carrying:false, delivered:false,trail:[start]};
      g.state.action = action;
    }
    const sites = Array.from({length:9}, (_,i) => landmarks[(i + seed % 7) % landmarks.length]);
    sites[pickup] = order.store;
    sites[drop] = order.dock;
    sites[start] = ['Airfield','起降場'];
    if(sites[0]===sites[8])sites[8]=['Beach','沙灘'];
    const orders = courierLines(w.word);
    const tileNames = ['wood','mount','water','wood','plain','mount','water','plain','wood'];
    const directions=[['up','↑','Fly up','向上飛'],['left','←','Fly left','向左飛'],['right','→','Fly right','向右飛'],['down','↓','Fly down','向下飛']];
    host.innerHTML = panelTitle('Map delivery','座標補給任務',audioButton(descriptors.social.instruction,'Hear directions','聽指令')) +
      '<div class="sm-order"><div class="sm-instructions"><span class="sm-label">' + G('Cargo order','貨運單') + '</span><p data-order></p>' +
      '<div class="sm-order-audio"><button type="button" class="sm-audio" data-order-voice data-say>' + icon('volume',15) + copy('Hear order','聽貨運單') + '</button><button type="button" class="sm-audio sm-coordinates" data-say></button></div></div>' +
      '<span class="sm-crate">' + icon('flag',16) + copy(...order.cargo) + '</span></div>' +
      '<div class="sm-flight-frame"><div class="sm-flight-stage" data-flight-view="cargo"></div><div class="sm-mapwrap"><div class="sm-map-axis sm-map-cols" aria-hidden="true"><span>A</span><span>B</span><span>C</span></div>' +
      '<div class="sm-map-axis sm-map-rows" aria-hidden="true"><span>1</span><span>2</span><span>3</span></div>' +
      '<div class="sm-board" role="group" ' + aria('Flight map. Columns A to C, rows 1 to 3. Tap a square or use the arrow keys.','飛行地圖，A 到 C 欄，第 1 到 3 列；點選方格或使用方向鍵移動。') + '>' +
      sites.map((name,i) => '<button type="button" data-cell="' + coord(i) + '" class="sm-cell sm-terrain-' + tileNames[(i+seed%3)%9] + '" ' + aria(coord(i)+' '+name[0],coord(i)+' '+name[1]) + '><span class="sm-topo" aria-hidden="true"></span><span class="sm-site">' + G(...name) + '</span></button>').join('') +
      '<div class="sm-aircraft" aria-hidden="true">' + (arts().hero ? '<img src="' + esc(arts().hero) + '" alt="">' : '<span>✈</span>') + '</div></div></div></div>' +
      '<div class="sm-dock"><div class="sm-compass" role="group" ' + aria('Flight controls','飛行方向') + '>' +
      directions.map(([dir,glyph,en,zh]) => '<button type="button" data-dir="'+dir+'" '+aria(en,zh)+'>'+glyph+'</button>').join('') + '<span class="sm-center" aria-hidden="true">✥</span></div>' +
      '<div class="sm-cargo"><span class="sm-gps" data-pos></span><button type="button" class="sm-primary" data-deliver></button></div></div>' +
      '<p class="sm-map-help">' + G('Tap a square or press an arrow to fly. Land there to pick up or drop off cargo.','點地圖或按方向鍵移動，抵達後再取件或交貨。') + '</p><p class="sm-inline-feedback" data-flight-feedback aria-live="polite"></p>';
    const cells = [...host.querySelectorAll('[data-cell]')];
    const board = host.querySelector('.sm-board');
    const aircraft = host.querySelector('.sm-aircraft');
    const note = host.querySelector('[data-flight-feedback]');
    const deliver = host.querySelector('[data-deliver]');
    const directionButtons = [...host.querySelectorAll('[data-dir]')];
    let flightView=null;
    function update() {
      const i = action.position;
      aircraft.style.setProperty('--flight-x', String(i % 3));
      aircraft.style.setProperty('--flight-y', String(Math.floor(i / 3)));
      setText(host.querySelector('[data-pos]'),'At '+coord(i)+' · '+sites[i][0],'目前座標 '+coord(i)+' · '+sites[i][1]);
      const message = action.delivered ? orders.done : action.carrying ? orders.drop : orders.pickup;
      setText(host.querySelector('[data-order]'),...message);
      host.querySelector('[data-order-voice]').dataset.say=message[0];
      const coordinates = host.querySelector('.sm-coordinates');
      coordinates.dataset.say = 'Fly to ' + coord(action.carrying ? drop : pickup) + '.';
      coordinates.hidden = action.delivered;
      coordinates.innerHTML = icon('volume',15) + (action.carrying ? copy('Coordinate hint','需要座標提示') : copy('Hear coordinates','聽塔台座標'));
      deliver.innerHTML = action.delivered ? copy('Call base →','向基地回報 →') : action.carrying ? copy('Drop off here','在此交貨') : copy('Pick up here','在此取件');
      cells.forEach((btn,index) => {
        btn.classList.toggle('sm-present',index === i);
        btn.classList.toggle('sm-visited',action.trail.includes(index));
        btn.classList.toggle('sm-pickup',index === pickup && !action.carrying);
        btn.setAttribute('aria-current',String(index === i));
        btn.disabled = action.delivered;
      });
      directionButtons.forEach(btn => {
        const dir = btn.dataset.dir;
        const edge = (dir==='left' && i%3===0) || (dir==='right' && i%3===2) || (dir==='up' && i<3) || (dir==='down' && i>5);
        btn.disabled = action.delivered || edge;
      });
      saving(g);
      flightView?.update(action);
    }
    let stopCourse=null;
    function move(to) {
      if (action.delivered || to===action.position || to<0 || to>8)return;
      listen("Fly to "+coord(to)+".",false,host.closest(".sm-mission"));
      stopCourse=SkySimulator.open(sites[to],seed+to,()=>arrive(to),null,w.word);
    }
    function arrive(to) {
      if (action.delivered || to < 0 || to > 8) return;
      action.position = to;
      action.trail = [...new Set([...action.trail,to])];
      note.textContent = '';
      update();
    }
    const offsets = {up:-3,down:3,left:-1,right:1};
    function steer(dir) {
      const btn = directionButtons.find(k => k.dataset.dir === dir);
      if (btn && !btn.disabled) move(action.position + offsets[dir]);
    }
    cells.forEach((btn,i) => btn.onclick = () => move(i));
    directionButtons.forEach(btn => btn.onclick = () => steer(btn.dataset.dir));
    host.addEventListener('keydown', e => {
      const dir = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down' }[e.key];
      if (dir && (board.contains(e.target) || e.target.closest('.sm-compass'))) {
        e.preventDefault();
        steer(dir);
      }
    });
    deliver.onclick = () => {
      if (action.delivered) return actionWon(g);
      const expected = action.carrying ? drop : pickup;
      if (action.position !== expected) {
        api().effect('wrong');
        markMistake(g);
        const hint = action.carrying ?
          ['You are at the ' + sites[action.position][0] + '. Read the order. Who needs this cargo?', '這裡是' + sites[action.position][1] + '。讀讀貨運單，找出需要這件貨物的地點。'] :
          ['Look for column ' + columns[pickup%3] + ', then row ' + (Math.floor(pickup/3)+1) + '. Pick up the cargo there.', '取件地點是 '+coord(pickup)+'。先找 '+columns[pickup%3]+' 欄，再找第 '+(Math.floor(pickup/3)+1)+' 列。'];
        setText(note,...hint);
        return;
      }
      api().effect('correct');
      if (action.carrying) {
        action.delivered = true;
        setText(note,'Nice landing! The '+order.dock[0]+' got the '+order.cargo[0]+'.','成功降落！'+order.dock[1]+'已簽收「'+order.cargo[1]+'」。');
      } else {
        action.carrying = true;
        setText(note,'Cargo on board! Check your next order.','已裝載貨物。讀取新指令，飛往收件地點。');
      }
      update();
      listen(action.delivered ? orders.done[0] : orders.drop[0],false,host.closest('.sm-mission'));
    };
    const stage=host.querySelector('[data-flight-view="cargo"]');
    flightView=window.Flight3D?.cargo(stage,{sites,pickup,drop,start,state:action,buttons:cells,onMove:move});
    if (flightView) {
      stage.parentElement.classList.add('sm-3d');
      
    } else stage.hidden=true;
    g.dispose=()=>{stopCourse?.();flightView?.dispose();};
    update();
    if (!action.carrying) listen(orders.pickup[0],false,host.closest('.sm-mission'));
  }

  function spelling(g,w,host) {
    const text = w.word.toLowerCase();
    const target = [...w.word.replace(/ /g,'')];
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    let action = g.state.action;
    if (!action || action.word !== w.word) {
      const extras = rand([...letters].filter(ch => !text.includes(ch))).slice(0, target.length >= 9 ? 1 : 2);
      action = {word:w.word, pool:rand([...target, ...extras]), picked:[], hint:false};
      g.state.action = action;
      saving(g);
    }
    // Preserve progress from earlier sessions that displayed all star letters in lowercase.
    if (w.word === 'Arctic' && !action.pool.includes('A') && action.pool.includes('a')) {
      action.pool[action.pool.indexOf('a')] = 'A';
    }
    host.innerHTML = '<div class="sm-spell-layout"><div class="sm-spell-panel">' + panelTitle('Connect the stars','連起單字星座',audioButton(descriptors.spelling.instruction,'Hear directions','聽指令')) +
      '<div class="sm-stars"><div class="sm-spell-hint"><span class="sm-label">' + G('Word clue','無線電線索') + '</span><p>' + G(w.definition,w.zh) + '</p></div><div class="sm-slots" role="group" ' + aria('Letters collected','已排列的字母') + ' data-slots></div>' +
      '<div class="sm-star-frame"><div class="sm-flight-stage" data-flight-view="spelling"></div><div class="sm-starpool" role="group" ' + aria('Letter stars','選取字母星星') + '><svg class="sm-constellation" aria-hidden="true"><polyline fill="none" stroke="#f8d77a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 3"></polyline></svg>' +
      action.pool.map((c,i) => '<button type="button" class="sm-star" data-letter="' + esc(c) + '" data-index="' + i + '" ' + aria('Letter '+c,'字母 '+c) + '><span>' + esc(c) + '</span></button>').join('') + '</div></div></div>' +
      '<p class="sm-map-help">' + G('Trace a path through the letter stars, or tap them in order.','用手指依序劃過字母星星，也可以逐顆點選。') + '</p>' +
      '<div class="sm-spell-tools"><button type="button" class="sm-secondary" data-undo>↶ ' + copy('Undo','退回一顆') + '</button><button type="button" class="sm-secondary" data-hint>' + copy('Letter hint','看字母提示') + '</button>' + audioButton(w.definition,'Hear clue','聽英文線索') + '</div><p class="sm-inline-feedback" aria-live="polite" data-spell-note></p><button type="button" class="sm-primary" data-flight-end hidden>' + copy('Call base →','向基地回報 →') + '</button>' +
      '<form class="sm-type"><label for="sm-spelling-entry">' + G('Or type the word','也可以直接輸入英文') + '</label><div><input type="text" id="sm-spelling-entry" lang="en" data-answer-input autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit" class="sm-secondary" data-submit-spelling>' + copy('Check','確認') + '</button></div></form></div>' +
      '<aside class="sm-word-card sm-spell-radio"><span class="sm-label">' + G('Radio','聽力接收器') + '</span><h2>' + G('Listen and spell','聽音找星') + '</h2><p>' + G('Listen to the word. Then join the letter stars.','先聽一遍，再把散落的字母星星連起來。') + '</p><div class="sm-listen-panel">' +
      audioButton(w.word,'Hear word','播放單字',false,'sm-big-audio') + audioButton(w.word,'Slow','慢速播放',true) + '</div><p class="sm-small-note">' + G('Practice the 32 words on your exam list.','這條航線只練習指定的 32 個考試單字。') + '</p></aside></div>';
    const note = host.querySelector('[data-spell-note]');
    const slotHost = host.querySelector('[data-slots]');
    const starBtns = [...host.querySelectorAll('[data-index]')];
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
    const endFlight=host.querySelector('[data-flight-end]');
    const viewState=()=>({picked:action.picked,hintIndices:action.hint?starBtns.filter(b=>!b.disabled&&b.dataset.letter===target[action.picked.length]).map(b=>+b.dataset.index):[]});
    function renderSpelling() {
      const n = action.picked.length;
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
        btn.disabled = action.picked.includes(+btn.dataset.index) || n === target.length;
        btn.classList.toggle('sm-last-star', action.picked.length > 0 && Number(btn.dataset.index) === action.picked.at(-1));
        btn.classList.toggle('sm-star-hint', action.hint && btn.dataset.letter === target[n] && !btn.disabled);
      });
      undo.disabled = n === 0;
      if (starView) starView.update(viewState());else updateStarPath();
      saving(g);
    }
    function finishSpelling() {
      if (active !== g || g.state.stage !== 'act') return;
      api().effect('correct');
      actionWon(g);
    }
    function landSpelling() {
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
        setText(note,'Try another star. Listen again or tap Letter hint.','這顆星無法接上。再聽一次單字，或打開字母提示。');
        return;
      }
      action.picked.push(+btn.dataset.index);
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
      } else if (normalize(input.value) === text) {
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
    ...Object.keys(deliveryOrders).flatMap(key => Object.values(courierLines(key)).map(pair=>pair[0])),
    ...Array.from({length:9},(_,i)=>'Fly to '+coord(i)+'.'),
    ...window.WORDS.flatMap(w=>[w.sceneEn,w.definition])
  ])];
  window.Missions = {
    show, leave, practice,
    instructions: coreInstructions, guideLines
  };
})();
