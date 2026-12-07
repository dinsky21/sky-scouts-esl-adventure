(() => {
  'use strict';
  // Grammar sources: Purdue OWL. The missions and example sentences are original.
  // https://owl.purdue.edu/owl/general_writing/punctuation/quotation_marks/index.html
  // https://owl.purdue.edu/owl/general_writing/punctuation/commas/extended_rules_for_commas.html
  // https://owl.purdue.edu/owl/general_writing/punctuation/apostrophe_introduction.html
  // Mines' eight-neighbor rule: https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/mines.html
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function game(id,title,icon,help,create) {
    Arcade.add({id:'press-'+id,title,icon,help,area:'language',start(g){
      const board=document.createElement('section');
      board.className='press-board press-'+id;g.stage.replaceChildren(board);
      const p=(en,zh)=>g.pair(en,zh);
      const named=new Map();
      const aria=(en,zh)=>{
        const label=window.Guide?.label?.(en,zh)||en;named.set(label,[en,zh]);return esc(label);
      };
      const btn=(act,content,i='',attributes='')=>'<button type="button" data-press="'+act+'" data-i="'+i+'" '+attributes+'>'+content+'</button>';
      const bar=(en,zh,txt,listen='')=>'<div class="pr-brief"><div><p>'+p(en,zh)+'</p>'+(txt?'<div class="pr-copy" lang="en">'+esc(txt)+'</div>':'')+'</div>'+
        (listen?btn('hear','🔊','', 'class="pr-hear" aria-label="'+aria('Hear the example','聽英文例句')+'"'):'')+'</div>';
      let actions=()=>{},sound='';
      const render=(html,focus)=>{
        const el=document.activeElement,previous=board.contains(el)&&el.dataset.press!=null?[el.dataset.press,el.dataset.i]:null;
        board.innerHTML=html;
        for(const node of board.querySelectorAll('[aria-label]')){
          const pair=named.get(node.getAttribute('aria-label'));
          if(pair){node.dataset.pressEn=pair[0];node.dataset.pressZh=pair[1];}
        }
        named.clear();
        const wanted=focus||previous;
        if(wanted){const b=[...board.querySelectorAll('[data-press]:not(:disabled)')].find(n=>n.dataset.press===wanted[0]&&n.dataset.i===String(wanted[1]));b?.focus({preventScroll:true});}
      };
      g.on(window,'guidechange',()=>{
        for(const node of board.querySelectorAll('[data-press-en]')){
          node.setAttribute('aria-label',window.Guide?.label?.(node.dataset.pressEn,node.dataset.pressZh)||node.dataset.pressEn);
        }
      });
      g.on(board,'click',async e=>{
        const b=e.target.closest('button[data-press]');if(!b||!board.contains(b)||b.disabled||!g.alive())return;
        if(b.dataset.press==='hear'){
          try{if(await g.speak(sound)===false&&g.alive())g.note('Sound is unavailable on this device. Read the printed text to keep playing.','這台裝置暫時無法朗讀。讀畫面上的文字就能繼續。');}catch{if(g.alive())g.note('Read the example and try again.','請先閱讀例句，再試一次。');}return;
        }
        actions(b.dataset.press,b.dataset.i);
      });
      const ui={g,p,aria,btn,bar,render,board,round:g.round-1,setActions:fn=>{actions=fn;},setSound:s=>{sound=s;}};
      create(ui);
    }});
  }

  // Direct speech and its punctuation are enclosed together, including a comma before a following tag.
  game('quotes',['Quotation Workshop','引號排印所'],'❝',[
    'Stamp opening and closing marks around speech. Then give each speech bubble to its speaker.',
    '在說話內容前後蓋上引號，再把出現的對話泡泡分給正確的角色。重蓋同一個符號可以擦掉。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {words:['Mina','said,','We','found','a','pond.'],marks:{2:'open',6:'close'},en:'Mina speaks after the comma.',zh:'逗號後面是 Mina 說的話。'},
      {words:['Can','we','rest?','Leo','asked.'],marks:{0:'open',3:'close'},en:'Leo asks a question before the words that tell who spoke.',zh:'Leo 先問了一個問題，後面才寫是誰說的。'},
      {words:['Wait','here,','said','Mina.','I','hear','a','bird,','said','Leo.'],marks:{0:'open',2:'close',4:'open',8:'close'},en:'Two people speak. Give each voice its own pair of marks.',zh:'兩個人分別說話，每個人的話都要有自己的一對引號。'}
    ][round];
    const marks=new Map(),voices=new Map();let tool='open';
    const cast=[['Mina','Leo'],['Leo','Mina'],['Mina','Leo']][round];
    const correctCast=[['Mina'],['Leo'],['Mina','Leo']][round];
    function lines(){
      let start=null;const result=[];
      for(let i=0;i<=d.words.length;i++){
        if(marks.get(i)==='open')start=i;
        else if(marks.get(i)==='close'&&start!==null){
          if(start<i)result.push({start,end:i,text:d.words.slice(start,i).join(' ')});start=null;
        }
      }
      return result;
    }
    const shape=k=>k==='open'?'“':'”';
    setSound(d.words.join(' '));
    function paint(){
      const gap=i=>{
        const previous=d.words[i-1],next=d.words[i],name=previous&&next?['Between '+previous+' and '+next,'在 '+previous+' 和 '+next+' 之間']:previous?['After '+previous,'在 '+previous+' 之後']:['Before '+next,'在 '+next+' 之前'];
        return btn('gap',marks.has(i)?shape(marks.get(i)):'·',i,'class="pr-gap'+(marks.has(i)?' pr-ink':'')+'" aria-label="'+aria(name[0]+(marks.has(i)?', '+marks.get(i)+' quote':''),name[1]+(marks.has(i)?'，已放引號':''))+'"');
      };
      const line=d.words.map((w,i)=>'<span class="pr-quote-part">'+gap(i)+'<span lang="en">'+esc(w)+'</span></span>').join('')+gap(d.words.length);
      render(bar(d.en,d.zh,'',true)+'<div class="pr-toolbar">'+['open','close'].map(k=>btn('tool','<b>'+shape(k)+'</b> '+(k==='open'?p('Open','前引號'):p('Close','後引號')),k,'aria-pressed="'+(tool===k)+'"')).join('')+'</div>'+
        '<div class="pr-proof">'+line+'</div><div class="pr-cast">'+lines().map(({start,end,text})=>{
          const key=start+'-'+end;
          return '<div class="pr-speech"><small>'+p('Who says this?','誰說了這句話？')+'</small><q lang="en">'+esc(text)+'</q><div class="pr-toolbar">'+cast.map(name=>btn('voice',esc(name),key+'|'+name,'aria-pressed="'+(voices.get(key)===name)+'"')).join('')+'</div></div>';
        }).join('')+'</div><div class="pr-foot">'+btn('check',p('Publish comic','出版漫畫'),'','class="pr-primary"')+'</div>');
    }
    setActions((act,id)=>{
      if(act==='tool'){tool=id;paint();}
      if(act==='gap'){
        const i=+id;if(marks.get(i)===tool)marks.delete(i);else marks.set(i,tool);
        paint();
      }
      if(act==='voice'){const [key,name]=id.split('|');voices.set(key,name);paint();}
      if(act==='check'){
        const exact=marks.size===Object.keys(d.marks).length&&Object.entries(d.marks).every(([i,m])=>marks.get(+i)===m);
        if(!exact){g.note('Read the speech bubbles you made. Keep the spoken words inside, with their punctuation. Leave the storyteller outside.','讀讀你做出的對話泡泡。引號裡要包含說話內容和標點；旁白要留在外面。');return;}
        const castRight=lines().every(({start,end},i)=>voices.get(start+'-'+end)===correctCast[i]);
        if(!castRight){g.note('Use said or asked to find the speaker. Give each bubble to the person who spoke.','用 said 或 asked 判斷是誰開口，再幫每個對話泡泡選對人物。');return;}
        g.win();
      }
    });paint();
  });

  game('rail',['Sentence Switching Yard','句子調車場'],'🚂',[
    'Send cars from the train to the two-space siding. Select a parked car, then insert it at a + on the train.',
    '把車廂移到只有兩格的側線。選擇停好的車廂，再點列車上的 + 把它接回。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {base:'A bird sings.',goal:['Start with when. Expand the train to say which bird and where. You may change its destination.','以時間開頭，擴句交代哪隻鳥和唱歌的地點。你可以改變列車目的地。'],cars:['At dawn,','the young bird','sings','in its nest','by the pond'],train:[1,0,2],siding:[3],stock:[4]},
      {base:'Pip can hop. Pip can swim.',goal:['Use one subject and one can for both actions. Choose which adventure Pip does first.','用一個主詞和一個 can 合併兩個動作。你可以決定 Pip 先做什麼。'],cars:['Pip','can','hop','and','swim'],train:[1,0,2,4],siding:[3],stock:[]},
      {base:'Sam packed a map. Sam packed a cup. Sam packed a rope.',goal:['Load all three things into one sentence, in any order. Separate the list with two commas and and.','把三件物品裝進同一句，順序由你決定。用兩個逗號和 and 連接。'],cars:['Sam packed','a map',',','a cup',',','and','a rope'],train:[0,1,3,6,5],siding:[2,4],stock:[]}
    ][round];
    const train=d.train.slice(),siding=d.siding.slice(),stock=d.stock.slice();let selected=null,dispatched=false;
    setSound(d.base);
    const sentence=()=>train.map(id=>d.cars[id]).join(' ').replace(/ ,/g,',')+'.';
    function valid(){
      if(round===0)return /^At dawn, the young bird sings (in its nest|by the pond)\.$/.test(sentence());
      if(round===1)return ['Pip can hop and swim.','Pip can swim and hop.'].includes(sentence());
      return train.length===7&&/^Sam packed (a map|a cup|a rope), (a map|a cup|a rope), and (a map|a cup|a rope)\.$/.test(sentence());
    }
    function itinerary(){
      if(round===0)return train.includes(4)?['🪺 → 🟢','Next stop: the pond.','下一站是池塘。']:['🟢 → 🪺','Next stop: the nest.','下一站是鳥巢。'];
      if(round===1)return train.indexOf(2)<train.indexOf(4)?['🦘 → 🌊','First hop, then swim.','先跳，再游泳。']:['🌊 → 🦘','First swim, then hop.','先游泳，再跳。'];
      return [train.filter(id=>[1,3,6].includes(id)).map(id=>({1:'🗺️',3:'🥤',6:'🪢'})[id]).join(' → '),'Unload in the order you packed.','依照裝車順序卸下物品。'];
    }
    function paint(focus){
      const car=(id,act)=>btn(act,esc(d.cars[id]),id,'class="pr-wagon'+(d.cars[id]===','?' pr-comma':'')+'" lang="en"'+(act==='select'?' aria-pressed="'+(selected===id)+'"':''));
      const gap=i=>selected===null?'':btn('insert','+',i,'class="pr-switch" aria-label="'+aria('Insert car at position '+(i+1),'將車廂插入第 '+(i+1)+' 格')+'"');
      const trip=itinerary();
      render(bar(...d.goal,d.base,true)+'<div class="pr-railtrack"><span aria-hidden="true">🚂</span>'+train.map((id,i)=>gap(i)+car(id,'park')).join('')+gap(train.length)+'<span class="pr-period">.</span></div>'+
        '<div><strong>'+p('Siding','側線')+' · '+siding.length+'/2</strong><div class="pr-siding">'+siding.map(id=>car(id,'select')).join('')+(' <span aria-hidden="true">▱</span>').repeat(2-siding.length)+'</div></div>'+
        (stock.length?'<div class="pr-toolbar"><small>'+p('Spare car','備用車廂')+'</small>'+stock.map(id=>car(id,'stock')).join('')+'</div>':'')+
        (dispatched?'<div class="pr-dispatch"><b>'+trip[0]+'</b><span>'+p(trip[1],trip[2])+'</span><span lang="en">'+esc(sentence())+'</span></div>':'')+
        '<div class="pr-foot">'+(selected!==null?btn('store',p('Send to depot','送回倉庫')):'')+btn('check',p('Dispatch train','調度發車'),'','class="pr-primary"')+'</div>',focus);
    }
    setActions((act,id)=>{
      const n=Number(id);
      if(act==='park'||act==='stock'){
        if(siding.length===2){g.note('The siding is full. Insert a parked car into the train or send it to the depot.','側線已滿。先把一節車廂接回列車，或把它送回倉庫。');return;}
        const from=act==='park'?train:stock;from.splice(from.indexOf(n),1);siding.push(n);selected=n;paint(['select',n]);
      }
      if(act==='select'){selected=selected===n?null:n;paint();}
      if(act==='store'&&selected!==null){stock.push(selected);siding.splice(siding.indexOf(selected),1);selected=null;paint();}
      if(act==='insert'&&selected!==null){const moved=selected;train.splice(n,0,moved);siding.splice(siding.indexOf(moved),1);selected=null;paint(['park',moved]);}
      if(act==='check'){
        if(valid()){dispatched=true;paint();g.win();}
        else g.note(...[['Use the time car first. Add the bird, its action and one place.','先接時間，再接上鳥、動作和一個地點。'],['Name Pip once. Put can before both actions and and between them.','Pip 只出現一次。can 放在兩個動作之前，and 放在動作之間。'],['Put a comma after each of the first two items. The last item follows and.','前兩項物品後面需要逗號，最後一項前面放 and。']][round]);
      }
    });paint();
  });

  // Each probe counts all eight adjacent targets. A flag also records the word's role.
  game('nounfield',['Noun Minefield','名詞探勘場'],'🚩',[
    'Survey a non-target square. Its number counts targets next to it. Choose a flag type and tag each target by its meaning.',
    '探勘非目標格，數字代表相鄰的目標詞數量。選擇旗幟種類，再依詞義標記目標。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {s:'The fox carries a stick to the den.',targets:{1:0,4:1,7:2},types:[['Animal','動物','🐾'],['Thing','物品','📦'],['Place','地點','📍']],brief:['Map the animal, the thing it carries and its destination.','找出動物、牠攜帶的物品和目的地。']},
      {s:'Mina and Leo visit Taipei by train.',targets:{0:0,2:0,4:1},types:[['Person’s name','人名','🧑'],['City name','城市名','🏙️']],brief:['Map the proper nouns. Mark the travelers and the city they visit.','找出專有名詞，區分旅客姓名和他們前往的城市。']},
      {s:'The flock circles an oak. A herd crosses the meadow.',targets:{1:0,6:1},types:[['Bird group','鳥群','🐦'],['Grazing group','草食獸群','🦌']],brief:['Our lookout sees birds in the air and deer in the meadow. Tag each collective noun with its group.','觀察員看見空中的鳥和草地上的鹿。找出集合名詞並標記是哪種動物群。']}
    ][round],words=d.s.split(' '),flagged=new Map(),revealed=new Set();
    const ids=Object.keys(d.targets).map(Number),budget=round===0?3:2;
    let tool='survey',probesUsed=0;
    const neighbors=i=>ids.filter(j=>j!==i&&Math.abs(j%4-i%4)<=1&&Math.abs(Math.floor(j/4)-Math.floor(i/4))<=1).length;
    setSound(d.s);
    function paint(){
      render(bar(...d.brief,d.s,true)+'<div class="pr-toolbar">'+btn('mode',p('Survey','探勘')+' '+(budget-probesUsed)+'/'+budget,'survey','aria-pressed="'+(tool==='survey')+'"')+
        (probesUsed===budget?btn('reload',p('Clear readings & recharge','清除讀數並充電')):'')+
        d.types.map(([en,zh,icon],i)=>btn('mode','<span aria-hidden="true">'+icon+'</span> '+p(en,zh),i,'aria-pressed="'+(tool===String(i))+'"')).join('')+'</div>'+
        '<div class="pr-minegrid">'+words.map((w,i)=>{
          const type=d.types[flagged.get(i)],count=neighbors(i);
          const badge=type?type[2]:revealed.has(i)?count:'';
          const desc=type?[type[0],type[1]]:revealed.has(i)?[count+' neighboring targets','周圍有 '+count+' 個目標']:['unmarked','未標記'];
          return btn('cell','<span lang="en">'+esc(w)+'</span><small>'+badge+'</small>',i,'class="'+(type?'pr-flag':revealed.has(i)?'pr-safe':'')+'" aria-label="'+aria(w+' · '+desc[0],w+' · '+desc[1])+'"');
        }).join('')+'</div><div class="pr-field-notes">'+d.types.map(([en,zh,icon],t)=>'<div><b>'+icon+' '+p(en,zh)+'</b> <span lang="en">'+([...flagged].filter(([,v])=>v===t).map(([i])=>esc(words[i].replace(/[.!?]/g,''))).join(', ')||'—')+'</span></div>').join('')+'</div>'+
        '<div class="pr-foot">'+btn('check',p('File field map','提交觀察圖'),'','class="pr-primary"')+'</div>');
    }
    setActions((act,id)=>{
      if(act==='mode'){tool=id;paint();}
      if(act==='reload'){revealed.clear();probesUsed=0;tool='survey';paint(['mode','survey']);return;}
      if(act==='cell'){
        const i=+id;
        if(tool==='survey'){
          if(revealed.has(i)){g.note('Each number counts all touching target squares, even at the corners.','每個數字都計算相鄰的目標格，包含斜角。');return;}
          if(probesUsed>=budget){g.note('Your probes are used. Read the existing clues, or clear your readings to recharge.','探勘器的電已用完。你可以閱讀現有線索，或清除讀數並重新充電。');return;}
          probesUsed++;
          if(ids.includes(i))g.note('Signal blocked! That probe used one charge. Read this word in the sentence to choose a flag.','訊號受阻！這次探勘用掉一格電。讀讀這個詞的用法來選旗幟。');
          else{flagged.delete(i);revealed.add(i);}
        }else if(!revealed.has(i)){
          const t=Number(tool);if(flagged.get(i)===t)flagged.delete(i);else flagged.set(i,t);
        }else{g.note('This surveyed square is clear. Flag a word in another square.','這個已探勘的格子裡沒有目標。請替其他單字插旗。');return;}
        paint();
      }
      if(act==='check'){
        if(!revealed.size){g.note('Survey one non-target square first to get a map reading.','先探勘一個非目標格，取得觀察圖讀數。');return;}
        if(flagged.size!==ids.length||!ids.every(i=>flagged.has(i))){g.note(...d.brief);return;}
        if(!ids.every(i=>flagged.get(i)===d.targets[i])){g.note('You found the target words. One flag gives the wrong meaning. Choose another flag and retag it.','目標單字都找到了，有旗幟的意思不對。選另一面旗重新標記。');return;}
        g.win();
      }
    });paint();
  });

  game('plurals',['Plural Packing Line','複數包裝廠'],'📦',[
    'Read both orders. Move goods between your two boxes and print a label for the number inside each one. Seal the shipment together.',
    '閱讀兩張訂單，在兩箱間調整貨物數量，依箱內數量印出單複數標籤，再整批封箱。'
  ],({g,p,btn,bar,render,board,round,setActions,setSound})=>{
    // Dock A and dock B share one finite supply.
    const orders=[
      [['map','maps',2,1,'🗺️'],['cup','cups',1,2,'🥤']],
      [['box','boxes',2,2,'📦'],['brush','brushes',1,2,'🖌️'],['kite','kites',3,1,'🪁']],
      [['mouse','mice',1,2,'🐭'],['tooth','teeth',3,1,'🦷'],['child','children',2,3,'🧒']]
    ][round],packed=[];
    let i=0,amount=[0,0],labels=['',''];
    function begin(){
      const [one,,a,b]=orders[i];amount=[0,a+b];labels=[one,one];setSound(one);paint();
    }
    function paint(focus){
      const [one,,a,b,icon]=orders[i],jobs=[['Hill camp','山丘營地',a],['Lake camp','湖畔營地',b]];
      render(bar(...[['Make a label for one or many.','依數量決定使用單數或複數。'],['Decide which shipments need -s or -es.','判斷各箱的標籤該加 -s 還是 -es。'],['Write the special plural for a box with more than one.','一箱有多個時，請自行改寫成不規則複數。']][round],one,true)+
        '<form class="pr-label-form pr-factory-form"><div class="pr-docks">'+jobs.map(([en,zh,requested],n)=>{
          const stock=Array.from({length:amount[n]},()=>icon).join('');
          return '<section class="pr-dock"><h3>'+p(en,zh)+'</h3><p>'+p('Order: '+requested,'訂單需求：'+requested)+'</p><div class="pr-cargo"><span aria-hidden="true">'+stock+'</span><b>'+amount[n]+'</b></div>'+
            btn('transfer',p(n?'← Move one to Hill':'Move one to Lake →',n?'← 搬一個到山丘':'搬一個到湖畔 →'),n,amount[n]?'':'disabled')+
            '<label>'+p('Box label','貨箱標籤')+'<input data-press="entry" data-i="'+n+'" lang="en" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(labels[n])+'"></label>'+
            '<div class="pr-toolbar">'+['s','es'].map(s=>btn('suffix','+ '+s,n+'-'+s)).join('')+btn('reset',p('Reset','重設'),n)+'</div></section>';
        }).join('')+'</div><button type="submit" class="pr-primary">'+p('Seal both boxes','兩箱一起封箱')+'</button></form>'+
        (packed.length?'<div class="pr-receipts">'+packed.map(x=>'<span lang="en">✓ '+esc(x)+'</span>').join('')+'</div>':''),focus);
    }
    g.on(board,'input',e=>{if(e.target.matches('input[data-press="entry"]'))labels[+e.target.dataset.i]=e.target.value;});
    setActions((act,id)=>{
      if(act==='transfer'){const from=+id;if(!amount[from])return;amount[from]--;amount[1-from]++;paint(amount[from]?['transfer',from]:['transfer',1-from]);}
      if(act==='suffix'){const [n,s]=id.split('-');labels[n]=labels[n].trim()+s;paint();}
      if(act==='reset'){labels[+id]=orders[i][0];paint(['entry',id]);board.querySelector('input[data-i="'+id+'"]').select();}
    });
    g.on(board,'submit',e=>{
      e.preventDefault();if(!g.alive())return;
      const [one,many,a,b]=orders[i];
      if(amount[0]!==a||amount[1]!==b){g.note('One camp would get the wrong number. Compare each box with its order and move one item at a time.','有營地會收到錯誤數量。比較箱內數量和訂單，每次移動一件。');return;}
      for(let n=0;n<2;n++){
        const input=board.querySelector('input[data-i="'+n+'"]'),answer=amount[n]===1?one:many;
        if(input.value.trim().toLowerCase()!==answer){
          const hint=amount[n]===1?['There is just one in this box. Use the sample word.','這箱只有一個，請使用樣品的單數名稱。']:round===2?['This box needs a special plural. Change the spelling of the sample word.','這箱需要不規則複數，請改寫樣品單字。']:many===one+'es'?['This box needs a plural ending in -es. Check the whole label.','這箱需要加 -es 的複數，請檢查整個標籤。']:['This box needs a plural ending in -s. Check the whole label.','這箱需要加 -s 的複數，請檢查整個標籤。'];
          g.note(...hint);input.focus();input.select();return;
        }
      }
      packed.push(amount.map(n=>n+' '+(n===1?one:many)).join(' / '));i++;
      if(i===orders.length){g.win();return;}
      g.note('Both camps received their order. Pack the next shipment.','兩個營地都收到正確貨物。請準備下一批。');begin();
    });begin();
  });

  game('signs',['City Sign Crew','路牌修復隊'],'🪧',[
    'Fix the capital letters and hang the sign. Then use your repaired sign to steer the cart at each fork.',
    '點選單字修復字首大小寫並掛起路牌，再照路牌內容，在每個岔口為小車帶路。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {words:'meet lina at the gate.'.split(' '),before:[0,4],after:[0,1],brief:['Lina is a person. The gate is an ordinary place.','Lina 是人名，gate 是一般地點。']},
      {words:'take elm street to the old library.'.split(' '),before:[0,5,6],after:[0,1,2],brief:['The street is named for an elm tree. The old library has no name on this sign.','這條街以榆樹命名，老圖書館在路牌上沒有專屬名稱。']},
      {words:'on friday, maya will visit blue lake with mr. sol.'.split(' '),before:[2,4,5,7],after:[0,1,2,5,6,8,9],brief:['This sign names a weekday, two people and a lake called Blue Lake. Remember the title before a name.','這面告示有星期、兩個人名和湖名 Blue Lake；人名前面的稱謂也要檢查。']}
    ][round],upper=new Set(d.before);
    const routes=[
      [{prompt:['Where do you meet?','在哪裡見面？'],exits:[['🌉','bridge'],['🚪','gate']],right:1},{prompt:['Who is waiting?','誰在等你？'],exits:[['🧑','Lina'],['🧒','Leo']],right:0}],
      [{prompt:['Which street does the sign name?','路牌上是哪條街？'],exits:[['🌳','Oak Street'],['🌿','Elm Street']],right:1},{prompt:['Which building do you visit?','前往哪棟建築？'],exits:[['📚','old library'],['🏫','old school']],right:0}],
      [{prompt:['Choose a day for the trip.','選擇出發日。'],exits:[['📅','Friday'],['📅','Sunday']],right:0},{prompt:['Which lake is named on the sign?','路牌上寫的是哪座湖？'],exits:[['🏞️','Lake Blue'],['🌊','Blue Lake']],right:1},{prompt:['Who will meet Maya?','誰將和 Maya 見面？'],exits:[['🧑','Mr. Sol'],['🧔','Mr. Song']],right:0}]
    ][round],trail=[];
    let driving=false,wrongExit=null;
    const caseWord=(w,up)=>(up?w[0].toUpperCase():w[0])+w.slice(1);
    const sign=()=>d.words.map((w,i)=>caseWord(w,upper.has(i))).join(' ');
    setSound(d.words.map((w,i)=>caseWord(w,d.after.includes(i))).join(' '));
    function paint(focus){
      const fork=routes[trail.length];
      const board=driving?'<div class="pr-posted" lang="en">'+esc(sign())+'</div>':d.words.map((w,i)=>{
        const letter=caseWord(w,upper.has(i))[0];
        return btn('word','<b>'+esc(letter)+'</b>'+esc(w.slice(1)),i,'lang="en" aria-pressed="'+upper.has(i)+'" aria-label="'+aria(caseWord(w,upper.has(i))+', first letter '+(upper.has(i)?'uppercase':'lowercase'),caseWord(w,upper.has(i))+'，開頭'+(upper.has(i)?'大寫':'小寫'))+'"');
      }).join('');
      const track='<div class="pr-map-path"><span>🛒</span>'+trail.map(v=>'<span>→ '+esc(v[0])+' '+esc(v[1])+'</span>').join('')+(wrongExit?'<span class="pr-dead" lang="en">↘ '+esc(wrongExit[1])+'</span>':'')+'</div>';
      render(bar(...d.brief,'',true)+'<div class="pr-sign-scene"><div class="pr-street-sign">'+board+'</div><div class="pr-posts" aria-hidden="true"></div></div>'+
        (driving?(track+(wrongExit?'<div class="pr-fork"><b>'+p('That route leads away from the place on your sign.','這條路會離開路牌指示的目的地。')+'</b>'+btn('back',p('Turn back to the fork','掉頭回岔口'))+'</div>':
          fork?'<div class="pr-fork"><b>'+p(...fork.prompt)+'</b><div class="pr-toolbar">'+fork.exits.map(([icon,name],i)=>btn('exit',icon+' <span lang="en">'+esc(name)+'</span>',i)).join('')+'</div></div>':'<div class="pr-receipts"><span>'+p('Cart arrived!','小車抵達！')+'</span></div>')):'<div class="pr-foot">'+btn('check',p('Hang sign','掛上路牌'),'','class="pr-primary"')+'</div>'),focus);
    }
    setActions((act,id)=>{
      if(act==='word'&&!driving){const n=+id;if(upper.has(n))upper.delete(n);else upper.add(n);paint();}
      if(act==='check'&&!driving){
        if(upper.size===d.after.length&&d.after.every(i=>upper.has(i))){driving=true;paint(['exit',0]);}
        else{
          const word=d.words.find((_,i)=>upper.has(i)!==d.after.includes(i)),i=d.words.indexOf(word);
          if(d.after.includes(i))g.note('Check “'+word+'”. A sentence beginning, a title or part of a name needs a capital here.','請檢查「'+word+'」。這裡是句首、稱謂或名稱的一部分，需要大寫。');
          else g.note('Check “'+caseWord(word,true)+'”. A capital would make this ordinary word look like a name.','請檢查「'+caseWord(word,true)+'」。這是一般用詞，大寫會讓人誤以為是名稱。');
        }
      }
      if(act==='exit'&&driving&&!wrongExit){
        const r=routes[trail.length],choice=r.exits[+id];
        if(+id!==r.right){wrongExit=choice;paint(['back','']);return;}
        trail.push(choice);paint(['exit',0]);if(trail.length===routes.length)g.win();
      }
      if(act==='back'&&wrongExit){wrongExit=null;paint(['exit',0]);}
    });paint();
  });

  game('lost',['Lost-Property Desk','失物認領所'],'🧳',[
    'Use the clues to build a claim board. Tag every item with an owner and ending. Move tags as your theory changes, then open the counter.',
    '讀線索，在認領板上替每件物品標上主人和所有格。可以更改推理結果，全數配對後再開櫃歸還。'
  ],({g,p,aria,btn,render,round,setActions,setSound})=>{
    const d=[
      {owners:['Lina','Omar'],items:[['book','📘',0,'’s'],['cap','🧢',1,'’s']],clues:[['Lina lost something she reads.','Lina 遺失的是可以閱讀的物品。'],['Omar lost something he wears.','Omar 遺失的是可以穿戴的物品。']]},
      {owners:['the scouts','the pilot','Lina'],items:[['map','🗺️',1,'’s'],['bell','🔔',0,'’'],['cap','🧢',2,'’s']],clues:[['Only the scouts share an item.','只有童軍們共用一件物品。'],['The shared item rings.','共用的物品會發出鈴聲。'],['The pilot did not lose the cap.','飛行員沒有遺失帽子。']]},
      {owners:['the children','the twins','Mia','the ranger'],items:[['compass','🧭',1,'’'],['scarf','🧣',2,'’s'],['book','📕',0,'’s'],['key','🗝️',3,'’s']],clues:[['The children and the twins lost the two things you can read: a compass and a book.','孩子們和雙胞胎遺失的是兩樣可以閱讀的東西：指南針和書。'],['The children do not need to know which way is north.','孩子們不需要知道哪個方向是北。'],['Mia did not lose anything made of metal.','Mia 沒有遺失金屬製的物品。']]}
    ][round],rack=g.shuffle(d.items.map((_,i)=>i)),filed=new Map();
    let item=null,owner=null,ending=null,closed=false;
    setSound(d.clues.map(r=>r[0]).join(' '));
    function paint(focus){
      const itemName=item===null?'___':d.items[item][0],ownerName=owner===null?'___':d.owners[owner];
      render('<div class="pr-case"><ul>'+d.clues.map(cl=>'<li>'+p(...cl)+'</li>').join('')+'</ul>'+btn('hear','🔊','','class="pr-hear" aria-label="'+aria('Hear the clues','聽線索')+'"')+'</div>'+
        '<div class="pr-item-rack">'+rack.map(i=>{
          const tag=filed.get(i);
          return btn('item','<span aria-hidden="true">'+d.items[i][1]+'</span><span lang="en">'+esc(d.items[i][0])+'</span><small lang="en">'+(tag?esc(d.owners[tag.owner]+tag.ending):'—')+'</small>',i,'class="pr-item" aria-pressed="'+(item===i)+'"');
        }).join('')+'</div>'+
        (!closed?'<div class="pr-claim-tools"><div><b>'+p('Owner','主人')+'</b><div class="pr-toolbar">'+d.owners.map((name,i)=>btn('owner',esc(name),i,'lang="en" aria-pressed="'+(owner===i)+'"')).join('')+'</div></div>'+
        '<div><b>'+p('Ending','所有格字尾')+'</b><div class="pr-toolbar">'+['’s','’'].map((v,i)=>btn('end',v,i,'aria-pressed="'+(ending===v)+'" aria-label="'+aria(i?'Apostrophe only':'Apostrophe s',i?'只加撇號':'撇號加 s')+'"')).join('')+'</div></div></div>'+
        '<div class="pr-tag" lang="en">'+esc(ownerName)+(ending===null?'…':ending)+' '+esc(itemName)+'</div>':'')+
        '<div class="pr-foot">'+(!closed?btn('tag',p('Pin claim','別上認領標籤'),'',[item,owner,ending].some(x=>x===null)?'disabled':''):'')+
        btn('check',p('Open the counter','開櫃歸還')+' · '+filed.size+'/'+d.items.length,'','class="pr-primary"'+(filed.size===d.items.length?'':' disabled'))+'</div>',focus);
    }
    setActions((act,id)=>{
      if(act==='item'){
        item=+id;const claim=filed.get(item);owner=claim?.owner??null;ending=claim?.ending??null;
      }else if(act==='owner')owner=+id;else if(act==='end')ending=['’s','’'][+id];
      else if(act==='tag'){
        if([item,owner,ending].some(x=>x===null))return;
        const prior=[...filed].find(([other,claim])=>other!==item&&claim.owner===owner);
        if(prior){filed.delete(prior[0]);g.note('The owner’s tag moved to this item. The old item needs a new claim.','認領標籤已移到這件失物，原本那件需要重新配對。');}
        filed.set(item,{owner,ending});item=null;owner=null;ending=null;
        const next=rack.find(i=>!filed.has(i));paint(next===undefined?['check','']:['item',next]);return;
      }else if(act==='check'){
        if(filed.size!==d.items.length)return;
        const wrongOwner=[...filed].some(([n,v])=>v.owner!==d.items[n][2]);
        if(wrongOwner){g.note('These claims conflict with the clues. Reopen an item and move its tag. Each owner has just one item.','認領結果和線索有衝突。重新選取失物並移動標籤，每位主人只有一件物品。');return;}
        const bad=[...filed].find(([n,v])=>v.ending!==d.items[n][3]);
        if(bad){
          const [n,v]=bad;const text=d.owners[v.owner];
          g.note(...(d.items[n][3]==='’'?['The owners match. Check '+text+': this plural ends in s, so add only an apostrophe.','主人都配對正確。檢查 '+text+'：這個複數以 s 結尾，只要加撇號。']:['The owners match. Check '+text+': this name needs an apostrophe and s.','主人都配對正確。檢查 '+text+'：這個名稱要加撇號和 s。']));return;
        }
        closed=true;paint();g.win();return;
      }else return;
      paint();
    });paint();
  });
})();
