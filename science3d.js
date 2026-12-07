(() => {
  'use strict';

  // Coordinates are in metres on the little island, with +y pointing up.
  const themes = {
    habitat:'pond', pond:'pond', 'food chain':'meadow', 'food web':'meadow',
    endangered:'beach', extinct:'beach', fossil:'dig', 'woodland forest':'woods',
    'rain forest':'jungle', desert:'desert', arctic:'ice', ocean:'reef',
    landform:'mountains', crust:'earth', mantle:'earth', core:'earth'
  };
  const settings = {
    pond:['#c8e6de',5.95],meadow:['#d6eddd',5.95],beach:['#cbe6e9',6.0],
    woods:['#d0e7ce',6.0],jungle:['#c4e6d5',6.2],desert:['#f5dcc5',5.8],
    ice:['#d4e8f0',5.95],reef:['#c5e8e6',6.1],mountains:['#d9e5d7',6.5],
    dig:['#e9ddc6',5.8],earth:['#dbe8e9',6.1]
  };
  const occupants = {
    habitat:['dragonflies','water','reeds'], pond:['lilies','tadpoles','frog'],
    'food chain':['grass','hopper','frog'], 'food web':['grass','hopper','mouse','owl'],
    endangered:['barrier','bin','dark lamp'], extinct:['flock','one dodo','book'],
    fossil:['shell','sediment','fossil'], 'woodland forest':['songbird','squirrel','worm'],
    'rain forest':['macaw','tree frog','fungus'], desert:['cactus','fennec','lizard'],
    arctic:['fish','seal','bear'], ocean:['plankton','clownfish','whale'],
    landform:['peak','valley','plain'], crust:['crust','mantle','core'],
    mantle:['crust','mantle','core'], core:['crust','mantle','core']
  };

  function mount(host,key,initial) {
    key=String(key).toLowerCase();
    const theme=themes[key];
    if(!theme||!window.Scout3D||!window.THREE) return null;
    let state=initial||{}, change, turn, resetView;
    const [background,span]=settings[theme];
    const engine=window.Scout3D.mount(host,{
      background:(host.matches('.quest-world,.web-habitat')&&['pond','meadow','woods'].includes(theme))?null:background,camera:theme==='earth'?[4,4.4,13]:[3.7,6.5,13.1],
      target:[0,theme==='earth'?1.64:.83,0],span,minWidth:theme==='earth'?7.2:10.35
    },ctx=>{
      const {THREE:T,root}=ctx;
      const geometry=new Map(),materials=new Map();
      const slots=[], textures=[], animations=[], batches=[];
      let cutaway=null;
      let seed=Array.from(key).reduce((v,c)=>Math.imul(v,33)+c.charCodeAt(0)>>>0,9741);
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const range=(a,b)=>a+(b-a)*random();
      const pick=a=>a[Math.floor(random()*a.length)];
      const size=(v,sx,sy=sx,sz=sx)=>{v.scale.set(sx,sy,sz);return v;};
      function group(parent=root,x=0,y=0,z=0) {
        const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
      }
      function material(color,options={}) {
        const signature=color+JSON.stringify(options);
        if(!materials.has(signature))materials.set(signature,new T.MeshStandardMaterial({color,roughness:.85,flatShading:true,...options}));
        return materials.get(signature);
      }
      function geom(type) {
        if(!geometry.has(type)){
          const create={
            orb:()=>new T.IcosahedronGeometry(1,1),smooth:()=>new T.SphereGeometry(1,16,12),
            rock:()=>new T.DodecahedronGeometry(1),cube:()=>new T.BoxGeometry(1,1,1),
            cone:()=>new T.ConeGeometry(1,1,8),cylinder:()=>new T.CylinderGeometry(1,1,1,14),
            stick:()=>new T.CylinderGeometry(.75,1,1,7),leaf:()=>new T.OctahedronGeometry(1)
          };
          geometry.set(type,create[type]());
        }
        return geometry.get(type);
      }
      function mesh(p,g,m,x=0,y=0,z=0) {
        const n=new T.Mesh(g,typeof m==='string'?material(m):m);n.position.set(x,y,z);p.add(n);return n;
      }
      function shape(p,type,x,y,z,sx,sy,sz,c) {return size(mesh(p,geom(type),c,x,y,z),sx,sy,sz);}
      const ball=(p,x,y,z,sx,sy,sz,c)=>shape(p,'orb',x,y,z,sx,sy,sz,c);
      const peb=(p,x,y,z,sx,sy,sz,c)=>shape(p,'rock',x,y,z,sx,sy,sz,c);
      const box=(p,x,y,z,w,h,l,c)=>shape(p,'cube',x,y,z,w,h,l,c);
      const disk=(p,x,y,z,rx,h,rz,c)=>shape(p,'cylinder',x,y,z,rx,h,rz,c);
      const cone=(p,x,y,z,rx,h,rz,c)=>shape(p,'cone',x,y,z,rx,h,rz,c);
      function rod(p,a,b,r,c) {
        const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
        const n=shape(p,'stick',0,0,0,r,v.length(),r,c);
        n.position.copy(A).lerp(B,.5);n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return n;
      }
      function shadow(p,x,y,z,rx,rz) {
        const mat=material('#315c50',{transparent:true,opacity:.17,depthWrite:false});
        const dot=shape(p,'smooth',x,y,z,rx,.018,rz,mat);dot.renderOrder=1;return dot;
      }
      function patch(p,x,y,z,rx,rz,h,top,side,irregular=.10) {
        const n=22,radii=[],angles=[],verts=[],colors=[];
        for(let i=0;i<n;i++){radii.push(1+range(-irregular,irregular));angles.push(2*Math.PI*i/n);}
        const edge=(i,k,Y)=>{
          const a=angles[i%n],t=radii[i%n]*k;return [x+rx*t*Math.cos(a),Y,z+rz*t*Math.sin(a)];
        };
        const triangle=(a,b,c,clr,t)=>{
          const base=new T.Color(clr).multiplyScalar(t);
          verts.push(...a,...b,...c);for(let j=0;j<3;j++)colors.push(base.r,base.g,base.b);
        };
        for(let i=0;i<n;i++){
          const a=edge(i,1,y),b=edge(i+1,1,y);
          const lowA=edge(i,.9,y-h),lowB=edge(i+1,.9,y-h);
          triangle([x,y,z],b,a,top,range(.97,1.035));
          const hue=range(.88,1.03);
          triangle(a,b,lowA,side,hue);triangle(b,lowB,lowA,side,hue*.94);
        }
        const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
        return mesh(p,geo,material('#ffffff',{vertexColors:true,side:T.DoubleSide}));
      }
      function leaf(p,x,y,z,dx,dy,dz,len,w,c){
        const n=shape(p,'leaf',x,y,z,w,len,w*.48,c);
        n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize());return n;
      }
      function grass(p,x,y,z,s=1,reedy=false){
        const g=group(p,x,y,z);g.userData.fixedFoliage=true;size(g,s);
        for(let k=0;k<(reedy?9:7);k++){
          const a=2*Math.PI*k/7+range(-.25,.25),ht=reedy?range(.54,.95):range(.22,.52);
          const xx=.28*Math.cos(a),zz=.24*Math.sin(a);
          leaf(g,xx*.74,ht*.44,zz*.74,xx,.48,zz,ht*.62,reedy?.055:.08,pick(['#638d44','#7cac54','#99ba60','#548d56']));
          if(reedy&&k%3===0){rod(g,[xx,0,zz],[xx+.05,ht,zz],.017,'#6f8749');ball(g,xx+.05,ht,zz,.052,.14,.053,'#a3653d');}
        }
        return g;
      }
      function lily(p,x,y,z,s,flower=false){
        const g=group(p,x,y,z);
        const disc=new T.CylinderGeometry(s,s*.91,.055,16,1,false,.36,Math.PI*1.83);
        mesh(g,disc,material(pick(['#86b96b','#a2bd6b','#78af6d']),{side:T.DoubleSide}));
        for(let i=0;i<4;i++) {
          const a=i*1.45+.7;rod(g,[0,.03,0],[Math.sin(a)*s*.70,.035,Math.cos(a)*s*.7],.009,'#b6d38b');
        }
        if(flower){
          for(let i=0;i<7;i++){const a=i*Math.PI*2/7;
            const petal=ball(g,Math.cos(a)*s*.28,.10,Math.sin(a)*s*.28,s*.26,.09,s*.14,i%2?'#f6c8bb':'#fff4d8');petal.rotation.y=-a;}
          ball(g,0,.16,0,s*.16,.08,s*.15,'#f6c35b');
        }
        return g;
      }
      function stones(p,x,y,z,s=1,icy=false){
        for(let i=0;i<3;i++){
          const v=range(.17,.37)*s;const f=peb(p,x+range(-.32,.32)*s,y+v*.36,z+range(-.26,.26)*s,v*1.26,v*.8,v,pick(icy?['#a7d7e0','#d4ece8','#9abac9']:['#a1ada2','#839e92','#bac1a8','#97a199']));
          f.rotation.y=range(0,6);
        }
      }
      function flowers(p,x,y,z,s=1){
        const g=group(p,x,y,z);g.userData.fixedFoliage=true;size(g,s);
        for(let i=0;i<4;i++){
          const xx=range(-.25,.25),zz=range(-.21,.21),h=range(.14,.31),c=pick(['#ffe8a0','#fff3cf','#f2ad83']);
          rod(g,[xx,0,zz],[xx,h,zz],.014,'#6f9253');
          for(let j=0;j<4;j++)ball(g,xx+.055*Math.cos(j*1.57),h,zz+.055*Math.sin(j*1.57),.065,.04,.068,c);
          ball(g,xx,h+.03,zz,.035,.03,.037,'#da8c4e');
        }
      }
      function tree(p,x,y,z,s,style='round'){
        const g=group(p,x,y,z);g.userData.fixedFoliage=true;size(g,s);
        const bark=style==='palm'?'#a97a50':style==='pine'?'#886748':'#99714e';
        shadow(g,0,.016,0,.58,.45);
        rod(g,[0,0,0],[.06,1.12,.015],style==='palm'?.115:.16,bark);
        if(style==='pine'){
          [[.85,.66],[1.18,.55],[1.51,.42],[1.77,.29]].forEach(([height,r],i)=>cone(g,0,height,0,r,.72,r,pick(i<2?['#3c8865','#438c68']:['#63a575','#72af73'])));
        }else if(style==='palm'){
          rod(g,[.06,.99,0],[.14,1.74,0],.10,bark);
          for(let i=0;i<8;i++){const a=i*Math.PI/4;
            leaf(g,.13+.52*Math.cos(a),1.71,.52*Math.sin(a),Math.cos(a),.12,Math.sin(a),.78,.22,pick(['#3b9a65','#60b96b','#84bd64']));
            leaf(g,.14+.96*Math.cos(a),1.58,.96*Math.sin(a),Math.cos(a),-.6,Math.sin(a),.52,.16,'#56a45e');
          }
          for(let i=0;i<3;i++)ball(g,.12+.14*Math.cos(i*2),1.61,.14*Math.sin(i*2),.12,.14,.12,'#aa7547');
        }else{
          rod(g,[0,.67,0],[-.4,1.18,.08],.08,bark);rod(g,[.04,.79,.02],[.44,1.3,-.12],.08,bark);
          const colors=style==='jungle'?pick([['#32795c','#449461','#57a76a','#70b170'],['#43785a','#548d67','#78a863','#8db765']]):
            pick([['#63915b','#71aa68','#86ba70','#afd286'],['#558d65','#689d65','#82ad66','#9fbd72'],['#79985a','#89ad64','#9bbc68','#b7cb77']]);
          ball(g,0,1.50,0,.64,.69,.58,colors[1]);ball(g,-.39,1.30,.07,.49,.44,.45,colors[0]);
          ball(g,.38,1.46,-.11,.56,.49,.49,colors[2]);ball(g,-.16,1.83,-.02,.45,.40,.43,colors[3]);
          for(let i=0;i<3;i++)ball(g,range(-.41,.41),range(1.45,1.7),.39,.12,.08,.065,colors[2]);
        }
        return g;
      }
      function ridge(p,x,y,z,s,stone,snow=false) {
        const g=group(p,x,y,z);size(g,s);
        const mt=cone(g,0,1,0,1.15,2,.93,stone);mt.rotation.y=.24;
        if(snow){const tip=cone(g,0,1.72,0,.37,.60,.29,'#f7f3dd');tip.rotation.y=.24;}
        peb(g,-.5,.30,.15,.73,.45,.47,stone);return g;
      }
      function eye(p,x,y,z,s=.08) {
        ball(p,x,y,z,s,s*1.04,s*.65,'#233a40');
        ball(p,x+s*.25,y+s*.33,z+s*.52,s*.26,s*.25,s*.22,'#fff4d4');
      }
      function common(name,p,x,y,z,s=1,angle=0) {
        const factory=window.ScoutModels?.[name];if(!factory)return null;
        const model=factory();model.position.set(x,y,z);size(model,s);model.rotation.y=angle;p.add(model);return model;
      }
      function frog(p,s=1){
        const shared=common('frog',p,0,0,0,s,-.48);
        if(shared)return shared;
        const g=group(p);size(g,s);
        ball(g,0,.31,0,.46,.32,.48,'#76aa48');ball(g,.02,.35,.24,.36,.23,.31,'#d1d48a');
        ball(g,0,.51,.16,.46,.29,.35,'#8eba53');
        for(const sign of [-1,1]){
          ball(g,sign*.28,.71,.20,.17,.18,.16,'#9fc45d');
          ball(g,sign*.28,.74,.33,.12,.13,.064,'#f6d681');eye(g,sign*.28,.74,.38,.079);
          ball(g,sign*.39,.18,-.13,.24,.16,.34,'#639c48');ball(g,sign*.36,.085,.25,.13,.064,.22,'#96b85a');
        }
        return g;
      }
      function fish(p,kind='fish',s=1){
        const g=group(p);size(g,s);
        const orange=kind==='clownfish';const skin=orange?'#f49549':'#66b9bc';
        ball(g,.02,.31,0,.46,.26,.17,skin);
        const tail=shape(g,'leaf',-.45,.32,0,.22,.28,.09,orange?'#e07d43':'#55a0a7');tail.rotation.z=.15;
        if(orange)for(const xx of [-.21,.20])ball(g,xx,.31,.017,.078,.226,.176,'#fff1cc');
        ball(g,.02,.30,.15,.13,.04,.09,'#dea05a');eye(g,.27,.37,.145,.058);return g;
      }
      function winged(p,kind) {
        const g=group(p);
        if(kind==='dragonflies'){
          for(let k=0;k<3;k++){
            const a=group(g,(k-1)*.33,.72+(k%2)*.34,k%2*.25);
            ball(a,0,0,0,.25,.043,.047,'#46888a');ball(a,.19,.01,0,.085,.07,.075,'#476e61');
            for(const side of [-1,1])for(const xx of [-.07,.075]) {
              const w=ball(a,xx,.025,side*.15,.085,.021,.19,'#cceacc');w.rotation.y=side*(xx<0?.65:-.52);
            }
            animations.push(t=>{a.rotation.y=-.3+.22*Math.sin(t*2+k);a.position.y=.74+(k%2)*.32+.1*Math.sin(t*2.8+k);});
          }
        }else{
          ball(g,0,.24,0,.34,.14,.16,'#88ac41');ball(g,.28,.37,.01,.16,.17,.15,'#a9c34e');eye(g,.34,.40,.13,.045);
          for(const sign of [-1,1]){
            rod(g,[-.12,.27,sign*.13],[-.42,.46,sign*.22],.055,'#749438');
            rod(g,[-.42,.46,sign*.22],[-.27,.05,sign*.28],.034,'#657f37');
            rod(g,[.16,.23,sign*.1],[.27,.04,sign*.21],.029,'#778d43');
            rod(g,[.33,.44,sign*.05],[.48,.68,sign*.14],.015,'#606e43');
          }
        }
        return g;
      }
      function rodent(p,kind) {
        const squirrel=kind==='squirrel',g=group(p),color=squirrel?'#b77645':'#9d8d77';
        ball(g,0,.28,0,.34,.28,.23,color);ball(g,.25,.44,.04,.24,.22,.20,color);
        for(const sign of [-1,1]){ball(g,.15,.62,sign*.14,.105,.122,.07,color);ball(g,.17,.64,sign*.18,.064,.074,.039,'#dcaa91');}
        ball(g,.44,.39,.05,.135,.10,.12,'#d6b58b');ball(g,.53,.43,.07,.047,.044,.045,'#655249');
        eye(g,.31,.48,.21,.053);
        if(squirrel){ball(g,-.32,.46,-.06,.21,.43,.17,'#bd7c4d');ball(g,-.37,.72,-.05,.16,.23,.15,'#cd9160');}
        else {rod(g,[-.29,.18,0],[-.52,.20,.12],.026,'#bc9a89');rod(g,[-.52,.20,.12],[-.68,.30,.17],.02,'#bc9a89');}
        for(const xx of [-.14,.24])for(const zz of [-.12,.12])ball(g,xx,.08,zz,.10,.06,.07,'#ad8e74');
        return g;
      }
      function woodlandBird(p,kind) {
        if(kind==='songbird'){const shared=common('bird',p,0,0,0,.93,-.45);if(shared)return shared;}
        const g=group(p),owl=kind==='owl',dodo=kind==='dodo',macaw=kind==='macaw';
        const color=owl?'#93734a':dodo?'#929a9c':macaw?'#ce5f4c':'#7fb4b6';
        ball(g,0,.46,0,.32,.41,.26,color);ball(g,.14,.81,.015,owl?.33:.24,owl?.26:.24,.23,color);
        for(const sign of [-1,1]){
          const wing=ball(g,-.06,.50,sign*.22,.27,.24,.074,macaw?'#3f929b':owl?'#795e46':dodo?'#788991':'#669da2');wing.rotation.z=-.4;
          rod(g,[.06,.22,sign*.13],[.06,.06,sign*.13],.029,'#cb9955');ball(g,.12,.045,sign*.13,.11,.034,.062,'#ca9957');
        }
        if(owl){
          for(const side of [-1,1]){
            ball(g,.19+side*.14,.85,.19,.135,.129,.062,'#e0c492');
            eye(g,.18+side*.14,.85,.237,.067);
            const ear=cone(g,.09+side*.18,1.02,.02,.09,.25,.09,'#806047');ear.rotation.z=side*-.25;
          }
        }else eye(g,.23,.85,.207,.052);
        const beak=cone(g,dodo?.40:.31,.76,.14,dodo?.105:.07,dodo?.36:.19,.09,dodo?'#ddb277':'#eebb66');beak.rotation.z=-1.23;
        const tail=ball(g,-.32,.39,0,macaw?.44:.23,macaw?.095:.15,.14,macaw?'#437d91':dodo?'#ede1ba':color);tail.rotation.z=macaw?.6:.27;
        return g;
      }
      function mammal(p,kind) {
        const g=group(p),bear=kind==='bear',seal=kind==='seal',whale=kind==='whale';
        const c=bear?'#f2edce':seal?'#95aab4':whale?'#537f9a':'#e4ae74';
        if(seal||whale){
          const s=whale?1.36:1;size(g,s);
          ball(g,0,.32,0,.58,.29,.27,c);ball(g,.39,.41,.015,.30,.26,.24,c);
          ball(g,.45,.31,.13,.25,.14,.15,whale?'#9db8c3':'#c3c6bb');eye(g,.44,.47,.231,.052);
          for(const side of [-1,1]){const fl=ball(g,0,.24,side*.25,.19,.052,.17,c);fl.rotation.y=side*-.5;}
          const end=ball(g,-.54,.25,-.02,.29,.15,.13,c);end.rotation.z=-.25;
          for(const side of [-1,1]){const fl=ball(g,-.75,.29,side*.13,.12,.059,.21,c);fl.rotation.y=side*.58;}
          if(whale)cone(g,-.10,.59,-.02,.065,.21,.085,'#507e94');else ball(g,.62,.40,.08,.055,.045,.055,'#4c6973');
        }else{
          ball(g,0,.41,0,.47,.32,.27,c);ball(g,.36,.64,.02,.275,.26,.235,c);
          ball(g,.56,.55,.04,.21,.12,.14,bear?'#e4dfc1':'#fae1a9');ball(g,.71,.59,.07,.051,.048,.050,'#414b48');eye(g,.45,.69,.217,.053);
          for(const sign of [-1,1]){
            if(bear)ball(g,.25,.84,sign*.14,.091,.095,.078,c);
            else{const ear=cone(g,.24,.98,sign*.14,.15,.46,.11,c);ear.rotation.z=.12;cone(g,.28,.995,sign*.17,.095,.28,.075,'#ce957c');}
            for(const xx of [-.24,.24]){ball(g,xx,.20,sign*.16,.118,.204,.10,c);ball(g,xx+.04,.078,sign*.16,.145,.083,.105,c);}
          }
          if(!bear){const tail=ball(g,-.44,.33,0,.31,.12,.13,'#c98d5c');tail.rotation.z=.2;ball(g,-.66,.28,0,.13,.105,.10,'#eee1af');}
        }
        return g;
      }
      function lizard(p){
        const g=group(p);ball(g,0,.16,0,.38,.12,.18,'#90ae63');ball(g,.32,.24,0,.2,.16,.19,'#a1bb70');eye(g,.37,.29,.15,.045);
        rod(g,[-.33,.17,0],[-.79,.07,-.1],.093,'#8fa96a');rod(g,[-.79,.07,-.1],[-.99,.1,-.04],.043,'#8fa96a');
        for(const x of [-.18,.19])for(const z of [-.16,.16]){rod(g,[x,.16,z*.5],[x-.10,.055,z*1.6],.035,'#859e65');ball(g,x-.04,.039,z*1.65,.076,.023,.048,'#9bae6b');}
        return g;
      }
      function smallShell(p,color='#e1b285'){
        const g=group(p);ball(g,0,.18,0,.34,.23,.20,color);
        for(let i=0;i<7;i++){const a=(i-3)*.30;rod(g,[0,.06,.13],[.30*Math.sin(a),.2+.19*Math.cos(a),.11],.022,'#f6d6ab');}
        return g;
      }
      function cactus(p,x=0,y=0,z=0,s=1){
        const g=group(p,x,y,z);size(g,s);
        ball(g,0,.56,0,.19,.58,.18,'#65a27a');
        for(const sign of [-1,1]){
          const h=sign===1?.45:.65;rod(g,[0,h,0],[sign*.27,h-.05,0],.09,'#74ad7b');
          ball(g,sign*.27,h+.12,0,.089,.19,.085,'#75aa7c');
        }
        for(let i=0;i<4;i++)ball(g,.07,.3+i*.17,.15,.023,.031,.02,'#d8d5a0');
        ball(g,.02,1.08,0,.078,.07,.068,'#ee936f');return g;
      }
      function shoreline(){
        patch(root,0,-.06,0,5.12,2.69,.54,'#70c6c4','#559d9d',.065);
        patch(root,-.4,.08,-1.10,4.58,1.63,.28,'#b8ca82','#ab9670',.13);
        patch(root,-3.0,.15,.34,1.71,1.29,.26,'#89b96f','#b6a37b');
        patch(root,3.46,.14,-.30,1.23,1.55,.25,'#91bd71','#b6a37b');
      }
      function forestRow(style){
        const row=[[-3.93,-.75,.83],[-3.23,-1.33,1.26],[-2.55,-1.91,.88],[-1.67,-1.44,1.08],[-.77,-1.98,.72],[.50,-1.77,.88],[1.83,-1.95,1.03],[2.73,-1.60,1.25],[3.75,-.93,.78]];
        for(const [i,[x,z,s]] of row.entries()){
          const name=style==='mixed'?(['round','pine','pine','round','pine','round','pine','pine','round'][i]):style;tree(root,x,.09,z,s*(theme==='woods'||theme==='jungle'?1.20:.88),name);
        }
      }
      function walkFauna(model,t,rangeX=0){
        const x=model.position.x,y=model.position.y,z=model.position.z,phase=random()*6;
        animations.push(time=>{
          const u=(time*t+phase)%6.283;
          model.position.x=x+Math.sin(u)*rangeX;model.position.z=z+.05*Math.cos(u);
          model.position.y=y+.068*Math.max(0,Math.sin(u*2));model.rotation.z=.026*Math.sin(u*2);
        });
      }
      function ripples(x,z,w=.43) {
        const p=group(root,x,-.018,z);
        const geo=new T.TorusGeometry(w,.012,5,34,Math.PI*1.72);const ring=mesh(p,geo,material('#c8e9da'));
        ring.rotation.x=-Math.PI/2;ring.scale.y=.56;
        return p;
      }
      function meadow(){
        patch(root,0,-.12,0,5.06,2.55,.60,'#ad966b','#946f54',.065);
        patch(root,0,.025,0,5.04,2.54,.18,'#a7c576','#779a60',.062);
        patch(root,.20,.075,-1.31,3.64,1.18,.16,'#97bc6c','#739958');
        forestRow('mixed');
        for(let i=0;i<11;i++){
          const x=range(-4.2,4.1),z=pick([range(-1.5,-1.05),range(1.5,1.8)]);
          grass(root,x,.035,z,range(.6,1.05));if(i%3===0)flowers(root,x+.3,.032,z,.95);
        }
        stones(root,3.83,.08,-.32,.9);stones(root,-4,.06,.46,.8);
      }
      function stream(p,points,w,color){
        const verts=[];
        for(let i=0;i<points.length-1;i++){
          const [x,y,z]=points[i],[xx,yy,zz]=points[i+1];
          verts.push(x-w,y,z,x+w,y,z,xx-w,yy,zz,x+w,y,z,xx+w,yy,zz,xx-w,yy,zz);
        }
        const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
        return mesh(p,geo,material(color,{side:T.DoubleSide,roughness:.55}));
      }
      function pond(){
        shoreline();forestRow('mixed');
        // Water comes down over a mossy ledge and through the bank into the frog pond.
        for(const [xx,zz,s] of [[.47,-1.01,.86],[.97,-1.13,1.1],[1.50,-1.0,.95],[1.76,-.61,.62]]){
          const rock=peb(root,xx,.38*s,zz,.60*s,.58*s,.49*s,'#819988');rock.rotation.y=xx;
          peb(root,xx-.02,.77*s,zz-.04,.49*s,.12*s,.38*s,'#81a969');
        }
        const falls=[[.96,.89,-1.08],[.97,.91,-.81],[.98,.80,-.62],[.99,.31,-.56],[1.01,.17,-.38],[1.14,.14,-.14],[1.03,.106,.09],[.87,.039,.29]];
        stream(root,falls,.22,'#6ebbc2');
        for(const dx of [-.115,.055])stream(root,falls.slice(1,5).map(([x,y,z])=>[x+dx,y+.012,z+.015]),.027,'#cff0df');
        for(let i=0;i<6;i++)ball(root,range(.76,1.24),.16,range(-.38,-.13),.072,.040,.076,'#c7e6d5');
        for(const [xx,zz,s] of [[-3.18,.18,.94],[1.84,-.41,.82],[-1.61,-.97,.74]])flowers(root,xx,.16,zz,s);
        for(const [x,z,s] of [[-3.69,.67,.8],[-2.93,-.7,.9],[2.95,-1.09,.9],[3.75,.40,1.05],[-1.53,-1.18,.84]])grass(root,x,.14,z,s,true);
        for(const [x,z] of [[-3.48,1.10],[-2.74,.88],[2.9,.70],[3.85,.23],[-1.22,-.76]])stones(root,x,.045,z,.86);
        const pad=lily(root,-.34,-.008,-.17,.49,true);
        lily(root,-1.47,-.01,.17,.32);lily(root,2.58,-.01,1.06,.29,true);
        for(const [x,z,r] of [[-1.53,.72,.37],[-.77,1.67,.41],[.63,.09,.44],[3.26,1.25,.28]])ripples(x,z,r);
        if(key==='habitat'){
          const f=frog(group(root,-.40,.08,-.33),1.18);walkFauna(f,1.38);
          const fly=winged(root,'dragonflies');fly.scale.setScalar(.64);fly.position.set(-1.43,.30,-.55);
        }
        animations.push(t=>{pad.rotation.y=.1*Math.sin(t*.62);});
      }
      function beach(){
        patch(root,0,-.092,0,5.19,2.60,.49,'#78c9c6','#579896',.055);
        patch(root,-.38,.035,-.44,4.89,2.02,.30,'#e9d19c','#c7a475',.08);
        patch(root,-.71,.08,-1.15,3.81,1.32,.20,'#e0cf91','#b79c6b',.09);
        for(const [x,z,s] of [[-3.55,-.81,1.07],[-2.80,-1.48,1.24],[2.21,-1.62,1.08],[3.17,-1.05,1.15]])tree(root,x,.09,z,s,'palm');
        for(const [x,z] of [[-3.86,.38],[-1.75,-1.24],[1.52,-1.31],[3.23,.68]])grass(root,x,.09,z,.72);
        stones(root,-3.45,.1,1.01,.85);stones(root,3.55,.06,.63,.75);
        for(let i=0;i<7;i++)ripples(-3.9+i*1.15,1.67+Math.sin(i*1.8)*.22,range(.17,.35));
        if(key==='endangered'){
          const turtle=common('turtle',root,-1.10,.07,-.42,1.04,-.65);
          if(turtle)walkFauna(turtle,.63,.10);
          const nest=group(root,-2.26,.09,.72);
          for(let k=0;k<5;k++)ball(nest,Math.cos(k*2)*.20,.08,Math.sin(k*2)*.15,.09,.085,.076,'#f5eac5');
        }
      }
      function forest(){
        meadow();
        for(const [x,z,s] of [[-3.96,.50,1.15],[-3.24,-.59,1.54],[.06,-.97,1.37],[2.89,-.55,1.5],[3.84,.16,1.09]]){
          tree(root,x,.08,z,s,theme==='jungle'?'jungle':'round');
        }
        for(let i=0;i<11;i++){
          const x=range(-3.85,3.8),z=range(-1.28,1.25);
          if(Math.abs(x)<1&&z>.10)continue;
          if(theme==='jungle'){
            const a=range(0,6.28);leaf(root,x,.44,z,.7*Math.cos(a),.45,.7*Math.sin(a),range(.31,.56),.145,'#549d61');
          }else{
            const twig=peb(root,x,.055,z,.12,.035,.089,pick(['#b77f4d','#c29453','#bc9e58']));twig.rotation.y=range(0,6);
          }
        }
        const log=group(root,.52,.045,.89);rod(log,[-.55,.15,0],[.35,.18,-.19],.14,'#a17851');
        if(theme==='jungle') {
          for(let i=0;i<4;i++)rod(root,[-2+i*1.17,2.01,-1.60],[-1.86+i*1.17,1.38,-1.39],.025,'#76a35e');
        }
      }
      function desert(){
        patch(root,0,-.12,0,5.04,2.55,.54,'#d5ab72','#ad7f5d',.065);
        patch(root,0,.035,0,5.00,2.53,.18,'#e5c183','#ce9d68',.065);
        for(const [x,z,s] of [[-3.66,-1.02,.8],[-2.91,-1.39,1.13],[2.45,-1.33,.87],[3.33,-.99,1.24]]){
          const m=group(root,x,.04,z);size(m,s);peb(m,0,.45,0,.65,.55,.54,'#b7805b');peb(m,.05,.91,-.03,.43,.40,.36,'#cd9569');
          box(m,.04,.87,-.02,.70,.10,.63,'#dcab77');
        }
        for(const [x,z,s] of [[-3.74,.19,.82],[-1.72,-1.16,.66],[3.52,.13,.8],[1.61,-.93,.62]])cactus(root,x,.04,z,s);
        for(let k=0;k<6;k++) grass(root,range(-3.6,3.6),.04,range(-.95,1.6),range(.4,.64));
      }
      function ice(){
        patch(root,0,-.12,0,5.18,2.72,.44,'#70bacc','#5689a6',.06);
        for(const [x,z,rx,rz] of [[-1.61,-.75,2.65,1.48],[2.85,-.55,1.64,1.67],[.15,.86,1.13,.92],[-3.30,1.26,.63,.36],[2.0,1.48,.46,.27]]){
          patch(root,x,.07,z,rx,rz,.31,'#d7ebed','#9cc8d7',.14);
          patch(root,x-.02,.14,z-.01,rx*.94,rz*.94,.075,'#f0f1e5','#d6e5de',.10);
        }
        for(const [x,z,s] of [[-3.3,-1.45,.85],[-2.41,-1.55,1.05],[1.96,-1.42,.72],[3.16,-1.40,.94]])ridge(root,x,.12,z,s,'#accfd5',true);
        for(const x of [-2.7,-1.5,1.28,3.13])ripples(x,1.42,.28);
      }
      function coral(p,x,y,z,s,c){
        const g=group(p,x,y,z);size(g,s);
        for(let i=0;i<5;i++){const a=2*Math.PI*i/5;
          const xx=Math.cos(a)*.34,zz=Math.sin(a)*.28,h=range(.32,.62);
          rod(g,[0,0,0],[xx,h*.57,zz],.058,c);rod(g,[xx,h*.57,zz],[xx+.03,h,zz],.052,c);
          rod(g,[xx*.65,h*.38,zz*.65],[xx*.70,h*.77,zz*.54],.041,c);
        }
      }
      function reef(){
        patch(root,0,-.12,0,5.04,2.60,.55,'#82cac7','#5e9d9e',.065);
        patch(root,-2.15,.04,-.16,2.25,1.71,.23,'#b7cba1','#88a89a',.17);
        patch(root,2.66,.06,-.72,1.7,1.38,.18,'#bdd3aa','#8faea0',.16);
        for(const [x,z,s] of [[-3.44,-.33,1.15],[-1.89,-1.24,1.2],[2.64,-.78,1.23],[3.43,-.22,.92],[-2.95,.84,.78]]){
          stones(root,x,.07,z,s*1.3);coral(root,x+.22,.10,z,s,pick(['#d99472','#daaa88','#c18487']));
          for(let i=0;i<3;i++){const xx=range(-.3,.3);leaf(root,x+xx,.45,z+.21,xx,.7,range(-.3,.3),.55,.09,'#64ab82');}
        }
        for(let i=0;i<8;i++){
          const dot=ball(root,range(-3.6,3.6),range(.27,1.4),range(-1.1,1.4),.045,.047,.045,'#bce7de');
          const y=dot.position.y;animations.push(t=>dot.position.y=y+.14*Math.sin(t*1.6+i));
        }
      }
      function geology(){
        if(theme==='earth'){
          // A hemisphere backed by three concentric cut faces makes the thin crust,
          // rocky mantle and central metal core visible at the same time.
          const cross=group(root,-.47,1.68,-.15);cross.rotation.y=-.51;cutaway=cross;
          mesh(cross,new T.SphereGeometry(1.82,40,22,Math.PI,Math.PI),material('#639ca5',{side:T.DoubleSide}));
          // Project small land patches onto the outside of the globe, behind its flat cut face.
          function landPatch(lon,lat,rx,ry){
            const geo=new T.BufferGeometry(),verts=[];
            const point=(x,y)=>{const a=x*Math.PI/180,b=y*Math.PI/180;return [1.831*Math.cos(b)*Math.sin(a),1.831*Math.sin(b),1.831*Math.cos(b)*Math.cos(a)];};
            const center=point(lon,lat),edge=[];
            for(let i=0;i<14;i++){const a=i*Math.PI*2/14;edge.push(point(lon+rx*Math.cos(a)*range(.74,1.07),lat+ry*Math.sin(a)*range(.73,1.10)));}
            for(let i=0;i<14;i++)verts.push(...center,...edge[i],...edge[(i+1)%14]);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
            mesh(cross,geo,material('#91b579',{side:T.DoubleSide}));
          }
          for(const [a,b,x,y] of [[117,43,22,24],[129,-19,23,34],[164,21,21,19],[-120,15,16,23],[-151,40,19,17]])landPatch(a,b,x,y);
          const face=(r,depth,c)=>mesh(cross,new T.CircleGeometry(r,64),material(c,{side:T.DoubleSide}),0,0,depth);
          face(1.82,.004,'#87926f');face(1.74,.012,'#c38155');face(1.47,.019,'#dc9960');face(.92,.026,'#e4ac5c');face(.62,.033,'#f1c36b');
          for(let i=0;i<13;i++){
            const a=i*Math.PI*2/13,r=1.54;const dash=peb(cross,r*Math.cos(a),r*Math.sin(a),.044,.085,.028,.022,'#ba784d');dash.rotation.z=a+Math.PI/2;
          }
          // Mountain ridge on the surface keeps the section readable as a world.
          ridge(cross,-.46,1.70,-.46,.36,'#839b7b',true);ridge(cross,.0,1.77,-.39,.28,'#93a67d',true);
          for(const x of [-.91,.73])tree(cross,x,1.50,-.28,.26,'pine');
          patch(root,-.26,-.26,.04,3.34,1.69,.32,'#abbaa6','#8ea194',.10);
          for(const [x,z] of [[-2.55,.7],[-1.91,1.13],[2.09,-.73],[2.7,-.42]])stones(root,x,-.22,z,.9);
          return;
        }
        patch(root,0,-.18,0,4.95,2.52,.51,'#a58b68','#976e58',.07);
        patch(root,0,-.04,0,4.98,2.57,.20,'#bea078','#b08566',.07);
        patch(root,0,.05,0,5.0,2.55,.14,theme==='dig'?'#c6ab82':'#a6bc7d','#a89069',.07);
        for(const [x,z,s] of [[-3.18,-1.02,.9],[-2.09,-1.44,1.22],[-.92,-1.53,.80],[1.14,-1.54,.89],[2.46,-1.42,1.14],[3.52,-.80,.71]])ridge(root,x,.045,z,s,theme==='dig'?'#ae9c7b':'#8eaa90',true);
        for(const [x,z] of [[-3.5,.65],[.4,-.67],[3.48,.69]])stones(root,x,.06,z,.96);
        if(theme==='mountains')for(const [x,z] of [[-2.88,-.44],[1.91,-.68],[3.74,-.18],[-3.75,-.72]])tree(root,x,.05,z,.49,'pine');
        else{
          const trench=group(root,-.34,.065,.13);
          patch(trench,0,0,0,1.6,.68,.11,'#b99067','#976f52',.15);
          for(const [x,z] of [[-2.05,.07],[-1.76,-.22],[1.32,.35],[1.14,-.14]])box(trench,x,.15,z,.09,.31,.09,'#a77748');
        }
      }

      if(theme==='pond')pond();else if(theme==='meadow')meadow();else if(theme==='beach')beach();
      else if(theme==='woods'||theme==='jungle')forest();else if(theme==='desert')desert();
      else if(theme==='ice')ice();else if(theme==='reef')reef();else geology();
      if(theme!=='earth'){
        // Puffs at the edge of the vista frame the distant tree line and peaks.
        for(const [xx,yy,zz,s] of [[-5.15,1.82,-2.82,.62],[3.63,2.41,-3.11,.72]]){
          const puff=group(root,xx,yy,zz);size(puff,s);
          for(const [x,y,rx,ry] of [[-.48,0,.47,.19],[-.16,.13,.43,.29],[.18,.04,.50,.23],[.57,0,.32,.15]])
            ball(puff,x,y,0,rx,ry,.24,'#f6f6e8');
        }
      }
      let anchors=[[-2.35,.10,.57],[-.04,.10,.90],[2.15,.10,.56]];
      const before=[];
      if(key==='food web')anchors=[[-2.74,.09,.73],[-.78,.13,-.40],[.39,.10,1.15],[2.82,.15,.15]];
      if(theme==='pond')anchors=key==='habitat'?[[-2.30,.10,.65],[.24,.012,1.0],[2.62,.11,.38]]:[[-2.12,.0,1.10],[.16,.0,.68],[2.78,.15,.16]];
      if(theme==='reef')anchors=[[-2.68,.44,.64],[-.25,.37,.76],[2.22,.18,.48]];
      if(theme==='ice')anchors=[[-2.30,.02,.95],[.1,.16,.80],[2.74,.15,.0]];
      if(key==='landform')anchors=[[-2.14,.12,.40],[-.15,.10,1.03],[2.43,.09,.65]];
      if(theme==='woods'||theme==='jungle'){
        const tropical=theme==='jungle';
        tree(root,-2.51,.08,-.16,.93,tropical?'jungle':'round');
        tree(root,.18,.08,-.19,.93,tropical?'jungle':'round');
        rod(root,[-2.48,.98,-.12],[-2.25,1.51,.43],.073,'#94724f');
        anchors=[[-2.25,1.50,.43],[.28,tropical?.96:.59,.14],[2.12,.12,1.02]];
        if(tropical)leaf(root,.26,.94,.07,.61,.14,.80,.61,.23,'#71ac65');
        else{
          const nest=group(root,-2.25,1.50,.43);
          disk(nest,0,0,0,.27,.09,.22,'#916d47');
          for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const t=box(nest,Math.cos(a)*.16,.053,Math.sin(a)*.14,.24,.026,.046,'#b48d5b');t.rotation.y=-a;}
          ball(root,.26,.59,.021,.14,.191,.08,'#5d5143');
        }
      }
      if(theme==='earth'){
        root.updateWorldMatrix(true,true);
        anchors=[[-1.51,.97,.11],[.77,.83,.11],[.06,.04,.13]].map(v=>cutaway.localToWorld(new T.Vector3(...v)).toArray());
      }
      if(key==='endangered'){
        anchors=[[-2.26,.10,.72],[.06,.09,1.02],[2.48,.13,.34]];
        const litter=group(root,.06,.105,1.02);
        for(let i=0;i<4;i++){
          const part=box(litter,range(-.30,.3),.04,range(-.2,.2),.15,.07,.07,i%2?'#dc9d83':'#a6bdd1');part.rotation.y=range(0,6);
        }
        before.push([1,litter]);
        const lamp=group(root,2.48,.10,.34);rod(lamp,[0,0,0],[0,.89,0],.047,'#896d56');
        lamp.rotation.y=.4;box(lamp,0,.93,0,.28,.052,.21,'#6d796c');
        const glow=ball(lamp,0,.84,0,.12,.106,.093,material('#ffdf76',{emissive:'#ffbd49',emissiveIntensity:.70}));before.push([2,glow]);
      }
      if(key==='extinct'){
        // These are the island's live birds. The last event leaves the field journal.
        for(let k=0;k<3;k++){
          const bird=woodlandBird(root,'dodo');bird.position.set(-1.18+k,.1,-.36+(k%2)*.21);bird.scale.setScalar(.83);
          walkFauna(bird,.76,.06);before.push([k===2?2:1,bird]);
        }
      }

      function addObject(g,id,index) {
        let actor=null;
        if(id==='frog'||id==='tree frog') {actor=frog(g,id==='tree frog'?.73:1.17);walkFauna(actor,1.75);}
        else if(id==='dragonflies'||id==='hopper'){actor=winged(g,id);if(id==='hopper')walkFauna(actor,2.15);}
        else if(id==='reeds') grass(g,0,0,0,1.46,true);
        else if(id==='water'){
          for(const [dx,dz,r] of [[-.18,0,.58],[.26,-.24,.32]]){const m=mesh(g,new T.TorusGeometry(r,.025,6,32,Math.PI*1.82),material('#d8f3e3'),dx,.044,dz);m.rotation.x=-Math.PI/2;m.scale.y=.71;}
          for(let i=0;i<4;i++){const a=i*2;const drop=ball(g,Math.sin(a)*.17,.24,Math.cos(a)*.12,.056,.104,.056,'#8bdbdc');animations.push(t=>drop.position.y=.15+.19*(.5+.5*Math.sin(t*3+i)));}
        }else if(id==='lilies'){lily(g,-.06,.035,0,.55,true);lily(g,.43,.027,-.19,.26);}
        else if(id==='tadpoles'){
          for(let i=0;i<3;i++){const tad=group(g,(i-1)*.28,.055,(i%2)*.16);ball(tad,0,0,0,.16,.09,.11,'#526d54');
            const tail=shape(tad,'leaf',-.18,.023,0,.17,.035,.066,'#70856d');eye(tad,.09,.05,.07,.028);
            animations.push(t=>{tail.rotation.y=.51*Math.sin(t*4.4+i);tad.rotation.y=.35*Math.sin(t+i);});}
        }else if(id==='grass'){for(const [x,z,s] of [[0,0,1.21],[-.26,.15,.9],[.26,.08,1.03]])grass(g,x,.01,z,s);}
        else if(id==='mouse'||id==='squirrel'){actor=rodent(g,id);walkFauna(actor,1.04);}
        else if(['owl','macaw','songbird'].includes(id)){actor=woodlandBird(g,id);const h=actor.position.y;animations.push(t=>{actor.position.y=h+.035*Math.sin(2*t);actor.rotation.y=-.17+.10*Math.sin(t);});}
        else if(id==='worm'){
          for(let i=0;i<10;i++){const xx=(i-5)*.08;ball(g,xx,.095+Math.sin(i*.7)*.06,.1*Math.sin(i*.6),.087,.070,.075,i%2?'#bf8f7a':'#d6a18a');}
        }else if(id==='fungus'){
          for(const [x,z,s] of [[0,0,1.12],[-.28,.1,.68],[.23,.2,.54]]){const m=group(g,x,0,z);size(m,s);
            disk(m,0,.21,0,.093,.42,.085,'#e5d6aa');ball(m,0,.44,0,.265,.17,.235,'#d8866c');
            for(const [xx,zz] of [[-.10,.07],[.08,-.04],[.11,.09]])ball(m,xx,.57,zz,.039,.023,.034,'#f3e5bf');}
        }else if(id==='cactus')cactus(g,0,0,0,1.19);
        else if(id==='fennec'||id==='bear'||id==='seal'||id==='whale') {
          actor=mammal(g,id);if(id==='bear')size(actor,1.17);walkFauna(actor,id==='whale'?.7:1.05,id==='whale'?.14:.024);
        }else if(id==='lizard'){actor=lizard(g);walkFauna(actor,.95,.075);}
        else if(id==='fish'||id==='clownfish'){
          actor=fish(g,id,1.21);const phase=random()*6;animations.push(t=>{actor.position.x=.18*Math.sin(t+phase);actor.rotation.y=-.25+.23*Math.sin(t*1.8+phase);});
        }else if(id==='plankton'){
          for(let i=0;i<7;i++){const d=group(g,range(-.42,.42),range(.16,.70),range(-.22,.22));ball(d,0,0,0,.071,.095,.066,'#bacc65');
            for(let k=0;k<3;k++)rod(d,[0,0,0],[.13*Math.cos(k*2),.1,.13*Math.sin(k*2)],.011,'#7bad70');}
        }else if(id==='barrier'){
          for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;
            const x=.56*Math.cos(a),z=.43*Math.sin(a),xx=.56*Math.cos(b),zz=.43*Math.sin(b);
            rod(g,[x,0,z],[x,.33,z],.042,'#9a7954');rod(g,[x,.24,z],[xx,.24,zz],.020,'#d9b781');}
          box(g,.49,.31,.23,.26,.17,.042,'#ecc87f');
        }else if(id==='bin'){box(g,0,.34,0,.50,.62,.42,'#5a9c89');box(g,0,.67,0,.55,.09,.48,'#477e70');box(g,0,.39,.215,.20,.10,.012,'#d5e6bd');}
        else if(id==='dark lamp'){box(g,0,.84,.0,.17,.18,.16,'#63716b');}
        else if(id==='flock'||id==='one dodo'){
          const count=id==='flock'?3:1;for(let i=0;i<count;i++){const b=woodlandBird(g,'dodo');b.scale.setScalar(count===3?.65:1);b.position.set((i-(count-1)/2)*.41,0,(i%2)*.14);}
          before.push([2,g]);
        }else if(id==='book'){
          const s=group(g);s.rotation.x=-.26;box(s,0,.29,0,.89,.11,.59,'#7e5f47');
          for(const sign of [-1,1]){const pg=box(s,sign*.196,.37,0,.39,.075,.55,'#f1dcac');pg.rotation.z=sign*.115;
            for(let i=0;i<3;i++)box(s,sign*.20,.417,-.12+i*.11,.23,.012,.015,'#bb9c77');}
        }else if(id==='shell'){smallShell(g);}
        else if(id==='sediment'||id==='fossil'){
          peb(g,0,.19,0,.53,.22,.36,id==='sediment'?'#b4916c':'#a08e72');
          if(id==='sediment'){const s=smallShell(g,'#c49d77');s.scale.setScalar(.76);s.position.y=.09;peb(g,.12,.28,.13,.36,.106,.20,'#bc9770');}
          else{const s=smallShell(g,'#e0c39b');s.scale.setScalar(.85);s.position.set(-.04,.22,.16);s.rotation.x=-.28;}
        }else if(id==='peak'){ridge(g,0,0,0,.75,'#89a28b',true);}
        else if(id==='valley'){
          ridge(g,-.40,0,-.04,.37,'#8fac86');ridge(g,.42,0,-.04,.44,'#8fa885');
          const path=box(g,0,.036,.16,.11,.034,.69,'#88c4bd');path.rotation.y=-.14;
        }else if(id==='plain')patch(g,0,.038,0,.79,.56,.07,'#b8ca71','#9ca86b',.05);
        else if(['crust','mantle','core'].includes(id)){
          // A probe and illuminated pin locate the submitted sample on the exposed layer.
          const c=['#b6d69a','#efb782','#ffd37b'][index];
          ball(g,0,0,.10,.13,.13,.11,c);rod(g,[0,0,.12],[.23,.15,.43],.030,'#507477');
          const probe=box(g,.26,.20,.44,.20,.15,.17,'#709594');
          box(probe,0,.025,.089,.117,.074,.013,c);
        }
      }
      // Bundle fixed foliage into GPU instances. Keep every task item independent for touch and animation.
      function batchFoliage(){
        const groups=new Map();
        root.updateWorldMatrix(true,true);
        const inverse=root.matrixWorld.clone().invert();
        root.traverse(parent=>{
          if(!parent.userData.fixedFoliage)return;
          for(const part of parent.children){
            if(!part.isMesh||Array.isArray(part.material))continue;
            const id=part.geometry.uuid+'|'+part.material.uuid;
            if(!groups.has(id))groups.set(id,[]);
            groups.get(id).push(part);
          }
        });
        for(const parts of groups.values()){
          if(parts.length<4)continue;
          const first=parts[0],instanced=new T.InstancedMesh(first.geometry,first.material,parts.length);
          instanced.renderOrder=first.renderOrder;
          parts.forEach((part,i)=>{
            instanced.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,part.matrixWorld));
            part.removeFromParent();
          });
          instanced.computeBoundingSphere();root.add(instanced);batches.push(instanced);
        }
      }
      batchFoliage();
      function badgeTexture(text,solved) {
        const c=document.createElement('canvas');c.width=128;c.height=128;
        const p=c.getContext('2d');p.beginPath();p.arc(64,64,52,0,Math.PI*2);
        p.fillStyle=solved?'#317a66':'#fff0be';p.fill();p.lineWidth=8;p.strokeStyle='#365756';p.stroke();
        p.fillStyle=solved?'#ffffff':'#304c4b';p.font='bold 61px system-ui,sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(text,64,66);
        const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);return texture;
      }
      const solvedIcon=badgeTexture('✓',true);
      const occupied=occupants[key];
      anchors.forEach(([x,y,z],i)=>{
        const home=group(root,x,y,z);
        const thing=group(home);addObject(thing,occupied[i],i);
        const board=theme==='earth';
        const ringMat=material('#deb65c',{transparent:true,opacity:.92,roughness:.7});
        const ring=mesh(home,new T.TorusGeometry(board?.20:.42,.023,5,30),ringMat,0,board?0:.043,board?.11:0);
        if(!board)ring.rotation.x=-Math.PI/2;
        const face=badgeTexture(String(i+1),false);
        const spriteMat=new T.SpriteMaterial({map:face,transparent:true,depthTest:false,depthWrite:false});
        const sign=new T.Sprite(spriteMat);
        sign.position.set(board?.37:.25,board?.23:.38,board?.22:.42);size(sign,board?.39:.48,board?.39:.48,1);sign.renderOrder=6;home.add(sign);
        const hit=shape(home,'smooth',0,board?.04:.30,board?.18:.05,board?.36:.57,board?.39:.65,board?.32:.53,
          material('#ffffff',{visible:false}));hit.userData.scienceSlot=i;sign.userData.scienceSlot=i;thing.userData.scienceSlot=i;
        slots.push({thing,sign,face,ring,phase:0,placed:false});
      });
      // Rotate the model around its base so the markers stay attached to their places.
      const maxAngle=(theme==='earth'?24:32)*Math.PI/180;
      const {canvas}=ctx;
      let angle=0,drag=null;
      function rotate(radians) {
        angle=Math.max(-maxAngle,Math.min(maxAngle,radians));
        root.rotation.y=angle;root.updateWorldMatrix(true,true);ctx.render();
      }
      turn=degrees=>{if(Number.isFinite(degrees))rotate(angle+degrees*Math.PI/180);};
      resetView=()=>rotate(0);
      function pointerStart(e){
        if(e.isPrimary===false || e.button!==0)return;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,rotating:false,scrolling:false};
      }
      function pointerMove(e){
        if(!drag||drag.id!==e.pointerId||drag.scrolling)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.rotating){
          if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)){drag.scrolling=true;return;}
          if(Math.abs(dx)<=10 || Math.abs(dx)<Math.abs(dy)*1.16)return;
          drag.rotating=true;
          try{canvas.setPointerCapture(e.pointerId);}catch{}
          canvas.style.cursor='grabbing';
        }
        rotate(drag.angle+dx/Math.max(240,canvas.clientWidth)*1.9);
      }
      function pointerEnd(e){
        if(!drag||drag.id!==e.pointerId)return;
        // Suppress picking even if a drag finishes back at its starting point.
        if(drag.rotating||drag.scrolling)e.stopImmediatePropagation();
        if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
        drag=null;canvas.style.cursor='grab';
      }
      const events=[['pointerdown',pointerStart],['pointermove',pointerMove],['pointerup',pointerEnd],['pointercancel',pointerEnd]];
      canvas.style.cursor='grab';
      for(const [name,fn] of events)canvas.addEventListener(name,fn,true);
      let first=true;
      function update(next) {
        state=next||{};
        slots.forEach((slot,i)=>{
          const placed=state.placed?.[i]===i;
          if(placed&&!slot.placed)slot.phase=first||ctx.reduced()?1:0;
          slot.placed=placed;slot.thing.visible=placed;
          const recorded=state.survey?state.discovered.includes(i):placed;
          slot.sign.material.map=recorded?solvedIcon:slot.face;
          slot.sign.material.needsUpdate=true;
          const focused=state.focus===i&&!placed;
          slot.sign.scale.setScalar(focused?.59:(theme==='earth'?.39:.48));
          slot.ring.visible=!recorded;
        });
        for(const [index,obj] of before)obj.visible=state.placed?.[index]!==index;
        if(state.placed?.[2]!==2 && key==='extinct')for(let i=0;i<2;i++)slots[i].thing.visible=slots[i].placed;
        first=false;
      }
      ctx.pick(hits=>{
        for(const hit of hits){
          let target=hit.object;
          while(target && !Number.isInteger(target.userData.scienceSlot))target=target.parent;
          if(!target)continue;
          const index=target.userData.scienceSlot;
          if(state.survey||!slots[index].placed)host.dispatchEvent(new CustomEvent('sciencepick',{bubbles:true,detail:{index}}));
          break;
        }
      });
      ctx.frame((t,dt)=>{
        if(!ctx.reduced())for(const run of animations)run(t);
        for(const slot of slots)if(slot.placed){
          slot.phase=ctx.reduced()?1:Math.min(1,slot.phase+dt*2.7);
          const v=1-Math.pow(1-slot.phase,3);
          slot.thing.scale.setScalar(.56+.44*v);
          slot.thing.position.y=(1-v)*.56;
        }
      });
      change=next=>{update(next);ctx.render();};
      update(state);
      return ()=>{
        animations.length=0;slots.length=0;
        for(const [name,fn] of events)canvas.removeEventListener(name,fn,true);
        canvas.style.cursor='';
        for(const tex of textures)tex.dispose();
        for(const batch of batches)batch.dispose();
        change=null;turn=null;resetView=null;
      };
    });
    if(!engine)return null;
    return {update:next=>change?.(next),orbit:degrees=>turn?.(degrees),resetView:()=>resetView?.(),dispose:()=>engine.dispose()};
  }
  window.Science3D={mount};
})();
