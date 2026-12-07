(() => {
  'use strict';
  const A = window.Arcade;
  const split=s=>s.split('|');
  const pickRows=(g,count,items)=>g.shuffle(items.slice()).slice(0,count);
  function game(id,title,icon,help,pool,play){
    A.add({id:'field-'+id,title,icon,area:'field',help,wordPractice:true,...(pool?{wordPool:pool}:{}),start(g){
      const w=g.word;
      const board=document.createElement('div');board.className='field-lab field-'+id;g.stage.replaceChildren(board);
      const t=(en,zh)=>g.pair(en,zh),pair=s=>t(...split(s));
      const em=ic=>'<span aria-hidden="true" class="fld-icon">'+ic+'</span>';
      const btn=(act,html,id='',active=false,disabled=false)=>'<button type="button" data-act="'+act+'" data-i="'+id+'"'+(active?' aria-pressed="true" class="fld-selected"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
      const audio=new Map(),audioBtn=(key,phrase)=>{audio.set(key,phrase);return btn('hear','🔊 <span class="fld-sr">Listen / 朗讀</span>',key);};
      const brief=(en,zh)=>'<div class="fld-brief">'+em(icon)+'<div><strong lang="en" class="fld-command">'+w.word+'</strong><div>'+t(en,zh)+'</div></div>'+audioBtn('term',w.word)+'</div>';
      const show=html=>{
        const selected=board.contains(document.activeElement)&&document.activeElement.dataset, key=selected?.act, i=selected?.i;
        board.innerHTML=html;if(key)[...board.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.act===key&&b.dataset.i===i)?.focus({preventScroll:true});
      };
      let click=()=>{},done=false;
      g.on(board,'click',e=>{const b=e.target.closest('button[data-act]');if(!b||!board.contains(b)||done||!g.alive())return;
        if(b.dataset.act==='hear'){const line=audio.get(b.dataset.i);if(line)g.speak(line);return;}click(b.dataset.act,b.dataset.i);});
      const win=()=>{if(!done&&g.alive()){done=true;g.win();}};
      const hint=(en,zh)=>g.note(en,zh);
      const meaning=()=>g.note(w.word+' — '+w.definition,w.word+'：'+w.zh+'。');
      return play({g,w,board,t,pair,em,btn,brief,audioBtn,show,win,hint,meaning,round:g.round-1,on:fn=>{click=fn;}});
    }});
  }

  game('grid',['Map Courier','方格地圖郵差'],'🗺️',
    ['Read the two delivery addresses. Program a route to the one that matches the parcel.','閱讀兩個收件站的描述，幫郵差排出送往正確地點的路線。'],null,
    ({g,w,board,t,btn,brief,audioBtn,show,win,hint,meaning,round,on})=>{
      const layouts=[
        {origin:12,docks:[6,8],water:[4,5,9,15]},
        {origin:15,docks:[4,3],water:[2,6,10,12]},
        {origin:0,docks:[11,13],water:[1,5,6,14]}];
      const m=layouts[round],routes=g.shuffle(window.AirmailScenes[w.word].map((line,i)=>({line,match:i===0})));
      const dirs=[[0,-1],[1,0],[0,1],[-1,0]],arrows=['↑','→','↓','←'],dirNames=['Up','Right','Down','Left'];
      const coord=i=>'ABCD'[i%4]+(1+Math.floor(i/4));let cursor=m.origin,route=[],idx=0,flying=false,elapsed=0;
      function draw(){show(brief('This parcel belongs to one address. Deliver it by staying on land.','這件郵包有一個合適的地址。請沿陸路送達。')+
        '<div class="fld-addresses">'+routes.map(({line},i)=>'<section><b>'+coord(m.docks[i])+'</b><span>'+t(...line)+'</span>'+audioBtn('addr'+i,line[0])+'</section>').join('')+'</div>'+
        '<div class="fld-course"><div class="fld-gridmap" role="img" aria-label="'+tMap()+'"><i></i>'+['A','B','C','D'].map(c=>'<i>'+c+'</i>').join('')+
        [0,1,2,3].map(y=>'<i>'+(y+1)+'</i>'+[0,1,2,3].map(x=>{const j=y*4+x,d=m.docks.indexOf(j);return '<b class="'+(m.water.includes(j)?'fld-water':d>=0?'fld-goal':'')+'">'+(cursor===j?'🚲':d>=0?coord(j):m.water.includes(j)?'≈':'·')+'</b>';}).join('')).join('')+'</div></div>'+
        '<div class="fld-tape">'+(route.map((d,i)=>'<b class="'+(flying&&idx===i?'fld-lit':'')+'">'+arrows[d]+'</b>').join('')||t('Route strip','路線紙帶'))+'</div><div class="fld-controls">'+arrows.map((a,i)=>btn('arrow',a+' <span class="fld-sr">'+dirNames[i]+'</span>',i,false,flying||route.length>=14)).join('')+btn('undo',t('Undo','退一步'),'',false,flying||!route.length)+btn('go',t('Deliver','出發'),'',false,flying||!route.length)+'</div>');}
      function tMap(){return 'Start '+coord(m.origin)+'; Post: '+m.docks.map(coord).join(', ')+'; Water: '+m.water.map(coord).join(', ');}
      function advance(){
        const d=dirs[route[idx]],x=cursor%4+d[0],y=Math.floor(cursor/4)+d[1],next=y*4+x;
        if(x<0||x>3||y<0||y>3||m.water.includes(next)){flying=false;cursor=m.origin;route.splice(idx);draw();hint('Road blocked. Your safe steps are still on the strip.','路被擋住了，安全的步驟仍保留在紙帶上。');return;}
        cursor=next;idx++;if(idx<route.length){draw();return;}flying=false;const dock=m.docks.indexOf(cursor);draw();
        if(dock>=0&&routes[dock].match){win();return;}
        if(dock>=0){route=[];meaning();}else hint('You stopped at '+coord(cursor)+'. Add another turn.','你停在 '+coord(cursor)+'，可以再加一個轉彎。');
        cursor=m.origin;draw();
      }
      function act(a,i){if(flying)return;if(a==='arrow'&&route.length<14)route.push(+i);if(a==='undo')route.pop();if(a==='go'&&route.length){cursor=m.origin;idx=0;elapsed=.4;flying=true;}draw();}
      on(act);g.on(board,'keydown',e=>{const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i>=0){e.preventDefault();act('arrow',i);}});g.frame(dt=>{if(flying&&(elapsed+=dt)>=.24){elapsed=0;advance();}});draw();
    });

  const townWorks={
    feast:['🥘','Food for many|足夠多人吃的食物','A shared table|共享餐桌','Cook a big pot of stew|煮一大鍋燉菜','Set up a long table|拼起一排長桌','Host a village supper|辦一場全村晚餐'],
    trade:['🍎','Goods to offer|可交出的物品','Goods in return|可換回的物品','Bring an apple basket|帶來一籃蘋果','Bring pears to exchange|準備可以交換的梨子','Open a fruit swap stall|開一個水果交換攤'],
    habitat:['🪷','Food and water|食物與水','Natural shelter|天然藏身處','Restore the pond water and insects|恢復池水和昆蟲','Plant sheltering reeds|種下能藏身的蘆葦','Restore a frog wetland|復育青蛙的濕地'],
    journey:['⛵','A way to travel|移動方式','A route to a new place|通往新地點的路線','Repair a ferry|修好渡船','Chart the route to the next island|畫出去鄰島的航線','Run the island ferry trip|開設島際航程'],
    friendship:['🤝','Help from one child|一方的幫助','Care in return|另一方的關懷','Help a new classmate unpack|幫新同學拆行李','Make a welcome card in return|回送一張歡迎卡','Pair two buddies to help each other|讓兩位夥伴互相照顧'],
    cover:['☔','An exposed surface|需要遮住的物品','A layer on top|能覆在上方的材料','Move the picnic baskets outside|把野餐籃移到戶外','Bring cloths for the baskets|拿來能鋪在籃上的布','Fit cloth tops over the picnic baskets|替野餐籃裝上布蓋'],
  };
  game('budget',['Town Council','小鎮議事廳'],'🏘️',
    ['Fund the town project ordered by the English word. Shop for parts or commission a complete project.','依英文委託投資公共計畫。可以採購零件，也可以委託完成整項工程。'],Object.keys(townWorks),
    ({g,w,t,pair,em,btn,brief,show,win,hint,round,on})=>{
      const n=Object.keys(townWorks).indexOf(w.word),keys=[w.word,Object.keys(townWorks)[(n+2+round)%6]],basket=new Set();
      const stock=g.shuffle(keys.flatMap(k=>[0,1,2].map(plan=>({k,plan,cost:[2,2,5][plan]}))));
      const balance=()=>5-[...basket].reduce((v,i)=>v+stock[i].cost,0);
      const contributes=(k,part)=>[...basket].some(i=>stock[i].k===k&&(stock[i].plan===part||stock[i].plan===2));
      function draw(){show(brief('The council approved this kind of project. Build it with five coins.','議會核准了這個英文委託。用五枚金幣把它實現。')+'<div class="fld-simhead"><b>🪙 '+balance()+' / 5</b><span>'+t('Tap a purchase again to return it.','再點已選的採購項目可退款。')+'</span></div><div class="fld-works">'+stock.map(({k,plan,cost},i)=>btn('buy',em(townWorks[k][0])+'<b>'+pair(townWorks[k][3+plan])+'</b><small>🪙 '+cost+'</small>',i,basket.has(i),!basket.has(i)&&balance()<cost)).join('')+'</div><div class="fld-twocol">'+keys.map(k=>'<section>'+em(townWorks[k][0])+'<small>'+[0,1].map(j=>(contributes(k,j)?'● ':'○ ')+pair(townWorks[k][1+j])).join('<br>')+'</small></section>').join('')+'</div><div class="fld-controls">'+btn('fund',t('Open the project','啟用計畫'))+'</div>');}
      on((a,i)=>{i=+i;if(a==='buy'){if(basket.has(i))basket.delete(i);else if(balance()>=stock[i].cost)basket.add(i);draw();return;}
        if(a==='fund'){if(contributes(w.word,0)&&contributes(w.word,1)){win();return;}if(keys.slice(1).some(k=>contributes(k,0)&&contributes(k,1)))hint('That is a working project, but the town ordered '+w.word+'. You can return the supplies.','這個計畫做得成，但議會委託的是 '+w.word+'。可以退回材料重配。');else hint('Check which two supplies work together to carry out the town’s word.','看看哪兩項物資同時能實現議會的英文委託。');}
      });draw();
    });

  const archives={
    journey:['👩🏾‍✈️','Bessie Coleman','貝西．科爾曼',1920,'Ticket across the Atlantic|橫越大西洋的船票','Arrival at a French flying school|抵達法國飛行學校','A pilot stands still for a portrait|飛行員站好拍肖像','A plane stays in its hangar|飛機停在機庫'],
    remarkable:['👩🏾‍✈️','Bessie Coleman','貝西．科爾曼',1921,'Report on a first in aviation|一篇記錄航空史創舉的報導','The first Black woman to earn a pilot license|首位取得飛行執照的黑人女性','List of routine training times|每天例行訓練的時刻表','An ordinary luggage label|一張普通行李標籤'],
    relationship:['🛩️','Orville and Wilbur Wright','萊特兄弟',1903,'Two names on one family tree|同一家族圖上的兩個名字','The brothers working side by side|兩兄弟並肩工作','A wind report from the beach|海灘的風速報告','One loose bolt on a table|桌上的一枚螺栓'],
    decide:['🛩️','Orville and Wilbur Wright','萊特兄弟',1900,'Several possible sites for flight tests|幾處可選的試飛地點','The brothers select Kitty Hawk|兄弟倆選定基蒂霍克一帶','Sand blows along the shore|沙粒沿著海岸吹動','The coast on a calm day|平靜天氣下的海岸'],
    story:['🔬','Marie and Pierre Curie','居禮夫婦',1898,'First, two scientists study a mineral|一開始，兩位科學家研究礦物','Later, they announce a new element|接著，他們宣布發現新元素','A shelf of price tags|一整架商品價籤','An alphabetical list of colors|按字母排序的顏色表']
  };
  game('time',['Time Machine','時光放映機'],'🕰️',
    ['Cut a museum film around the editor’s word, using two frames and the right historical reel.','圍繞編輯的英文主題，挑選兩個鏡頭，放入正確的歷史膠卷。'],Object.keys(archives),
    ({g,w,t,pair,em,btn,brief,show,win,hint,meaning,on})=>{
      const [ic,en,zh,year,doc,obj,otherDoc,otherObj]=archives[w.word],years=g.shuffle([year,...pickRows(g,2,[1898,1900,1903,1920,1921].filter(y=>y!==year))]).sort((a,b)=>a-b),decks=[g.shuffle([doc,otherDoc]),g.shuffle([obj,otherObj])];
      const dates={1898:['Radium discovery','發現鐳'],1900:['First Kitty Hawk tests','首次在基蒂霍克一帶試驗'],1920:['Coleman leaves for France','科爾曼前往法國'],1903:['First powered Flyer flight','飛行者一號首次動力飛行'],1921:['Coleman earns her license','科爾曼取得執照']};
      const chosen=[null,null];let reel=null;
      function draw(){show(brief('The editor wants a film showing this idea. Choose what the audience will see.','編輯要拍出這個英文概念。選擇讓觀眾看到的鏡頭。')+'<div class="fld-chronicle">'+em(ic)+t(en,zh)+'</div><div class="fld-drawers">'+decks.map((cards,j)=>'<section><h4>'+t(j?'Closing frame':'Opening frame',j?'收尾鏡頭':'開場鏡頭')+'</h4>'+cards.map((s,i)=>btn('pin',pair(s),j+'-'+i,chosen[j]===i)).join('')+'</section>').join('')+'</div><div class="fld-timeline">'+years.map(y=>btn('year',y+'<small>'+t(...dates[y])+'</small>',y,reel===y)).join('')+'</div><div class="fld-controls">'+btn('project',t('Screen this cut','播放剪輯'),'',false,reel===null||chosen.includes(null))+'</div>');}
      on((a,i)=>{if(a==='pin'){const [j,k]=i.split('-').map(Number);chosen[j]=k;}else if(a==='year')reel=+i;else if(a==='project'){if(decks[0][chosen[0]]!==doc||decks[1][chosen[1]]!==obj){meaning();return;}if(reel!==year){hint('Your film shows the right idea. Check the event on the reel label.','片段符合英文主題。再看看膠卷標籤上的歷史事件。');return;}win();return;}draw();});draw();
    });

  const fieldPairs={
    adult:['🦉','Full-grown owl on the branch|樹枝上已長成的貓頭鷹','🐣','Owlet that just hatched|剛孵出來的雛鳥'],
    offspring:['🐣','Owlets waiting for their parents|等親鳥回巢的一窩雛鳥','🦉','The parent owl|照顧小鳥的親鳥'],
    mammal:['🦊','Fox feeding milk to her pups|哺乳給幼崽的母狐','🦉','Owl with feathered wings|長著羽翼的貓頭鷹'],
    alive:['🐍','Snake moving through the grass|正在草叢中移動的蛇','🗿','Stone model of a snake|用石頭雕成的蛇'],
    habitat:['🌳','Hollow tree where an owl nests|貓頭鷹築巢的樹洞','🖼️','Poster of an owl’s tree|畫著貓頭鷹巢穴的海報'],
  };
  game('energy',['Energy Relay','能量接力站'],'☀️',
    ['Keep both prey populations alive. Send two meals to the receiver identified by the field order.','留住兩群獵物，也要把兩餐能量送給英文指令指定的對象。'],Object.keys(fieldPairs),
    ({g,w,t,pair,em,btn,brief,show,win,hint,round,on})=>{
      const f=fieldPairs[w.word],receivers=g.shuffle([[f[0],f[1],1],[f[2],f[3],0]]),prey=[['🐁','Mice|田鼠'],['🐭','Voles|草地田鼠']];
      const sunlight=[[[0,2],[2,0],[1,1]],[[2,0],[0,2],[1,1]],[[1,1],[0,2],[2,0]]][round];
      let day=0,meals=0,stock=round===1?[1,2]:[2,1],plants=[0,0],patch=null,dock=null,failed=false;const history=[];
      function draw(){
        const sun=sunlight[Math.min(2,failed?Math.max(0,day-1):day)];
        show(brief('Mark the receiver named by the order. Trace energy from sunlight through prey to that receiver.','依英文指令選擇接收站。讓能量從陽光、經過獵物，送達指定對象。')+
          '<div class="fld-simhead"><b>'+t('Day','第')+' '+Math.min(3,day+1)+' / 3</b><span>'+t('Meals delivered','已送餐數')+' '+meals+' / 2</span></div><div class="fld-patches">'+prey.map(([ic,label],i)=>'<section><div class="fld-sunpatch"><strong>☀️ +'+sun[i]+'</strong>'+em(ic)+'</div>'+btn('patch',pair(label)+' × '+stock[i],i,patch===i,failed)+'<small>🌿 +'+plants[i]+'</small></section>').join('')+'</div><div class="fld-actions">'+receivers.map(([ic,label],i)=>btn('dock',em(ic)+pair(label),i,dock===i,failed)).join('')+'</div><div class="fld-rules">'+t('Sun grows plants. Two plant points grow another prey animal if its group is still alive. You have three sunsets.','陽光使植物生長。兩點植物能量能讓還存活的獵物族群增加一隻。你有三個日落的時間。')+'</div><div class="fld-controls">'+btn('feed',t('Send energy','送出能量'),'',false,failed||patch===null||dock===null)+btn('rest',t('Rest until sunset','休息到日落'),'',false,failed)+btn('back',t('Rewind a day','回到前一天'),'',false,!history.length)+'</div>');
      }
      on((a,i)=>{if(a==='back'&&history.length){({day,meals,stock,plants}=history.pop());failed=false;draw();return;}
        if(failed)return;if(a==='patch')patch=+i;else if(a==='dock')dock=+i;else if(a==='feed'||a==='rest'){
          history.push({day,meals,stock:stock.slice(),plants:plants.slice()});const wrong=a==='feed'&&!receivers[dock][2];
          if(a==='feed'){stock[patch]--;if(!wrong)meals++;}
          for(let k=0;k<2;k++){plants[k]+=sunlight[day][k];if(plants[k]>=2&&stock[k]>0&&stock[k]<4){plants[k]-=2;stock[k]++;}}day++;
          failed=stock.includes(0)||day===3&&meals<2;
          draw();if(failed){hint(stock.includes(0)?'A prey group lost its last animal. Rewind and hunt elsewhere.':'The ordered receiver did not get two meals. Rewind and check your route.','獵物族群或指定接收站沒能達標。回到前一天，重新規劃能量路線。');return;}
          if(day===3){win();return;}if(wrong)hint('That meal went to the other receiver. It did not meet the '+w.word+' order.','餐點送到另一站，尚未完成 '+w.word+' 委託。');return;
        }draw();});draw();
    });

  const jobs={
    cover:['🛢️','Open litter bin|沒蓋的垃圾桶','🪣','Open collecting pail|沒蓋的收集桶','🔳','Lower a lid|放下蓋子'],
    escape:['🐟','Fish inside a net|被困網中的魚','🦀','Crab behind a gate|被困柵門後的螃蟹','🔓','Open a way out|打開出口'],
    snatch:['🛍️','Bag blowing toward the sea|即將吹進海中的袋子','🧃','Carton caught by a gust|被風吹起的空紙盒','🦾','Grab it in one quick movement|迅速一把抓住'],
    spy:['🌾','Tiny moving shape in the reeds|蘆葦間移動的小身影','🪨','Hidden bird among the rocks|藏在岩石間的小鳥','🔭','Spot the hidden animal|找出躲著的動物']
  };
  game('coast',['Coastline Crane','海岸清理吊臂'],'🛟',
    ['Follow the ranger’s English command at two sites. The tide moves after each operation.','用巡守員的英文指令處理兩個地點。每次操作後，潮流會移動。'],Object.keys(jobs),
    ({g,w,board,t,pair,em,btn,brief,show,win,hint,round,on})=>{
      const words=Object.keys(jobs),others=g.shuffle(words.filter(v=>v!==w.word)),d=round===1?-1:1;
      const tile=(word,n)=>({word,ic:jobs[word][n*2],label:jobs[word][n*2+1]});
      const layouts=[[w.word,others[0],w.word,others[1],others[2]],[others[0],w.word,others[1],w.word,others[2]],[w.word,others[0],others[1],others[2],w.word]];
      let n=0,cells=layouts[round].map(k=>tile(k,k===w.word?n++:0)),slot=2,gear=null,time=0,cleared=0,lost=false;
      const tools=g.shuffle([w.word,...others.slice(0,2)]),log=[];
      function draw(){show(brief('Which tool will carry out this verb? Use it at two places before the tide carries them away.','哪個工具能做出這個動作？在兩個合適的地點使用，趕在潮水將它們帶走之前。')+
        '<div class="fld-shore"><div class="fld-rail"><span style="left:'+((slot+.5)*20)+'%">🏗️</span></div><div class="fld-beach-items">'+cells.map((c,i)=>btn('aim',c?em(c.ic)+'<small>'+pair(c.label)+'</small>':'≈',i,i===slot,lost)).join('')+'</div><div class="fld-current-flow">'+(d>0?'→ → → 🌊':'🌊 ← ← ←')+'</div></div><div class="fld-actions">'+tools.map((k,i)=>btn('tool',em(jobs[k][4])+pair(jobs[k][5]),i,gear===k,lost)).join('')+'</div><div class="fld-controls">'+btn('left','←','',false,lost||slot===0)+btn('act',t('Operate crane','操作吊臂'),'',false,lost||gear===null)+btn('right','→','',false,lost||slot===4)+btn('back',t('Rewind tide','倒回上一潮'),'',false,!log.length)+'<output>'+cleared+' / 2</output></div>');}
      function act(a,i){if(a==='back'&&log.length){({cells,slot,gear,time,cleared}=log.pop());lost=false;draw();return;}if(lost)return;
        if(a==='left')slot=Math.max(0,slot-1);else if(a==='right')slot=Math.min(4,slot+1);else if(a==='aim')slot=+i;else if(a==='tool')gear=tools[+i];else if(a==='act'&&gear!==null){
          log.push({cells:cells.slice(),slot,gear,time,cleared});const c=cells[slot];if(c&&c.word===gear){cells[slot]=null;if(gear===w.word)cleared++;else hint('The other job is done, but your ranger’s order is '+w.word+'.','另一項工作完成了，但巡守員委託的是 '+w.word+'。');}else hint('That tool cannot do its job here. Look at the next site.','這個工具在這裡發揮不了作用。觀察下一個地點。');
          if(cleared===2){draw();win();return;}const outgoing=d>0?cells.pop():cells.shift();if(d>0)cells.unshift(null);else cells.push(null);time++;
          if(outgoing?.word===w.word){lost=true;hint('A job site passed the crane. Rewind and work on the seaward site first.','一個任務地點漂過了吊臂。倒回潮汐，優先處理靠外海的一端。');}
        }draw();}
      on(act);g.on(board,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowLeft'?'left':'right');}});draw();
    });

  const samples={
    giant:[['🦶','Footprint as long as a bench|長度相當於一張長椅的足印'],['🦴','A leg bone taller than a person|比人還高的一根腿骨']],
    offspring:[['🥚','Shell with a hatchling inside|蛋殼中的幼體'],['🦕','A nest with baby dinosaur bones|留有小恐龍骨骼的巢']],
    mammal:[['🐁','A mouse’s tiny jaw and teeth|老鼠小巧的下顎與牙齒'],['🦇','The skeleton of a tiny ancient bat|古代小型蝙蝠的骨架']],
    journey:[['👣','Tracks leading from a shore to a hill|從岸邊一直延伸到山坡的足跡'],['🐾','A long trail crossing ancient mud|橫越古泥地的一長串腳印']]
  };
  game('strata',['Rock Record Bridge','地層證據橋'],'🪨',
    ['Trace the idea on the research label through two rock faces, then date it against the ash.','依研究標籤的英文主題比對兩側證據，再與火山灰層比較年代。'],Object.keys(samples),
    ({g,w,t,pair,em,btn,brief,show,win,hint,meaning,on})=>{
      const keys=g.shuffle([w.word,...pickRows(g,2,Object.keys(samples).filter(k=>k!==w.word))]),ash=1;
      const rows=[keys.slice(),keys.slice()];rows[0].splice(ash,0,'ash');rows[1].splice(ash,0,'ash');rows[1].splice(ash,0,'blank');
      const selected=[null,null];let rel=null;const before=keys.indexOf(w.word)>=ash?0:1;
      function draw(){show(brief('A museum needs two finds that show this idea. Mark one on each cliff.','博物館要找能表現這個概念的證據。從兩側岩壁各標記一件。')+
        '<div class="fld-strata">'+rows.map((beds,side)=>'<section><h4>'+t(side?'East cliff':'West cliff',side?'東岩壁':'西岩壁')+'</h4>'+beds.map((key,i)=>{
          if(key==='ash')return '<div class="fld-ash">🌋 '+t('Ash marker','火山灰層')+'</div>';if(key==='blank')return '<div class="fld-bare">'+t('Sandstone','砂岩')+'</div>';
          const [ic,label]=samples[key][side];return '<div class="bed-'+['woods','lake','sea'][keys.indexOf(key)]+'">'+btn('sample',em(ic)+pair(label),side+'-'+i,selected[side]===i)+'</div>';}).join('')+'</section>').join('<span class="fld-river">≈</span>')+'</div>'+
        '<div class="fld-rules">'+t('The layers have not overturned. Is your evidence older or younger than the ash?','地層未曾翻轉。你選的這一層比火山灰層更早還是更晚？')+'</div><div class="fld-controls">'+btn('age',t('Older','較古老'),0,rel===0)+btn('age',t('Younger','較晚期'),1,rel===1)+btn('file',t('Link the finds','連接證據'),'',false,rel===null||selected.includes(null))+'</div>');}
      on((a,i)=>{if(a==='sample'){const [s,j]=i.split('-').map(Number);selected[s]=j;}else if(a==='age')rel=+i;else if(a==='file'){
        if(rows.some((r,j)=>r[selected[j]]!==w.word)){meaning();return;}if(rel!==before){hint('Both finds match your label. Compare their layer with the band of ash.','兩件證據都符合英文標籤。再看看它們是在火山灰層上方或下方。');return;}win();return;}draw();});draw();
    });

  // Each row contains a second original field observation and a prop for acting it out.
  // The observations use a different setting from the two AirmailScenes for that word.
  const fieldNotes={
    decide:['🧭','The scout picks one of two paths.|隊員在兩條路中做出選擇。','two trail signs|兩塊路標'],
    different:['🧤','Two mittens have shapes that do not match.|兩隻連指手套的形狀不一樣。','two unlike mittens|兩隻不一樣的手套'],
    friendship:['⛺','Two campers care for each other on the trail.|兩個露營者在途中彼此照顧。','two campers together|相伴的兩個露營者'],
    glance:['⌚','Mai checks her watch for one second.|小梅迅速瞄了一眼手錶。','a wristwatch|一只手錶'],
    proper:['🦺','A life jacket is the right gear for the boat.|救生衣是乘船時適合的裝備。','a life jacket|一件救生衣'],
    relationship:['🦊','A family chart connects the fox cub to its mother.|家族圖顯示幼狐與母狐之間的連結。','a family chart|家族關係圖'],
    stare:['🌙','Sam keeps his eyes fixed on the moon for a long time.|小山久久望著月亮，目光沒有移開。','a bright moon|一輪明月'],
    trade:['🎟️','Jo gives Lin a ticket and gets a map in return.|小周給小林一張票，換回一張地圖。','a ticket and map|一張票和一張地圖'],
    believe:['📸','A clear photo convinces the team the sighting is real.|清楚的照片讓隊員相信目擊紀錄是真的。','a photo of the sighting|目擊現場照片'],
    delicious:['🍓','One bite of the sweet berry makes the cook smile.|廚師咬了一口甜莓果，滿意地笑了。','a sweet berry|一顆甜莓果'],
    feast:['🍲','Many dishes fill the table for a celebration.|慶祝聚會的桌上擺滿了菜餚。','a full party table|擺滿菜的餐桌'],
    fond:['🐴','The child loves the pony and visits it every day.|孩子非常喜愛小馬，每天都來看牠。','a much-loved pony|一匹深受喜愛的小馬'],
    lesson:['🌧️','After getting soaked once, Lin always packs a raincoat.|淋過雨之後，小林出門總會帶雨衣。','a packed raincoat|收進背包的雨衣'],
    remarkable:['🐦','A tiny bird crosses an ocean in one amazing trip.|一隻小鳥完成了令人驚嘆的越洋旅行。','a tiny ocean-crossing bird|一隻越洋的小鳥'],
    snatch:['🥪','A gull swoops down and grabs the sandwich in a flash.|海鷗俯衝下來，轉眼間抓走了三明治。','a gull and a sandwich|海鷗與三明治'],
    story:['📖','The camper tells what happened to a lost turtle.|露營者講述小海龜迷路的經過。','the camper’s picture book|露營者的圖畫書'],
    bury:['🏖️','The turtle puts its eggs under the sand.|海龜將蛋藏在沙子底下。','a sandy nest|沙中的巢穴'],
    escape:['🐭','The mouse finds a hole and gets out of the box.|老鼠找到小洞，從箱子裡溜了出去。','a box with a hole|一個有洞的箱子'],
    habitat:['🪷','This marsh gives herons food, water, and shelter.|這片沼澤給蒼鷺食物、水和藏身處。','a marsh|一片沼澤'],
    journey:['⛵','The crew travels by boat from the shore to a far island.|船員從岸邊乘船抵達遙遠的小島。','a small sailing boat|一艘小帆船'],
    nature:['🦋','The scout sketches a wild butterfly resting on a leaf.|隊員畫下停在葉子上的野生蝴蝶。','a butterfly on a leaf|葉片上的蝴蝶'],
    peek:['🪟','A child peeps out from behind a window shade.|一個孩子從窗簾後面偷偷看一眼。','a window shade|一扇窗簾'],
    restless:['🐕','The puppy walks back and forth and cannot settle down.|小狗來回踱步，怎麼也靜不下來。','a pacing puppy|一隻踱步的小狗'],
    spy:['🔭','The scout spots a small owl hidden among the branches.|隊員發現藏在枝葉間的小貓頭鷹。','binoculars|一副望遠鏡'],
    adult:['🦅','The full-grown eagle flies back to its chick.|已長成的大鷹飛回雛鷹身旁。','a fully grown eagle|一隻已長成的鷹'],
    alive:['🐌','A snail lifts its feelers and begins to crawl.|蝸牛豎起觸角，開始向前爬。','a moving snail|正在爬動的蝸牛'],
    cover:['🧺','A cloth lies over the basket and keeps flies out.|一塊布蓋在籃子上，擋住蒼蠅。','a cloth and basket|一塊布與一個籃子'],
    fur:['🐇','Thick soft hair keeps the rabbit warm in winter.|厚軟的毛讓兔子在冬天保暖。','a rabbit’s winter coat|兔子冬季的毛皮'],
    giant:['🪨','The rock is bigger than the whole camping tent.|這塊石頭比整頂帳篷還大。','an enormous rock|一塊巨石'],
    groom:['🐈','A cat licks its paw and tidies the hair on its face.|貓舔了舔爪子，把臉上的毛整理好。','a cat washing its face|正在理毛的貓'],
    mammal:['🐬','A dolphin mother feeds milk to her calf.|海豚媽媽用乳汁餵養幼豚。','a dolphin and calf|母海豚與幼豚'],
    offspring:['🐣','The ducklings follow their mother into the pond.|小鴨跟著牠們的母親走進池塘。','a brood of ducklings|一群小鴨']
  };
  // A contrast where the other word is close in meaning can make an observation ambiguous.
  const overlap=[['stare','peek','glance','spy'],['mammal','adult','offspring','relationship','fur','groom','alive','nature','habitat'],['story','lesson','believe'],['feast','delicious'],['friendship','relationship','fond'],['giant','remarkable'],['journey','escape'],['different','proper','decide']];
  function contrasts(g,key){
    const blocked=new Set([key,...overlap.filter(a=>a.includes(key)).flat()]);
    // Nature and living things could describe many wild subjects; use clear human-made alternatives.
    const pool=key==='nature'||key==='alive'?['trade','decide','glance','cover','story']:Object.keys(fieldNotes);
    return pickRows(g,2,pool.filter(v=>!blocked.has(v)));
  }
  game('press',['Field Notes Press','野外小報社'],'📰',
    ['Print evidence from two independent reporters under the word headline. Leave out the mismatched reports.','為單字標題編輯兩份獨立報導，剔除不符合的觀察。'],null,
    ({g,w,t,pair,btn,brief,audioBtn,show,win,hint,meaning,on})=>{
      const scenes=window.AirmailScenes[w.word],other=contrasts(g,w.word),desks=[
        g.shuffle(scenes.map(([en,zh],i)=>({en,zh,match:!i}))),
        g.shuffle([w.word,...other].map(k=>{const [en,zh]=split(fieldNotes[k][1]);return {en,zh,match:k===w.word};}))];
      const picked=[null,null];
      function draw(){show(brief('Two reporters filed stories for this headline. Clip one fitting report from each desk.','兩個採訪台為這則英文標題交了稿。從每一台剪下一份貼切的報導。')+
        '<div class="fld-newspaper"><small>'+t('Island evening edition','島嶼晚報')+'</small><h3>'+w.word+'</h3><div class="fld-drawers">'+desks.map((deck,j)=>'<section><h4>'+t(j?'Field reporter':'Photo desk',j?'現場記者':'攝影台')+'</h4>'+deck.map((card,i)=>'<div class="fld-cliprow">'+btn('clip',t(card.en,card.zh),j+'-'+i,picked[j]===i)+(j===0?audioBtn('photo'+i,card.en):'')+'</div>').join('')+'</section>').join('')+'</div></div><div class="fld-controls">'+btn('print',t('Print edition','印製小報'),'',false,picked.includes(null))+'</div>');}
      on((a,i)=>{if(a==='clip'){const [j,k]=i.split('-').map(Number);picked[j]=k;draw();}else if(a==='print'){const failed=desks.findIndex((d,j)=>!d[picked[j]].match);if(failed<0)win();else{hint('The '+(failed?'field report':'photo caption')+' does not show '+w.word+'. Keep the headline and revise that clipping.','「'+(failed?'現場報導':'照片圖說')+'」和 '+w.word+' 沒對上，保留標題再換一則。');}}});draw();
    });

  game('theatre',['Pocket Playhouse','口袋劇場'],'🎭',
    ['The director gives one English word. Rehearse two different scenes that show it.','導演給出一個英文詞。用兩個不同場景演出它的意思。'],null,
    ({g,w,t,pair,em,btn,brief,audioBtn,show,win,hint,on})=>{
      const wrong=contrasts(g,w.word),props=g.shuffle([w.word,...wrong]),frames=g.shuffle(window.AirmailScenes[w.word].map((line,i)=>({line,match:i===0})));
      let cast=null,ending=null,acted=false;
      function draw(){const row=cast!==null?fieldNotes[props[cast]]:null;
        show(brief('Stage a two-scene show for the director. Cast the first scene and cue a second example.','依導演的英文主題排兩場戲。先選演出道具與角色，再為第二場下指令。')+
          '<div class="fld-theatre '+(acted?'fld-performing':'')+'"><div class="fld-actor">'+(row?row[0]:'🎭')+'</div><div class="fld-prop">'+(ending!==null?'🎬':'')+'</div></div>'+
          '<div class="fld-cue"><b>'+t('Scene one · audition','第一場・試演')+'</b><div class="fld-actions">'+props.map((k,i)=>btn('cast',em(fieldNotes[k][0])+pair(fieldNotes[k][2]),i,cast===i)).join('')+'</div>'+(row?'<div class="fld-rules">'+pair(row[1])+'</div>':'')+'</div>'+
          '<div class="fld-cue"><b>'+t('Scene two · director’s cue','第二場・導演指令')+'</b><div class="fld-actions">'+frames.map(({line},i)=>'<div class="fld-cutcue">'+btn('cue',t(...line),i,ending===i)+audioBtn('cue'+i,line[0])+'</div>').join('')+'</div></div><div class="fld-controls">'+btn('rehearse',t('Run both scenes','連演兩場'),'',false,cast===null||ending===null)+'</div>');}
      on((a,i)=>{if(a==='cast'){cast=+i;acted=false;}if(a==='cue'){ending=+i;acted=false;}if(a==='rehearse'){acted=true;draw();if(props[cast]===w.word&&frames[ending].match){win();return;}const where=props[cast]===w.word?2:1;hint('Scene '+where+' tells a different story. Try another performance of '+w.word+'.','第 '+where+' 場沒有演出 '+w.word+'。保留另一場，試試新的演法。');return;}draw();});draw();
    });

  const books=[
    {word:'friendship',also:['lesson','fond'],genre:0,icon:'🐰',passage:'Mouse helped Hare cross a stream. Later, Hare found Mouse a dry home. Two helpers became close pals.|小鼠幫野兔渡過小溪。後來，野兔替小鼠找到了乾爽的家。兩個願意幫忙的小傢伙成了好友。'},
    {word:'lesson',also:['story'],genre:0,icon:'🦊',passage:'Fox laughed at slow Snail. Then Snail found the lost seed. Fox learned to value every helper.|狐狸取笑緩慢的蝸牛。蝸牛卻找到了遺失的種子。狐狸學會珍惜每一位幫手。'},
    {word:'trade',also:['story','lesson'],genre:0,icon:'🍐',passage:'Hare had pears. Duck had apples. They swapped their fruit, and each learned what sharing could bring.|野兔有梨子，鴨子有蘋果。牠們交換水果，也體會到分享能帶來什麼。'},
    {word:'journey',also:['remarkable','story'],genre:1,icon:'⛴️',passage:'Bessie Coleman crossed the Atlantic to learn to fly in France. In 1921 she earned her pilot license there.|貝西．科爾曼橫越大西洋，到法國學習飛行。1921 年，她在那裡取得飛行執照。'},
    {word:'relationship',also:['story','remarkable'],genre:1,icon:'🛩️',passage:'Orville and Wilbur Wright were brothers. They worked together, built the Flyer, and tested it in 1903.|奧維爾與威爾伯．萊特是兄弟。他們一起設計製造飛行者一號，於 1903 年試飛。'},
    {word:'remarkable',also:['story'],genre:1,icon:'🔬',passage:'Marie Curie won a Nobel Prize in 1903. In 1911 she won another in a different science. That was an extraordinary first.|瑪麗．居禮於 1903 年得到諾貝爾獎，又於 1911 年在另一個科學領域獲獎，創下非凡紀錄。'},
    {word:'habitat',also:['nature','alive'],genre:2,icon:'🪷',passage:'A marsh supplies water, insects for food, and reeds for shelter. These help the frogs that live here.|沼澤供應水，還有作為食物的昆蟲以及可以躲藏的蘆葦，滿足青蛙在此生活的需要。'},
    {word:'mammal',also:['nature','offspring','relationship','alive'],genre:2,icon:'🐬',passage:'A dolphin breathes air. Its mother makes milk to feed her calf. Dolphins and whales belong to the same animal group.|海豚呼吸空氣，母海豚用乳汁哺育幼豚。海豚和鯨屬於同一類動物。'},
    {word:'offspring',also:['nature','relationship','alive'],genre:2,icon:'🦆',passage:'Ducklings hatch from eggs. These young birds are the next generation of their parents.|小鴨從蛋中孵化，是親鳥延續下來的新一代。'}
  ];
  game('library',['Library Dispatch','故事書分送站'],'📚',
    ['Find a passage for the reader’s English topic and send it to the right genre shelf.','依讀者的英文主題選出文章，再依文體送上書架。'],books.map(b=>b.word),
    ({g,w,t,pair,em,btn,brief,show,win,hint,meaning,on})=>{
      const match=books.find(b=>b.word===w.word),candidates=g.shuffle([match,...pickRows(g,2,books.filter(b=>b!==match&&!b.also.includes(w.word)))]);
      const shelves=[['🦉','Fable','寓言'],['🎞️','Narrative nonfiction','敘事類非虛構'],['📖','Expository text','說明文']];let card=null,shelf=0;
      function draw(){show(brief('Choose a book for this subject. File it on the shelf that fits how it is written.','替這個主題挑選文章，依它的寫作方式送上合適書架。')+
        '<div class="fld-catalog">'+candidates.map((b,i)=>btn('book',em(b.icon)+pair(b.passage),i,card===i)).join('')+'</div><div class="fld-library"><div class="fld-shelves">'+shelves.map(([ic,en,zh],i)=>'<section class="'+(i===shelf?'fld-current':'')+'">'+em(ic)+'<b>'+t(en,zh)+'</b></section>').join('')+'</div><div class="fld-chute" style="--slot:'+shelf+'">📗</div></div><div class="fld-controls">'+btn('turn','← <span class="fld-sr">Previous shelf</span>',-1)+btn('send',t('Dispatch book','送書上架'),'',false,card===null)+btn('turn','→ <span class="fld-sr">Next shelf</span>',1)+'</div>');}
      on((a,i)=>{if(a==='book')card=+i;else if(a==='turn')shelf=(shelf+(+i)+3)%3;else if(a==='send'){if(candidates[card]!==match){meaning();return;}if(shelf!==match.genre){const why=[['It uses talking animals to teach a lesson.','它用會說話的動物傳達道理。'],['It retells real events in order.','它依先後次序敘述真實事件。'],['It explains facts about a topic.','它在解釋這個主題的事實。']][match.genre];hint(...why);return;}win();return;}draw();});draw();
    });
})();
