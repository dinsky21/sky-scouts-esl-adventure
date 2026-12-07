(() => {
  'use strict';
  const A = window.Arcade;
  function add(id,title,icon,help,play){
    A.add({id,title,area:'field',icon,help,start(g){
      const board = document.createElement('div');
      board.className='field-lab field-'+id;
      g.stage.replaceChildren(board);
      const round=Math.max(0,Math.min(2,Number(g.round||1)-1));
      const text=(en,zh)=>g.pair(en,zh);
      const render=html=>{
        const focus=board.contains(document.activeElement) && document.activeElement.dataset;
        const key=focus?.act, idx=focus?.i;
        board.innerHTML=html;
        if(key) [...board.querySelectorAll('button:not(:disabled),input')].find(b=>b.dataset.act===key && b.dataset.i===idx)?.focus({preventScroll:true});
      };
      const button=(act,content,idx='',active=false,disabled=false)=>'<button type="button" data-act="'+act+'" data-i="'+idx+'"'+(active?' class="fld-selected" aria-pressed="true"':'')+(disabled?' disabled':'')+'>'+content+'</button>';
      const em=s=>'<span class="fld-icon" aria-hidden="true">'+s+'</span>';
      const head=(icon,en,zh)=>'<div class="fld-brief">'+em(icon)+'<div>'+text(en,zh)+'</div>'+button('hear','🔊 <span class="fld-sr">Listen / 朗讀</span>')+'</div>';
      let input=()=>{}, speech='',done=false;
      g.on(board,'click',e=>{
        const b=e.target.closest('button[data-act]'); if(!b || !board.contains(b)||done||!g.alive())return;
        if(b.dataset.act==='hear'){Promise.resolve(g.speak(speech)).then(played=>{if(played===false && g.alive())g.note('Read the clue on the card. English audio is unavailable on this device.','請閱讀卡片上的線索。這台裝置目前無法播放英文語音。');});return;}
        input(b.dataset.act,b.dataset.i);
      });
      function finish(){if(!done&&g.alive()){done=true;g.win();}}
      return play({g,board,round,text,em,head,button,render,finish,note:(en,zh)=>g.note(en,zh),
        listen:en=>{speech=en;},onInput:fn=>{input=fn;}});
    }});
  }
  const arrows=['⬆','➡','⬇','⬅'];
  const steps=[[0,-1],[1,0],[0,1],[-1,0]];
  add('field-grid',['Map Courier','方格地圖郵差'],'🗺️',
    ['Plan a route on the grid, then send the courier.','排好方格路線，再派出郵差。'],
    ({g,board,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const levels=[{start:[0,3],end:[2,1],water:[4,5,9,15],stamps:[8,11]}, {start:[3,3],end:[0,1],water:[6,10,12,2],stamps:[13,3]}, {start:[0,0],end:[3,2],water:[1,5,6,14],stamps:[13,7]}];
      const s=levels[round],coord=(x,y)=>'ABCD'[x]+String(y+1),target=coord(...s.end);
      let pos=[...s.start],queue=[],active=false,index=0,elapsed=0,stamped=false;
      const task='Deliver the letter to '+target+'. Stay on land.';
      listen(task);
      const draw=()=>render(head('✉️',task,'把信送到 '+target+'，避開水面。')+
        '<div class="fld-simhead"><b>'+(stamped?'✓':'🎟️')+'</b><span>'+text('Visit either stamp booth before delivering. Your route holds 14 moves.','送達前先拜訪任一郵戳站。路線紙帶最多可記錄 14 步。')+'</span></div><div class="fld-course"><div class="fld-gridmap" role="img" aria-label="Map. Start '+coord(...s.start)+'. Booths '+s.stamps.map(i=>coord(i%4,Math.floor(i/4))).join(', ')+'. Water '+s.water.map(i=>coord(i%4,Math.floor(i/4))).join(', ')+'. Destination '+target+'."><i></i>' +['A','B','C','D'].map(c=>'<i>'+c+'</i>').join('')+
        [0,1,2,3].map(y=>'<i>'+(y+1)+'</i>'+[0,1,2,3].map(x=>{
          const wet=s.water.includes(x+4*y),at=x===pos[0]&&y===pos[1],end=x===s.end[0]&&y===s.end[1];
          return '<b class="'+(wet?'fld-water':end?'fld-goal':s.stamps.includes(x+4*y)?'fld-stamp':'')+'">'+(at?'🚲':end?'📮':wet?'≈':s.stamps.includes(x+4*y)?'🎟️':'·')+'</b>';
        }).join('')).join('')+'</div></div><div class="fld-tape">'+(queue.map((d,i)=>'<b class="'+(i===index&&active?'fld-lit':'')+'">'+arrows[d]+'</b>').join('')||text('Route strip','路線紙帶'))+'</div>'+
        '<div class="fld-controls">'+arrows.map((a,i)=>button('arrow',a+' <span class="fld-sr">'+['Up','Right','Down','Left'][i]+'</span>',i,false,active||queue.length>=14)).join('')+
        button('undo',text('Undo','退一步'),'',false,active||!queue.length)+button('go',text('Deliver','出發'),'',false,active||!queue.length)+'</div>');
      function advance(){
        if(!active)return;
        const d=steps[queue[index]],x=pos[0]+d[0],y=pos[1]+d[1];
        if(x<0||x>3||y<0||y>3||s.water.includes(x+4*y)){
          active=false;pos=[...s.start];queue.splice(index);note('Route blocked. Keep the safe steps and try a new turn.','這一步被擋住了。已留下安全路段，試試另一個轉彎。');draw();return;
        }
        pos=[x,y];if(s.stamps.includes(x+4*y))stamped=true;index++;
        if(index===queue.length){
          active=false;
          if(x===s.end[0]&&y===s.end[1]&&stamped){draw();finish();return;}
          if(x===s.end[0]&&y===s.end[1])note('The postcard needs a stamp. Add a visit to a booth before the mailbox.','明信片上還沒有郵戳。安排先去任一郵戳站，再到郵筒。');
          else note('You reached '+coord(x,y)+'. Add more steps to reach '+target+'.','你到達 '+coord(x,y)+'。再加幾步到 '+target+'。');
          pos=[...s.start];
        }
        draw();
      }
      function handle(action,i){
        if(active)return;
        if(action==='arrow'&&queue.length<14)queue.push(+i);
        if(action==='undo')queue.pop();
        if(action==='go'&&queue.length){index=0;elapsed=.4;active=true;stamped=false;pos=[...s.start];}
        draw();
      }
      onInput(handle);
      g.frame(dt=>{if(active && (elapsed+=dt)>=.29){elapsed=0;advance();}});
      g.on(board,'keydown',e=>{const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i>=0){e.preventDefault();handle('arrow',i);}});
      draw();
    });

  add('field-budget',['Town Council','小鎮議事廳'],'🏘️',
    ['Choose projects, balance their effects, then test your town against the forecast.','比較工程效果，分配預算，再觀察小鎮能否撐過天氣考驗。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const towns=[
        {brief:['A storm is coming. Protect the creek and keep the road open on a small budget.','暴雨將至。用有限的預算保護溪流，也讓道路保持暢通。'],
          meters:[['🌊','Clean creek','溪流水質'],['🛤️','Safe roads','通行能力']],goal:[3,3],
          works:[['🌱','Grass buffer','溪岸護土草帶'],['🪨','Gravel road','碎石路面'],['🌿','Planted ditch','植草排水溝'],['🧹','Clear drains','清理排水口']],event:['Cloudburst','暴雨']},
        {brief:['A hot week is coming. Keep the library cool and help the garden survive on a small budget.','熱浪將至。圖書館要保持涼爽，菜園也需要保護。'],
          meters:[['📚','Cool library','館內涼爽度'],['🥕','Healthy garden','菜園健康度']],goal:[4,2],
          works:[['⛱️','Awning','圖書館遮陽棚'],['💧','Drip hose','菜園滴灌管'],['🌳','Shade trees','共用遮蔭樹'],['🪟','Shade screens','兩區遮陽網']],event:['Heat wave','熱浪']},
        {brief:['A dry week is coming. Save water and keep the farm path open on a small budget.','乾旱將至。農場要保住水源，也要讓小路暢通。'],
          meters:[['🚰','Saved water','留住的水'],['🚜','Farm access','農路通行力']],goal:[2,4],
          works:[['🛢️','Water tank','蓄水槽'],['🌉','Repair bridge','整修便橋'],['🌾','Plant banks','河岸植生護坡'],['🛠️','Mend leaks and ruts','修漏水與車轍']],event:['Dry spell','乾旱']},
      ];
      const town=towns[round], projects=[[2,3,0],[2,0,3],[3,2,2],[1,1,1]];
      const selected=new Set();let trial=false,success=false;
      function totals(){const sums=[0,0,0];for(const i of selected)projects[i].forEach((n,j)=>sums[j]+=n);return sums;}
      function draw(){
        const [cost,...points]=totals();
        const meters=town.meters.map(([icon,en,zh],i)=>'<section class="'+(points[i]>=town.goal[i]?'met':'')+'">'+em(icon)+'<b>'+text(en,zh)+'</b><meter min="0" max="6" value="'+points[i]+'"></meter><strong>'+points[i]+' / '+town.goal[i]+'</strong></section>').join('');
        const choices=town.works.map(([icon,en,zh],i)=>button('project',em(icon)+'<b>'+text(en,zh)+'</b><span>🪙 '+projects[i][0]+' · '+town.meters[0][0]+' +'+projects[i][1]+' · '+town.meters[1][0]+' +'+projects[i][2]+'</span>',i,selected.has(i),!selected.has(i)&&5-cost<projects[i][0])).join('');
        const result=trial?'<div class="fld-report '+(success?'fld-ok':'')+'">'+em(success?'🌈':'⛈️')+
          (success?text('The plan protected both town needs.','這個方案保住了兩項社區需要。'):text('The event hit. Check the meter below its target, then change a project.','天氣考驗來了。看看哪項服務沒達標，保留有效的工程，再調整投資。'))+'</div>':'';
        render(head('🏛️',...town.brief)+'<div class="fld-simhead"><b>🪙 '+(5-cost)+' / 5</b><span>'+text('Coins left · tap a project again to refund it.','剩餘金幣・再點已選工程可退款。')+'</span></div><div class="fld-meters">'+meters+'</div><div class="fld-works">'+choices+'</div>'+result+'<div class="fld-controls">'+button('fund',text('Test: '+town.event[0],'模擬'+town.event[1]))+'</div>');
      }
      listen(town.brief[0]);
      onInput((a,i)=>{i=+i;
        if(a==='project'){trial=false;if(selected.has(i))selected.delete(i);else if(5-totals()[0]>=projects[i][0])selected.add(i);draw();return;}
        if(a==='fund'){trial=true;const [,a0,b0]=totals();success=a0>=town.goal[0]&&b0>=town.goal[1];draw();if(success){finish();return;}const weak=a0<town.goal[0]?0:1;note(town.meters[weak][1]+' needs more protection. You can refund a project.',town.meters[weak][2]+'還需要保護。可取消原工程取回經費。');}
      });draw();
    });

  add('field-time',['Time Machine','時光放映機'],'🕰️',
    ['Restore an archive with a document, an object, and a place on the timeline.','用一份文件、一件實物和年代線修復歷史膠卷。'],
    ({g,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const archive=[
        {person:['the Wright brothers','萊特兄弟'],date:1903,index:1,icon:'🛩️',clue:['The flight came after the discovery of radium, but before Coleman earned her license.','這次飛行在發現鐳之後，也在科爾曼取得執照之前。'],doc:['📓','Flight log: a twelve-second flight in North Carolina.','飛行日誌：在北卡羅來納州飛行了十二秒。'],item:['🛩️','A model of the two-wing Flyer.','雙翼飛行者一號的模型。']},
        {person:['Bessie Coleman','貝西．科爾曼'],date:1921,index:2,icon:'👩🏾‍✈️',clue:['Her license came after the Flyer had already flown. Use the latest of the three reels.','她取得執照時，飛行者一號早已升空。她的膠卷是三者中最晚的。'],doc:['✉️','A student writes about flying lessons in France.','一名學生寫下在法國學飛行的經驗。'],item:['🪪','An international pilot license from France.','在法國取得的國際飛行執照。']},
        {person:['Marie Curie','瑪麗．居禮'],date:1898,index:0,icon:'⚗️',clue:['The discovery of radium came before the first powered Flyer and before Coleman’s license.','發現鐳早於有動力的飛行者一號升空，也早於科爾曼拿到執照。'],doc:['🧾','A lab note about a new element in a mineral.','研究筆記：礦物裡發現了新元素。'],item:['🧪','A model of a jar marked “radium.”','標著「鐳」的研究樣本瓶模型。']},
      ];
      const v=archive[round], years=[1898,1903,1921],order=[g.shuffle([0,1,2]),g.shuffle([0,1,2])],pins=[null,null];let year=null,reported=false;
      const story='The museum lost a film about '+v.person[0]+'. Match two pieces of evidence and find its place in time.';
      listen(story);
      function draw(){
        const drawer=(field,col,label)=>'<section><h4>'+text(...label)+'</h4>'+order[col].map(i=>{const [icon,en,zh]=archive[i][field];return button('pin',em(icon)+text(en,zh),col+'-'+i,pins[col]===i);}).join('')+'</section>';
        render(head('🎞️',story,'博物館遺失了'+v.person[1]+'的膠卷。找出兩件相符的證據，並還原它的年代。')+'<div class="fld-chronicle">'+em(v.icon)+'<b>'+text(...v.clue)+'</b></div><div class="fld-drawers">'+drawer('doc',0,['Documents','文件櫃'])+drawer('item',1,['Objects','實物櫃'])+'</div><div class="fld-timeline">'+years.map((y,i)=>button('year',y,i,year===i)).join('')+'</div>'+(reported?'<div class="fld-report fld-ok">'+em(v.icon)+text('Reel restored: '+v.person[0]+', '+v.date+'.','膠卷已修復：'+v.person[1]+'，'+v.date+' 年。')+'</div>':'')+'<div class="fld-controls">'+button('project',text('Project the reel','放映組合好的膠卷'),'',false,year===null||pins.includes(null))+'</div>');
      }
      onInput((a,i)=>{if(a==='pin'){const [col,k]=i.split('-').map(Number);pins[col]=k;}else if(a==='year')year=+i;else if(a==='project'){
        if(pins[0]!==round||pins[1]!==round){note(pins[0]!==pins[1]?'Those clues belong to different stories. Compare the document with the object.':'Those clues belong together, but whose story do they tell?',pins[0]!==pins[1]?'這兩件證據屬於不同故事。對照文件與實物再調整。':'兩件證據相符，但它們描述的是哪一位人物？');return;}
        if(year!==v.index){note('The objects match. Use the before-and-after clue to move the reel.','證物組合正確。依據先後線索移動膠卷的年份。');return;}
        reported=true;draw();finish();return;}draw();
      });draw();
    });

  add('field-weather',['Biome Weather Lab','棲地氣象艙'],'🌦️',
    ['Guide a habitat through three forecasts. Keep heat and water in the safe bands.','查看三天的天氣，讓棲地的溫度與水量持續留在安全範圍。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const climates=[
        [['A tropical rain forest needs warm air and lots of rain.','熱帶雨林又暖又多雨。'],[5,5],[[2,-1],[-1,2],[1,-2]],'🦜'],
        [['Make a hot desert for a cactus. Keep the air hot and the rain very low.','替仙人掌維持炎熱乾燥的沙漠。'],[5,1],[[2,-1],[-2,1],[1,2]],'🌵'],
        [['Make a cold Arctic desert. It is cold and gets very little rain or snow.','北極荒漠寒冷，降水稀少。'],[1,1],[[2,1],[-1,-1],[1,2]],'🦊']];
      const actions=[['🌤️','Observe','只觀察',0,0],['⛱️','Shade soil','遮蔭保水',-2,1],['🌀','Open vent','通風除濕',-1,-2],['☀️','Warm glass','暖房日照',2,-1],['💦','Mist leaves','噴灑細霧',-1,2]];
      const [brief,center,days,animal]=climates[round],clamp=n=>Math.min(8,Math.max(0,n)),sign=n=>(n>0?'+':'')+n;
      let heat=center[0],water=center[1],day=0,chosen=null,mist=2,failed=false;const history=[];
      function safe(n,c){return Math.abs(n-c)<=1;}
      function draw(){
        const viewDay=Math.max(0,Math.min(2,failed||day===3?day-1:day)),current=days[viewDay];
        const weather=current[0]>=2?'🌞':current[0]<0?'🌬️':'🌦️';
        const meters=[[heat,center[0],'🌡️','Heat','溫度'],[water,center[1],'💧','Water','水量']].map(([n,c,ic,en,zh])=>'<section class="'+(safe(n,c)?'met':'')+'">'+em(ic)+'<b>'+text(en,zh)+'</b><div class="fld-track">'+Array.from({length:9},(_,i)=>'<i class="'+(safe(i,c)?'safe ':'')+(i===n?'here':'')+'">'+(i===n?'●':'')+'</i>').join('')+'</div><small>'+n+' · '+text('safe '+(c-1)+'–'+(c+1),'安全 '+(c-1)+'–'+(c+1))+'</small></section>').join('');
        render(head('🌦️',...brief)+'<div class="fld-biome env-'+(heat<=2?0:heat>=4?2:1)+' rain-'+(water<=2?0:water>=4?2:1)+'"><span>'+weather+'</span><b>'+(heat<=2?'🏔️':water<=2?'🏜️':water>=4?'🌴':'🌳').repeat(3)+'</b><i>'+animal+'</i></div>'+
          '<div class="fld-meters">'+meters+'</div><div class="fld-simhead"><b>'+text('Day','第')+' '+(viewDay+1)+' / 3</b><span>'+text('Forecast','天氣預報')+' '+weather+' 🌡️ '+sign(current[0])+' · 💧 '+sign(current[1])+'</span></div><div class="fld-controls fld-treatments">'+actions.map(([ic,en,zh,h,w],i)=>button('pick',em(ic)+text(en,zh)+'<small>🌡️ '+sign(h)+' · 💧 '+sign(w)+(i===4?' · '+mist+'×':'')+'</small>',i,chosen===i,failed||day===3||i===4&&!mist)).join('')+'</div><div class="fld-controls">'+button('apply',text('Run one day','模擬一天'),'',false,failed||day===3||chosen===null)+button('back',text('Rewind a day','回到前一天'),'',false,!history.length||day===3&&!failed)+'</div>');
      }
      listen(brief[0]);
      onInput((a,i)=>{
        if(a==='back'&&history.length){[heat,water,day,mist]=history.pop();failed=false;chosen=null;draw();return;}
        if(a==='pick'&&!failed){chosen=+i;draw();return;}
        if(a!=='apply'||chosen===null||failed||day>=3)return;
        history.push([heat,water,day,mist]);const move=actions[chosen];
        heat=clamp(heat+days[day][0]+move[3]);water=clamp(water+days[day][1]+move[4]);if(chosen===4)mist--;day++;chosen=null;
        failed=!safe(heat,center[0])||!safe(water,center[1]);draw();
        if(failed){const warm=!safe(heat,center[0]);note(warm?'The heat left its safe band. Rewind and try a different shelter.':'Water left its safe band. Rewind and try a different shelter.',warm?'溫度超出安全範圍。回到前一天，換個措施。':'水量超出安全範圍。回到前一天，換個措施。');}
        else if(day===3)finish();else note('The habitat stayed healthy. Check tomorrow’s forecast.','棲地平安度過今天了。看看明天的天氣預報。');
      });draw();
    });

  add('field-energy',['Energy Relay','能量接力站'],'☀️',
    ['Feed the hunter twice, but leave both prey populations alive through three sunsets.','讓獵食者吃兩餐，也讓兩種獵物都能活過三個日落。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const webs=[
        {hunter:['🐸','frog','青蛙'],prey:[['🦗','Grasshoppers','蚱蜢'],['🪲','Plant-eating beetles','植食甲蟲']],sun:[[0,2],[2,0],[1,1]],start:[2,1]},
        {hunter:['🐦','songbird','鳴禽'],prey:[['🐛','Caterpillars','毛毛蟲'],['🦗','Grasshoppers','蚱蜢']],sun:[[2,0],[0,2],[1,1]],start:[1,2]},
        {hunter:['🦊','fox','狐狸'],prey:[['🐇','Rabbits','兔子'],['🐁','Field mice','田鼠']],sun:[[1,1],[0,2],[2,0]],start:[2,1]}];
      const w=webs[round],task='Help the '+w.hunter[1]+' get two energy tokens. Plants capture sunlight. Animals get energy by eating.';
      let day=0,meals=0,plants=[0,0],animals=w.start.slice(),failed=false;const history=[];
      const delta=(n,prev)=>n===prev?'':n>prev?' ▲':' ▼';
      function draw(){
        const viewDay=Math.max(0,Math.min(2,failed||day===3?day-1:day)),sun=w.sun[viewDay],prior=history.at(-1);
        render(head('☀️',task,'讓'+w.hunter[2]+'取得兩枚能量。植物吸收陽光，動物透過進食取得能量。')+
          '<div class="fld-simhead"><b>'+text('Day','第')+' '+(viewDay+1)+' / 3</b><span>'+w.hunter[0]+' '+text('Meals','餐數')+' '+meals+' / 2</span></div>'+
          '<div class="fld-patches">'+w.prey.map(([ic,en,zh],i)=>'<section><div class="fld-sunpatch"><strong>☀️ +'+sun[i]+'</strong>'+em(ic)+'</div><b>'+text(en,zh)+'</b><p>🌿 '+text('Plant energy','植物能量')+' <b>'+plants[i]+(prior?delta(plants[i],prior.plants[i]):'')+'</b></p><p>'+ic+' '+text('Animals','動物數量')+' <b>'+animals[i]+(prior?delta(animals[i],prior.animals[i]):'')+'</b></p>'+button('forage',text('Hunt here','在這裡覓食'),i,false,failed||day===3||!animals[i])+'</section>').join('')+'</div>'+
          '<div class="fld-rules">'+text('Each turn, hunt one animal or rest. Sun grows plants. Two plant-energy tokens grow a new animal if one still lives there.','每回合可捕食一隻或休息。日照增加植物能量；兩點植物能量能讓仍有動物的族群增加一隻。')+'</div><div class="fld-controls">'+button('rest',text('Rest until sunset','休息到日落'),'',false,failed||day===3)+button('back',text('Rewind a day','回到前一天'),'',false,!history.length||day===3&&!failed)+'</div>');
      }
      listen(task);
      onInput((a,i)=>{
        if(a==='back'&&history.length){const old=history.pop();({day,meals,plants,animals}=old);failed=false;draw();return;}
        if(failed||day===3||!['forage','rest'].includes(a))return;i=+i;
        history.push({day,meals,plants:plants.slice(),animals:animals.slice()});
        if(a==='forage'&&animals[i]){animals[i]--;meals++;}
        for(let k=0;k<2;k++){plants[k]=Math.min(6,plants[k]+w.sun[day][k]);if(plants[k]>=2&&animals[k]>0&&animals[k]<4){plants[k]-=2;animals[k]++;}}
        day++;failed=animals.includes(0)||day===3&&meals<2;draw();
        if(failed)note(animals.includes(0)?'That patch lost its last animal. Rewind and let the group grow.':'The hunter needs another meal. Rewind and change its plan.',animals.includes(0)?'這片草地失去最後一隻動物。回到前一天，讓族群先成長。':'獵食者還需要一餐。回到前一天，調整覓食計畫。');
        else if(day===3)finish();else note('Sunset! Check which patch grew before the next hunt.','日落了！看看哪一邊的族群變大，再決定下一次覓食。');
      });draw();
    });

  add('field-coast',['Coastline Crane','海岸清理吊臂'],'🛟',
    ['Study the tide. Choose a hook and rescue the litter before it drifts to sea.','看潮流方向、選吊具，在垃圾漂入外海前把它撈起。'],
    ({g,board,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const sets=[
        [['🥤','Plastic cup','塑膠杯','net'],['🦀','Crab','螃蟹'],['🥫','Steel can','鐵罐','magnet'],['🐚','Living snail','活海螺'],['🪼','Jellyfish','水母']],
        [['🦞','Lobster','龍蝦'],['🛍️','Plastic bag','塑膠袋','net'],['🐢','Turtle','海龜'],['🔩','Steel bolt','鋼螺栓','magnet'],['🐟','Fish','魚']],
        [['🧃','Drink box','飲料盒','net'],['🐟','Fish','魚'],['🦀','Crab','螃蟹'],['🐢','Turtle','海龜'],['⛓️','Lost steel chain','廢鋼鏈','magnet']]];
      const direction=round===1?-1:1,task='Keep this shore safe. Lift two pieces of litter and leave the animals in place.';
      let current=sets[round].slice(),slot=2,gear='net',recovered=0,turn=0,lost=false;const history=[];
      listen(task);
      function draw(){
        render(head('🛟',task,'保護這片海岸。吊走兩件垃圾，把動物留在原地。')+'<div class="fld-simhead"><b>'+text('Tide','潮汐')+' '+(turn+1)+'</b><span>'+text('Every lift moves the current one space. Watch the seaward end.','每次放下吊具，潮水就移動一格。留意靠外海的一端。')+'</span></div>'+
          '<div class="fld-shore"><div class="fld-rail"><span style="left:'+((slot+.5)*20)+'%">🏗️</span></div><div class="fld-beach-items">'+current.map((item,i)=>button('aim',item?em(item[0])+'<small>'+text(item[1],item[2])+'</small>':'≈',i,i===slot,lost)).join('')+'</div><div class="fld-current-flow">'+(direction===1?'→ → → 🌊':'🌊 ← ← ←')+'</div></div>'+
          '<div class="fld-controls">'+button('gear',text('Net: light litter','網子：輕垃圾'),'net',gear==='net',lost)+button('gear',text('Magnet: steel','磁鐵：鋼鐵'),'magnet',gear==='magnet',lost)+'</div><div class="fld-controls">'+button('left','← <span class="fld-sr">Left</span>','',false,lost||slot===0)+button('grab',text('Lower hook','放下吊具'),'',false,lost)+button('right','→ <span class="fld-sr">Right</span>','',false,lost||slot===4)+button('back',text('Rewind tide','回到上一潮'),'',false,!history.length)+'<output>♻️ '+recovered+' / 2</output></div>');
      }
      function act(a,i){
        if(a==='back'&&history.length){({current,slot,gear,recovered,turn}=history.pop());lost=false;draw();return;}
        if(lost)return;
        if(a==='aim')slot=+i;else if(a==='left')slot=Math.max(0,slot-1);else if(a==='right')slot=Math.min(4,slot+1);else if(a==='gear')gear=i;else if(a==='grab'){
          history.push({current:current.slice(),slot,gear,recovered,turn});const obj=current[slot];
          if(obj?.[3]===gear){current[slot]=null;recovered++;}
          else if(obj?.[3])note(gear==='net'?'Heavy steel slips out of the net. Watch it drift.':'The magnet cannot lift this material. Watch it drift.',gear==='net'?'鋼鐵太重，從網子滑走了。注意它漂到哪裡。':'磁鐵吸不起這種材質。注意它漂到哪裡。');
          else note('The hook came up empty. The tide is moving.','吊具空手回來，潮流正在移動。');
          if(recovered===2){draw();finish();return;}
          const outgoing=direction>0?current.pop():current.shift();if(direction>0)current.unshift(null);else current.push(null);turn++;
          if(outgoing?.[3]){lost=true;note('A piece of litter drifted out to sea. Rewind and rescue it sooner.','一件垃圾漂出海了。倒回上一潮，優先撈起快出海的那件。');}
        }draw();
      }
      g.on(board,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowLeft'?'left':'right');}});onInput(act);draw();
    });

  add('field-strata',['Rock Record Bridge','地層證據橋'],'🪨',
    ['Join two samples that give evidence of the same ancient habitat.','從兩側剖面連出能證明同一古環境的化石。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      // A layer with no fossil is visible in only one of the river-cut exposures.
      const beds={
        sea:[['🐚','Sea snail shell','海螺化石'],['🪸','Ancient coral','古珊瑚化石']],
        woods:[['🍃','Forest fern print','林下蕨葉痕'],['🪵','Forest tree trunk','森林樹幹化石']],
        lake:[['🐟','Freshwater fish fossil','淡水魚化石'],['🐌','Lake snail shell','湖螺化石']],
        bare:[['🪨','Plain rock','未見化石'],['🪨','Plain rock','未見化石']]};
      const pairs=[['sea','The land was once under the sea.','這裡曾經是海洋。'],['woods','A forest once grew here.','這裡曾經有森林。'],['lake','A freshwater lake was once here.','這裡曾經有淡水湖。']];
      const [needed,claim,zclaim]=pairs[round];
      const left=['woods','lake','sea'],right=['woods','bare','lake','sea'];
      let selected=[null,null],relative=null;
      const comparison=[['forest','森林',0],['lake','湖泊',1],['sea','海洋',1]][round];
      listen(claim+' Find one fossil on each cliff that supports this claim.');
      function draw(){render(head('🪨',claim+' Find evidence on both cliffs.',zclaim+' 兩邊各找一件支持這個說法的化石。')+
        '<div class="fld-strata">'+[left,right].map((list,side)=>'<section><h4>'+text(side?'East cliff':'West cliff',side?'東岩壁':'西岩壁')+'</h4>'+list.map((bed,i)=>{
          const [ic,en,zh]=beds[bed][side];return '<div class="bed-'+bed+'">'+button('sample',em(ic)+text(en,zh),side+'-'+i,selected[side]===i)+'</div>';}).join('')+'</section>').join('<span class="fld-river" aria-hidden="true">≈</span>')+'</div><div class="fld-rules">'+text('The rock layers have not flipped. Deeper layers are older. Did the habitat you are tracing come before or after the '+comparison[0]+'?','地層未曾翻轉，越深越古老。你正在追蹤的棲地，比'+comparison[1]+'環境更早還是更晚？')+'</div><div class="fld-controls">'+button('relation',text('Before','更早'),0,relative===0)+button('relation',text('After','更晚'),1,relative===1)+button('bridge',text('File the rock record','送出地層紀錄'),'',false,selected.some(i=>i===null)||relative===null)+'</div>');}
      onInput((a,i)=>{if(a==='sample'){const [side,j]=i.split('-').map(Number);selected[side]=j;draw();}if(a==='relation'){relative=+i;draw();}if(a==='bridge'){if(left[selected[0]]===needed&&right[selected[1]]===needed){if(relative===comparison[2])finish();else note('Both fossils fit. Compare how deep their layer is with the other habitat.','兩件化石都吻合。再比較兩種棲地的地層深度。');return;}note('Look at what each fossil used to be. Its habitat matters more than its height on the cliff.','看看化石原本是什麼生物。牠住過哪裡，比岩層現在的高度更重要。');}});draw();
    });

  add('field-press',['Field Notes Press','野外小報社'],'📰',
    ['Edit an original report. Print only details that support its headline.','編輯原創觀察報導，將支持主題的證據送印。'],
    ({round,text,head,button,render,finish,note,listen,onInput})=>{
      const reports=[
        [['Eagle parents care for their young','親鷹照顧幼鷹'],[['The adult brings fish to the nest.','成鷹把魚帶回巢裡。',1],['I wear green boots.','我穿著綠色雨靴。',0],['The adult keeps the chicks warm.','成鷹替幼鷹保暖。',1]]],
        [['The pond gives frogs what they need','池塘供應青蛙生活所需'],[['My notebook has blue lines.','我的筆記本有藍色橫線。',0],['Insects in the pond give frogs food.','池塘裡的昆蟲是青蛙的食物。',1],['Reeds give frogs a place to hide.','蘆葦是青蛙躲藏的地方。',1]]],
        [['Neighbors protect the beach','居民一起保護海灘'],[['Neighbors pick up plastic bags.','居民撿起塑膠袋。',1],['They keep people away from turtle nests.','他們引導遊客遠離海龜巢。',1],['My bus has four wheels.','我的公車有四個輪子。',0]]]];
      const [title,lines]=reports[round];const clipped=new Set();let caption=null;
      const captions=[
        [['The chicks get food from a parent.','親鳥為雛鳥送來食物。',0],['Every eagle eats only fish.','所有鷹都只吃魚。',-1],['A parent helps warm the chicks.','親鳥替雛鳥保暖。',2]],
        [['Reeds can hide a frog.','青蛙能藏在蘆葦間。',2],['Frogs find insects here.','青蛙在這裡找到昆蟲。',1],['All ponds stay full forever.','所有池塘的水永遠不會變少。',-1]],
        [['No turtle will ever need help again.','海龜永遠不會再需要幫助。',-1],['The neighbors remove litter.','居民清走垃圾。',0],['The nests get protection from visitors.','海龜巢受到保護，遊客不會靠近。',1]],
      ][round];
      listen(title[0]+'. '+lines.map(l=>l[0]).join(' '));
      function draw(){render(head('✂️','Clip two details for the headline. You can tap a clipping to return it.','為標題剪下兩則相關細節。再點一次就能放回。')+
        '<div class="fld-newspaper"><small>'+text('Original field report','原創觀察短文')+'</small><h3>'+text(...title)+'</h3><div class="fld-copy">'+lines.map(([en,zh],i)=>clipped.has(i)?'<div class="fld-cutout">✂</div>':button('clip',text(en,zh),i)).join('')+'</div><div class="fld-clips">'+[...clipped].map(i=>button('clip',text(lines[i][0],lines[i][1]),i,true)).join('')+'</div></div><div class="fld-rules">'+text('Choose a photo caption that your clippings can prove.','為照片挑選一句能用剪報證明的圖說。')+'</div><div class="fld-actions">'+captions.map(([en,zh],i)=>button('caption',text(en,zh),i,caption===i)).join('')+'</div><div class="fld-controls">'+button('print',text('Print this edition','印製小報'),'',false,clipped.size!==2||caption===null)+'</div>');}
      onInput((a,i)=>{i=+i;if(a==='clip'){if(clipped.has(i))clipped.delete(i);else if(clipped.size===2)note('Return one clipping to make room.','先放回一則剪報騰出空間。');else clipped.add(i);draw();}if(a==='caption'){caption=i;draw();}if(a==='print'){if([...clipped].length===2 && [...clipped].every(j=>lines[j][2])){if(caption!==null&&clipped.has(captions[caption][2]))finish();else note('That caption makes a claim your notes do not prove. Try a more careful caption.','這句圖說超出了觀察紀錄能證明的事。試試另一句。');}else note('One detail belongs in a different report. Read the headline and return that clipping.','其中一則與標題無關。重讀標題，放回那張剪報。');}});draw();
    });

  add('field-theatre',['Pocket Playhouse','口袋劇場'],'🎭',
    ['Read a tiny original play. Cast the actor, set the stage, and perform the event.','讀原創短劇、選角、設景，再演出文中發生的事。'],
    ({g,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const casts=[['🦊','Fox','狐狸'],['🐇','Rabbit','兔子'],['🐢','Turtle','烏龜']];
      const sets=[['🌳','Woods','林地'],['🌾','Meadow','草地'],['🪷','Pond','池塘']];
      const cues=[['🔔','Ring the bell','搖鈴'],['🧺','Lift the basket','提起籃子'],['🍃','Push the leaf','推動葉子']];
      const plays=[
        [['Fox waits in the meadow. When her friend arrives, Fox rings a bell.','狐狸在草地等朋友。朋友抵達時，狐狸搖響鈴鐺。'],[0,1,0]],
        [['At the pond, Rabbit spots a basket on the path. He lifts it so the ducklings can pass.','在池塘邊，兔子看到步道上的籃子。他將籃子提起來，讓小鴨通過。'],[1,2,1]],
        [['Turtle stops in the woods. A leaf blocks a little ant. Turtle pushes the leaf away.','烏龜在林地停下來。一片葉子擋住小螞蟻，烏龜把葉子推開。'],[2,0,2]]];
      const [story,correct]=plays[round],picks=[null,null,null];let step=0,rehearsal=false;listen(story[0]);
      const titles=[['Cast','主角'],['Set','布景'],['Action','動作']];
      const choices=[casts,sets,cues],trays=choices.map(items=>g.shuffle(items.map((_,i)=>i)));
      function draw(){
        render(head('📜',...story)+'<div class="fld-theatre '+(rehearsal?'fld-performing':'')+'"><span class="fld-curtain"></span><div class="fld-backdrop">'+(picks[1]===null?'':sets[picks[1]][0].repeat(3))+'</div><div class="fld-actor">'+(picks[0]===null?'✦':casts[picks[0]][0])+'</div><div class="fld-prop">'+(picks[2]===null?'':cues[picks[2]][0])+'</div></div>'+
          '<div class="fld-actions">'+titles.map(([en,zh],j)=>button('track',text(en,zh)+' '+(picks[j]===null?'○':choices[j][picks[j]][0]),j,step===j)).join('')+'</div>'+
          '<div class="fld-cue"><div class="fld-actions">'+trays[step].map(i=>{const [ic,en,zh]=choices[step][i];return button('stage',em(ic)+text(en,zh),i,picks[step]===i);}).join('')+'</div></div><div class="fld-controls">'+button('rehearse',text('Rehearse this version','排演這個版本'),'',false,picks.includes(null))+'</div>');
      }
      onInput((a,i)=>{i=+i;
        if(a==='track'){rehearsal=false;step=i;}
        if(a==='stage'){rehearsal=false;picks[step]=i;const next=picks.indexOf(null);if(next>=0)step=next;}
        if(a==='rehearse'){
          rehearsal=true;const wrong=picks.findIndex((n,j)=>n!==correct[j]);
          if(wrong===-1){draw();finish();return;}
          step=wrong;const hints=[['Your actor performs the scene, but the script gives the job to someone else. Recast it.','舞台上的演員做出了動作，但劇本把任務交給了別人。換個主角。'],['The action works, but this backdrop puts the scene in a different place.','動作演得出來，但舞台背景讓故事發生在別處。'],['Watch your prop. Is that what the character does in the script?','看看舞台上的道具。這和劇本中的動作相符嗎？']];note(...hints[wrong]);
        }draw();
      });draw();
    });

  add('field-library',['Library Dispatch','故事書分送站'],'📚',
    ['Turn the library sorter and send each original passage to its genre shelf.','轉動分類台，讓每段原創文字前往合適的文體書架。'],
    ({g,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const shelves=[['🦉','Fable','寓言'],['🛩️','Narrative nonfiction','敘事類非虛構'],['📖','Expository text','說明文']];
      const stories=[
        [['Crow laughs at slow Snail. Then Snail finds the lost seed. Crow learns to value every helper.','烏鴉取笑慢吞吞的蝸牛。蝸牛卻找到了遺失的種子。烏鴉學會珍惜每位幫手。',0],
         ['In 1903, Orville Wright lay on the Flyer. The engine started, and the airplane lifted off.','1903 年，奧維爾．萊特趴在飛行者一號上。引擎啟動，飛機升空了。',1],
         ['A globe is a round model of Earth. It shows land and water on a curved surface.','地球儀是地球的球形模型，在曲面上呈現陸地和水域。',2]],
        [['Frog kept all the shade for herself. When she shared it, she gained a friend.','青蛙獨占陰涼處。後來她願意分享，也因此交到一位朋友。',0],
         ['Bessie Coleman traveled to France to learn to fly. In 1921, she earned her pilot license.','貝西．科爾曼前往法國學飛行。1921 年，她取得了飛行執照。',1],
         ['A pond holds still water. Frogs use its plants for shelter and find insects there.','池塘裡是平靜的水。青蛙在水生植物中藏身，也在那裡找到昆蟲。',2]],
        [['Fox hid the last apple. When a storm came, Mouse shared her food. Fox learned to share, too.','狐狸藏起最後一顆蘋果。暴風雨來臨時，老鼠分享食物，狐狸也學會了分享。',0],
         ['Marie Curie studied a mineral with Pierre. In 1898, they announced that they had found radium.','瑪麗．居禮與皮耶研究礦物。1898 年，兩人宣布發現了鐳。',1],
         ['Earth has layers. The crust is thin. The mantle below it is much thicker.','地球有分層。地殼很薄，下方的地函厚得多。',2]]];
      const parcels=g.shuffle(stories[round].slice());let index=0,shelf=0,stamp=null;const sent=[0,0,0];
      const clues=[['A made-up story teaches a lesson.','虛構故事教人一個道理。'],['It tells true events in order.','依照順序敘述真實發生的事件。'],['It explains facts about a topic.','用事實解釋一個主題。']];
      const stampOrder=g.shuffle([0,1,2]);
      function draw(){const passage=parcels[index];listen(passage[0]);render(head('📘',passage[0],passage[1])+'<div class="fld-library"><div class="fld-shelves">'+shelves.map(([ic,en,zh],i)=>'<section class="'+(i===shelf?'fld-current':'')+'">'+em(ic)+'<b>'+text(en,zh)+'</b><small>'+('▣'.repeat(sent[i])||'—')+'</small></section>').join('')+'</div><div class="fld-chute" style="--slot:'+shelf+'">📗</div></div><div class="fld-controls">'+button('turn','← <span class="fld-sr">Previous shelf</span>',-1)+button('turn','→ <span class="fld-sr">Next shelf</span>',1)+'<output>'+index+' / 3</output></div><div class="fld-rules">'+text('Stamp the reason for your shelf choice.','為這本書蓋上能說明分類理由的印章。')+'</div><div class="fld-actions">'+stampOrder.map(j=>button('reason',text(...clues[j]),j,stamp===j)).join('')+'</div><div class="fld-controls">'+button('send',text('Dispatch book','送書上架'),'',false,stamp===null)+'</div>');}
      onInput((a,i)=>{if(a==='reason'){stamp=+i;draw();return;}if(a==='turn'){shelf=(shelf+(+i)+3)%3;draw();return;}if(a==='send'){const correct=parcels[index][2];if(shelf!==correct||stamp!==correct){if(shelf!==stamp)note('Your stamp and shelf disagree. Compare what the passage does with the shelf label.','印章和書架的意思不同。再比較文章的寫作方式與書架名稱。');else note(...clues[correct]);return;}sent[shelf]++;index++;stamp=null;if(index===parcels.length){finish();return;}draw();}});draw();
    });
})();
