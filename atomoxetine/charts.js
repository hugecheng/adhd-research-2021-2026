function addContents(figures,tables){
 const sets=[
 [figures,'研究图表',[['adverse','常见不良反应与给药频次'],['metabolism','心血管变化与 CYP2D6 代谢差异'],['dose-graph','体重曲线与四种调量路径']]],
 [tables,'对照表',[['warnings','严重不良反应与紧急处置'],['dose-table','典型体重与原报告剂量示例'],['monitor-table','全周期监测与随访']]]];
 for(const [show,label,entries] of sets){
  if(!show)continue;
  const group=document.createElement('nav');
  group.className='contents-links';
  if(figures&&tables){const b=document.createElement('b');b.textContent=label;group.append(b)}
  for(const [id,name] of entries){
   const a=document.createElement('a');a.href='#'+id;a.textContent=name;group.append(a);
  }
  content.append(group);
 }
}
$('#chart-list').onclick=()=>{openPanel('图表目录');addContents(true,true)};
$('#table-list').onclick=()=>{openPanel('对照表');addContents(false,true)};
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-refs]');if(!button)return;
 const restore=modal.open;
 const previous=restore?[...content.childNodes]:[];
 const title=$('#dialogTitle').textContent;
 const scroll=modal.scrollTop;
 openPanel('此处引用的资料');
 if(restore){
  const back=document.createElement('button');back.className='related';back.textContent='返回放大表格';
  back.onclick=()=>{openPanel(title,true);content.append(...previous);modal.scrollTop=scroll};
  content.append(back)
 }
 const list=document.createElement('ol');list.className='refs';
 for(const n of button.dataset.refs.split(',')){
  const item=refs[Number(n)-1].cloneNode(true);
  item.removeAttribute('id');item.hidden=false;list.append(item)
 }
 content.append(list);
});
(()=>{
 const tip=$('#chart-tip');
 let active,locked=false;
 function close(){
  if(active){active.removeAttribute('aria-describedby');active.setAttribute('aria-pressed','false')}
  tip.hidden=true;active=null;locked=false;
 }
 function show(el,pin){
  if(!pin&&locked)return;
  if(pin&&el===active&&locked){close();return}
  close();active=el;locked=pin;
  const [title,...lines]=el.dataset.tip.split('\n');
  const strong=document.createElement('strong');strong.textContent=title;
  tip.replaceChildren(strong,lines.join('\n'));
  tip.hidden=false;el.setAttribute('aria-pressed',String(pin));el.setAttribute('aria-describedby',tip.id);
  const rect=el.getBoundingClientRect();
  tip.style.left=Math.min(innerWidth-tip.offsetWidth-16,Math.max(10,rect.left+(rect.width-tip.offsetWidth)/2))+'px';
  tip.style.top=Math.max(6,rect.bottom+tip.offsetHeight+20<innerHeight?rect.bottom+8:rect.top-tip.offsetHeight-8)+'px'
 }
 all('.datum').forEach(el=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(el,false)});
  el.addEventListener('pointerleave',()=>{if(!locked&&active===el)close()});
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show(el,false)});
  el.addEventListener('blur',()=>{if(el===active)close()});
  el.addEventListener('click',()=>show(el,true));
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.datum'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 window.addEventListener('scroll',close,{passive:true});window.addEventListener('resize',close);
 const slider=$('#weight'),plot=$('#plot'),svg=plot.querySelector('svg');
 const colors=['#b94929','#196bc8','#008778'];
 const doses=k=>k>70?[100,80,40,60]:[Math.min(1.4*k,100),1.2*k,0.5*k,0.8*k];
 const fmt=v=>String(Math.round(v*10)/10);
 let X,Y,width,left,right;
 function draw(){
  width=Math.max(232,plot.clientWidth);left=35;right=width-19;
  const h=width<490?261:319;
  X=k=>left+(k-30)*(right-left)/55;Y=v=>h-37-(h-70)*v/105;
  svg.setAttribute('viewBox','0 0 '+width+' '+h);
  svg.style.height=h+'px';
  let g='<rect x="'+X(70)+'" y="20" width="'+(right-X(70))+'" height="'+(h-57)+'" fill="#eff6f6"/>';
  const line=(x1,y1,x2,y2,color,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
  const label=(x,y,txt,fill='#556b76',anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="'+anchor+'">'+txt+'</text>';
  g+=label(0,14,'mg/d','#46606b','start')+label(X(70),14,'70 kg','#3c6664');
  for(let v=0;v<=100;v+=20){
   g+=line(left,Y(v),right,Y(v),'#d7e4e4')+label(left-7,Y(v)+4,v,'#496068','end')
  }
  const ticks=width<540?[30,40,50,60,70,85]:[30,40,50,60,70,80,85];
  for(const k of ticks)g+=label(X(k),h-18,k);
  g+=label((left+right)/2,h-2,'青少年体重 (kg)')+line(X(70),22,X(70),Y(0),'#627b82','4 3');
  colors.forEach((color,j)=>{
   const p=k=>X(k)+','+Y(doses(k)[j]);
   g+='<path d="M'+p(30)+' L'+p(70)+' M'+p(71)+' L'+p(85)+'" fill="none" stroke="'+color+'" stroke-width="2.6"/>';
   g+=line(X(70),Y(doses(70)[j]),X(71),Y(doses(71)[j]),color,'2 3');
   for(const k of [40,50,60,70,80]){
    const v=doses(k)[j];
    g+='<circle cx="'+X(k)+'" cy="'+Y(v)+'" r="3" fill="'+color+'"/>';
    if(width>=550)g+=label(X(k)+(k===70?-8:0),Y(v)+(j===0?-9:17),fmt(v),color)
   }
  });
  svg.innerHTML=g+'<g class="pointer"></g>';
  update()
 }
 function update(){
  const k=Number(slider.value),d=doses(k);
  $('#kg').value=k+' kg';$('#range-type').textContent=k>70?'>70 kg 成人固定阶梯':'≤70 kg 按原图体重计算';
  $('#boundary').hidden=k!==70;
  const descriptors=k>70?['固定起始量','慢滴定过渡阶梯','固定目标量','成人封顶上限']:['0.5 mg/kg','0.8 mg/kg · 示例','1.2 mg/kg','1.4 mg/kg'];
  $('.dose-readout').innerHTML=['起始剂量','慢滴定过渡','目标维持','每日上限'].map((n,i)=>'<div>'+n+'<b>'+fmt(d[[2,3,1,0][i]])+' mg/d</b><small>'+descriptors[i]+'</small></div>').join('');
  const x=X(k);
  svg.querySelector('.pointer').innerHTML='<line x1="'+x+'" x2="'+x+'" y1="21" y2="'+Y(0)+'" stroke="#113f47" stroke-width="1.2" stroke-dasharray="4 3"/>'+colors.map((color,j)=>'<circle cx="'+x+'" cy="'+Y(d[j])+'" r="5" fill="'+color+'" stroke="white" stroke-width="2"/>').join('');
  svg.setAttribute('aria-label','原图 '+k+' kg，每日理论值，起始 '+fmt(d[2])+'，目标 '+fmt(d[1])+'，最大 '+fmt(d[0])+' 毫克');
 }
 function choose(ev){
  const x=ev.clientX-plot.getBoundingClientRect().left;
  slider.value=String(Math.round(30+(x-left)*55/(right-left)));
  update()
 }
 plot.addEventListener('pointerdown',e=>{plot.setPointerCapture(e.pointerId);choose(e)});
 plot.addEventListener('pointermove',e=>{if(plot.hasPointerCapture(e.pointerId))choose(e)});
 slider.addEventListener('input',update);
 draw();let last=plot.clientWidth;
 new ResizeObserver(()=>{if(plot.clientWidth!==last){last=plot.clientWidth;draw()}}).observe(plot);
 window.addEventListener('beforeprint',draw);window.addEventListener('afterprint',draw);
})();
