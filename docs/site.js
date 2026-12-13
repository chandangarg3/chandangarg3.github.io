const select = (q, root = document) => root.querySelector(q);
const tabs = [...document.querySelectorAll('#links a')];
const panels = [...document.querySelectorAll('.panel')];
const nav = select('#links');
nav.setAttribute('role','tablist');
let activePanel=panels[0];
for(const tab of tabs) tab.setAttribute('role','tab');
for(const panel of panels) panel.setAttribute('role','tabpanel');

function displaySection(hash, move = true){
  const target=document.getElementById(hash.slice(1));
  const next=target?.closest('.panel') || (target ? activePanel : panels[0]);
  const changed=next!==activePanel;
  activePanel=next;
  for(const panel of panels) panel.hidden=panel!==next;
  for(const tab of tabs){
    const selected=tab.hash==='#'+next.id;
    tab.tabIndex=selected?0:-1;
    tab.setAttribute('aria-selected',String(selected));
  }
  if(target?.id==='volunteering') target.open=true;
  if(!move) return;
  if(!target || target===next || target.id==='top' || target.id==='investment'){
    window.scrollTo({top:0,behavior:'instant'});
  }else{
    target.scrollIntoView({behavior:changed?'instant':'auto'});
  }
}

function activateTab(tab){
  if(location.hash!==tab.hash) history.pushState(null,'',tab.hash);
  displaySection(tab.hash);
  tab.focus({preventScroll:true});
}
nav.addEventListener('keydown',event=>{
  const index=tabs.indexOf(event.target);
  if(index<0) return;
  const keys={ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1,' ':index};
  if(!Object.hasOwn(keys,event.key)) return;
  event.preventDefault();
  activateTab(tabs[keys[event.key]]);
});
document.addEventListener('click',event=>{
  if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link=event.target.closest('a[href^="#"]');
  if(!link) return;
  event.preventDefault();
  if(tabs.includes(link)){activateTab(link);return;}
  const target=document.getElementById(link.hash.slice(1));
  if(!target) return;
  if(location.hash!==link.hash) history.pushState(null,'',link.hash);
  displaySection(link.hash);
  if(!target.hasAttribute('tabindex')) target.tabIndex=-1;
  target.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>displaySection(location.hash));
displaySection(location.hash,Boolean(location.hash));
const layouts = document.querySelectorAll('[data-layout]');
for(const btn of layouts) btn.addEventListener('click',()=>{
  select('.projects').className='projects '+btn.dataset.layout;
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
});
let timeout;
select('.email button').addEventListener('click',async()=>{
  const email=select('.email a');
  const status=select('.email span');
  clearTimeout(timeout);
  try{
    await navigator.clipboard.writeText(email.textContent);
    status.textContent='Email copied';
  }catch{
    const selection=window.getSelection();
    selection.selectAllChildren(email);
    status.textContent='Email selected. Copy to clipboard.';
  }
  timeout=setTimeout(()=>status.textContent='',3200);
});
const limit=select('#limit');
const formatVotes=value=>Number(value).toLocaleString('en-IN');
function drawMargins(){
  select('#cutoff').textContent=formatVotes(limit.value)+' votes';
  const bars=Object.entries(electionMargins).map(([year,seats])=>{
    const n=seats.filter(([margin])=>margin<=Number(limit.value)).length;
    const bar=document.createElement('div');
    bar.className='bar';
    bar.innerHTML='<span>'+year+'</span><div><i style="width:'+100*n/seats.length+'%"></i></div><b>'+n+(n===1?' seat':' seats')+'</b>';
    return bar;
  });
  select('#bars').replaceChildren(...bars);
}
limit.addEventListener('input',drawMargins);
drawMargins();
for(let rank=0;rank<3;rank++){
  const tr=document.createElement('tr');
  for(const seats of Object.values(electionMargins)){
    const [margin,name]=seats[rank];
    const td=document.createElement('td');
    td.append(name,document.createElement('br'),formatVotes(margin));
    tr.append(td);
  }
  select('#closest').append(tr);
}

const seat=select('#seat');
const constituencies=new Map();
for(const [year,results] of Object.entries(electionMargins)){
  for(const [margin,name,id] of results){
    if(!constituencies.has(id)) constituencies.set(id,{name,years:{}});
    constituencies.get(id).years[year]=margin;
  }
}
for(const [id,{name}] of [...constituencies].sort((a,b)=>a[1].name.localeCompare(b[1].name,'en-IN'))){
  seat.add(new Option(name,String(id)));
}
seat.value='1';
function showSeat(){
  const {name,years}=constituencies.get(Number(seat.value));
  const values=Object.entries(years).map(([year,margin])=>{
    const item=document.createElement('div');
    const value=document.createElement('strong');
    value.textContent=formatVotes(margin);
    item.append(year,value,'votes');
    return item;
  });
  select('#margins').replaceChildren(...values);
  const link=select('#seat-link');
  link.textContent='View '+name+' on The Punjab Index';
  link.href='https://the-punjab-index.cg1.workers.dev/en/ac-'+seat.value+'.html';
}
seat.addEventListener('change',showSeat);
showSeat();
