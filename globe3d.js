(() => {
  'use strict';

  const DEG = Math.PI / 180;
  const terrainCache = new WeakMap();
  const wrap = n => ((n + 180) % 360 + 360) % 360 - 180;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const blend = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
  function noise(x, y) {
    // Several scales of seeded value noise give the map relief without moving a coast.
    const hash = (i,j) => {
      let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const ix=Math.floor(x), iy=Math.floor(y);
    let u=x-ix,v=y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)+(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v;
  }
  function bake(regions) {
    if (terrainCache.has(regions)) return terrainCache.get(regions);
    const width=720,height=360;
    function canvas() { const c=document.createElement('canvas');c.width=width;c.height=height;return c; }
    const color=canvas(), gloss=canvas();
    const paint=color.getContext('2d'), shine=gloss.getContext('2d');
    const cm=paint.createImageData(width,height), sm=shine.createImageData(width,height);
    const sample=(x,y)=>regions[((x%width+width)%width)+width*clamp(y,0,height-1)];
    for(let y=0;y<height;y++){
      const lat=90-(y+.5)/2;
      for(let x=0;x<width;x++){
        const lon=(x+.5)/2-180, index=y*width+x, r=regions[index];
        const h=noise(x/29,y/25)*.5+noise(x/9,y/8)*.31+noise(x/3,y/3)*.19;
        let rgb;
        if(r) {
          const arid=(r===4&&lat>14&&lat<34.5&&lon<57) ||
            (r===5&&lon>38&&lon<64&&lat>15&&lat<38) ||
            (r===6&&lon>117&&lon<145&&lat<-19&&lat>-33);
          rgb=arid?blend([179,133,84],[245,208,130],h):
            blend([58,131,99],[178,202,117],clamp((h-.2)*1.6,0,1));
          const ice=r===7?1:clamp((Math.abs(lat)-63)/13+(h-.55)*1.8,0,1);
          if(ice)rgb=blend(rgb,[222,240,217],ice);
          if(!sample(x+1,y)||!sample(x,y+1)||!sample(x-1,y))rgb=blend(rgb,[220,227,160],.46);
        } else {
          let near=0;
          for(const step of [1,3,7]) if(sample(x+step,y)||sample(x-step,y)||sample(x,y+step)||sample(x,y-step)){near=1-step/9;break;}
          const water=clamp(.35+.38*Math.cos(lat*DEG)+(h-.5)*1.55,0,1);
          rgb=blend([26,76,127],[42,146,177],water);
          if(near)rgb=blend(rgb,[86,198,192],.25+near*.65);
          if(Math.abs(lat)>77)rgb=blend(rgb,[163,209,214],(Math.abs(lat)-77)/19);
        }
        const idx=index*4;
        for(let c=0;c<3;c++){cm.data[idx+c]=rgb[c];sm.data[idx+c]=r?23:126;}
        cm.data[idx+3]=sm.data[idx+3]=255;
      }
    }
    paint.putImageData(cm,0,0);shine.putImageData(sm,0,0);
    const maps={color,gloss};terrainCache.set(regions,maps);return maps;
  }

  function mount(host,initial,onView) {
    if(!window.Scout3D || !window.THREE) return null;
    let update,fly,refresh,abort,readView;
    const handle=window.Scout3D.mount(host,{
      camera:[0,0,4],target:[0,0,0],span:266/117,background:null,lights:false,interactive:false
    },ctx=>{
      const T=ctx.THREE,root=ctx.root;
      const maps=bake(initial.regions);
      function texture(canvas,colorSpace){
        const tex=new T.CanvasTexture(canvas);
        tex.colorSpace=colorSpace;tex.wrapS=T.RepeatWrapping;tex.offset.x=.25;
        tex.anisotropy=Math.min(4,ctx.renderer.capabilities.getMaxAnisotropy());
        return tex;
      }
      const surface=texture(maps.color,T.SRGBColorSpace), specular=texture(maps.gloss,T.NoColorSpace);
      const globe=new T.Group();root.add(globe);
      globe.rotation.x=10*DEG;
      const earth=new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshPhongMaterial({
        map:surface,specularMap:specular,specular:new T.Color(0x93dcf0),shininess:34
      }));
      globe.add(earth);
      const light=new T.HemisphereLight(0xd8faff,0x779da8,1.24);
      const sun=new T.DirectionalLight(0xfff5d5,2.17);sun.position.set(-3.4,4.5,5.1);
      const bounce=new T.DirectionalLight(0x9cd8ff,.46);bounce.position.set(4,.2,-2);
      root.add(light,sun,bounce);
      const atmosphere=new T.Mesh(new T.SphereGeometry(1.026,72,48),new T.ShaderMaterial({
        transparent:true,side:T.BackSide,depthWrite:false,
        vertexShader:'varying float glow; void main(){vec3 n = normalize(normalMatrix * normal);glow = pow(1.0-abs(n.z),3.0);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:'varying float glow; void main(){gl_FragColor=vec4(0.37,0.83,0.96,glow*0.65);}'
      }));globe.add(atmosphere);
      function point(lon,lat,r=1) {
        const y=lat*DEG,a=lon*DEG,c=Math.cos(y);
        return new T.Vector3(Math.sin(a)*c*r,Math.sin(y)*r,Math.cos(a)*c*r);
      }
      const gridMat=new T.LineBasicMaterial({color:0xbbe8df,transparent:true,opacity:.27,depthWrite:false});
      const circle=(points,mat,closed=false)=>{
        const geometry=new T.BufferGeometry().setFromPoints(points);
        const line=closed?new T.LineLoop(geometry,mat):new T.Line(geometry,mat);
        if(mat.isLineDashedMaterial)line.computeLineDistances();globe.add(line);return line;
      };
      for(let lat=-60;lat<=60;lat+=30)if(lat)circle(Array.from({length:144},(_,i)=>point(i*2.5,lat,1.004)),gridMat,true);
      for(let lon=-180;lon<180;lon+=30)circle(Array.from({length:73},(_,i)=>point(lon,i*2.5-90,1.004)),gridMat);
      const isEquator=initial.word==='equator';
      const beltMat=new T.LineDashedMaterial({color:isEquator?0xffdf77:0xd6eede,transparent:true,opacity:isEquator?1:.48,dashSize:.058,gapSize:.018});
      circle(Array.from({length:289},(_,i)=>point(i*1.25,0,1.009)),beltMat);
      if(isEquator){
        // A narrow raised ribbon stays legible on screens with one-pixel WebGL lines.
        const gold=new T.MeshBasicMaterial({color:0xffd460,transparent:true,opacity:.90});
        const belt=new T.Mesh(new T.TorusGeometry(1.004,.006,6,160),gold);
        belt.rotation.x=Math.PI/2;globe.add(belt);
      }
      const zAxis=new T.Vector3(0,0,1);
      function markerRing(inner,outer,color){
        return new T.Mesh(new T.RingGeometry(inner,outer,48),new T.MeshBasicMaterial({
          color,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false
        }));
      }
      function placeMarker(marker,dir,height=1.014){
        marker.position.copy(dir).multiplyScalar(height);marker.quaternion.setFromUnitVectors(zAxis,dir);
      }
      const aim=new T.Group(), aimRing=markerRing(.059,.067,0xfff5cb),shadowRing=markerRing(.047,.074,0x173e50);
      aim.add(shadowRing,aimRing);aimRing.position.z=.003;globe.add(aim);
      let beaconPulse;
      if(initial.word==='globe'){
        const mark=new T.Group(), star=new T.Shape();
        for(let n=0;n<8;n++){
          const a=n*Math.PI/4+Math.PI/2,r=n%2?.027:.077;
          n?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r);
        }
        star.closePath();
        const gem=new T.Mesh(new T.ExtrudeGeometry(star,{depth:.010,bevelEnabled:false}),
          new T.MeshBasicMaterial({color:0xffda5a}));
        beaconPulse=markerRing(.087,.096,0xffdc74);
        mark.add(beaconPulse,gem);placeMarker(mark,point(initial.beacon.lon,initial.beacon.lat),1.018);globe.add(mark);
      }
      const planeRoot=new T.Group();
      const model=window.ScoutModels?.plane?.();
      if(!model?.isObject3D) throw new Error('The flight model is unavailable.');
      // Normalize imported geometry once so all missions use the same aircraft proportions.
      const modelBounds=new T.Box3().setFromObject(model),size=modelBounds.getSize(new T.Vector3());
      model.scale.multiplyScalar(.285 / Math.max(size.x,size.y,size.z));
      model.rotation.y=-Math.PI/2; // The shared plane points along +X.
      planeRoot.add(model);globe.add(planeRoot);
      const routeMaterial=new T.LineDashedMaterial({color:0xffe8a3,dashSize:.028,gapSize:.024,
        transparent:true,opacity:.8,depthWrite:false});
      const trail=new T.Line(new T.BufferGeometry(),routeMaterial);globe.add(trail);
      const touchdown=markerRing(.088,.098,0xffb452);touchdown.visible=false;globe.add(touchdown);
      let view=initial.view,wanted=initial.view,target=point(initial.lon,initial.lat),flight=null,clock=0;
      let base=point(initial.lon-24,clamp(initial.lat+13,-68,70)),timer=0,atRest=false,dead=false;
      function setOrientation(p,heading){
        const up=p.clone().normalize(),forward=heading.clone().addScaledVector(up,-heading.dot(up));
        if(forward.lengthSq()<.000001)forward.copy(new T.Vector3(0,1,0)).cross(up);
        forward.normalize();
        const right=new T.Vector3().crossVectors(up,forward).normalize();
        const frame=new T.Matrix4().makeBasis(right,up,forward);
        planeRoot.quaternion.setFromRotationMatrix(frame);
      }
      function placePlane(p,height,heading) {
        planeRoot.position.copy(p).multiplyScalar(1+height);setOrientation(p,heading);
      }
      const arc=(a,b,t)=>a.clone().lerp(b,t).normalize();
      const cruiseHeight=t=>.025+.13*Math.sin(Math.PI*t)+.068*(1-t);
      function route(a,b){
        const pts=Array.from({length:33},(_,i)=>{const t=i/32;return arc(a,b,t).multiplyScalar(1+cruiseHeight(t)-.014);});
        trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(pts);trail.computeLineDistances();trail.visible=true;
      }
      function animateFlight(t) {
        const f=flight, blend=t*t*(3-2*t), p=arc(f.from,f.to,blend);
        const direction=f.to.clone().sub(f.from);
        placePlane(p,cruiseHeight(blend),direction);
        touchdown.visible=t>.66;touchdown.scale.setScalar(1+Math.max(0,t-.70)*1.2);
        if(t>=1) {
          base.copy(f.to);flight=null;atRest=true;trail.visible=false;
          const callback=f.done;
          queueMicrotask(()=>{if(!dead)callback?.();});
        }
      }
      function repaint3d(delta){
        if(dead)return;
        const reduced=ctx.reduced();
        clock+=delta;
        const diff=wrap(wanted-view), old=view;
        view=Math.abs(diff)<.045||reduced?wanted:wrap(view+diff*(1-Math.exp(-12*delta)));
        globe.rotation.y=-view*DEG;
        if(old!==view)onView?.(view);
        if(beaconPulse){
          const phase=reduced?.27:(clock*.73)%1;
          beaconPulse.scale.setScalar(.9+.48*phase);beaconPulse.material.opacity=.85-.60*phase;
        }
        if(flight) {
          timer+=delta;animateFlight(reduced?1:Math.min(1,timer/1.12));
        } else if(!atRest){
          placePlane(base,reduced?.088:.088+.009*Math.sin(clock*2.2),target.clone().sub(base));
        }
        if(model.userData?.propeller && !reduced)model.userData.propeller.rotation.x=clock*29;
      }
      update=(s,instant=false)=>{
        wanted=s.view;if(instant||ctx.reduced())view=wanted;
        globe.rotation.y=-view*DEG;
        const moved=target.distanceToSquared(point(s.lon,s.lat))>.0000001;
        target=point(s.lon,s.lat);placeMarker(aim,target);
        if(moved&&!flight){
          atRest=false;touchdown.visible=false;
          base=point(s.lon-24,clamp(s.lat+13,-68,70));
        }
        if(!flight&&!atRest&&(moved||instant||!trail.geometry.getAttribute('position')))route(base,target);
        repaint3d(0);ctx.render();
      };
      fly=(s,done)=>{
        target=point(s.lon,s.lat);placeMarker(touchdown,target,1.019);
        const from=atRest?point(s.lon-19,clamp(s.lat+10,-68,70)):base.clone();
        flight={from,to:target.clone(),done};atRest=false;timer=0;
        route(from,target);repaint3d(0);ctx.render();
      };
      readView=()=>view;refresh=()=>ctx.render();abort=()=>{dead=true;flight=null;};
      ctx.frame((elapsed,dt)=>repaint3d(Math.min(.10,dt||0)));
      update(initial,true);
      return ()=>{dead=true;surface.dispose();specular.dispose();};
    });
    if(!handle||!update)return null;
    return {update,fly,view:readView,refresh,dispose(){abort?.();handle.dispose();}};
  }

  window.GlobeFlight3D={mount};
})();
