(() => {
  'use strict';
  if (document.getElementById('pm-chat')) return;
  const offline = location.protocol === 'file:' || document.currentScript?.hasAttribute('data-preview');
  const root = document.createElement('div');
  root.id = 'pm-chat';
  const icon = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
  const chat = icon('<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.85L3 21l1.45-4.8A9 9 0 1 1 21 11.5Z"/><path fill="currentColor" stroke="none" d="M12 5.5Q12.5 11 18 11.5 12.5 12 12 17.5 11.5 12 6 11.5 11.5 11 12 5.5Z"/>');
  const arrow = icon('<path d="m9 6 6 6-6 6"/>');
  const starters = [
    ['Show me AI projects','Which AI projects has Pathum built?', '<path d="M12 4c.8 6 2 7.2 8 8-6 .8-7.2 2-8 8-.8-6-2-7.2-8-8 6-.8 7.2-2 8-8ZM20 2v5m-2.5-2.5h5M3 17v4m-2-2h4"/>'],
    ['Skills & tools','What skills and tools does Pathum use?', '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>'],
    ['Internship availability','Is Pathum available for an internship?', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12q9 4 18 0M12 12v3"/>'],
    ['Get in touch','How can I contact Pathum?', '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>']
  ];
  // Only static icons and UI strings use HTML. Messages are always plain text.
  root.innerHTML = `
    <button type="button" id="pm-launch" aria-haspopup="dialog" aria-controls="pm-window" aria-expanded="false" aria-label="Open Pathum’s AI assistant">${chat}</button>
    <aside id="pm-window" hidden role="dialog" aria-labelledby="pm-title">
      <div class="pm-top">
        <div class="pm-avatar" aria-hidden="true">P<span>.</span>M</div>
        <div class="pm-identity"><h2 id="pm-title">Pathum’s assistant</h2><div id="pm-mode"></div></div>
        <button type="button" id="pm-voice-settings" aria-label="Voice settings" title="Voice settings" aria-controls="pm-voice-panel" aria-expanded="false">${icon('<path d="M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 9v6"/>')}</button>
        <button type="button" id="pm-reset" aria-label="New chat" title="New chat">${icon('<path d="M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M9 15l.7-3.5 9-9a1.9 1.9 0 0 1 2.8 2.8l-9 9Z"/>')}</button>
        <button type="button" id="pm-close" aria-label="Close chat" title="Close">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
      </div>
      <div id="pm-voice-panel" hidden role="group" aria-label="Voice settings">
        <div class="pm-voice-title"><strong>Voice settings</strong>
          <button type="button" id="pm-prefs-close" aria-label="Close voice settings">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
        </div>
        <label class="pm-voice-row">Mic language
          <select id="pm-lang"><option value="en-US">English</option><option value="si-LK" lang="si">සිංහල</option></select>
        </label>
        <label class="pm-voice-row">Read replies aloud<input type="checkbox" role="switch" id="pm-auto"/></label>
        <p id="pm-voice-info">Tap the mic to dictate. Review the text before sending. Your browser may process speech online. Voices depend on your device.</p>
      </div>
      <div class="pm-thread">
        <div class="pm-scroll" tabindex="0" aria-label="Chat history">
          <div id="pm-date">Today</div>
          <div id="pm-welcome" class="pm-answer">
            <p><strong>Hi there!</strong> 👋 I’m Pathum’s AI assistant.</p>
            <p>Ask me about his projects, skills or studies at SLIIT.</p>
          </div>
          <div id="pm-options"></div>
          <div id="pm-log" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"></div>
        </div>
        <button type="button" id="pm-jump" hidden aria-label="Jump to latest message">${icon('<path d="m5 9 7 7 7-7"/>')}</button>
      </div>
      <div class="pm-bottom">
        <div id="pm-emoji-list" role="group" aria-label="Choose emoji" hidden></div>
        <p id="pm-voice-status" role="status" hidden></p>
        <div id="pm-listen" hidden><span class="pm-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <span id="pm-phase" role="status"></span>
          <button type="button" id="pm-cancel-voice">Cancel</button>
        </div>
        <form id="pm-form">
          <div class="pm-compose">
            <button type="button" id="pm-emoji" aria-label="Emoji" aria-controls="pm-emoji-list" aria-expanded="false">${icon('<circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M9 9v.5m6-.5v.5"/>')}</button>
            <textarea rows="1" id="pm-input" aria-label="Ask about Pathum" placeholder="Type a message" maxlength="500" required></textarea>
            <button type="button" id="pm-mic" aria-label="Voice input" aria-describedby="pm-voice-info" title="Voice input" aria-pressed="false"></button>
          </div>
          <button type="submit" id="pm-send" aria-label="Send message" disabled>${icon('<path fill="currentColor" stroke="none" d="M3 2.8a.65.65 0 0 0-.92.74l2.33 7.02 10.45 1.42-10.45 1.45-2.33 7.03a.65.65 0 0 0 .92.75l19-8.58a.7.7 0 0 0 0-1.26Z"/>')}</button>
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
  const jump=$('#pm-jump'), options=$('#pm-options'), emojiList=$('#pm-emoji-list');
  const stampFormat=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'});
  // The server receives only a reviewed text message, never the microphone stream.
  const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth=window.speechSynthesis;
  const canRead=!!(synth && window.SpeechSynthesisUtterance);
  const mic=$('#pm-mic'), prefs=$('#pm-voice-panel'), prefButton=$('#pm-voice-settings');
  const language=$('#pm-lang'), autoRead=$('#pm-auto'), status=$('#pm-voice-status');
  const level=$('#pm-listen'), phase=$('#pm-phase');
  const clipIcon=icon('<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>');
  const stopIcon=icon('<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/>');
  const micIcon=icon('<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8"/>');
  mic.innerHTML=micIcon;
  let listening=null, reading=null, feedbackTimer;
  function feedback(msg='') {
    clearTimeout(feedbackTimer);
    status.textContent=msg;
    status.hidden=!msg;
    if(msg) feedbackTimer=setTimeout(()=>feedback(),6500);
  }
  function showPrefs(open) {
    prefs.hidden=!open;
    prefButton.setAttribute('aria-expanded',String(open));
    if(open) { emojis(false); feedback(); }
  }
  prefButton.onclick=()=>showPrefs(prefs.hidden);
  $('#pm-prefs-close').onclick=()=>{showPrefs(false);prefButton.focus({preventScroll:true});};
  document.addEventListener('pointerdown',e=>{
    if(!prefs.hidden && !prefs.contains(e.target) && !prefButton.contains(e.target)) showPrefs(false);
  });
  if(!Recognition) $('#pm-voice-info').textContent='This browser does not support dictation. Try the microphone on your keyboard.';
  if(!canRead) {autoRead.disabled=true; $('#pm-voice-info').textContent+=' Read aloud is not supported here.';}
  language.onchange=()=>{feedback();};
  autoRead.onchange=()=>{if(!autoRead.checked) stopReading();};
  function readerState(button,on) {
    button.innerHTML=on ? stopIcon : clipIcon;
    button.title=on ? 'Stop reading' : 'Read aloud';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(on));
  }
  function stopReading() {
    if(!reading) return;
    const old=reading;
    reading=null;
    readerState(old.button,false);
    clearTimeout(old.timer);
    synth.cancel();
  }
  function read(button,content) {
    const same=reading?.button===button;
    stopReading();
    if(same || listening || panel.hidden || document.hidden) return;
    if(!canRead) return feedback('Read aloud is unavailable in this browser.');
    feedback();
    const clean=content.replace(/https?:\/\/\S+/gi,'').replace(/[*_`#👋]/gu,'').trim();
    if(!clean) return;
    const lang=/[\u0d80-\u0dff]/.test(clean) ? 'si-LK' : 'en-US';
    const voices=synth.getVoices();
    const voice=voices.find(v=>v.lang.toLowerCase().replace('_','-')===lang.toLowerCase()) ||
      voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang.slice(0,2));
    const unavailable=lang==='si-LK' ? 'No Sinhala voice available. Check your device’s speech settings.' : 'No English voice available. Check your device’s speech settings.';
    if(!voice && voices.length) return feedback(unavailable);
    // Short utterances also work with engines that truncate long replies.
    const parts=[];
    let rest=clean;
    while(rest.length>155) {
      let end=rest.lastIndexOf(' ',155);
      if(end<55) end=150;
      parts.push(rest.slice(0,end));
      rest=rest.slice(end).trimStart();
    }
    parts.push(rest);
    const state={button};
    reading=state;
    readerState(button,true);
    function finish(reason) {
      if(reading!==state) return;
      clearTimeout(state.timer);
      reading=null;
      readerState(button,false);
      if(reason) feedback(reason);
    }
    function next() {
      if(reading!==state) return;
      clearTimeout(state.timer);
      if(!parts.length) return finish();
      const utterance=new SpeechSynthesisUtterance(parts.shift());
      utterance.lang=lang;
      if(voice) utterance.voice=voice;
      state.utterance=utterance;
      utterance.onend=next;
      utterance.onerror=e=>finish(e.error==='language-unavailable' || e.error==='voice-unavailable' ? unavailable :
        'Could not play this reply. Tap the speaker to retry.');
      state.timer=setTimeout(()=>{
        if(reading===state) {stopReading();feedback('Playback stopped. Tap the speaker to try again.');}
      },35000);
      try { synth.speak(utterance); } catch { finish(unavailable); }
    }
    next();
  }
  function attachPlayer(meta,message) {
    const player=document.createElement('button');
    player.type='button';
    player.className='pm-play';
    readerState(player,false);
    player.onclick=()=>read(player,message);
    meta.prepend(player);
  }
  function voiceUI(on) {
    level.hidden=!on;
    mic.innerHTML=on?stopIcon:micIcon;
    mic.title=on?'Finish dictation':'Voice input';
    mic.setAttribute('aria-label',mic.title);
    mic.setAttribute('aria-pressed',String(on));
    box.readOnly=on;
    $('#pm-emoji').disabled=on;
    prefButton.disabled=on;
    options.inert=on;
    root.classList.toggle('pm-recording',on);
    resize();
  }
  function finishVoice(session,cancel=false,msg='') {
    if(session!==listening || !session) return;
    clearTimeout(session.limit);
    clearTimeout(session.stopTimer);
    listening=null;
    if(cancel) box.value=session.draft;
    voiceUI(false);
    try { session.rec.abort(); } catch {}
    if(!cancel) {
      box.setSelectionRange(box.value.length,box.value.length);
      box.scrollTop=box.scrollHeight;
    }
    feedback(msg);
  }
  function cancelVoice() {
    if(listening) finishVoice(listening,true);
  }
  function stopVoice() {
    const s=listening;
    if(!s || s.stopping) return;
    s.stopping=true;
    phase.textContent='Finishing…';
    s.stopTimer=setTimeout(()=>finishVoice(s,false,s.heard?'':'No speech detected. Try again.'),2200);
    try { s.rec.stop(); } catch { finishVoice(s); }
  }
  function startVoice() {
    if(listening) return stopVoice();
    if(active) return;
    emojis(false);
    showPrefs(false);
    stopReading();
    feedback();
    if(!Recognition) return feedback('Voice input is unavailable here. Try your keyboard’s mic or type a message.');
    if(box.value.length>=box.maxLength-1) return feedback('The message is full. Shorten it before speaking.');
    let rec;
    try {rec=new Recognition();} catch {return feedback('Voice input is unavailable here. You can still type.');}
    const s={rec,draft:box.value,heard:false};
    listening=s;
    rec.lang=language.value;
    rec.continuous=false;
    rec.interimResults=true;
    rec.maxAlternatives=1;
    box.blur();
    phase.textContent='Starting mic…';
    voiceUI(true);
    rec.onstart=()=>{
      if(listening!==s || s.stopping) return;
      phase.textContent=rec.lang==='si-LK'?'Listening · සිංහල':'Listening · English';
    };
    rec.onresult=event=>{
      if(listening!==s) return;
      const transcript=Array.from(event.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ').trim();
      if(!transcript) return;
      s.heard=true;
      const combined=s.draft + (s.draft && !/\s$/.test(s.draft)?' ':'') + transcript;
      box.value=combined.slice(0,box.maxLength).replace(/[\ud800-\udbff]$/,'');
      resize();
      box.scrollTop=box.scrollHeight;
      if(combined.length>box.maxLength) finishVoice(s,false,'Message clipped to 500 characters. Check it before sending.');
    };
    rec.onend=()=>finishVoice(s,false,s.heard?'':'No speech detected. Tap the mic to try again.');
    rec.onerror=e=>{
      const issues={
        'not-allowed':'Mic access blocked. Allow microphone access for this site or type instead.',
        'service-not-allowed':'Speech access is blocked here. Try the live site or your keyboard mic.',
        'network':'Speech service unavailable. Check your connection or type instead.',
        'audio-capture':'No microphone detected. Check your audio input.',
        'no-speech':'No speech detected. Tap the mic to try again.',
        'language-not-supported':'Language unavailable. Change the language in Voice settings.'
      };
      finishVoice(s,false,issues[e.error] || 'Dictation stopped. Try again or type your message.');
    };
    s.limit=setTimeout(stopVoice,30000);
    try {rec.start();} catch {finishVoice(s,true,'Could not start the mic. Try the live site or type your question.');}
  }
  function quiet() {
    cancelVoice();
    stopReading();
    showPrefs(false);
    feedback();
  }
  mic.onclick=startVoice;
  $('#pm-cancel-voice').onclick=cancelVoice;
  window.addEventListener('pagehide',quiet);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) quiet();});
  if(canRead) synth.getVoices();
  function stamp(parent, sent=false) {
    const now=new Date(), meta=document.createElement('div'), time=document.createElement('time');
    meta.className='pm-meta';
    time.dateTime=now.toISOString();
    time.textContent=stampFormat.format(now);
    meta.append(time);
    if (sent) {
      const check=document.createElement('span');
      check.className='pm-check';
      check.setAttribute('role','img');
      check.setAttribute('aria-label','Sending');
      check.innerHTML=icon('<path d="m2 12 5 5L18 6"/><path d="m10 15 2 2L23 6"/>');
      meta.append(check);
    }
    parent.append(meta);
    return meta;
  }
  function welcome() {
    const card=$('#pm-welcome');
    card.querySelector('.pm-meta')?.remove();
    attachPlayer(stamp(card),Array.from(card.querySelectorAll('p'),text).join(' '));
    options.hidden=false;
    $('#pm-date').textContent='Today';
  }
  function setMode(local) {
    $('#pm-mode').textContent=active ? 'Typing…' : local ? 'Portfolio guide' : 'AI portfolio guide';
    $('#pm-note').textContent=offline ? 'Offline preview · Answers from the portfolio' :
      'Messages may go to Gemini. Avoid private details.';
  }
  function emojis(open) {
    emojiList.hidden=!open;
    $('#pm-emoji').setAttribute('aria-expanded',String(open));
  }
  $('#pm-emoji').onclick=()=>emojis(emojiList.hidden);
  for (const symbol of ['👋','😊','👍','🙌','👏','💡','🚀','💻','🤔','❤️','🎉','🙏']) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=symbol;
    button.onclick=()=>{
      const {selectionStart:start,selectionEnd:end}=box;
      if (box.value.length-(end-start)+symbol.length<=box.maxLength) {
        box.setRangeText(symbol,start,end,'end');
        resize();
      }
      emojis(false);
      box.focus({preventScroll:true});
    };
    emojiList.append(button);
  }
  function trackScroll() {
    jump.hidden=!options.hidden || scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<48;
  }
  function latest() {
    scroll.scrollTop=scroll.scrollHeight;
    trackScroll();
  }
  jump.onclick=latest;
  scroll.addEventListener('scroll',trackScroll,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(trackScroll).observe(scroll);
  setMode(offline);
  let introduced=false;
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
    if(!open) quiet();
    fit();
    emojis(false);
    if (open && !introduced) { welcome(); introduced=true; }
    panel.hidden=!open;
    trigger.hidden=open;
    trigger.setAttribute('aria-expanded',String(open));
    if (open) {
      (matchMedia('(pointer: fine)').matches ? box : $('#pm-close')).focus({preventScroll:true});
      if (options.hidden) latest(); else scroll.scrollTop=0;
    } else { keepClear(); trigger.focus({preventScroll:true}); }
  }
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  trigger.onclick=()=>toggle(true);
  $('#pm-close').onclick=()=>toggle(false);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !panel.hidden) {
      if(!prefs.hidden) {showPrefs(false);prefButton.focus();return;}
      if(listening) {cancelVoice();return;}
      if(reading) {stopReading();return;}
    }
    if (e.key==='Escape' && !emojiList.hidden) { emojis(false); $('#pm-emoji').focus(); return; }
    if (!panel.hidden && e.key==='Escape' && !document.querySelector('dialog[open]')) toggle(false);
  });
  document.addEventListener('pointerdown',e=>{
    if (!emojiList.hidden && !e.target.closest('#pm-emoji,#pm-emoji-list')) emojis(false);
    if (!panel.hidden && !root.contains(e.target)) toggle(false);
  });
  function resize() {
    box.style.height='auto';
    box.style.height=Math.min(94,box.scrollHeight)+'px';
    send.disabled=!!active || !!listening || !box.value.trim();
    mic.disabled=!!active;
    if (!listening) mic.title=language.value==='si-LK' ? 'Voice input (සිංහල)' : 'Voice input (English)';
  }
  box.addEventListener('input',resize);
  box.addEventListener('keydown',e=>{
    if (e.key==='Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  });
  $('#pm-reset').onclick=()=>{
    quiet();
    active?.abort();
    active=null;
    history.length=0;
    log.replaceChildren();
    welcome();
    emojis(false);
    scroll.scrollTop=0;
    box.value='';
    resize();
    setMode(offline);
    box.focus({preventScroll:true});
  };
  function bubble(kind, message) {
    const el=document.createElement('div');
    el.className='pm-msg pm-'+kind;
    if (kind==='wait') {
      el.setAttribute('aria-label','Assistant is typing');
      el.innerHTML='<i></i><i></i><i></i>';
    } else {
      const content=document.createElement('span');
      content.textContent=message;
      content.dir='auto';
      el.append(content);
      if(kind==='answer') attachPlayer(stamp(el),message);
      if(kind==='user') stamp(el,true);
    }
    log.append(el);
    return el;
  }
  function action(label, fn, el, path, card) {
    const button=document.createElement('button');
    button.type='button';
    button.className='pm-link';
    if (card) {
      const source=card.el.querySelector('.cover img');
      if (source) {
        const img=document.createElement('img');
        img.alt='';
        img.src=source.getAttribute('src');
        button.append(img);
      }
    }
    if(path) button.insertAdjacentHTML('beforeend',icon(path));
    const name=document.createElement('span');
    name.textContent=label;
    button.append(name);
    if(!path) button.insertAdjacentHTML('beforeend',arrow);
    button.onclick=fn;
    el.insertBefore(button,el.querySelector('.pm-meta'));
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
    }, el, null, c);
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
    if (/^(hi|hello|hey|👋|හායි)[!. 👋]*$/iu.test(q)) return 'Hello! What would you like to know about Pathum? I can show you projects, skills or contact details.';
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
    if (!q || active || listening) return;
    quiet();
    const controller=new AbortController();
    active=controller;
    options.hidden=true;
    emojis(false);
    setMode(offline);
    box.value='';
    resize();
    const sent=bubble('user',q);
    const waiting=bubble('wait');
    latest();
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
       } else {
        await new Promise(done=>setTimeout(done,520));
        reply=lookup(q);
      }
    } catch {
      local=true;
      reply=lookup(q);
      notice ||= 'AI unavailable. Showing portfolio information.';
    } finally {clearTimeout(timer);}
    if (active!==controller) return;
    active=null;
    const following=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<60;
    waiting.remove();
    const check=sent.querySelector('.pm-check');
    check.setAttribute('aria-label','Answered');
    check.classList.add('pm-answered');
    setMode(local);
    if (notice) bubble('notice',notice);
    if (!local) {
      history.push({q,a:reply.slice(0,1000)});
      if (history.length>2) history.shift();
    }
    const response=bubble('answer',reply);
    showLinks(q,reply,response);
    if(autoRead.checked && !panel.hidden && !document.hidden && !reading) read(response.querySelector('.pm-play'),reply);
    while(log.children.length>60) log.firstElementChild.remove();
    if (following) scroll.scrollTop=Math.min(scroll.scrollHeight, response.offsetTop-12);
    trackScroll();
    resize();
  }
  for (const [label,question,path] of starters) action(label,()=>ask(question),$('#pm-options'),path);
  form.addEventListener('submit',e=>{e.preventDefault();ask(box.value.trim());});
})();
