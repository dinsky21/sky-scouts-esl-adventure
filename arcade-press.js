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
      const aria=(en,zh)=>esc(window.Guide?.label?.(en,zh)||en);
      const btn=(act,content,i='',attributes='')=>'<button type="button" data-press="'+act+'" data-i="'+i+'" '+attributes+'>'+content+'</button>';
      const bar=(en,zh,txt,listen='')=>'<div class="pr-brief"><div><p>'+p(en,zh)+'</p>'+(txt?'<div class="pr-copy" lang="en">'+esc(txt)+'</div>':'')+'</div>'+
        (listen?btn('hear','🔊','', 'class="pr-hear" aria-label="'+aria('Hear the example','聽英文例句')+'"'):'')+'</div>';
      let actions=()=>{},sound='';
      const render=(html,focus)=>{
        const el=document.activeElement,previous=board.contains(el)&&el.dataset.press!=null?[el.dataset.press,el.dataset.i]:null;
        board.innerHTML=html;
        const wanted=focus||previous;
        if(wanted){const b=[...board.querySelectorAll('[data-press]:not(:disabled)')].find(n=>n.dataset.press===wanted[0]&&n.dataset.i===String(wanted[1]));b?.focus({preventScroll:true});}
      };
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
    'Choose an opening or closing mark, then stamp a gap in the sentence. Stamp a mark again to erase it.',
    '選擇前引號或後引號，再點字與字之間的空位蓋印。重蓋同一個符號就能擦掉。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {words:['Mina','said,','We','found','a','pond.'],marks:{2:'open',6:'close'},en:'Mina speaks after the comma.',zh:'逗號後面是 Mina 說的話。'},
      {words:['Can','we','rest?','Leo','asked.'],marks:{0:'open',3:'close'},en:'Leo asks a question before the words that tell who spoke.',zh:'Leo 先問了一個問題，後面才寫是誰說的。'},
      {words:['Wait','here,','said','Mina.','I','hear','a','bird,','said','Leo.'],marks:{0:'open',2:'close',4:'open',8:'close'},en:'Two people speak. Give each voice its own pair of marks.',zh:'兩個人分別說話，每個人的話都要有自己的一對引號。'}
    ][round];
    const marks=new Map();let tool='open';
    const shape=k=>k==='open'?'“':'”';
    setSound(d.words.join(' '));
    function paint(){
      const gap=i=>{
        const previous=d.words[i-1],next=d.words[i],name=previous&&next?['Between '+previous+' and '+next,'在 '+previous+' 和 '+next+' 之間']:previous?['After '+previous,'在 '+previous+' 之後']:['Before '+next,'在 '+next+' 之前'];
        return btn('gap',marks.has(i)?shape(marks.get(i)):'·',i,'class="pr-gap'+(marks.has(i)?' pr-ink':'')+'" aria-label="'+aria(name[0]+(marks.has(i)?', '+marks.get(i)+' quote':''),name[1]+(marks.has(i)?'，已放引號':''))+'"');
      };
      const line=d.words.map((w,i)=>'<span class="pr-quote-part">'+gap(i)+'<span lang="en">'+esc(w)+'</span></span>').join('')+gap(d.words.length);
      render(bar(d.en,d.zh,'',true)+'<div class="pr-toolbar">'+['open','close'].map(k=>btn('tool','<b>'+shape(k)+'</b> '+(k==='open'?p('Open','前引號'):p('Close','後引號')),k,'aria-pressed="'+(tool===k)+'"')).join('')+'</div>'+
        '<div class="pr-proof">'+line+'</div><div class="pr-foot">'+btn('check',p('Print proof','印出校樣'),'','class="pr-primary"')+'</div>');
    }
    setActions((act,id)=>{
      if(act==='tool'){tool=id;paint();}
      if(act==='gap'){
        const i=+id;if(marks.get(i)===tool)marks.delete(i);else marks.set(i,tool);
        paint();
      }
      if(act==='check'){
        if(marks.size===Object.keys(d.marks).length&&Object.entries(d.marks).every(([i,m])=>marks.get(+i)===m))g.win();
        else g.note('Put the marks around only the spoken words. Their final punctuation goes inside.','引號只包住角色說的話。那句話最後的標點也要放在引號裡。');
      }
    });paint();
  });

  game('rail',['Sentence Switching Yard','句子調車場'],'🚂',[
    'Tap cars to couple them from left to right. Tap a coupled car to send it back to the yard.',
    '依序點選車廂，從左到右接成一句話。點已連結的車廂可以送回車場。'
  ],({g,p,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {base:'A bird sings.',goal:['Begin with when. Add which bird and where it sings.','先交代時間，再補充是哪隻鳥，以及牠在哪裡唱歌。'],cars:['At dawn,','the young bird','sings','in its nest'],valid:['At dawn, the young bird sings in its nest.']},
      {base:'Pip can hop. Pip can swim.',goal:['Combine both actions. Use Pip and can just once.','把兩個動作合成一句。Pip 和 can 各用一次。'],cars:['Pip','can','hop','and','swim','Pip can'],valid:['Pip can hop and swim.','Pip can swim and hop.']},
      {base:'Sam packed a map. Sam packed a cup. Sam packed a rope.',goal:['Make one list of three things. This train uses a comma before and, too.','將三件物品列在同一句。這班列車也要在 and 之前放逗號。'],cars:['Sam packed','a map',',','a cup',',','and','a rope']}
    ][round];
    const cars=g.shuffle(d.cars.map((text,id)=>({text,id}))), train=[];
    const sentence=()=>train.map(id=>cars.find(c=>c.id===id).text).join(' ').replace(/ ,/g,',')+'.';
    setSound(d.base);
    function paint(focus){
      const wagon=(c,where)=>btn(where,esc(c.text),c.id,'class="pr-wagon'+(c.text===','?' pr-comma':'')+'" lang="en"');
      render(bar(...d.goal,d.base,true)+'<div class="pr-railtrack"><span aria-hidden="true">🚂</span>'+train.map(id=>wagon(cars.find(c=>c.id===id),'uncouple')).join('')+'<span class="pr-period">.</span></div>'+
        '<div class="pr-siding">'+cars.filter(c=>!train.includes(c.id)).map(c=>wagon(c,'couple')).join('')+'</div>'+
        '<div class="pr-foot">'+btn('check',p('Dispatch train','調度發車'),'','class="pr-primary"')+'</div>',focus);
    }
    setActions((act,id)=>{
      const n=Number(id);
      if(act==='couple'&&!train.includes(n)){train.push(n);paint(['uncouple',n]);}
      if(act==='uncouple'){train.splice(train.indexOf(n),1);paint(['couple',n]);}
      if(act==='check'){
        const text=sentence(),listPattern=/^Sam packed (a map|a cup|a rope), (a map|a cup|a rope), and (a map|a cup|a rope)\.$/;
        const valid=d.valid?d.valid.includes(text):train.length===d.cars.length&&listPattern.test(text);
        if(valid)g.win();else g.note(...[['Start with the time, then name the bird, its action and the place.','依序放時間、主角、動作和地點。'],['Name Pip once. Put and between the two actions.','Pip 只出現一次，兩個動作中間加上 and。'],['Put a comma after the first two items. The last item follows and.','前兩項物品後面要放逗號，最後一項前面放 and。']][round]);
      }
    });paint();
  });

  // Mines clues count the eight neighboring squares; tokens must be read in sentence context.
  game('nounfield',['Noun Minefield','名詞探勘場'],'🚩',[
    'Survey a non-target square to reveal how many targets touch it. Then flag every target in the sentence.',
    '探勘一格非目標詞，數字代表旁邊八格有幾個目標詞。接著替句子裡所有目標插旗。'
  ],({g,p,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {s:'The fox carries a stick to the den.',ids:[1,4,7],name:['all nouns','所有名詞'],tip:['Look for an animal, a thing and a place.','找一種動物、一件物品和一個地點。']},
      {s:'Mina and Leo visit Taipei by train.',ids:[0,2,4],name:['proper nouns','專有名詞'],tip:['Flag the names of the two people and the city.','替兩個人名和一個城市名插旗。']},
      {s:'The flock circles an oak. A herd crosses the meadow.',ids:[1,6],name:['collective nouns','集合名詞'],tip:['Flag the words that name a whole group together.','找出一個詞就代表一整群動物的名詞。']}
    ][round],words=d.s.split(' '), flagged=new Set(),revealed=new Set();let mode='survey';
    const neighbors=i=>d.ids.filter(j=>j!==i&&Math.abs(j%4-i%4)<=1&&Math.abs(Math.floor(j/4)-Math.floor(i/4))<=1).length;
    setSound(d.s);
    function paint(){
      render(bar('Targets: '+d.name[0]+'.','目標：'+d.name[1]+'。',d.s,true)+'<div class="pr-toolbar">'+btn('mode',p('Survey','探勘'),'survey','aria-pressed="'+(mode==='survey')+'"')+btn('mode',p('Flag','插旗'),'flag','aria-pressed="'+(mode==='flag')+'"')+'</div>'+
        '<div class="pr-minegrid">'+words.map((w,i)=>{
          const badge=flagged.has(i)?'⚑':revealed.has(i)?neighbors(i):'';
          return btn('cell','<span lang="en">'+esc(w)+'</span><small>'+badge+'</small>',i,'class="'+(flagged.has(i)?'pr-flag':revealed.has(i)?'pr-safe':'')+'" aria-pressed="'+flagged.has(i)+'"');
        }).join('')+'</div><div class="pr-foot">'+btn('check',p('Check flags','核對旗標'),'','class="pr-primary"')+'</div>');
    }
    setActions((act,id)=>{
      if(act==='mode'){mode=id;paint();}
      if(act==='cell'){
        const i=+id;
        if(mode==='survey'){
          if(d.ids.includes(i))g.note('This is a target word. Switch to Flag to mark it.','這是目標詞，切換成「插旗」來標記。');
          else{flagged.delete(i);revealed.add(i);g.note('The number counts targets in touching squares.','數字表示周圍相鄰格子的目標數量。');}
        }else if(!revealed.has(i)){if(flagged.has(i))flagged.delete(i);else flagged.add(i);}
        paint();
      }
      if(act==='check'){
        if(!revealed.size)g.note('Survey one non-target word first.','先探勘一個非目標詞。');
        else if(flagged.size===d.ids.length&&d.ids.every(i=>flagged.has(i)))g.win();else g.note(...d.tip);
      }
    });paint();
  });
  game('plurals',['Plural Packing Line','複數包裝廠'],'📦',[
    'Make a label for the whole shipment. Stamp an ending or edit the word by hand, then seal the box.',
    '把一整箱貨物的名稱改成複數。可以蓋上字尾或直接修改，再封箱出貨。'
  ],({g,p,btn,bar,render,board,round,setActions,setSound})=>{
    const orders=[
      [['map','maps',3,'🗺️'],['cup','cups',2,'🥤']],
      [['box','boxes',3,'📦'],['brush','brushes',2,'🖌️'],['kite','kites',4,'🪁']],
      [['mouse','mice',2,'🐭'],['tooth','teeth',3,'🦷'],['child','children',4,'🧒']]
    ][round], packed=[];let i=0;
    function paint(focus){
      const [one,,n,icon]=orders[i];setSound(one);
      render(bar(...[['Add an ending to name more than one.','加上字尾，表示不只一個。'],['Choose between -s and -es for each shipment.','依每批貨物的單字，選擇 -s 或 -es。'],['These plurals change their spelling. Replace the label by hand.','這些複數要改變拼法，請直接修改標籤。']][round],'',true)+
        '<div class="pr-factory"><div class="pr-manifest"><span aria-hidden="true">'+icon+'</span><small>'+p('Sample · 1','樣品 · 1')+'</small><b lang="en">'+esc(one)+'</b></div>'+
        '<div class="pr-batch"><div aria-hidden="true">'+Array.from({length:n},()=>'<span>'+icon+'</span>').join('')+'</div><b>'+p('Shipment × '+n,'本箱 × '+n)+'</b></div></div>'+
        '<form class="pr-label-form"><label>'+p('Box label','貨箱標籤')+'<input data-press="entry" data-i="" lang="en" autocapitalize="none" spellcheck="false" value="'+esc(one)+'"></label>'+
        '<div class="pr-toolbar">'+btn('suffix','+ s','s')+btn('suffix','+ es','es')+btn('reset',p('Reset label','重設標籤'))+'</div><button type="submit" class="pr-primary">'+p('Seal box','封箱')+'</button></form>'+
        (packed.length?'<div class="pr-receipts">'+packed.map(x=>'<span lang="en">✓ '+esc(x)+'</span>').join('')+'</div>':''),focus);
    }
    setActions((act,id)=>{
      const input=board.querySelector('input');
      if(act==='suffix'){input.value=input.value.trim()+id;}
      if(act==='reset'){input.value=orders[i][0];input.focus();input.select();}
    });
    g.on(board,'submit',e=>{
      e.preventDefault();if(!g.alive())return;
      const input=board.querySelector('input'),[one,many,n]=orders[i];
      if(input.value.trim().toLowerCase()!==many){
        g.note(...(round===2?['This word has a special plural. Try changing the letters inside the label.','這個詞的複數不只加字尾，試著改寫單字裡的字母。']:
          many===one+'es'?['This ending needs an extra e before s. Reset the label and try again.','這個字的複數需要在 s 前多一個 e。重設標籤再試一次。']:
          ['Use the whole word and add one s.','保留原來的單字，最後加一個 s。']));
        input.focus();input.select();return;
      }
      packed.push(n+' '+many);i++;if(i===orders.length){g.win();return;}
      g.note('Shipment sealed. Label the next box.','這箱封好了，換下一箱。');paint(['entry','']);
    });paint();
  });

  game('signs',['City Sign Crew','路牌修復隊'],'🪧',[
    'Tap any word to flip its first letter between lowercase and uppercase. Hang the sign when its names are correct.',
    '點選單字切換第一個字母的大小寫。把名稱都修好，再掛上路牌。'
  ],({g,p,aria,btn,bar,render,round,setActions,setSound})=>{
    const d=[
      {words:'meet lina at the gate.'.split(' '),before:[0,4],after:[0,1],brief:['Lina is a person. The gate is an ordinary place.','Lina 是人名，gate 是一般地點。']},
      {words:'take elm street to the old library.'.split(' '),before:[0,5,6],after:[0,1,2],brief:['The street is named for an elm tree. The old library has no name on this sign.','這條街以榆樹命名，老圖書館在路牌上沒有專屬名稱。']},
      {words:'on friday, maya will visit blue lake with mr. sol.'.split(' '),before:[2,4,5,7],after:[0,1,2,5,6,8,9],brief:['This sign names a weekday, two people and a lake called Blue Lake. Remember the title before a name.','這面告示有星期、兩個人名和湖名 Blue Lake；人名前面的稱謂也要檢查。']}
    ][round],upper=new Set(d.before);
    const caseWord=(w,up)=>(up?w[0].toUpperCase():w[0])+w.slice(1);
    setSound(d.words.map((w,i)=>caseWord(w,d.after.includes(i))).join(' '));
    function paint(){
      render(bar(...d.brief,'',true)+'<div class="pr-sign-scene"><div class="pr-street-sign">'+d.words.map((w,i)=>{
        const letter=caseWord(w,upper.has(i))[0];
        return btn('word','<b>'+esc(letter)+'</b>'+esc(w.slice(1)),i,'lang="en" aria-pressed="'+upper.has(i)+'" aria-label="'+aria(caseWord(w,upper.has(i))+', first letter '+(upper.has(i)?'uppercase':'lowercase'),caseWord(w,upper.has(i))+'，開頭'+(upper.has(i)?'大寫':'小寫'))+'"');
      }).join('')+'</div><div class="pr-posts" aria-hidden="true"></div></div><div class="pr-foot">'+btn('check',p('Hang sign','掛上路牌'),'','class="pr-primary"')+'</div>');
    }
    setActions((act,id)=>{
      if(act==='word'){const n=+id;if(upper.has(n))upper.delete(n);else upper.add(n);paint();}
      if(act==='check'){
        if(upper.size===d.after.length&&d.after.every(i=>upper.has(i)))g.win();
        else g.note('Start the sentence and each part of a proper name with a capital. Check ordinary words, too.','句首和專有名稱的各部分要大寫，也檢查看看一般單字是否誤用了大寫。');
      }
    });paint();
  });

  game('lost',['Lost-Property Desk','失物認領所'],'🧳',[
    'Use the clues to return each item. Choose the item, its owner and the possessive ending to print a name tag.',
    '根據線索歸還失物。先選物品，再選主人與所有格字尾，印出認領標籤。'
  ],({g,p,btn,render,round,setActions,setSound})=>{
    const d=[
      {owners:['Lina','Omar'],items:[['book','📘',0,'’s'],['cap','🧢',1,'’s']],clues:[['Lina lost something she reads.','Lina 遺失的是可以閱讀的物品。'],['Omar lost something he wears.','Omar 遺失的是可以穿戴的物品。']]},
      {owners:['the scouts','the pilot'],items:[['map','🗺️',1,'’s'],['bell','🔔',0,'’']],clues:[['The pilot needs a drawing of the trail.','飛行員需要畫有路線的圖。'],['The scouts share the item that rings.','童軍們共用會發出鈴聲的物品。']]},
      {owners:['the children','the twins','Mia'],items:[['compass','🧭',1,'’'],['scarf','🧣',2,'’s'],['book','📕',0,'’s']],clues:[['Mia lost the warmest item.','Mia 遺失了最能保暖的物品。'],['The twins lost the item that points north.','雙胞胎遺失了會指出北方的物品。'],['The children share the remaining item.','孩子們共用剩下的那件物品。']]}
    ][round],rack=g.shuffle(d.items.map((_,i)=>i)),filed=new Map();
    let item=null,owner=null,ending=null;
    setSound(d.clues.map(r=>r[0]).join(' '));
    function paint(focus){
      const itemName=item===null?'___':d.items[item][0],ownerName=owner===null?'___':d.owners[owner];
      render('<div class="pr-case"><ul>'+d.clues.map(cl=>'<li>'+p(...cl)+'</li>').join('')+'</ul>'+btn('hear','🔊','','class="pr-hear" aria-label="Hear clues / 聽線索"')+'</div>'+
        '<div class="pr-item-rack">'+rack.map(i=>btn('item','<span aria-hidden="true">'+d.items[i][1]+'</span><span lang="en">'+esc(d.items[i][0])+'</span>',i,'class="pr-item" aria-pressed="'+(item===i)+'"'+(filed.has(i)?' disabled':''))).join('')+'</div>'+
        '<div class="pr-claim-tools"><div><b>'+p('Owner','主人')+'</b><div class="pr-toolbar">'+d.owners.map((name,i)=>btn('owner',esc(name),i,'lang="en" aria-pressed="'+(owner===i)+'"'+([...filed.values()].includes(i)?' disabled':''))).join('')+'</div></div>'+
        '<div><b>'+p('Ending','所有格字尾')+'</b><div class="pr-toolbar">'+['’s','’'].map((v,i)=>btn('end',v,i,'aria-pressed="'+(ending===v)+'" aria-label="'+(i?'Apostrophe only / 只加撇號':'Apostrophe s / 撇號加 s')+'"')).join('')+'</div></div></div>'+
        '<div class="pr-tag" lang="en">'+esc(ownerName)+(ending===null?'…':ending)+' '+esc(itemName)+'</div>'+
        (filed.size?'<div class="pr-receipts">'+[...filed].map(([n,o])=>'<span lang="en">✓ '+esc(d.owners[o]+d.items[n][3]+' '+d.items[n][0])+'</span>').join('')+'</div>':'')+
        '<div class="pr-foot">'+btn('check',p('Return item','歸還物品'),'','class="pr-primary"'+([item,owner,ending].some(x=>x===null)?' disabled':''))+'</div>',focus);
    }
    setActions((act,id)=>{
      if(act==='item')item=+id;else if(act==='owner')owner=+id;else if(act==='end')ending=['’s','’'][+id];
      else if(act==='check'){
        if(item===null||owner===null||ending===null)return;
        if(d.items[item][2]!==owner){g.note('Read the clues again. Who needs this item?','再讀一次線索，這件物品是誰需要的？');return;}
        if(d.items[item][3]!==ending){g.note(...(d.items[item][3]==='’'?['This plural already ends in s. Add only an apostrophe.','這個複數已經以 s 結尾，只要加撇號。']:['Add an apostrophe and s to this owner’s name.','這個主人的名稱要加撇號和 s。']));return;}
        filed.set(item,owner);
        if(filed.size===d.items.length){paint();g.win();return;}
        item=null;owner=null;ending=null;g.note('One item returned. Find the next owner.','一件失物已歸還，接著找下一位主人。');
        paint(['item',rack.find(i=>!filed.has(i))]);return;
      }else return;
      paint();
    });paint();
  });
})();
