(() => {
  'use strict';
  const storageKey='sky-scouts.guide-language.v1';
  const modes=[['en','EN','English'],['zh','中文','中文'],['both','對照','English + 中文對照']];
  const valid=value=>modes.some(([id])=>id===value);
  let current='en';
  try{const saved=localStorage.getItem(storageKey);if(valid(saved))current=saved;}catch{}

  function escape(value){
    return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function html(en,zh){
    if(!zh || en===zh)return '<span lang="en">'+escape(en)+'</span>';
    return '<span class="guide-pair"><span class="en-guide" lang="en">'+escape(en)+'</span><span class="zh-guide" lang="zh-Hant">'+escape(zh)+'</span></span>';
  }
  function label(en,zh){
    if(!zh || en===zh)return String(en??'');
    return current==='zh'?zh:current==='both'?en+' · '+zh:en;
  }
  function controls(){
    return '<div class="guide-switch" role="group" aria-label="Guide language / 引導語言">'+modes.map(([id,caption,name])=>
      '<button type="button" data-mode="'+id+'" lang="'+(id==='en'?'en':'zh-Hant')+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(id===current)+'">'+caption+'</button>'
    ).join('')+'</div>';
  }
  function apply(){
    document.documentElement.lang=current==='zh'?'zh-Hant':'en';
    document.body.dataset.guideMode=current;
    document.body.classList.toggle('bilingual',current!=='en');
    document.querySelectorAll('.guide-switch [data-mode]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.mode===current));
  }
  function set(value,save=true){
    if(!valid(value)||value===current)return;
    current=value;apply();
    if(save){try{localStorage.setItem(storageKey,current);}catch{}}
    window.dispatchEvent(new CustomEvent('guidechange',{detail:{mode:current,bilingual:current!=='en'}}));
  }
  window.Guide={html,label,text:(node,en,zh)=>{node.innerHTML=html(en,zh);},mode:()=>current,bilingual:()=>current!=='en',controls};
  document.getElementById('guide-toggle').innerHTML=controls();
  apply();
  document.addEventListener('click',event=>{
    const button=event.target.closest('.guide-switch [data-mode]');
    if(button)set(button.dataset.mode);
  });
  window.addEventListener('storage',event=>{if(event.key===storageKey)set(valid(event.newValue)?event.newValue:'en',false);});
})();
