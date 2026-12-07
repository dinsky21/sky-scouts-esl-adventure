(() => {
  'use strict';

  // Positions are on the stage floor. Positive x is stage right and positive z is toward the audience.
  const at = (type,x,z=0,size=1,motion='still',y=0) => ({type,x,z,size,motion,y});
  const go = (type,x,toX,z=0,toZ=z,motion='walk',size=1,y=0,toY=y) => ({type,x,z,y,toX,toZ,toY,motion,size});
  const cut = (...actors) => actors;
  const A=at, M=go, C=cut;

  // Keep each shot tied to the same sentence index as the printed film strip.
  const films = {
    decide: [
      C(M('squirrel',-2.5,-.9,.7,.1),A('sign',.4,-.25)),
      C(A('squirrel',-.25,.53,1,'look-left'),A('sign',.62,-.25),A('home',-1.87,-.19,1.08)),
      C(M('squirrel',.14,-1.12,.34,.65,'hop'),A('home',-1.87,-.19,1.08),A('sign',.8,-.25))
    ],
    different: [
      C(M('duck',-2.25,-.7,.4,.1),A('nest',.65,-.1),A('egg-blue',.42,-.12,.78,'still',.17),A('egg-gold',.87,-.13,.78,'still',.17)),
      C(A('duck',-.55,.12,1.05,'inspect'),A('nest',.6,-.1),A('egg-blue',.36,-.1,.84,'still',.18),A('egg-gold',.82,-.1,.84,'still',.18)),
      C(A('duck',-1.1,-.5,.85),A('egg-blue',-.38,.5,1.35,'glow'),A('egg-gold',.8,.5,1.35,'glow'))
    ],
    friendship: [
      C(A('hedgehog',-.35,.5,1,'shiver'),A('burrow',2,-.9),A('snow',-.4,.15)),
      C(M('rabbit',1.6,.35,-.45,.35,'hop'),A('hedgehog',-.55,.5),A('burrow',1.8,-.75)),
      C(A('burrow',.65,-.3,1.45),A('rabbit',.5,.25,.78,'cuddle'),A('hedgehog',-.05,.25,.87,'cuddle'),A('heart',.24,.25,.65,'rise',.88))
    ],
    glance: [
      C(A('pilot',-.9,.3),A('bell',.7,.12,1.35,'ring'),A('plane',2,-1.1,.55)),
      C(A('pilot',-.67,.4,1.04,'quick-look'),A('clock',.66,.12,1.2),A('plane',2,-1.2,.55)),
      C(A('pilot',-.8,.15,1,'turn'),M('plane',.8,2.2,-.6,-1.35,'fly',.8,.2,.52),A('clock',-2,-.07,.75))
    ],
    proper: [
      C(A('gate',.1,-.2,1.4,'loose'),A('screw',.6,.12,1.3,'wobble',.65),A('girl',-1.5,.45,1,'inspect')),
      C(A('gate',1.15,-.5),A('girl',-.9,.3),M('driver',-.25,-.4,.55,.43,'lift',1.2,0,.82),A('hammer',.95,.65,.72)),
      C(A('gate',1,-.4,1.2),A('girl',-.5,.35),A('driver',.19,.15,1.1,'twist',.58),A('spark',.76,-.05,.55,'glow',.9))
    ],
    relationship: [
      C(A('cub',.2,.42,.86,'call'),A('rock',1.65,.2,.7)),
      C(A('cub',.45,.35,.8,'call'),M('bear',-2.45,-.55,-.4,.1,'walk',1.25)),
      C(A('bear',-.4,.14,1.38,'cuddle'),A('cub',.55,.28,.82,'cuddle'),A('heart',.13,.18,.6,'rise',1.2))
    ],
    stare: [
      C(A('tent',-1.36,-.6,1.13),A('stump',1.05,0),M('owl',2.1,1.05,-.8,0,'fly',.87,1.65,.54)),
      C(A('kid',-.74,.35,1,'watch'),A('stump',1.05,0),A('owl',1.05,0,.95,'breathe',.54),A('tent',-2,-.95,.85)),
      C(A('kid',-.75,.4,1,'look-up'),M('owl',.9,2.45,.1,-1.05,'fly',.95,.54,1.85),A('stump',.9,.1))
    ],
    trade: [
      C(A('kid',-1.26,-.08),A('girl',1.25,-.08),A('apple',-.82,.28,.76,'still',.85),A('pear',.8,.28,.76,'still',.85)),
      C(A('kid',-1.26,-.08,1,'nod'),A('girl',1.25,-.08,1,'nod'),M('apple',-.82,.85,.28,.15,'pass',.76,.86,.86),M('pear',.8,-.83,.4,.4,'pass',.76,.92,.92)),
      C(A('kid',-1.25,-.08),A('girl',1.24,-.08),A('pear',-.83,.3,.85,'glow',.83),A('apple',.79,.3,.85,'glow',.83))
    ],
    believe: [
      C(A('guide',-.55,.25,1,'point'),A('kid',.88,.2,1,'watch'),A('map',-.09,.45,1.05,'still',.6)),
      C(M('guide',-.5,1.5,-.35,-.75),M('kid',-1.6,.42,.15,-.35),A('map',-.7,.4,.7,'still',.68),A('burrow',2.35,-1.3,.9)),
      C(A('cave',1.1,-.7,1.7),M('guide',-.9,.78,.3,-.02),M('kid',-1.9,-.16,.68,.25))
    ],
    delicious: [
      C(A('dad',-.92,.0,1,'stir'),A('stove',.32,0),A('pot',.32,.02,.9,'steam',.63),A('spoon',-.1,.15,.8,'stir',.88)),
      C(A('kid',-.85,.18),A('pot',.6,-.05,.9,'steam',.1),M('spoon',.15,-.41,.42,.4,'lift',.8,.4,1.18)),
      C(A('kid',-.85,.15,1,'cheer'),A('dad',1.1,-.4),A('bowl',-.1,.3,1,'steam',.22),A('heart',-.8,.2,.45,'rise',1.55))
    ],
    feast: [
      C(M('dad',-2.1,-.9,.3,.1),M('girl',2.1,1,.1,.1),M('basket',-1.77,-.52,.51,.31,'walk',.75,.48,.48),M('basket',1.79,.66,.26,.25,'walk',.75,.48,.48)),
      C(A('table',0,-.05,1.4),A('dad',-1.5,.22),M('bowl',-.82,.03,.28,.09,'pass',.82,1.05,.89),A('basket',1.75,.25,.9),A('apple',.76,.04,.62,'still',.94)),
      C(A('table',0,-.05,1.4),A('bread',-.64,.08,.74,'still',.89),A('bowl',.05,.08,.8,'still',.89),A('pear',.73,.08,.7,'still',.94),A('dad',-1.55,-.15,1,'cheer'),A('girl',1.58,-.1,1,'cheer'),A('kid',-.18,-.7,.91,'cheer'))
    ],
    fond: [
      C(M('girl',-2,-.6,.48,.3),A('turtle',.69,.15,.97,'breathe')),
      C(M('girl',-2,-.71,.5,.28),A('turtle',.65,.13),A('calendar',1.6,-.1,.83,'flip')),
      C(A('girl',-.52,.33,1,'cuddle'),A('turtle',.48,.22,1,'breathe'),A('heart',.02,.15,.68,'rise',1.1))
    ],
    lesson: [
      C(A('fox',-.62,.32,1.02),A('shoe',.04,.6,1.1),A('lace',.73,.62,1.05)),
      C(M('fox',-1.5,.15,.37,.4,'trip',1.06),A('lace',.18,.56,1.18),A('shoe',.45,.73,.65)),
      C(A('fox',-.65,.3,1.02,'inspect'),A('shoe',.3,.65,1.13),A('bow',.42,.6,1.07,'grow',.23))
    ],
    remarkable: [
      C(A('flower',.92,.0,1.45),M('hummingbird',-1.7,.1,.05,.05,'fly',.88,1.12,1.15)),
      C(A('flower',.93,.0,1.45),M('hummingbird',.23,-1.55,.0,.25,'back-fly',.88,1.1,1.32)),
      C(A('girl',-1.24,.3,.85,'cheer'),A('kid',1.4,.35,.85,'cheer'),A('hummingbird',.05,-.03,.94,'hover',1.48),A('flower',.77,-.65,.88))
    ],
    snatch: [
      C(A('table',0,0,1.2),A('sandwich',.24,.04,.84,'still',.77)),
      C(A('table',0,0,1.2),A('sandwich',.24,.04,.84,'still',.77),M('gull',-2.2,.23,-.4,.05,'dive',1.08,1.9,.88)),
      C(A('table',0,0,1.2),M('gull',.23,2.35,.05,-.65,'fly',1.08,.97,2.05),M('sandwich',.42,2.54,.2,-.5,'carry',.6,.87,1.95))
    ],
    story: [
      C(A('dad',-.96,.1,1,'nod'),A('kid',1.12,.2,.85,'watch'),A('book',-.42,.31,.77,'still',.7),A('campfire',.08,-.3,.7,'glow')),
      C(M('cat',-1.6,.85,.5,.3,'walk'),M('lantern',.4,1.8,-.1,-.1,'hover',1,.52,.73)),
      C(A('home',1.05,-.43,1.1),M('cat',-1.25,.83,.56,.12,'walk',1))
    ],
    bury: [
      C(A('squirrel',-.49,.3,1,'dig'),A('hole',.3,.37,.85)),
      C(A('squirrel',-.55,.3),A('hole',.28,.38,.87),M('acorn',-.16,.32,.48,.38,'drop',.92,.95,.035)),
      C(A('squirrel',-.48,.25,1,'dig'),A('mound',.34,.48,.92,'grow'),A('leaf',.72,.7,.8))
    ],
    escape: [
      C(A('frog',.35,.35,.98),M('snake',-2.2,-.58,.35,.35,'slither',1.18)),
      C(A('snake',-.75,.32,1.1),M('frog',.16,1.47,.4,-.36,'leap',1.02),A('pad',1.56,-.4,.98)),
      C(A('frog',.54,.31,.78,'breathe'),A('pad',.65,.0,1.47,'still',.57),A('snake',-2.25,.42,.75,'slither'))
    ],
    habitat: [
      C(A('rock',.52,.14,1.38),A('kid',-.93,.35,1,'inspect'),A('glass',-.36,.51,.83,'still',.62)),
      C(A('reeds',1.06,-.14,1.1),A('water',.2,.04,1.1),A('dragonfly',.22,.18,.84,'hover',.96),A('kid',-1.12,.3,1,'point')),
      C(A('frog',.11,.18,1.25,'hop'),A('pad',.2,.16,1.3),A('reeds',1.1,-.45,1.17),A('kid',-1.55,.4,.92,'cheer'))
    ],
    journey: [
      C(A('kid',-.76,.25,1,'inspect'),A('pack',.18,.44,1.1),M('map',.6,.16,.4,.45,'drop',.72,.74,.4)),
      C(M('kid',-2.1,1.62,.65,-.64,'walk'),M('guide',-1.3,2.32,-.1,-1.15,'walk'),A('sign',0,.15,.73)),
      C(A('home',1.12,-.5,1.0),A('home',2.35,-1.0,.8),M('kid',-1.7,.33,.5,.18),M('guide',-.97,.92,-.23,-.3))
    ],
    nature: [
      C(A('home',-1.55,-.66,1.03),M('kid',-1.35,1.0,.0,.44),A('tree',1.8,-.9,1.02)),
      C(A('tree',1.02,-.35,1.13),A('bird',1.05,-.19,.66,'hover',1.32),A('kid',-.82,.44,1,'look-up')),
      C(A('table',.6,0,1.07),A('book',.47,.02,1,'still',.71),A('kid',-.6,.3,.97,'draw'),A('pencil',.17,.14,.8,'draw',.82))
    ],
    peek: [
      C(A('tree',.1,0,1.35),M('fox',-1.5,-.3,-.18,-.25,'creep'),A('nest',1.68,-.05,.95)),
      C(A('tree',.08,-.05,1.3),M('fox',-.41,.49,.06,.2,'creep'),A('nest',1.67,-.03,1.0),A('egg-blue',1.67,-.02,.62,'still',.22)),
      C(A('tree',.08,-.05,1.3),M('fox',.5,-.46,.22,-.32,'creep'),A('nest',1.67,-.03,1))
    ],
    restless: [
      C(A('bed',.24,.0,1.13),M('puppy',-1.22,.24,.38,0,'settle',.92,0,.24)),
      C(A('bed',.24,.0,1.13),A('puppy',.13,.08,.98,'restless',.23)),
      C(A('bed',.24,.0,1.13),A('puppy',.11,.08,.97,'sleep',.24),A('moon',1.6,-.4,.72,'glow',1.65))
    ],
    spy: [
      C(A('tower',.28,-.15,1.1),M('kid',-.6,-.32,.3,.0,'climb',.72,0,1.3)),
      C(A('tower',.15,-.3,1.04),A('kid',.05,-.12,.72,'watch',1.43),M('binoculars',.27,.28,.04,.04,'lift',.54,1.87,2.15)),
      C(A('tower',-1.65,-.3,.77),A('kid',-1.68,-.16,.6,'look-up',1.09),M('eagle',.5,2.17,-.3,-.55,'fly',1.2,1.74,2.03))
    ],
    adult: [
      C(A('nest',.15,.13,1.4),A('shell',.13,.17,1.1),M('chick',.14,.14,.12,.12,'lift',.63,.08,.47)),
      C(A('nest',-.76,.0,1.1),M('eagle',-.66,1.53,.06,-.25,'fly',.82,.28,1.38)),
      C(M('eagle',-1.4,1.66,-.1,-.48,'fly',1.65,1.05,1.82),A('nest',-1.05,.18,.72))
    ],
    alive: [
      C(A('kid',-.88,.25,.95,'inspect'),A('hole',.38,.27,.9),M('seed',-.32,.38,.28,.27,'drop',1.14,.83,.02)),
      C(A('mound',0,.25,.9),A('sprout',.09,.24,.76,'sprout')),
      C(A('mound',.15,.2,.99),A('plant',.2,.2,1.22,'sprout'),A('kid',-.99,.32,.97,'cheer'))
    ],
    cover: [
      C(A('map',.08,.36,1.36,'still',.2),A('rain',.09,.26,1.42,'rain'),A('kid',-1.2,.23,1,'look-up')),
      C(A('map',.1,.34,1.18,'still',.14),A('kid',-.93,.25,.97,'point'),M('umbrella',-.84,.12,.26,.24,'lift',1.36,.14,.81),A('rain',.2,-.35,1.1,'rain')),
      C(A('map',.15,.47,1.13,'still',.18),A('umbrella',.17,.22,1.4,'still',.55),A('kid',-.84,.19,.98,'watch'),A('rain',1.48,-.25,1.1,'rain'))
    ],
    fur: [
      C(A('rabbit',.11,.24,1.18,'shiver'),A('snow',.08,.2,1.45,'snow')),
      C(A('rabbit',.05,.24,1.26,'breathe'),A('warmth',.03,.22,1.03,'pulse'),A('snow',1.74,-.45,.78,'snow')),
      C(A('rabbit',.06,.2,1.23,'cuddle'),A('heart',.18,.14,.59,'rise',1.19),A('snow',-1.49,-.32,.89,'snow'))
    ],
    giant: [
      C(A('tree',1.08,-.46,1.4),M('kid',-2.0,.08,.38,.25,'walk',.83)),
      C(A('tree',.72,-.54,1.61),A('kid',-.58,.45,.73,'look-up'),A('bird',.68,-.42,.44,'hover',2.35)),
      C(A('tree',.68,-.42,1.83),A('kid',-.58,.35,.53,'point'),A('girl',-1.28,.25,.54,'look-up'))
    ],
    groom: [
      C(A('cat',.04,.31,1.23,'wobble'),A('dust',.05,.36,.98,'dust',.33)),
      C(A('cat',.12,.29,1.23,'groom'),A('dust',.18,.49,.59,'fade',.39)),
      C(A('cat',.1,.23,1.2,'breathe'),A('spark',.57,.3,.7,'glow',1.09))
    ],
    mammal: [
      C(A('whale',-.7,.09,1.35,'swim'),M('calf',-.12,1.18,.2,.5,'swim',.61,.04,.13)),
      C(A('whale',-.47,-.04,1.4,'breathe'),M('calf',1.58,.05,.53,.48,'swim',.65,.13,.06)),
      C(A('whale',-1.0,-.3,1.04,'swim'),A('calf',.12,.08,.55,'swim'),A('book',1.47,.62,.92,'still',.33),A('pencil',1.21,.72,.8,'draw',.54))
    ],
    offspring: [
      C(A('duck',-.56,.13,1.07,'inspect'),A('nest',.49,.12,1.12),A('egg-gold',.52,.14,.77,'still',.17),A('egg-blue',.16,.15,.6,'still',.16)),
      C(A('nest',.15,.15,1.22),A('shell',.0,.19,.91),M('chick',.03,.03,.15,.15,'lift',.64,.03,.42),A('egg-gold',.5,.17,.63,'wobble',.14)),
      C(M('duck',-.5,1.36,-.1,-.3,'walk',1.05),M('chick',-1.22,.59,.22,.05,'hop',.59),M('chick',-1.85,-.03,.42,.22,'hop',.49))
    ]
  };

  function workshop(ctx) {
    const {THREE:T,helpers:h}=ctx;
    const models=window.ScoutModels;
    const ink=0x263541, cream=0xffe6ba, gold=0xf2af39, timber=0x985537, teal=0x2d9390;
    const group=()=>new T.Group();
    function put(parent,obj,x=0,y=0,z=0){obj.position.set(x,y,z);parent.add(obj);return obj;}
    function ball(g,c,x,y,z,rx,ry=rx,rz=rx){return put(g,h.ball(rx,ry,rz,c),x,y,z);}
    function box(g,c,x,y,z,w,ht,d){return put(g,h.box(w,ht,d,c),x,y,z);}
    function tube(g,c,x,y,z,top,bottom,height,sides=12){return put(g,h.cylinder(top,bottom,height,c,sides),x,y,z);}
    function tip(g,c,x,y,z,r,height){return put(g,h.cone(r,height,c),x,y,z);}
    function rod(g,c,a,b,r=.037){
      const aa=new T.Vector3(...a),bb=new T.Vector3(...b),line=bb.clone().sub(aa),m=h.cylinder(r,r,line.length(),c,8);
      m.position.copy(aa.add(bb).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),line.normalize());g.add(m);return m;
    }
    function eyes(g,x,y,z,r=.04){for(const s of [-1,1]){ball(g,ink,x,y,z*s,r,r*1.14,r*.68);ball(g,0xfffaf0,x+r*.22,y+r*.34,z*s+s*r*.52,r*.32);}}
    function person(type) {
      const g=group(),jacket={kid:0x17838b,girl:0xc0554d,dad:0x4675a8,guide:0x598353,pilot:0x955d35}[type];
      const skin=type==='girl'?0xad704f:type==='dad'?0xc0845b:0xe4ae7b;
      const torso=tube(g,jacket,0,.58,0,.16,.25,.53,10);torso.scale.z=.83;
      const legs=[],arms=[];
      for(const s of [-1,1]) {
        const leg=put(g,group(),0,.4,s*.104);legs.push(leg);
        box(leg,0x40576c,0,-.13,0,.14,.27,.13);ball(leg,0x553e34,.028,-.281,0,.12,.064,.087);
        const arm=put(g,group(),.025,.75,s*.19);arms.push(arm);
        ball(arm,jacket,.036,-.12,s*.026,.081,.17,.087);ball(arm,skin,.06,-.25,s*.034,.071);
      }
      const head=put(g,group(),0,.96,0);
      ball(head,skin,0,0,0,.227,.25,.211);ball(head,skin,.2,-.025,0,.075,.067,.068);eyes(head,.127,.048,.154,.031);
      ball(head,0x4d3630,-.041,.13,0,.22,.146,.2);
      if(type==='girl')ball(head,0x51372c,-.213,.015,0,.126,.115,.123);
      if(type==='dad')ball(head,0x7c4837,.134,-.102,0,.095,.089,.135);
      if(type==='pilot' || type==='guide'){
        const hat=tube(head,type==='guide'?0x638257:0x72482f,0,.17,0,.21,.23,.145);
        hat.scale.z=.9;box(head,type==='guide'?0x50764c:0x75472d,.093,.143,0,.46,.037,.43);
        if(type==='pilot'){for(const s of [-1,1])ball(head,0x94d9df,.17,.15,s*.111,.052,.06,.07);}
      }else if(type==='kid'){box(head,0xe5a045,0,.15,0,.37,.05,.38);ball(head,0x305b73,-.039,.195,0,.19,.095,.18);}
      g.userData={head,arms,legs};return g;
    }
    function quadruped(type) {
      const g=group(),fur={squirrel:0xae612c,hedgehog:0x975d3d,bear:0x956448,cub:0xbf8654,cat:0xc7793d,puppy:0xb88155}[type];
      const spiny=type==='hedgehog',bear=type==='bear'||type==='cub';
      const head=put(g,group(),.29,spiny?.43:.62,0),legs=[];
      ball(g,fur,-.055,.37,0,.45,.3,.255);
      ball(head,spiny?cream:fur,0,0,0,bear?.285:.239,spiny?.17:.243,.21);
      ball(head,cream,.15,-.065,0,.165,.115,.15);ball(head,ink,.279,-.045,0,.044,.044,.071);
      eyes(head,.13,.041,.155,.035);
      for(const sign of [-1,1]){
        if(type==='cat'||type==='squirrel'){const ear=tip(head,fur,-.052,.204,sign*.125,.095,.225);ear.rotation.z=.11;ball(head,0xe6a084,-.045,.197,sign*.151,.036,.052,.03);}
        else if(type==='puppy'){const ear=ball(head,0x805037,-.07,0,sign*.175,.095,.17,.055);ear.rotation.z=.32;}
        else if(!spiny){ball(head,fur,-.067,.16,sign*.143,.103);ball(head,0xd9987a,-.042,.179,sign*.173,.05);}
        for(const x of [-.27,.22]){
          const leg=put(g,group(),x,.24,sign*.145);legs.push(leg);ball(leg,fur,.015,-.09,0,.098,.14,.085);ball(leg,fur,.052,-.153,0,.112,.06,.092);
        }
      }
      if(type==='squirrel'){
        const tail=put(g,group(),-.34,.37,0);
        ball(tail,0x9a4e30,-.22,.18,0,.22,.32,.18).rotation.z=-.4;
        ball(tail,0xbb743c,-.2,.48,0,.237,.277,.19);ball(tail,0xdfa05a,-.13,.59,.008,.18,.15,.145);g.userData.tail=tail;
      } else if(spiny){
        for(let i=0;i<19;i++){const x=-.41+(i%5)*.13,z=(Math.floor(i/5)-1.5)*.105;tip(g,i%2?0x705040:0x79533a,x,.61-Math.abs(z)*.38,z,.095,.2).rotation.z=.36;}
      } else if(!bear){
        const tail=put(g,group(),-.42,.41,0);rod(tail,fur,[0,0,0],[-.14,.2,0],.07);rod(tail,fur,[-.14,.2,0],[-.14,.42,.03],.057);g.userData.tail=tail;
        if(type==='cat')for(const s of [-1,1])for(const y of [-.06,-.1])rod(head,0x695548,[.12,y,s*.12],[.23,y-.018,s*.245],.009);
      }
      g.userData.head=head;g.userData.legs=legs;return g;
    }
    function avian(type) {
      const g=group(), wings=[];
      const plumage={duck:0xd6c39e,chick:0xebc55e,owl:0x87674b,hummingbird:0x2caa8d,gull:0xf5efe0,eagle:0x794d37}[type];
      const headColor={duck:0x287c62,chick:0xf7d46f,owl:0xa48158,hummingbird:0x329c78,gull:0xf4f3e9,eagle:0xf7e7c9}[type];
      const bigEye=type==='owl',duck=type==='duck',chick=type==='chick';
      ball(g,plumage,-.07,.38,0,.42,bigEye?.36:.24,.235);
      const head=put(g,group(),.237,bigEye?.69:.62,0);
      ball(head,headColor,0,0,0,bigEye?.24:.21,bigEye?.25:.2,.197);
      if(bigEye)for(const s of [-1,1])ball(head,cream,.105,.02,s*.12,.108,.115,.079);
      eyes(head,.125,.032,.154,bigEye?.053:.034);
      if(duck)ball(head,0xef9e3c,.24,-.063,0,.163,.047,.111);
      else{const beak=tip(head,type==='hummingbird'?0x293f47:0xde9635,type==='hummingbird'?.34:.22,-.036,0,type==='hummingbird'?.044:.082,type==='hummingbird'?.46:.23);beak.rotation.z=-Math.PI/2;}
      for(const s of [-1,1]){
        const wing=put(g,group(),-.08,.46,s*.15);wings.push(wing);
        const extent=chick?.14:type==='eagle'||type==='gull'?.49:.30;
        ball(wing,plumage,-.04,.014,s*extent*.52,.23,.078,extent);
        ball(wing,type==='eagle'?0x5d443b:type==='gull'?0x677b88:plumage,-.16,.03,s*extent*1.15,.161,.056,extent*.76);
        rod(g,0xbe7934,[-.016,.2,s*.094],[-.008,.067,s*.102],.024);ball(g,0xce8839,.04,.043,s*.103,.12,.032,.055);
      }
      const tail=ball(g,plumage,-.45,.41,0,.27,.061,.135);tail.rotation.z=-.22;
      g.userData={wings,head};return g;
    }
    function whale(type) {
      const g=group(),c=type==='whale'?0x43849f:0x69aab7;
      ball(g,c,.06,.43,0,.77,.34,.32);ball(g,0xb8d7cd,.19,.28,0,.51,.19,.285);eyes(g,.45,.48,.235,.045);
      rod(g,c,[-.46,.42,0],[-.92,.53,0],.105);for(const s of [-1,1]){const fin=ball(g,c,-.98,.53,s*.14,.2,.056,.2);fin.rotation.y=s*.52;ball(g,c,.06,.33,s*.3,.185,.054,.18);}
      return g;
    }
    function snake() {
      const g=group();for(let i=0;i<13;i++)ball(g,i%3?0x75a659:0x92be65,-.65+i*.108,.12,Math.sin(i*.66)*.15,.123,.1,.12);
      ball(g,0x7caa59,.72,.16,.09,.19,.135,.15);eyes(g,.79,.2,.18,.028);return g;
    }
    function prop(type) {
      const g=group();
      const top=(x,y,z,c,w=.3)=>box(g,c,x,y,z,w,.035,w);
      function handles(x,y,z,r=.38){
        let prev;for(let i=0;i<=8;i++){const a=Math.PI*i/8,p=[x+Math.cos(a)*r,y+Math.sin(a)*r,z];if(prev)rod(g,timber,prev,p,.028);prev=p;}
      }
      switch(type) {
        case 'home':
          box(g,0xf2cf91,0,.54,0,1.3,1.08,1.0);box(g,0x986342,.15,.36,.51,.34,.72,.045);
          for(const s of [-1,1]){const roof=box(g,0xae6141,0,1.17,s*.29,1.56,.13,.82);roof.rotation.x=s*.58;}
          box(g,teal,-.36,.63,.515,.29,.31,.05);box(g,gold,-.36,.64,.548,.22,.235,.03);box(g,0x986a55,.37,1.39,-.18,.2,.43,.18);break;
        case 'sign':
          box(g,timber,0,.56,0,.12,1.1,.13);box(g,0xc7934c,-.16,.91,0,.72,.22,.1).rotation.z=.10;
          box(g,0xe1ba78,.18,.66,.014,.71,.22,.10).rotation.z=-.08;break;
        case 'nest':
          for(let i=0;i<11;i++){const a=i*2*Math.PI/11,m=ball(g,i%2?0x935e39:0xaf8452,Math.cos(a)*.385,.145,Math.sin(a)*.297,.178,.088,.083);m.rotation.y=-a+Math.PI/2;}
          ball(g,0x987444,0,.07,0,.44,.085,.34);break;
        case 'egg-blue': case 'egg-gold':
          ball(g,type==='egg-blue'?0x85c7ca:0xf4ce81,0,.3,0,.192,.271,.18);
          for(let i=0;i<4;i++)ball(g,type==='egg-blue'?0x5f9c9b:0xd99d64,-.09+.055*i,.24+.057*(i%3),.155,.024,.031,.014);break;
        case 'shell':
          ball(g,cream,-.23,.1,0,.241,.117,.21);ball(g,0xf6ddb7,.2,.1,0,.2,.1,.177);
          for(let i=0;i<4;i++)tip(g,cream,-.33+i*.082,.215,.077,.055,.14);break;
        case 'cave': case 'burrow':
          ball(g,type==='cave'?0x88847c:0x917952,0,.39,-.11,.88,.61,.6);
          ball(g,type==='cave'?0x4d5055:0x514332,0,.29,.385,.52,.397,.09);
          for(let i=0;i<4;i++)ball(g,type==='cave'?0x999382:0x80a65d,-.52+i*.34,.7-Math.abs(1.5-i)*.12,.09,.31,.19,.29);
          break;
        case 'gate':
          for(const x of [-.52,-.27,0,.27,.52]){box(g,0xb67b4b,x,.48,0,.135,.83,.1);tip(g,0xc28b55,x,.938,0,.095,.13);}
          box(g,timber,0,.65,-.08,1.25,.14,.12);box(g,timber,0,.22,-.07,1.26,.14,.13);break;
        case 'driver':case 'hammer':
          rod(g,0x707b86,[-.27,.21,0],[.43,.25,0],.045);ball(g,type==='driver'?0xca6a36:timber,-.26,.21,0,.212,.099,.097);if(type==='hammer')box(g,0x697988,.32,.24,0,.21,.27,.14);break;
        case 'screw': tube(g,0x677a83,0,.127,0,.07,.055,.24);tube(g,0xb0c2bf,0,.28,0,.13,.117,.072);break;
        case 'bell':tip(g,gold,0,.38,0,.28,.43);tube(g,0xd99333,0,.18,0,.29,.31,.07);ball(g,timber,0,.1,0,.055);rod(g,timber,[0,.56,0],[0,.78,0]);break;
        case 'clock':
          box(g,timber,0,.48,0,.095,.94,.098);{const m=tube(g,0x3e6571,0,.86,0,.35,.35,.115,20);m.rotation.x=Math.PI/2;const f=tube(g,cream,0,.86,.067,.302,.302,.02,20);f.rotation.x=Math.PI/2;}
          rod(g,ink,[0,.86,.086],[.02,1.06,.086],.017);rod(g,ink,[0,.86,.087],[.13,.91,.087],.02);break;
        case 'stump':tube(g,timber,0,.26,0,.3,.347,.52);tube(g,0xd3ad75,0,.531,0,.304,.3,.034);break;
        case 'tent':
          {const form=tip(g,0xdb974b,0,.61,-.12,.98,1.21);form.rotation.y=Math.PI/8;const flap=tip(g,0x685245,0,.36,.55,.42,.72);flap.scale.z=.18;}
          rod(g,timber,[-.86,.03,.68],[0,1.2,.04]);rod(g,timber,[.87,.03,.68],[0,1.2,.04]);break;
        case 'apple':case 'pear':case 'acorn':case 'seed':
          ball(g,{apple:0xe76a45,pear:0xa9b74b,acorn:0xbd8145,seed:0xa06543}[type],0,.218,0,.233,type==='seed'?.158:.219,.205);
          if(type==='pear')ball(g,0xb7bf55,.018,.36,0,.141,.17,.148);
          if(type==='acorn')ball(g,timber,0,.345,0,.247,.129,.224);
          if(type!=='seed'){rod(g,timber,[0,.34,0],[.046,.55,0],.027);ball(g,0x748e4b,.084,.49,0,.086,.036,.048);}break;
        case 'map':case 'book':case 'calendar':
          if(type==='calendar'){box(g,timber,0,.39,0,.57,.73,.12);box(g,cream,0,.38,.072,.53,.58,.029);box(g,0xbb5552,0,.67,.087,.55,.16,.033);for(let i=0;i<6;i++)box(g,i===4?0xb76045:teal,(i%3-1)*.137,.43-Math.floor(i/3)*.13,.09,.073,.07,.02);}
          else{box(g,type==='book'?0xc36e4f:0xd8b97d,0,.066,0,.72,.095,.5);top(0,.124,0,cream,.48);for(let i=0;i<4;i++)box(g,type==='book'?0x9daaa3:0x78a073,-.19+i*.105,.146,Math.sin(i)*.10,.09,.011,.11);}
          break;
        case 'table':box(g,0xb0794c,0,.637,0,1.78,.12,.84);for(const x of [-.68,.68])for(const z of [-.29,.29])box(g,timber,x,.302,z,.1,.605,.1);break;
        case 'stove':box(g,0x68808a,0,.32,0,.81,.62,.61);box(g,0xd58646,0,.26,.32,.38,.27,.035);break;
        case 'pot':case 'bowl':tube(g,type==='pot'?0x586a72:0xd27c48,0,.21,0,.35,.21,.34,16);tube(g,0xf2ad51,0,.389,0,.314,.314,.019,16);
          if(type==='pot')for(const s of [-1,1])box(g,0x485b65,s*.37,.28,0,.15,.08,.1);break;
        case 'spoon':rod(g,timber,[-.32,.3,0],[.19,.34,0],.036);ball(g,0xb18553,.25,.34,0,.117,.046,.087);break;
        case 'basket':tube(g,0xba874e,0,.204,0,.36,.28,.385,9);handles(0,.38,0,.31);for(const s of [-1,1])ball(g,s<0?0xc95339:0xd5ac51,s*.107,.355,0,.137);break;
        case 'bread':ball(g,0xc98d52,0,.139,0,.37,.18,.158);for(let i=0;i<3;i++)rod(g,0xf3c78a,[-.16+i*.13,.292,-.04],[-.08+i*.13,.292,.055],.025);break;
        case 'shoe':ball(g,0x579498,.07,.112,0,.29,.115,.162);ball(g,0x426d74,-.07,.208,0,.127,.086,.118);break;
        case 'bow':case 'lace':rod(g,cream,[-.31,.053,.13],[.02,.09,-.04],.03);rod(g,cream,[.02,.09,-.04],[.34,.049,.17],.029);
          if(type==='bow'){handles(-.08,.073,0,.10);handles(.1,.073,0,.1);}break;
        case 'flower':rod(g,0x5e884b,[0,.03,0],[0,.7,0],.039);ball(g,0x70a058,-.107,.29,0,.16,.055,.083);for(let i=0;i<6;i++){const a=i*Math.PI/3;ball(g,0xda6564,Math.cos(a)*.137,.72+Math.sin(a)*.125,0,.128,.125,.06);}ball(g,gold,0,.72,.06,.111);break;
        case 'sandwich':for(let i=0;i<4;i++)box(g,[0xe8b776,0x7aab5c,0xc65c4e,0xffd68f][i],0,.06+i*.055,0,.5,.062,.35).rotation.y=i*.026;break;
        case 'campfire':for(let i=0;i<6;i++){const a=i*Math.PI/3;ball(g,0x879291,Math.cos(a)*.26,.077,Math.sin(a)*.22,.127,.075,.107);}
          tip(g,0xe57136,0,.294,0,.19,.56);tip(g,0xffcc62,.05,.252,.09,.094,.39);break;
        case 'lantern':box(g,timber,0,.08,0,.3,.08,.28);box(g,0xffcb66,0,.295,0,.225,.36,.202);tip(g,0x6f7a75,0,.545,0,.226,.16);handles(0,.57,0,.09);break;
        case 'hole':case 'mound':case 'pad':case 'water':ball(g,{hole:0x66503c,mound:0xae8760,pad:0x84b75e,water:0x61bbcc}[type],0,type==='mound'?.089:.018,0,type==='water'?.82:.46,type==='mound'?.14:.045,type==='water'?.46:.348);break;
        case 'reeds':for(let i=0;i<6;i++){const x=(i%3-1)*.13,z=(i%2)*.085;rod(g,0x689250,[x,0,z],[x+.064,.6+.15*(i%3),z],.027);ball(g,0xab794c,x+.064,.59+.15*(i%3),z,.04,.098,.041);}break;
        case 'dragonfly':case 'binoculars':
          if(type==='dragonfly'){ball(g,teal,0,.12,0,.23,.047,.047);for(const s of [-1,1])ball(g,0xaddecc,.015,.14,s*.145,.11,.023,.162);}
          else{for(const s of [-1,1]){const f=tube(g,ink,0,.12,s*.121,.102,.076,.39);f.rotation.z=-Math.PI/2;ball(g,teal,.2,.12,s*.121,.018,.077,.076);}box(g,timber,0,.13,0,.1,.082,.22);}break;
        case 'tower':for(const x of [-.43,.43])for(const z of [-.31,.31])box(g,timber,x,.7,z,.105,1.43,.10);
          box(g,0xb98c58,0,1.45,0,1.12,.1,.89);for(let i=0;i<5;i++)rod(g,timber,[-.52,.17+i*.235,.38],[-.29,.17+i*.235,.38],.029);
          rod(g,timber,[-.43,.15,-.29],[.43,1.3,-.29],.041);rod(g,timber,[.43,.15,-.29],[-.43,1.3,-.29],.041);break;
        case 'heart':
          ball(g,0xdd766b,-.11,.22,0,.161,.152,.091);ball(g,0xdd766b,.11,.22,0,.161,.152,.091);{const m=tip(g,0xda6e64,0,.076,0,.212,.25);m.rotation.z=Math.PI;m.scale.z=.5;}break;
        case 'spark':
          for(let i=0;i<3;i++){const x=[0,.23,-.21][i],y=[.23,.43,.52][i],r=[.075,.047,.038][i];tip(g,gold,x,y+r,0,r,r*2);tip(g,gold,x,y-r,0,r,r*2).rotation.z=Math.PI;}break;
        case 'snow':case 'rain':case 'dust':
          for(let i=0;i<16;i++){const x=Math.sin(i*4.95)*.87,y=.2+(i*53%21)/20*1.25,z=Math.cos(i*2.81)*.35;
            if(type==='rain')rod(g,0x64a8c4,[x,y,z],[x-.04,y-.14,z],.011);else ball(g,type==='dust'?0xb18b63:0xfefff2,x*(type==='dust'?.35:1),y*(type==='dust'?.47:1),z,.027+(i%3)*.01);}
          break;
        case 'warmth':
          for(let i=0;i<4;i++)rod(g,0xf0bc68,[i*.2-.31,.84,0],[i*.2-.25,1.14+(i%2)*.13,0],.028);break;
        case 'sprout':case 'plant':{
          const ht=type==='plant'?1.15:.55;rod(g,0x6a984d,[0,.025,0],[.025,ht,0],.032);for(let i=0;i<(type==='plant'?5:2);i++){const s=i%2?-1:1;const leaf=ball(g,i%2?0x5fa364:0x8bbc60,s*.112,.32+i*.14,0,.143,.062,.07);leaf.rotation.z=s*.57;}break;}
        case 'umbrella':
          rod(g,timber,[0,.03,0],[0,.87,0],.03);for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(g,i%2?0xda9854:0xe66f5b,Math.cos(a)*.21,.70,Math.sin(a)*.21,.29,.15,.28);}
          ball(g,0xe87b58,0,.805,0,.24,.14,.24);break;
        case 'pack':box(g,0x967047,0,.29,0,.4,.54,.3);box(g,0xd1a55f,0,.249,.18,.33,.213,.088);handles(0,.55,0,.11);break;
        case 'glass':{
          const lens=tube(g,0x799e9c,0,.34,0,.19,.19,.055);lens.rotation.x=Math.PI/2;
          const gl=tube(g,0xc4e2dc,0,.34,.031,.144,.144,.012);gl.rotation.x=Math.PI/2;rod(g,timber,[-.10,.23,0],[-.32,.012,0],.041);break;}
        case 'pencil':
          rod(g,gold,[-.14,.4,0],[.19,.06,0],.045);rod(g,ink,[.19,.06,0],[.23,.02,0],.018);break;
        case 'bed':box(g,0xa57653,0,.123,0,.99,.22,.69);box(g,0x86b9ae,0,.244,0,1.02,.075,.69);ball(g,cream,.29,.31,0,.19,.07,.26);break;
        case 'moon':ball(g,0xf2d782,0,.19,0,.235,.239,.081);break;
        case 'leaf':ball(g,0xc9a257,.02,.045,0,.21,.042,.097);break;
        default: throw Error('Missing story prop: '+type);
      }
      return g;
    }
    function make(type) {
      if(['kid','girl','dad','guide','pilot'].includes(type))return person(type);
      if(['squirrel','hedgehog','bear','cub','cat','puppy'].includes(type))return quadruped(type);
      if(['duck','chick','owl','hummingbird','gull','eagle'].includes(type))return avian(type);
      if(type==='whale'||type==='calf')return whale(type);
      if(type==='snake')return snake();
      if(['plane','fox','frog','rabbit','turtle','bird','tree','rock'].includes(type))return models[type]();
      return prop(type);
    }
    return {make,put,ball,box,tube,tip,rod};
  }

  const creatures=new Set(['kid','girl','dad','guide','pilot','squirrel','hedgehog','bear','cub','cat','puppy','duck','chick','owl','hummingbird','gull','eagle','whale','calf','snake','plane','fox','frog','rabbit','turtle','bird']);
  function batchScenery(ctx) {
    const {root,THREE:T}=ctx,parts=new Map(),batches=[];
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert();
    root.traverse(node=>{
      if(!node.isMesh||node.children.length||Array.isArray(node.material)||node.material.transparent)return;
      const key=node.geometry.uuid+'/'+node.material.uuid;
      if(!parts.has(key))parts.set(key,[]);
      parts.get(key).push(node);
    });
    for(const meshes of parts.values()){
      if(meshes.length<3)continue;
      const first=meshes[0],batch=new T.InstancedMesh(first.geometry,first.material,meshes.length);
      meshes.forEach((mesh,i)=>{
        batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld));
        mesh.removeFromParent();
      });
      batch.computeBoundingSphere();root.add(batch);batches.push(batch);
    }
    return ()=>batches.forEach(batch=>batch.dispose());
  }
  function world(ctx,kit,terrain,key) {
    const {root,THREE:T}=ctx;
    const {put,ball,tube,box,rod}=kit;
    const dark=terrain==='night',waterStory=key==='mammal',wood=terrain==='woods'||terrain==='trail';
    const sand=terrain==='shore',water=terrain==='pond'||sand,alpine=terrain==='mountain';
    const sky=dark?0x778ab0:alpine?0xaacde5:0xb9e0e4;
    ctx.scene.background=new T.Color(sky);ctx.scene.fog=new T.Fog(sky,14,38);
    const island=tube(root,waterStory?0x699fad:0xb38f68,0,-.34,-.02,3.64,3.24,.59,48);island.scale.set(1.12,1,.66);
    const surface=tube(root,waterStory?0x58adbc:sand?0xe6c48d:dark?0x7e997b:0xaac978,0,-.066,-.02,3.67,3.63,.12,48);surface.scale.set(1.12,1,.66);
    for(let i=0;i<13;i++){
      const a=i*Math.PI*2/13,r=3.46,s=.17+(i%3)*.065;
      ball(root,i%2?0xbba78c:0x9b9e89,Math.cos(a)*r*1.09,-.28,Math.sin(a)*r*.67,s*1.16,s,s*.8);
    }
    if(terrain==='pond' || waterStory) {
      const pond=ball(root,waterStory?0x67bac8:0x70bbc0,waterStory?0:.74,.008,-.53,waterStory?3.32:1.79,.026,waterStory?1.67:.87);
      for(let i=0;i<5;i++){const x=(i-2)*.54+.45;box(root,0xa1d9d5,x,.043,-.55+(i%2)*.46,.28,.007,.039);}
      pond.rotation.y=-.08;
    }
    if(!waterStory && (wood || alpine || terrain==='village')) {
      rod(root,0xd5bf8b,[-3.58,-.115,.6],[.18,-.115,.2],.19);
      rod(root,0xd5bf8b,[.04,-.115,.2],[2.92,-.115,-1.24],.19);
      if(key==='decide')rod(root,0xd5bf8b,[.04,-.115,.2],[-1.72,-.115,.56],.19);
    }
    for(let i=0;i<6;i++){
      const x=[-3.06,-2.38,-1.54,1.2,2.26,3.14][i],z=[-.74,-1.33,-1.8,-1.79,-1.42,-.85][i];
      if(waterStory){const w=ball(root,0x83c8ce,x,.02,z,.26,.038,.09);w.rotation.y=.21;continue;}
      if(terrain==='sky'||terrain==='shore'&&i%2===0){put(root,window.ScoutModels.rock(0xaeac95),x,0,z).scale.setScalar(.35+i%2*.19);continue;}
      const tree=put(root,window.ScoutModels.tree(sand?'palm':alpine||dark?'pine':'oak'),x,0,z);
      tree.scale.setScalar((wood?.66:.57)+(i%3)*.09);
    }
    if(!waterStory){
      for(let i=0;i<10;i++){const x=-3.3+i*.71,z=1.28+(i%3)*.12;
        if(i%3===1){const r=put(root,window.ScoutModels.rock(),x,.011,z);r.scale.setScalar(.17);}
        else{const col=i%3?0xeab77f:0xe8cf8a;ball(root,0x80a262,x,.064,z,.1,.062,.075);ball(root,col,x+.03,.126,z,.045);}
      }
    }
    if(terrain==='village')for(const [x,z,s] of [[-2.4,-1.4,.65],[2.16,-1.44,.61]]){
      const cottage=put(root,kit.make('home'),x,0,z);cottage.scale.setScalar(s);
    }
    for(let i=0;i<4;i++){
      const x=[-6,-3.8,2.8,6.5][i],z=-4.6-(i%2)*1.3;
      const hill=ctx.helpers.cone(2.5,alpine?2.96:1.9,alpine?0x9eb4bf:0xaac9bc,7);put(root,hill,x,-1.17,z);
      if(alpine)put(root,ctx.helpers.cone(.65,.76,0xdfe8df,7),x,-.04,z);
    }
    const skyDisk=dark?0xffde99:0xffdfa0;
    ball(root,skyDisk,-2.38,1.43,-3.64,.28,.28,.28);
    for(let i=0;i<4;i++){
      const x=-5.4+i*3.45,y=1.37+(i%2)*.24,z=-3.68-i%3*.3;
      if(dark){ball(root,0xffeab5,x,y,z,.045);continue;}
      for(const [dx,dy,r] of [[-.27,0,.31],[.04,.104,.41],[.34,-.005,.28]])ball(root,0xfff7df,x+dx,y+dy,z,r,.19+dy,r*.49);
    }
  }
  function mount(host,key,terrain,initial=0) {
    const shots=films[key];
    if(!shots||!window.Scout3D||!window.ScoutModels)return null;
    let setShot=null,seek=null;
    const stage=window.Scout3D.mount(host,{camera:[1.85,3.32,8.95],target:[0,.86,0],span:3.82,minWidth:6.95},ctx=>{
      const kit=workshop(ctx),pool=new Map();
      world(ctx,kit,terrain,key);
      const clearBatches=batchScenery(ctx);
      let current=[],elapsed=0,manual=null;
      const actorLayer=new ctx.THREE.Group();ctx.root.add(actorLayer);
      function pose(a,t,time,reduce) {
        const {spec,node}=a;
        const {type,motion:m,size,x,y,z}=spec;
        const tx=spec.toX??x,ty=spec.toY??y,tz=spec.toZ??z;
        const smooth=t*t*(3-2*t),step=reduce?0:Math.sin(time*8),idle=reduce?0:Math.sin(time*2.7);
        let xx=x+(tx-x)*smooth, yy=y+(ty-y)*smooth, zz=z+(tz-z)*smooth;
        let heading=0, pitch=0, roll=0,scale=size;
        if(creatures.has(type)){
          const dir=m==='back-fly'?1:tx!==x?Math.sign(tx-x):x>0.1?-1:1;
          heading=dir<0?Math.PI+.21:-.21;
          if(!reduce)yy+=Math.abs(idle)*.009;
        }
        switch(m){
          case 'walk':case 'climb': yy+=Math.abs(step)*.054;roll=step*.024;break;
          case 'hop':yy+=Math.abs(step)*.126;roll=step*.07;break;
          case 'leap':yy+=Math.sin(t*Math.PI)*.91;roll=Math.sin(t*Math.PI*2)*.22;break;
          case 'fly':case 'back-fly':case 'hover':yy+=idle*.045;roll=idle*.028;break;
          case 'dive':yy-=Math.sin(Math.PI*t)*.25;roll=-.24*Math.sin(t*Math.PI);break;
          case 'pass':yy+=Math.sin(Math.PI*t)*.17;roll=idle*.05;break;
          case 'watch':case 'inspect':roll=-.13*smooth;break;
          case 'look-left':heading+=smooth*2.21;break;
          case 'quick-look':heading+=Math.sin(t*Math.PI)*1.08;break;
          case 'turn':heading+=smooth*1.47;break;
          case 'look-up':roll=.2*smooth;break;
          case 'call':case 'nod':roll=step*.078;break;
          case 'point':roll=.09;break;
          case 'shiver':xx+=step*.036;break;
          case 'cuddle':roll=.07+idle*.04;break;
          case 'stir':case 'draw':zz+=step*.079;xx+=idle*.064;roll=step*.09;break;
          case 'cheer':yy+=Math.max(0,step)*.105;break;
          case 'dig':roll=-.16+step*.12;break;
          case 'twist':pitch=time*4;break;
          case 'loose':roll=-.027;break;
          case 'wobble':case 'ring':case 'flip':roll=step*.12;break;
          case 'trip':roll=-.7*smooth;yy+=Math.sin(t*Math.PI)*.23;break;
          case 'grow':case 'sprout':scale*=.2+.8*smooth;break;
          case 'rise':yy+=smooth*.34;scale*=.7+.3*smooth;break;
          case 'slither':case 'swim':zz+=step*.049;heading+=idle*.066;break;
          case 'settle':case 'sleep':roll=-.08;break;
          case 'restless':yy+=Math.abs(step)*.12;xx+=idle*.115;break;
          case 'glow':case 'pulse':scale*=1+idle*.055;break;
          case 'snow':case 'rain':case 'dust': yy+=(reduce?0:1-(time*.72)%1)*.21;xx+=idle*.046;break;
          case 'fade':scale*=1-smooth*.86;break;
          case 'groom':roll=-.12+step*.11;break;
        }
        node.position.set(xx,yy,zz);node.rotation.set(pitch,heading,roll,'YXZ');node.scale.setScalar(scale);
        const rig=node.userData;
        if(rig.wings)rig.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(reduce?.17:Math.sin(time*(type==='hummingbird'?19:9))*.56));
        if(rig.legs)rig.legs.forEach((leg,i)=>leg.rotation.z=['walk','climb','hop','creep','dig','restless','groom'].includes(m)?step*(i%2?-.25:.25):0);
        if(rig.arms)rig.arms.forEach((arm,i)=>arm.rotation.z=m==='cheer'?2.35+step*.14:m==='point'?1.2:m==='watch'||m==='inspect'?.57:step*(i?-.13:.13));
        if(rig.head && ['groom','inspect','quick-look','look-up'].includes(m))rig.head.rotation.z=m==='look-up'?.16:-.12+.08*step;
        else if(rig.head)rig.head.rotation.z=0;
        if(rig.propeller)rig.propeller.rotation.x=reduce?0:time*14;
        if(rig.tail)rig.tail.rotation.y=idle*.15;
        a.shadow.position.set(xx,.017,zz);
        const fade=Math.max(.40,1-Math.max(0,yy)*.2);
        a.shadow.scale.setScalar(size*fade);
      }
      function stepAll(dt) {
        if(manual===null)elapsed+=dt;else elapsed=manual*2.25;
        const reduced=ctx.reduced(),t=manual??(reduced?1:Math.min(1,elapsed/2.25));
        for(const actor of current)pose(actor,t,reduced?0:elapsed,reduced);
      }
      seek=fraction=>{manual=fraction;stepAll(0);ctx.render();};
      setShot=index=>{
        manual=null;
        const i=Math.min(2,Math.max(0,Number(index)||0));
        for(const a of current){a.node.visible=false;a.shadow.visible=false;}
        const used={};elapsed=0;
        current=shots[i].map(spec=>{
          const id=spec.type+':'+(used[spec.type]||0);used[spec.type]=(used[spec.type]||0)+1;
          if(!pool.has(id)){
            const node=kit.make(spec.type),shadow=window.ScoutModels.groundShadow(creatures.has(spec.type)?.33:.24);
            node.userData.storyTarget=true;
            actorLayer.add(node,shadow);pool.set(id,{node,shadow});
          }
          const obj=pool.get(id);obj.node.visible=true;obj.shadow.visible=true;return {...obj,spec};
        });
        stepAll(0);ctx.render();
      };
      setShot(initial);ctx.frame((_,dt)=>stepAll(dt));
      ctx.pick(hits=>{
        const onActor=hits.some(hit=>{for(let o=hit.object;o&&o!==actorLayer;o=o.parent)if(o.userData.storyTarget)return true;return false;});
        if(onActor)host.dispatchEvent(new CustomEvent('storypick',{bubbles:true}));
      });
      return clearBatches;
    });
    return stage?{seek:value=>seek(value),setShot:(i)=>setShot(i),dispose:()=>stage.dispose()}:null;
  }
  window.Story3D={mount};
})();
