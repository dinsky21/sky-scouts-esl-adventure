(() => {
  'use strict';

  const tau=Math.PI*2;
  const cache=new WeakMap();
  const H=400;
  function rand(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  function path(c,commands,fill,stroke,width=1) {
    c.beginPath();
    for(const [op,...v] of commands)c[op](...v);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  const M=(x,y)=>['moveTo',x,y],L=(x,y)=>['lineTo',x,y],Q=(...v)=>['quadraticCurveTo',...v],B=(...v)=>['bezierCurveTo',...v],Z=['closePath'];
  function shape(c,arr,fill,stroke,width){path(c,arr,fill,stroke,width);}
  function line(c,arr,color,width=1){path(c,arr,null,color,width);}
  function ellipse(c,x,y,rx,ry,color,angle=0,stroke=null,width=1){
    c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,tau);c.fillStyle=color;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function grad(c,x,y,xx,yy,stops){
    const g=c.createLinearGradient(x,y,xx,yy);stops.forEach(([n,col])=>g.addColorStop(n,col));return g;
  }
  function shift(c,x,y,sx,sy,paint){
    c.save();c.translate(x,y);c.scale(sx,sy);paint();c.restore();
  }
  function star(c,x,y,r,color){
    shape(c,[M(x,y-r),Q(x+.18*r,y-.15*r,x+r,y),Q(x+r*.17,y+r*.12,x,y+r),Q(x-r*.15,y+r*.16,x-r,y),Q(x-r*.16,y-r*.12,x,y-r),Z],color);
  }
  function leaf(c,x,y,l,w,a,color,vein){
    c.save();c.translate(x,y);c.rotate(a);
    shape(c,[M(0,0),Q(-w,-l*.40,0,-l),Q(w*1.12,-l*.59,0,0),Z],color);
    if(vein)line(c,[M(0,-l*.16),Q(-.4,-l*.49,0,-l*.81)],vein,1);
    c.restore();
  }
  function pine(c,x,y,h,clr,side){
    const w=h*.24;
    shape(c,[M(x,y-h),L(x+w*.36,y-h*.69),L(x+w*.23,y-h*.70),L(x+w*.61,y-h*.44),L(x+w*.42,y-h*.46),L(x+w*.86,y-h*.21),L(x+w*.66,y-h*.23),L(x+w,y),Q(x,y+h*.04,x-w,y),L(x-w*.67,y-h*.24),L(x-w*.87,y-h*.21),L(x-w*.43,y-h*.46),L(x-w*.60,y-h*.44),L(x-w*.22,y-h*.71),L(x-w*.35,y-h*.69),Z],clr);
    if(side)shape(c,[M(x,y-h),L(x+w*.36,y-h*.69),L(x+w*.22,y-h*.70),L(x+w*.61,y-h*.44),L(x+w*.42,y-h*.46),L(x+w*.86,y-h*.21),L(x+w*.66,y-h*.23),L(x+w,y),Q(x+w*.30,y+h*.04,x+w*.03,y),L(x+w*.18,y-h*.16),L(x+w*.02,y-h*.34),L(x+w*.15,y-h*.43),L(x-w*.01,y-h*.62),Z],side);
  }
  function bushes(c,x,y,w,h,palette,seed){
    const r=rand(seed),[dark,mid,light]=palette;
    c.save();c.translate(x,y);c.scale(w/100,h/42);
    shape(c,[M(-53,2),Q(-56,-13,-44,-14),Q(-44,-25,-30,-22),Q(-30,-35,-17,-30),Q(-5,-47,7,-33),Q(19,-39,29,-26),Q(41,-28,43,-17),Q(57,-12,51,1),Q(2,11,-53,2),Z],dark);
    for(let i=0;i<13;i++){
      const xx=-43+i*7.2,ht=(1-Math.abs(xx)/57)*17+4+r()*9;
      ellipse(c,xx,-ht*.66,6+r()*6,ht*.55,i%3===0?light:mid,-.42+r()*.82);
    }
    for(let i=0;i<22;i++){
      const xx=-42+r()*85,yy=-4-r()*(1-Math.abs(xx)/52)*22;
      leaf(c,xx,yy,4+r()*6,2+r()*2,-1.0+r()*2,i%4===0?light:mid);
    }
    c.restore();
  }
  function fern(c,x,y,s,flip=1,col='#388366',hi='#64a678'){
    shift(c,x,y,flip*s,s,()=>{
      line(c,[M(0,0),Q(6,-18,24,-33)],col,2.1);
      for(let i=0;i<6;i++){
        const t=(i+.35)/7,xx=2+20*t*t,yy=-33*t;
        leaf(c,xx,yy,13*(1-t)+4,3.2*(1-t)+.8,-.9+.15*t,col);
        leaf(c,xx,yy,15*(1-t)+3,3.1*(1-t)+.9,1.2-.18*t,hi);
      }
    });
  }
  function mushroom(c,x,y,s,col){
    shift(c,x,y,s,s,()=>{
      shape(c,[M(-1,0),Q(-3,-8,0,-13),L(4,-12),Q(3,-6,6,-1),Q(2,2,-1,0),Z],'#f2d8a3');
      shape(c,[M(-9,-10),Q(-7,-20,-1,-20),Q(7,-20,11,-12),Q(13,-8,4,-8),Q(-5,-7,-9,-10),Z],col||'#dd7354','#935b46',.75);
      ellipse(c,-3,-16,2.0,1.3,'#ffe9bb',-.44);ellipse(c,5,-13,1.55,1.15,'#fbe3ad');
    });
  }
  function trunk(c,x,y,h,wide,colors,seed){
    const [shadow,base,ridge]=colors,r=rand(seed);
    shift(c,x,y,wide/52,h/250,()=>{
      shape(c,[M(-43,3),Q(-24,-8,-22,-40),Q(-17,-88,-21,-139),L(-30,-209),L(-39,-249),L(16,-256),Q(12,-182,21,-143),Q(27,-118,29,-80),Q(27,-41,37,-17),Q(41,-7,55,2),Q(33,7,12,1),L(-1,8),L(-13,3),L(-26,7),Z],base);
      shape(c,[M(3,-252),L(17,-252),Q(11,-187,21,-143),Q(32,-105,29,-72),Q(28,-19,55,2),L(33,4),Q(19,-13,16,-45),Q(9,-84,13,-113),Q(16,-134,7,-165),Z],shadow);
      shape(c,[M(-32,-249),L(-21,-249),Q(-5,-183,-9,-151),Q(-13,-119,-8,-100),Q(0,-63,-11,-28),Q(-14,-10,-26,2),L(-42,5),Q(-22,-10,-21,-40),Q(-16,-93,-21,-144),Z],ridge);
      for(let i=0;i<14;i++){
        const xx=-19+r()*43,yy=-10-r()*230,dd=9+r()*32;
        line(c,[M(xx,yy),Q(xx+4,yy-dd*.35,xx-1,yy-dd)],i%3?shadow:ridge,1.3+r()*2.2);
      }
      line(c,[M(-13,-126),B(-19,-137,-8,-148,-4,-138),Q(0,-126,-8,-119)],shadow,2.1);
    });
  }
  function scenery(c,w){
    const r=rand(5893);
    const sky=grad(c,0,0,0,H,[[0,'#95ccca'],[.42,'#d2dfb5'],[.73,'#e6d8a3'],[1,'#839b75']]);c.fillStyle=sky;c.fillRect(0,0,w,H);
    const sunX=w*.73;
    const halo=c.createRadialGradient(sunX,72,8,sunX,72,185);halo.addColorStop(0,'#fff3bdc4');halo.addColorStop(1,'#fff2c000');c.fillStyle=halo;c.fillRect(0,0,w,255);
    ellipse(c,sunX,69,22,22,'#ffecac');
    for(let k=0;k<5;k++){
      const x=(k*.21+.08)*w,y=29+Math.sin(k*2.4)*11,ww=20+12*r();
      shape(c,[M(x-ww,y+6),Q(x-ww*.76,y-5,x-ww*.31,y),Q(x,y-15,x+ww*.32,y-4),Q(x+ww*.72,y-8,x+ww,y+4),Q(x,y+9,x-ww,y+6),Z],'#e2eccea8');
    }
    for(let j=0;j<3;j++){
      const col=['#a5c9b5','#91b7a4','#80aa95'][j],base=150+j*18;
      const pts=[M(-20,235),L(-20,base)];
      for(let k=0;k<=w+50;k+=23)pts.push(L(k,base-Math.sin(k/77+j*.9)*18-Math.sin(k/35+j*.67)*8-r()*8));
      pts.push(L(w+60,235),Z);shape(c,pts,col);
    }
    for(let i=-2;i<w/24+2;i++){
      const x=i*24+9*r(),y=202+14*r(),h=44+r()*53;
      pine(c,x,y,h,'#78a491','#85b09a');
    }
    const mist=grad(c,0,135,0,245,[[0,'#cce1c100'],[.70,'#cce1c17d'],[1,'#b9cfa900']]);c.fillStyle=mist;c.fillRect(0,127,w,135);
    for(let i=0;i<16;i++){
      const x=r()*w,h=r()*62+81,y=225+9*r();c.strokeStyle='#73a18a';c.lineWidth=r()*3+3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-h*.5,x-4,y-h);c.stroke();
      if(i%3===0)pine(c,x,y-3,h,'#6b9b82','#77a98b');
    }
    // Sunlight passes behind the giant through breaks in the canopy.
    for(const [p,wd] of [[.74,25],[.79,11],[.60,14]]){
      shape(c,[M(w*p,0),L(w*p+wd,0),L(w*p-75,244),L(w*p-154,244),Z],'#fff1bc26');
    }
    // A cool shaded line of trees frames the warm, open middle of the scene.
    for(const side of [0,1])for(let j=0;j<3;j++){
      const offset=(j*.082+.02)*w;const x=side?w-offset:offset;
      trunk(c,x,242,269-j*19,18+j*3,['#649480','#72a28a','#86ae91'],32+j+side*67);
    }
    for(let i=-1;i<w/57+2;i++){
      const x=i*57;
      bushes(c,x,238+Math.sin(i)*7,88,46+r()*13,['#649978','#79a781','#8cb78a'],i*17+1984);
    }
    const plane=grad(c,0,227,0,345,[[0,'#9ab678'],[.58,'#a6ba75'],[1,'#7da26b']]);
    shape(c,[M(0,242),Q(w*.24,220,w*.46,237),Q(w*.72,248,w,225),L(w,H),L(0,H),Z],plane);
  }
  function pathFloor(c,w){
    const r=rand(28842);
    const floor=grad(c,0,242,0,H,[[0,'#7e9c66'],[.37,'#a3b373'],[.70,'#a6af6a'],[1,'#4f8065']]);
    shape(c,[M(0,267),Q(.13*w,248,.30*w,254),Q(.47*w,267,.68*w,253),Q(.85*w,240,w,254),L(w,H),L(0,H),Z],floor);
    shape(c,[M(-10,305),Q(.15*w,292,.32*w,304),Q(.51*w,299,.68*w,300),Q(.87*w,288,w+13,301),L(w+10,337),Q(.82*w,332,.66*w,347),Q(.51*w,355,.36*w,340),Q(.23*w,335,.08*w,347),L(-11,346),Z],
      grad(c,0,289,0,352,[[0,'#b99768'],[.26,'#d6b681'],[.64,'#e7c992'],[1,'#c6a979']]));
    for(let i=0;i<115;i++){
      const x=r()*w,y=299+r()*35,ww=1+r()*6;
      if(i%3)ellipse(c,x,y,ww,r()*.8+.42,i%2?'#eedaad':'#c6aa7c',r()*.2-.1);
      else line(c,[M(x,y),Q(x+ww*.5,y-1,x+ww,y-.4)],'#d6b786',.95);
    }
    for(let i=0;i<w/10;i++){
      const x=r()*w,y=263+r()*32,hh=2+r()*5;
      line(c,[M(x-2,y-hh),Q(x+1,y-1,x,y+1),L(x+3,y-hh*.6)],i%2?'#799a64':'#b4bd7f',1);
    }
    for(let i=0;i<14;i++){
      const x=(i+.3)*w/14,y=339+5*Math.sin(i*.8);
      if(i%3===0)line(c,[M(x-5,y+2),Q(x,y-1,x+9,y)],'#aa9d6d',1.2);
    }
  }
  function nearTree(c,w,right){
    const x=right?w*.98:w*.030;
    const mirror=right?-1:1;
    shift(c,x,284,mirror,1,()=>{
      shape(c,[M(-29,-123),Q(14,-173,42,-191),Q(73,-215,112,-223),Q(68,-205,58,-190),Q(44,-170,9,-146),Q(-6,-120,-9,-100),Z],'#506a55');
      shape(c,[M(32,-181),Q(56,-213,76,-251),Q(65,-205,52,-183),Z],'#55785e');
      trunk(c,0,0,345,46,['#466451','#637a57','#859268'],right?681:785);
      for(let i=0;i<4;i++){const angle=-.2+i*.47;leaf(c,13+i*9,-150-i*3,10,4.0,angle,'#8eaa6e');}
    });
  }
  function hollow(c,w){
    const x=routeX(w,0),y=trailY(0)+4,s=Math.min(1,w/620+.15);
    shift(c,x-6*s,y,s,s,()=>{
      ellipse(c,-6,2,49,9,'#526b4d65');
      shape(c,[M(-52,5),Q(-35,-5,-33,-30),Q(-33,-58,-18,-65),Q(1,-72,16,-60),Q(38,-52,35,-21),Q(37,-6,48,1),Q(40,8,25,6),L(-4,11),Z],'#836f49','#5e6045',1.8);
      shape(c,[M(-36,-11),Q(-28,-33,-25,-49),Q(-24,-58,-13,-61),Q(-32,-30,-20,-10),L(-25,6),L(-43,4),Z],'#aa915c');
      ellipse(c,3,-23,21,31,'#655c42',-.05);ellipse(c,4,-22,16,26,'#304b3d',-.06);
      shape(c,[M(-11,-9),Q(-2,-16,16,-14),L(19,-3),Q(0,2,-13,0),Z],'#445d43');
      line(c,[M(-23,-6),Q(-15,-17,-18,-31),Q(-19,-43,-12,-51)],'#6b6344',2);
      line(c,[M(24,-38),Q(29,-26,25,-12),Q(24,-3,34,1)],'#ac945f',2.5);
      bushes(c,-3,-54,65,17,['#668555','#7e985d','#a9b672'],231);
      mushroom(c,-30,-1,.67,'#df8d65');mushroom(c,-38,2,.49,'#e8ab70');fern(c,33,1,.51,1,'#628557','#81985d');
    });
  }
  function oak(c,w){
    const x=routeX(w,1)+13;
    shift(c,x,trailY(1),.95,.95,()=>{
      ellipse(c,7,2,43,8,'#58714b61');
      trunk(c,16,-2,139,27,['#655f44','#8b8154','#a39562'],88);
      shape(c,[M(9,-62),Q(-8,-83,-31,-88),Q(-41,-91,-49,-104),Q(-35,-91,-17,-91),L(12,-75),Z],'#756a49');
      for(const [x,y,w,h,sd] of [[-26,-95,70,39,77],[9,-128,93,48,81],[40,-108,68,45,33],[0,-105,90,39,94]])bushes(c,x,y,w,h,['#507c5e','#6f975f','#9eb16b'],sd);
      for(const [x,y] of [[-23,-93],[6,-106],[35,-109]]){line(c,[M(x,y),L(x-1,y+7)],'#6a6746',1.2);ellipse(c,x-1,y+8,2.6,3.7,'#b5894f');}
    });
  }
  const routeX=(w,t)=>w*(.094+.81*t);
  const trailY=t=>320+3.8*Math.sin(t*Math.PI*2+.45)+3.2*Math.sin(t*Math.PI*5);
  function terrainBack(c,w){
    pathFloor(c,w);
    // Brambles and daisies along the back lip give the path a clear playable edge.
    const r=rand(1996);
    for(let i=0;i<16;i++){
      const x=(i+r()*.45)*w/16,y=272+r()*17;
      if(i%4===0)fern(c,x,y,.44+r()*.25,i%2?-1:1,'#6e955f','#9bad70');
      else if(i%4===1){for(let j=0;j<3;j++){const xx=x+j*4,y1=y+r()*4;line(c,[M(xx,y1),L(xx-1,y1-6)],'#668b58',.8);ellipse(c,xx-1,y1-7,1.7,1.6,i%2?'#f1d997':'#ded9a9');}}
      else {ellipse(c,x,y,5+r()*9,1.8+r()*2,'#9ba67b');}
    }
    nearTree(c,w,false);nearTree(c,w,true);
    hollow(c,w);oak(c,w);
    for(const [i,t] of [.25,.5,.75].entries()){
      const x=routeX(w,t),y=trailY(t);
      ellipse(c,x+2,y+2,25,4.8,'#9e956971');
      bushes(c,x+4,y-2,44,21,['#658457','#799762','#9cad69'],99+i*17);
      // Smooth trail stones identify hiding places without overprinting the action.
      ellipse(c,x-25,y+7.2,6,2.8,'#aaa77f',-.15);ellipse(c,x-26,y+6.5,3.1,1.0,'#c8c6a0',-.15);
    }
  }
  function giant(c,w,s){
    const time=s.reduced?0:s.time,awake=s.phase==='peek',stirs=s.phase==='warn';
    const open=awake?.98:stirs?.22+.08*Math.sin(time*3):0;
    const breath=s.reduced?0:Math.sin(time*(awake?1.1:stirs?2.0:1.6))*(awake?.7:2);
    const scale=Math.min(1.06,Math.max(.83,w/700)),cx=w*.514;
    shift(c,cx,135,scale,scale,()=>{
      // The shoulder, wool shirt and big forearms show how much taller the giant is than the oaks.
      shape(c,[M(-112,115),Q(-119,73,-80,61),L(-47,48),Q(-9,33,41,44),Q(79,45,102,65),Q(126,82,122,115),Q(2,124,-112,115),Z],
        grad(c,-94,54,99,120,[[0,'#67886d'],[.42,'#477b68'],[1,'#39675d']]),'#47695a',2.6);
      shape(c,[M(-107,102),Q(-104,77,-76,66),L(-56,73),L(-71,106),Z],'#7c9471');
      shape(c,[M(-52,53),L(-36,49),L(-3,109),L(-21,115),Z],'#aa8158','#6d654c',1.5);
      shape(c,[M(-44,56),L(-39,54),L(-11,109),L(-16,110),Z],'#cfaa72');
      shape(c,[M(51,51),L(70,56),L(42,115),L(21,113),Z],'#96744e','#686249',1.6);
      shape(c,[M(59,57),L(63,59),L(37,111),L(33,110),Z],'#c7a46d');
      for(const [x,y] of [[-28,91],[47,85]]){ellipse(c,x,y,4.3,4.3,'#d6b06e');ellipse(c,x-1.1,y-1.5,1.3,1.3,'#ffe7ab');}
      // Dappled patched elbows end at a mossy log used as a pillow.
      shape(c,[M(-94,81),Q(-115,74,-132,85),Q(-146,96,-136,108),Q(-120,115,-93,108),L(-78,99),Z],'#70907a','#496d5b',2);
      shape(c,[M(85,84),Q(111,80,126,87),Q(142,94,138,105),Q(134,116,101,109),L(81,105),Z],'#70917a','#496d5b',2);
      shape(c,[M(-145,106),Q(-112,96,-65,105),Q(-5,114,35,107),Q(94,98,143,104),L(143,122),Q(76,134,-18,123),Q(-94,116,-149,122),Z],'#89754f','#606446',2.3);
      line(c,[M(-138,113),Q(-81,104,-39,115),Q(-11,122,34,115)],'#b09360',2.1);
      line(c,[M(53,116),Q(81,107,119,111)],'#ab905c',2.2);
      bushes(c,-80,107,71,13,['#72855a','#8e9e63','#a8ac68'],92);
      bushes(c,97,107,66,15,['#657e55','#80955e','#a0ab69'],131);
      // Oversize fingers curl over the log.
      for(const sign of [-1,1])shift(c,sign*99,101,sign*.88,.9,()=>{
        shape(c,[M(-24,-2),Q(-31,-8,-26,-16),Q(-20,-24,-12,-22),Q(-4,-28,4,-22),Q(12,-25,18,-17),Q(27,-15,29,-7),Q(30,-1,25,4),Q(20,9,16,6),Q(11,13,6,7),Q(1,14,-4,7),Q(-12,10,-16,3),Z],'#db9c72','#956e52',2);
        for(const [x,y] of [[-12,-9],[-1,-10],[10,-9],[20,-6]])line(c,[M(x,y),Q(x+4,y+5,x+2,y+13)],'#bd835f',1.55);
      });
      c.save();c.translate(0,(awake?-4:stirs?-1:2)+breath);c.rotate((awake?-1:stirs?-3:-6.5)*Math.PI/180);
      // Ears, face and beard use separate silhouettes so the eye movement is visible from a phone.
      for(const sign of [-1,1])shift(c,sign*49,-3,sign,1,()=>{
        shape(c,[M(-2,-12),Q(10,-27,23,-17),Q(29,-12,24,0),Q(18,17,3,17),L(-9,10),Z],'#dca075','#956a51',2.5);
        line(c,[M(5,2),Q(8,-10,19,-11),Q(22,-6,17,-2),Q(11,-5,9,6)],'#b57d5c',2.0);
      });
      shape(c,[M(-57,-32),Q(-55,-57,-32,-64),Q(-7,-74,27,-64),Q(54,-59,62,-32),L(58,12),Q(48,39,19,45),Q(-12,52,-43,28),Q(-60,10,-57,-32),Z],
        grad(c,-41,-59,36,45,[[0,'#f3c78e'],[.38,'#eeb582'],[1,'#d1936e']]),'#8b6850',2.7);
      shape(c,[M(-52,-33),Q(-52,-48,-37,-53),L(-41,-31),Q(-48,-25,-46,-8),L(-52,-3),Z],'#9c7352');
      ellipse(c,-35,10,15,7,'#d99172',-.09);ellipse(c,40,12,14,7.5,'#d88e70',-.10);
      for(const [x,y] of [[-44,9],[-38,12],[-31,7],[33,12],[38,8],[45,12]])ellipse(c,x,y,1.5,1.2,'#b98164');
      // Bushy ginger beard with large hand-cut curls and lighter painted tufts.
      shape(c,[M(-58,0),Q(-60,-5,-55,-16),Q(-50,-14,-47,0),Q(-44,10,-36,13),Q(-27,16,-19,11),Q(-14,13,-11,19),Q(0,13,12,17),Q(18,9,25,12),Q(33,18,42,11),Q(48,5,49,-9),Q(55,-15,59,-23),Q(62,-5,59,1),Q(71,17,61,26),Q(71,38,58,47),Q(62,56,50,62),L(48,69),L(39,68),Q(38,81,24,78),Q(17,91,5,86),Q(-2,96,-12,83),Q(-22,88,-31,77),Q(-44,80,-48,65),Q(-60,64,-59,54),Q(-70,47,-64,35),Q(-72,24,-63,18),Q(-69,7,-58,0),Z],
        grad(c,-44,0,39,81,[[0,'#ad6d47'],[.48,'#a16140'],[1,'#774f3c']]),'#74543f',2.7);
      shape(c,[M(-55,16),Q(-48,28,-31,29),Q(-29,40,-17,44),Q(-18,54,-6,62),Q(-20,59,-26,50),Q(-38,50,-43,40),Q(-52,35,-55,16),Z],'#c48350');
      shape(c,[M(30,42),Q(46,39,50,29),Q(53,39,45,47),Q(41,56,28,62),Q(32,53,30,42),Z],'#b57549');
      for(const [x,y,fac] of [[-54,27,1],[-37,47,.8],[-24,56,.8],[-43,57,.7],[-11,70,.65],[4,66,.84],[22,57,.9],[42,44,.74],[51,22,.7]]){
        line(c,[M(x,y),Q(x+1,y+9*fac,x+8*fac,y+12*fac),Q(x+3,y+9*fac,x+4,y+5*fac)],'#be8151',1.7);
      }
      // Brimmed knitted cap, with a turned-up ribbed band and a woodland leaf.
      shape(c,[M(-62,-45),Q(-70,-65,-55,-79),Q(-50,-97,-28,-102),Q(-6,-112,19,-100),Q(43,-93,54,-76),Q(63,-65,63,-41),Q(15,-60,-62,-45),Z],
        grad(c,-34,-104,33,-36,[[0,'#d27c53'],[.53,'#be694c'],[1,'#985441']]),'#80543e',2.7);
      shape(c,[M(-52,-77),Q(-39,-97,-15,-99),Q(-32,-88,-35,-68),L(-53,-65),Z],'#d98a5b');
      line(c,[M(-11,-98),Q(-23,-86,-22,-69)],'#a96146',2.1);
      line(c,[M(16,-96),Q(14,-76,18,-67)],'#a45f45',2.0);
      shape(c,[M(-63,-51),Q(-34,-69,6,-66),Q(42,-65,60,-52),Q(68,-46,64,-34),Q(58,-29,50,-34),Q(20,-46,-7,-46),Q(-31,-45,-53,-34),Q(-61,-30,-65,-36),Q(-69,-42,-63,-51),Z],'#b56649','#875840',2.45);
      line(c,[M(-59,-48),Q(-33,-63,6,-61),Q(34,-60,58,-49)],'#e69b65',2.25);
      for(let i=0;i<17;i++){
        const x=-57+i*7.1,y=-43-15*(1-Math.pow(Math.abs(x)/61,1.7));
        line(c,[M(x,y+1),L(x+2,y+8)],i%2?'#a35c43':'#c48055',1.6);
      }
      leaf(c,45,-48,25,7.5,.60,'#909d58','#c1b573');leaf(c,48,-51,18,6,1.07,'#78915b','#b4b16e');
      for(const [x,y] of [[45,-49],[49,-47],[46,-45]])ellipse(c,x,y,2.4,2.2,'#805e40');
      // The giant looks toward the squirrel when awake, with a distinct pause at half-open.
      const pupil=Math.max(-1,Math.min(1,(s.position-.50)*2.4));
      for(const sign of [-1,1]){
        const xx=sign*24,yy=-9+(awake?0:2);
        if(open>.015){
          const h=1.8+open*8.3;
          shape(c,[M(xx-11,yy),Q(xx-5,yy-h*1.25,xx+2,yy-h*.88),Q(xx+8,yy-h*.65,xx+12,yy+.2),Q(xx+8,yy+h*.84,xx,yy+h*.81),Q(xx-7,yy+h*.54,xx-11,yy),Z],'#f6e3bc','#755943',1.9);
          c.save();c.beginPath();c.ellipse(xx+.8,yy,10.2,h*.84,0,0,tau);c.clip();
          ellipse(c,xx+2.7*pupil,yy+2,4.6,6.0,'#56756b');ellipse(c,xx+3*pupil+.4,yy+2.2,2.9,4.2,'#343f3b');
          ellipse(c,xx+3*pupil-.9,yy,1.25,1.4,'#fff3d4');c.restore();
        }else{
          line(c,[M(xx-10.4,yy-.9),Q(xx-.5,yy+5.7,xx+11.7,yy-1.0)],'#775844',3);
          line(c,[M(xx-9,yy-2.3),Q(xx-1,yy,xx+7,yy-3.0)],'#e7ac7c',1.35);
        }
        const by=-23-(awake?4:stirs?sign===1?4:1:0);
        shape(c,[M(xx-14,by+2),Q(xx-9,by-5,xx-.5,by-5),Q(xx+9,by-4,xx+15,by+1),L(xx+11,by+4),Q(xx+3,by+1,xx-4,by+2),L(xx-10,by+6),Z],'#996642','#885c40',1.15);
      }
      shape(c,[M(-8,-8),Q(-10,0,-15,5),Q(-19,12,-11,17),Q(1,22,14,14),Q(19,8,12,4),Q(7,1,7,-7),Z],
        grad(c,0,-8,4,20,[[0,'#edb384'],[.76,'#e1a079'],[1,'#c88866']]));
      line(c,[M(-14,12),Q(-5,21,9,15)],'#b17b5a',1.8);ellipse(c,-3,4,6.6,3.5,'#f6c895',-.15);
      // Mouth and moustache meet under the nose; the sleepy mouth follows the breathing cycle.
      if(awake)line(c,[M(-9,34),Q(0,39,10,32)],'#614d3d',2.6);
      else ellipse(c,0,36,5.1,4.0+(stirs?0:breath*.5),'#694f40',-.13);
      for(const sign of [-1,1])shift(c,0,0,sign,1,()=>{
        shape(c,[M(0,20),Q(9,13,17,17),Q(28,24,39,18),Q(35,31,21,30),Q(12,30,7,26),Q(4,27,0,24),Z],
          grad(c,0,14,16,34,[[0,'#cb8b58'],[1,'#a16a45']]),'#8d6244',1.5);
        line(c,[M(8,21),Q(16,19,22,24),Q(28,26,34,22)],'#d29864',1.5);
      });
      c.restore();
    });
    if(stirs){
      const x=cx+73*scale,y=62;
      for(let k=0;k<3;k++){
        const a=-.9+k*.4;line(c,[M(x+Math.cos(a)*5,y+Math.sin(a)*5),L(x+Math.cos(a)*(10+k%2*2),y+Math.sin(a)*(10+k%2*2))],'#ad794a',2.3);
      }
    }
  }
  function acorn(c,x,y,scale,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    shape(c,[M(-13,-5),Q(-16,7,-7,15),Q(-3,19,0,22),Q(3,18,7,15),Q(16,7,14,-5),Z],
      grad(c,-12,-4,13,16,[[0,'#f5b957'],[.52,'#de9746'],[1,'#b97738']]),'#875d37',1.7);
    shape(c,[M(-9,-1),Q(-13,6,-8,11),Q(-5,14,-4,9),Q(-6,6,-5,1),Z],'#ffd38a');
    shape(c,[M(-17,-4),Q(-16,-15,-7,-17),Q(-3,-20,7,-17),Q(16,-14,18,-5),Q(16,1,4,1),Q(-10,3,-17,-4),Z],
      grad(c,0,-18,0,2,[[0,'#ac8453'],[1,'#7d6240']]),'#715639',1.8);
    for(const yy of [-12,-7])for(let i=0;i<4;i++){
      const xx=-11+i*6+(yy===-12?2:0);
      line(c,[M(xx,yy),Q(xx+2,yy+4,xx+5,yy+.5)],'#c19b65',1.3);
    }
    line(c,[M(1,-17),Q(-1,-23,5,-26)],'#715b38',3.3);
    leaf(c,3,-21,13,4.8,1.0,'#86a057','#b6be79');
    c.restore();
  }
  function squirrel(c,x,y,s,w){
    const t=s.reduced?0:s.time,run=s.running&&!s.caught&&!s.won;
    const sign=s.carrying?-1:1;
    const scale=Math.min(1.08,Math.max(.90,w/745));
    const hide=!run&&!s.won&&!s.caught&&s.phase==='peek';
    const stride=run&&!s.reduced?Math.sin(t*17):0;
    const bounce=run&&!s.reduced?Math.abs(Math.sin(t*8.5))*4.5:0;
    const crouch=hide?.80:1;
    ellipse(c,x,y+2.2,20*scale,3.7*scale,'#917e59aa');
    c.save();c.translate(x,y-bounce);c.scale(sign*scale,scale*crouch);
    if(run)c.rotate(.025*stride);
    // Large curled brush with a cream underside and pointed tufts.
    c.save();c.translate(-10,-16);c.rotate(run?.10*stride:hide?-.16:.035*Math.sin(t*1.7));
    shape(c,[M(7,4),Q(-4,18,-19,10),Q(-35,4,-38,-12),Q(-41,-28,-30,-41),Q(-23,-52,-6,-51),L(-11,-47),Q(5,-47,6,-34),Q(8,-25,0,-22),Q(-6,-18,-12,-23),Q(-16,-27,-12,-32),Q(-20,-34,-22,-26),Q(-25,-16,-15,-11),Q(-6,-5,5,-8),Z],
      grad(c,-35,-42,6,9,[[0,'#c57243'],[.58,'#cf7e49'],[1,'#a4603e']]),'#925b3f',1.9);
    shape(c,[M(-30,-39),Q(-18,-54,-5,-49),Q(5,-47,5,-36),Q(2,-40,-5,-41),Q(-4,-36,0,-32),Q(-9,-39,-19,-34),Q(-26,-29,-25,-18),Q(-33,-28,-30,-39),Z],'#e99e61');
    shape(c,[M(-35,-19),Q(-36,-2,-20,5),Q(-12,9,-5,6),Q(-12,14,-23,9),Q(-33,4,-35,-6),Z],'#efb476');
    for(const [xx,yy] of [[-31,-18],[-27,-29],[-18,-42],[-24,-8]])line(c,[M(xx,yy),Q(xx-1,yy-4,xx+3,yy-8)],'#e39a61',1.25);
    c.restore();
    // Legs rotate separately, so the running motion still reads at small scale.
    const rearFootX=-9-stride*9,frontFootX=8+stride*9;
    shape(c,[M(-7,-17),Q(-19,-12,rearFootX-3,-4),Q(rearFootX-9,0,rearFootX-6,1),L(rearFootX+6,1),Q(rearFootX+9,-1,rearFootX+2,-4),L(-1,-15),Z],'#b56d43','#945d40',1.5);
    shape(c,[M(4,-16),Q(0,-12,frontFootX-2,-3),Q(frontFootX+1,1,frontFootX+11,-.5),Q(frontFootX+12,-3,frontFootX+5,-4),L(12,-17),Z],'#d48a51','#9b6442',1.4);
    shape(c,[M(-17,-8),Q(-22,-19,-13,-29),Q(-6,-37,3,-34),Q(12,-35,16,-26),Q(21,-16,13,-7),Q(4,-2,-7,-3),Z],
      grad(c,-14,-31,12,-6,[[0,'#d8894b'],[.58,'#dc9252'],[1,'#c27846']]),'#935f40',1.75);
    shape(c,[M(7,-33),Q(16,-32,17,-23),Q(19,-14,11,-9),Q(7,-7,2,-7),Q(6,-12,4,-18),Q(-2,-25,7,-33),Z],'#f1c48b');
    // Two pointed ears and a friendly, distinctively squirrel-shaped profile.
    shape(c,[M(4,-39),Q(2,-47,5,-56),L(7,-60),L(9,-55),Q(14,-52,14,-44),Z],'#ba7347','#955f40',1.4);
    shape(c,[M(-2,-35),Q(-6,-43,-3,-55),L(0,-61),L(2,-57),L(4,-59),Q(9,-48,7,-42),Z],'#d58b4f','#995e3d',1.55);
    shape(c,[M(0,-42),Q(-2,-48,0,-54),Q(5,-49,4,-43),Z],'#e5a17d');
    shape(c,[M(-5,-36),Q(-4,-45,6,-46),Q(16,-48,22,-41),Q(25,-36,26,-34),L(31,-32),Q(34,-29,28,-26),Q(22,-20,13,-23),L(5,-24),L(2,-27),L(-3,-26),L(-1,-31),L(-5,-31),Z],
      grad(c,0,-48,24,-25,[[0,'#e5a061'],[1,'#d58a50']]),'#985f3f',1.65);
    shape(c,[M(10,-29),Q(17,-29,19,-32),Q(25,-34,31,-30),Q(29,-26,24,-25),Q(15,-19,8,-25),Z],'#f6d3a0');
    ellipse(c,30.3,-31.1,3.1,2.1,'#514636',-.18);
    if(hide){line(c,[M(14,-35),Q(17,-38,20,-36)],'#554733',1.8);}
    else{
      ellipse(c,17.5,-36.2,3.7,s.caught?5.1:4.2,'#413f33',-.10);ellipse(c,18.4,-38,1.23,1.45,'#fff3c7');
      line(c,[M(14,-42),Q(17,-44,20,-42.6)],'#a06a45',1.2);
    }
    line(c,[M(26,-27),Q(25,-25,22,-26)],'#9c6949',1.15);
    for(const [xx,yy] of [[24,-29],[26,-28],[21.5,-28.5]])ellipse(c,xx,yy,.6,.55,'#aa7f5c');
    if(s.carrying&&!s.won){
      acorn(c,40,-26,1.41,-.19);
      shape(c,[M(6,-26),Q(11,-27,16,-23),Q(21,-20,24,-22),Q(29,-24,28,-20),Q(23,-15,15,-17),Q(11,-18,8,-20),Z],'#d88e51','#9b6644',1.2);
    }else{
      const paw=run?2*stride:0;
      shape(c,[M(6,-26),Q(11,-27,14,-21),Q(17,-18,19+paw,-20),Q(23+paw,-19,19+paw,-16),Q(12,-12,8,-20),Z],'#d88e51','#a16a45',1.2);
    }
    c.restore();
    if(run&&!s.reduced){
      for(let i=0;i<3;i++){
        const life=((t*2.8+i/3)%1),xx=x-sign*((20+life*21)*scale);
        ellipse(c,xx,y+1-life*7,(2.4-life)*scale,(1.45-life*.75)*scale,'rgba(232,209,162,'+(.60-life*.49)+')');
      }
    }
    if(s.caught){for(const [dx,dy,r] of [[-19,-64,3],[14,-64,3.7],[3,-70,2]])star(c,x+dx*scale,y+dy*scale,r*scale,'#fff1b1');}
    if(hide){
      const near=[0,.25,.5,.75,1].find(v=>Math.abs(v-s.position)<.067);
      const coverX=near===undefined?x:routeX(w,near);
      bushes(c,coverX+6,y+3,near===undefined?37:49,near===undefined?12:17,['#668453','#79965d','#9eb266'],900+Math.round(s.position*4));
    }
  }
  function canopy(c,w){
    const r=rand(995);
    for(const side of [0,1]){
      c.save();c.translate(side?w:0,0);c.scale(side?-1:1,1);
      const reach=Math.min(w*.22,172);
      shape(c,[M(-15,-4),L(reach+10,-4),Q(reach*.92,7,reach*.74,9),Q(reach*.70,19,reach*.58,13),Q(reach*.49,30,reach*.37,21),Q(reach*.29,37,reach*.14,33),Q(reach*.10,49,-10,50),Z],'#4d7860');
      for(let i=0;i<25;i++){
        const xx=r()*reach,yy=(1-xx/reach)*30+r()*5;
        leaf(c,xx,yy,10+r()*10,4+r()*3,-1.8+r()*1.4,pickLeaf(r));
      }
      line(c,[M(29,5),Q(60,46,79,26),Q(92,15,103,19)],'#71936a',1.7);
      leaf(c,62,32,10,4,-1.85,'#75996c');leaf(c,80,27,12,4.4,1.8,'#6f9669');
      c.restore();
    }
  }
  function pickLeaf(r){return ['#578365','#608b69','#86a56f','#709667'][Math.floor(r()*4)];}
  function foreground(c,w){
    const r=rand(1184);
    const ribbon=grad(c,0,352,0,400,[[0,'#749761'],[1,'#4b8064']]);
    shape(c,[M(0,356),Q(w*.16,341,w*.33,357),Q(w*.6,377,w*.8,351),Q(w*.89,339,w,347),L(w,H),L(0,H),Z],ribbon);
    for(let i=0;i<w/12;i++){
      const x=r()*w,y=356+20*r()+7*Math.sin(x/97);
      const h=2+r()*8;
      line(c,[M(x-2,y-2),Q(x-.6,y-h,x-3,y-h*1.1),Q(x+1.2,y-h*.60,x+1,y),L(x+3,y-h*.67)],i%2?'#8ca56b':'#63915f',1);
    }
    for(const side of [0,1]){const sign=side?-1:1,base=side?w:0;
      for(let k=0;k<4;k++){const x=base+sign*(5+k*22),y=371+Math.sin(k)*7;
        bushes(c,x,y,68-k*7,28-k*3,['#4c7c5d','#608b60','#83a368'],742+k+side*9);
      }
      for(let k=0;k<6;k++)fern(c,base+sign*(3+k*13),364+r()*12,.7+r()*.45,sign*(k%2?-1:1),'#4f805e','#739b65');
      mushroom(c,base+sign*58,365,.76,'#d88a61');mushroom(c,base+sign*68,368,.48,'#df9d6a');
    }
    shape(c,[M(0,388),Q(w*.20,375,w*.39,391),Q(w*.65,397,w*.78,385),Q(w*.91,373,w,380),L(w,H),L(0,H),Z],'#578965');
    canopy(c,w);
  }
  function buildLayer(canvas,scale,w,fn){
    const off=canvas.ownerDocument.createElement('canvas');off.width=canvas.width;off.height=canvas.height;
    const c=off.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';fn(c,w);return off;
  }
  function draw(canvas,model={}) {
    if(!canvas||!canvas.width||!canvas.height)return;
    let layers=cache.get(canvas);
    const scale=canvas.height/H,w=canvas.width/scale;
    if(!layers||layers.width!==canvas.width||layers.height!==canvas.height){
      layers={width:canvas.width,height:canvas.height,back:buildLayer(canvas,scale,w,scenery),ground:buildLayer(canvas,scale,w,terrainBack),front:buildLayer(canvas,scale,w,foreground)};cache.set(canvas,layers);
    }
    const c=canvas.getContext('2d');if(!c)return;
    const s={position:Math.max(0,Math.min(1,Number(model.position)||0)),phase:model.phase||'sleep',time:Number(model.time)||0,
      running:!!model.running,carrying:!!model.carrying,won:!!model.won,caught:!!model.caught,reduced:!!model.reduced};
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(layers.back,0,0);
    c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';
    giant(c,w,s);
    // Small sunlit motes move between the far forest and the playable trail.
    for(let i=0;i<11;i++){
      const phase=i*2.28,t=s.reduced?0:s.time;
      const xx=w*(.075+((i*.181)% .87))+3*Math.sin(t*.5+phase),yy=134+((i*39)%114)+4*Math.cos(t*.4+phase);
      ellipse(c,xx,yy,i%4===0?1.9:1.1,i%4===0?1.9:1.1,'#fff2b696');
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(layers.ground,0,0);c.setTransform(scale,0,0,scale,0,0);
    const x=routeX(w,s.position),y=trailY(s.position);
    if(!s.carrying||s.won){
      const ax=s.won?routeX(w,0)+35:routeX(w,1)-9,ay=s.won?trailY(0)-24:trailY(1)-29;
      const float=s.reduced||s.won?0:Math.sin(s.time*2)*1.75;
      const glow=c.createRadialGradient(ax,ay,1,ax,ay,32);glow.addColorStop(0,'#ffe5a482');glow.addColorStop(1,'#ffe5a400');c.fillStyle=glow;c.fillRect(ax-33,ay-33,66,66);
      if(!s.won){ellipse(c,ax,trailY(1)+3,22,4,'#a68f69b0');}
      acorn(c,ax,ay+float,s.won?1.25:1.47,.12);
      if(!s.won){star(c,ax-29,ay-28+float,3.8,'#fff2b5');star(c,ax+25,ay-24-float,2.7,'#fff4bd');}
    }
    squirrel(c,x,y,s,w);
    if(s.won){
      for(let i=0;i<8;i++){const a=i*.85;star(c,x+12+30*Math.cos(a),y-24+24*Math.sin(a),i%3===0?3:1.8,i%2?'#ffe597':'#fff5bd');}
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(layers.front,0,0);c.restore();
  }
  window.GiantWorld={draw,release:canvas=>cache.delete(canvas)};
})();
