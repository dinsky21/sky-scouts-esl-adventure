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
      {words:'A scout said, I spy a fox.'.split(' '),marks:{3:'open',7:'close'},en:'Mina spotted a fox hiding in the leaves. Leo saw only leaves. Cast the comic from their field notes.',zh:'Mina 在葉間發現一隻狐狸，Leo 只看見樹葉。讀觀察筆記，決定誰說了這句話。'},
      {words:'Did you see me glance at my watch? a scout asked.'.split(' '),marks:{0:'open',8:'close'},en:'Leo looked at his watch for one second. Mina kept looking for a full minute. Who asked the question?',zh:'Leo 只看了手錶一秒。Mina 整整看了一分鐘。讀問題找出發問的人。'},
      {words:'I will groom the pony, said one scout. I will cover the saddle, said the other.'.split(' '),marks:{0:'open',5:'close',8:'open',13:'close'},en:'Mina brushes the pony’s coat. Leo puts a cloth over the saddle. Give the two voices the right jobs.',zh:'Mina 用刷子整理小馬的毛。Leo 用布蓋住馬鞍。讀對話，為兩個角色分配工作。'}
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
        if(!castRight){g.note('Match the action in each bubble to the scout’s field notes. Who did that action?','把泡泡裡的動作和隊員筆記比一比，誰做了那件事？');return;}
        g.win();
      }
    });paint();
  });

  game('rail',['Sentence Switching Yard','句子調車場'],'🚂',[
    'Send cars from the train to the two-space siding. Select a parked car, then insert it at a + on the train.',
    '把車廂移到只有兩格的側線。選擇停好的車廂，再點列車上的 + 把它接回。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {base:'A fox paces.',goal:['It cannot keep still. Start with when and choose words that describe this fox. End at its den or the pond.','狐狸一直安靜不下來。用時間開頭，選出形容這隻狐狸的字詞，最後可以走到洞穴或池塘。'],cars:['At dawn,','the restless fox','paces','at its den','by the pond','the sleepy fox'],train:[5,0,2],siding:[3],stock:[1,4]},
      {base:'Pip can look from hiding. Pip can get free.',goal:['Use one subject and one can. Choose the two actions in the field report. You may put either one first.','使用一個主詞和一個 can。選出符合報告的兩個動作，可以自行決定哪個在前。'],cars:['Pip','can','peek','and','escape','stare'],train:[1,0,2,5],siding:[3],stock:[4]},
      {base:'Sam will brush the pony. Sam will put a cloth over its food. Sam will swap his hat for a map.',goal:['Pack Sam’s three plans in one sentence. Choose the verbs he needs, in any order, with two commas and and.','把 Sam 的三個計畫裝進同一句。選出符合描述的動詞，順序自由，用兩個逗號和 and 相連。'],cars:['Sam will','groom the pony',',','cover its food',',','and','trade his hat','snatch his hat'],train:[0,1,3,7,5],siding:[2,4],stock:[6]}
    ][round];
    const train=d.train.slice(),siding=d.siding.slice(),stock=d.stock.slice();let selected=null,dispatched=false;
    setSound(d.base);
    const sentence=()=>train.map(id=>d.cars[id]).join(' ').replace(/ ,/g,',')+'.';
    function valid(){
      if(round===0)return /^At dawn, the restless fox paces (at its den|by the pond)\.$/.test(sentence());
      if(round===1)return ['Pip can peek and escape.','Pip can escape and peek.'].includes(sentence());
      return train.length===7&&/^Sam will (groom the pony|cover its food|trade his hat), (groom the pony|cover its food|trade his hat), and (groom the pony|cover its food|trade his hat)\.$/.test(sentence());
    }
    function itinerary(){
      if(round===0)return train.includes(4)?['🦊 → 🌊','Next stop: the pond.','下一站是池塘。']:['🦊 → 🕳️','Next stop: the den.','下一站是洞穴。'];
      if(round===1)return train.indexOf(2)<train.indexOf(4)?['👀 → 🔓','First peek, then escape.','先探頭看，再逃脫。']:['🔓 → 👀','First escape, then peek.','先逃脫，再探頭看。'];
      return [train.filter(id=>[1,3,6].includes(id)).map(id=>({1:'🪮',3:'🧺',6:'🤝'})[id]).join(' → '),'Sam follows the plan in the order you wrote.','Sam 依照你的順序完成計畫。'];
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
        else g.note(...[['Start with when. Check the kind of fox, its action and one place.','先接時間，再看看是哪種狐狸、牠的動作和一個地點。'],['Name Pip once. Check both actions against the report. Put and between them.','Pip 只出現一次。兩個動作都要符合報告，中間加上 and。'],['Match Sam’s three actions to the report. The first two need commas. The last follows and.','三個動作都要符合報告。前兩個後面要逗號，最後一個前面要加 and。']][round]);
      }
    });paint();
  });

  // Each probe counts all eight adjacent targets. A flag also records the word's role.
  game('nounfield',['Noun Minefield','名詞探勘場'],'🚩',[
    'Survey a non-target square. Its number counts targets next to it. Choose a flag type and tag each target by its meaning.',
    '探勘非目標格，數字代表相鄰的目標詞數量。選擇旗幟種類，再依詞義標記目標。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {s:'The mammal carries a leaf to its habitat.',targets:{1:0,4:1,7:2},types:[['Animal','動物','🐾'],['Thing','物品','📦'],['Place','地點','📍']],brief:['Map the animal, the thing it carries and its destination.','找出動物、牠攜帶的物品和目的地。']},
      {s:'Mina and Leo visit Taipei to study nature.',targets:{0:0,2:0,4:1,7:2},types:[['Person’s name','人名','🧑'],['City name','城市名','🏙️'],['Natural world','自然世界','🌱']],brief:['Map the travelers and their city as proper nouns. Give the common noun for the living and nonliving world its own flag.','用專有名詞旗標出旅客和城市，再用另一面旗找出表示天然萬物的普通名詞。']},
      {s:'The flock circles its habitat. A herd guards its offspring.',targets:{1:0,6:1,4:2,9:3},types:[['Bird group','鳥群','🐦'],['Grazing group','草食獸群','🦌'],['Home','棲息地','🌳'],['Young','幼獸','🐾']],brief:['Tag the two collective nouns for the animal groups. Then mark where the birds live and who the deer protect.','用旗幟標出代表兩群動物的集合名詞，再找出鳥兒生活的地方和鹿群保護的對象。']}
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
    'Pack picture cards for two camps. Read each exhibit clue, load the ordered cards and print singular or plural labels for both boxes.',
    '替兩個營地分裝圖卡。閱讀展品線索、依訂單分貨，並替兩箱印出正確的單複數標籤。'
  ],({g,p,btn,bar,render,board,round,setActions,setSound})=>{
    // Dock A and dock B share one finite supply.
    const orders=[
      [['adult','adults',2,1,'🧑',['adult','offspring','habitat'],'Use the label for a fully grown person.','選出代表已長大成人的英文標籤。'],['cup','cups',1,2,'🥤']],
      [['box','boxes',2,2,'📦'],['brush','brushes',1,2,'🖌️'],['mammal','mammals',3,1,'🐋',['habitat','story','mammal'],'Name this animal group. The mother feeds her young milk.','替這個動物類別命名。媽媽用乳汁餵寶寶。']],
      [['mouse','mice',1,2,'🐭'],['offspring','offspring',3,1,'🐣',['offspring','adult','journey'],'Label the chicks by their relationship to their parents. This word stays the same for one or many.','從親鳥的角度命名這些雛鳥。這個字的單複數寫法相同。'],['child','children',2,3,'🧒']]
    ][round],packed=[];
    let i=0,amount=[0,0],labels=['',''],plates=[];
    function begin(){
      const [one,,a,b,,choices,clue]=orders[i];amount=[0,a+b];plates=choices?g.shuffle(choices):[];labels=plates.length?['','']:[one,one];setSound(clue||one);paint();
    }
    function paint(focus){
      const [one,,a,b,icon,,clue,clueZh]=orders[i],jobs=[['Hill camp','山丘營地',a],['Lake camp','湖畔營地',b]];
      render(bar(...[['Make a label for one or many.','依數量決定使用單數或複數。'],['Decide which shipments need -s or -es.','判斷各箱的標籤該加 -s 還是 -es。'],['Write the special plural for a box with more than one.','一箱有多個時，請自行改寫成不規則複數。']][round],plates.length?'':one,true)+
        (plates.length?'<div class="pr-print-tray"><b>'+p(clue,clueZh)+'</b><div class="pr-toolbar">'+plates.map((v,j)=>btn('plate',esc(v),j,'lang="en"')).join('')+'</div></div>':'')+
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
      if(act==='plate'){labels=[plates[+id],plates[+id]];paint();}
      if(act==='transfer'){const from=+id;if(!amount[from])return;amount[from]--;amount[1-from]++;paint(amount[from]?['transfer',from]:['transfer',1-from]);}
      if(act==='suffix'){const [n,s]=id.split('-');labels[n]=labels[n].trim()+s;paint();}
      if(act==='reset'){labels[+id]=plates.length?'':orders[i][0];paint(['entry',id]);board.querySelector('input[data-i="'+id+'"]').select();}
    });
    g.on(board,'submit',e=>{
      e.preventDefault();if(!g.alive())return;
      const [one,many,a,b]=orders[i];
      if(amount[0]!==a||amount[1]!==b){g.note('One camp would get the wrong number. Compare each box with its order and move one item at a time.','有營地會收到錯誤數量。比較箱內數量和訂單，每次移動一件。');return;}
      for(let n=0;n<2;n++){
        const input=board.querySelector('input[data-i="'+n+'"]'),answer=amount[n]===1?one:many;
        if(input.value.trim().toLowerCase()!==answer){
          if(plates.some(w=>w!==one&&(input.value.toLowerCase().startsWith(w)||!input.value.trim()))){g.note('Read the exhibit clue. Choose a printing plate for what the picture means, then adjust each label for its box.','再讀展品線索。找出符合圖片意思的印版，再依每箱數量修改標籤。');input.focus();input.select();return;}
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
    'Repair the sign. Drive one square at a time and number the work stops in order. Send the cart when its route follows the sign.',
    '先修好路牌，再逐格開車，依序替工作站編號。路線符合路牌指示時就能發車。'
  ],({g,p,aria,btn,bar,render,board,round,setActions,setSound})=>{
    const dispatch=[
      {sign:'At Fern Pond, Mina will peek at a chick.',flips:[0,2,3,5,8],districts:['Fern Pond','Twin Pond'],
       brief:['The two ponds have the same equipment. Check the place and what Mina plans to do.','兩個池塘的設備相同。注意 Mina 要去的地點，以及她打算做什麼。'],
       stations:[['🔭','Bench for a long watch'],['🪟','Screen with a tiny hole'],['🎨','Painting table']],
       jobs:[[0,1,'Mina took a quick look from behind the screen.','Mina 從觀察板後面迅速看了一眼。']]},
      {sign:'At Ash Farm, groom the pony. At Elm Farm, cover the basket.',flips:[0,1,3,5,7,8,9],districts:['Ash Farm','Elm Farm'],
       brief:['Both farms have a pony and a basket. Your cart must do the right job at each farm.','兩座農場都有小馬和籃子。小車要到指定的農場完成各自的工作。'],
       stations:[['🪮','Pony and brush'],['🥕','Pony and feed'],['🧺','Basket and blanket']],
       jobs:[[0,0,'The brush cleaned the pony’s coat.','刷子把小馬的毛梳乾淨了。'],[1,2,'The blanket kept the basket dry.','毯子蓋住籃子，裡面沒有淋濕。']]},
      {sign:'On Friday, Ms. Lin will trade her map at Pine Port. At Reed Port, she will cover the bell and help a fox escape.',flips:[0,1,2,4,5,9,12,14,19,21],districts:['Pine Port','Reed Port'],
       brief:['Your cart starts with one map. Plan how to get a bell, keep it dry and help a trapped fox.','小車出發時有一張地圖。規劃如何取得鈴鐺、讓它保持乾燥，並幫助受困的狐狸。'],
       stations:[['🔑','Latch on a cage'],['🧺','Basket and cloth'],['🔔','Map-for-bell stall']],
       jobs:[[0,2,'You gave a map and got a bell.','你用地圖換到鈴鐺。'],[1,1,'The cloth kept the bell dry.','布蓋住鈴鐺，讓鈴鐺保持乾燥。'],[1,0,'You lifted the latch. The fox ran free.','你打開門閂，狐狸跑出去了。']]}
    ][round];
    const words=dispatch.sign.split(' '),names=words.map(w=>w[0]===w[0].toUpperCase()),upper=names.map((v,i)=>dispatch.flips.includes(i)?!v:v);
    const layout=Array(9).fill(null);
    g.shuffle([0,1]).forEach((district,row)=>{
      g.shuffle([0,1,2]).forEach((station,column)=>{layout[row*6+column]={district,station};});
    });
    let planning=false,position=4,rejected=null,delivered=false;
    const stops=[];
    const caseWord=(w,up)=>(up?w[0].toUpperCase():w[0].toLowerCase())+w.slice(1);
    const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
    const stationName=i=>layout[i]?dispatch.districts[layout[i].district]+' · '+dispatch.stations[layout[i].station][1]:'Road';
    const currentSign=()=>words.map((w,i)=>caseWord(w,upper[i])).join(' ');
    setSound(dispatch.sign);
    function map(){
      const rows=[0,1,2].map(row=>{
        const title=row===1?p('Town road','鎮上街道'):'<span lang="en">'+esc(dispatch.districts[layout[row*3].district])+'</span>';
        return '<div class="pr-town-row '+(row===1?'town-road':'town-block')+'"><b>'+title+'</b><div class="pr-town-cells">'+[0,1,2].map(column=>{
          const i=row*3+column,site=layout[i],here=i===position,order=stops.indexOf(i),tile=site?dispatch.stations[site.station]:null;
          const label=here?['Cart here. ','小車位置。']:['',''];
          const cell=tile?'<span aria-hidden="true">'+tile[0]+'</span><span lang="en">'+esc(tile[1])+'</span>':here?'<span class="pr-cart-main" aria-hidden="true">🛒</span>':'<span aria-hidden="true">┄ ┄</span>';
          return btn('drive',cell+(here&&tile?'<i aria-hidden="true">🛒</i>':'')+(order>=0?'<em>'+String(order+1)+'</em>':''),i,'class="pr-town-cell"'+(here?' aria-current="location"':'')+' aria-label="'+aria(label[0]+stationName(i),label[1]+stationName(i))+'"'+(!here&&!adjacent(position,i)?' disabled':''));
        }).join('')+'</div></div>';
      }).join('');
      return '<div class="pr-town">'+rows+'</div>';
    }
    function paint(focus){
      const type=planning?'<div class="pr-posted" lang="en">'+esc(currentSign())+'</div>':words.map((w,i)=>{
        const shown=caseWord(w,upper[i]);
        return btn('word','<b>'+esc(shown[0])+'</b>'+esc(shown.slice(1)),i,'lang="en" aria-pressed="'+upper[i]+'" aria-label="'+aria(shown+', first letter '+(upper[i]?'uppercase':'lowercase'),shown+'，開頭'+(upper[i]?'大寫':'小寫'))+'"');
      }).join('');
      const header=bar(...dispatch.brief,'',true)+'<div class="pr-sign-scene"><div class="pr-street-sign">'+type+'</div><div class="pr-posts" aria-hidden="true"></div></div>';
      if(!planning){render(header+'<div class="pr-foot">'+btn('check',p('Post repaired sign','掛上修好的路牌'),'','class="pr-primary"')+'</div>',focus);return;}
      const route='<div class="pr-run-list"><strong>'+p('Work stops','工作站順序')+' · '+stops.length+'/'+dispatch.jobs.length+'</strong>'+
        stops.map((at,n)=>btn('revise',(n+1)+' · <span lang="en">'+esc(stationName(at))+'</span> ↶',n,'class="'+(rejected===n?'pr-route-wrong':'')+'" aria-label="'+aria('Revise route from stop '+(n+1)+': '+stationName(at),'從第 '+(n+1)+' 站開始修改：'+stationName(at))+'"')).join('')+'</div>';
      const mayMark=layout[position]&&!stops.includes(position)&&stops.length<dispatch.jobs.length;
      const receipt=delivered?'<div class="pr-journey-done">'+dispatch.jobs.map((j,i)=>'<div>✓ '+(i+1)+'. '+p(j[2],j[3])+'</div>').join('')+'</div>':'';
      render(header+map()+route+receipt+'<div class="pr-foot">'+btn('mark',p('Mark this stop','標記本站'),'',
        mayMark?'':'disabled')+btn('send',p('Send cart','派車出發'),'','class="pr-primary"'+(stops.length===dispatch.jobs.length?'':' disabled'))+'</div>',focus);
    }
    function move(next){
      if(!planning||!Number.isInteger(next)||next<0||next>8||!adjacent(position,next))return;
      position=next;paint(['drive',position]);
    }
    g.on(board,'keydown',event=>{
      if(!planning||!g.alive()||!event.target.closest('.pr-town'))return;
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[event.key];
      if(delta){event.preventDefault();move(position+delta);}
    });
    setActions((act,id)=>{
      const n=Number(id);
      if(act==='word'&&!planning){upper[n]=!upper[n];paint();return;}
      if(act==='check'&&!planning){
        if(upper.every((v,i)=>v===names[i])){planning=true;paint(['drive',position]);return;}
        g.note('Check the start of each sentence and every part of a name. Everyday actions and things use lowercase.','檢查句首，以及姓名、地名的每一部分。一般動作和事物要用小寫。');return;
      }
      if(!planning)return;
      if(act==='drive'){move(n);return;}
      if(act==='mark'&&layout[position]&&!stops.includes(position)&&stops.length<dispatch.jobs.length){
        stops.push(position);rejected=null;paint(stops.length===dispatch.jobs.length?['send','']:['drive',position]);return;
      }
      if(act==='revise'&&n>=0&&n<stops.length){
        position=stops[n];stops.splice(n);rejected=null;paint(['drive',position]);return;
      }
      if(act==='send'&&stops.length===dispatch.jobs.length){
        const bad=stops.findIndex((at,i)=>layout[at].district!==dispatch.jobs[i][0]||layout[at].station!==dispatch.jobs[i][1]);
        if(bad<0){delivered=true;paint();g.win();return;}
        rejected=bad;
        const loc=layout[stops[bad]],town=dispatch.districts[loc.district],site=dispatch.stations[loc.station][1];
        if(loc.district!==dispatch.jobs[bad][0])g.note('Stop '+(bad+1)+' is in '+town+'. Check the place name for this job, then revise the stop.','第 '+(bad+1)+' 站在 '+town+'。讀路牌上這項工作指定的地名，再修改停靠站。');
        else g.note('Stop '+(bad+1)+' has '+site.toLowerCase()+'. Can that equipment do the action on the sign? Revise the stop.','第 '+(bad+1)+' 站的設備是 '+site+'。這個設備能完成路牌上的動作嗎？請修改本站。');
        paint(['revise',bad]);
      }
    });paint();
  });

  game('lost',['Lost-Property Desk','失物認領所'],'🧳',[
    'Use the clues to build a claim board. Tag every item with an owner and ending. Move tags as your theory changes, then open the counter.',
    '讀線索，在認領板上替每件物品標上主人和所有格。可以更改推理結果，全數配對後再開櫃歸還。'
  ],({g,p,aria,btn,render,round,setActions,setSound})=>{
    const d=[
      {owners:['Lina','Omar'],items:[['story','📘',0,'’s'],['cap','🧢',1,'’s']],clues:[['Lina wants to tell the tale she wrote.','Lina 想講述她寫的那篇故事。'],['Omar wants to cover his head.','Omar 想把頭遮起來。']]},
      {owners:['the scouts','the pilot','Lina'],items:[['map','🗺️',1,'’s'],['bell','🔔',0,'’'],['map case','🗂️',2,'’s']],clues:[['Only the scouts share an item.','只有童軍們共用一件物品。'],['The shared item rings.','共用的物品會發出鈴聲。'],['The pilot lost what you read on a journey, not what keeps it dry.','飛行員遺失的是旅行時要讀的東西；讓它保持乾燥的是另一件物品。']]},
      {owners:['the children','the twins','Mia','the ranger'],items:[['compass','🧭',1,'’'],['scarf','🧣',2,'’s'],['book','📕',0,'’s'],['key','🗝️',3,'’s']],clues:[['The children and the twins lost the two things you can read: a compass and a book.','孩子們和雙胞胎遺失的是兩樣可以閱讀的東西：指南針和書。'],['The children do not need to know which way is north.','孩子們不需要知道哪個方向是北。'],['Mia lost something to cover her neck.','Mia 遺失的是可以圍住脖子的東西。']]}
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
