/* Basic consent mode: Google is loaded only after explicit analytics consent. */
(function(){
  'use strict';
  const ID='G-E1J2EMLYTV', KEY='ua-analytics-consent-v1';
  const pages=['/','/visit','/smoke-shop-lincoln-park','/blog','/wellness-apothecary-lincoln-park','/exotic-snacks-lincoln-park','/blog/thca-vs-thc','/blog/gummies-types-evidence','/blog/adaptogens-functional-mushrooms','/blog/kratom-evidence-risks','/blog/l-theanine-calm-focus','/blog/cbg-basics'];
  const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
  if(!pages.includes(path))return;
  // Only the published Business Profile campaign can pass through. Never forward arbitrary query values.
  const params=new URLSearchParams(location.search);
  const gbp=path==='/' && params.get('utm_source')==='google' && params.get('utm_medium')==='organic' && params.get('utm_campaign')==='gbp_lincoln_park';
  const publicLocation=location.origin+path+(gbp?'?utm_source=google&utm_medium=organic&utm_campaign=gbp_lincoln_park':'');
  const blocked=()=>navigator.globalPrivacyControl||navigator.doNotTrack==='1';
  const read=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
  let consent=read(),loaded=false;
  const permitted=()=>consent==='granted'&&!blocked();
  const safe=v=>String(v||'unknown').toLowerCase().replace(/[^a-z0-9_-]/g,'_').slice(0,64);
  const privateArea='form,[data-analytics-private],.gate,[id*="quiz"],[id*="onboarding"]';
  const sections=Array.from(document.querySelectorAll('main section,main.journal-index'))
    .filter(el=>!el.closest(privateArea));
  const sectionNames=new Map(sections.map((el,i)=>[el,'section_'+(i+1)]));
  const sectionName=el=>sectionNames.get(el)||safe(el?.tagName);
  const observed=new Set(),progress=new Set(),timers=new Map();
  let observer,gateWatcher,reading=false;
  const contentAvailable=()=>document.visibilityState==='visible'&&!document.querySelector('.gate');
  const destination=href=>{try{const u=new URL(href,location.origin+path);if(u.protocol==='tel:')return u.pathname.replace(/[^0-9]/g,'')==='13123754448'?'phone':'external_phone';if(u.protocol==='mailto:')return 'email';if(!/^https?:$/.test(u.protocol))return 'other';if(u.origin===location.origin){const p=u.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';return pages.includes(p)?p:'internal_other'}if(/(^|\.)google\.[a-z.]+$/.test(u.hostname)&&(/maps/.test(u.pathname)||u.hostname.startsWith('maps.')))return /\/reviews(?:\/|$)/.test(u.pathname)?'reviews':'directions';if(/(^|\.)(instagram.com|tiktok.com|facebook.com)$/.test(u.hostname))return 'social';return 'outbound'}catch{return 'other'}};
  const debug=location.search==='?ua_debug=1';
  function send(name,fields){if(permitted()&&loaded)window.gtag('event',name,Object.assign({page_location:publicLocation,page_title:'Urban Alchemist '+(path==='/'?'home':path.slice(1)),page_referrer:'',send_to:ID},debug?{debug_mode:true}:{},fields));}
  function start(){
    if(!permitted())return;if(loaded){window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});observeContent();return;}
    loaded=true;window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',ID,Object.assign({send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:publicLocation,page_referrer:'',cookie_expires:60*60*24*90},debug?{debug_mode:true}:{}));
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(script);
    send('page_view',{page:path});
    observeContent();
  }
  function clearTimers(){timers.forEach(clearTimeout);timers.clear();}
  // One section exposure per page: at least 200px (or half a short section) visible for 1s.
  function observeContent(){
    if(!permitted()||!loaded)return;
    if(!observer&&typeof IntersectionObserver==='function'){
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        const el=entry.target,name=sectionName(el);
        const visible=entry.isIntersecting&&entry.intersectionRect.height>=Math.min(200,entry.boundingClientRect.height/2)&&contentAvailable();
        if(!visible){clearTimeout(timers.get(el));timers.delete(el);return;}
        if(observed.has(name)||timers.has(el)||!permitted())return;
        timers.set(el,setTimeout(()=>{timers.delete(el);if(!permitted()||!contentAvailable())return;observed.add(name);send('section_view',{page:path,section:name});observer.unobserve(el);},1000));
      }),{threshold:[0,0.1,0.25,0.5,0.75,1]});
      sections.forEach(el=>observer.observe(el));
    }else if(observer){clearTimers();observer.disconnect();sections.filter(el=>!observed.has(sectionName(el))).forEach(el=>observer.observe(el));}
    if(!gateWatcher&&document.querySelector('.gate')&&typeof MutationObserver==='function'){
      gateWatcher=new MutationObserver(()=>{if(!document.querySelector('.gate')){gateWatcher.disconnect();observeContent();}});
      gateWatcher.observe(document.body,{childList:true});
    }
    if(!reading&&path.startsWith('/blog/')&&document.querySelector('.article-copy')){
      reading=true;window.addEventListener('scroll',readProgress,{passive:true});window.addEventListener('resize',readProgress,{passive:true});
    }
  }
  // Article viewport depth milestones, not evidence that the text was read.
  function readProgress(){
    if(!permitted()||!loaded||!contentAvailable())return;
    const article=document.querySelector('.article-copy');if(!article)return;
    const rect=article.getBoundingClientRect(),ratio=Math.max(0,Math.min(1,(window.innerHeight-rect.top)/Math.max(rect.height,1)));
    [25,50,75,90].forEach(depth=>{if(ratio*100>=depth&&!progress.has(depth)){progress.add(depth);send('article_progress',{page:path,depth});}});
  }
  document.addEventListener('visibilitychange',()=>{clearTimers();if(document.visibilityState==='visible'&&observer){observer.disconnect();sections.filter(el=>!observed.has(sectionName(el))).forEach(el=>observer.observe(el));}});
  function choose(value){consent=value;try{localStorage.setItem(KEY,value)}catch{}if(value==='granted')start();else{if(loaded)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window['ga-disable-'+ID]=true;clearTimers();if(observer)observer.disconnect();document.cookie.split(';').forEach(c=>{const n=c.trim().split('=')[0];if(n.startsWith('_ga'))['',location.hostname,'.ualincolnpark.com'].forEach(d=>{document.cookie=n+'=; Max-Age=0; path=/'+(d?'; domain='+d:'')})});}panel.hidden=true;}
  const style=document.createElement('style');style.textContent='.ua-consent{position:fixed;bottom:16px;left:16px;right:16px;max-width:560px;z-index:9000;background:#fff9ed;color:#211b14;border:1px solid #8a6220;padding:20px;border-radius:8px;box-shadow:0 8px 30px #0003;font:15px/1.5 system-ui}.ua-consent[hidden]{display:none}.ua-consent p{margin:0 0 12px}.ua-consent button{background:#211b14;color:#fff9ed;padding:10px 16px;border:1px solid #211b14;border-radius:4px;margin:0 8px 0 0;cursor:pointer}.ua-privacy-choice{display:block;margin:16px auto;background:transparent;color:inherit;border:1px solid currentColor;padding:8px 12px;cursor:pointer}';document.head.append(style);
  const panel=document.createElement('aside');panel.className='ua-consent';panel.dataset.analyticsPrivate='';panel.setAttribute('aria-label','Analytics choice');panel.innerHTML='<p><strong>Your analytics choice</strong></p><p>Optional Google Analytics helps us understand page visits and site clicks. If you allow it, Google receives page and interaction data and uses analytics cookies. We exclude personal details, form entries and quiz answers. You can change your choice below at any time. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google privacy policy</a></p><button type="button" data-choice="denied">Decline analytics</button><button type="button" data-choice="granted">Allow analytics</button>';
  panel.hidden=!!consent||blocked();document.body.append(panel);
  panel.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{window['ga-disable-'+ID]=false;choose(b.dataset.choice)}));
  const settings=document.createElement('button');settings.type='button';settings.className='ua-privacy-choice';settings.dataset.analyticsPrivate='';settings.textContent='Analytics privacy choices';settings.addEventListener('click',()=>{panel.hidden=false;if(blocked())panel.querySelector('p:nth-child(2)').textContent='Your browser privacy preference blocks analytics. No analytics data is sent.';});(document.querySelector('footer')||document.body).append(settings);
  document.addEventListener('click',e=>{
    if(!permitted())return;const target=e.target.closest?.('a,button,summary');
    if(!target||target.closest(privateArea))return;
    const area=target.closest('section,article,header,footer,nav,main');const href=target.getAttribute('href');
    const mapPurpose=target.getAttribute('data-map-purpose');
    const dest=mapPurpose==='reviews'?'reviews':mapPurpose==='hours'?'hours':href?destination(href):'none';
    const event=href&&!href.startsWith('#')&&(dest==='/blog'||dest.startsWith('/blog/'))?'journal_click':['phone','email','directions','reviews'].includes(dest)?'store_contact':'site_interaction';
    send(event,{page:path,section:sectionName(area),element:safe(target.getAttribute('data-track-id')),type:target.tagName==='A'?'link':target.tagName==='SUMMARY'?'disclosure':'control',destination:dest});
  },{capture:true});
  start();
})();
