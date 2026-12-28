
const records=[["ADHD 治疗新进展", "研究报告", "treatment/", "药物"], ["药物作用机制", "图表 · ADHD 治疗新进展", "treatment/#mechanisms", "神经递质 兴奋剂 非兴奋剂"], ["干预疗效与置信区间", "图表 · ADHD 治疗新进展", "treatment/#efficacy", "运动 CBT 心理治疗"], ["血压与心率变化", "图表 · ADHD 治疗新进展", "treatment/#cardiovascular", "心血管"], ["死亡率与真实世界结局", "图表 · ADHD 治疗新进展", "treatment/#outcomes", "风险"], ["药物机制与新药研发", "ADHD 治疗新进展", "treatment/#mechanism", ""], ["新剂型与中国市场", "ADHD 治疗新进展", "treatment/#formulations", ""], ["在研药物与研发进展", "ADHD 治疗新进展", "treatment/#pipeline", ""], ["非药物干预", "ADHD 治疗新进展", "treatment/#non-drug", ""], ["临床证据与安全性", "ADHD 治疗新进展", "treatment/#clinical", ""], ["总结与临床实践启示", "ADHD 治疗新进展", "treatment/#conclusions", ""], ["新药与新剂型对照表", "ADHD 治疗新进展", "treatment/#medicines", ""], ["参考资料", "ADHD 治疗新进展", "treatment/#references", ""], ["托莫西汀副作用与青少年剂量", "研究报告", "atomoxetine/", "药物"], ["不良反应与给药频次", "图表 · 托莫西汀副作用与青少年剂量", "atomoxetine/#adverse", "副作用 头痛"], ["心血管与 CYP2D6 代谢", "图表 · 托莫西汀副作用与青少年剂量", "atomoxetine/#metabolism", "心率 血压"], ["体重与剂量曲线", "图表 · 托莫西汀副作用与青少年剂量", "atomoxetine/#dose-graph", "青少年 70 kg"], ["托莫西汀的副作用", "托莫西汀副作用与青少年剂量", "atomoxetine/#effects", ""], ["青少年剂量管理", "托莫西汀副作用与青少年剂量", "atomoxetine/#dosage", ""], ["随访与监测", "托莫西汀副作用与青少年剂量", "atomoxetine/#monitoring", ""], ["严重不良反应与紧急处置", "托莫西汀副作用与青少年剂量", "atomoxetine/#warnings", ""], ["体重与剂量示例表", "托莫西汀副作用与青少年剂量", "atomoxetine/#dose-table", ""], ["全周期监测与随访表", "托莫西汀副作用与青少年剂量", "atomoxetine/#monitor-table", ""], ["研究方案与调研记录", "托莫西汀副作用与青少年剂量", "atomoxetine/#method", ""], ["参考资料", "托莫西汀副作用与青少年剂量", "atomoxetine/#references", ""]], box=document.querySelector('.results'),input=document.querySelector('input');
// Build the full-text index from the two reports on first use.
const sources = [['treatment/','治疗新进展'],['atomoxetine/','托莫西汀专题']];
const passages = [];
let loading = false, remaining = sources.length, incomplete = false;
function loadReports(){
  if (loading) return;
  loading = true;
  for (const [path, name] of sources) {
    fetch(path).then(response => {
      if (!response.ok) throw new Error(response.status);
      return response.text();
    }).then(html => {
      const doc = new DOMParser().parseFromString(html,'text/html');
      for (const el of doc.querySelectorAll('[data-search][id]')) {
        const title = el.closest('section')?.querySelector('h2')?.textContent || '';
        const text = el.tagName === 'TR' ? [...el.cells].map(c=>c.textContent).join(' · ') : el.textContent;
        passages.push([text,name+' · '+title,path+'#'+el.id]);
      }
    }).catch(()=>{incomplete=true}).finally(()=>{
      remaining--;
      if (document.activeElement===input && input.value.trim()) search();
    });
  }
}
function search(){box.replaceChildren();const q=input.value.toLowerCase().trim();box.hidden=!q;loadReports();if(!q)return;box.scrollTop=0;
for(const [label,source,url,keywords] of records){if(![label,source,keywords].join(' ').toLowerCase().includes(q))continue;
const a=document.createElement('a'),s=document.createElement('small');a.href=url;a.textContent=label;s.textContent=source;a.append(s);box.append(a)}
for (const [body,source,url] of passages) {
  const at=body.toLowerCase().indexOf(q);
  if (at<0) continue;
  const a=document.createElement('a'),s=document.createElement('small'),mark=document.createElement('mark');
  a.href=url;s.textContent=source;mark.textContent=body.slice(at,at+q.length);
  a.append((at>20?'…':'')+body.slice(Math.max(0,at-20),at),mark,body.slice(at+q.length,at+q.length+35)+(body.length>at+q.length+35?'…':''),s);
  box.append(a);
}
if(remaining||incomplete){const tip=document.createElement('div');tip.textContent=remaining?'正在搜索全文…':'部分正文暂时无法加载，可打开报告搜索。';box.append(tip)}
if(!box.childElementCount){const tip=document.createElement('div');tip.textContent='未找到相关条目，请尝试其他关键词。';box.append(tip)}}
input.oninput=search;input.onfocus=search;input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!box.hidden)box.querySelector('a')?.click();if(e.key==='ArrowDown'){e.preventDefault();box.querySelector('a')?.focus()}};
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==input&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus()}if(e.key==='Escape'){box.hidden=true;input.blur()}});
for(const event of ['click','focusin'])document.addEventListener(event,e=>{if(!e.target.closest('.search'))box.hidden=true});
function mark(){
  let id='#home';
  if(scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-4)id=['#reports','#figures'].includes(location.hash)?location.hash:'#sources';
  else for(const el of document.querySelectorAll('main section'))if(el.getBoundingClientRect().top<=120)id='#'+el.id;
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash===id))}window.onhashchange=mark;window.addEventListener("scroll",mark,{passive:true});mark();
