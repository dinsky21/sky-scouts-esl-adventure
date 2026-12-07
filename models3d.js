(() => {
  'use strict';

  // Models share immutable geometry and materials. Each call makes fresh transform nodes.
  const cache = new Map();
  const materials = new Map();
  const T = () => window.THREE;
  const ivory = 0xffedc4, ink = 0x27283a, gold = 0xf6bc55, red = 0xe54347;

  function shared(resource) {
    resource.userData.scoutShared = true;
    return resource;
  }
  function geometry(name, make) {
    if (!cache.has(name)) cache.set(name, shared(make()));
    return cache.get(name);
  }
  function material(color, finish = 'satin') {
    const key = String(color) + ':' + finish;
    if (!materials.has(key)) {
      const options = {color, roughness: 0.65, metalness: 0.02};
      if (finish === 'gloss') Object.assign(options, {roughness: 0.25, metalness: 0.11});
      if (finish === 'metal') Object.assign(options, {roughness: 0.32, metalness: 0.43});
      if (finish === 'paint') Object.assign(options, {vertexColors: true, roughness: 0.49});
      if (finish === 'leaf') Object.assign(options, {roughness: 0.87, flatShading: true});
      materials.set(key, shared(new (T().MeshStandardMaterial)(options)));
    }
    return materials.get(key);
  }
  function group(name, parent, xyz = [0,0,0]) {
    const obj = new (T().Group)();
    obj.name = name;
    obj.position.set(...xyz);
    if (parent) parent.add(obj);
    return obj;
  }
  function mesh(parent, geo, color, xyz, scale = [1,1,1], finish) {
    const obj = new (T().Mesh)(geo, material(color, finish));
    obj.position.set(...xyz);
    obj.scale.set(...scale);
    parent.add(obj);
    return obj;
  }
  function ball(parent, color, xyz, radii, finish) {
    return mesh(parent, geometry('ball', () => new (T().SphereGeometry)(1,14,10)), color, xyz, radii, finish);
  }
  function block(parent, color, xyz, size) {
    return mesh(parent, geometry('box', () => new (T().BoxGeometry)(1,1,1)), color, xyz, size);
  }
  function tube(parent, color, a, b, radius, finish='satin') {
    const axis = new (T().Vector3)(b[0]-a[0], b[1]-a[1], b[2]-a[2]);
    const length = axis.length();
    const obj = mesh(parent,geometry('cylinder', () => new (T().CylinderGeometry)(1,1,1,12)),color,
      [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[radius,length,radius],finish);
    obj.quaternion.setFromUnitVectors(new (T().Vector3)(0,1,0),axis.normalize());
    return obj;
  }
  function taper(parent, color, xyz, radii, sides = 6) {
    return mesh(parent, geometry('tip'+sides, () => new (T().ConeGeometry)(1,1,sides)), color, xyz, radii);
  }
  function gem(parent, color, xyz, size) {
    return mesh(parent, geometry('rounded stone', () => new (T().IcosahedronGeometry)(1,1)), color, xyz, size, 'leaf');
  }
  function joinedGeometry(vertices, colors) {
    const g = new (T().BufferGeometry)();
    g.setAttribute('position',new (T().Float32BufferAttribute)(vertices,3));
    if (colors) g.setAttribute('color',new (T().Float32BufferAttribute)(colors,3));
    g.computeVertexNormals();
    return g;
  }
  // A lathed toy body with elliptical cross sections perpendicular to its nose.
  function barrel(name, rings) {
    return geometry(name, () => {
      const segments = 18, coords = [], indices = [];
      rings.forEach(([x, cy, ry, rz], i) => {
        for (let j=0;j<segments;j++) {
          const a=Math.PI*2*j/segments;
          coords.push(x,cy+ry*Math.cos(a),rz*Math.sin(a));
          if (i) {
            const p=(i-1)*segments+j, n=(i-1)*segments+(j+1)%segments;
            indices.push(p,n,p+segments,n,n+segments,p+segments);
          }
        }
      });
      const g=new (T().BufferGeometry)();
      g.setAttribute('position',new (T().Float32BufferAttribute)(coords,3));
      g.setIndex(indices);g.computeVertexNormals();
      return g;
    });
  }
  function profile(name, outline, thickness) {
    return geometry(name, () => {
      const shape = new (T().Shape)();
      outline.forEach(([x,y],i) => i ? shape.lineTo(x,y) : shape.moveTo(x,y));
      shape.closePath();
      const bevel = Math.min(0.023, thickness/4);
      const g=new (T().ExtrudeGeometry)(shape,{depth:thickness,bevelEnabled:true,bevelThickness:bevel,
        bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:1});
      g.translate(0,0,-thickness/2);
      return g;
    });
  }
  // Continuous airfoil geometry has a curved leading edge and paint following the wing surface.
  function wing() {
    return geometry('stripe airfoil',() => {
      const spans=[-1,-.97,-.91,-.79,-.69,-.64,-.56,0,.56,.64,.69,.79,.91,.97,1];
      const section=[[.49,0],[.46,.042],[.30,.073],[-.07,.069],[-.40,.033],[-.50,.011],[-.50,-.01],[-.24,-.031],[.32,-.03],[.47,-.02]];
      const positions=[], colors=[];
      function point(i,j) {
        const s=spans[i], abs=Math.abs(s), end=Math.max(0,(abs-.88)/.12);
        return [section[j][0]*(1-.43*end*end)-.055*abs*abs,section[j][1]*(1-.72*end),s];
      }
      function face(a,b,c,color) {
        positions.push(...a,...b,...c);
        const col=new (T().Color)(color);
        for(let t=0;t<3;t++) colors.push(col.r,col.g,col.b);
      }
      for(let i=0;i<spans.length-1;i++) for(let j=0;j<section.length;j++){
        const k=(j+1)%section.length, s=Math.abs((spans[i]+spans[i+1])/2);
        const paint=(s>=.69 && s<=.79 || s>=.56 && s<=.64) ? ivory : j>=6 ? 0xc53743 : red;
        face(point(i,j),point(i,k),point(i+1,j),paint);
        face(point(i,k),point(i+1,k),point(i+1,j),paint);
      }
      for (const edge of [0,spans.length-1]){
        for(let j=0;j<section.length;j++) {
          const k=(j+1)%section.length, center=[-.055,0,spans[edge]];
          if (edge===0) face(center,point(edge,k),point(edge,j),red);
          else face(center,point(edge,j),point(edge,k),red);
        }
      }
      return joinedGeometry(positions,colors);
    });
  }

  function foxHead(parent, position, pilot=false) {
    const head=group('fox head',parent,position), orange=0xeb8839, cream=0xffe8bd;
    ball(head,orange,[0,0,0],[.285,.265,.265]);
    const outerEar=profile('fox ear',[[-.135,0],[-.098,.18],[-.025,.323],[.102,.12],[.12,0]],.055);
    const innerEar=profile('fox inner ear',[[-.052,.02],[-.02,.184],[.066,.025]],.014);
    for (const s of [-1,1]) {
      const ear=group('ear',head,[-.05,.11,s*.17]);
      ear.rotation.x=s*.14; ear.rotation.y=s*.68;
      mesh(ear,outerEar,orange,[0,0,0]);
      mesh(ear,innerEar,0x7d453b,[.005,.032,s*.037]);
      const cheek=ball(head,cream,[.103,-.066,s*.13],[.177,.1,.147]);cheek.rotation.x=s*.32;
    }
    ball(head,cream,[.225,-.06,0],[.134,.087,.124]);
    ball(head,ink,[.34,-.033,0],[.055,.041,.063],'gloss');
    if (pilot) {
      ball(head,0x714b43,[-.052,.112,0],[.247,.151,.255]);
      for (const s of [-1,1]) {
        ball(head,0x6b403a,[.03,.068,s*.244],[.142,.045,.019]);
        const lens=group('goggle',head,[.187,.065,s*.145]);
        lens.rotation.y=-s*.65;
        ball(lens,0xbd853d,[0,0,0],[.053,.092,.092],'metal');
        ball(lens,0x3f6d77,[.036,0,0],[.039,.063,.068],'gloss');
        ball(lens,0xffe7ae,[.065,.023,s*.012],[.010,.014,.018]);
      }
    } else {
      for (const s of [-1,1]) {
        ball(head,ink,[.179,.044,s*.175],[.050,.055,.040],'gloss');
        ball(head,0xffffff,[.209,.064,s*.193],[.014,.014,.012]);
      }
    }
    return head;
  }
  function fox() {
    const obj=group('woodland fox');
    const legs=[];
    for(const x of [-.19,.21]) for(const s of [-1,1]) {
      const leg=group('fox leg',obj,[x,.33,s*.125]);legs.push(leg);
      ball(leg,0xc76c35,[0,-.075,0],[.08,.145,.07]);
      ball(leg,0x563d3c,[.026,-.246,0],[.087,.083,.072]);
    }
    ball(obj,0xe58237,[-.018,.43,0],[.345,.244,.21]);
    ball(obj,0xffe4bc,[.205,.48,0],[.135,.182,.158]);
    foxHead(obj,[.239,.725,0]);
    const tail=group('fox tail',obj,[-.28,.42,0]);tail.rotation.z=-.48;
    ball(tail,0xde7534,[-.196,.018,0],[.263,.132,.133]);
    ball(tail,0xffe7bd,[-.379,.022,0],[.128,.095,.091]);
    obj.userData.legs=legs;obj.userData.tail=tail;return obj;
  }

  function plane() {
    const obj=group('Scarlet scout biplane');
    const body=barrel('red scout fuselage',[
      [-1.25,.04,.01,.009],[-1.19,.047,.082,.085],[-.94,.03,.116,.13],[-.60,.01,.165,.188],
      [-.21,0,.233,.247],[.21,0,.269,.277],[.58,.012,.255,.269],[.788,.019,.222,.234],[.815,.02,.17,.172]
    ]);
    mesh(obj,body,red,[0,0,0],[1,1,1],'gloss');
    const cowl=barrel('gold cowling',[[.735,.018,.241,.248],[.746,.019,.245,.250],[.822,.019,.239,.244],[.837,.019,.221,.227]]);
    mesh(obj,cowl,0xffcb6b,[0,0,0],[1,1,1],'metal');
    ball(obj,0xc53c3f,[.865,.017,0],[.19,.214,.215],'gloss');
    // A raised cockpit rim frames the pilot inside the fuselage.
    ball(obj,0x9c4840,[-.361,.166,0],[.285,.060,.201]);
    ball(obj,0xe3ad65,[-.359,.178,0],[.262,.055,.191],'metal');
    ball(obj,0x442f35,[-.359,.201,0],[.221,.041,.16]);
    const pilot=group('scout pilot',obj,[-.36,.365,0]);pilot.scale.setScalar(.80);
    foxHead(pilot,[0,.07,0],true);
    const scarf=ball(obj,0xeab348,[-.445,.272,-.005],[.15,.040,.15]);scarf.rotation.z=-.13;
    const flutter=ball(obj,0xf3b849,[-.638,.251,0],[.186,.029,.057]);flutter.rotation.z=.12;
    const w=wing();
    mesh(obj,w,0xffffff,[.13,-.089,0],[.65,.77,1.41],'paint');
    mesh(obj,w,0xffffff,[.34,.603,0],[.74,.88,1.56],'paint');
    for (const s of [-1,1]) {
      tube(obj,0xffd191,[.37,.032,s*.254],[.37,.032,s*.277],.099);
      tube(obj,0xe75348,[.37,.032,s*.273],[.37,.032,s*.280],.063);
      tube(obj,ivory,[.37,.032,s*.279],[.37,.032,s*.286],.030);
      tube(obj,0xe1a655,[.0,-.064,s*.93],[.46,.605,s*1.014],.026);
      tube(obj,0xe1a655,[.0,-.064,s*.93],[.045,.604,s*1.014],.028);
      tube(obj,0x90604b,[.31,-.061,s*.91],[.045,.604,s*1.014],.012);
      tube(obj,0x875640,[.076,.16,s*.173],[.306,.594,s*.382],.025);
      tube(obj,0x875640,[.40,.16,s*.15],[.478,.59,s*.362],.022);
      // Twin gold flashes, visible beneath the upper wing at side-on angles.
      ball(obj,0xffdda0,[-.65,.038,s*.151],[.276,.027,.024]);
      tube(obj,ink,[.31,-.141,s*.14],[.17,-.431,s*.348],.031,'metal');
      tube(obj,ink,[-.24,-.12,s*.12],[.17,-.431,s*.348],.027,'metal');
      tube(obj,0x292c3d,[.16,-.475,s*.301],[.16,-.475,s*.407],.142);
      tube(obj,0xd5af72,[.16,-.475,s*.398],[.16,-.475,s*.415],.073,'metal');
      tube(obj,0x675f65,[.16,-.475,s*.411],[.16,-.475,s*.425],.027,'metal');
    }
    tube(obj,0x68616a,[.16,-.475,-.35],[.16,-.475,.35],.024,'metal');
    ball(obj,red,[-1.015,.052,0],[.246,.038,.484]);
    const fin=profile('tail fin',[[-.20,0],[-.19,.21],[-.14,.34],[-.078,.371],[-.006,.342],[.159,.064],[.142,0]],.045);
    mesh(obj,fin,red,[-1.025,.103,0]);
    const finStripe=profile('tail ivory patch',[[-.16,.02],[-.16,.21],[-.13,.282],[-.085,.298],[-.064,.281],[-.085,.02]],.005);
    for(const s of [-1,1]) mesh(obj,finStripe,ivory,[-1.029,.108,s*.033]);
    tube(obj,0x775443,[-1.02,-.002,0],[-1.11,-.173,0],.026);
    ball(obj,0x3e3845,[-1.148,-.182,0],[.075,.040,.035]);
    const prop=group('propeller',obj,[1.049,.019,0]);
    for(const s of [-1,1]) {
      const blade=ball(prop,0x453645,[.027,s*.285,0],[.042,.305,.084]);blade.rotation.x=-.125;
      ball(prop,ivory,[.024,s*.511,-s*.031],[.038,.080,.064]);
    }
    ball(prop,gold,[.061,.001,0],[.133,.090,.090],'metal');
    obj.userData.propeller=prop;obj.userData.pilot=pilot;
    return obj;
  }

  function frog(color=0x77b957) {
    const obj=group('pond frog'),legs=[];
    ball(obj,color,[-.089,.313,0],[.425,.264,.34]);
    ball(obj,0xd9dd8a,[.10,.236,0],[.292,.135,.273]);
    ball(obj,color,[.196,.407,0],[.343,.211,.299]);
    for(const s of [-1,1]){
      const hind=group('folded hind leg',obj,[-.156,.188,s*.234]);legs.push(hind);
      ball(hind,color,[-.103,0,s*.046],[.187,.132,.137]);
      ball(hind,0x63994c,[.040,-.089,s*.122],[.196,.067,.084]);
      ball(obj,color,[.181,.156,s*.19],[.076,.111,.083]);
      const front=group('front foot',obj,[.205,.027,s*.22]);legs.push(front);
      for (let k=-1;k<=1;k++){
        const toe=ball(front,0xa0cb68,[.081,0,k*.041],[.117,.027,.027]);toe.rotation.y=-k*.18;
        ball(front,0xbdde85,[.177,.002,k*.056],[.035,.021,.031]);
      }
      ball(obj,color,[.196,.533,s*.20],[.128,.151,.131]);
      ball(obj,0xffedbf,[.227,.556,s*.262],[.111,.110,.080]);
      ball(obj,ink,[.268,.565,s*.310],[.074,.077,.038],'gloss');
      ball(obj,0xfffbef,[.286,.591,s*.343],[.020,.021,.012]);
      ball(obj,0xea9f72,[.299,.394,s*.259],[.056,.028,.015]);
      ball(obj,0x43564c,[.496,.435,s*.112],[.022,.012,.015]);
    }
    for(const [x,y,z,r] of [[-.27,.513,-.09,.047],[-.25,.516,.08,.056],[-.08,.569,.09,.048],[-.03,.57,-.07,.042],[-.36,.468,.14,.036]]) {
      ball(obj,0x548952,[x,y,z],[r,.012,r*.9]);
    }
    obj.userData.legs=legs;return obj;
  }
  function tree(kind='oak') {
    const obj=group('tree '+kind), bark=0xa46f50;
    if (kind==='pine' || kind==='fir' || kind==='conifer') {
      tube(obj,bark,[0,0,0],[0,1.6,0],.112);
      [[.81,.73,.9,0x42876d],[1.24,.62,1,0x4eaa80],[1.63,.47,.9,0x67bd87],[1.97,.29,.56,0x87ce90]].forEach(
        ([y,width,height,color],i) => {const tier=taper(obj,color,[0,y,0],[width,height,width],9);tier.rotation.y=i*.23;});
    } else if (kind==='palm' || kind==='tropical') {
      const path=[[0,0,0],[.02,.59,0],[.16,1.17,0],[.27,1.72,0]];
      for(let i=1;i<path.length;i++) tube(obj,bark,path[i-1],path[i],.116-.009*i);
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7+.15, frond=group('palm frond',obj,[.27,1.67,0]);frond.rotation.y=angle;
        const leaf=ball(frond,i%2?0x64ad71:0x3c9970,[.39,.111,0],[.46,.073,.173],'leaf');leaf.rotation.z=.14;
        const tip=ball(frond,i%2?0x64ad71:0x3c9970,[.79,.04,0],[.27,.052,.117],'leaf');tip.rotation.z=-.45;
      }
      for(let s of [-1,1]) ball(obj,0x997048,[.24,1.59,s*.09],[.089,.094,.081]);
    } else {
      tube(obj,bark,[0,0,0],[.032,1.46,0],.142);
      tube(obj,bark,[.016,.65,0],[.37,1.28,.12],.071);
      tube(obj,bark,[-.008,.82,0],[-.33,1.35,-.12],.075);
      gem(obj,0x55986f,[-.30,1.42,-.054],[.48,.49,.52]);
      gem(obj,0x70b77f,[.30,1.51,.088],[.51,.50,.45]);
      gem(obj,0x5caa79,[.01,1.67,-.10],[.63,.57,.53]);
      gem(obj,0x89c98c,[-.08,1.89,.085],[.43,.35,.42]);
      gem(obj,0x78be82,[-.28,1.58,.256],[.35,.33,.35]);
    }
    return obj;
  }
  function rock(color=0x8993a6) {
    const obj=group('river stone');
    const stone=gem(obj,color,[0,.198,0],[.45,.27,.337]);stone.rotation.y=.24;
    // Hide the underside inside the base so the first visible ring meets the ground.
    stone.position.y=.266;
    return obj;
  }
  function crate() {
    const obj=group('cargo crate'),wood=0xc48952, edge=0xf3c476;
    block(obj,wood,[0,.32,0],[.66,.64,.66]);
    for(const side of [-1,1]){
      for(const h of [.088,.552]) {
        block(obj,edge,[0,h,side*.335],[.7,.076,.052]);
        block(obj,edge,[side*.335,h,0],[.052,.076,.7]);
      }
      for(const x of [-.28,.28]) block(obj,0xe3ad68,[x,.32,side*.338],[.076,.5,.062]);
      const diagonal=block(obj,0xe8b46a,[0,.312,side*.347],[.68,.067,.048]);diagonal.rotation.z=side*.67;
      const binding=block(obj,0xe8b46a,[side*.343,.32,0],[.047,.070,.67]);binding.rotation.x=side*.66;
      block(obj,0x986b4b,[side*.224,.64,0],[.039,.025,.64]);
    }
    return obj;
  }

  function bird(color=0x4996d1) {
    const obj=group('scout songbird'),wings=[];
    ball(obj,color,[-.022,.441,0],[.329,.22,.196]);
    ball(obj,0xffe3a0,[.101,.351,0],[.205,.125,.155]);
    ball(obj,color,[.203,.615,0],[.20,.193,.182]);
    const beak=taper(obj,0xefaa46,[.431,.558,0],[.073,.222,.082],6);beak.rotation.z=-Math.PI/2;
    for(const s of [-1,1]){
      ball(obj,ink,[.284,.644,s*.146],[.040,.042,.032],'gloss');
      ball(obj,0xffffff,[.302,.659,s*.163],[.010,.012,.008]);
      const winglet=group('bird wing',obj,[0,.488,s*.13]);wings.push(winglet);
      const wing=ball(winglet,color,[-.087,.065,s*.23],[.196,.062,.315]);wing.rotation.x=-s*.19;
      const flightFeather=ball(winglet,0x476e98,[-.186,.106,s*.407],[.124,.038,.219]);flightFeather.rotation.y=-s*.33;
    }
    for(const s of [-1,0,1]){
      const tail=ball(obj,0x577da0,[-.338,.432,s*.053],[.217,.039,.055]);tail.rotation.z=-.22;tail.rotation.y=s*.09;
    }
    obj.userData.wings=wings;return obj;
  }
  function rabbit() {
    const obj=group('trail rabbit'),coat=0xd8c7af, ears=[], legs=[];
    ball(obj,coat,[-.09,.336,0],[.306,.274,.215]);
    ball(obj,0xf8eacf,[-.367,.377,0],[.124,.135,.116]);
    for (const s of [-1,1]){
      const leg=group('rabbit hind foot',obj,[-.147,.145,s*.146]);legs.push(leg);
      ball(leg,coat,[-.037,.002,0],[.184,.142,.106]);
      ball(leg,0xecdac2,[.057,-.076,s*.013],[.167,.063,.081]);
      ball(obj,0xecddc8,[.155,.138,s*.116],[.092,.137,.072]);
    }
    ball(obj,coat,[.185,.582,0],[.213,.208,.184]);
    for (const s of [-1,1]){
      const ear=group('rabbit ear',obj,[.12,.699,s*.088]);ear.rotation.z=.17+s*.07;ear.rotation.x=s*.11;ears.push(ear);
      ball(ear,coat,[0,.216,0],[.076,.236,.068]);
      ball(ear,0xf0ada9,[.052,.239,0],[.028,.163,.044]);
      ball(obj,ink,[.286,.613,s*.126],[.042,.050,.031],'gloss');
      ball(obj,0xfffdf3,[.307,.634,s*.143],[.012,.011,.009]);
      ball(obj,0xf2e5ce,[.334,.534,s*.055],[.076,.064,.066]);
    }
    ball(obj,0xab737b,[.394,.571,0],[.039,.024,.032]);
    obj.userData.ears=ears;obj.userData.legs=legs;return obj;
  }
  function turtle(color=0x58b396) {
    const obj=group('turtle'),legs=[];
    for(const x of [-.25,.217]) for(const s of [-1,1]){
      const leg=group('turtle flipper',obj,[x,.106,s*.172]);legs.push(leg);
      const fin=ball(leg,color,[.026,-.039,s*.104],[.172,.067,.119]);fin.rotation.y=-s*(x<0?.35:.7);
    }
    ball(obj,color,[-.44,.208,0],[.17,.052,.057]);
    ball(obj,0xe4c276,[-.027,.207,0],[.431,.122,.302]);
    ball(obj,0x588b68,[-.042,.291,0],[.442,.222,.312]);
    for(const [x,y,z] of [[-.24,.442,0],[-.027,.490,0],[.178,.454,0],[-.146,.420,.159],[-.146,.420,-.159],[.066,.425,.157],[.066,.425,-.157]]) {
      const plate=gem(obj,0x7d9f63,[x,y,z],[.105,.026,.080]);plate.rotation.z=-x*.34;plate.rotation.x=-z*.36;
    }
    ball(obj,color,[.392,.265,0],[.225,.116,.12]);
    ball(obj,color,[.529,.291,0],[.173,.128,.135]);
    for(const s of [-1,1]){
      ball(obj,ivory,[.568,.318,s*.109],[.053,.05,.025]);
      ball(obj,ink,[.583,.326,s*.126],[.031,.030,.017],'gloss');
      ball(obj,0xffffff,[.597,.338,s*.137],[.009,.010,.006]);
    }
    obj.userData.legs=legs;return obj;
  }
  function fish(color=0x43b8bc) {
    const obj=group('reef fish');
    ball(obj,color,[0,.346,0],[.41,.226,.147],'gloss');
    const tail=group('fish tail',obj,[-.301,.34,0]);
    const tailFin=profile('fish tail',[[-.02,.02],[-.29,.197],[-.244,.02],[-.283,-.152],[-.02,-.018]],.050);
    mesh(tail,tailFin,color,[0,0,0]);
    mesh(obj,profile('fish dorsal fin',[[-.18,0],[-.14,.108],[-.051,.169],[.111,0]],.025),0xedb85e,[-.028,.529,0]);
    for(const s of [-1,1]){
      ball(obj,ivory,[.213,.382,s*.110],[.078,.078,.039]);
      ball(obj,ink,[.238,.389,s*.138],[.049,.049,.027],'gloss');
      ball(obj,0xffffff,[.255,.410,s*.158],[.014,.015,.008]);
      const fin=ball(obj,0xebbf6a,[-.008,.314,s*.131],[.105,.046,.048]);fin.rotation.z=.36;
    }
    obj.userData.tail=tail;return obj;
  }
  function groundShadow(radius=1) {
    const groupShadow=group('contact shadow');
    const matKey='contact-shadow';
    if (!materials.has(matKey)){
      const pixels=new Uint8Array(32*32*4);
      for(let y=0;y<32;y++) for(let x=0;x<32;x++) {
        const d=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
        const index=(y*32+x)*4;
        pixels[index]=pixels[index+1]=pixels[index+2]=255;
        pixels[index+3]=Math.round(255*Math.pow(Math.max(0,1-d*d),2));
      }
      const tex=shared(new (T().DataTexture)(pixels,32,32));
      tex.magFilter=T().LinearFilter;tex.minFilter=T().LinearFilter;tex.needsUpdate=true;
      materials.set(matKey,shared(new (T().MeshBasicMaterial)({color:0x44394e,map:tex,opacity:.22,transparent:true,depthWrite:false})));
    }
    const shadow=new (T().Mesh)(geometry('shadow quad',()=>new (T().PlaneGeometry)(2,2)),materials.get(matKey));
    shadow.scale.setScalar(radius);shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;shadow.renderOrder=1;
    groupShadow.add(shadow);return groupShadow;
  }

  window.ScoutModels={plane,fox,frog,tree,rock,crate,bird,rabbit,turtle,fish,groundShadow};
})();
