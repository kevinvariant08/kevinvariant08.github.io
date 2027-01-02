/* Shared site chrome: navigation and logo. Every page includes this file,
   so a change here updates the whole site. */
(function(){
  var LOGO='<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M32.00 35.67 34.16 35.57 36.30 35.29 38.37 34.82 40.36 34.18 42.24 33.37 43.99 32.41 45.57 31.32 46.98 30.11 48.18 28.82 49.18 27.45 49.95 26.03 50.50 24.60 50.80 23.18 50.87 21.78 50.71 20.45 50.31 19.19 49.70 18.05 48.88 17.03 47.86 16.17 46.67 15.47 45.33 14.96 43.86 14.64 42.28 14.53 40.62 14.64 38.90 14.97 37.16 15.51 35.41 16.26 33.70 17.23 32.04 18.39 30.45 19.73 28.97 21.25 27.61 22.91 26.39 24.70 25.34 26.59 24.46 28.56 23.76 30.58 23.26 32.62 22.95 34.66 22.84 36.67 22.93 38.61 23.21 40.47 23.67 42.21 24.30 43.81 25.09 45.24 26.02 46.49 27.07 47.54 28.21 48.37 29.43 48.98 30.70 49.34 32.00 49.47 33.30 49.34 34.57 48.98 35.79 48.37 36.93 47.54 37.98 46.49 38.91 45.24 39.70 43.81 40.33 42.21 40.79 40.47 41.07 38.61 41.16 36.67 41.05 34.66 40.74 32.62 40.24 30.58 39.54 28.56 38.66 26.59 37.61 24.70 36.39 22.91 35.03 21.25 33.55 19.73 31.96 18.39 30.30 17.23 28.59 16.26 26.84 15.51 25.10 14.97 23.38 14.64 21.72 14.53 20.14 14.64 18.67 14.96 17.33 15.47 16.14 16.17 15.12 17.03 14.30 18.05 13.69 19.19 13.29 20.45 13.13 21.78 13.20 23.18 13.50 24.60 14.05 26.03 14.82 27.45 15.82 28.82 17.02 30.11 18.43 31.32 20.01 32.41 21.76 33.37 23.64 34.18 25.63 34.82 27.70 35.29 29.84 35.57Z" stroke="var(--logo-ink,var(--ink-red,#9B1C2E))" stroke-width="5.6"/><path d="M37.07 35.14 37.83 34.96 38.58 34.76 39.31 34.54 40.04 34.29 40.75 34.03 41.44 33.74 42.12 33.43 42.78 33.10 43.42 32.74 44.04 32.38" stroke="var(--nav-bg,var(--bg,#fff))" stroke-width="10.5" stroke-linecap="butt"/><path d="M30.99 35.64 32.00 35.67 33.01 35.64 34.02 35.58 35.02 35.48 36.01 35.34 37.00 35.15 37.96 34.93 38.91 34.66 39.84 34.36 40.75 34.03 41.63 33.65 42.48 33.25 43.31 32.81 44.10 32.34 44.85 31.84 45.57 31.32 46.25 30.77 46.89 30.20 47.48 29.60 48.03 28.99" stroke="var(--logo-ink,var(--ink-red,#9B1C2E))" stroke-width="5.6"/><path d="M23.91 30.10 23.68 30.85 23.48 31.60 23.31 32.35 23.17 33.10 23.05 33.85 22.96 34.59 22.89 35.34 22.85 36.07 22.84 36.80 22.86 37.52" stroke="var(--nav-bg,var(--bg,#fff))" stroke-width="10.5" stroke-linecap="butt"/><path d="M26.47 24.57 25.95 25.44 25.47 26.33 25.03 27.24 24.62 28.16 24.25 29.09 23.93 30.04 23.64 30.99 23.40 31.94 23.20 32.90 23.05 33.85 22.94 34.80 22.87 35.74 22.84 36.67 22.86 37.58 22.92 38.49 23.02 39.37 23.16 40.23 23.34 41.06 23.57 41.87 23.82 42.65" stroke="var(--logo-ink,var(--ink-red,#9B1C2E))" stroke-width="5.6"/><path d="M34.94 21.14 34.40 20.57 33.85 20.02 33.29 19.50 32.72 18.99 32.13 18.52 31.53 18.06 30.92 17.63 30.30 17.23 29.68 16.85 29.05 16.50" stroke="var(--nav-bg,var(--bg,#fff))" stroke-width="10.5" stroke-linecap="butt"/><path d="M38.43 26.14 37.94 25.25 37.41 24.39 36.85 23.55 36.26 22.73 35.64 21.95 34.98 21.19 34.30 20.47 33.60 19.78 32.87 19.13 32.13 18.52 31.36 17.94 30.58 17.41 29.79 16.92 28.99 16.47 28.18 16.07 27.37 15.71 26.55 15.40 25.74 15.14 24.93 14.92 24.12 14.75" stroke="var(--logo-ink,var(--ink-red,#9B1C2E))" stroke-width="5.6"/></g></svg>';
  /* Organised by what a student is trying to do: learn competition maths (Pathways), know the dates (Calendar),
     prepare for admissions, and the optional extras. Each tool appears once. */
  var GROUPS=[
    {label:'Pathways', sec:'path', items:[
      {href:'pathways.html', name:'Pathways course', note:'Five levels, from JMC to IMO selection'},
      {href:'olympiad.html', name:'Olympiad library', note:'Mock papers, original problems, the HU Collection'},
      {href:'sandbox.html', name:'Phantom Point', note:'Find the construction, then the proof'},
      {href:'book.html', name:'Beyond the Incenter', note:'Kevin\u2019s olympiad geometry book'}]},
    {label:'Calendar', sec:'cal', href:'calendar.html'},
    {label:'Admissions', sec:'tmua', items:[
      {href:'admissions.html', name:'Admissions plan', note:'What to do, and when'},
      {href:'tmua.html', name:'TMUA', note:'Mock papers, drills and the question bank'},
      {href:'esat.html', name:'ESAT', note:'Mock papers and drills'},
      {href:'interviews.html', name:'Mock interviews', note:'With an AI interviewer or a partner'}]},
    {label:'Library', sec:'book', href:'library.html'},
    {label:'Extras', sec:'play', items:[
      {href:'qotw.html', name:'Problem of the week', note:'One hard problem for everyone'},
      {href:'/cevian/', name:'Cevian', note:'Ranked contest problems'},
      {href:'progress.html', name:'My progress', note:'Scores, mistakes to review, rewards'},
      {href:'classes.html', name:'Classes', note:'Join a class, or set work for one'}]}
  ];
  var FOOT='<div class="foot-grid">'
    +'<div><b>Pathways</b><a href="pathways.html">All levels</a><a href="pathways.html#start">Find your level</a><a href="olympiad.html">Olympiad library</a><a href="sandbox.html">Phantom Point</a><a href="geometry.html">Geometry Lab</a></div>'
    +'<div><b>Calendar</b><a href="calendar.html">Competition dates</a><a href="calendar.html#all-h">Entry deadlines</a></div>'
    +'<div><b>Admissions</b><a href="admissions.html">Admissions plan</a><a href="tmua.html">TMUA</a><a href="esat.html">ESAT</a><a href="interviews.html">Mock interviews</a></div>'
    +'<div><b>Extras</b><a href="qotw.html">Problem of the week</a><a href="/cevian/">Cevian</a><a href="progress.html">My progress</a><a href="classes.html">Classes</a><a href="compete.html">Everything else</a></div>'
    +'<div><b>About</b><a href="library.html">Library</a><a href="how-it-works.html">How it works</a><a href="how-it-works.html#difficulty">Difficulty scale</a><a href="how-it-works.html#access">Free and locked papers</a><a href="book.html">Beyond the Incenter</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms of use</a></div>'
    +'</div><p>&copy; 2026 Kevin Hu. All rights reserved, except that the HU Collection handout PDFs may be shared unchanged under <a href="terms.html#licence">CC BY-NC-ND 4.0</a>.</p><p>Kevinvariant is written and run by Kevin Hu. Contact: <a href="https://www.instagram.com/kevinvariant/" target="_blank" rel="noopener">@kevinvariant on Instagram</a>. Scores and progress stay in your browser unless you sign in to sync them, or choose to share answers anonymously. <a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms of use</a></p>';
  var here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  var MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
      SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  /* Light is the default on every page. Dark is remembered per browser. */
  function isDark(){ return document.documentElement.getAttribute('data-mode')==='dark'; }
  function paintMode(b){ var d=isDark(); b.innerHTML=d?SUN:MOON; b.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode'); b.title=b.getAttribute('aria-label'); }
  function caret(){return '<svg class="caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';}
  /* Chinese edition: the closest Chinese page for each English one; everything else goes to the Chinese home page. */
  var ZH={'tmua.html':'/zh/practice.html','drill.html':'/zh/practice.html','bank.html':'/zh/practice.html','admissions.html':'/zh/guide.html'};
  function build(nav){
    var h='<div class="nav-bar"><a class="brand" href="index.html">'+LOGO+'<span>Kevinvariant</span></a>'
      +'<a class="lang" lang="zh-CN" hreflang="zh-CN" href="'+(ZH[here]||'/zh/index.html')+'">\u4e2d\u6587</a><button class="mode" type="button"></button><button class="toggle" type="button" aria-expanded="false" aria-controls="navlinks">Menu</button><ul class="links" id="navlinks">';
    GROUPS.forEach(function(g,i){
      if(g.href){ h+='<li class="sec-'+g.sec+'"><a href="'+g.href+'"'+(g.href===here?' aria-current="page"':'')+'>'+g.label+'</a></li>'; return; }
      var cur=g.items.some(function(it){return it.href===here;})||(g.sec==='path'&&here==='unit.html');
      h+='<li class="sec-'+g.sec+'"><button type="button" class="'+(cur?'current':'')+'" aria-expanded="false" aria-controls="m'+i+'">'+g.label+caret()+'</button><ul class="menu" id="m'+i+'">'
        +g.items.map(function(it){return '<li'+(it.lv?' data-lv="'+it.lv+'" class="lv-item"':'')+'><a href="'+it.href+'"'+(it.href===here?' aria-current="page"':'')+'>'+(it.lv?'<span class="lv-num sm" aria-hidden="true">'+it.lv+'</span>':'')+'<span>'+it.name+'<small>'+it.note+'</small></span></a></li>';}).join('')+'</ul></li>';
    });
    nav.innerHTML=h+'</ul></div>';
    nav.classList.add('site-nav'); nav.setAttribute('aria-label','Site');
    var menus=nav.querySelectorAll('.links>li>button');
    function closeAll(except){ menus.forEach(function(b){ if(b!==except){ b.setAttribute('aria-expanded','false'); document.getElementById(b.getAttribute('aria-controls')).classList.remove('open'); } }); }
    menus.forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); var open=b.getAttribute('aria-expanded')!=='true'; closeAll(b); b.setAttribute('aria-expanded',String(open)); document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open',open); }); });
    document.addEventListener('click',function(){ closeAll(null); nav.querySelectorAll('.acct .menu.open').forEach(function(m){ m.classList.remove('open'); var b=m.previousElementSibling; if(b) b.setAttribute('aria-expanded','false'); }); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeAll(null); });
    var mb=nav.querySelector('.mode'); paintMode(mb);
    mb.addEventListener('click',function(e){ e.stopPropagation(); var root=document.documentElement, d=!isDark();
      if(d) root.setAttribute('data-mode','dark'); else root.removeAttribute('data-mode');
      try{ localStorage.setItem('kv_mode',d?'dark':'light'); }catch(err){}
      paintMode(mb); window.dispatchEvent(new Event('hu-mode')); });
    var t=nav.querySelector('.toggle'); t.addEventListener('click',function(e){ e.stopPropagation(); var o=!nav.classList.contains('open'); nav.classList.toggle('open',o); t.setAttribute('aria-expanded',String(o)); });
  }
  /* ---------------------------------------------------------- accounts */
  function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function accountSlot(nav){
    var ul=nav.querySelector('.links'); if(!ul) return;
    var li=document.createElement('li'); li.className='acct'; ul.appendChild(li);
    function paint(u){
      if(!window.HU_AUTH||!window.HU_AUTH.configured){ li.innerHTML=''; return; }
      if(!u){
        li.innerHTML='<button type="button" class="signin" aria-expanded="false" aria-controls="mguest">Sign in'+caret()+'</button>'
          +'<ul class="menu right" id="mguest">'
          +'<li><a href="auth.html#signin">Sign in<small>Pick up where you left off</small></a></li>'
          +'<li><a href="auth.html#signup">Create an account<small>Free; syncs your progress across devices</small></a></li>'
          +'<li><a href="auth.html#forgot">Forgot your password?<small>We\'ll email you a reset link</small></a></li></ul>';
        var gb=li.querySelector('.signin'), gm=li.querySelector('.menu');
        gb.addEventListener('click',function(e){ e.stopPropagation(); var o=gb.getAttribute('aria-expanded')!=='true'; nav.querySelectorAll('.menu.open').forEach(function(x){ if(x!==gm) x.classList.remove('open'); }); gb.setAttribute('aria-expanded',String(o)); gm.classList.toggle('open',o); });
        /* on auth.html itself, switch views in place rather than reloading */
        if(here==='auth.html') gm.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ gm.classList.remove('open'); gb.setAttribute('aria-expanded','false'); setTimeout(function(){ window.dispatchEvent(new HashChangeEvent('hashchange')); },0); }); });
        return;
      }
      var name=(u.user_metadata&&u.user_metadata.display_name)||u.email||'Account', init=name.trim().charAt(0).toUpperCase();
      li.innerHTML='<button type="button" class="acct-btn" aria-expanded="false" aria-controls="macct"><span class="acct-av">'+esc(init)+'</span><span class="acct-nm">'+esc(name.split('@')[0])+'</span>'+caret()+'</button>'
        +'<ul class="menu right" id="macct"><li class="me">'+esc(u.email||'')+'</li><li><a href="account.html"'+(here==='account.html'?' aria-current="page"':'')+'>Your account<small>Profile, password and synced progress</small></a></li><li><a href="progress.html">My progress<small>Synced across your devices</small></a></li><li><button type="button" class="out">Sign out</button></li></ul>';
      var b=li.querySelector('.acct-btn'), m=li.querySelector('.menu');
      b.addEventListener('click',function(e){ e.stopPropagation(); var o=b.getAttribute('aria-expanded')!=='true'; nav.querySelectorAll('.menu.open').forEach(function(x){ if(x!==m){ x.classList.remove('open'); } }); b.setAttribute('aria-expanded',String(o)); m.classList.toggle('open',o); });
      li.querySelector('.out').addEventListener('click',async function(){ this.disabled=true; this.textContent='Signing out'; await window.HU_AUTH.signOut(); location.href='auth.html?signedout=1'; });
    }
    window.addEventListener('hu-auth-ready',function(){ window.HU_AUTH.onChange(paint); });
    if(window.HU_AUTH) window.HU_AUTH.onChange(paint);
  }
  function loadRewards(){ if(window.HU_REWARDS) return; var sc=document.createElement('script'); sc.src='rewards.js?v=20261113a'; sc.defer=true; document.head.appendChild(sc); }
  function loadAccounts(){
    if(window.HU_AUTH) return;
    loadScript('auth-config.js?v=20261130').catch(function(){}).then(function(){
      var c=window.HU_AUTH_CONFIG||{};
      var lib=(c.url&&c.anonKey)?loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js').catch(function(){}):Promise.resolve();
      return lib.then(function(){ return loadScript('account.js?v=20261230a'); });
    }).catch(function(){});
  }
  /* Installable app: service worker for offline use, plus an "Install app" offer where the browser supports it.
     Any element with data-install on a page is shown and wired up too. */
  function app(){
    if(!document.querySelector('link[rel="manifest"]')){ var l=document.createElement('link'); l.rel='manifest'; l.href='/site.webmanifest?v=5'; document.head.appendChild(l); }
    if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost')){
      window.addEventListener('load',function(){
        var first=!navigator.serviceWorker.controller;
        navigator.serviceWorker.register('/sw.js').then(function(){ return navigator.serviceWorker.ready; }).then(function(r){
          if(!first||!r.active) return;
          var urls=[location.href].concat((performance.getEntriesByType('resource')||[]).map(function(x){ return x.name; }));
          r.active.postMessage({type:'cache-page',urls:urls});
        }).catch(function(){});
      });
    }
    var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
    if(standalone) return;
    var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    var foot=document.querySelector('.site-foot'), line=null;
    if(foot){ line=document.createElement('p'); line.className='app-line'; line.hidden=true; foot.appendChild(line); }
    var deferred=null;
    function offer(){
      var targets=[].slice.call(document.querySelectorAll('[data-install]'));
      if(line){ line.innerHTML='<b>Kevinvariant app:</b> install it for one-tap access and offline papers. '+(deferred?'<button type="button" class="linkish" data-install-btn>Install the app</button>':'On iPhone or iPad, tap Share, then <b>Add to Home Screen</b>.'); line.hidden=false; }
      targets.forEach(function(t){ t.hidden=false; });
      document.querySelectorAll('[data-install-btn],[data-install]').forEach(function(b){
        if(b.dataset.wired) return; b.dataset.wired='1';
        b.addEventListener('click',function(e){
          if(deferred){ e.preventDefault(); deferred.prompt(); deferred.userChoice.finally(function(){ deferred=null; if(line) line.hidden=true; targets.forEach(function(t){ t.hidden=true; }); }); }
          else if(ios){ e.preventDefault(); alertless(b); }
        });
      });
    }
    function alertless(b){ var n=b.nextElementSibling; if(n&&n.classList&&n.classList.contains('install-tip')) return; var t=document.createElement('span'); t.className='install-tip'; t.textContent='On iPhone or iPad: tap Share, then Add to Home Screen.'; b.insertAdjacentElement('afterend',t); }
    window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); deferred=e; offer(); });
    window.addEventListener('appinstalled',function(){ deferred=null; if(line) line.hidden=true; document.querySelectorAll('[data-install]').forEach(function(t){ t.hidden=true; }); });
    if(ios) offer();
  }
  /* First visit to the homepage: a one-time welcome screen offering an account or guest use.
     Shown only on the homepage, only once per browser, never to signed-in users or to returning visitors.
     The figure is Poncelet's porism, as on the cover of Beyond the Incenter: every triangle drawn has the same
     incircle and circumcircle, and the dark one moves round while staying tangent to the incircle. */
  function welcome(){
    var here=(location.pathname.split('/').pop()||'index.html');
    if(here!=='index.html') return;
    var KEY='kv_welcome';
    try{ if(localStorage.getItem(KEY)) return; if(localStorage.length>0){ localStorage.setItem(KEY,'returning'); return; } }catch(e){ return; }
    if(location.hash||/[?&](ref|code)=/.test(location.search)) return;
    function mark(v){ try{ localStorage.setItem(KEY,v); }catch(e){} }
    var CSS='.kvw{position:fixed;inset:0;z-index:1000;background:var(--bg);color:var(--ink);overflow:auto;display:flex;flex-direction:column}'
      +'.kvw-top{display:flex;align-items:center;gap:.6rem;padding:1.1rem clamp(1.2rem,4vw,3rem);font-family:var(--heading);font-weight:600;font-size:1.1rem}'
      +'.kvw-top img{width:32px;height:32px;border-radius:7px}'
      +'.kvw-main{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:center;gap:clamp(2rem,5vw,5rem);max-width:72rem;width:100%;margin:0 auto;padding:1rem clamp(1.2rem,4vw,3rem) 3rem;box-sizing:border-box}'
      +'.kvw h1{font-family:var(--heading);font-weight:600;font-size:clamp(2.1rem,4.2vw,3.3rem);line-height:1.08;letter-spacing:-.015em;margin:0 0 1.2rem;max-width:17ch}'
      +'.kvw p{font-family:var(--serif);font-size:1.08rem;line-height:1.65;color:var(--ink-soft);margin:0 0 1rem;max-width:34rem}'
      +'.kvw .facts{font-family:var(--display);font-size:.92rem;color:var(--ink-faint);margin:1.4rem 0 0}'
      +'.kvw .facts b{color:var(--ink);font-weight:600}'
      +'.kvw-acts{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin-top:1.8rem}'
      +'.kvw-acts .btn{justify-content:center;min-height:48px;font-size:1rem;padding:0 1.4rem;white-space:nowrap}'
      +'.kvw-acts .guest{flex-basis:100%;text-align:left;background:none;border:0;padding:.55rem 0;margin-top:.2rem;font-family:var(--display);font-size:.95rem;color:var(--ink-soft);cursor:pointer;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:.25em}'
      +'.kvw-acts .guest:hover{color:var(--ink);text-decoration-color:currentColor}'
      +'.kvw-acts .guest:focus-visible{outline:2px solid var(--aqua);outline-offset:3px}'
      +'.kvw figure{margin:0;justify-self:center;width:100%;max-width:34rem}'
      +'.kvw svg{display:block;width:100%;height:auto}'
      +'.kvw figcaption{font-family:var(--serif);font-size:.9rem;line-height:1.55;color:var(--ink-faint);text-align:center;margin:.6rem auto 0;max-width:31rem}'
      +'.kvw figcaption em{color:var(--ink-soft)}'
      +'@media (max-width:820px){.kvw-main{grid-template-columns:1fr;gap:.8rem;padding-top:0}.kvw figure{order:-1;max-width:13.5rem}.kvw figcaption{display:none}.kvw h1{max-width:none;font-size:1.9rem;margin-bottom:.8rem}.kvw p{font-size:1rem;line-height:1.6;margin-bottom:.7rem}.kvw-acts{margin-top:1.1rem}.kvw .facts{display:none}}'
      +'@media (max-width:420px){.kvw-acts .btn{flex:1 1 100%}}';
    function figure(){
      var NS='http://www.w3.org/2000/svg', R=200, r=84, d=Math.sqrt(R*R-2*R*r), Ix=-d*0.6, Iy=d*0.8;
      function el(n,a){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); return e; }
      function tri(t){
        var A=[R*Math.cos(t),R*Math.sin(t)], vx=Ix-A[0], vy=Iy-A[1], L=Math.hypot(vx,vy), al=Math.asin(r/L), out=[A];
        [al,-al].forEach(function(s){ var c=Math.cos(s), sn=Math.sin(s), ux=(vx*c-vy*sn)/L, uy=(vx*sn+vy*c)/L, k=-2*(A[0]*ux+A[1]*uy); out.push([A[0]+k*ux,A[1]+k*uy]); });
        return out;
      }
      function pts(T){ return T.map(function(q){ return q[0].toFixed(2)+','+q[1].toFixed(2); }).join(' '); }
      var svg=el('svg',{viewBox:'-224 -224 448 448',role:'img','aria-label':'Poncelet\u2019s porism: triangles sharing one incircle and one circumcircle'});
      var g=el('g',{fill:'none'});
      for(var i=0;i<7;i++) g.appendChild(el('polygon',{points:pts(tri(0.35+i*2*Math.PI/7)),stroke:'var(--ink)','stroke-opacity':'.16','stroke-width':'1.1','stroke-linejoin':'round'}));
      g.appendChild(el('circle',{cx:0,cy:0,r:R,stroke:'var(--saffron)','stroke-width':'1.6'}));
      g.appendChild(el('circle',{cx:Ix,cy:Iy,r:r,stroke:'var(--saffron)','stroke-width':'1.6'}));
      var live=el('polygon',{stroke:'var(--ink)','stroke-width':'2.4','stroke-linejoin':'round',fill:'var(--ink)','fill-opacity':'.04'});
      g.appendChild(live);
      var dots=[0,1,2].map(function(){ var c=el('circle',{r:4.2,fill:'var(--ink)'}); g.appendChild(c); return c; });
      g.appendChild(el('circle',{cx:Ix,cy:Iy,r:3.6,fill:'var(--saffron)'}));
      svg.appendChild(g);
      function draw(t){ var T=tri(t); live.setAttribute('points',pts(T)); T.forEach(function(q,j){ dots[j].setAttribute('cx',q[0].toFixed(2)); dots[j].setAttribute('cy',q[1].toFixed(2)); }); }
      var t0=-2.2; draw(t0);
      var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches, raf=0, start=null;
      function step(ts){ if(!svg.isConnected) return; if(start===null) start=ts; draw(t0+(ts-start)/9000); raf=requestAnimationFrame(step); }
      if(!still) raf=requestAnimationFrame(step);
      return svg;
    }
    function show(){
      var css=document.createElement('style'); css.textContent=CSS; document.head.appendChild(css);
      var nu=document.querySelector('.kv-nunits'), np=document.querySelector('.kv-np'), nl=document.querySelector('.kv-nl');
      var facts=(nu&&nl)?'<p class="facts">Pathways has <b>'+nu.textContent+'</b> units and <b>'+nl.textContent+'</b> past contest problems so far.</p>':'';
      var w=document.createElement('div'); w.className='kvw'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-labelledby','kvw-h');
      w.innerHTML='<div class="kvw-top"><img src="favicon.svg" alt="">Kevinvariant</div>'
        +'<div class="kvw-main"><div>'
        +'<h1 id="kvw-h">Competition maths and Oxbridge admissions</h1>'
        +'<p>Kevinvariant is free. In the Pathways course, each topic has a short lesson followed by past UKMT and MAA problems in order of difficulty, from the JMC up to the IMO. For Oxbridge applicants there are TMUA and ESAT mock papers and interview problems.</p>'
        +'<p>With an account, your progress is kept on every device. You earn coins by solving problems, and you can spend coins on the locked mock papers and on chapters of <em>Beyond the Incenter</em>.</p>'
        +'<div class="kvw-acts"><a class="btn" href="auth.html#signup" data-v="signup">Create an account</a>'
        +'<a class="btn secondary" href="auth.html#signin" data-v="signin">Sign in</a>'
        +'<button type="button" class="guest" data-v="guest">Continue without an account</button></div>'
        +facts+'</div>'
        +'<figure></figure></div>';
      var fig=w.querySelector('figure'); fig.appendChild(figure());
      var cap=document.createElement('figcaption'); cap.innerHTML='All of these triangles share one incircle and one circumcircle (Poncelet\u2019s porism). The same figure is on the cover of <em>Beyond the Incenter</em>.'; fig.appendChild(cap);
      document.body.appendChild(w);
      var ov=document.documentElement.style.overflow; document.documentElement.style.overflow='hidden';
      function close(v){ mark(v); w.remove(); document.documentElement.style.overflow=ov; document.removeEventListener('keydown',key); }
      function key(e){ if(e.key==='Escape') close('guest'); }
      document.addEventListener('keydown',key);
      w.addEventListener('click',function(e){ var t=e.target.closest('[data-v]'); if(!t) return; if(t.tagName==='BUTTON') close('guest'); else mark(t.getAttribute('data-v')); });
      w.setAttribute('tabindex','-1'); w.style.outline='none'; w.focus({preventScroll:true});
    }
    function decide(){
      var A=window.HU_AUTH;
      if(!A||!A.configured||!A.client){ return; }
      A.client.auth.getSession().then(function(r){ if(r.data&&r.data.session){ mark('signedin'); return; } show(); }).catch(function(){});
    }
    if(window.HU_AUTH) decide(); else window.addEventListener('hu-auth-ready',decide,{once:true});
  }
  function init(){
    document.body.setAttribute('data-theme-v2','');
    var nav=document.getElementById('sitenav')||document.querySelector('body>nav');
    if(nav){ build(nav); accountSlot(nav); }
    /* one footer for every page; a page can opt out with <body data-nofoot> */
    if(!document.querySelector('.site-foot')&&!document.body.hasAttribute('data-nofoot')){ var f=document.createElement('footer'); f.className='site-foot'; f.innerHTML=FOOT; document.body.appendChild(f); }
    welcome(); loadAccounts(); loadRewards();
    loadScript('telemetry.js?v=20261024').catch(function(){});
    app();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
