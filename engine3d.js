(() => {
  'use strict';
  const T=window.THREE;
  const active=new Set();
  const geometryCache=new Map(), materialCache=new Map();
  function cached(cache,key,make){
    if(!cache.has(key)){const value=make();value.userData.scoutShared=true;cache.set(key,value);}
    return cache.get(key);
  }
  const mat=color=>cached(materialCache,color,()=>new T.MeshStandardMaterial({color,roughness:.76,metalness:0}));
  function shape(key,make,color){
    return new T.Mesh(cached(geometryCache,key,make),typeof color==='object'?color:mat(color));
  }
  const helpers={
    mat,box(w,h,d,c){const m=shape('box',()=>new T.BoxGeometry(1,1,1),c);m.scale.set(w,h,d);return m;},
    ball(x,y,z,c,detail=1){const m=shape('ball'+detail,()=>new T.IcosahedronGeometry(1,detail),c);m.scale.set(x,y,z);return m;},
    cylinder(t,b,h,c,n=12){return shape(['cyl',t,b,h,n].join('/'),()=>new T.CylinderGeometry(t,b,h,n),c);},
    cone(r,h,c,n=8){return shape(['cone',r,h,n].join('/'),()=>new T.ConeGeometry(r,h,n),c);}
  };
  let spare=null,spareTimer=0,watcher=null,hardwareMissing=false;
  function releaseRenderer(r){
    r.dispose();r.forceContextLoss();
  }
  function park(r){
    if(spare || r.getContext().isContextLost()){releaseRenderer(r);return;}
    spare=r;
    spareTimer=setTimeout(()=>{if(spare){releaseRenderer(spare);spare=null;}},30000);
  }
  function watchStages(){
    if(watcher)return;
    watcher=new MutationObserver(()=>{
      for(const stage of active){
        if(stage.host.isConnected)stage.wasMounted=true;
        else if(stage.wasMounted)stage.dispose();
      }
    });
    watcher.observe(document.body,{childList:true,subtree:true});
  }
  function disposeObjects(scene){
    const geometries=new Set(),materials=new Set(),textures=new Set();
    scene.traverse(obj=>{
      if(obj.geometry&&!obj.geometry.userData.scoutShared)geometries.add(obj.geometry);
      for(const m of [].concat(obj.material||[])){
        if(m.userData.scoutShared)continue;
        materials.add(m);
        for(const value of Object.values(m))if(value?.isTexture && !value.userData.scoutShared)textures.add(value);
      }
    });
    for(const item of [...textures,...materials,...geometries])item.dispose();
    scene.clear();
  }
  function mount(host,options,build){
    if(!host||!T||hardwareMissing){if(host)host.dataset.scout3d='unavailable';return null;}
    const opts=options||{};
    for(const s of [...active])if(s.host===host||(!s.host.isConnected&&s.wasMounted))s.dispose();
    let renderer;
    try{
      if(spare){renderer=spare;clearTimeout(spareTimer);spare=null;}
      else renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:false});
    }catch{hardwareMissing=true;host.dataset.scout3d='unavailable';return null;}
    const canvas=renderer.domElement;
    canvas.className='scout-world-canvas';canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;';
    const scene=new T.Scene(),root=new T.Group();scene.add(root);
    const bg=opts.background===undefined?0xbbe8ec:opts.background;
    scene.background=bg===null?null:new T.Color(bg);
    renderer.setClearColor(bg===null?0x000000:bg,bg===null?0:1);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.NoToneMapping;
    renderer.shadowMap.enabled=false;
    const camera=new T.OrthographicCamera(-6,6,3.5,-3.5,.06,180);
    camera.position.fromArray(opts.camera||[9,7.8,12]);camera.lookAt(...(opts.target||[0,1,0]));
    if(opts.lights!==false){
      const sky=new T.HemisphereLight(0xfffaee,0x90adbc,1.85);
      const key=new T.DirectionalLight(0xffe3b8,2.2);key.position.set(-7,12,8);
      const fill=new T.DirectionalLight(0xc8e9ff,.8);fill.position.set(6,5,-6);
      scene.add(sky,key,fill);
    }
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const frames=new Set(),pickers=new Set();
    const ray=new T.Raycaster(),ndc=new T.Vector2(),screen=new T.Vector3();
    let raf=0,clock=0,last=0,visible=true,disposed=false,lost=false,cleanup,width=0,height=0,building=true;
    let resizeObserver,intersection;
    const stage={host,wasMounted:host.isConnected,dispose};
    const ctx={THREE:T,scene,root,camera,renderer,canvas,helpers,add:o=>root.add(o),
      frame(fn){frames.add(fn);return ()=>frames.delete(fn);},
      pick(fn){pickers.add(fn);return ()=>pickers.delete(fn);},
      project(v){screen.copy(v).project(camera);return {x:(screen.x+1)*width/2,y:(1-screen.y)*height/2};},
      reduced:()=>reduce.matches,render};
    function render(dt=0){
      if(disposed||lost||building)return;
      const delta=typeof dt==='number'?dt:0;
      for(const fn of frames)fn(clock,delta);
      renderer.render(scene,camera);
    }
    function tick(now){
      raf=0;if(disposed||document.hidden||!visible||lost||reduce.matches)return;
      if(!last || now-last>=32){
        const delta=last?Math.min(.08,(now-last)/1000):0;last=now;clock+=delta;render(delta);
      }
      if(frames.size)raf=requestAnimationFrame(tick);
    }
    function resume(){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=0;
      if(disposed||lost||document.hidden||!visible)return;
      render();if(!reduce.matches && frames.size)raf=requestAnimationFrame(tick);
    }
    function resize(){
      if(disposed)return;
      const w=Math.max(1,host.clientWidth||480),h=Math.max(1,host.clientHeight||260),a=w/h;
      if(w===width&&h===height)return;
      width=w;height=h;
      const span=Math.max(opts.span||7,(opts.minWidth||0)/a);
      camera.left=-span*a/2;camera.right=span*a/2;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);
      render();
    }
    let down=null;
    function start(e){if(e.isPrimary!==false)down=[e.pointerId,e.clientX,e.clientY];}
    function cancel(){down=null;}
    function hit(e){
      const d=down;down=null;
      if(!d||d[0]!==e.pointerId||Math.hypot(e.clientX-d[1],e.clientY-d[2])>9||!pickers.size)return;
      const box=canvas.getBoundingClientRect();
      ndc.set(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height);
      camera.updateMatrixWorld();root.updateWorldMatrix(true,true);ray.setFromCamera(ndc,camera);
      const hits=ray.intersectObjects(root.children,true).filter(hit=>{
        for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
        return true;
      });
      for(const fn of pickers)fn(hits,e,ndc);
      render();
    }
    function onLoss(e){e.preventDefault();lost=true;host.dataset.scout3d='unavailable';if(raf)cancelAnimationFrame(raf);raf=0;host.dispatchEvent(new Event('scout3dlost'));}
    function onRestore(){lost=false;host.dataset.scout3d='ready';resume();}
    function dispose(){
      if(disposed)return;disposed=true;
      cancelAnimationFrame(raf);resizeObserver?.disconnect();intersection?.disconnect();
      document.removeEventListener('visibilitychange',resume);reduce.removeEventListener('change',resume);
      canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointerup',hit);canvas.removeEventListener('pointercancel',cancel);
      canvas.removeEventListener('webglcontextlost',onLoss);canvas.removeEventListener('webglcontextrestored',onRestore);
      if(typeof cleanup==='function')cleanup();
      frames.clear();pickers.clear();disposeObjects(scene);renderer.renderLists.dispose();
      canvas.remove();delete host.dataset.scout3d;active.delete(stage);park(renderer);
      if(!active.size && watcher){watcher.disconnect();watcher=null;}
    }
    host.append(canvas);host.dataset.scout3d='ready';
    active.add(stage);watchStages();
    try{resize();cleanup=build(ctx);building=false;render();}catch(e){
      dispose();host.dataset.scout3d='unavailable';console.error('3D scene could not start',e);return null;
    }
    canvas.addEventListener('webglcontextlost',onLoss);canvas.addEventListener('webglcontextrestored',onRestore);
    if(opts.interactive!==false){
      canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointerup',hit);canvas.addEventListener('pointercancel',cancel);
    }
    resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
    intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;resume();});intersection.observe(host);
    document.addEventListener('visibilitychange',resume);reduce.addEventListener('change',resume);resume();
    return {ctx,dispose,render};
  }
  window.Scout3D={mount};
})();
