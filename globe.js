(() => {
  'use strict';

  // A half-degree land mask from Natural Earth, 1:110m (public domain).
  // https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/
  const maskImage = 'data:image/png;base64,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';
  const names = [
    ['Ocean','海洋'], ['North America','北美洲'], ['South America','南美洲'], ['Europe','歐洲'],
    ['Africa','非洲'], ['Asia','亞洲'], ['Oceania','大洋洲'], ['Antarctica','南極洲']
  ];
  const labels = [[-106,45,1],[-60,-14,2],[15,54,3],[21,8,4],[100,45,5],[135,-25,6],[0,-81,7]];
  const configs = {
    equator: {
      title:['Equator landing','赤道降落'], instruction:'Land on the equator.',
      goal:['Aim at the gold line around Earth. Press Land when you reach the equator.','找出環繞地球的金色虛線，將準星對準赤道，再按降落。']
    },
    continent: {
      title:['Continent flight','大洲導航'], instruction:'Find North America.',
      goal:['Turn the globe to find North America. Tap its land, then press Land.','轉動地球儀找到北美洲，點選洲內的陸地，再按降落。']
    },
    globe: {
      title:['Beacon hunt','環球尋標'], instruction:'Find the beacon on the globe.',
      goal:['Turn the globe to find the gold star in the Pacific Ocean. Aim at the star and press Land.','轉動地球儀，在太平洋找出金色星芒，將準星對準它再降落。']
    }
  };
  const rad = Math.PI / 180;
  const wrap = angle => ((angle + 180) % 360 + 360) % 360 - 180;
  const clip = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const center = { x:150, y:133 }, radius = 117;
  const tilt = 10 * rad, st = Math.sin(tilt), ct = Math.cos(tilt);
  const beacon = { lon:-155, lat:15 };
  let maskPromise;
  function mask() {
    if (!maskPromise) {
      maskPromise = new Promise((resolve,reject) => {
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = image.width;canvas.height = image.height;
          const ctx = canvas.getContext('2d', {willReadFrequently:true});
          ctx.drawImage(image,0,0);
          const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
          const regions = new Uint8Array(canvas.width * canvas.height);
          for (let i = 0; i < regions.length; i++) regions[i] = pixels[i*4];
          resolve(regions);
        };
        image.onerror = reject;
        image.src = maskImage;
      });
    }
    return maskPromise;
  }
  const cell = (lon,lat) => ((Math.floor((wrap(lon)+180)*2)) % 720) + 720*clip(Math.floor((90-lat)*2),0,359);
  function project(lon,lat,view) {
    const d = wrap(lon-view)*rad, phi = lat*rad, s = Math.sin(phi), c = Math.cos(phi), dx = c*Math.sin(d);
    const dy = ct*s-st*c*Math.cos(d);
    return { x:center.x+radius*dx, y:center.y-radius*dy, z:st*s+ct*c*Math.cos(d) };
  }
  function inverse(x,y,view) {
    const a=(x-center.x)/radius,b=(center.y-y)/radius,k=1-a*a-b*b;
    if (k<0) return null;
    const front=Math.sqrt(k);
    return {lon:wrap(view+Math.atan2(a,ct*front-st*b)/rad),lat:Math.asin(clip(ct*b+st*front,-1,1))/rad};
  }
  // The view angle changes only longitude. Reuse the projection and lighting on every rotation.
  let sphere;
  function geometry() {
    if (sphere) return sphere;
    sphere=[];
    for (let y = 15; y <= center.y+radius; y++) {
      for (let x = center.x-radius; x <= center.x+radius; x++) {
        const point = inverse(x,y,0); if (!point) continue;
        const dx=(x-center.x)/radius,dy=(center.y-y)/radius,z=Math.sqrt(Math.max(0,1-dx*dx-dy*dy));
        sphere.push([4*(y*300+x),point.lon,point.lat,0.77+0.24*z-0.11*dx+0.10*dy]);
      }
    }
    return sphere;
  }
  function coordinate(lat,lon) {
    const n=Math.round(lat),e=Math.round(wrap(lon));
    const latitude=n === 0 ? '緯度 0°' : (n>0?'北緯 ':'南緯 ')+Math.abs(n)+'°';
    const longitude=e===0 ? '經度 0°' : (e>0?'東經 ':'西經 ')+Math.abs(e)+'°';
    const latText=n===0?'0° latitude':Math.abs(n)+'° '+(n>0?'N':'S');
    const lonText=e===0?'0° longitude':Math.abs(e)+'° '+(e>0?'E':'W');
    return [latText+' · '+lonText,latitude+' · '+longitude];
  }
  function drawWorld(ctx,mask,view,word) {
    const img=ctx.createImageData(300,266), raw=img.data;
    for (const [offset,relative,lat,light] of geometry()) {
      const lon=wrap(view+relative), region=mask[cell(lon,lat)];
      const polar=Math.abs(lat)>68;
      const terrain = .5+.5*Math.sin((lat*3+lon)*rad)*Math.cos((lon*2-lat)*rad);
      let color;
      if (!region) color=[36+terrain*15,127+terrain*20,170+terrain*18];
      else if (region===7||polar) color=[201,223,208];
      else if ((lon>-18&&lon<60&&lat>15&&lat<34)||(lon>113&&lon<150&&lat<-20&&lat>-32)) color=[215,187+terrain*10,117];
      else color=[122+terrain*34,177+terrain*17,111+terrain*7];
      if (region && (!mask[cell(lon-0.7,lat)] || !mask[cell(lon,lat+0.65)])) color=[191,215,150];
      const latGrid=Math.abs(lat-30*Math.round(lat/30))<.35;
      const lonGrid=Math.abs(lon-30*Math.round(lon/30))*Math.max(.12,Math.cos(lat*rad))<.35;
      if (latGrid||lonGrid) color=color.map(v=>v*.72+255*.28);
      if (word==='equator' && Math.abs(lat)<.8 && Math.floor((lon+180)/6)%2===0) color=[255,218,112];
      raw[offset]=color[0]*light;raw[offset+1]=color[1]*light;raw[offset+2]=color[2]*light;raw[offset+3]=255;
    }
    const off=document.createElement('canvas');off.width=300;off.height=266;
    off.getContext('2d').putImageData(img,0,0);
    ctx.strokeStyle='#174351';ctx.lineWidth=3;ctx.beginPath();ctx.arc(center.x,center.y,radius+1,0,2*Math.PI);ctx.stroke();
    ctx.drawImage(off,0,0);
    ctx.lineWidth=1;ctx.strokeStyle='#d8f1cb';ctx.beginPath();ctx.arc(center.x,center.y,radius-1,Math.PI,Math.PI*1.52);ctx.stroke();
  }
  function drawMarkers(ctx,view,word,mode,drawBeacon) {
    if(word==='continent') {
      ctx.font='bold 13px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineJoin='round';ctx.strokeStyle='#245047';ctx.lineWidth=3;ctx.fillStyle='#fff6cc';
      const occupied=[];
      for(const [lon,lat,i] of labels) {
        const p=project(lon,lat,view);if(p.z<.42) continue;
        // Two short lines keep both American continent names legible at the globe's edges.
        const lines=mode==='zh'?[names[i][1]]:names[i][0].split(' ');
        const x=p.x, y=p.y-7;
        const halfW=Math.max(...lines.map(line=>ctx.measureText(line).width))/2+2;
        const halfH=lines.length*7+1;
        const crowded=occupied.some(box=>Math.abs(box.x-x)<halfW+box.halfW && Math.abs(box.y-y)<halfH+box.halfH);
        if(crowded)continue;
        occupied.push({x,y,halfW,halfH});
        lines.forEach((line,n)=>{
          const top=y+(n-(lines.length-1)/2)*14;
          ctx.strokeText(line,x,top);ctx.fillText(line,x,top);
        });
      }
    }
    if(drawBeacon && word==='globe') {
      const p=project(beacon.lon,beacon.lat,view);
      if(p.z>.01) {
        ctx.fillStyle='#ffe898';ctx.strokeStyle='#66441b';ctx.lineWidth=2;
        ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4, r=i%2?3.5:9; const x=p.x+r*Math.sin(a),y=p.y-r*Math.cos(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();
      }
    }
  }
  function crosshair(ctx,p) {
    if (p.z<0) return;
    for(const [width,color] of [[4,'#173950'],[2,'#fff7e0']]) {
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,7,0,2*Math.PI);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(p.x+6*dx,p.y+6*dy);ctx.lineTo(p.x+12*dx,p.y+12*dy);}
      ctx.stroke();
    }
    ctx.fillStyle='#642f21';ctx.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,3,3);
  }
  function mount(host,entry,finish,missed,progress) {
    const word=typeof entry==='string'?entry:entry.word;
    const config=configs[word];
    if(!config) throw Error('Unsupported globe mission '+word);
    const previous=progress?.value;
    const valid=previous?.word===word && [previous.view,previous.lon,previous.lat].every(Number.isFinite);
    const state=valid?{word,view:wrap(previous.view),lon:wrap(previous.lon),lat:clip(previous.lat,-90,90)}:{word,view:25,lon:25,lat:30};
    if(project(state.lon,state.lat,state.view).z<.15) state.view=state.lon;
    const root=document.createElement('section');root.className='gf-root';root.dataset.word=word;
    const guide=window.Guide;
    const button=(act,en,zh,cls='')=>'<button type="button" data-gf="'+act+'" class="'+cls+'">'+guide.html(en,zh)+'</button>';
    root.innerHTML='<header class="gf-title"><h3>'+guide.html(...config.title)+'</h3>'+button('sound','Hear the mission','聽英文指令')+'</header><p class="gf-goal">'+guide.html(...config.goal)+'</p>'+
      '<div class="gf-board"><div class="gf-window"><div class="gf-stage"><div class="gf-gpu" aria-hidden="true"></div><canvas data-gf="orb" width="600" height="532" tabindex="0" role="img"></canvas></div></div>'+
      '<div class="gf-panel"><div class="gf-readout" aria-live="polite"></div><div class="gf-keys">'+button('west','↶ Turn west','↶ 向西轉')+button('east','Turn east ↷','向東轉 ↷')+button('north','↑ Move north','↑ 向北移')+button('south','↓ Move south','↓ 向南移')+'</div>'+button('land','Land','降落','gf-land')+'</div></div>'+
      '<p class="gf-legend"></p><p class="gf-hint"></p><p class="gf-feedback" role="status"></p>';
    host.replaceChildren(root);
    const orb=root.querySelector('[data-gf=orb]'),ctx=orb.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);
    const feedback=root.querySelector('.gf-feedback'),readout=root.querySelector('.gf-readout'),hint=root.querySelector('.gf-hint');
    const legend=root.querySelector('.gf-legend');
    let regions=null,done=false,disposed=false,cached=null,cachedView=null,cachedMode=null;
    let globe3d=null,busy=false,frame=0,flightPhase=null,pendingLanding=null,drag=null,ignoreClickUntil=0;
    const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paintOrb(view) {
      if(disposed||!regions)return;
      ctx.clearRect(0,0,300,266);
      if(!globe3d && cached)ctx.drawImage(cached,0,0);
      drawMarkers(ctx,view,word,guide.mode(),!globe3d);
      const aim=project(state.lon,state.lat,view);
      crosshair(ctx,aim);
      if(!globe3d) {
        const stage=flightPhase??0,travel=stage*stage*(3-2*stage);
        const depart=project(state.lon-25,clip(state.lat+15,-74,74),view);
        const x=depart.x+(aim.x-depart.x)*travel, y=depart.y+(aim.y-depart.y)*travel-7*(1-travel)-14*Math.sin(Math.PI*travel);
        const heading=Math.atan2(aim.y-depart.y,aim.x-depart.x);
        ctx.save();ctx.translate(x,y);ctx.rotate(heading);ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.strokeStyle='#523a38';
        ctx.fillStyle='#c54d3c';ctx.beginPath();
        [[14,0],[3,3],[-2,13],[-6,13],[-5,3],[-11,3],[-13,6],[-15,6],[-14,0],[-15,-6],[-13,-6],[-11,-3],[-5,-3],[-6,-13],[-2,-13],[3,-3]].forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
        ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#a9e4eb';ctx.fillRect(2,-2,5,4);ctx.fillStyle='#ffe49c';ctx.fillRect(11,-1.5,3,3);ctx.restore();
      }
    }
    function repaint() {
      if(disposed||!regions) return;
      const mode=guide.mode();
      if(cachedView!==state.view||cachedMode!==mode) {
        if(!globe3d){
          cached=document.createElement('canvas');cached.width=300;cached.height=266;
          drawWorld(cached.getContext('2d'),regions,state.view,word);
        }
        cachedView=state.view;cachedMode=mode;
        legend.replaceChildren();
        if(word==='continent' && mode==='both') {
          for(const [lon,lat,i] of labels) {
            if(project(lon,lat,state.view).z<.42)continue;
            const item=document.createElement('span');item.innerHTML=guide.html(...names[i]);legend.append(item);
          }
        }
      }
      globe3d?.update(state,Boolean(drag));
      paintOrb(globe3d?.view()??state.view);
      const place=names[regions[cell(state.lon,state.lat)]];
      const pos=coordinate(state.lat,state.lon);
      readout.innerHTML='<div class="gf-place">'+guide.html('Target · '+place[0],'準星位置 · '+place[1])+'</div><strong>'+guide.html(...pos)+'</strong>';
      const badge=project(beacon.lon,beacon.lat,state.view).z;
      if(word==='globe') {
        const west=wrap(beacon.lon-state.view)<0;
        if(badge>.15)guide.text(hint,'The gold star is on this side. Tap it or aim at 15° N, 155° W.','金色信標在這一面。點它或將準星移到北緯 15°、西經 155°。');
        else guide.text(hint,'The star is on the other side. Turn '+(west?'west':'east')+' to find it.','金色信標在地球另一面。向'+(west?'西':'東')+'轉，找出它的位置。');
      } else if(word==='continent') guide.text(hint,'Look north of the equator. North America lies between the Pacific and Atlantic oceans.','北美洲位於北半球，太平洋在它的西邊，大西洋在它的東邊。');
      else guide.text(hint,'The equator is at 0° latitude, halfway between the North Pole and the South Pole.','赤道的緯度是 0°，正好在南極與北極的中間。');
      orb.setAttribute('aria-label',guide.label('Globe target: '+place[0]+', '+pos[0]+'. Use the arrow keys to aim and Enter to land.','地球儀準星在'+place[1]+'，'+pos[1]+'。方向鍵微調，Enter 降落。'));
    }
    function save() {
      flightPhase=null;root.dataset.flight='aiming';progress?.save?.({...state});feedback.textContent='';repaint();
    }
    function move(act) {
      if(!regions||done||busy) return;
      if(act==='west'||act==='east') {
        const distance=act==='west'?-45:45;
        state.view=wrap(state.view+distance);state.lon=wrap(state.lon+distance);
      } else if(act==='left'||act==='right') {
        state.lon=wrap(state.lon+(act==='left'?-15:15));
        if(Math.abs(wrap(state.lon-state.view))>48) state.view=state.lon;
      } else if(act==='north'||act==='south') {
        const sign=act==='north'?1:-1;
        state.lat=clip(Math.round(state.lat/15)*15+15*sign,-75,75);
      }
      if(project(state.lon,state.lat,state.view).z<.12)state.view=state.lon;
      save();
    }
    function land() {
      if(!regions||done||busy) return;
      const region=regions[cell(state.lon,state.lat)];
      const angularDistance=Math.acos(clip(Math.sin(state.lat*rad)*Math.sin(beacon.lat*rad)+Math.cos(state.lat*rad)*Math.cos(beacon.lat*rad)*Math.cos(wrap(state.lon-beacon.lon)*rad),-1,1))/rad;
      const correct=word==='equator'?Math.abs(state.lat)<=9:word==='continent'?region===1:angularDistance<=9;
      busy=true;root.dataset.flight='landing';buttons.forEach(b=>{b.disabled=true;});
      guide.text(feedback,'Landing…','降落中…');
      function landed(){
        if(disposed||done||!busy)return;
        pendingLanding=null;busy=false;root.dataset.flight='landed';
        if(correct){done=true;finish?.();return;}
        buttons.forEach(b=>{b.disabled=false;});
        missed?.();
        if(word==='equator') {
          const north=state.lat>0;
          guide.text(feedback,'You are '+(north?'north':'south')+' of the equator. Move '+(north?'south':'north')+' toward 0° latitude.','準星目前在'+(north?'北半球，試著向南移。':'南半球，試著向北移。'));
        } else if(word==='continent') {
          const [en,zh]=names[region];
          guide.text(feedback,'Your target is over '+(region?en:'the ocean')+'. Find the land marked North America.','準星目前在'+zh+'。找到標示「北美洲」的陸地再降落。');
        } else guide.text(feedback,'Look for the gold star in the Pacific Ocean. Aim at it and try landing again.','還沒找到信標。將準星對準太平洋上的金色星芒再降落。');
      }
      pendingLanding=landed;
      if(globe3d)globe3d.fly(state,landed);
      else if(reduced())landed();
      else{
        const start=performance.now();
        function tick(now){
          if(disposed)return;
          flightPhase=Math.min(1,(now-start)/920);
          paintOrb(state.view);
          if(flightPhase<1)frame=requestAnimationFrame(tick);
          else{frame=0;landed();}
        }
        frame=requestAnimationFrame(tick);
      }
    }
    root.addEventListener('click',event=>{
      const target=event.target.closest('[data-gf]');if(!target||done||disposed) return;
      const act=target.dataset.gf;
      if(act==='sound'){window.Radio?.speak(config.instruction);return;}
      if(busy)return;
      if(act==='land'){land();return;}
      if(act!=='orb'){move(act);return;}
      if(!regions||performance.now()<ignoreClickUntil) return;
      const bounds=orb.getBoundingClientRect();
      const p=inverse((event.clientX-bounds.left)/bounds.width*300,(event.clientY-bounds.top)/bounds.height*266,globe3d?.view()??state.view);
      if(p){state.lon=p.lon;state.lat=p.lat;save();}
    });
    orb.addEventListener('pointerdown',event=>{
      if(!regions||busy||done||event.button!==0)return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,view:globe3d?.view()??state.view,lon:state.lon,moved:false};
    });
    orb.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==event.pointerId||busy||done)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.moved){
        if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return;
        drag.moved=true;orb.setPointerCapture(event.pointerId);
      }
      const amount=-dx/orb.getBoundingClientRect().width*172;
      state.view=wrap(drag.view+amount);state.lon=wrap(drag.lon+amount);
      flightPhase=null;repaint();
    });
    function endDrag(event){
      if(!drag||drag.id!==event.pointerId)return;
      const moved=drag.moved;drag=null;
      if(moved){ignoreClickUntil=performance.now()+180;save();}
    }
    orb.addEventListener('pointerup',endDrag);
    orb.addEventListener('pointercancel',endDrag);
    orb.addEventListener('keydown',event=>{
      const key={ArrowUp:'north',ArrowDown:'south',ArrowLeft:'left',ArrowRight:'right',Enter:'land',' ':'land'}[event.key];
      if(!key||disposed) return;
      event.preventDefault();if(key==='land')land();else move(key);
    });
    const buttons=[...root.querySelectorAll('.gf-panel button')];
    buttons.forEach(b=>{b.disabled=true;});
    guide.text(hint,'Loading the globe…','地球儀準備中…');
    window.addEventListener('guidechange',repaint);
    mask().then(result=>{
      if(disposed)return;
      regions=result;
      const gpu=root.querySelector('.gf-gpu');
      try { globe3d=window.GlobeFlight3D?.mount(gpu,{...state,regions,beacon},paintOrb) || null; }
      catch { globe3d=null; }
      if(!globe3d)gpu.replaceChildren();
      else gpu.addEventListener('scout3dlost',()=>{
        if(disposed||!globe3d)return;
        const lost=globe3d;globe3d=null;lost.dispose();
        gpu.replaceChildren();cachedView=null;root.dataset.renderer='software';
        repaint();pendingLanding?.();
      },{once:true});
      root.dataset.renderer=globe3d?'webgl':'software';
      root.dataset.flight='aiming';
      buttons.forEach(b=>{b.disabled=false;});repaint();
    }).catch(()=>{if(!disposed)guide.text(hint,'The globe could not load. Open the mission again.','地球儀圖檔未能讀取，請重新開啟這個任務。');});
    return ()=>{
      disposed=true;if(frame)cancelAnimationFrame(frame);globe3d?.dispose();globe3d=null;
      window.removeEventListener('guidechange',repaint);
    };
  }
  window.GlobeFlight={mount};
})();
