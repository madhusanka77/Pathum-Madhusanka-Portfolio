(() => {
  'use strict';
  if (document.getElementById('pm-chat')) return;
  const offline = location.protocol === 'file:' || document.currentScript?.hasAttribute('data-preview');
  const root = document.createElement('div');
  root.id = 'pm-chat';
  const icon = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
  const chat = icon('<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.85L3 21l1.45-4.8A9 9 0 1 1 21 11.5Z"/><path fill="currentColor" stroke="none" d="M12 5.5Q12.5 11 18 11.5 12.5 12 12 17.5 11.5 12 6 11.5 11.5 11 12 5.5Z"/>');
  const next = icon('<path d="M6 18 18 6M7 6h11v11"/>');
  const starters = [
    ['Explore AI projects','Which AI projects has Pathum built?', '<path d="M3 6h7l2 2h9v12H3zM9 12l-2 2 2 2m6-4 2 2-2 2"/>'],
    ['Skills & tools','What skills and tools does Pathum use?', '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>'],
    ['Internship availability','Is Pathum available for an internship?', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12q9 4 18 0M12 12v3"/>']
  ];
  // The template below is static. Visitor and API text are always inserted as text nodes.
  root.innerHTML = `
    <button type="button" id="pm-launch" aria-haspopup="dialog" aria-controls="pm-window" aria-expanded="false" aria-label="Open Pathum’s AI assistant">${chat}</button>
    <aside id="pm-window" hidden role="dialog" aria-labelledby="pm-title">
      <div class="pm-top"><span class="pm-logo">${chat}</span>
        <div><h2 id="pm-title">Pathum’s assistant</h2><span id="pm-mode"></span></div>
        <button type="button" id="pm-reset" aria-label="Clear chat" title="Clear chat">${icon('<path d="M4 4v6h6M4 10a8 8 0 1 1 1.8 7"/>')}</button>
        <button type="button" id="pm-close" aria-label="Close chat">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
      </div>
      <div class="pm-scroll">
        <div id="pm-welcome">
          <h3>Hi, how can I help?</h3>
          <p>Ask me about Pathum’s projects, technical skills or background at SLIIT.</p>
          <div id="pm-options"></div>
        </div>
        <div id="pm-log" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"></div>
      </div>
      <div class="pm-bottom">
        <form id="pm-form"><textarea rows="1" id="pm-input" aria-label="Ask about Pathum" placeholder="Ask about Pathum…" maxlength="500" required></textarea>
          <button type="submit" id="pm-send" aria-label="Send question" disabled>${icon('<path d="M12 20V4m-7 7 7-7 7 7"/>')}</button>
        </form>
        <p id="pm-note"></p>
      </div>
    </aside>`;
  document.body.append(root);
  const $ = s => root.querySelector(s);
  const trigger = $('#pm-launch'), panel = $('#pm-window'), box = $('#pm-input');
  const log = $('#pm-log'), scroll = $('.pm-scroll'), form = $('#pm-form'), send = $('#pm-send');
  const history = [];
  let active;
  const text = el => el?.textContent.trim().replace(/\s+/g, ' ') || '';
  const cards = [...document.querySelectorAll('#projects .project-card')].map(el => ({
    el, title:text(el.querySelector('h3')), summary:text(el.querySelector('.summary')),
    tags:[...el.querySelectorAll('.tags span')].map(text)
  }));
  function setMode(local) {
    $('#pm-mode').textContent = local ? 'Portfolio guide · Local answers' : 'AI portfolio guide';
    $('#pm-note').textContent = offline ? 'Offline preview · Answers from the portfolio' :
      'Messages may go to Gemini. Avoid private details.';
  }
  setMode(offline);
  function fit() {
    const v=window.visualViewport;
    const lift = v ? Math.max(0,innerHeight-v.height-v.offsetTop) : 0;
    root.style.setProperty('--pm-lift',lift+'px');
    root.style.setProperty('--pm-height',(v?.height || innerHeight)+'px');
  }
  // Keep Back to top clickable without resizing the footer or any page section.
  const backToTop = document.querySelector('.footer-base a[href="#home"]');
  let scheduled=false, nearFooter=false;
  function keepClear() {
    if (scheduled || !backToTop) return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      if (!panel.hidden) return;
      const link=backToTop.getBoundingClientRect();
      const clearance=link.right+8>trigger.getBoundingClientRect().left ?
        Math.max(0,innerHeight-link.top+12) : 0;
      root.style.setProperty('--pm-clear', clearance+'px');
    });
  }
  if (backToTop && 'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(([entry])=>{
      nearFooter=entry.isIntersecting;
      keepClear();
    },{rootMargin:'160px'});
    observer.observe(backToTop);
    window.addEventListener('scroll',()=>{if(nearFooter) keepClear();},{passive:true});
  } else window.addEventListener('scroll',keepClear,{passive:true});
  window.addEventListener('resize',keepClear);
  keepClear();
  function toggle(open) {
    fit();
    panel.hidden=!open;
    trigger.hidden=open;
    trigger.setAttribute('aria-expanded',String(open));
    if (open) {
      (matchMedia('(pointer: fine)').matches ? box : $('#pm-close')).focus({preventScroll:true});
      scroll.scrollTop=scroll.scrollHeight;
    } else { keepClear(); trigger.focus({preventScroll:true}); }
  }
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  trigger.onclick=()=>toggle(true);
  $('#pm-close').onclick=()=>toggle(false);
  document.addEventListener('keydown',e=>{
    if (!panel.hidden && e.key==='Escape' && !document.querySelector('dialog[open]')) toggle(false);
  });
  document.addEventListener('pointerdown',e=>{
    if (!panel.hidden && !root.contains(e.target)) toggle(false);
  });
  function resize() {
    box.style.height='auto';
    box.style.height=Math.min(94,box.scrollHeight)+'px';
    send.disabled=!!active || !box.value.trim();
  }
  box.addEventListener('input',resize);
  box.addEventListener('keydown',e=>{
    if (e.key==='Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  });
  $('#pm-reset').onclick=()=>{
    active?.abort();
    active=null;
    history.length=0;
    log.replaceChildren();
    $('#pm-welcome').hidden=false;
    box.value='';
    resize();
    setMode(offline);
    box.focus({preventScroll:true});
  };
  function bubble(kind, message) {
    const el=document.createElement('div');
    el.className='pm-msg pm-'+kind;
    el.textContent=message;
    log.append(el);
    scroll.scrollTop=scroll.scrollHeight;
    return el;
  }
  function action(label, fn, el, path) {
    const button=document.createElement('button');
    button.type='button';
    button.className='pm-link';
    button.innerHTML=(path ? icon(path) : '')+'<span></span>'+next;
    button.querySelector('span').textContent=label;
    button.onclick=fn;
    el.append(button);
  }
  function showLinks(q,reply,el) {
    const matched=cards.filter(c=>reply.toLowerCase().includes(c.title.toLowerCase()))
      .sort((a,b)=>reply.indexOf(a.title)-reply.indexOf(b.title)).slice(0,3);
    for(const c of matched) action(c.title,()=>{
      const dialog=document.querySelector('#project-dialog');
      const button=c.el.querySelector('.details');
      toggle(false);
      if (dialog && button && !button.hidden) {
        dialog.addEventListener('close',()=>toggle(true),{once:true});
        button.click();
      } else location.hash='projects';
    }, el);
    const sections=[
      [/contact|email|intern|available|hire|සම්බන්ධ|පුහුණු/i,'Contact Pathum','contact'],
      [/certif|credential|සහතික/i,'Certifications','credentials'],
      [/skill|tool|stack|languages|හැකියා/i,'Tools & projects','skills'],
      [/educat|sliit|degree|study|අධ්‍යාපන/i,'Education','journey'],
      [/project|work|built|ව්‍යාපෘති/i,'All projects','projects']
    ];
    const target=sections.find(([re])=>re.test(q));
    if (target && !matched.length) action(target[1],()=>{
      toggle(false);
      if (target[2]==='projects') {
        const expand=document.querySelector('#project-collection-toggle');
        if (expand?.getAttribute('aria-expanded')==='false') expand.click();
        document.querySelector('.filter[data-filter="all"]')?.click();
      }
      location.hash=target[2];
      document.getElementById(target[2])?.scrollIntoView();
    },el);
    if (/\bcv\b|résumé|resume|internship/i.test(q)) {
      const cv=document.querySelector('.footer-cv, a[download][href*=".pdf"]');
      if(cv) action('Download CV',()=>cv.click(),el);
    }
  }
  // Document-only answers also work when opening the HTML directly or during an API outage.
  function lookup(q) {
    const lower=q.toLowerCase();
    const project=cards.find(c=>lower.includes(c.title.toLowerCase().replace(/ ai$/,'')));
    if (project) return project.title+' — '+project.summary.replace(/^I /,'Pathum ')+'\n\n'+project.tags.join(' · ');
    if (/intern|hire|opportunit|available|contact|mail|reach|සම්බන්ධ/i.test(q))
      return 'Pathum is open to internships in software engineering, AI and data science, full-stack development, QA and cloud computing. You can contact him at madhusanka.path@gmail.com.';
    if (/certif|credential|සහතික/i.test(q))
      return 'Pathum has '+document.querySelectorAll('#credentials .credential').length+' credentials listed, including Python Essentials 2, MongoDB Data Modeling Path and Intermediate Machine Learning.';
    if (/\bcv\b|résumé|resume/i.test(q)) return 'You can download Pathum’s CV below or use the Contact section to get in touch.';
    if (/educat|sliit|degree|study|about pathum|who is|අධ්‍යාපන/i.test(q))
      return 'Pathum Madhusanka is a third-year BSc (Hons) Information Technology undergraduate at SLIIT. He completed a Diploma in Business IT at SIBT in 2024.';
    if (/skills?|tools?|tech stack|languages?|හැකියා/i.test(q)) return 'Pathum uses Python, R, TensorFlow and Keras for data and ML projects. His web stack includes React, Spring Boot and Node.js. He also works with Docker, GitHub Actions and AWS.';
    if (/\b(ai|ml)\b|machine learning|deep learning/i.test(q))
      return 'AgroVision AI identifies plant diseases from leaf images. IPO Lens explores IPO data with explainable machine learning. EnergyWise AI predicts heating and cooling demand for buildings.';
    const term=['Python','JavaScript','Java','Kotlin','Docker','React','TensorFlow','Spring Boot','Node.js','PostgreSQL','MongoDB'].find(t=>lower.includes(t.toLowerCase()));
    const hits=term && cards.filter(c=>c.tags.includes(term));
    if(hits?.length) return 'Projects using '+term+' include '+hits.slice(0,3).map(c=>c.title).join(', ')+'.';
    if (/project|built|work|ව්‍යාපෘති/i.test(q))
      return 'The portfolio includes '+cards.length+' projects. OceanLens explores marine activity around Sri Lanka, DeployX handles cloud deployment, and LifeDrop supports blood inventory management.';
    return 'I can show you Pathum’s projects, education, certificates, skills or contact details. Try “Tell me about OceanLens” or “Is Pathum available for an internship?”';
  }
  async function ask(q) {
    if (!q || active) return;
    const controller=new AbortController();
    active=controller;
    $('#pm-welcome').hidden=true;
    box.value='';
    resize();
    bubble('user',q);
    const waiting=bubble('wait','Looking that up…');
    let local=offline, reply, notice='';
    const timer=setTimeout(()=>controller.abort(),20000);
    try {
      if (!offline) {
        const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({message:q,history:history.slice(-2)}), signal:controller.signal});
        if (res.status===429) notice='Chat limit reached. Try again in a minute.';
        if (!res.ok) throw new Error();
        const data=await res.json();
        if (typeof data.reply!=='string' || !data.reply.trim()) throw new Error();
        reply=data.reply;
      } else reply=lookup(q);
    } catch {
      local=true;
      reply=lookup(q);
      notice ||= 'AI unavailable. Showing portfolio information.';
    } finally {clearTimeout(timer);}
    if (active!==controller) return;
    active=null;
    waiting.remove();
    setMode(local);
    if (notice) bubble('notice',notice);
    if (!local) {
      history.push({q,a:reply.slice(0,1000)});
      if (history.length>2) history.shift();
    }
    const response=bubble('answer',reply);
    showLinks(q,reply,response);
    while(log.children.length>60) log.firstElementChild.remove();
    scroll.scrollTop=Math.min(scroll.scrollHeight,response.offsetTop);
    resize();
  }
  for (const [label,question,path] of starters) action(label,()=>ask(question),$('#pm-options'),path);
  form.addEventListener('submit',e=>{e.preventDefault();ask(box.value.trim());});
})();
