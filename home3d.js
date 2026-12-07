(() => {
  'use strict';
  function mount(host){
    if(!window.ScoutModels?.plane || !window.Scout3D)return null;
    return Scout3D.mount(host,{background:null,camera:[0,.98,7],target:[0,.07,0],span:2.28,minWidth:3.55,interactive:false},ctx=>{
      const plane=ScoutModels.plane();
      plane.scale.setScalar(1.14);ctx.add(plane);
      const hero=host.closest('.hub-hero');
      let padX=0,padY=0,bank=0,pitch=0;
      function track(event){
        const rect=hero.getBoundingClientRect();
        padX=Math.max(-1,Math.min(1,(event.clientX-rect.left)/rect.width*2-1));
        padY=Math.max(-1,Math.min(1,(event.clientY-rect.top)/rect.height*2-1));
      }
      function reset(){padX=0;padY=0;}
      hero.addEventListener('pointermove',track,{passive:true});hero.addEventListener('pointerleave',reset);
      ctx.frame((time,delta)=>{
        const t=ctx.reduced()?0:time;
        const weight=1-Math.exp(-5*delta);
        bank+=(padX-bank)*weight;pitch+=(padY-pitch)*weight;
        plane.position.set(.08*Math.sin(t*.62),.09*Math.sin(t*1.27),0);
        plane.rotation.order='YXZ';
        plane.rotation.set(-.15+.08*Math.sin(t*.74)+bank*.15,-2.36+.095*Math.sin(t*.39)+bank*.13,-.04+.055*Math.cos(t*.87)+pitch*.09);
        plane.userData.propeller.rotation.x=-.28+t*23;
        if(plane.userData.pilot)plane.userData.pilot.rotation.y=.09*Math.sin(t*1.1);
      });
      return ()=>{hero.removeEventListener('pointermove',track);hero.removeEventListener('pointerleave',reset);};
    });
  }
  window.ScoutHangar={mount};
})();
