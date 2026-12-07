/* Original action games. Mechanics references appear beside each registration. */
(() => {
  'use strict';
  function build(g,{theme='#317462',controls=[]}={}) {
    const letters=Array.from(g.word.word.toUpperCase()).filter(ch=>/[A-Z]/.test(ch));
    const strip=document.createElement('div'),panel=document.createElement('div');
    panel.className='aka-game';panel.style.setProperty('--aka-accent',theme);
    strip.className='aka-strip';strip.setAttribute('role','status');
    const holder=document.createElement('div');holder.className='aka-letterline';holder.setAttribute('aria-hidden','true');
    const targetLabel=document.createElement('span');targetLabel.className='aka-next';
    strip.append(holder,targetLabel);
    let pos=0,finished=false;
    const tiles=[];
    for(const symbol of g.word.word.toUpperCase()){
      if(symbol===' '){const gap=document.createElement('i');gap.className='aka-space';holder.append(gap);continue;}
      const tile=document.createElement('span');tile.textContent=symbol;holder.append(tile);tiles.push(tile);
    }
    const canvas=document.createElement('canvas');canvas.className='aka-canvas';canvas.tabIndex=0;
    canvas.width=600;canvas.height=340;canvas.setAttribute('aria-label',window.Guide?.label?.('Action game playfield. Use the controls below.','動作遊戲區，可使用下方按鈕。')||'Action game playfield');
    const dpad=document.createElement('div');dpad.className='aka-controls';
    const buttons={},active=new Map(),edges=new Set(),pulses=new Map(),keys=new Map();
    const hold=(id,token)=>{
      if(finished||!g.alive())return;
      const tokens=active.get(id);if(!tokens.has(token)&&!tokens.size)edges.add(id);
      tokens.add(token);buttons[id].classList.add('is-held');
    };
    const release=(id,token)=>{const s=active.get(id);s.delete(token);if(!s.size)buttons[id].classList.remove('is-held');};
    controls.forEach(c=>{
      const b=document.createElement('button');b.type='button';b.className='aka-input';b.dataset.actionControl=c.id;b.innerHTML=g.pair(...c.label);
      buttons[c.id]=b;active.set(c.id,new Set());for(const k of c.keys||[])keys.set(k,c.id);
      g.on(b,'pointerdown',e=>{if(e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}hold(c.id,'p'+e.pointerId);});
      const up=e=>release(c.id,'p'+e.pointerId);g.on(b,'pointerup',up);g.on(b,'pointercancel',up);g.on(b,'lostpointercapture',up);
      g.on(b,'contextmenu',e=>e.preventDefault());
      g.on(b,'click',e=>{if(!e.detail&&!finished){edges.add(c.id);pulses.set(c.id,performance.now()+140);}});
      dpad.append(b);
    });
    const clear=()=>{for(const [id,s] of active){s.clear();buttons[id].classList.remove('is-held');}edges.clear();pulses.clear();};
    g.on(window,'blur',clear);g.on(document,'visibilitychange',()=>{if(document.hidden)clear();});
    g.on(window,'keydown',e=>{
      const id=keys.get(e.code), el=e.target;
      if(!id||finished||!g.alive()||e.altKey||e.metaKey||e.ctrlKey||el?.closest?.('input,textarea,select,[contenteditable=true]'))return;
      if(el?.closest?.('button,a')&&!panel.contains(el))return;
      e.preventDefault();if(!e.repeat)hold(id,'k'+e.code);
    });
    g.on(window,'keyup',e=>{const id=keys.get(e.code);if(id)release(id,'k'+e.code);});
    panel.append(strip,canvas,dpad);g.stage.replaceChildren(panel);
    function update() {
      tiles.forEach((tile,i)=>{tile.className=i<pos?'aka-filled':i===pos?'aka-current':'';});
      targetLabel.innerHTML=pos===letters.length?'✓':g.pair('Next','下一個')+' <b>'+letters[pos]+'</b>';
      strip.dataset.index=pos;strip.dataset.target=letters[pos]||'';
    }
    update();
    return {
      ctx:canvas.getContext('2d'),canvas,w:600,h:340,buttons,
      index:()=>pos,next:()=>letters[pos],done:()=>finished||!g.alive(),
      point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*600/r.width,y:(e.clientY-r.top)*340/r.height};},
      held:id=>!!active.get(id)?.size||(pulses.get(id)||0)>performance.now(),
      take(id){return edges.delete(id);},
      options(n=3){
        const others=g.shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>c!==letters[pos])).slice(0,n-1);
        return g.shuffle([letters[pos],...others]);
      },
      hit(ch) {
        if(finished||!g.alive())return false;
        if(String(ch).toUpperCase()!==letters[pos]){g.note('Look for '+letters[pos]+'.','找 '+letters[pos]+'，再試一次。');return false;}
        pos++;update();
        if(pos===letters.length){finished=true;clear();g.win();}else g.note('Next letter: '+letters[pos]+'!','接下來找 '+letters[pos]+'！');
        return true;
      },
      status:(en,zh)=>g.note(en,zh)
    };
  }
  window.ActionKit={build};
})();
(() => {
  'use strict';
  const limit=(value,min,max)=>Math.max(min,Math.min(max,value));
  const control=(id,en,zh,keys)=>({id,label:[en,zh],keys});
  function poly(c,points,fill,stroke,width=2){
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function oval(c,x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function wordmark(c,text,x,y,size,color){
    c.save();c.font='bold '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);c.restore();
  }
  function sky(c,top,bottom){
    const gradient=c.createLinearGradient(0,0,0,340);gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
    c.fillStyle=gradient;c.fillRect(0,0,600,340);
  }
  function line(c,x1,y1,x2,y2,color,width){
    c.beginPath();c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  Arcade.add({
    id:'action-lander', title:['Moon Mail','月球郵差'], area:'action', icon:'🚀',
    help:['Steer to the pad with the next letter. Hold the main engine to slow down before touchdown.','飛向下一個字母的停機坪，著陸前按住主引擎減速。'],
    start(g){
      const k=ActionKit.build(g,{theme:'#534c90',controls:[
        control('left','◀ Drift','◀ 左移',['ArrowLeft','KeyA']),
        control('burn','▲ Engine','▲ 引擎',['Space','ArrowUp','KeyW']),
        control('right','Drift ▶','右移 ▶',['ArrowRight','KeyD'])
      ]});
      const c=k.ctx, xs=[109,300,491], floor=260;let x=300,y=80,vx=0,vy=12,pads=k.options(3),hold=.45,active=false;
      function restart(newPads){
        if(newPads)pads=k.options(3);
        x=300;y=85;vx=0;vy=8;hold=.45;
      }
      function paint(t){
        sky(c,'#14213c','#53547f');
        for(let i=0;i<47;i++)oval(c,(i*97+13)%600,(i*i*3+19)%201,1+(i%4===0),1+(i%4===0),'#e6edf3');
        oval(c,71,64,26,26,'#f4c697');oval(c,62,57,6,4,'#d99b79');oval(c,80,72,8,5,'#e3aa80');
        poly(c,[[0,221],[54,196],[105,211],[164,167],[203,190],[266,156],[320,186],[397,162],[451,189],[518,152],[600,196],[600,340],[0,340]],'#737490');
        poly(c,[[0,263],[70,241],[163,249],[217,232],[301,250],[380,233],[463,250],[520,230],[600,248],[600,340],[0,340]],'#aba2aa');
        c.fillStyle='#8a879e';c.fillRect(0,293,600,47);
        for(let i=0;i<11;i++)oval(c,(i*101+38)%600,303+(i*13)%31,8+(i%4)*3,2+(i%3),'#75778d');
        xs.forEach((px,i)=>{
          poly(c,[[px-59,260],[px-52,251],[px+52,251],[px+59,260],[px+52,269],[px-52,269]],'#30384f','#d7c8a8');
          c.fillStyle='#e8ad58';c.fillRect(px-50,252,100,4);
          for(const off of [-55,55]){line(c,px+off,261,px+off,240,'#35526b',3);oval(c,px+off,237,4,4,'#9ce7d1');}
          oval(c,px,282,21,20,'#4a4568');wordmark(c,pads[i],px,282,28,'#fff3dc');
        });
        c.save();c.translate(x,y);c.rotate(limit(vx/420,-.23,.23));
        if(k.held('burn')&&active)poly(c,[[-7,12],[-3,25],[0,20],[4,29+Math.sin(t*23)*4],[8,12]],'#ffca65');
        for(const side of [-1,1]){line(c,side*11,5,side*18,17,'#dce7e6',3);line(c,side*14,17,side*23,17,'#ffd38a',4);}
        poly(c,[[-13,7],[-11,-9],[-5,-17],[7,-17],[14,-7],[15,7],[9,12],[-9,12]],'#f4c77f','#37364f',3);
        oval(c,1,-6,7,6,'#458b9b');oval(c,-1,-8,2.5,1.8,'#e3ffef');
        c.restore();
        const safe=vy<=47&&Math.abs(vx)<82;
        wordmark(c,Math.round(Math.abs(vy))+' ↓',535,37,18,safe?'#b4eed7':'#ffcdc0');
      }
      g.frame((dt,t)=>{
        if(!g.alive()||k.done())return;
        dt=Math.min(.045,dt);
        if(!active&&(k.held('left')||k.held('right')||k.held('burn')||k.take('left')||k.take('right')||k.take('burn')))active=true;
        if(hold>0)hold-=dt;
        else if(active){
          const side=Number(k.held('right'))-Number(k.held('left'));
          vx=limit((vx+side*330*dt)*Math.exp(-2.25*dt),-136,136);
          vy=limit(vy+(k.held('burn')?-115:58)*dt,-83,82);
          x=limit(x+vx*dt,20,580);y+=vy*dt;if(y<35){y=35;vy=Math.max(vy,0);}
          if(y+17>=floor-8){
            const pad=xs.findIndex(px=>Math.abs(x-px)<52);
            if(pad>=0&&vy<=47&&Math.abs(vx)<82){const good=k.hit(pads[pad]);if(!k.done())restart(good);}
            else {g.note('Brake gently above the landing pad.','飛到停機坪上方，按引擎慢慢煞車。');restart(false);}
          }
        }
        paint(t);
      });
      paint(0);
    }
  });
  Arcade.add({
    id:'action-spring',title:['Canopy Springs','樹冠彈簧'],area:'action',icon:'🍄',
    help:['Jump onto the mushroom marked with the next letter. Steer in the air to land on its cap.','跳上標有下一個字母的蘑菇，在空中左右移動來對準菇傘。'],
    start(g){
      const k=ActionKit.build(g,{theme:'#347d66',controls:[
        control('left','◀ Left','◀ 向左',['ArrowLeft','KeyA']),
        control('jump','↑ Jump','↑ 跳躍',['Space','ArrowUp','KeyW']),
        control('right','Right ▶','向右 ▶',['ArrowRight','KeyD'])
      ]});
      const c=k.ctx, floor=274,cap=178,bases=[105,300,495];
      let x=300,y=floor,vy=0,pad=-1,grounded=true,labels=k.options(3),rise=0,launchPad=-1,age=0;
      const px=i=>bases[i]+Math.sin(age*.8+i*1.7)*11;
      function mushroom(i,dy){
        const cx=px(i),top=cap+dy;
        c.fillStyle='#deb78a';c.fillRect(cx-9,top+4,18,37);
        poly(c,[[cx-15,top+39],[cx+14,top+39],[cx+9,top+47],[cx-8,top+47]],'#a36b54');
        oval(c,cx,top+4,48,9,'#b66956');
        c.fillStyle=['#ee9271','#e9b859','#d991ae'][i];c.beginPath();c.moveTo(cx-48,top+2);c.bezierCurveTo(cx-35,top-45,cx+29,top-43,cx+48,top+2);c.closePath();c.fill();
        oval(c,cx-25,top-9,5,3,'#fff1c4');oval(c,cx+29,top-8,4,3,'#fff1c4');
        wordmark(c,labels[i],cx,top-15,26,'#342b36');
      }
      function paint(t){
        sky(c,'#a5dccc','#f4efd1');
        for(let i=0;i<6;i++){
          const bx=(i*113+44)%600,by=44+((i*37+k.index()*9)%100);
          oval(c,bx,by,32,8,'#f5f4dd');oval(c,bx-5,by-5,16,11,'#f5f4dd');
        }
        for(let i=0;i<9;i++){
          const cx=i*81-20,cy=158+Math.sin(i*3.6)*19;
          c.fillStyle='#8cbab0';c.fillRect(cx-3,cy,6,132);poly(c,[[cx-31,cy+35],[cx,cy-27],[cx+31,cy+35]],'#92c2ad');
        }
        const shift=rise?94*(1-rise/.4):0;
        poly(c,[[0,277+shift],[80,269+shift],[144,273+shift],[240,271+shift],[350,273+shift],[469,269+shift],[600,275+shift],[600,340+shift],[0,340+shift]],'#438164');
        for(let i=0;i<20;i++)oval(c,i*34-9,276+shift,24,7,'#59946a');
        for(let i=0;i<10;i++){const lx=(i*73)%600;line(c,lx,294+shift,lx+15,307+shift,'#39715e',3);}
        for(let i=0;i<3;i++)mushroom(i,shift);
        // Boots meet the cap at the collision line, so a child can judge the landing.
        const py=y+shift,bob=grounded?Math.sin(t*4)*1.4:0;
        c.save();c.translate(x,py+bob);
        oval(c,0,-12,12,13,'#587f63');oval(c,0,-27,13,11,'#cc8d62');
        poly(c,[[-11,-31],[-15,-45],[-4,-35]],'#b77b58');poly(c,[[3,-35],[14,-44],[11,-30]],'#bc805a');
        oval(c,2,-24,8,4,'#f7d2a0');oval(c,-4,-29,1.4,2,'#352e31');oval(c,6,-29,1.4,2,'#352e31');
        poly(c,[[-11,-18],[-21,-16],[-17,-11],[-9,-13]],'#e8ab53');
        oval(c,-7,-2,6,3,'#614d45');oval(c,7,-2,6,3,'#614d45');c.restore();
      }
      g.frame((dt,t)=>{
        if(!g.alive()||k.done())return;dt=Math.min(.045,dt);age+=dt;
        if(rise>0){
          rise=Math.max(0,rise-dt);
          if(!rise){y=floor;pad=-1;launchPad=-1;grounded=true;labels=k.options(3);}
          paint(t);return;
        }
        const direction=Number(k.held('right'))-Number(k.held('left'));
        x=limit(x+direction*310*dt,16,584);
        if(grounded&&pad>=0&&Math.abs(x-px(pad))>48){grounded=false;vy=2;}
        if(k.take('jump')&&grounded){vy=-355;grounded=false;launchPad=pad;pad=-1;}
        if(!grounded){
          const old=y;vy+=440*dt;y+=vy*dt;
          if(vy>0&&old<=cap+.001&&y>=cap){
            const i=bases.findIndex((_,n)=>Math.abs(x-px(n))<=45);
            if(i>=0){
              y=cap;vy=0;grounded=true;pad=i;
              if(i!==launchPad||labels[i]===k.next()){
                const correct=k.hit(labels[i]);
                if(correct&&!k.done())rise=.4;
              }
            }
          }
          if(y>=floor){y=floor;vy=0;grounded=true;pad=-1;launchPad=-1;}
        }
        paint(t);
      });
      paint(0);
    }
  });
})();
(() => {
'use strict';
  const limit = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  const pi = Math.PI;
  function rect(c,x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function ball(c,x,y,rx,ry,color,angle=0) {c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*pi);c.fillStyle=color;c.fill();}
  function line(c,xy,color,width=2) {c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke();}
  function poly(c,xy,color) {c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=color;c.fill();}
  function sky(c,top,bottom) {const grad=c.createLinearGradient(0,0,0,340);grad.addColorStop(0,top);grad.addColorStop(1,bottom);rect(c,0,0,600,340,grad);}
  function letter(c,text,x,y,size,color) {c.save();c.font='900 '+size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);c.restore();}
  function control(id,label,keys) {return {id,label,keys};}
  const sideControls=()=>[control('left',['◀ Left','◀ 向左'],['ArrowLeft','KeyA']),control('right',['Right ▶','向右 ▶'],['ArrowRight','KeyD'])];
  function dragTo(g,k,onPoint,onEnd) {
    let id=null;
    g.on(k.canvas,'pointerdown',e=>{if(id!==null||e.button!==0)return;id=e.pointerId;e.preventDefault();k.canvas.focus({preventScroll:true});try{k.canvas.setPointerCapture(id);}catch{}onPoint(k.point(e),true);});
    g.on(k.canvas,'pointermove',e=>{if(e.pointerId===id)onPoint(k.point(e),false);});
    const release=e=>{if(e.pointerId===id){id=null;onEnd?.();}};
    g.on(k.canvas,'pointerup',release);g.on(k.canvas,'pointercancel',release);g.on(k.canvas,'lostpointercapture',release);k.canvas.style.touchAction='none';
  }
  Arcade.add({
    id:'action-fishing',title:['Lantern Lake','燈影湖釣字'],area:'action',icon:'🎣',
    help:['Steer the boat above the next letter fish. Cast once, then reel it back after it bites.','把船移到下一個字母魚的上方，按一下拋鉤，魚咬鉤後再按一下收線。'],
    start(g) {
      const k=ActionKit.build(g,{theme:'#187b81',controls:[...sideControls(),control('cast',['Cast / reel','拋鉤／收線'],['Space','Enter'])]});
      const c=k.ctx,motion=['#ffc96d','#91e2c6','#ffb1a3'];
      let boat=285,aim=null,hookX=boat,hookY=82,mode='ready',caught=null,clock=0,flash=0,wave=0;
      let fish=[];
      function stock() {
        fish=k.options(3).map((ch,i)=>({ch,y:144+68*i,x:0,phase:(i*2.25+wave*.43),speed:.35+i*.046}));
      }
      stock();
      dragTo(g,k,p=>{aim=p.x;});
      function paintFish(f,t,attached=false) {
        const x=attached?hookX:f.x,y=attached?hookY+12:f.y+Math.sin(t*2+f.phase)*3;
        const dir=attached?1:(Math.cos(t*f.speed+f.phase)>0?1:-1);
        const i=fish.indexOf(f), col=motion[i];c.save();c.translate(x,y);c.scale(dir,1);
        poly(c,[-22,-1,-42,-16,-40,12],col);poly(c,[-7,-12,0,-24,9,-13],col);
        ball(c,0,0,30,18,col);ball(c,12,-2,13,13,col);ball(c,20,-5,2.6,2.6,'#17394b');
        line(c,[13,5,18,6,21,4],'#17394b',1.5);c.restore();
        letter(c,f.ch,x-dir*5,y+1,26,'#17394b');
      }
      function draw(t) {
        sky(c,'#ffe3a5','#f1bba4');
        ball(c,492,36,23,23,'#fff3c5');poly(c,[0,69,0,54,49,44,81,49,135,31,212,63,270,48,333,64,409,39,461,55,523,46,600,58,600,79],'#9cb8ab');
        poly(c,[0,79,0,65,78,60,121,68,191,57,253,72,339,57,404,70,463,56,534,67,600,57,600,83],'#648d89');
        const gd=c.createLinearGradient(0,68,0,340);gd.addColorStop(0,'#51bdb2');gd.addColorStop(.4,'#297e91');gd.addColorStop(1,'#174661');rect(c,0,72,600,268,gd);
        for(let j=0;j<5;j++)poly(c,[75+j*142,73,94+j*142,73,28+j*142,286,-17+j*142,292],'#c3eed211');
        for(let i=0;i<22;i++){const x=(i*83+t*4)%626-10,y=75+(i*19)%61;line(c,[x,y,x+9,y-1,x+15,y],'#d3f4d862',1.3);}
        for(let i=0;i<12;i++){const x=(i*113)%600,y=319-(i*21+t*14)%192;c.strokeStyle='#bdf4e44a';c.lineWidth=1.5;c.beginPath();c.arc(x,y,2+i%3,0,2*pi);c.stroke();}
        poly(c,[0,327,83,317,161,331,219,322,294,334,391,319,498,327,600,314,600,340,0,340],'#235d65');
        for(let i=0;i<24;i++){const x=(i*71)%600;let y=324+i%6;line(c,[x,y,x+Math.sin(i+t)*3,y-10-i%14,x+Math.sin(i+t)*5,y-22-i%21],i%2?'#3e8d79':'#2a756f',3);}
        if(mode!=='ready'){
          line(c,[boat+15,60,hookX,hookY],caught?'#ffefd1':'#e5f2df',1.8);
          c.beginPath();c.moveTo(hookX,hookY-4);c.lineTo(hookX,hookY+1);c.quadraticCurveTo(hookX,hookY+12,hookX-7,hookY+6);c.strokeStyle='#e5f2df';c.lineWidth=2.4;c.stroke();
        }
        fish.forEach(f=>{if(f!==caught)paintFish(f,t);});if(caught)paintFish(caught,t,true);
        const bob=Math.sin(t*2.8)*1.3;c.save();c.translate(boat,68+bob);
        ball(c,0,10,35,4,'#225d6f75');poly(c,[-37,-4,35,-4,24,10,-21,10],'#984f45');
        line(c,[-37,-4,35,-4],'#f9d19b',4);ball(c,-6,-9,9,11,'#46757d');
        ball(c,-6,-22,8,8,'#c17d55');ball(c,-10,-29,3,3,'#c17d55');ball(c,-1,-28,3,3,'#c17d55');ball(c,-2,-20,4,3,'#ffe1ac');
        line(c,[-3,-11,6,-15,15,-9],'#e7b57c',3);line(c,[5,-14,15,-9],'#573e39',2);c.restore();
        if(flash>0){c.globalAlpha=flash;ball(c,boat,43,9*(1-flash)+3,9*(1-flash)+3,'#fff3c4');c.globalAlpha=1;}
      }
      g.frame((delta)=>{
        if(k.done())return;const dt=Math.min(delta,.06);clock+=dt;
        const dx=Number(k.held('right'))-Number(k.held('left'));
        if(dx){aim=null;boat+=dx*225*dt;}else if(aim!==null){boat+=limit(aim-boat,-260*dt,260*dt);}
        boat=limit(boat,34,566);flash=Math.max(0,flash-dt*2.3);
        fish.forEach(f=>{f.x=300+218*Math.sin(clock*f.speed+f.phase);});
        if(k.take('cast')){
          if(mode==='ready'){mode='down';hookX=boat+15;hookY=81;}
          else if(mode==='down'||mode==='bite')mode='up';
        }
        if(mode==='down'){
          hookY+=151*dt;
          caught=fish.find(f=>Math.abs(f.x-hookX)<28&&Math.abs(f.y-hookY)<14)||null;
          if(caught){mode='bite';k.status(caught.ch+' on the hook! Reel it in.',caught.ch+' 咬鉤了，按收線！');}
          else if(hookY>=310){mode='up';}
        }else if(mode==='up'){
          hookY-=201*dt;hookX+=(boat+15-hookX)*Math.min(1,dt*3);
          if(hookY<=79){mode='ready';if(caught){const ch=caught.ch;caught=null;flash=1;const ok=k.hit(ch);if(ok){wave++;if(!k.done())stock();}else k.status('Release that fish. Look for '+k.next()+'.','把牠放回水裡，再找 '+k.next()+'。');}}
        }
        if(!k.done())draw(clock);
      });draw(0);
    }
  });

})();