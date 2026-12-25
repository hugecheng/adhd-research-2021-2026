(()=>{
 const tip=$('#chart-tip');
 let current=null,locked=null;
 function clearTip(){
   if(current){current.removeAttribute('aria-describedby');current.setAttribute('aria-pressed','false')}
   current=locked=null;
   tip.hidden=true;
 }
 function position(){
   if(!current)return;
   const r=current.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
   const bounded=(x,min,max)=>Math.max(min,Math.min(max,x));
   const ceiling=$('header').offsetHeight+6;
   const x=bounded(r.left+(r.width-w)/2,12,innerWidth-w-18);
   const y=r.bottom+12+h<innerHeight?r.bottom+10:r.top-10-h;
   tip.style.left=x+'px';
   tip.style.top=bounded(y,ceiling,innerHeight-h-10)+'px';
 }
 function present(el,fixed=false){
   if(locked&&!fixed)return;
   clearTip();
   current=el;
   if(fixed)locked=el;
   const lines=el.dataset.tip.split('\n');
   const title=document.createElement('strong'),note=document.createElement('small');
   title.textContent=lines.shift();
   note.textContent=lines.pop();
   tip.replaceChildren(title,lines.join('\n'),note);
   el.setAttribute('aria-pressed',String(fixed));
   el.setAttribute('aria-describedby',tip.id);
   tip.hidden=false;
   position();
 }
 all('.datum').forEach(el=>{
   el.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')present(el)});
   el.addEventListener('pointerleave',()=>{if(!locked&&current===el)clearTip()});
   el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))present(el)});
   el.addEventListener('blur',()=>{if(current===el)clearTip()});
   el.addEventListener('click',()=>{if(locked===el)clearTip();else present(el,true)});
 });
 document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.datum'))clearTip()});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')clearTip()});
 window.addEventListener('resize',clearTip);
 window.addEventListener('scroll',()=>{if(current&&!locked)clearTip();else if(current){
    const r=current.getBoundingClientRect();
    if(r.bottom<90||r.top>innerHeight)clearTip();else position()
 }},{passive:true});
 function filterChart(button){
   clearTip();
   const group=button.dataset.pick,study=button.closest('.study');
   study.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   study.querySelectorAll('[data-group]').forEach(g=>g.hidden=group!=='all'&&g.dataset.group!==group);
 }
 all('[data-pick]').forEach(b=>b.addEventListener('click',()=>filterChart(b)));
 const entries=[['mechanisms','药物作用机制','第一章'],['efficacy','干预疗效与置信区间','第四章'],['cardiovascular','血压与心率变化','第五章'],['outcomes','死亡率与现实世界结局','第五章']];
 function directory(){
   const nav=document.createElement('nav');
   nav.setAttribute('aria-label','研究图表');
   for(const [id,label,ch] of entries){
     const a=document.createElement('a');a.className='result';a.href='#'+id;
     const small=document.createElement('small');small.textContent=ch;
     a.append(small,label);nav.append(a);
   }
   content.append(nav)
 }
 $('#chart-list').onclick=()=>{openPanel('研究图表');directory()};
 $('#menu').addEventListener('click',directory);
 $('#see-mechanism').onclick=()=>{
   openPanel('药物作用机制');
   modal.classList.add('diagram-dialog');
   const outer=document.createElement('div');
   outer.className='large-image';
   outer.tabIndex=0;
   outer.append($('.mechanism-crop').cloneNode(true));
   content.append(outer);
 };
 modal.addEventListener('close',()=>modal.classList.remove('diagram-dialog'));
 function reveal(hash){
   const el=document.getElementById(hash.slice(1));
   if(el?.closest('[data-group][hidden]'))filterChart(el.closest('.study').querySelector('[data-pick="all"]'));
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)reveal(a.hash)},true);
 window.addEventListener('hashchange',()=>reveal(location.hash),true);
})();
