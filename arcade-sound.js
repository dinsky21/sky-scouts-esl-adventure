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
        try{if(window.Radio?.speakToEnd)heard=await window.Radio.speakToEnd(items[i]);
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
  soundGame('sa-drums','Syllable Drums','音節鼓手','🥁',
    'Listen to the word. Drum once for every syllable, then check your beat.',
    '聽單字，每個音節敲一下鼓，再檢查節奏。',g=>{
    const w=g.word,n=counts[w.word.toLowerCase()];let beats=0;
    const root=board(g,'drums',focused(g)+'<div class="sa-instrument"><div class="sa-lights"></div>'+
      button('tap','<span class="sa-drum-face">🥁</span><span>'+p(g,'Tap the drum','敲鼓')+'</span>','sa-drum')+
      '</div><div class="sa-row">'+button('clear',p(g,'Start over','重新敲鼓'))+
      button('check',p(g,'Check my beat','檢查拍數'),'sa-primary')+'</div>');
    const lights=q(root,'.sa-lights');
    function draw(){lights.innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<beats?'on':'')+'"></i>').join('')+
      '<b aria-live="polite">'+beats+'</b>';}
    draw();
    actions(g,root,act=>{
      if(act==='clear'){beats=0;draw();return;}
      if(act==='tap'){
        if(beats===6){g.note('Reset the drum to play again.','按「重新敲鼓」再試一次。');return;}
        beats++;tone(108+beats*7,.16,'triangle');draw();return;
      }
      if(act==='check'){
        if(n.includes(beats)){win(g,root);return;}
        const tooFew=beats<Math.min(...n);
        g.note(tooFew?'Listen again. Try another beat.':'Try fewer beats. Say the word slowly.',
          tooFew?'再聽一次，試著多敲一拍。':'試著少敲幾拍，把單字慢慢唸一次。');
        beats=0;draw();g.speak(w.word);
      }
    });
  });

  soundGame('sa-echo','Echo Lanterns','回聲燈陣','🏮',
    'Watch and listen to the lanterns. Repeat their words in exactly the same order.',
    '看燈光、聽單字，再依原來的順序點燈。',g=>{
    const pads=terms(g,4),idx=pads.findIndex(w=>w.word===g.word.word);
    const n=Math.min(5,2+g.round);
    const sequence=g.shuffle([idx,...Array.from({length:n-1},()=>g.pick([0,1,2,3]))]);
    const track=player(g);let cursor=0,demo=false,started=false;
    const root=board(g,'echo','<div class="sa-sequence" aria-live="polite"></div><div class="sa-padgrid">'+
      pads.map((w,i)=>button('pad','<b>'+['☀','☾','✦','☁'][i]+'</b><span lang="en">'+esc(w.word)+'</span>','sa-lantern l'+i,'data-i="'+i+'"')).join('')+
      '</div><div class="sa-row">'+button('watch','▶ '+p(g,'Show sequence','播放順序'),'sa-primary')+
      button('guide',p(g,'Show word strip','顯示單字順序'))+'</div><div class="sa-transcript" hidden></div>');
    const keys=[...root.querySelectorAll('.sa-lantern')],strip=q(root,'.sa-transcript'),status=q(root,'.sa-sequence');
    const progress=()=>{status.textContent=sequence.map((_,i)=>i<cursor?'●':'○').join('  ');};
    function flash(i){keys.forEach((b,j)=>b.classList.toggle('lit',j===i));}
    progress();
    actions(g,root,(act,b)=>{
      if(act==='guide'){
        strip.hidden=!strip.hidden;strip.textContent=sequence.map(i=>pads[i].word).join(' → ');
        b.innerHTML=p(g,strip.hidden?'Show word strip':'Hide word strip',strip.hidden?'顯示單字順序':'收起單字順序');
        if(!strip.hidden){started=true;if(demo){track.stop();demo=false;flash(-1);cursor=0;progress();}}
        return;
      }
      if(act==='watch'){
        demo=true;started=true;cursor=0;progress();
        track.play(sequence.map(i=>pads[i].word),step=>flash(sequence[step]),()=>{flash(-1);demo=false;progress();});
        return;
      }
      if(act!=='pad'||demo)return;
      const slot=Number(b.dataset.i);
      if(!started){g.note('Play the sequence or open the word strip first.','先播放順序，或打開單字順序提示。');return;}
      if(slot!==sequence[cursor]){
        cursor=0;flash(-1);progress();g.note('Start from the first lantern. You can replay the sequence.','從第一盞燈重新開始，也可以重播。');return;
      }
      cursor++;flash(slot);progress();g.speak(pads[slot].word);
      if(cursor===sequence.length)win(g,root);
    });
    return track.stop;
  });

  soundGame('sa-pairs','Memory Records','唱片記憶翻牌','💿',
    'Flip two records. Match each English word to its meaning and clear all three pairs.',
    '一次翻兩張唱片，配對英文單字和意思，找出全部三組。',g=>{
    const picks=terms(g,3),deck=g.shuffle(picks.flatMap((w,i)=>[{w,id:i,kind:'word'},{w,id:i,kind:'clue'}]));
    const seen=new Set();let open=[];
    const root=board(g,'pairs','<div class="sa-record-grid"></div><div class="sa-row sa-pair-foot"></div>');
    const grid=q(root,'.sa-record-grid'),foot=q(root,'.sa-pair-foot');
    function draw(){
      grid.innerHTML=deck.map((c,i)=>{
        const done=seen.has(c.id),show=done||open.includes(i);
        const content=show?(c.kind==='word'?'<strong lang="en">'+esc(c.w.word)+'</strong>':p(g,c.w.definition,c.w.zh)):
          '<span aria-hidden="true">◉</span> '+p(g,'Record '+(i+1),'唱片 '+(i+1));
        return button('flip',content,'sa-record '+(show?'revealed':'')+(done?' matched':''),'data-i="'+i+'" '+(done?'disabled':''));
      }).join('');
      foot.innerHTML='<b>'+p(g,seen.size+' / 3 pairs',seen.size+' / 3 組')+'</b>'+
        (open.length===2?button('hide',p(g,'Turn them back','蓋回這兩張'),'sa-primary'):'');
    }
    draw();
    actions(g,root,(act,b)=>{
      if(act==='hide'){open=[];draw();q(root,'[data-sa=flip]:not(:disabled)')?.focus({preventScroll:true});return;}
      const i=Number(b.dataset.i),c=deck[i];if(!c||open.includes(i)||seen.has(c.id))return;
      if(open.length===2){g.note('Turn the two records back first.','先把這兩張唱片蓋回去。');return;}
      open.push(i);g.speak(c.kind==='word'?c.w.word:c.w.definition);
      if(open.length===2 && deck[open[0]].id===c.id){seen.add(c.id);open=[];}
      draw();
      if(seen.size===3){win(g,root);return;}
      (open.length===2?q(root,'[data-sa=hide]'):q(root,'[data-sa=flip][data-i="'+i+'"]:not(:disabled)')||q(root,'[data-sa=flip]:not(:disabled)'))?.focus({preventScroll:true});
    });
  });

  function phraseParts(sentence, count) {
    const raw=String(sentence).trim().split(/\s+/),n=Math.min(count,raw.length);
    return Array.from({length:n},(_,i)=>raw.slice(Math.round(i*raw.length/n),Math.round((i+1)*raw.length/n)).join(' '));
  }
  soundGame('sa-subtitles','Subtitle Splicer','字幕剪接室','🎞️',
    'Hear the sentence. Edit the loose strips together to restore its original wording.',
    '聽完整例句，把散開的字幕片段接回原來的順序。',g=>{
    const parts=phraseParts(g.word.example,g.round===3?4:3);
    const sorted=parts.map((_,i)=>i),bag=g.shuffle(sorted.slice());
    if(bag.every((id,i)=>id===i))bag.push(bag.shift());
    let edit=[];
    const root=board(g,'subtitles','<div class="sa-row">'+button('example','▶ '+p(g,'Play original','播放原音'),'sa-primary')+
      '</div><div class="sa-edit-bed"></div><div class="sa-strips"></div><div class="sa-row">'+
      button('undo','↶ '+p(g,'Undo','上一步'))+button('cut',p(g,'Screen my cut','試映字幕'),'sa-primary')+'</div>');
    function draw(){
      const bed=q(root,'.sa-edit-bed');bed.innerHTML=parts.map((_,i)=>'<span class="sa-film-slot '+(i<edit.length?'filled':'')+'">'+
        (i<edit.length?esc(parts[edit[i]]):'<i>···</i>')+'</span>').join('');
      q(root,'.sa-strips').innerHTML=bag.map(id=>button('clip',esc(parts[id]),'sa-strip','data-i="'+id+'"'+(edit.includes(id)?' disabled':''))).join('');
      q(root,'[data-sa=undo]').disabled=!edit.length;q(root,'[data-sa=cut]').disabled=edit.length!==parts.length;
    }
    draw();
    actions(g,root,(act,b)=>{
      if(act==='example'){g.speak(g.word.example);return;}
      if(act==='clip'){const i=Number(b.dataset.i);if(!edit.includes(i))edit.push(i);}
      else if(act==='undo')edit.pop();
      else if(act==='cut'){
        const first=edit.findIndex((id,i)=>id!==i);
        if(first<0 && edit.length===parts.length){win(g,root);return;}
        edit=edit.slice(0,first);
        g.note('Listen for the next phrase. The opening you got right is still on the timeline.',
          '再聽下一段。前面已經接對的字幕會留在軌道上。');g.speak(g.word.example);
      }
      draw();(q(root,'.sa-strip:not(:disabled)')||q(root,'[data-sa=cut]'))?.focus({preventScroll:true});
    });
  });

  const morse={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',
    k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',
    w:'.--',x:'-..-',y:'-.--',z:'--..'};
  const signal=code=>code.replace(/\./g,'•').replace(/-/g,'━');
  soundGame('sa-morse','Morse Dispatch','摩斯電鍵台','📡',
    'Hear the word. Send a dot-and-dash signal for each missing letter. The code book is yours to use.',
    '聽單字，用短點和長劃補出空格裡的字母。需要時可以打開電碼本。',g=>{
    const spelling=g.word.word.toLowerCase(),positions=g.shuffle([...spelling].map((v,i)=>/[a-z]/.test(v)?i:-1).filter(i=>i>=0))
        .slice(0,2).sort((a,b)=>a-b);
    let at=0,input='';
    const root=board(g,'morse','<div class="sa-row">'+listen(g)+'<small>'+p(g,g.word.definition,g.word.zh)+'</small></div>'+
      '<div class="sa-paperword" aria-live="polite"></div><small class="sa-letter-pos"></small><div class="sa-signal" aria-live="polite"></div>'+
      '<div class="sa-row">'+button('dot','• '+p(g,'Dot','短點'),'sa-key')+button('dash','━ '+p(g,'Dash','長劃'),'sa-key')+
      button('erase','↶ '+p(g,'Erase','刪除'))+button('send',p(g,'Send letter','發送字母'),'sa-primary')+'</div>'+
      '<details class="sa-codebook"><summary>'+p(g,'Morse code book','摩斯電碼本')+'</summary><div>'+
      Object.entries(morse).map(([letter,code])=>'<span><b>'+letter.toUpperCase()+'</b> '+signal(code)+'</span>').join('')+
      '</div></details>');
    function draw(){
      const shown=[...spelling].map((ch,i)=>positions.slice(at).includes(i)?(i===positions[at]?'▣':'_'):ch);
      q(root,'.sa-paperword').textContent=shown.join(' ');
      q(root,'.sa-letter-pos').innerHTML=p(g,'Send letter '+(positions[at]+1)+' of '+spelling.length,'發送第 '+(positions[at]+1)+' 個字母，全字共 '+spelling.length+' 個字母');
      q(root,'.sa-signal').textContent=signal(input)||'· · ·';
      q(root,'[data-sa=send]').disabled=!input;
    }
    draw();
    actions(g,root,act=>{
      if(act==='dot'||act==='dash'){if(input.length<4){input+=act==='dot'?'.':'-';tone(610,act==='dot'?.09:.27);}}
      if(act==='erase')input=input.slice(0,-1);
      if(act==='send'){
        if(input===morse[spelling[positions[at]]]){
          at++;input='';if(at===positions.length){win(g,root);return;}
        }else{
          const decoded=Object.keys(morse).find(letter=>morse[letter]===input);
          g.note(decoded?'That signal spells '+decoded.toUpperCase()+'. Try the missing letter.':'Check the dots and dashes in the code book.',
            decoded?'這串電碼是 '+decoded.toUpperCase()+'，再試試空格裡的字母。':'打開電碼本，再看看短點和長劃。');input='';
        }
      }
      draw();
    });
  });

  soundGame('sa-runway','Karaoke Runway','節拍朗讀跑道','🎤',
    'Read each part of the sentence aloud. Tap when it reaches the glowing line, or choose your own pace.',
    '把跑道上的例句片段唸出來，到達亮線就點拍。也可以切換成自己速度。',g=>{
    const chunks=phraseParts(g.word.example,3);
    let current=0,phase=0,running=false,manual=window.matchMedia('(prefers-reduced-motion: reduce)').matches,near=false;
    const root=board(g,'runway','<div class="sa-transport">'+button('example','🔊 '+p(g,'Hear sentence','聽例句'))+
      button('mode','','sa-mode')+'</div><div class="sa-runlane"><i class="sa-hitline"></i><span class="sa-run-note" lang="en"></span></div>'+
      '<div class="sa-run-info"><span class="sa-progress"></span>'+button('beat','', 'sa-primary sa-hit')+'</div>');
    const note=q(root,'.sa-run-note'),lane=q(root,'.sa-runlane'),tap=q(root,'[data-sa=beat]'),mode=q(root,'[data-sa=mode]');
    function paint(){
      note.textContent=chunks[current];note.style.top=manual?'73%':(12+phase*79)+'%';
      q(root,'.sa-progress').textContent=(current+1)+' / '+chunks.length;
      tap.innerHTML=manual?p(g,'I read this phrase','我唸完這一段了'):running?p(g,'Tap the beat','點拍'):p(g,'Start the beat','開始節拍');
      mode.innerHTML=manual?p(g,'Try timed beat','切換跟拍'):p(g,'Use my own pace','用自己的速度');
      lane.classList.toggle('selfpaced',manual);
    }
    function advance(){current++;if(current===chunks.length){win(g,root);return;}phase=0;near=false;lane.classList.remove('in-time');paint();}
    paint();
    g.frame(dt=>{
      if(!running||manual||!g.alive()||root.dataset.won||document.hidden)return;
      phase=(phase+dt/2.85)%1;
      const okay=phase>=.64&&phase<=.91;
      if(okay&&!near)tone(328,.075);
      near=okay;lane.classList.toggle('in-time',okay);note.style.top=(12+phase*79)+'%';
    });
    actions(g,root,act=>{
      if(act==='example'){running=false;phase=0;near=false;lane.classList.remove('in-time');paint();g.speak(g.word.example);return;}
      if(act==='mode'){manual=!manual;running=false;phase=0;near=false;lane.classList.remove('in-time');paint();return;}
      if(act!=='beat')return;
      if(manual){advance();return;}
      if(!running){running=true;phase=0;paint();return;}
      if(near)advance();
      else g.note('Tap as the phrase enters the bright band. The phrase will come around again.',
        '片段進入亮帶時再點拍，這一段會自動再來一次。');
    });
  });

  soundGame('sa-auction','Word Auction','單字拍賣會','🪙',
    'Buy the definition and the example for your word. You have six coins. Wait for a lower price or pass on the wrong lots.',
    '用六枚金幣買下目標單字的釋義和例句。你可以等降價，遇到不對的拍品就跳過。',g=>{
    const others=rivals(g,3);
    const lots=[{s:g.word.definition,good:true},{s:g.word.example,good:true},{s:others[0].definition},
      {s:others[1].example},{s:others[2].definition}];
    let market=[],index=0,price=4,coins=6,owned=[],over=false;
    const root=board(g,'auction',focused(g)+'<div class="sa-wallet"></div><div class="sa-lot"><small></small><p lang="en"></p>'+
      button('hear','🔊 '+p(g,'Hear lot','聽拍品'))+'</div><div class="sa-market-actions"></div><div class="sa-purchases"></div>');
    function reset(){market=g.shuffle(lots.slice());index=0;price=4;coins=6;owned=[];over=false;draw();}
    function draw(){
      q(root,'.sa-wallet').innerHTML='<strong>🪙 '+coins+'</strong> <span>'+p(g,'Bought '+owned.length+' / 2','已買 '+owned.length+' / 2')+'</span>';
      const lot=q(root,'.sa-lot'),bars=q(root,'.sa-market-actions');
      lot.hidden=over;
      if(over)bars.innerHTML=button('again',p(g,'Open another market','再開一場拍賣'),'sa-primary');
      else {
        q(lot,'small').innerHTML=p(g,'Lot '+(index+1)+' / '+market.length,'拍品 '+(index+1)+' / '+market.length);
        q(lot,'p').textContent=market[index].s;
        bars.innerHTML=button('buy','🪙 '+price+' · '+p(g,'Buy','買下'),'sa-primary')+
          button('wait',p(g,'Wait for a discount','等降價'),'',price<=2?'disabled':'')+button('pass',p(g,'Pass','跳過'));
      }
      q(root,'.sa-purchases').innerHTML=owned.map(s=>'<span>✓ '+esc(s)+'</span>').join('');
    }
    function next(){
      index++;price=4;
      if(owned.length===2){win(g,root);return;}
      if(index===market.length||coins<2){over=true;g.note('Open a fresh market. Save enough coins for both matching lots.',
        '再開一場拍賣，預留買下兩個正確拍品的金幣。');}
      draw();
    }
    reset();
    actions(g,root,act=>{
      if(act==='again'){reset();return;}
      if(over)return;
      const item=market[index];
      if(act==='hear'){g.speak(item.s);return;}
      if(act==='wait'){price=Math.max(2,price-1);tone(350+60*price);draw();q(root,'[data-sa=buy]')?.focus({preventScroll:true});return;}
      if(act==='buy'){
        if(coins<price){g.note('That price exceeds your coins. Wait for a discount or pass.','金幣不夠。可以等降價或跳過。');return;}
        coins-=price;
        if(item.good){owned.push(item.s);tone(620);}
        else g.note('That lot belongs to another word. Check the meaning before bidding.','那是另一個單字的拍品。出價前先聽聽意思。');
      }else if(act==='pass' && item.good)g.note('That was a matching lot. It can return in the next market.',
        '剛才那個拍品符合目標，可以再開一場拍賣找回它。');
      next();
    });
  });

  soundGame('sa-switchboard','Signal Switchboard','電台轉接盤','☎️',
    'Send the spoken word to the station with its definition. Set the two track switches, then send the signal.',
    '把單字訊號送往符合釋義的電台。扳動兩個轉轍器，再發送訊號。',g=>{
    const receivers=terms(g,3),target=receivers.findIndex(w=>w.word===g.word.word);
    let one=target===0,two=false,flight=-1;
    const root=board(g,'switchboard',focused(g)+'<canvas class="sa-circuit" width="620" height="178" role="img"></canvas>'+
      '<div class="sa-patch-controls">'+button('one','')+button('two','')+button('send',p(g,'Send signal','傳送訊號'),'sa-primary')+'</div>'+
      '<div class="sa-stations">'+receivers.map((w,i)=>button('station','<b>'+letters[i]+'</b><span>'+
        p(g,w.definition,w.zh)+'</span><em aria-hidden="true">🔊</em>','sa-station','data-i="'+i+'"')).join('')+'</div>');
    const c=q(root,'canvas'),ctx=c.getContext('2d');
    const dest=()=>one?(two?2:1):0;
    function rows(start){
      const mid=one&&start<2?1-start:start;
      return [start,start,mid,mid,two&&mid>0?3-mid:mid,two&&mid>0?3-mid:mid];
    }
    function draw(updateControls=true){
      const xs=[35,145,235,338,428,567],ys=[35,89,143],paths=[];
      if(ctx){
        ctx.clearRect(0,0,620,178);
        for(let start=0;start<3;start++){
          const pts=rows(start).map((v,i)=>[xs[i],ys[v]]);paths.push(pts);
          ctx.strokeStyle=start===0?'#66edcc':'#547a82';ctx.lineWidth=start===0?6:3;
          ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
        }
        ctx.font='bold 18px sans-serif';ctx.textBaseline='middle';ctx.fillStyle='#ffe294';ctx.fillText('●',11,ys[0]);
        for(let i=0;i<3;i++){ctx.fillStyle='#c5e0db';ctx.fillText(letters[i],578,ys[i]);}
        if(flight>=0){
          const f=Math.min(4.999,flight*5),j=Math.floor(f),fraction=f-j,[a,b]=[paths[0][j],paths[0][j+1]];
          ctx.fillStyle='#ffcf62';ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*fraction,a[1]+(b[1]-a[1])*fraction,9,0,Math.PI*2);ctx.fill();
        }
      }
      if(!updateControls)return;
      c.setAttribute('aria-label','Signal route '+letters[dest()]+' / 訊號通往 '+letters[dest()]);
      ['one','two'].forEach((id,i)=>{
        const on=i===0?one:two,b=q(root,'[data-sa='+id+']');
        b.innerHTML='<b>'+(i+1)+'</b> '+p(g,on?'Cross':'Straight',on?'交叉':'直走');b.setAttribute('aria-pressed',String(on));b.disabled=flight>=0;
      });
      q(root,'[data-sa=send]').disabled=flight>=0;
    }
    function arrived(){
      flight=-1;draw();
      if(dest()===target){win(g,root);return;}
      g.note('Station '+letters[dest()]+' has a different meaning. Follow your signal line and try again.',
        '電台 '+letters[dest()]+' 的意思不符合。沿著訊號線調整轉轍器再試。');
    }
    draw();
    g.frame(dt=>{
      if(flight<0||!g.alive()||root.dataset.won)return;
      flight=Math.min(1,flight+dt/0.9);draw(false);if(flight>=1)arrived();
    });
    actions(g,root,(act,b)=>{
      if(act==='station'){g.speak(receivers[Number(b.dataset.i)].definition);return;}
      if(flight>=0)return;
      if(act==='one')one=!one;if(act==='two')two=!two;
      if(act==='send'){
        if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){arrived();return;}
        flight=0;tone(460);
      }
      draw();
    });
  });

  soundGame('sa-loop','Loop Cutter','循環取樣剪輯','🎛️',
    'Cut a two-word loop from the tape. Move its start and end to capture the two meanings in order.',
    '從錄音帶剪出兩個連續的單字。移動起點和終點，依序對上兩個意思。',g=>{
    const others=rivals(g,4),partner=others[0],pair=[g.word,partner],tape=others.slice(1);
    const start=g.pick([0,1,2,3]);tape.splice(start,0,...pair);
    let left=0,right=tape.length-1,reveal=false,lit=-1;
    const playback=player(g);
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
      if(act==='full'){play(0,tape.length-1);return;}
      if(act==='excerpt'){play(left,right);return;}
      if(act==='clip'){const i=Number(b.dataset.i);play(i,i);return;}
      if(act==='captions'){reveal=!reveal;b.setAttribute('aria-pressed',String(reveal));paintTape();return;}
      if(act==='save'){
        playback.stop();lit=-1;paintTape();
        if(left===start && right===start+1){win(g,root);return;}
        g.note(right-left!==1?'The loop needs exactly two clips.':'Listen again. Match the first meaning before setting the end.',
          right-left!==1?'取樣剛好要包含兩段錄音。':'再聽一次。先對上第一個意思，再設定終點。');
      }
    });
    return playback.stop;
  });
})();
