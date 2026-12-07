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
      const levels=[{start:[0,3],end:[2,1],water:[4,5,9,15]}, {start:[3,3],end:[0,1],water:[6,10,12,2]}, {start:[0,0],end:[3,2],water:[1,5,9,10]}];
      const s=levels[round],coord=(x,y)=>'ABCD'[x]+String(y+1),target=coord(...s.end);
      let pos=[...s.start],queue=[],active=false,index=0,elapsed=0;
      const task='Deliver the letter to '+target+'. Stay on land.';
      listen(task);
      const draw=()=>render(head('✉️',task,'把信送到 '+target+'，避開水面。')+
        '<div class="fld-course"><div class="fld-gridmap" role="img" aria-label="Map / 方格圖"><i></i>'+['A','B','C','D'].map(c=>'<i>'+c+'</i>').join('')+
        [0,1,2,3].map(y=>'<i>'+(y+1)+'</i>'+[0,1,2,3].map(x=>{
          const wet=s.water.includes(x+4*y),at=x===pos[0]&&y===pos[1],end=x===s.end[0]&&y===s.end[1];
          return '<b class="'+(wet?'fld-water':end?'fld-goal':'')+'">'+(at?'🚲':end?'📮':wet?'≈':'·')+'</b>';
        }).join('')).join('')+'</div></div><div class="fld-tape">'+(queue.map((d,i)=>'<b class="'+(i===index&&active?'fld-lit':'')+'">'+arrows[d]+'</b>').join('')||text('Route strip','路線紙帶'))+'</div>'+
        '<div class="fld-controls">'+arrows.map((a,i)=>button('arrow',a+' <span class="fld-sr">'+['Up','Right','Down','Left'][i]+'</span>',i,false,active||queue.length>=14)).join('')+
        button('undo',text('Undo','退一步'),'',false,active||!queue.length)+button('go',text('Deliver','出發'),'',false,active||!queue.length)+'</div>');
      function advance(){
        if(!active)return;
        const d=steps[queue[index]],x=pos[0]+d[0],y=pos[1]+d[1];
        if(x<0||x>3||y<0||y>3||s.water.includes(x+4*y)){
          active=false;pos=[...s.start];queue.splice(index);note('Route blocked. Keep the safe steps and try a new turn.','這一步被擋住了。已留下安全路段，試試另一個轉彎。');draw();return;
        }
        pos=[x,y];index++;
        if(index===queue.length){
          active=false;
          if(x===s.end[0]&&y===s.end[1]){draw();finish();return;}
          note('You reached '+coord(x,y)+'. Add more steps to reach '+target+'.','你到達 '+coord(x,y)+'。再加幾步到 '+target+'。');
          pos=[...s.start];
        }
        draw();
      }
      function handle(action,i){
        if(active)return;
        if(action==='arrow'&&queue.length<14)queue.push(+i);
        if(action==='undo')queue.pop();
        if(action==='go'&&queue.length){index=0;elapsed=.4;active=true;pos=[...s.start];}
        draw();
      }
      onInput(handle);
      g.frame(dt=>{if(active && (elapsed+=dt)>=.29){elapsed=0;advance();}});
      g.on(board,'keydown',e=>{const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i>=0){e.preventDefault();handle('arrow',i);}});
      draw();
    });

  add('field-budget',['Town Council','小鎮議事廳'],'🏘️',
    ['Spend the town’s tokens on the projects that meet its needs.','用有限經費完成鎮上最需要的工程。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const cases=[
        {story:['Rain washed soil into the creek. Plant two rows of grass and install one litter bin.','雨水把泥土沖進小溪。種兩排草來護土，再設一個垃圾桶。'],projects:[['🌾','Grass row','護土草帶'],['🗑️','Litter bin','垃圾桶'],['🎡','Ferris wheel','摩天輪']],need:[2,1,0]},
        {story:['The library roof leaks in two places. The park has room for one shade tree.','圖書館屋頂有兩處漏水，公園還缺一棵遮蔭樹。'],projects:[['🌳','Shade tree','遮蔭樹'],['🛠️','Roof repair','修補屋頂'],['🎆','Fireworks','煙火']],need:[1,2,0]},
        {story:['Farmers need one water tank. Two muddy paths need gravel so people can use them.','農民需要一座蓄水槽。有兩條泥路要鋪碎石才方便通行。'],projects:[['🎈','Balloon arch','氣球拱門'],['🚰','Water tank','蓄水槽'],['🪨','Gravel path','碎石路']],need:[0,1,2]}];
      const v=cases[round],spent=[0,0,0],left=()=>3-spent.reduce((a,b)=>a+b,0);listen(v.story[0]);
      function draw(){render(head('🏛️',...v.story)+'<div class="fld-budget-balance">🪙 '+left()+' / 3</div><div class="fld-triple">'+v.projects.map(([icon,en,zh],i)=>
        '<section>'+em(icon)+'<b>'+text(en,zh)+'</b><div class="fld-pips">'+('●'.repeat(spent[i])+'○'.repeat(3-spent[i]))+'</div><div>'+button('minus','− <span class="fld-sr">'+en+'</span>',i,false,!spent[i])+button('plus','+ <span class="fld-sr">'+en+'</span>',i,false,!left())+'</div></section>').join('')+'</div><div class="fld-controls">'+button('fund',text('Fund the projects','執行預算'),'',false,left()>0)+'</div>');}
      onInput((act,i)=>{i=+i;if(act==='plus'&&left())spent[i]++;if(act==='minus'&&spent[i])spent[i]--;if(act==='fund'){if(v.need.every((n,j)=>spent[j]===n)){finish();return;}const j=v.need.findIndex((n,k)=>spent[k]<n);note('The town still needs more for '+v.projects[j][1]+'. Move a token.','「'+v.projects[j][2]+'」的經費還不夠，挪一枚金幣過來。');}draw();});draw();
    });

  add('field-time',['Time Machine','時光放映機'],'🕰️',
    ['Tune the time machine to recover a historic scene.','依據檔案線索校準年份，找回歷史畫面。'],
    ({g,board,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const events=[
        [1903,'🛩️','The Wright brothers made a powered, controlled airplane flight in 1903. Set the year to see it.','萊特兄弟在 1903 年完成有動力、可控制的飛行。調到那一年去看看。','Orville and Wilbur Wright','奧維爾與威爾伯．萊特'],
        [1921,'👩🏾‍✈️','In 1921 Bessie Coleman earned a pilot license in France. Find her year in the archive.','貝西．科爾曼於 1921 年在法國取得飛行執照。找到這一年的檔案。','Bessie Coleman','貝西．科爾曼'],
        [1898,'🔬','Marie and Pierre Curie announced the discovery of radium in 1898. Find that year.','瑪麗與皮耶．居禮在 1898 年宣布發現鐳。找到那一年的資料。','Marie and Pierre Curie','瑪麗與皮耶．居禮']];
      const [target,icon,en,zh,name,nzh]=events[round];let year=[1911,1909,1906][round],projected=false;listen(en);
      const endings=[['🛩️','The Flyer lifts off at Kitty Hawk.','飛行者一號在基蒂霍克一帶升空。'],['🪪','Coleman earns her pilot license.','科爾曼取得飛行執照。'],['⚗️','The Curies announce a new element.','居禮夫婦宣布發現新元素。']];
      function draw(){render(head('🎞️',en,zh)+'<div class="fld-archive"><div class="fld-portrait">'+em(projected?endings[round][0]:icon)+'</div><div><small>'+text('Archive reel','歷史膠卷')+'</small><h3>'+text(name,nzh)+'</h3><output>'+year+'</output></div></div>'+(projected?'<div class="fld-projected">'+em(endings[round][0])+text(...endings[round].slice(1))+'</div>':'')+
        '<label class="fld-slider">'+text('Set the year','設定年份')+'<input type="range" data-act="year" min="1895" max="1925" value="'+year+'"></label><div class="fld-controls">'+[-5,-1,1,5].map(n=>button('step',(n>0?'+':'')+n,n)).join('')+button('project',text('Project scene','放映畫面'))+'</div>');}
      onInput((a,i)=>{if(a==='step'){year=Math.min(1925,Math.max(1895,year+(+i)));draw();}if(a==='project'){if(year===target){projected=true;draw();finish();}else if(year<target)note('Too early. Turn forward in time.','太早了，把年份往後調。');else note('Too late. Turn back in time.','太晚了，把年份往前調。');}});
      g.on(board,'input',e=>{if(e.target.dataset.act==='year'){year=Number(e.target.value);board.querySelector('output').textContent=year;}});draw();
    });

  add('field-weather',['Biome Weather Lab','棲地氣象艙'],'🌦️',
    ['Set the climate. Watch how temperature and rainfall change the habitat.','調整氣溫和降水，觀察環境如何改變。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const climates=[['A tropical rain forest needs warm air and lots of rain.','熱帶雨林又暖又多雨。',2,2,'🦜'],['Make a hot desert for a cactus. Keep the air hot and the rain very low.','替仙人掌建立炎熱的沙漠，氣溫高而降水稀少。',2,0,'🌵'],['Make a cold Arctic desert. It is cold and gets very little rain or snow.','建立寒冷的北極荒漠，氣溫很低，雨雪也很少。',0,0,'🦊']];
      const [en,zh,wantT,wantR,animal]=climates[round];let temp=1,rain=1;listen(en);
      const temps=['−12°C','12°C','28°C'],rains=['10 cm','85 cm','240 cm'];
      function draw(){const scene=temp===0?'🏔️':rain===0?'🏜️':rain===2?'🌴':'🌳';
        render(head('🌦️',en,zh)+'<div class="fld-biome env-'+temp+' rain-'+rain+'"><span>'+(['☀️','🌥️','🌧️'][rain])+'</span><b>'+scene+scene+scene+'</b><i>'+animal+'</i></div><div class="fld-twocol">'+
        [[text('Typical temperature','代表氣溫'),temps,temp,'temp'],[text('Water per year','年降水量'),rains,rain,'rain']].map(([name,labels,i,act])=>'<section><b>'+name+'</b><div class="fld-dial">'+button(act,'− <span class="fld-sr">'+text('Decrease','降低')+' '+name+'</span>',-1,false,i===0)+'<output>'+labels[i]+'</output>'+button(act,'+ <span class="fld-sr">'+text('Increase','提高')+' '+name+'</span>',1,false,i===2)+'</div></section>').join('')+'</div><div class="fld-controls">'+button('test',text('Test the habitat','測試棲地'))+'</div>');}
      onInput((a,i)=>{if(a==='temp')temp=Math.max(0,Math.min(2,temp+(+i)));if(a==='rain')rain=Math.max(0,Math.min(2,rain+(+i)));if(a==='test'){if(temp===wantT&&rain===wantR){finish();return;}if(temp!==wantT)note(temp<wantT?'Make the air warmer.':'Make the air colder.',temp<wantT?'氣溫要再高些。':'氣溫要再低些。');else note(rain<wantR?'This habitat needs more rain.':'This habitat needs less rain or snow.',rain<wantR?'這種棲地需要更多雨水。':'這種棲地需要更少的雨雪。');}draw();});draw();
    });

  add('field-energy',['Energy Relay','能量接力站'],'☀️',
    ['Move energy from sunlight through a living food chain.','讓陽光的能量透過食物鏈傳遞。'],
    ({round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const chains=[
        [['🌱','Grass','草'],['🦗','Grasshopper','蚱蜢'],['🐸','Frog','青蛙']],
        [['🌿','Leaves','葉子'],['🐛','Caterpillar','毛毛蟲'],['🐦','Songbird','鳴禽']],
        [['🌾','Grass','草'],['🐇','Rabbit','兔子'],['🦊','Fox','狐狸']]];
      const c=chains[round],stock=[3,0,0,0],need=2;
      const task='Help the '+c[2][1].toLowerCase()+' get two energy tokens. Plants capture sunlight. Animals get energy by eating.';
      const ztask='把兩枚能量送到'+c[2][2]+'。植物靠日照獲得能量，動物靠取食獲得能量。';
      listen(task);let pulse=-1;
      function draw(){render(head('🔋',task,ztask)+'<div class="fld-chain">'+[['☀️','Sunlight','陽光'],...c].map(([ic,en,zh],i)=>'<section class="'+(pulse===i?'fld-pulse':'')+'">'+em(ic)+'<b>'+text(en,zh)+'</b><div class="fld-energy-pips">'+('●'.repeat(stock[i])||'–')+'</div></section>').join('')+'</div><div class="fld-actions">'+
        [text('Catch sunlight','吸收陽光'),text(c[1][1]+' eats','讓'+c[1][2]+'進食'),text(c[2][1]+' eats','讓'+c[2][2]+'進食')].map((l,i)=>button('send',l,i)).join('')+'</div>');}
      onInput((a,i)=>{if(a!=='send')return;i=+i;if(!stock[i]){const source=i===0?['sunlight','陽光']:c[i-1].slice(1);note('No energy here yet. Start with '+source[0]+'.','這一站還沒有能量，先從'+source[1]+'補充。');return;}stock[i]--;stock[i+1]++;pulse=i+1;draw();if(stock[3]>=need)finish();});draw();
    });

  add('field-coast',['Coastline Crane','海岸清理吊臂'],'🛟',
    ['Move the crane above litter. Leave living things on the shore.','操作吊臂撿走垃圾，讓生物留在岸邊。'],
    ({g,board,round,text,em,head,button,render,finish,note,listen,onInput})=>{
      const sets=[
        [['🥤','Cup','飲料杯',1],['🦀','Crab','螃蟹',0],['🥫','Can','空罐',1],['🐚','Living snail','活海螺',0],['🪼','Jellyfish','水母',0]],
        [['🦞','Lobster','龍蝦',0],['🛍️','Plastic bag','塑膠袋',1],['🐢','Turtle','海龜',0],['🍼','Lost bottle','廢棄瓶子',1],['🐟','Fish','魚',0]],
        [['🧃','Drink box','飲料盒',1],['🐟','Fish','魚',0],['🦀','Crab','螃蟹',0],['🐢','Turtle','海龜',0],['🛞','Old tire','廢輪胎',1]]];
      const items=sets[round],removed=new Set();let slot=2;
      const task='Keep this shore safe. Lift two pieces of litter and leave the animals in place.';
      listen(task);
      function draw(){render(head('🛟',task,'保護這片海岸。吊走兩件垃圾，把動物留在原地。')+
        '<div class="fld-shore"><div class="fld-rail"><span style="left:'+((slot+.5)*20)+'%">🏗️</span></div><div class="fld-beach-items">'+items.map(([ic,en,zh],i)=>button('aim',removed.has(i)?'✓':em(ic)+'<small>'+text(en,zh)+'</small>',i,i===slot,removed.has(i))).join('')+'</div></div><div class="fld-controls">'+button('left','← <span class="fld-sr">Left</span>','',false,slot===0)+button('grab',text('Lower hook','放下吊鉤'))+button('right','→ <span class="fld-sr">Right</span>','',false,slot===4)+'<output>♻️ '+removed.size+' / 2</output></div>');}
      function act(a,i){if(a==='aim')slot=+i;if(a==='left')slot=Math.max(0,slot-1);if(a==='right')slot=Math.min(4,slot+1);if(a==='grab'){if(removed.has(slot))return;if(!items[slot][3]){note('This animal belongs here. Move the hook to litter.','這是棲息在此的動物，請把吊鉤移向垃圾。');return;}removed.add(slot);}draw();if(removed.size===2)finish();}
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
      let selected=[null,null];listen(claim+' Find one fossil on each cliff that supports this claim.');
      function draw(){render(head('🪨',claim+' Find evidence on both cliffs.',zclaim+' 兩邊各找一件支持這個說法的化石。')+
        '<div class="fld-strata">'+[left,right].map((list,side)=>'<section><h4>'+text(side?'East cliff':'West cliff',side?'東岩壁':'西岩壁')+'</h4>'+list.map((bed,i)=>{
          const [ic,en,zh]=beds[bed][side];return '<div class="bed-'+bed+'">'+button('sample',em(ic)+text(en,zh),side+'-'+i,selected[side]===i)+'</div>';}).join('')+'</section>').join('<span class="fld-river" aria-hidden="true">≈</span>')+'</div><div class="fld-controls">'+button('bridge',text('Link the evidence','連接兩份證據'),'',false,selected.some(i=>i===null))+'</div>');}
      onInput((a,i)=>{if(a==='sample'){const [side,j]=i.split('-').map(Number);selected[side]=j;draw();}if(a==='bridge'){if(left[selected[0]]===needed&&right[selected[1]]===needed){finish();return;}note('Look at what each fossil used to be. Its habitat matters more than its height on the cliff.','看看化石原本是什麼生物。牠住過哪裡，比岩層現在的高度更重要。');}});draw();
    });

  add('field-press',['Field Notes Press','野外小報社'],'📰',
    ['Edit an original report. Print only details that support its headline.','編輯原創觀察報導，將支持主題的證據送印。'],
    ({round,text,head,button,render,finish,note,listen,onInput})=>{
      const reports=[
        [['Eagle parents care for their young','親鷹照顧幼鷹'],[['The adult brings fish to the nest.','成鷹把魚帶回巢裡。',1],['I wear green boots.','我穿著綠色雨靴。',0],['The adult keeps the chicks warm.','成鷹替幼鷹保暖。',1]]],
        [['The pond gives frogs what they need','池塘供應青蛙生活所需'],[['My notebook has blue lines.','我的筆記本有藍色橫線。',0],['Insects in the pond give frogs food.','池塘裡的昆蟲是青蛙的食物。',1],['Reeds give frogs a place to hide.','蘆葦是青蛙躲藏的地方。',1]]],
        [['Neighbors protect the beach','居民一起保護海灘'],[['Neighbors pick up plastic bags.','居民撿起塑膠袋。',1],['They keep people away from turtle nests.','他們引導遊客遠離海龜巢。',1],['My bus has four wheels.','我的公車有四個輪子。',0]]]];
      const [title,lines]=reports[round];const clipped=new Set();
      listen(title[0]+'. '+lines.map(l=>l[0]).join(' '));
      function draw(){render(head('✂️','Clip two details for the headline. You can tap a clipping to return it.','為標題剪下兩則相關細節。再點一次就能放回。')+
        '<div class="fld-newspaper"><small>'+text('Original field report','原創觀察短文')+'</small><h3>'+text(...title)+'</h3><div class="fld-copy">'+lines.map(([en,zh],i)=>clipped.has(i)?'<div class="fld-cutout">✂</div>':button('clip',text(en,zh),i)).join('')+'</div><div class="fld-clips">'+[...clipped].map(i=>button('clip',text(lines[i][0],lines[i][1]),i,true)).join('')+'</div></div><div class="fld-controls">'+button('print',text('Print this edition','印製小報'),'',false,clipped.size!==2)+'</div>');}
      onInput((a,i)=>{i=+i;if(a==='clip'){if(clipped.has(i))clipped.delete(i);else if(clipped.size===2)note('Return one clipping to make room.','先放回一則剪報騰出空間。');else clipped.add(i);draw();}if(a==='print'){if([...clipped].length===2 && [...clipped].every(j=>lines[j][2]))finish();else note('One detail belongs in a different report. Read the headline and return that clipping.','其中一則與標題無關。重讀標題，放回那張剪報。');}});draw();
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
      const [story,correct]=plays[round];let step=0,picks=[null,null,null];listen(story[0]);
      const titles=[['Cast the lead','選擇主角'],['Roll in the backdrop','推入布景'],['Give the action cue','下達動作指令']];
      const trays=[casts,sets,cues].map(items=>g.shuffle(items.map((_,i)=>i)));
      function draw(){render(head('📜',...story)+'<div class="fld-theatre"><span class="fld-curtain"></span><div class="fld-backdrop">'+(picks[1]===null?'':sets[picks[1]][0].repeat(3))+'</div><div class="fld-actor">'+(picks[0]===null?'✦':casts[picks[0]][0])+'</div><div class="fld-prop">'+(picks[2]===null?'':cues[picks[2]][0])+'</div></div>'+
        '<div class="fld-cue"><b>'+(step+1)+'/3 · '+text(...titles[step])+'</b><div class="fld-actions">'+trays[step].map(i=>{const [ic,en,zh]=[casts,sets,cues][step][i];return button('stage',em(ic)+text(en,zh),i);}).join('')+'</div></div>');}
      onInput((a,i)=>{if(a!=='stage')return;i=+i;if(i!==correct[step]){const hints=[['Who does the action?','是誰做了這個動作？'],['Where does it happen?','故事發生在哪裡？'],['What does the character actually do?','角色在故事裡實際做了什麼？']];note(...hints[step]);return;}picks[step]=i;if(step===2){draw();finish();return;}step++;draw();});draw();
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
      const parcels=g.shuffle(stories[round].slice());let index=0,shelf=0;const sent=[0,0,0];
      const clues=[['A made-up story teaches a lesson.','虛構故事教人一個道理。'],['It tells true events in order.','依照順序敘述真實發生的事件。'],['It explains facts about a topic.','用事實解釋一個主題。']];
      function draw(){const passage=parcels[index];listen(passage[0]);render(head('📘',passage[0],passage[1])+'<div class="fld-library"><div class="fld-shelves">'+shelves.map(([ic,en,zh],i)=>'<section class="'+(i===shelf?'fld-current':'')+'">'+em(ic)+'<b>'+text(en,zh)+'</b><small>'+('▣'.repeat(sent[i])||'—')+'</small></section>').join('')+'</div><div class="fld-chute" style="--slot:'+shelf+'">📗</div></div><div class="fld-controls">'+button('turn','← <span class="fld-sr">Previous shelf</span>',-1)+button('send',text('Send book','送出書本'))+button('turn','→ <span class="fld-sr">Next shelf</span>',1)+'<output>'+index+' / 3</output></div>');}
      onInput((a,i)=>{if(a==='turn'){shelf=(shelf+(+i)+3)%3;draw();return;}if(a==='send'){const correct=parcels[index][2];if(shelf!==correct){note(...clues[correct]);return;}sent[shelf]++;index++;if(index===parcels.length){finish();return;}draw();}});draw();
    });
})();
