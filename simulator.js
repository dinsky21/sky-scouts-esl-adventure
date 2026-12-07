(() => {
  'use strict';
  const pair=(en,zh)=>Guide.html(en,zh);
  const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
  function letterRow(letters,index,seed){
    if(index>=letters.length)return null;
    const correct=letters[index], pool=correct==='L'?['M','R']:[...new Set([letters[index+1],letters[index-1],...'RSTMNACEIOPLUDFBGHKQVWXYZJ'])].filter(c=>c&&c!==correct).slice(0,2);
    const choices=pool.slice();choices.splice((seed+index+Math.floor(index/3))%3,0,correct);
    return choices.map((letter,i)=>({letter,x:(i-1)*4.8,y:[1.7,-.9,.3][(index+i)%3],z:32+index*38}));
  }
  function scenery(canvas, obstacles, runway, finish){
    const T=window.THREE;
    let renderer;
    try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});}catch{return null;}
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,240);
    scene.background=new T.Color(0xa8dce8);scene.fog=new T.FogExp2(0xc4e4e3,.012);
    scene.add(new T.HemisphereLight(0xfff5df,0x90b9bc,2));
    const sun=new T.DirectionalLight(0xffe4b3,2.1);sun.position.set(-25,38,18);scene.add(sun);
    const materials=new Map();
    function mesh(geometry,color,x,y,z,parent=scene){
      if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true,roughness:.85}));
      const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);parent.add(m);return m;
    }
    function box(w,h,d,c,x,y,z,parent){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent);}
    function peak(x,z,r,h,parent=scene){
      const mound=mesh(new T.ConeGeometry(r,h,7),0x497868,x,-4+h/2,z,parent);
      mesh(new T.ConeGeometry(r*.3,h*.3,7),0xe0e5ce,x,-4+h*.85+.03,z,parent).rotation.y=mound.rotation.y;
    }
    box(700,.1,finish+320,0x4cb3bc,0,-4.2,-finish/2);
    for(let i=0;i<(finish+90)/8;i++){
      const side=i%2?1:-1,z=20-i*8;
      peak(side*(24+7*Math.sin(i*4)),z,8+i%6,8+(i*7)%12);
      box(1.8,.03,.17,0x9ed6cc,Math.sin(i*7)*15,-4.12,z);
      if(i%3===0){const tree=ScoutModels.tree();tree.position.set(side*18,-3,z);tree.scale.setScalar(1.7);scene.add(tree);}
    }
    const strip=box(5,.15,17,0x43535a,runway,-3.5,-finish-5);
    box(10,.65,25,0x96ae72,runway,-3.93,strip.position.z);
    for(let i=0;i<8;i++){box(.22,.04,.95,0xfff2c2,runway,-3.4,-finish+2-i*2);for(const s of [-1,1])box(.18,.25,.18,0xffcf58,runway+s*2.55,-3.33,-finish+2-i*2);}
    const actors=obstacles.map(o=>{
      const group=new T.Group();scene.add(group);
      if(o.type==='peak')peak(0,0,4.5,9,group);
      if(o.type==='birds')for(let i=0;i<3;i++){const b=ScoutModels.bird();b.rotation.y=Math.PI;b.position.set((i-1)*1.05,0,-Math.abs(i-1)*.8);group.add(b);}
      if(o.type==='balloon'){const bulb=mesh(new T.SphereGeometry(1.65,12,10),0xdf7147,0,1,0,group);bulb.scale.y=1.16;box(.72,.62,.72,0x81563a,0,-1.42,0,group);for(const s of [-1,1])box(.06,.7,.06,0x5d5446,s*.3,-.92,0,group);}
      return group;
    });
    const craft=ScoutModels.plane();scene.add(craft);craft.rotation.order='YXZ';craft.rotation.y=Math.PI/2;
    const stamps=new Map(),tokens=new T.Group();scene.add(tokens);
    function glyph(letter){
      if(stamps.has(letter))return stamps.get(letter);
      const c=document.createElement('canvas');c.width=c.height=128;const p=c.getContext('2d');
      p.fillStyle='#ffe191';p.beginPath();p.arc(64,64,59,0,Math.PI*2);p.fill();p.lineWidth=6;p.strokeStyle='#804a1c';p.stroke();
      p.font='bold 84px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle='#223749';p.fillText(letter,64,68);
      const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
      const m=new T.SpriteMaterial({map:texture,transparent:true});stamps.set(letter,m);return m;
    }
    let shown;
    let w=0,h=0;
    return {draw(x,z,bank,time,y,pitch,row){
      if(canvas.clientWidth!==w||canvas.clientHeight!==h){w=canvas.clientWidth;h=canvas.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}
      const descent=limit((z-finish+16)/16,0,1);
      craft.position.set(x,y*(1-descent)-descent*2.9,-z);craft.rotation.z=pitch*.2;craft.rotation.x=bank*.34;craft.userData.propeller.rotation.x=time*28;
      camera.position.set(x*.78,3.3+y*.67-descent*2,-z+7.2);camera.lookAt(x*.86,.4+y*.75-descent*2,-z-7);
      obstacles.forEach((o,i)=>{const a=actors[i];a.position.set(o.worldX,0,-o.z);if(o.type==='birds')a.children.forEach((b,j)=>{b.position.y=.18*Math.sin(time*6+j);b.rotation.z=.12*Math.sin(time*5+j);});});
      if(row!==shown){shown=row;tokens.clear();for(const g of row||[]){const sprite=new T.Sprite(glyph(g.letter));sprite.position.set(g.x,g.y,-g.z);sprite.scale.setScalar(2.9);tokens.add(sprite);}}
      renderer.render(scene,camera);
    },dispose(){scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.scoutShared)o.geometry.dispose();});stamps.forEach(m=>{m.map.dispose();m.dispose();});materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();}};
  }
  function flatView(canvas,obs,runway,finish){
    const c=canvas.getContext('2d');canvas.width=800;canvas.height=440;
    return {draw(x,z,bank,time,y,pitch,row){
      const sky=c.createLinearGradient(0,0,0,440);sky.addColorStop(0,'#73c0df');sky.addColorStop(.46,'#d1ebe4');sky.addColorStop(.47,'#71bfbe');sky.addColorStop(1,'#267789');c.fillStyle=sky;c.fillRect(0,0,800,440);
      function at(px,pz){const s=200/(pz-z+8);return [400+(px-x*.8)*s,205+4.2*s,s];}
      const [rx,ry,rs]=at(runway,finish);if(finish-z<95){c.fillStyle='#41595c';c.fillRect(rx-rs*2,ry,rs*4,rs*1.2);c.fillStyle='white';c.fillRect(rx,ry,rs*.15,rs);}
      [...obs].reverse().filter(o=>o.z>=z-2&&o.z-z<120).forEach(o=>{const [a,b,s]=at(o.worldX,o.z);c.textAlign='center';c.font=(s*(o.type==='peak'?8:4))+'px sans-serif';c.fillText({peak:'⛰️',birds:'🕊️',balloon:'🎈'}[o.type],a,b);});
      for(const g of row||[]){const [px,py,scale]=at(g.x,g.z);const gy=py-g.y*scale;c.fillStyle='#ffe191';c.beginPath();c.arc(px,gy,Math.max(9,scale*1.5),0,7);c.fill();c.fillStyle='#243747';c.textAlign='center';c.font='bold '+Math.max(15,scale*2)+'px sans-serif';c.fillText(g.letter,px,gy+scale*.7);}
      c.save();c.translate(400+x*5,310-y*25);c.rotate(bank*.22);c.font='58px sans-serif';c.textAlign='center';c.fillText('✈',0,0);c.restore();
    },dispose(){}};
  }
  function open(destination,seed,onLand,onExit,word='decide',onTouchdown){
    const letters=word.toUpperCase().replace(/[^A-Z]/g,'');
    const finish=32+(letters.length-1)*38+38;
    let index=0,row=letterRow(letters,index,seed),y=0,climb=0;
    const d=document.createElement('dialog');d.className='sky-run sky-sim';d.setAttribute('aria-label','Flight simulator / 飛行模擬器');
    d.innerHTML='<header><strong>'+pair('Fly to','飛往')+' '+pair(...destination)+'</strong>'+Guide.controls()+'<button data-exit>'+pair('Exit','離開')+'</button></header><canvas></canvas><progress max="'+finish+'" value="0" aria-label="Flight distance"></progress><div class="spell-flight-hud"><button data-hear>🔊 '+pair('Hear word','聽單字')+'</button><strong data-spelled></strong></div><p role="status"></p><div class="sky-controls"><div class="flight-stick" role="group" aria-label="Flight joystick / 飛行搖桿"><span></span></div><button data-start></button></div>';
    document.body.append(d);d.showModal();
    const obstacles=Array.from({length:Math.ceil(letters.length/2)},(_,i)=>({type:['peak','birds','balloon'][(i+seed)%3],x:i===0?0:((seed+i*7)%3-1)*4,z:51+i*76,worldX:0}));
    const runway=(seed%3-1)*3.5,status=d.querySelector('p'),meter=d.querySelector('progress'),button=d.querySelector('[data-start]');
    let canvas=d.querySelector('canvas'),view=scenery(canvas,obstacles,runway,finish);
    if(!view){const fresh=document.createElement('canvas');canvas.replaceWith(fresh);view=flatView(fresh,obstacles,runway,finish);}
    let x=0,z=0,speed=0,t=0,next=0,checkpoint=0,mode='ready',raf=0,last=0,closed=false;
    const held=new Map(),slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stick=FlightStick.attach(d.querySelector('.flight-stick'));
    const spelled=d.querySelector('[data-spelled]');
    function updateWord(){let n=0;spelled.textContent=word.toUpperCase().replace(/[A-Z]/g,c=>n++<index?c:'＿');}
    updateWord();d.querySelector('[data-hear]').onclick=()=>Radio.speak(word);
    const words={peak:['Mountain ahead','前方有山峰'],birds:['Birds crossing','鳥群正在橫越'],balloon:['Hot-air balloon ahead','前方有熱氣球']};
    function message(a,b){status.innerHTML=pair(a,b);}
    function setMode(m){mode=m;button.innerHTML=pair(...({ready:['Take off','起飛'],flying:['Pause','暫停'],paused:['Resume','繼續'],retry:['Retry approach','重試這一段'],landed:['Finish','完成']}[m]));}
    function hint(){const o=obstacles[next];if(row&&(!o||row[0].z<o.z))message('Fly through the next letter.','飛進下一個正確字母。');else if(o)message(...words[o.type]);else message('Line up with the runway','對準前方跑道');}
    function draw(){for(const o of obstacles)o.worldX=o.x+(o.type==='birds'?2.4*Math.sin(t*.84+o.z):0);view.draw(x,z,speed/9,t,y,climb/5,row);meter.value=z;}
    function frame(now){
      if(mode!=='flying'||closed)return;
      const dt=last?Math.min((now-last)/1000,.08):0;last=now;t+=dt;
      const steer=limit(stick.axes.x+Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')),-1,1);
      const lift=limit(stick.axes.y+Number(held.has('ArrowUp'))-Number(held.has('ArrowDown')),-1,1);
      climb+=(lift*5-climb)*(1-Math.exp(-dt*9));y=limit(y+climb*dt,-2.4,4.5);speed+=(steer*9-speed)*(1-Math.exp(-dt*9));x=limit(x+speed*dt,-9,9);
      z=Math.min(finish,z+dt*(slow?6:9));draw();
      if(row&&z>=row[0].z){
        const hit=row.find(g=>Math.hypot(x-g.x,y-g.y)<=1.8);
        if(hit?.letter!==letters[index]){held.clear();stick.reset();setMode('retry');Radio.effect('wrong');
          message((hit?'You flew into '+hit.letter+'. ':'')+'Look for '+letters[index]+'.',(hit?'你碰到了 '+hit.letter+'。':'')+'再試一次，找 '+letters[index]+'。');return;}
        checkpoint=row[0].z+1;index++;row=letterRow(letters,index,seed);updateWord();Radio.effect('correct');if(!row)Radio.speak(word);hint();
      }
      const o=obstacles[next];
      if(o&&(o.type==='peak'||Math.abs(y)<(o.type==='birds'?1.3:2.4))&&Math.abs(z-o.z)<1.25&&Math.abs(x-o.worldX)<(o.type==='peak'?3.3:2.4)){held.clear();setMode('retry');Radio.effect('wrong');message('Too close! Try this stretch again.','太靠近了！從這一段再飛一次。');return;}
      if(o&&z>o.z+1.3){checkpoint=o.z+3;next++;hint();}
      if(z>=finish){held.clear();if(Math.abs(x-runway)>2){setMode('retry');message('Missed the runway. Go around!','偏離跑道，再進場一次！');}else{setMode('landed');onTouchdown?.();Radio.effect('finish');message('Touchdown!','順利降落！');}return;}
      raf=requestAnimationFrame(frame);
    }
    function stop(){if(closed)return;closed=true;cancelAnimationFrame(raf);window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);view.dispose();d.close();d.remove();}
    function pause(){stick.reset();held.clear();if(mode==='flying'){cancelAnimationFrame(raf);setMode('paused');}}
    function visibility(){if(document.hidden)pause();}
    function exit(){stop();onExit?.();}
    button.onclick=()=>{if(mode==='landed'){stop();onLand();return;}if(mode==='flying'){pause();return;}if(mode==='ready')Radio.speak(word);if(mode==='retry'){z=checkpoint;x=0;y=0;speed=0;climb=0;stick.reset();}last=0;setMode('flying');hint();raf=requestAnimationFrame(frame);};
    d.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(mode==='flying')held.set(e.key,true);}};
    d.onkeyup=e=>held.delete(e.key);d.oncancel=e=>{e.preventDefault();exit();};d.querySelector('[data-exit]').onclick=exit;
    window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility);
    message('Spell '+word.toUpperCase()+'. Use the stick to fly into each letter in order.','用搖桿上下左右飛，依序收集 '+word.toUpperCase()+' 的字母。');setMode('ready');draw();button.focus();return stop;
  }
  window.SkySimulator={open};
})();
