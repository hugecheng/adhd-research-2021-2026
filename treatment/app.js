"use strict";
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const modal=$('dialog'), content=$('#content');
const abstract=$('#abstract .original'),brief=$('#brief');
const refs=all('.refs li'), filter=$('#filter');
const toc=all('.sidebar .toc a'), nav=all('.topnav a');
const sections=all('article section'), matrices=all('.matrix');
function openPanel(title,wide=false){
  $('#dialogTitle').textContent=title;
  modal.classList.toggle('wide-dialog',wide);
  content.replaceChildren();
  modal.showModal();
  modal.scrollTop=0;
}
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
});
modal.addEventListener('close',()=>content.replaceChildren());
function summary(short){
  abstract.hidden=short;
  brief.hidden=!short;
  $('#full').setAttribute('aria-pressed',String(!short));
  $('#short').setAttribute('aria-pressed',String(short));
}
$('#full').onclick=()=>summary(false);
$('#short').onclick=()=>summary(true);
$('#print').onclick=()=>window.print();
$('#menu').onclick=()=>{
  openPanel('报告目录');
  const list=$('.toc').cloneNode(true);
  const item=document.createElement('a');
  item.href='#medicines';item.textContent='药物对照表';
  list.append(item);
  content.append(list);
};
const sizes=['标准','较大','大号'];
let size=0;
function setSize(i){
  size=i;
  if(!size)document.documentElement.style.removeProperty('--reading');
  else document.documentElement.style.setProperty('--reading',size===1?'1.27rem':'1.43rem');
  try{localStorage.setItem('adhd-size',String(i))}catch{}
}
try{setSize([0,1,2][Number(localStorage.getItem('adhd-size'))]||0)}catch{}
$('#size').onclick=()=>{
  openPanel('正文字号');
  sizes.forEach((s,i)=>{
    const choice=document.createElement('button');
    choice.textContent=s+'　ADHD 治疗新进展';
    choice.className='choice';
    choice.style.fontSize=[1.1,1.27,1.43][i]+'rem';
    choice.setAttribute('aria-pressed',String(i===size));
    choice.onclick=()=>{setSize(i);modal.close()};
    content.append(choice);
  });
};
all('[data-zoom]').forEach(button=>button.onclick=()=>{
  const panel=document.getElementById(button.dataset.zoom);
  openPanel(panel.querySelector('h3').textContent,true);
  const copy=panel.querySelector('.tablewrap').cloneNode(true);
  copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  content.append(copy);
});
const norm=str=>str.toLowerCase().normalize('NFKC').replace(/\s+/g,' ').trim();
function filterRefs(){
  const q=norm(filter.value);
  const number=q.match(/^\[?(\d+)\]?$/);
  let count=0;
  refs.forEach((li,i)=>{
    li.hidden=number?i+1!==Number(number[1]):!norm(li.innerText||li.textContent).includes(q);
    if(!li.hidden)count++;
  });
  $('#refcount').textContent=count?'共 '+count+' 条':'没有匹配的资料，请更换关键词';
}
filter.oninput=filterRefs;
$('#clear').onclick=()=>{filter.value='';filterRefs();filter.focus()};
function jump(id){
  const target=document.getElementById(id);
  if(!target)return;
  if(modal.open)modal.close();
  if(abstract.contains(target))summary(false);
  if(id.startsWith('ref-')||id==='references'){filter.value='';filterRefs()}
  if(id.startsWith('ref-')||target.hasAttribute('data-search')){
    target.classList.remove('flash');void target.offsetWidth;target.classList.add('flash');
    target.scrollIntoView({block:'center',inline:'nearest'});
  }else target.scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  jump(a.hash.slice(1));
});
window.addEventListener('hashchange',()=>jump(location.hash.slice(1)||'top'));
all('[data-range]').forEach(b=>b.onclick=()=>{
  const [first,last]=b.dataset.range.split(',').map(Number);
  openPanel('相关资料 ['+first+'–'+last+']');
  const hint=document.createElement('p');
  hint.className='hint';hint.textContent='按主题整理，编号沿用原报告。';
  const list=document.createElement('ol');list.className='refs';
  refs.slice(first-1,last).forEach(x=>{const li=x.cloneNode(true);li.hidden=false;li.removeAttribute('id');list.append(li)});
  content.append(hint,list);
});
const corpus=all('[data-search]').map(el=>{
  const section=el.closest('section');
  const label=el.closest('.matrix')?.querySelector('h3').textContent||toc[sections.indexOf(section)].textContent.trim();
  const text=el.tagName==='TR'?[...el.cells].map(td=>td.textContent).join(' · '):el.textContent;
  return {label,text,id:el.id};
});
function search(){
  openPanel('搜索报告');
  const field=$('.field').cloneNode(true),input=field.querySelector('input');
  input.id='query';input.value='';input.placeholder='搜索药物、疗法或文献';input.setAttribute('aria-label','搜索报告内容');
  const hint=document.createElement('p');hint.className='hint';hint.setAttribute('aria-live','polite');
  const hits=document.createElement('div');hits.id='hits';
  content.append(field,hint,hits);
  function results(){
    const q=input.value.trim().toLowerCase();
    hits.replaceChildren();
    if(!q){hint.textContent='输入关键词查找正文、两张对照表和 147 条参考资料。';return}
    let total=0;
    corpus.forEach(({text,label,id})=>{
      const at=text.toLowerCase().indexOf(q);
      if(at<0)return;
      total++;
      const a=document.createElement('a'),cap=document.createElement('small'),mark=document.createElement('mark');
      a.href='#'+id;a.className='result';cap.textContent=label;
      mark.textContent=text.substring(at,at+q.length);
      a.append(cap,(at>30?'…':'')+text.slice(Math.max(0,at-30),at),mark,text.slice(at+q.length,at+q.length+60)+(text.length>at+q.length+60?'…':''));
      hits.append(a);
    });
    hint.textContent=total?'找到 '+total+' 处匹配内容':'未找到匹配内容，请换一个关键词。';
    hits.scrollTop=0;
  }
  input.oninput=results;
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)hits.firstElementChild?.click()};
  results();input.focus();
}
$('#search').onclick=search;
document.addEventListener('keydown',e=>{
  if(!modal.open&&e.key==='/'&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'){e.preventDefault();search()}
});
function scrollState(){
  const line=$('header').offsetHeight+80;
  let index=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)index=i});
  const table=matrices.some(m=>{const box=m.getBoundingClientRect();return box.top<=line&&box.bottom>line});
  const active=table?2:index===0?0:index===sections.length-1?3:1;
  nav.forEach((a,i)=>a.classList.toggle('here',i===active));
  toc.forEach((a,i)=>{a.classList.toggle('active',i===index);if(index===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  $('#progress').style.width=Math.min(100,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100))+'%';
}
window.addEventListener('scroll',scrollState,{passive:true});
window.addEventListener('resize',scrollState);
scrollState();

// A search on the home page may point inside a collapsed details element.
if (location.hash) {
  const item = document.getElementById(location.hash.slice(1));
  if (item && item.hasAttribute("data-search")) {
    item.closest("details")?.setAttribute("open", "");
    window.addEventListener("load", () => jump(item.id), {once:true});
  }
}
