(() => {
  'use strict';
  // Mechanic references: Free Simon (https://freesimon.org/), Memozor (https://www.memozor.com/memory-games/for-kids),
  // Google Morse (https://morse.withgoogle.com/learn/), and Ableton Learning Music (https://learningmusic.ableton.com/).
  // The circuit and tape controls draw on Net (https://www.chiark.greenend.org.uk/~sgtatham/puzzles/js/net.html)
  // and BeepBox (https://www.beepbox.co/). Each game uses this app's original tasks and local English audio.

  const soundGame = (id,en,zh,icon,helpEn,helpZh,start) =>
    window.Arcade.add({id,title:[en,zh],area:'sound',icon,help:[helpEn,helpZh],start});
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button = (id,label,cls='',attrs='') => '<button type="button" class="sa-btn '+cls+'" data-sa="'+id+'" '+attrs+'>'+label+'</button>';
  const q = (el,sel)=>el.querySelector(sel);
  const p = (g,en,zh)=>g.pair(en,zh);
  const text = (g,en,zh)=>'<span class="sa-copy">'+p(g,en,zh)+'</span>';
  const listen = (g,label='Hear word',zh='聽單字')=>button('word','🔊 '+text(g,label,zh),'sa-listen');
  function board(g,theme,body) {
    const root=document.createElement('section');
    root.className='sa-board sa-'+theme;root.innerHTML=body;
    g.stage.replaceChildren(root);return root;
  }
  function actions(g,root,callback) {
    g.on(root,'click',event=>{
      const b=event.target.closest('[data-sa]');
      if (!b || !root.contains(b) || b.disabled || root.dataset.won) return;
      if (b.dataset.sa==='word') {g.speak(g.word.word);return;}
      callback(b.dataset.sa,b);
    });
  }
  function win(g,root) {
    if(root.dataset.won || !g.alive())return;
    root.dataset.won='1';g.win();
  }
  const rivals=(g,n)=>g.shuffle(g.words.filter(w=>w.word!==g.word.word)).slice(0,n);
  const focused=(g)=>'<div class="sa-focus"><strong lang="en">'+esc(g.word.word)+'</strong>'+listen(g)+'</div>';
  const terms=(g,n)=>g.shuffle([g.word,...rivals(g,n-1)]);
  const letters=['A','B','C','D'];
  let audio;
  function tone(hz,seconds=.12,type='sine') {
    if(document.hidden)return;
    try {
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine)return;
      audio ||= new Engine();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const start=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain();
      o.type=type;o.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.11,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+seconds);
      o.connect(gain);gain.connect(audio.destination);
      o.onended=()=>{o.disconnect();gain.disconnect();};o.start(start);o.stop(start+seconds+.01);
    } catch { /* Buttons and lights also give feedback. */ }
  }
  // Every queued clip belongs to this round; changing a loop or leaving invalidates its sequence.
  function player(g) {
    let ticket=0,usingAudio=false,timeout=0,wake=null;
    const pause=ms=>new Promise(resolve=>{wake=resolve;timeout=setTimeout(()=>{wake=null;resolve();},ms);});
    function stop(){
      ++ticket;clearTimeout(timeout);if(wake){wake();wake=null;}
      if(usingAudio)window.Radio?.stopSpeech?.();usingAudio=false;
    }
    async function play(items,onItem,onEnd) {
      stop();const now=ticket;
      for(let i=0;i<items.length;i++){
        if(now!==ticket||!g.alive())return;
        onItem(i);usingAudio=true;
        let heard=false;
        try{if(!items[i]){usingAudio=false;await pause(460);heard=true;}
          else if(window.Radio?.speakToEnd)heard=await window.Radio.speakToEnd(items[i]);
          else{g.speak(items[i]);await pause(1000);heard=true;}}catch{}
        if(now!==ticket||!g.alive())return;
        usingAudio=false;await pause(heard?190:850);
      }
      if(now===ticket&&g.alive())onEnd?.();
    }
    return {play,stop};
  }

  const counts={
    decide:[2],different:[2,3],friendship:[2],glance:[1],proper:[2],relationship:[4],stare:[1],trade:[1],
    believe:[2],delicious:[3],feast:[1],fond:[1],lesson:[2],remarkable:[4],snatch:[1],story:[2],
    bury:[2],escape:[2],habitat:[3],journey:[2],nature:[2],peek:[1],restless:[2],spy:[1],
    adult:[2],alive:[2],cover:[2],fur:[1],giant:[2],groom:[1],mammal:[2],offspring:[2]
  };
  const stressAt={decide:2,relationship:2,believe:2,delicious:2,remarkable:2,escape:2,adult:2,alive:2};
  // One native pronunciation can support two legitimate US syllable counts for "different".
  const syllables={
    decide:'de·cide',different:'dif·frent',friendship:'friend·ship',glance:'glance',proper:'prop·er',relationship:'re·la·tion·ship',
    stare:'stare',trade:'trade',believe:'be·lieve',delicious:'de·li·cious',feast:'feast',fond:'fond',lesson:'les·son',
    remarkable:'re·mark·a·ble',snatch:'snatch',story:'sto·ry',bury:'bur·y',escape:'es·cape',habitat:'hab·i·tat',
    journey:'jour·ney',nature:'na·ture',peek:'peek',restless:'rest·less',spy:'spy',adult:'a·dult',alive:'a·live',
    cover:'cov·er',fur:'fur',giant:'gi·ant',groom:'groom',mammal:'mam·mal',offspring:'off·spring'
  };
  function spokenParts(w){
    const heavy=stressAt[w]||1;
    if(w==='different')return 'DIF · fer · ent / DIF · frənt';
    return syllables[w].split('·').map((part,i)=>i+1===heavy?part.toUpperCase():part).join(' · ');
  }
  function scene(w,positive=true){
    const lines=window.AirmailScenes?.[w.word];
    return lines?.[positive?0:1]||[w.sceneEn,w.scene];
  }
  // Score one syllable per pulse. Rhythm previews pay attention to scene changes and tab visibility.
  function beatPlayer(g){
    let timers=[];
    function stop(){timers.forEach(clearTimeout);timers=[];}
    function play(pattern,action,done,interval=440){
      stop();
      pattern.forEach((v,i)=>{timers.push(setTimeout(()=>{if(g.alive()&&!document.hidden)action(v,i);},i*interval));});
      timers.push(setTimeout(()=>{if(g.alive())done?.();},pattern.length*interval));
    }
    g.on(document,'visibilitychange',()=>{if(document.hidden)stop();});return {play,stop};
  }
  soundGame('sa-drums','Syllable Drums','音節鼓手','🥁',
    'Build a drum part for each word. Give the stressed syllable a bass beat and the others light taps.',
    '替單字編鼓譜。重讀音節敲大鼓，其他音節敲小鼓。',g=>{
    const other=rivals(g,g.words.length).find(w=>counts[w.word][0]>1),score=[g.word];
    if(g.round>1&&other)score.push(other);
    let take=0,beats=[];const metronome=beatPlayer(g);
    const root=board(g,'drums','<div class="sa-focus"></div><div class="sa-instrument"><div class="sa-lights" aria-live="polite"></div><div class="sa-drumkit">'+
      button('bass','<b>●</b>'+p(g,'Bass','大鼓'),'sa-drum')+button('tap','<b>·</b>'+p(g,'Light tap','小鼓'),'sa-drum sa-rim')+'</div></div><div class="sa-row">'+
      button('model','🔊 '+p(g,'Hear slowly','聽慢速發音'))+button('play','▶ '+p(g,'My take','聽我的鼓譜'))+
      button('undo','↶ '+p(g,'Undo beat','刪除一拍'))+button('check',p(g,'Record take','確認這段'),'sa-primary')+'</div>');
    const current=()=>score[take];
    function paint(){
      q(root,'.sa-focus').innerHTML='<strong>'+esc(current().word)+'</strong><span>'+p(g,'Take '+(take+1)+' / '+score.length,'第 '+(take+1)+' / '+score.length+' 段')+'</span>'+button('hear','🔊 '+p(g,'Pronunciation','聽發音'));
      q(root,'.sa-pron-parts').textContent=spokenParts(current().word);
      q(root,'.sa-lights').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(beats[i]?'on '+beats[i]:'')+'"></i>').join('')+'<b>'+beats.length+'</b>';
    }
    function sound(type){tone(type==='bass'?100:340,type==='bass'?.25:.12,'triangle');}
    function audition(arr){metronome.play(arr,(v,i)=>{sound(v);q(root,'.sa-meter').textContent=(i+1)+' '+(v==='bass'?'●':'·');},()=>{q(root,'.sa-meter').textContent='';});}
    q(root,'.sa-instrument').insertAdjacentHTML('beforeend','<output class="sa-meter" aria-live="off"></output>');
    root.insertAdjacentHTML('beforeend','<details class="sa-script"><summary>'+p(g,'Read the word in syllables','看音節與重音')+'</summary><p class="sa-pron-parts" lang="en"></p></details>');
    paint();actions(g,root,act=>{
      const w=current().word,allowed=counts[w],heavy=stressAt[w]||1;
      if(act==='hear'){g.speak(w);return;}
      if(act==='model'){metronome.stop();window.Radio?.speak(w,true);return;}
      if(act==='play'){if(beats.length)audition(beats);return;}
      metronome.stop();q(root,'.sa-meter').textContent='';
      if(act==='bass'||act==='tap'){if(beats.length<6){beats.push(act);sound(act);}paint();return;}
      if(act==='undo'){beats.pop();paint();return;}
      if(act!=='check')return;
      if(!allowed.includes(beats.length)){g.note('Your take has '+beats.length+' beats. Count the syllables again.','你的鼓譜有 '+beats.length+' 拍。再聽一次音節數。');g.speak(w);return;}
      const accents=beats.reduce((s,v,i)=>v==='bass'?[...s,i+1]:s,[]);
      if(accents.length!==1||!(accents[0]===heavy||(w==='adult'&&accents[0]===1))){
        g.note('The model leans on beat '+heavy+'. Undo beats or compare the two takes.','參考發音重讀第 '+heavy+' 拍。可刪除拍子，或比較兩段鼓譜。');return;
      }
      if(++take===score.length){win(g,root);return;}beats=[];paint();g.speak(current().word);
      g.note('First take saved. Give the next word its own rhythm.','第一段鼓譜已錄好。接著替下一個單字編節奏。');
    });return metronome.stop;
  });

  soundGame('sa-echo','Echo Lanterns','回聲燈陣','🏮',
    'Listen to the calls. Find their words, then answer in the order printed above the lanterns.',
    '聽每通呼叫，找出對應單字，再按燈上方的規則回傳。',g=>{
    const pads=terms(g,4),key=pads.indexOf(g.word),ordered=g.shuffle([key,...g.shuffle([0,1,2,3].filter(i=>i!==key)).slice(0,g.round===1?1:2)]);
    const received=g.round===3?[g.pick([0,1,2,3]),...ordered]:ordered;
    const expected=g.round===2?[...ordered].reverse():ordered;
    const cues=received.map((i,j)=>g.round===1&&j===0?pads[i].word:g.round===3||g.round===2&&j%2===1?scene(pads[i])[0]:pads[i].definition);
    const rule=[['Reply from first to last.','從第一通開始依序回傳。'],['Reply backwards, starting with the last call.','從最後一通開始，倒序回傳。'],['The first call is a sound check. Skip it and reply to the rest in order.','第一通是試音。略過它，依序回傳後面的呼叫。']][g.round-1];
    const track=player(g);let cursor=0,started=false,caption=false;
    const root=board(g,'echo','<div class="sa-rule">'+p(g,...rule)+'</div><div class="sa-sequence" aria-live="polite"></div><div class="sa-padgrid">'+
      pads.map((w,i)=>button('pad','<b>'+['☀','☾','✦','☁'][i]+'</b><span lang="en">'+esc(w.word)+'</span>','sa-lantern l'+i,'data-i="'+i+'"')).join('')+
      '</div><div class="sa-row">'+button('watch','▶ '+p(g,'Hear calls','聽所有呼叫'),'sa-primary')+button('guide',p(g,'Call log','呼叫字幕'))+'</div><ol class="sa-transcript" hidden></ol>');
    const log=q(root,'.sa-transcript'),status=q(root,'.sa-sequence');
    log.innerHTML=cues.map((s,i)=>'<li>'+button('cue','🔊 '+esc(s),'','data-i="'+i+'"')+'</li>').join('');
    function progress(){status.textContent=expected.map((_,i)=>i<cursor?'●':'○').join('  ');}
    progress();actions(g,root,(act,b)=>{
      if(act==='watch'){started=true;track.play(cues,j=>{status.textContent='♫ '+(j+1)+' / '+cues.length;},progress);return;}
      if(act==='guide'){started=true;caption=!caption;log.hidden=!caption;b.setAttribute('aria-expanded',String(caption));return;}
      if(act==='cue'){started=true;track.stop();g.speak(cues[Number(b.dataset.i)]);return;}
      if(act!=='pad')return;
      if(!started){g.note('Listen to the calls or open the call log first.','請先聽呼叫，或打開呼叫字幕。');return;}
      track.stop();const i=Number(b.dataset.i);
      if(i!==expected[cursor]){const call=g.round===2?received.length-cursor:cursor+1+(g.round===3?1:0);
        g.note('Keep the lights you earned. Listen to call '+call+' for the next word.','你已點亮的燈會保留。再聽第 '+call+' 通的線索。');g.speak(cues[call-1]);return;}
      cursor++;root.querySelectorAll('.sa-lantern').forEach((el,j)=>el.classList.toggle('lit',j===i));progress();g.speak(pads[i].word);
      if(cursor===expected.length)win(g,root);
    });return track.stop;
  });

  soundGame('sa-pairs','Memory Records','唱片記憶翻牌','💿',
    'Find the word and meaning the listener needs. Pin a sleeve before loose records slide to new places.',
    '依據聽眾的情境，找出他要的單字唱片和釋義唱片。唱片會換位置，可以先夾住一張。',g=>{
    const picks=terms(g,g.round+1),deck=g.shuffle(picks.flatMap((w,i)=>[{w,id:i,kind:'word'},{w,id:i,kind:'clue'}]));
    const orders=[g.word,...g.shuffle(picks.filter(w=>w!==g.word))],seen=new Set();let open=[],pin=-1,last='',shelve=false;
    const root=board(g,'pairs','<div class="sa-customer"></div><div class="sa-record-grid"></div><div class="sa-row sa-pair-foot"></div><div class="sa-move-log" aria-live="polite"></div>');
    function draw(){
      const request=orders[seen.size];
      if(request)q(root,'.sa-customer').innerHTML='<strong>☎ '+p(g,'Listener request','聽眾點播')+'</strong><span>'+p(g,...scene(request))+'</span>'+button('request','🔊 '+p(g,'Hear request','聽情境'));
      q(root,'.sa-record-grid').innerHTML=deck.map((c,i)=>{
        const done=seen.has(c.id),show=done||open.includes(i);
        const content=show?(c.kind==='word'?'<strong lang="en">'+esc(c.w.word)+'</strong>':p(g,c.w.definition,c.w.zh)):
          '<span aria-hidden="true">◉</span> '+p(g,'Record '+(i+1),'唱片 '+(i+1));
        return button('flip',(pin===i?'📍 ':'')+content,'sa-record '+(show?'revealed':'')+(done?' matched':''),'data-i="'+i+'" '+(done?'disabled':''));
      }).join('');
      q(root,'.sa-pair-foot').innerHTML='<b>'+p(g,seen.size+' / '+picks.length+' pairs',seen.size+' / '+picks.length+' 組')+'</b>'+
        (open.length?button('pin','📍 '+p(g,'Pin last sleeve','夾住剛翻的唱片套')):'')+
        (open.length===2?button('hide',p(g,'Return records','放回唱片'),'sa-primary'):'');
      q(root,'.sa-move-log').innerHTML=last;
    }
    draw();actions(g,root,(act,b)=>{
      if(act==='request'){g.speak(scene(orders[seen.size])[0]);return;}
      if(act==='pin'){pin=open[open.length-1];draw();return;}
      if(act==='hide'){
        const movable=deck.map((_,i)=>i).filter(i=>!seen.has(deck[i].id)&&i!==pin);
        const [a,b]=shelve?[]:g.shuffle(movable).slice(0,2);shelve=false;
        if(b!==undefined){[deck[a],deck[b]]=[deck[b],deck[a]];last=p(g,'Sleeves '+(a+1)+' and '+(b+1)+' traded places.','第 '+(a+1)+'、'+(b+1)+' 號唱片套交換了位置。');}
        open=[];draw();q(root,'[data-sa=flip]:not(:disabled)')?.focus({preventScroll:true});return;
      }
      const i=Number(b.dataset.i),c=deck[i];if(!c||open.includes(i)||seen.has(c.id)||open.length===2)return;
      open.push(i);g.speak(c.kind==='word'?c.w.word:c.w.definition);
      if(open.length===2){
        if(deck[open[0]].id===c.id && c.w!==orders[seen.size]){
          shelve=true;last=p(g,'You found '+c.w.word+'. Save its location for a later request.','你找到了 '+c.w.word+'。記住它的位置，後面可能會有人點播。');
          g.note('Both records match each other. This listener asked for a different scene.','兩張唱片確實成對，但這位聽眾點播的是另一個情境。');
        }else if(deck[open[0]].id===c.id){seen.add(c.id);if(open.includes(pin))pin=-1;open=[];last=p(g,'Now playing: '+c.w.word+'.','現在為聽眾播放 '+c.w.word+'。');}
        else {last=p(g,'Different records. Memorize both, then choose a sleeve to pin before the shuffle.','兩張不成對。記住位置，可先夾住一張，再讓唱片交換。');g.note('Different records. Pin one sleeve or turn the pair back.','兩張不成對。可以夾住一張或把唱片放回。');}
      }
      draw();if(seen.size===picks.length){win(g,root);return;}
      (q(root,'[data-sa=hide]')||q(root,'[data-sa=flip][data-i="'+i+'"]:not(:disabled)')||q(root,'[data-sa=flip]:not(:disabled)'))?.focus({preventScroll:true});
    });
  });

  function phraseParts(sentence, count) {
    const raw=String(sentence).trim().split(/\s+/),n=Math.min(count,raw.length);
    return Array.from({length:n},(_,i)=>raw.slice(Math.round(i*raw.length/n),Math.round((i+1)*raw.length/n)).join(' '));
  }
  const outtakeWord={
    decide:'guess',different:'matching',friendship:'confidence',glance:'stare',proper:'wrong',relationship:'difference',stare:'glance',
    trade:'save',believe:'doubt',delicious:'awful',feast:'snack',fond:'afraid',lesson:'trick',remarkable:'short',snatch:'watch',
    story:'joke',bury:'leave',escape:'look',habitat:'trap',journey:'guide',nature:'photos',peek:'shout',restless:'hungry',
    spy:'hear',adult:'young',alive:'awake',cover:'fill',fur:'skin',giant:'small',groom:'shake',mammal:'fish',offspring:'mate'
  };
  soundGame('sa-subtitles','Subtitle Splicer','字幕剪接室','🎞️',
    'Two scripts were mixed up. Screen the original, leave out the other takes, then splice and edit the right lines.',
    '兩部片的台詞混在一起。聽原音，留下這部片需要的字幕，把片段剪回正確順序。',g=>{
    const parts=phraseParts(g.word.example,g.round===3?4:3),other=rivals(g,1)[0];
    const wordPattern=new RegExp('\\b'+g.word.word+'\\b','i');
    const keyLine=parts.find(s=>wordPattern.test(s));
    const alternate=keyLine.replace(wordPattern,outtakeWord[g.word.word]);
    const extras=[alternate,...phraseParts(other.example,3).filter(s=>!g.word.example.toLowerCase().includes(s.toLowerCase())).slice(0,g.round)];
    const reels=[...parts,...extras],bag=g.shuffle(reels.map((_,i)=>i));
    let edit=[];
    const root=board(g,'subtitles','<div class="sa-row">'+button('example','▶ '+p(g,'Play original','播放原音'),'sa-primary')+
      button('word','🔊 '+p(g,'Isolate key word','單聽關鍵字'))+'</div><details class="sa-script"><summary>'+p(g,'Director’s script','導演的劇本')+'</summary><p lang="en">'+esc(g.word.example.replace(wordPattern,'▰'))+'</p><p>'+p(g,...scene(g.word))+'</p></details>'+
      '<div class="sa-edit-bed"></div><div class="sa-strips"></div><div class="sa-row">'+button('undo','↶ '+p(g,'Undo','上一步'))+
      button('cut',p(g,'Screen my cut','試映字幕'),'sa-primary')+'</div>');
    function draw(){
      q(root,'.sa-edit-bed').innerHTML=parts.map((_,i)=>i<edit.length?
        button('lift','<small>✂ '+(i+1)+'</small> '+esc(reels[edit[i]]),'sa-film-slot filled','data-i="'+i+'"'):
        '<span class="sa-film-slot"><i>···</i></span>').join('');
      q(root,'.sa-strips').innerHTML=bag.map(id=>button('clip',esc(reels[id]),'sa-strip','data-i="'+id+'"'+
        (edit.includes(id)||edit.length>=parts.length?' disabled':''))).join('');
      q(root,'[data-sa=undo]').disabled=!edit.length;q(root,'[data-sa=cut]').disabled=edit.length!==parts.length;
    }
    draw();actions(g,root,(act,b)=>{
      if(act==='example'){g.speak(g.word.example);return;}
      if(act==='clip')edit.push(Number(b.dataset.i));
      else if(act==='lift')edit.splice(Number(b.dataset.i),1);
      else if(act==='undo')edit.pop();
      else if(act==='cut'){
        const first=edit.findIndex((id,i)=>id!==i);
        if(first<0&&edit.length===parts.length){win(g,root);return;}
        const swapped=edit[first]===parts.length,foreign=edit[first]>parts.length;edit=edit.slice(0,first);
        if(swapped){g.note('The line fits, but the editor changed the key word. Listen to the original word.','語序正確，但這段換掉了關鍵字。聽聽原本的單字。');g.speak(g.word.word);draw();return;}
        g.note(foreign?'A line from the other film slipped into slot '+(first+1)+'. Your opening is saved.':
          'Slot '+(first+1)+' is out of order. Your opening is saved. Listen for the next words.',
          foreign?'第 '+(first+1)+' 格是另一部片的台詞。前面剪對的片段已保留。':'第 '+(first+1)+' 格順序不對。前面已保留，再聽下一段。');g.speak(g.word.example);
      }
      draw();(q(root,'.sa-strip:not(:disabled)')||q(root,'[data-sa=cut]'))?.focus({preventScroll:true});
    });
  });

  const morse={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',
    k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',
    w:'.--',x:'-..-',y:'-.--',z:'--..'};
  const signal=code=>code.replace(/\./g,'•').replace(/-/g,'━');
  soundGame('sa-morse','Morse Dispatch','摩斯電鍵台','📡',
    'Decode the incoming signal. Then listen for the word and send the missing letters back. A signal chart is available.',
    '先破解收到的電碼，再聽單字，把其他缺字用電鍵發回去。可隨時查電碼表。',g=>{
    const spelling=g.word.word.toLowerCase(),positions=g.shuffle([...spelling].map((v,i)=>i)).slice(0,g.round===3?3:2).sort((a,b)=>a-b);
    const first=spelling[positions[0]],keys=g.shuffle([first,...g.shuffle(Object.keys(morse).filter(c=>c!==first)).slice(0,3)]);
    const beeper=beatPlayer(g);let at=0,input='';
    const root=board(g,'morse','<div class="sa-row">'+listen(g)+'<small>'+p(g,g.word.definition,g.word.zh)+'</small></div>'+
      '<div class="sa-paperword" aria-live="polite"></div><div class="sa-letter-pos"></div><div class="sa-signal" aria-live="polite"></div><div class="sa-radio-dir"></div>'+
      '<details class="sa-codebook"><summary>'+p(g,'Morse code book','摩斯電碼本')+'</summary><div>'+
      Object.entries(morse).map(([c,code])=>'<span><b>'+c.toUpperCase()+'</b> '+signal(code)+'</span>').join('')+'</div></details>');
    function draw(){
      q(root,'.sa-paperword').textContent=[...spelling].map((ch,i)=>positions.slice(at).includes(i)?(i===positions[at]?'▣':'_'):ch).join(' ');
      q(root,'.sa-letter-pos').innerHTML=p(g,(at?'Transmit':'Decode')+' letter '+(positions[at]+1)+' of '+spelling.length,
        (at?'發出':'接收')+'第 '+(positions[at]+1)+' 個字母，全字共 '+spelling.length+' 個字母');
      q(root,'.sa-signal').textContent=at?(signal(input)||'· · ·'):'◌';
      q(root,'.sa-radio-dir').innerHTML=at?'<div class="sa-row">'+button('dot','• '+p(g,'Dot','短點'),'sa-key')+
        button('dash','━ '+p(g,'Dash','長劃'),'sa-key')+
        button('telegraph','⚡ '+p(g,'Tap for dot · hold for dash','輕點短音 · 按住長音'),'sa-telegraph')+button('erase','↶ '+p(g,'Erase','刪除'))+
        button('send',p(g,'Send letter','發送字母'),'sa-primary',input?'':'disabled')+'</div>':
        '<div class="sa-row">'+button('receive','♫ '+p(g,'Receive signal','聽來電'),'sa-primary')+
        button('caption',p(g,'Print signal','印出來電'))+'</div><div class="sa-row">'+keys.map(c=>button('decode',c.toUpperCase(),'sa-key','data-letter="'+c+'"')).join('')+'</div>';
    }
    let held=null;
    function releaseKey(e){
      if(!held||e.pointerId!==held.id)return;const active=held;held=null;
      if(!g.alive()||e.type==='pointercancel'||input.length>=4)return;
      const long=performance.now()-active.start>=320;input+=long?'-':'.';tone(610,long?.27:.09);draw();
    }
    g.on(root,'pointerdown',e=>{const key=e.target.closest('[data-sa=telegraph]');
      if(!key||!at||held||!g.alive()||e.button!==0)return;
      held={id:e.pointerId,start:performance.now()};key.setPointerCapture(e.pointerId);});
    g.on(root,'pointerup',releaseKey);g.on(root,'pointercancel',releaseKey);
    draw();actions(g,root,(act,b)=>{
      if(act==='telegraph')return;
      if(act==='receive'){
        let showing='';beeper.play([...morse[first]],v=>{tone(680,v==='.'?.085:.27);showing+=v;q(root,'.sa-signal').textContent=signal(showing);},null,420);return;}
      if(act==='caption'){beeper.stop();q(root,'.sa-signal').textContent=signal(morse[first]);return;}
      if(act==='decode'){
        if(b.dataset.letter!==first){g.note(b.dataset.letter.toUpperCase()+' would sound like '+signal(morse[b.dataset.letter])+'. Compare it with the incoming signal.',
          b.dataset.letter.toUpperCase()+' 的電碼是 '+signal(morse[b.dataset.letter])+'。再比對收到的電碼。');return;}
        beeper.stop();at++;g.note('Decoded. Now transmit the next missing letter.','破解成功。現在用電鍵發出下一個缺字。');draw();return;
      }
      if(act==='dot'||act==='dash'){if(input.length<4){input+=act==='dot'?'.':'-';tone(610,act==='dot'?.09:.27);}}
      if(act==='erase')input=input.slice(0,-1);
      if(act==='send'){
        if(input===morse[spelling[positions[at]]]){at++;input='';if(at===positions.length){win(g,root);return;}}
        else {const decoded=Object.keys(morse).find(letter=>morse[letter]===input);
          g.note(decoded?'Your signal spells '+decoded.toUpperCase()+'. Listen for the missing letter.':'This sequence is absent from the letter chart.',
            decoded?'你發出的電碼是 '+decoded.toUpperCase()+'。再聽單字找缺字。':'字母表中找不到這段電碼。');input='';}
      }
      draw();
    });return beeper.stop;
  });

  soundGame('sa-runway','Karaoke Runway','節拍朗讀跑道','🎤',
    'Catch scenes that fit the headline word. Mute scenes from the wrong song. Follow the beat or conduct at your own pace.',
    '接住符合主題單字的情境歌詞，讓不合的歌詞靜音。可選擇跟拍或不限時指揮。',g=>{
    const friends=rivals(g,3),w=g.word;
    const pos=scene(w),neg=window.AirmailScenes?.[w.word]?.[1]||scene(friends[0]);
    const cards=[{caption:pos[0],spoken:pos[0],keep:true},{caption:neg[0],spoken:neg[0],keep:false},
      {caption:w.definition,spoken:w.definition,keep:true},{caption:friends[0].definition,spoken:friends[0].definition,keep:false}];
    if(g.round>1)cards.push({caption:w.example.replace(new RegExp('\\b'+w.word+'\\b','i'),'▰'),spoken:w.example,keep:true});
    if(g.round>2)cards.push({caption:friends[1].definition,spoken:friends[1].definition,keep:false});
    const queue=g.shuffle(cards);
    let current=0,phase=0,running=false,manual=window.matchMedia('(prefers-reduced-motion: reduce)').matches,near=false,pace=3.05;
    const root=board(g,'runway',focused(g)+'<div class="sa-transport">'+button('lyric','🔊 '+p(g,'Hear this lyric','聽這一句'))+
      button('mode','','sa-mode')+'</div><details class="sa-script"><summary>'+p(g,'Headline meaning','主題單字意思')+'</summary><p>'+p(g,g.word.definition,g.word.zh)+'</p></details>'+
      '<div class="sa-runlane"><i class="sa-hitline"></i><span class="sa-run-note" lang="en"></span></div>'+
      '<div class="sa-run-info"><span class="sa-progress"></span>'+button('start',p(g,'Start beat','開始節拍'),'sa-primary')+
      button('beat','♫ '+p(g,'Catch lyric','接住歌詞'),'sa-primary')+button('mute','▧ '+p(g,'Mute extra','略過雜句'))+'</div>');
    const note=q(root,'.sa-run-note'),lane=q(root,'.sa-runlane');
    function paint(){
      note.textContent=queue[current].caption;note.style.top=manual?'73%':(12+phase*79)+'%';
      q(root,'.sa-progress').textContent=(current+1)+' / '+queue.length;
      q(root,'[data-sa=mode]').innerHTML=manual?p(g,'Try timed beat','切換跟拍'):p(g,'Use my own pace','用自己的速度');
      q(root,'[data-sa=start]').hidden=manual||running;
      ['beat','mute'].forEach(act=>q(root,'[data-sa='+act+']').disabled=!manual&&!running);
      lane.classList.toggle('selfpaced',manual);lane.classList.toggle('in-time',near);
    }
    function reset(){phase=0;near=false;paint();}
    paint();g.frame(dt=>{
      if(!running||manual||!g.alive()||root.dataset.won||document.hidden)return;
      phase+=dt/pace;if(phase>=1){phase=0;pace=Math.min(4.4,pace+.22);}
      const okay=phase>=.62&&phase<=.94;
      if(okay&&!near)tone(328,.075);near=okay;lane.classList.toggle('in-time',okay);note.style.top=(12+phase*79)+'%';
    });
    actions(g,root,act=>{
      if(act==='lyric'){running=false;reset();g.speak(queue[current].spoken);return;}
      if(act==='mode'){manual=!manual;running=false;reset();return;}
      if(act==='start'){running=true;reset();return;}
      if(act!=='beat'&&act!=='mute')return;
      if(!manual&&!near){pace=Math.min(4.4,pace+.25);reset();g.note('Watch for the bright band. This pass will be slower.','等亮帶發光再按，這次速度會放慢。');return;}
      if((act==='beat')!==queue[current].keep){
        pace=Math.min(4.4,pace+.35);reset();
        g.note(queue[current].keep?'This scene fits '+w.word+'. Catch it on the next pass.':'This scene has a different meaning from '+w.word+'. Mute it on the next pass.',
          queue[current].keep?'這個情境符合 '+w.word+'。下一次接住它。':'這個情境與 '+w.word+' 意思不同。下一次讓它靜音。');return;}
      tone(act==='beat'?510:205,.1);if(++current===queue.length){win(g,root);return;}
      pace=Math.max(2.15,pace-.17);reset();
    });
  });

  soundGame('sa-auction','Word Auction','單字拍賣會','🪙',
    'Collect one definition and one matching scene for your word. Bid before your rival buys. Passing a wrong lot earns one reservation.',
    '收集目標詞的釋義和相符的情境各一件。要比對手先買下；跳過不相關拍品可取得一張保留券。',g=>{
    const others=rivals(g,3),budget=[7,6,7][g.round-1];
    const lots=[{s:g.word.definition,kind:'meaning',floor:[1,2,3][g.round-1]},
      {s:scene(g.word)[0],kind:'scene',floor:2},
      {s:others[0].definition,kind:'other',floor:2},{s:window.AirmailScenes?.[g.word.word]?.[1]?.[0]||scene(others[1])[0],kind:'other',floor:3},
      {s:others[2].definition,kind:'other',floor:1}];
    let market,idx,price,cash,owned,voucher,protectedLot,over;
    const root=board(g,'auction',focused(g)+'<div class="sa-wallet"></div><div class="sa-contract"></div>'+
      '<div class="sa-lot"><small></small><p lang="en"></p><div class="sa-rival"></div>'+button('hear','🔊 '+p(g,'Hear lot','聽拍品'))+
      '</div><div class="sa-market-actions"></div><div class="sa-purchases"></div>');
    const owns=kind=>owned.some(item=>item.kind===kind);
    function startLot(){price=market[idx].floor+3;protectedLot=false;}
    function reset(){market=g.shuffle([...lots]);cash=budget;idx=0;owned=[];voucher=false;over=false;startLot();draw();}
    function draw(){
      q(root,'.sa-wallet').innerHTML='<strong>🪙 '+cash+'</strong><span>'+p(g,'Reservation × '+Number(voucher),'保留券 × '+Number(voucher))+'</span>';
      q(root,'.sa-contract').innerHTML=['meaning','scene'].map((kind,i)=>'<span>'+(owns(kind)?'✓ ':'□ ')+p(g,i?'Scene':'Meaning',i?'情境':'釋義')+'</span>').join('');
      const lot=q(root,'.sa-lot'),bars=q(root,'.sa-market-actions');lot.hidden=over;
      if(over)bars.innerHTML=button('again',p(g,'Open another market','重新開市'),'sa-primary');
      else {
        const item=market[idx];q(lot,'small').innerHTML=p(g,'Lot '+(idx+1)+' / '+market.length,'拍品 '+(idx+1)+' / '+market.length);
        q(lot,'p').textContent=item.s;
        q(lot,'.sa-rival').innerHTML=protectedLot?p(g,'Reserved for you. Safe to wait until 1 coin.','已為你保留，可安心等到 1 枚金幣。'):
          p(g,'Rival buys at '+item.floor+' coins.','對手會在 '+item.floor+' 枚金幣時出手。');
        bars.innerHTML=button('buy','🪙 '+price+' · '+p(g,'Buy','買下'),'sa-primary')+
          button('wait','−1 '+p(g,'Lower price','降價'),'',price<=1?'disabled':'')+
          button('hold','🎟 '+p(g,'Reserve lot','保留拍品'),'',!voucher||protectedLot?'disabled':'')+button('pass',p(g,'Pass','跳過'));
      }
      q(root,'.sa-purchases').innerHTML=owned.map(it=>'<span>'+(it.kind==='other'?'◌':'✓')+' '+esc(it.s)+'</span>').join('')+
        (owns('other')&&!over?button('sell',p(g,'Resell a spare for 1 coin','轉賣一件多餘拍品換 1 枚金幣')):'');
    }
    function next(){
      if(owns('meaning')&&owns('scene')){win(g,root);return;}
      if(++idx===market.length){over=true;draw();g.note('The market closed. Compare the rival price and keep coins for both pieces.','本場收市。下次看好對手出價，為兩件收藏留夠金幣。');return;}
      startLot();draw();
    }
    reset();actions(g,root,act=>{
      if(act==='again'){reset();return;}
      if(over)return;const item=market[idx];
      if(act==='hear'){g.speak(item.s);return;}
      if(act==='sell'){owned.splice(owned.findIndex(it=>it.kind==='other'),1);cash++;draw();return;}
      if(act==='hold'){voucher=false;protectedLot=true;draw();return;}
      if(act==='wait'){
        --price;
        if(!protectedLot&&price<=item.floor){g.note('Sold to your rival for '+price+' coins. A reservation would hold it for you.',
          '對手用 '+price+' 枚金幣買走了。使用保留券能留下拍品。');next();return;}
        tone(340+price*44);draw();return;
      }
      if(act==='buy'){
        if(cash<price){g.note('Your wallet is short by '+(price-cash)+' coins. Compare the rival price before waiting.',
          '你還差 '+(price-cash)+' 枚金幣。降價前先看對手的出價。');return;}
        cash-=price;owned.push(item);tone(item.kind==='other'?190:620);
        if(item.kind==='other')g.note('This lot does not fit the word. You may resell it for one coin.',
          '這件拍品與目標詞意思不符。可以轉賣換回一枚金幣。');
      }else if(act==='pass'){
        if(item.kind==='other'){voucher=true;g.note('Good pass. You have a reservation for a future lot.','這件可以跳過。你得到一張保留券。');}
        else g.note('That lot fit your collection. It can return when the market starts over.','那件符合你的收藏，可重新開市再買。');
      }else return;
      next();
    });
  });

  soundGame('sa-switchboard','Signal Switchboard','電台轉接盤','☎️',
    'Hear the caller’s word or situation. Connect it to the matching meaning. Watch which wire the next call arrives on.',
    '聽來電的單字或情境，把它接到釋義相符的電台。每通的來電線路可能不同。',g=>{
    const stations=terms(g,3),focal=stations.indexOf(g.word),calls=[focal,...g.shuffle([0,1,2].filter(i=>i!==focal)).slice(0,g.round===1?1:2)];
    const caller=i=>g.round===1?stations[calls[i]].word:g.round===2?scene(stations[calls[i]])[0]:stations[calls[i]].sceneEn;
    const sources=g.shuffle([0,1,2]);let at=0,switches=[false,false,false],flight=-1;
    const root=board(g,'switchboard','<div class="sa-row"><strong class="sa-caller"></strong>'+button('hear','☎ '+p(g,'Hear caller','聽來電'),'sa-primary')+
      '<details class="sa-script"><summary>'+p(g,'Caller transcript','來電文字')+'</summary><span class="sa-caller-text" lang="en"></span></details></div>'+
      '<canvas class="sa-circuit" width="620" height="178" role="img"></canvas><div class="sa-patch-controls">'+
      [0,1,2].map(i=>button('wire','','','data-i="'+i+'"')).join('')+button('send',p(g,'Send signal','傳送訊號'),'sa-primary')+'</div>'+
      '<div class="sa-stations">'+stations.map((w,i)=>button('station','<b>'+letters[i]+'</b><span>'+p(g,w.definition,w.zh)+'</span><em>🔊</em>',
        'sa-station','data-i="'+i+'"')).join('')+'</div>');
    const c=q(root,'canvas'),ctx=c.getContext('2d');
    function rows(source){
      let row=source;const path=[row];
      switches.forEach((cross,i)=>{path.push(row);const low=i===1?1:0;if(cross&&(row===low||row===low+1))row=low+(row===low?1:0);path.push(row);});
      return [...path,row];
    }
    const dest=()=>rows(sources[at]).at(-1);
    function draw(controls=true){
      const xs=[28,85,162,233,312,385,460,560],ys=[35,89,143],source=sources[at];
      if(ctx){
        ctx.clearRect(0,0,620,178);
        for(const start of [0,1,2].filter(s=>s!==source).concat(source)){
          const path=rows(start);ctx.strokeStyle=start===source?'#66edcc':'#547a82';ctx.lineWidth=start===source?6:3;
          ctx.beginPath();path.forEach((v,i)=>i?ctx.lineTo(xs[i],ys[v]):ctx.moveTo(xs[i],ys[v]));ctx.stroke();
        }
        ctx.font='bold 18px sans-serif';ctx.textBaseline='middle';ctx.fillStyle='#ffe294';ctx.fillText('●',7,ys[source]);
        for(let i=0;i<3;i++){ctx.fillStyle='#c5e0db';ctx.fillText(letters[i],578,ys[i]);}
        if(flight>=0){const path=rows(source),f=Math.min(6.999,flight*7),i=Math.floor(f),mix=f-i;
          ctx.fillStyle='#ffcf62';ctx.beginPath();ctx.arc(xs[i]+(xs[i+1]-xs[i])*mix,ys[path[i]]+(ys[path[i+1]]-ys[path[i]])*mix,9,0,Math.PI*2);ctx.fill();}
      }
      if(!controls)return;
      q(root,'.sa-caller').innerHTML=p(g,'Call '+(at+1)+' / '+calls.length+' · input '+(source+1),'來電 '+(at+1)+' / '+calls.length+' · 線路 '+(source+1));
      q(root,'.sa-caller-text').textContent=caller(at);
      c.setAttribute('aria-label','Input '+(source+1)+' ends at '+letters[dest()]+' / 線路 '+(source+1)+' 通往 '+letters[dest()]);
      root.querySelectorAll('[data-sa=wire]').forEach((b,i)=>{b.innerHTML='<b>'+(i+1)+'</b> '+p(g,switches[i]?'Cross':'Straight',switches[i]?'交叉':'直走');
        b.setAttribute('aria-pressed',String(switches[i]));b.disabled=flight>=0;});q(root,'[data-sa=send]').disabled=flight>=0;
    }
    function arrived(){
      flight=-1;
      if(dest()!==calls[at]){g.note('Station '+letters[dest()]+' means '+stations[dest()].word+'. Check the caller and reroute.',
        '電台 '+letters[dest()]+' 的釋義是 '+stations[dest()].word+'。再聽來電，調整線路。');draw();return;}
      if(++at===calls.length){win(g,root);return;}
      g.note('Connected. A new caller is waiting on input '+(sources[at]+1)+'.','接通了。下一通來電在線路 '+(sources[at]+1)+'。');draw();g.speak(caller(at));
    }
    draw();g.frame(dt=>{if(flight<0||!g.alive()||root.dataset.won)return;flight=Math.min(1,flight+dt/.65);draw(false);if(flight>=1)arrived();});
    actions(g,root,(act,b)=>{
      if(act==='station'){g.speak(stations[Number(b.dataset.i)].definition);return;}
      if(act==='hear'){g.speak(caller(at));return;}if(flight>=0)return;
      if(act==='wire'){const i=Number(b.dataset.i);switches[i]=!switches[i];}
      if(act==='send'){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){arrived();return;}flight=0;tone(460);}
      draw();
    });
  });

  soundGame('sa-loop','Loop Cutter','循環取樣剪輯','🎛️',
    'Cut the two requested samples. Mix a phrase with one beat for every syllable and a kick on each stressed beat.',
    '剪出點播的兩個單字音段。每個音節留一拍，重讀音節加底鼓，把這兩個字編成樂句。',g=>{
    const others=rivals(g,4),partner=others[0],pair=[g.word,partner],tape=others.slice(1);
    const start=g.pick([0,1,2,3]);tape.splice(start,0,...pair);
    let left=0,right=tape.length-1,reveal=false,lit=-1,mixing=false;
    // A voice starts on its first syllable. Its later syllables occupy beats without a second sample launch.
    const order=g.round===2?[1,0]:[0,1],reference=[],rhythm=[];
    for(const track of order){
      if(g.round===3&&reference.length){reference.push(0);rhythm.push(0);}
      const name=pair[track].word,beats=counts[name][0],accent=stressAt[name]||1;
      for(let beat=1;beat<=beats;beat++){reference.push(beat===1?track+1:0);rhythm.push(Number(beat===accent));}
    }
    const voice=reference.map(()=>0),drum=rhythm.map(()=>0);
    const playback=player(g),clock=beatPlayer(g);
    function stopMix(){clock.stop();window.Radio?.stopSpeech?.();lit=-1;}
    const cueOrder=order.map(i=>pair[i].word).join(g.round===3?' → 𝄽 → ':' → ');
    const root=board(g,'loop','<ol class="sa-orders">'+pair.map(w=>'<li>'+p(g,w.definition,w.zh)+'</li>').join('')+'</ol>'+
      '<div class="sa-tape"></div><div class="sa-sliders">'+['in','out'].map((name,i)=>'<label><span>'+
      (i?p(g,'Loop end','循環終點'):p(g,'Loop start','循環起點'))+' <b data-bound="'+name+'"></b></span>'+
      '<input type="range" data-edge="'+name+'" min="1" max="'+tape.length+'" value="'+(i?tape.length:1)+'"></label>').join('')+
      '</div><div class="sa-row">'+button('full','▶ '+p(g,'Play tape','播放整帶'))+button('excerpt','↻ '+p(g,'Hear loop','聽取樣'))+
      button('captions',p(g,'Word labels','單字標籤'))+button('save',p(g,'Save loop','儲存取樣'),'sa-primary')+'</div>');
    const strip=q(root,'.sa-tape');
    function paintTape(){
      strip.innerHTML=tape.map((w,i)=>button('clip','<small>'+(i+1)+'</small><b aria-hidden="true">▁▅▃▇▂</b>'+
        (reveal?'<span>'+esc(w.word)+'</span>':''),'sa-reel '+(i>=left&&i<=right?'in-loop ':'')+(i===lit?'playing':''),
        'data-i="'+i+'" aria-label="'+esc((reveal?w.word:'Clip / 音段')+' '+(i+1))+'"')).join('');
      q(root,'[data-bound=in]').textContent=left+1;q(root,'[data-bound=out]').textContent=right+1;
      q(root,'[data-edge=in]').value=left+1;q(root,'[data-edge=out]').value=right+1;
    }
    function mixBoard(){
      mixing=true;root.innerHTML='<div class="sa-rule">'+p(g,'Start each sample once. Leave one beat per syllable. Kick on its stressed syllable.',
        '每個單字只啟動一次，每個音節佔一拍。在重讀的那一拍加底鼓。')+'<strong class="sa-cueorder">'+esc(cueOrder)+'</strong>'+
        (g.round===3?p(g,'𝄽 leaves one silent beat between the words.','𝄽 表示兩個單字之間要留一拍休止。'):'')+'</div><div class="sa-row">'+
        pair.map((w,i)=>button('sample','🔊 '+(i?'B':'A')+' · '+esc(w.word),'','data-i="'+i+'"')).join('')+'</div>'+
        '<div class="sa-mix-grid"></div><div class="sa-row">'+button('reference','▶ '+p(g,'Producer’s loop','製作人的編曲'))+
        button('myloop','♬ '+p(g,'Preview mix','試聽我的混音'))+button('sheet',p(g,'Syllable guide','單字音節譜'))+
        button('export',p(g,'Release mix','發布混音'),'sa-primary')+'</div><div class="sa-transcript" hidden></div>';
      q(root,'.sa-transcript').innerHTML=order.map(track=>'<span lang="en">'+esc(spokenParts(pair[track].word))+'</span>').join(' → ')+
        '<small>'+p(g,'Uppercase marks the stressed syllable.','大寫標示重讀音節。')+
        (pair.some(w=>w.word==='different')?' '+p(g,'Use the two-beat take of “different”.','這段採用 different 的兩音節發音。'):'')+'</small>';paintMix();
    }
    function paintMix(){
      q(root,'.sa-mix-grid').innerHTML=voice.map((_,i)=>'<div class="sa-mix-step '+(lit===i?'lit':'')+'"><small>'+(i+1)+'</small>'+
        button('voice',voice[i]?(voice[i]===1?'A':'B')+' · '+esc(pair[voice[i]-1].word):p(g,'No start','不啟動'),'','data-i="'+i+'"')+
        button('kick','🥁 '+(drum[i]?p(g,'On','開'):p(g,'Off','關')),'','data-i="'+i+'" aria-pressed="'+Boolean(drum[i])+'"')+'</div>').join('');
    }
    function playMix(voices,drums){
      stopMix();
      // Base64 size at the bundled 64 kbps rate gives a safe per-beat transport speed for these two recordings.
      const beatMs=Math.max(610,...pair.map(w=>{
        const data=window.ISLAND_VOICES?.[w.word]||'';
        const samplesMs=(data.length*.75/8)+65;
        return samplesMs/counts[w.word][0];
      }));
      clock.play(voices,(v,i)=>{lit=i;if(v)g.speak(pair[v-1].word);if(drums[i])tone(91,.23,'triangle');paintMix();},
        ()=>{lit=-1;paintMix();},beatMs);
    }
    paintTape();
    function play(a,b){playback.play(tape.slice(a,b+1).map(w=>w.word),i=>{lit=a+i;paintTape();},()=>{lit=-1;paintTape();});}
    g.on(root,'input',e=>{
      if(!e.target.dataset.edge)return;
      playback.stop();lit=-1;
      const pos=Number(e.target.value)-1;
      if(e.target.dataset.edge==='in'){left=pos;right=Math.max(right,left);}
      else{right=pos;left=Math.min(left,right);}paintTape();
    });
    actions(g,root,(act,b)=>{
      if(mixing){
        const i=Number(b.dataset.i);
        if(act==='sample'){stopMix();paintMix();g.speak(pair[i].word);return;}
        if(act==='reference'||act==='myloop'){playMix(act==='reference'?reference:voice,act==='reference'?rhythm:drum);return;}
        if(act==='sheet'){const sheet=q(root,'.sa-transcript');sheet.hidden=!sheet.hidden;b.setAttribute('aria-expanded',String(!sheet.hidden));return;}
        if(act==='voice'||act==='kick'){stopMix();if(act==='voice'){voice[i]=(voice[i]+1)%3;if(voice[i])g.speak(pair[voice[i]-1].word);}
          else{drum[i]=1-drum[i];if(drum[i])tone(90,.23,'triangle');}paintMix();q(root,'[data-sa='+act+'][data-i="'+i+'"]').focus({preventScroll:true});return;}
        if(act==='export'){stopMix();paintMix();const i=voice.findIndex((v,j)=>v!==reference[j]),j=drum.findIndex((v,k)=>v!==rhythm[k]);
          if(i>=0)g.note('The vocal on beat '+(i+1)+' differs. Compare that beat in the two loops.','第 '+(i+1)+' 拍人聲不同。比較兩段編曲的這一拍。');
          else if(j>=0)g.note('The voices match. Listen for the kick drum on beat '+(j+1)+'.','人聲已對上。請聽第 '+(j+1)+' 拍有沒有底鼓。');
          else win(g,root);
        }return;
      }
      if(act==='full'){play(0,tape.length-1);return;}
      if(act==='excerpt'){play(left,right);return;}
      if(act==='clip'){const i=Number(b.dataset.i);play(i,i);return;}
      if(act==='captions'){reveal=!reveal;b.setAttribute('aria-pressed',String(reveal));paintTape();return;}
      if(act==='save'){
        playback.stop();lit=-1;paintTape();
        if(left===start && right===start+1){mixBoard();g.note('Samples locked. Use the syllables to build the loop.','音段已鎖定。接著用單字的音節編曲。');return;}
        g.note(right-left!==1?'The loop needs exactly two clips.':'Listen again. Match the first meaning before setting the end.',
          right-left!==1?'取樣剛好要包含兩段錄音。':'再聽一次。先對上第一個意思，再設定終點。');
      }
    });
    return ()=>{playback.stop();stopMix();};
  });
})();
