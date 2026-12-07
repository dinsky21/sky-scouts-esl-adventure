(() => {
  'use strict';
  function attach(pad){
    const knob=pad.firstElementChild;
    const axes={x:0,y:0};
    let pointer=null;
    function reset(){pointer=null;axes.x=axes.y=0;knob.style.transform='translate(-50%,-50%)';}
    function move(e){
      if(e.pointerId!==pointer)return;
      const box=pad.getBoundingClientRect(),radius=box.width*.34;
      const dx=(e.clientX-box.left-box.width/2)/radius,dy=(e.clientY-box.top-box.height/2)/radius;
      const scale=Math.max(1,Math.hypot(dx,dy));
      axes.x=dx/scale;axes.y=-dy/scale;
      knob.style.transform='translate(calc(-50% + '+axes.x*radius+'px),calc(-50% + '+(-axes.y)*radius+'px))';
    }
    pad.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;pad.setPointerCapture(pointer);move(e);};
    pad.onpointermove=move;
    pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pointer)reset();};
    return {axes,reset};
  }
  window.FlightStick={attach};
})();
