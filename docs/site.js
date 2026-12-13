const select = (q, root = document) => root.querySelector(q);
// Keep each project address shareable, including the old research links.
const reader = select('#reader');
const library = select('#briefs');
const body = select('#reader-body');
const projectLinks = [...document.querySelectorAll('a[href^="#"]')].filter(
  link => document.getElementById(link.hash.slice(1))?.classList.contains('brief')
);
if (typeof reader.showModal === 'function') {
  library.hidden = true;
  for(const link of projectLinks) link.setAttribute('aria-haspopup','dialog');

  function showProject(project){
    if (body.firstElementChild) library.append(body.firstElementChild);
    body.append(project);
    reader.setAttribute('aria-labelledby',project.id+'-title');
    if(!reader.open) reader.showModal();
    reader.scrollTop = 0;
  }
  function followAddress(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.classList.contains('brief')){
      showProject(target);
      return;
    }
    if(reader.open) reader.close();
  }
  for(const link of projectLinks){
    link.addEventListener('click',event=>{
      if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({project:true},'',link.hash);
      followAddress();
    });
  }
  select('.reader-tools button').addEventListener('click',()=>reader.close());
  reader.addEventListener('click',event=>{
    if(event.target!==reader) return;
    const box=reader.getBoundingClientRect();
    if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) reader.close();
  });
  reader.addEventListener('close',()=>{
    if(reader.open) return;
    const project=body.firstElementChild;
    if(!project) return;
    library.append(project);
    if(location.hash==='#'+project.id){
      if(history.state?.project) history.back();
      else {
        history.replaceState(null,'','#projects');
        select('#projects').scrollIntoView();
        projectLinks.find(link=>link.classList.contains('project-link') && link.hash==='#'+project.id)?.focus({preventScroll:true});
      }
    }
  });
  window.addEventListener('hashchange',followAddress);
  followAddress();
}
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
  const cutoffLabel = formatVotes(limit.value) + ' votes';
  select('#cutoff').textContent = cutoffLabel;
  limit.setAttribute('aria-valuetext', cutoffLabel);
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
function showSeat(){
  const link=select('#seat-link');
  link.hidden=!seat.value;
  select('#margins').hidden=!seat.value;
  if(!seat.value){
    link.removeAttribute('href');
    link.textContent='';
    select('#margins').replaceChildren();
    return;
  }
  const {name,years}=constituencies.get(Number(seat.value));
  const values=Object.entries(years).map(([year,margin])=>{
    const item=document.createElement('div');
    const value=document.createElement('strong');
    value.textContent=formatVotes(margin);
    item.append(year,value,'votes');
    return item;
  });
  select('#margins').replaceChildren(...values);
  link.textContent='View '+name+' on The Punjab Index';
  link.href='https://the-punjab-index.cg1.workers.dev/en/ac-'+seat.value+'.html';
}
seat.addEventListener('change',showSeat);
showSeat();
