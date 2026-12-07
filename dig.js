(() => {
  'use strict';
  function open(host){
    const P=Guide.html;
    const samples=[{name:['Shell imprint','貝殼印痕'],clue:['Curved ribs spiral toward the center.','彎曲的稜紋朝中央盤旋。']},{name:['Leaf imprint','葉片印痕'],clue:['Branching veins spread from a midrib.','分支的葉脈從中間的主脈伸出。']}];
    host.innerHTML='<section class="subpage dig-lab"><a class="mini" href="#flights">'+P('All games','所有玩法')+'</a><div class="dig-head"><div><small>'+P('Field expedition','野外調查')+'</small><h1>'+P('Fossil quarry','化石挖掘場')+'</h1></div><button class="mini" data-voice>🔊 fossil</button></div><div class="dig-tray"><canvas width="720" height="380" tabindex="0" aria-label="Brush the rock / 刷開岩層"></canvas><div class="dig-meter"><progress max="100"></progress><b></b></div></div><p data-guide></p><div class="dig-tools"></div><p role="status"></p></section>';
    const q=s=>host.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),meter=q('progress'),tools=q('.dig-tools'),note=q('[role=status]');
    let sample=0,stage='dig',cells=[],count=0,drag=null;
    const soil=document.createElement('canvas'),rock=document.createElement('canvas');
    for(const c of [soil,rock]){c.width=720;c.height=380;}
    const dirt=soil.getContext('2d'),stone=rock.getContext('2d');
    function button(en,zh,f){const b=document.createElement('button');b.className='mini';b.innerHTML=P(en,zh);b.onclick=f;tools.append(b);return b;}
    function strata(c,top,bottom,seed){
      const grad=c.createLinearGradient(0,0,720,380);grad.addColorStop(0,top);grad.addColorStop(1,bottom);c.fillStyle=grad;c.fillRect(0,0,720,380);
      function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
      for(let i=0;i<23000;i++){c.fillStyle=random()>.48?'#ffedbc33':'#2a1d2633';c.fillRect(random()*720,random()*380,random()*3+.5,random()*2+.5);}
      for(let i=0;i<27;i++){const y=random()*430-30;c.strokeStyle=i%2?'#fbe0a52e':'#452e2736';c.lineWidth=random()*3+.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(210,y+42,410,y-37,720,y+24);c.stroke();}
    }
    const plates=window.FossilPlates.map((url,i)=>{
      const pic=new Image();pic.onload=()=>{if(sample===i&&canvas.isConnected){specimen();paint();}};pic.src=url;return pic;
    });
    function specimen(){
      const photo=plates[sample];
      if(photo.complete&&photo.naturalWidth){stone.drawImage(photo,0,0,720,380);return;}
      strata(stone,'#9e9780','#595950',78+sample);stone.save();stone.translate(360,189);stone.rotate(sample?-.23:-.12);
      stone.shadowColor='#24231f';stone.shadowBlur=7;stone.shadowOffsetY=5;stone.lineCap='round';
      if(!sample){
        stone.fillStyle='#b39b76';stone.beginPath();stone.ellipse(0,0,135,115,0,0,Math.PI*2);stone.fill();
        stone.shadowBlur=0;stone.shadowOffsetY=0;
        function spiral(t){const r=4+6.5*t;return [r*Math.cos(t),.86*r*Math.sin(t)];}
        for(let i=3;i<121;i++){const t=i*.155,[x,y]=spiral(t),[u,v]=spiral(t+1.1);stone.beginPath();stone.moveTo(x*.72,y*.72);stone.quadraticCurveTo(x*1.12,y*1.12,u,v);stone.strokeStyle=i%2?'#e5cd9e':'#7a6952';stone.lineWidth=3.5;stone.stroke();}
        stone.beginPath();for(let t=0;t<18.8;t+=.035){const [x,y]=spiral(t);if(!t)stone.moveTo(x,y);else stone.lineTo(x,y);}stone.strokeStyle='#645848';stone.lineWidth=5;stone.stroke();
      }else{
        stone.fillStyle='#514e3d';stone.beginPath();stone.moveTo(-144,52);stone.bezierCurveTo(-90,-68,66,-97,149,-55);stone.bezierCurveTo(117,63,-32,100,-144,52);stone.fill();
        stone.strokeStyle='#b5a885';stone.lineWidth=4;stone.beginPath();stone.moveTo(-166,62);stone.lineTo(144,-54);stone.stroke();
        for(let i=0;i<13;i++){const x=-124+i*19,y=-x*.36,h=44*Math.sin(Math.PI*(i+1)/15);for(const dir of [-1,1]){stone.beginPath();stone.moveTo(x,y);stone.quadraticCurveTo(x+19,y+dir*h*.55,x+32,y+dir*h);stone.lineWidth=2;stone.stroke();}}
      }stone.restore();
    }
    function paint(){ctx.clearRect(0,0,720,380);ctx.drawImage(rock,0,0);ctx.drawImage(soil,0,0);}
    function ask(){
      stage='identify';dirt.clearRect(0,0,720,380);paint();tools.replaceChildren();q('[data-guide]').innerHTML=P('What left these marks?', '觀察紋路，是什麼留下了印痕？');
      for(const i of [1,0])button(...samples[i].name,()=>{if(i!==sample){Radio.effect('wrong');note.innerHTML=P(...samples[sample].clue);return;}
        Radio.effect('correct');if(sample===1)Sky.award('science','fossil');stage='done';note.innerHTML=P(...samples[sample].clue);tools.replaceChildren();
        button(sample?'Dig again':'Open the next rock',sample?'重新挖掘':'打開下一塊岩石',()=>{sample=1-sample;reset();});});
    }
    function brush(x,y){
      if(stage!=='dig')return;
      dirt.save();dirt.globalCompositeOperation='destination-out';const g=dirt.createRadialGradient(x,y,18,x,y,36);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');dirt.fillStyle=g;dirt.fillRect(x-36,y-36,72,72);dirt.restore();
      for(const a of cells)if(!a.clean&&Math.hypot(x-a.x,y-a.y)<28){a.clean=true;count++;}
      const percent=Math.min(100,Math.round(100*count/(cells.length*.82)));meter.value=percent;q('.dig-meter b').textContent=percent+'%';paint();if(percent===100)ask();
    }
    function accessibleBrush(){const a=cells.find(c=>!c.clean);if(a)brush(a.x,a.y);}
    function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*380/r.height];}
    canvas.onpointerdown=e=>{if(stage!=='dig'||drag)return;canvas.setPointerCapture(e.pointerId);const [x,y]=point(e);drag={id:e.pointerId,x,y};brush(x,y);};
    canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/15));for(let i=1;i<=n;i++)brush(drag.x+dx*i/n,drag.y+dy*i/n);drag.x=x;drag.y=y;};
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null;};
    canvas.onkeydown=e=>{if(stage==='dig'&&(e.key===' '||e.key==='Enter')){e.preventDefault();accessibleBrush();}};
    function reset(){stage='dig';drag=null;count=0;cells=[];for(let y=-130;y<=130;y+=13)for(let x=-135;x<=135;x+=13)if((x/140)**2+(y/132)**2<1)cells.push({x:360+x,y:190+y,clean:false});
      specimen();strata(dirt,'#d3ad79','#8c634a',851+sample);paint();brush(348,186);tools.replaceChildren();note.textContent='';q('[data-guide]').innerHTML=P('Brush the sandy patch around the exposed marks.','從露出紋路的地方開始，用手指把周圍的泥沙刷開。');button('Brush a patch','刷開一小塊',accessibleBrush);}
    q('[data-voice]').onclick=()=>Radio.speak('fossil');reset();
  }
  window.FossilDig={open};
})();
