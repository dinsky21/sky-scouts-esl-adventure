(() => {
  'use strict';
  const names=[['Grass','草'],['Grasshopper','蚱蜢'],['Field mouse','田鼠'],['Owl','貓頭鷹']];
  const links=[[0,1],[0,2],[1,2],[2,3]];
  const positions=[[13,50],[38,17],[63,67],[88,50]];
  function open(host){
    const pair=Guide.html;
    let round=0,removed=null;
    host.innerHTML='<section class="subpage web-lab"><a class="mini" href="#flights">'+pair('All games','所有玩法')+'</a><h1>'+pair('Food web detective','食物網偵探')+'</h1><div class="web-habitat"></div><p>'+pair('An arrow points from food to the animal that eats it.','箭頭從食物指向吃牠的動物。')+' <button class="mini" data-listen>🔊 food web</button></p><h2 data-question></h2><div class="web-network"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div><p role="status"></p><button class="mini" data-again></button></section>';
    const box=host.querySelector('.web-network'),svg=box.querySelector('svg'),again=host.querySelector('[data-again]'),status=host.querySelector('[role=status]');
    const scene=window.Science3D?.mount(host.querySelector('.web-habitat'),'food web',{placed:[0,1,2,3],won:true});
    if(!scene)host.querySelector('.web-habitat').hidden=true;
    host.querySelector('[data-listen]').onclick=()=>Radio.speak('food web');
    const nodes=names.map((n,i)=>{
      const b=document.createElement('button');b.type='button';b.className='mini';b.style.left=positions[i][0]+'%';b.style.top=positions[i][1]+'%';
      b.innerHTML=pair(...n);b.onclick=()=>{removed=removed===i?null:i;draw();};box.append(b);return b;
    });
    host.querySelector('.web-habitat').addEventListener('sciencepick',e=>{const i=e.detail.index;if(i>=0&&i<3){removed=removed===i?null:i;draw();}});
    function draw(){
      const reachable=new Set(removed===0?[]:[0]);
      for(const [u,v] of links)if(reachable.has(u)&&v!==removed)reachable.add(v);
      svg.innerHTML=links.map(([u,v])=>{const [x,y]=positions[u],[a,b]=positions[v];const alive=reachable.has(u)&&v!==removed;
        const mx=x+(a-x)*.54,my=y+(b-y)*.54,dir=Math.atan2(b-y,a-x);
        return '<g stroke="'+(alive?'#23765d':'#aeb8b1')+'" fill="none" stroke-width="1.3"><path '+(alive?'':'stroke-dasharray="2 2"')+' d="M'+x+' '+y+' L'+a+' '+b+'"/><path transform="translate('+mx+' '+my+') rotate('+dir*180/Math.PI+')" d="M-2 -2 L0 0 L-2 2"/></g>'+(alive?'<circle class="web-energy" r="1" fill="#f8ba3e"><animateMotion dur="2.5s" repeatCount="indefinite" path="M '+x+' '+y+' L '+a+' '+b+'"/></circle>':'');
      }).join('');
      nodes.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===removed));b.disabled=i===3;});
      scene?.update({placed:names.map((_,i)=>i===removed?null:i),survey:true,discovered:[],won:removed===null});
      const passed=round===0?removed===1:removed===2;
      host.querySelector('[data-question]').innerHTML=round===0?pair('Which animal can leave while the owl still gets food?','移走哪隻動物，貓頭鷹仍然有食物？'):pair('Which animal connects both food paths to the owl?','哪隻動物連接兩條通往貓頭鷹的食物路徑？');
      status.innerHTML=removed===null?pair('Tap a species to see what changes.','點一種生物，看看移走牠會發生什麼事。'):removed===0?pair('Without grass, both food paths lose their source. Try removing an animal.','沒有草，兩條路徑都失去食物來源。試著移走一隻動物。'):removed===1?pair('The mouse can still eat grass seeds. The owl can still eat the mouse.','田鼠仍然能吃草籽，貓頭鷹也仍然能吃田鼠。'):pair('Without the mouse, neither food path reaches this owl.','移走田鼠後，這張食物網的兩條路徑都到不了貓頭鷹。');
      again.hidden=!passed;again.innerHTML=round===0?pair('Next mystery','下一個謎題'):pair('Solve again','再玩一次');
    }
    again.onclick=()=>{round=1-round;removed=null;draw();};draw();
    return ()=>scene?.dispose();
  }
  window.FoodWebLab={open};
})();
