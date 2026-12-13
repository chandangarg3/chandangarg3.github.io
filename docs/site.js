const select = (q, root = document) => root.querySelector(q);
const menu = select('.mobile');
const nav = select('#links');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('visible',open);
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('visible')));
document.addEventListener('click',event=>{
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('visible')){
    toggleMenu(false);
    menu.focus();
  }
});
const layouts = document.querySelectorAll('[data-layout]');
for(const btn of layouts) btn.addEventListener('click',()=>{
  select('.projects').className='projects '+btn.dataset.layout;
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
});
const dialog = select('dialog');
for(const button of document.querySelectorAll('[data-brief]')){
  button.addEventListener('click',()=>{
    const article = button.closest('article');
    select('.art', dialog).className = select('.art', article).className;
    select('.meta',dialog).replaceWith(select('.meta',article).cloneNode(true));
    select('#project-title').textContent=button.textContent;
    select('#description').replaceChildren(document.getElementById(button.dataset.brief).content.cloneNode(true));
    dialog.showModal();
    dialog.scrollTop=0;
  });
}
select('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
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
