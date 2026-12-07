(() => {
  'use strict';

  function put(parent, mesh, x, y, z) {
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function randomSource(seed) {
    return () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  }
  function objectIndex(hit,key) {
    for (let obj=hit.object; obj; obj=obj.parent) {
      if (Number.isInteger(obj.userData[key])) return obj.userData[key];
    }
    return -1;
  }
  function pickIndex(ctx,key,choose) {
    ctx.pick(hits=>{
      for (const hit of hits) {
        const i=objectIndex(hit,key);
        if (i>=0) { choose(i); break; }
      }
    });
  }
  function anchor(ctx,button,point) {
    const p=ctx.project(point);
    button.style.setProperty('--fly-x',p.x+'px');button.style.setProperty('--fly-y',p.y+'px');
  }
  // The waypoints live in the scene; the same journey can be redirected mid-flight.
  function pilot(ctx,size) {
    const T=ctx.THREE, carrier=new T.Group();
    const model=window.ScoutModels.plane();
    model.scale.setScalar(size);
    carrier.add(model);ctx.root.add(carrier);
    const from=new T.Vector3(),goal=new T.Vector3(),delta=new T.Vector3();
    let age=0,duration=0,arc=0,heading=0,first=true;
    function move(point,lift,snap=false) {
      if (first || snap || ctx.reduced()) {
        carrier.position.copy(point);goal.copy(point);age=duration;first=false;
        model.rotation.z=0; model.rotation.x=0;
        return;
      }
      from.copy(carrier.position);goal.copy(point);delta.subVectors(goal,from);
      if (delta.lengthSq()<0.00001) return;
      arc=lift;duration=Math.min(.95,.32+.084*delta.length());age=0;
      if (Math.abs(delta.x)+Math.abs(delta.z)>.01) heading=Math.atan2(-delta.z,delta.x);
    }
    function tick(t,dt) {
      if (model.userData.propeller && !ctx.reduced()) model.userData.propeller.rotation.x=(t*35)%(Math.PI*2);
      if (duration<=0 || age>=duration) return;
      age=ctx.reduced()?duration:Math.min(duration,age+dt);
      const u=age/duration, smooth=u*u*(3-2*u), wave=Math.sin(Math.PI*u);
      carrier.position.lerpVectors(from,goal,smooth);
      carrier.position.y+=wave*arc;
      const turn=Math.atan2(Math.sin(heading-carrier.rotation.y),Math.cos(heading-carrier.rotation.y));
      carrier.rotation.y+=turn*Math.min(1,dt*11);
      model.rotation.x=-.2*wave*Math.sign(turn);
      model.rotation.z=.15*Math.sin(Math.PI*2*u);
    }
    return {body:carrier,move,tick,goal};
  }
  function ring(ctx,r,t,color) {
    const T=ctx.THREE;
    const mesh=new T.Mesh(new T.TorusGeometry(r,t,5,36),new T.MeshBasicMaterial({color}));
    mesh.rotation.x=Math.PI/2;return mesh;
  }
  function starShape(T) {
    const outline=new T.Shape();
    for(let i=0;i<10;i++){
      const a=Math.PI*.5+i*Math.PI/5;
      const r=i%2?.44:1;
      const x=Math.cos(a)*r,y=Math.sin(a)*r;
      if (!i) outline.moveTo(x,y);else outline.lineTo(x,y);
    }
    outline.closePath();
    const geo=new T.ExtrudeGeometry(outline,{depth:.15,bevelEnabled:true,bevelThickness:.11,bevelSize:.1,bevelSegments:2});
    geo.translate(0,0,-.09);return geo;
  }

  function softGlow(T) {
    const c=document.createElement('canvas');c.width=96;c.height=96;
    const b=c.getContext('2d'),g=b.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'rgba(255,229,142,.54)');g.addColorStop(.43,'rgba(255,203,112,.21)');g.addColorStop(1,'rgba(255,192,90,0)');
    b.fillStyle=g;b.fillRect(0,0,96,96);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
  }
  function space(ctx) {
    const T=ctx.THREE,h=ctx.helpers,r=randomSource(4921);
    const stars=[],colors=[];const pal=[0xffe998,0xc5e9fe,0xa4a8ea,0xffdfc7].map(hex=>new T.Color(hex));
    for(let i=0;i<350;i++){
      stars.push((r()-.5)*55,(r()-.5)*27,-4-r()*17);
      const color=pal[i%pal.length];colors.push(color.r,color.g,color.b);
    }
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(stars,3));bg.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    ctx.root.add(new T.Points(bg,new T.PointsMaterial({size:1.35,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.85})));
    // A tilted ring and close-set bands make the planet readable at small sizes.
    const planet=new T.Group();
    put(ctx.root,planet,3.2,1,-7);planet.rotation.z=.29;planet.rotation.x=.08;
    const sphere=new T.SphereGeometry(1.16,28,22);
    const ps=sphere.getAttribute('position'),shades=[],c=new T.Color();
    for(let i=0;i<ps.count;i++){
      const yy=ps.getY(i)+.05*Math.sin(2.4*ps.getX(i)+ps.getZ(i));
      const v=Math.sin(yy*20.5);
      c.setHex(v>.68?0xffc78c:v<-.6?0xce8b77:0xeab48a);shades.push(c.r,c.g,c.b);
    }
    sphere.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    put(planet,new T.Mesh(sphere,new T.MeshStandardMaterial({vertexColors:true,roughness:.83})),0,0,0);
    const bands=ring(ctx,1.7,.09,0xf0c78e);bands.scale.z=.65;planet.add(bands);
    const outer=ring(ctx,1.91,.031,0x9c9cce);planet.add(outer);
    const moon=h.ball(.64,.64,.64,0x8a96cc,1);put(ctx.root,moon,-4.9,1.8,-8);
    for(let i=0;i<3;i++){const pebble=h.ball(.14,.07,.09,0x637ab2,0);put(ctx.root,pebble,-5.12+i*.17,1.74+(i%2)*.21,-7.45);}
    return planet;
  }
  function spelling(host,{letters,state,buttons,onPick}) {
    if(!window.Scout3D || !window.ScoutModels)return null;
    let update;
    const view=window.Scout3D.mount(host,{camera:[.35,4.6,15],target:[0,.4,0],span:7.1,minWidth:8,background:null},ctx=>{
      const T=ctx.THREE,geo=starShape(T),planet=space(ctx),nodes=[],route=new T.Group();
      const flare=new T.SpriteMaterial({map:softGlow(T),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      
      ctx.root.add(route);
      const starMats=[0xffc454,0x8ce4d3,0xffefa3].map(color=>new T.MeshStandardMaterial({color,roughness:.36,metalness:.23,emissive:color,emissiveIntensity:.13}));
      const trailMat=new T.MeshBasicMaterial({color:0xffd47f});
      const right=new T.Vector3(1,0,0).applyQuaternion(ctx.camera.quaternion);
      const up=new T.Vector3(0,1,0).applyQuaternion(ctx.camera.quaternion);
      const toward=new T.Vector3(0,0,1).applyQuaternion(ctx.camera.quaternion);
      for(let i=0;i<letters.length;i++){
        const obj=new T.Group();obj.userData.star=i;ctx.root.add(obj);
        const aura=new T.Sprite(flare);aura.raycast=()=>{};aura.scale.set(3.7,3.7,1);aura.position.addScaledVector(toward,-.22);obj.add(aura);
        const gem=new T.Mesh(geo,starMats[0]);obj.add(gem);
        const halo=new T.Mesh(new T.TorusGeometry(1.23,.036,5,32),new T.MeshBasicMaterial({color:0xffe49b}));
        halo.quaternion.copy(ctx.camera.quaternion);obj.add(halo);
        nodes.push({obj,gem,halo,point:new T.Vector3()});
      }
      const flyer=pilot(ctx,.55);
      const rest=new T.Vector3(),touch=new T.Vector3(),surfaceSize=new T.Vector2();
      let width=-1,height=-1,lastIndices='',lastTarget=-2,current={picked:[],hintIndices:[]};
      const cleanupRoutes=()=>{
        for(const line of [...route.children]){route.remove(line);line.geometry.dispose();}
      };
      function trace() {
        cleanupRoutes();
        const seq=current.picked;
        for(let i=0;i<seq.length;i++) {
          const a=i?nodes[seq[i-1]].point:rest,b=nodes[seq[i]].point;
          const mid=new T.Vector3().lerpVectors(a,b,.5).addScaledVector(up,.13).addScaledVector(toward,.07);
          const curve=new T.QuadraticBezierCurve3(a,mid,b);
          const line=new T.Mesh(new T.TubeGeometry(curve,10,.038,5,false),trailMat);
          route.add(line);
        }
      }
      function motion(snap) {
        const id=current.picked.length?current.picked[current.picked.length-1]:-1;
        if (lastTarget===id && !snap)return;
        lastTarget=id;
        if(id>=0)touch.copy(nodes[id].point).addScaledVector(right,-.56).addScaledVector(up,.32).addScaledVector(toward,.64);
        else touch.copy(rest).addScaledVector(toward,.35);
        flyer.move(touch,.48,snap);
      }
      function layOut() {
        width=surfaceSize.x;height=surfaceSize.y;
        const total=nodes.length;
        const cols=width<465 ? Math.min(4,total) : Math.min(total,total<9?4:6);
        const rows=Math.ceil(total/cols);
        const vw=ctx.camera.right-ctx.camera.left,vh=ctx.camera.top-ctx.camera.bottom;
        const anchorPoint=new T.Vector3(0,.4,0);
        const spreadX=Math.min(vw*.78,cols*2.22),spreadY=Math.min(vh*.67,rows*1.7);
        const cellW=spreadX/cols,cellH=spreadY/rows;
        const radius=Math.min(.74,cellW*.345,cellH*.37);
        nodes.forEach((n,i)=>{
          const row=Math.floor(i/cols),col=i%cols,rowCount=Math.min(total-row*cols,cols);
          const px=(col-(rowCount-1)/2)*cellW;
          const py=((rows-1)/2-row)*cellH + Math.sin((i+1)*2.4)*Math.min(.13,cellH*.05);
          const depth=((i*5)%7-3)*.27;
          n.point.copy(anchorPoint).addScaledVector(right,px).addScaledVector(up,py).addScaledVector(toward,depth);
          n.obj.position.copy(n.point);n.obj.scale.setScalar(radius);
          n.gem.quaternion.copy(ctx.camera.quaternion);n.gem.rotateY(-.18);
          anchor(ctx,buttons[i],n.point);
          const fontSize=Math.min(30,Math.max(18,radius*height/vh*1.11));
          buttons[i].style.setProperty('--beacon-type',fontSize+'px');
          buttons[i].style.setProperty('--beacon-hit',Math.max(36,Math.min(68,radius*2*height/vh*.96))+'px');
        });
        rest.copy(anchorPoint).addScaledVector(right,-vw*.32).addScaledVector(up,vh*(rows>2?.376:.31));
        motion(true);trace();
      }
      update=next=>{
        current={picked:[...next.picked],hintIndices:[...(next.hintIndices||[])]};
        host.dataset.collected=String(current.picked.length);
        nodes.forEach((n,i)=>{
          const used=current.picked.includes(i),hint=current.hintIndices.includes(i);
          n.gem.material=starMats[used?1:hint?2:0];
          n.halo.visible=hint||i===current.picked.at(-1);
        });
        if(width>=0){
          if(lastIndices!==current.picked.join('/'))trace();
          motion(false);
        }
        lastIndices=current.picked.join('/');
        ctx.render();
      };
      pickIndex(ctx,'star',i=>{if(!current.picked.includes(i))onPick(i);});
      ctx.frame((t,dt)=>{
        ctx.renderer.getSize(surfaceSize);
        if(width!==surfaceSize.x||height!==surfaceSize.y)layOut();
        flyer.tick(t,dt);
        if(ctx.reduced())return;
        planet.rotation.y=.10*Math.sin(t*.24);
        nodes.forEach((n,i)=>{
          n.gem.quaternion.copy(ctx.camera.quaternion);
          n.gem.rotateY(-.16+.12*Math.sin(t*1.2+i*.7));
          if(n.halo.visible)n.halo.scale.setScalar(1+.07*Math.sin(t*3.6));
        });
      });
      update(state);
      return ()=>{cleanupRoutes();trailMat.dispose();starMats.forEach(m=>m.dispose());};
    });
    return view?{update,dispose:()=>view.dispose()}:null;
  }
  window.Flight3D={spelling};
})();
