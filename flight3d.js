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
  function waterMarks(ctx,random) {
    const T=ctx.THREE,pos=[];
    for(let i=0;i<170;i++){
      const x=(random()-.5)*32,z=(random()-.5)*22,length=.12+random()*.52;
      pos.push(x,-.37,z,x+length,-.37,z);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    ctx.root.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb8eae3,transparent:true,opacity:.68})));
  }
  function station(ctx,kind) {
    const T=ctx.THREE, h=ctx.helpers, models=window.ScoutModels, group=new T.Group();
    const roofline=(w,d,color,x,y,z)=>{
      const shape=new T.Shape();
      shape.moveTo(-w/2,0);shape.lineTo(0,w*.45);shape.lineTo(w/2,0);shape.closePath();
      const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
      return put(group,new T.Mesh(geom,h.mat(color)),x,y,z-d/2);
    };
    const tree=(x,z,k=1)=>{const v=models.tree();v.scale.setScalar(.42*k);put(group,v,x,.03,z);};
    const stone=(x,z,k)=>{const v=models.rock();v.scale.setScalar(k);put(group,v,x,.04,z);};
    const house=(x,z,color,width=.72)=>{
      put(group,h.box(width,.47,.62,0xffe8bd),x,.24,z);
      roofline(width+.17,.78,color,x,.48,z);
      put(group,h.box(.17,.28,.025,0x375463),x,.15,z+.318);
      put(group,h.box(.12,.12,.026,0x70b4bd),x+width*.31,.33,z+.319);
      put(group,h.box(.13,.26,.13,0xbb6d50),x+width*.29,.71,z-.12);
    };
    if (/Tower|Lighthouse/.test(kind)) {
      put(group,h.cylinder(.24,.32,.88,0xffefd1,8),-.26,.44,-.18);
      put(group,h.cylinder(.27,.29,.17,0xe86446,8),-.26,.47,-.18);
      put(group,h.cylinder(.36,.36,.1,0x345265,8),-.26,.9,-.18);
      put(group,h.cylinder(.24,.24,.28,0x8bdde1,8),-.26,1.07,-.18);
      put(group,h.cone(.39,.24,0xc95d42,8),-.26,1.32,-.18);tree(.54,-.32,.75);
    } else if (/Hilltop|Valley|Museum/.test(kind)) {
      put(group,h.cone(.62,.84,0x7d9d93,7),-.42,.42,-.2);
      put(group,h.cone(.48,.74,0xb5b490,6),-.02,.37,-.38);
      if (/Museum/.test(kind)) house(.52,.02,0x6487b9,.65);else tree(.50,-.06,.85);
    } else if (/Woods|Orchard|Trail/.test(kind)) {
      tree(-.46,-.18,1.2);tree(.05,-.46,.85);tree(.46,-.14,1.05);stone(.55,.28,.23);
    } else if (/Harbor|Boat|Lake/.test(kind)) {
      for(let j=0;j<5;j++)put(group,h.box(.18,.11,.47,0xae7d52),-.55+j*.19,.16,-.04);
      put(group,h.box(.7,.15,.24,0x375e79),.29,.21,-.46);
      put(group,h.box(.33,.2,.21,0xf9dfaa),.31,.37,-.46);
      put(group,h.cylinder(.04,.04,.69,0xc38d59,7),-.54,.41,-.22);
    } else if (kind==='Airfield'||kind==='Airport'||kind==='Cockpit') {
      put(group,h.box(1.55,.05,.36,0x617877),0,.06,-.2);
      for(let j=0;j<4;j++)put(group,h.box(.18,.02,.04,0xf9e9bf),-.55+j*.38,.102,-.2);
      house(-.45,-.58,0x548c9a,.62);
      put(group,h.cylinder(.035,.04,.8,0x9e7154,6),.55,.42,-.49);
      const sock=h.cone(.13,.46,0xe97945,7);sock.rotation.z=-1.36;put(group,sock,.75,.76,-.49);
    } else {
      house(-.28,-.23,kind==='Map Shop'?0x4e90a9:0xd87150);
      if(kind==='Windmill'){
        put(group,h.cylinder(.21,.31,.83,0xe1b789,8),.48,.42,-.39);
        const sails=new T.Group();put(group,sails,.48,.72,-.14);
        for (let j=0;j<2;j++){const blade=h.box(.86,.11,.045,0xf1eac8);blade.rotation.z=.55+Math.PI*j/2;sails.add(blade);}
        group.userData.sails=sails;
      }else tree(.48,-.4,.83);
    }
    return group;
  }
  function cargo(host,{sites,pickup,drop,start,state,buttons,onMove}) {
    if(!window.Scout3D || !window.ScoutModels) return null;
    let update;
    const view=window.Scout3D.mount(host,{camera:[4.5,12.5,16],target:[0,.2,0],span:9,minWidth:13.1,background:'#b0e7e3'},ctx=>{
      const T=ctx.THREE,h=ctx.helpers,models=window.ScoutModels,random=randomSource(381);
      const spots=[],gates=[],sails=[],surfaceSize=new T.Vector2();
      const water=new T.Mesh(new T.PlaneGeometry(74,65,1,1),new T.ShaderMaterial({
        uniforms:{clock:{value:0}},depthWrite:true,
        vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 p;uniform float clock;void main(){float wave=sin(.64*p.x+.41*p.y+.23*clock)+.7*cos(.83*p.y-.36*p.x-.16*clock);float line=abs(sin(2.7*p.y+.52*p.x+1.45*sin(.58*p.x)+.27*clock));float crest=smoothstep(.93,.995,line)*smoothstep(1.05,1.61,wave);vec3 sea=mix(vec3(.019,.286,.35),vec3(.089,.544,.56),.5+.24*wave);sea+=crest*vec3(.034,.076,.064);gl_FragColor=vec4(sea,1.);\n#include <colorspace_fragment>\n}'
      }));
      water.rotation.x=-Math.PI/2;put(ctx.root,water,0,-.4,0);
      waterMarks(ctx,random);
      const tones=[0x86bd75,0xa5c97f,0xa0c16c,0x77bb83];
      for(let i=0;i<9;i++){
        const col=i%3,row=Math.floor(i/3);
        const base=new T.Group();base.userData.cell=i;
        const x=(col-1)*3.45,z=(row-1)*3.1;
        put(ctx.root,base,x,0,z);
        const lip=h.cylinder(1.47,1.31,.36,0xcfad79,10);
        lip.scale.z=.83;lip.rotation.y=.28+i*.33;put(base,lip,0,-.17,0);
        const foam=ring(ctx,1.49,.045,0xbae8d6);foam.scale.set(1,.82,1);put(base,foam,0,-.34,0);
        const sand=h.cylinder(1.42,1.49,.12,0xf5d99f,10);
        sand.scale.z=.85;sand.rotation.y=lip.rotation.y;put(base,sand,0,.025,0);
        const turf=h.cylinder(1.27,1.38,.13,tones[i%4],10);
        turf.scale.z=.84;turf.rotation.y=lip.rotation.y;put(base,turf,0,.133,0);
        const footprint=models.groundShadow(.94);footprint.scale.z=.72;put(base,footprint,-.08,.205,-.09);
        const buildings=station(ctx,sites[i][0]);put(base,buildings,0,.211,-.08);
        if(buildings.userData.sails)sails.push(buildings.userData.sails);
        const pad=h.cylinder(.44,.46,.035,0xcebd8e,12);put(base,pad,.02,.23,.52);
        const stripe=h.box(.37,.018,.07,0xfaf2d2);put(base,stripe,.02,.253,.52);
        const gate=ring(ctx,.48,.042,0xffc052);put(base,gate,.02,.26,.52);
        gates.push(gate);
        spots.push(new T.Vector3(x+.02,.61,z+.52));
        for(let j=0;j<2;j++){
          const pebble=models.rock();pebble.scale.setScalar(.15+random()*.15);
          put(base,pebble,(j===0?-1:1)*.88,.16,.23+random()*.20);
        }
      }
      // A few sea stacks frame the playable archipelago.
      for (const [x,z] of [[-7,-3.6],[-6.4,1],[6.7,-3.8],[7,2.8],[4.9,-6.7],[-4.8,-7.2]]) {
        const reef=h.cylinder(.63,.87,.40,0x91a794,7);put(ctx.root,reef,x,-.22,z);
        const tip=h.cone(.48,.85,0x94bb9a,6);put(ctx.root,tip,x,.28,z);
      }
      const flyer=pilot(ctx,.64),airShadow=models.groundShadow(.78);ctx.root.add(airShadow);
      const cargo=models.crate();cargo.scale.setScalar(.34);ctx.root.add(cargo);
      const pulse=ring(ctx,.47,.035,0xfce792);ctx.root.add(pulse);
      const anchors=spots.map(v=>new T.Vector3(v.x,.02,v.z+.61));
      let old=null,release=0,nowState=state,width=-1,height=-1;
      const droppedFrom=new T.Vector3(),droppedTo=spots[drop].clone();droppedTo.y=.36;droppedTo.x+=.46;
      update=next=>{
        nowState={position:next.position,carrying:next.carrying,delivered:next.delivered};
        if (!old || old.position!==next.position) flyer.move(spots[next.position],1.38,!old);
        if(next.delivered && old && !old.delivered){droppedFrom.copy(cargo.position);release=ctx.reduced()?0:.64;}
        old={...nowState};host.dataset.position=String(next.position);
        host.dataset.cargo=next.delivered?'delivered':next.carrying?'aboard':'waiting';
        gates.forEach((gate,i)=>{gate.visible=i===next.position||(!next.carrying&&i===pickup);gate.material.color.setHex(i===next.position?0xf5bd4e:0xf6efb1);});
        ctx.render();
      };
      pickIndex(ctx,'cell',i=>{if(!nowState.delivered)onMove(i);});
      ctx.frame((t,dt)=>{
        flyer.tick(t,dt);water.material.uniforms.clock.value=ctx.reduced()?0:t;
        const s=nowState;
        airShadow.position.set(flyer.body.position.x,.27,flyer.body.position.z);
        const shade=Math.max(.42,1-(flyer.body.position.y-.61)*.27);
        airShadow.scale.set(shade,1,shade*.75);
        if(s.delivered){
          release=Math.max(0,release-dt);
          const k=1-release/.64;cargo.position.lerpVectors(droppedFrom,droppedTo,k);cargo.position.y+=.24*Math.sin(Math.PI*k);
        }else if(s.carrying){cargo.position.copy(flyer.body.position);cargo.position.y-=.35;}
        else{cargo.position.copy(spots[pickup]);cargo.position.x+=.51;cargo.position.y=.38;}
        pulse.position.copy(spots[s.position]);pulse.position.y=.28;pulse.scale.setScalar(ctx.reduced()?1:1.05+.08*Math.sin(2*t));
        if(!ctx.reduced())sails.forEach(mesh=>mesh.rotation.z=t*.6);
        ctx.renderer.getSize(surfaceSize);
        if(width!==surfaceSize.x||height!==surfaceSize.y){
          width=surfaceSize.x;height=surfaceSize.y;
          anchors.forEach((point,i)=>anchor(ctx,buttons[i],point));
        }
      });
      update(state);
    });
    return view ? {update,dispose:()=>view.dispose()} : null;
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
  window.Flight3D={cargo,spelling};
})();
