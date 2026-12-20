(() => {
  'use strict';
  if(navigator.globalPrivacyControl || navigator.doNotTrack==='1' || window.doNotTrack==='1') return;
  const date = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  let id;
  try {
    const prior=JSON.parse(localStorage.getItem('km-visit-v1')||'null');
    id=prior?.day===date && /^[0-9a-f-]{36}$/.test(prior?.id||'') ? prior.id : crypto.randomUUID();
    localStorage.setItem('km-visit-v1',JSON.stringify({day:date,id}));
  } catch { return; }
  const seen=new Set();
  function record(event,target){
    const key=event+'|'+target;
    if(seen.has(key))return;
    seen.add(key);
    const body=JSON.stringify({event,target,id});
    fetch('/api/visitor-event',{method:'POST',body,keepalive:true,headers:{'Content-Type':'application/json'},credentials:'omit'}).catch(()=>seen.delete(key));
  }
  record('visit','home');
  const slug=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const cards=[...document.querySelectorAll('#services article')];
  const sections=[...document.querySelectorAll('#services,#assessment,#escrow,#estimate,#repair-budget')];
  if('IntersectionObserver' in window){
    const waiting=new Map();
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        clearTimeout(waiting.get(entry.target));
        if(!entry.isIntersecting)continue;
        waiting.set(entry.target,setTimeout(()=>{
          const el=entry.target;
          record('view',el.tagName==='ARTICLE'?slug(el.querySelector('h3').textContent):el.id.replace('analytics-',''));
          observer.unobserve(el);
          waiting.delete(el);
        },1000));
      }
    },{threshold:0.6});
    for(const card of cards)observer.observe(card);
    for(const section of sections){const heading=section.querySelector('h2');if(heading){heading.id ||= 'analytics-'+section.id;observer.observe(heading);}}
  }
  for(const card of cards)card.querySelector('a')?.addEventListener('click',()=>record('interest',slug(card.querySelector('h3').textContent)));
  for(const section of document.querySelectorAll('#assessment,#escrow,#repair-budget')){
    section.querySelector('a[href="#estimate"]')?.addEventListener('click',()=>record('interest',section.id));
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a');
    const to=link?.getAttribute('href')||'';
    if(to.startsWith('tel:'))record('action','call');
    if(to.startsWith('sms:'))record('action','text');
    if(to==='#estimate')record('action','estimate-open');
  });
})();
