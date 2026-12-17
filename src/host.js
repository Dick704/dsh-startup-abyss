// R21 · DeepSeek Harness startup. This script runs in the desktop renderer.
(function(){
  'use strict';
  if(window.__DSH_ABYSS_BOOTED__)return;
  window.__DSH_ABYSS_BOOTED__=true;
  const CFG={...window.__DSH_ABYSS_CONFIG__}, BASE='/api/dsh-abyss';
  const day=()=>new Date().toDateString();
  const shouldPlay=()=>{
    if(CFG.enabled===false)return false;
    try{
      if(CFG.mode==='daily')return localStorage.getItem('dsh-abyss-day')!==day();
      return CFG.mode==='always'||sessionStorage.getItem('dsh-abyss-played')!=='1';
    }catch{return true}
  };
  function markPlayed(){
    try{
      sessionStorage.setItem('dsh-abyss-played','1');
      if(CFG.mode==='daily')localStorage.setItem('dsh-abyss-day',day())
    }catch{}
  }
  const style=document.createElement('style');
  style.textContent='.abyss-booting{background:#00060a!important}.abyss-booting #root{visibility:hidden!important}';
  if(!CFG.reducedMotion)style.textContent+=`
    @keyframes abyss-prepare{from{opacity:0;transform:translate(-50%,-50%) rotate(0)}25%{opacity:.68}to{opacity:.2;transform:translate(-50%,-50%) rotate(180deg)}}
    #dsh-abyss-root:not(.ready)::before{
      content:"";position:absolute;top:50%;left:50%;width:54px;height:54px;
      border-radius:50%;border:1px solid #4cbaff33;border-top-color:#b5f2ff;border-bottom-color:#81d3fa;
      box-shadow:0 0 38px #349fe331,inset 0 0 26px #3389af29;opacity:0;
      animation:abyss-prepare 1.9s ease-in-out .24s infinite alternate
    }`;
  (document.head||document.documentElement).append(style);
  if(shouldPlay())document.documentElement.classList.add('abyss-booting');
  // Even a failed host boot cannot trap the underlying app.
  const guard=setTimeout(()=>{if(!run)showWorkspace()},20000);
  const digest='__GUEST_DIGEST__';
  let run=null,tail=null,saved=null,lastMute=null,tab=null;
  let current={started:false,finished:false,handoffStarted:false,phase:'idle'};
  const volume=()=>Math.min(1,Math.max(0,(Number(CFG.volume??65)||0)/100));
  const showWorkspace=()=>document.documentElement.classList.remove('abyss-booting');
  function syncCfg(next){
    if(!next)return;
    for(const k of ['enabled','mode','allowSkip','reducedMotion','sound','volume','duration']){
      if(Object.prototype.hasOwnProperty.call(next,k))CFG[k]=next[k];
    }
    lastMute=null;
    if(!run)pin(false);
  }
  function clean(s){
    if(!s)return null;
    const pick=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:-1;
    return {
      passed:Array.from({length:3},(_,i)=>s.passed?.[i]===true),
      checked:Array.from({length:4},(_,i)=>s.checked?.[i]===true),
      part:pick(s.part,7),last:pick(s.last,3),echo:pick(s.echo,3),
      found:s.found===true,visits:Math.max(0,pick(s.visits,100000))
    };
  }
  function removePin(){if(tab){clearTimeout(tab.timer);tab.remove();tab=null}}
  function pin(expand){
    removePin();
    if(CFG.enabled===false||!document.body||run)return;
    const node=tab=document.createElement('aside');
    node.id='abyss-launcher';
    node.style.cssText='position:fixed;z-index:1030;right:0;top:clamp(0px,calc(100vh - 156px),70%);width:auto;height:auto;-webkit-app-region:no-drag;pointer-events:auto';
    const ui=node.attachShadow({mode:'open'});
    ui.innerHTML=`<style>
      :host{all:initial} *{box-sizing:border-box}
      button{font:600 10px/1.3 "Avenir Next",system-ui,sans-serif;letter-spacing:1.1px;cursor:pointer;
             border:0;color:#c8f3ff;background:none;padding:0;transition:color .17s,background .17s}
      button:hover,button:focus-visible{outline:none;color:#ffce8e;background:#79ddff11}
      #toggle{width:26px;height:55px;display:grid;place-items:center;color:#87dcfc;background:#071922e3;
             border:1px solid #6ccef548;border-right:0;border-radius:14px 0 0 14px}
      #toggle:hover,#toggle:focus-visible,#toggle[aria-expanded=true]{color:#ffcb81;background:#0a2431}
      #details{position:absolute;right:32px;top:50%;transform:translateY(-50%);width:min(242px,calc(100vw - 38px));max-height:min(260px,77vh);overflow:auto;
             padding:14px 10px 9px;background:linear-gradient(130deg,#0a2330fa,#06131cf9);
             border-radius:13px;border:1px solid #77c9ea45;box-shadow:0 8px 32px #0004;
             color:#daf6ff;font:500 11px/1.35 "Avenir Next",system-ui,sans-serif}
      #details:not([hidden]){animation:open .22s ease-out}
      @keyframes open{from{opacity:0;transform:translate(5px,-50%)}}
      @media(prefers-reduced-motion:reduce){#details:not([hidden]){animation:none}}
      #status{margin:0 8px 10px;font:10px Menlo,monospace;color:#90e2cc;letter-spacing:.35px}
      #info{margin:0 8px 10px;font-size:11px;letter-spacing:.2px;color:#bfdeee}
      #details button{padding:10px 8px;width:100%;display:flex;justify-content:space-between;align-items:center;
             border-top:1px solid #bdf2ff18;text-align:left}
      kbd{color:#93bccc;font:11px Menlo,monospace}
      .modes{display:flex;margin:8px 4px 1px;gap:4px}
      #details .modes button{border:1px solid #87e4ff30;border-radius:6px;justify-content:center;font:10px 'Avenir Next',sans-serif;
        padding:7px 2px;letter-spacing:.1px}
    </style>
    <button id="toggle" aria-label="R21 · Review or replay" title="R21 · Review or replay" aria-controls="details">
     <svg viewBox="0 0 26 26" width="19" height="19" fill="none" stroke="currentColor">
      <circle cx="13" cy="13" r="10" stroke-dasharray="7.1 1.88" stroke-width="1.5"/><circle cx="13" cy="13" r="6" opacity=".55"/>
      <circle cx="13" cy="13" r="2.6" fill="currentColor"/></svg>
    </button>
    <div id="details" hidden><div id="status"></div><div id="info"></div>
    <button id="review" type="button">REVIEW SYSTEMS<kbd>⌃⇧I</kbd></button>
    <button id="replay" type="button">REPLAY<kbd>⌃⇧R</kbd></button>
    <div class="modes" aria-label="Preview once">
    <button data-preview="cinematic">Cinematic</button><button data-preview="standard">Standard</button><button data-preview="instant">Instant</button>
    </div></div>`;
    const el=id=>ui.getElementById(id),details=el('details');
    const parts=['Backplane','Stator','Power bus','Waveguide','Optics','Rotor','Outer shell'];
    const temp=[28.6,32.8,36.3,30.4,31.2,33.7,29.4];
    el('status').textContent='R21 SIM   /   '+(saved?.passed.filter(Boolean).length||0)+' OF 3 VERIFIED';
    el('info').textContent=(saved?.part>=0?parts[saved.part]+' · '+temp[saved.part].toFixed(1)+' °C':'Systems')+
      '   ·   '+(saved?.checked.filter(Boolean).length||0)+'/4 scanned';
    for(const b of ui.querySelectorAll('[data-preview]')){
      b.onclick=()=>start(false,b.dataset.preview);
      if(b.dataset.preview===CFG.duration)b.style.color='#ffca8d';
    }
    function set(open){clearTimeout(node.timer);details.hidden=!open;el('toggle').setAttribute('aria-expanded',String(open))}
    el('toggle').onclick=()=>set(details.hidden);
    el('review').onclick=()=>start(true);
    el('replay').onclick=()=>start(false);
    ui.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();set(false);el('toggle').focus()}});
    node.addEventListener('focusout',()=>queueMicrotask(()=>{if(!ui.activeElement)set(false)}));
    node.onpointerenter=()=>clearTimeout(node.timer);
    node.onpointerleave=()=>{if(!ui.activeElement)node.timer=setTimeout(()=>set(false),900)};
    document.body.append(node);
    set(expand);if(expand)node.timer=setTimeout(()=>{if(!ui.activeElement)set(false)},5600);
  }
  function releaseTail(){if(tail){clearTimeout(tail.timer);tail.node.remove();tail=null}}
  function finish(r,why){
    if(run!==r)return;
    clearTimeout(r.timer);clearTimeout(r.end);clearTimeout(r.instant);
    r.abort.abort();run=null;
    current={...current,finished:true,phase:'workspace',handoffStarted:true};
    if(why!=='error')markPlayed();
    showWorkspace();
    if(r.locked)r.locked.inert=false;
    if(r.root.contains(document.activeElement))document.activeElement.blur();
    if(why==='land'&&r.duration!=='instant'){
      // Do not truncate the last reverb. The guest clock stops at the optical landing.
      r.root.inert=true;r.root.style.pointerEvents='none';r.root.style.opacity='0';
      r.root.removeAttribute('id');
      tail={node:r.root,timer:setTimeout(releaseTail,r.fast?730:2370)};
    }else r.root.remove();
    const original=r.before?.isConnected&&r.before!==document.body?r.before:null;
    const target=original||document.querySelector('[data-composer-seat] [contenteditable="true"],[data-composer-seat] textarea');
    try{target?.focus({preventScroll:true})}catch{}
    pin(why==='land'&&r.duration==='cinematic');
  }
  function skip(){
    if(!run||CFG.allowSkip===false)return false;
    finish(run,'skip');return true;
  }
  function fail(r,code){
    if(run!==r)return;
    current.error=code;finish(r,'error')
  }
  function land(r,fast){
    if(run!==r||r.closing)return;
    r.closing=true;r.fast=fast;
    current.handoffStarted=true;
    const ms=CFG.reducedMotion?280:fast?419:1540;
    showWorkspace();
    if(!CFG.reducedMotion&&r.duration!=='instant'){try{wakeTrace(r,ms)}catch{}}
    r.root.style.transition='opacity '+ms+'ms cubic-bezier(.38,0,.22,1)';
    r.root.style.opacity='0';
    r.end=setTimeout(()=>finish(r,'land'),ms+22);
  }
  function key(e){
    if(e.isComposing||e.metaKey||e.repeat)return;
    if(!run){
      if(CFG.enabled!==false&&e.ctrlKey&&e.shiftKey&&!e.altKey&&['KeyI','KeyR'].includes(e.code)){
        if(start(e.code==='KeyI')){e.preventDefault();e.stopImmediatePropagation()}
      }
      return
    }
    if(e.key==='Escape'&&skip()){e.preventDefault();e.stopImmediatePropagation()}
    else if(!e.altKey&&!e.ctrlKey&&e.key!=='Tab'){
      // Desktop shortcuts never run behind the startup. Guest keystrokes stay in the frame.
      if(!['Enter',' '].includes(e.key)||e.target!==run.exit)e.preventDefault();
      e.stopImmediatePropagation();if(e.target!==run.exit)run.frame.focus();
    }
  }
  window.addEventListener('keydown',key,true);
  window.addEventListener('message',e=>{
    const r=run,msg=e.data;
    if(!r||e.source!==r.frame.contentWindow||!msg||msg.id!==r.id)return;
    switch(msg.event){
      case 'ready':
        if(r.ready)return;
        clearTimeout(r.timer);r.ready=true;
        r.root.classList.add('ready');
        r.frame.style.opacity='1';r.frame.focus();r.frame.contentWindow?.focus();
        break;
      case 'state':
        saved=clean(msg.saved);lastMute=!!msg.muted;
        current.phase=msg.phase;current.hold=msg.hold;current.path=msg.path;

        break;
      case 'land':land(r,!!msg.fast);break;
      case 'skip':skip();break;
      case 'fail':fail(r,['renderer','module','boot','webgl'].includes(msg.code)?msg.code:'guest');break;
    }
  });
  async function load(r){
    const res=await fetch(BASE+'/assets/abyss.html?v='+digest.slice(0,16),{
      signal:r.abort.signal,cache:'no-store',redirect:'error'
    });
    if(!res.ok)throw Error('response');
    const bytes=await res.arrayBuffer();
    if(crypto.subtle){
      const sum=await crypto.subtle.digest('SHA-256',bytes);
      if(Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('')!==digest)throw Error('digest')
    }
    const text=new TextDecoder().decode(bytes);
    if(run!==r)return;
    const marker='/*__ABYSS_OPTIONS__*/null';
    if(!text.includes(marker))throw Error('format');
    const options={id:r.id,review:r.review,duration:r.duration,saved:r.review?saved:null,skip:CFG.allowSkip!==false,
      muted:lastMute??(CFG.sound===false),volume:volume(),reduce:!!CFG.reducedMotion};
    r.frame.srcdoc=text.replace(marker,JSON.stringify(options));
  }
  // Luminous wake to the real composer. Only the target bounds are used.
  function wakeTrace(r,ms){
    const target=document.querySelector('[data-composer-seat]');
    if(!target||!target.animate)return;
    const b=target.getBoundingClientRect();
    if(!b.width||b.top<0||b.top>innerHeight)return;
    const line=document.createElement('div');
    line.setAttribute('aria-hidden','true');
    line.style.cssText='position:fixed;z-index:2147482999;height:1px;pointer-events:none;background:linear-gradient(90deg,transparent,#5abce2,#adf4ff,#5abce2,transparent);box-shadow:0 0 12px #60d6ff66';
    const w=Math.min(320,b.width*.63);
    Object.assign(line.style,{left:(b.left+b.width*.5-w/2)+'px',width:w+'px',top:Math.max(4,b.top)+'px'});
    document.body.append(line);
    const a=line.animate([{opacity:0,transform:'scaleX(.06)'},{opacity:.84,transform:'scaleX(.43)',offset:.44},
      {opacity:0,transform:'scaleX(1)'}],{duration:ms+470,delay:ms*.51,fill:'both',easing:'ease-out'});
    a.finished.then(()=>line.remove(),()=>line.remove());
    r.abort.signal.addEventListener('abort',()=>{if(!r.closing)line.remove()},{once:true});
  }
  // The short path needs neither WebGL nor the 3D scene download.
  function signet(r){
    r.frame.remove();r.root.classList.add('ready');r.ready=true;current.phase='instant';
    const mark=document.createElement('div');
    mark.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at center,#062438 0%,#020e18 35%,#000508 80%)';
    mark.innerHTML=`<svg width="220" height="220" viewBox="0 0 220 220" fill="none" aria-label="ABYSS">
      <g stroke="#76cdef" transform="translate(110,110)">
        <circle r="89" stroke-width=".5" opacity=".22"/><circle r="80" stroke-dasharray="1 5.28" stroke-width="3" opacity=".49"/>
        <circle r="72" stroke-dasharray="85 28.1" stroke-width="1.6"/><circle r="66" stroke-width=".6" opacity=".55"/>
        <circle r="61" stroke-dasharray="3 6.58" stroke="#e6bc85" opacity=".55"/>
      </g><path transform="translate(70.6 81.03) scale(3.4)" fill="#def9ff" d="__SIGNET__"/></svg>`;
    r.root.prepend(mark);
    const svg=mark.firstElementChild;
    svg.style.cssText='width:min(230px,55vmin);height:auto;filter:drop-shadow(0 0 12px #6cdcff64)';
    if(!CFG.reducedMotion){
      svg.animate([{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'scale(1)',offset:.5},{opacity:1,transform:'scale(1.04)'}],
        {duration:2090,easing:'cubic-bezier(.21,.71,.25,1)',fill:'both'});
      const ring=svg.querySelectorAll('circle')[2];
      ring.animate([{strokeDashoffset:202},{strokeDashoffset:0}],{duration:2100,easing:'ease-out',fill:'both'});
    }
    if(CFG.allowSkip!==false)r.exit.focus({preventScroll:true});
    r.instant=setTimeout(()=>land(r,true),CFG.reducedMotion?490:1680);
  }

  function start(review,preview){
    if(run||CFG.enabled===false||!document.body)return false;
    releaseTail();
    const before=document.activeElement;
    removePin();
    const root=document.createElement('div'),frame=document.createElement('iframe'),exit=document.createElement('button');
    const duration=review?'cinematic':preview||CFG.duration||'cinematic';
    const r=run={root,frame,exit,before,review,duration,abort:new AbortController()};
    current={started:true,finished:false,handoffStarted:false,phase:'loading',duration};
    try{
      r.id=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');

      document.documentElement.classList.add('abyss-booting');
      root.className='dsh-abyss-root';root.id='dsh-abyss-root';
      root.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#00060a;-webkit-app-region:no-drag;isolation:isolate';
      root.setAttribute('role','dialog');root.setAttribute('aria-label','DeepSeek startup');root.setAttribute('aria-modal','true');
      frame.title='DeepSeek · R21';frame.setAttribute('sandbox','allow-scripts');
      frame.setAttribute('allow','autoplay *; fullscreen *');frame.referrerPolicy='no-referrer';
      frame.style.cssText='border:0;display:block;position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 180ms linear;background:#00060a;-webkit-app-region:no-drag';
      root.append(frame);
      if(CFG.allowSkip!==false){
        exit.type='button';exit.textContent='SKIP   /   ESC';exit.title='Enter workspace now';
        exit.style.cssText='position:absolute;top:8px;right:13px;border:0;background:transparent;font:500 10px Menlo,monospace;letter-spacing:1.2px;color:#98d1ea;cursor:pointer;opacity:.65;transition:opacity .15s;padding:9px 11px;-webkit-app-region:no-drag';
        exit.onpointerenter=exit.onfocus=()=>exit.style.opacity='1';
        exit.onpointerleave=exit.onblur=()=>exit.style.opacity='.65';
        exit.onclick=skip;
        const safe=document.createElement('style');
        safe.textContent='@media(max-width:940px),(max-height:655px){#dsh-abyss-root>button{writing-mode:vertical-rl;top:43%!important;right:0!important;padding:7px 2px!important;font-size:8px!important;color:#a3dffb!important}}';
        root.append(safe,exit);
      }
      const app=document.getElementById('root');
      if(app&&!app.inert){app.inert=true;r.locked=app}
      document.body.append(root);
      if(duration==='instant'){signet(r);return true}
      r.timer=setTimeout(()=>fail(r,'initial-load'),20000);
      load(r).catch(err=>fail(r,['response','format','digest'].includes(err.message)?err.message:'fetch'));
      return true;
    }catch{fail(r,'host');return false}
  }
  window.__DSH_ABYSS_API__={
    skip,applyConfig:syncCfg,
    replay(next){if(run)return false;syncCfg(next);return start(false)},
    review(){return start(true)},
    state:()=>({...current,hasRoot:!!run,playing:!!run?.ready&&!run.closing,muted:lastMute??(CFG.sound===false),
      volume:volume(),version:'R21',handoffAt:null,session:clean(saved)})
  };
  function boot(){
    clearTimeout(guard);
    if(shouldPlay()){start(false);return}
    current.finished=true;current.phase='workspace';showWorkspace();pin(false);
  }
  if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();

