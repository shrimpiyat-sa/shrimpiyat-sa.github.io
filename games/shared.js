// Shared helpers for the Shrimpiyat games: table number, analytics hook, share card,
// phone back button, timers that pause when the phone is locked, and the "did your order arrive?" nudge.
window.SHR=(function(){
  const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
  // ---- table number (?t=5 from the QR/NFC on the table) is kept for the whole visit ----
  const q=new URLSearchParams(location.search);const tq=q.get('t')||q.get('table');
  if(tq&&/^\d{1,3}$/.test(tq))ss.set('shr_t',tq);
  const table=()=>ss.get('shr_t');
  function link(href){const t=table();if(!t||/[?&]t=/.test(href))return href;const [p,h]=href.split('#');return p+(p.includes('?')?'&':'?')+'t='+t+(h?'#'+h:'');}
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');if(!h||/^(https?:|mailto:|#)/.test(h))return;a.setAttribute('href',link(h));},true);
  if(!ss.get('shr_t0'))ss.set('shr_t0',String(Date.now()));

  // ---- analytics: cookieless Cloudflare Web Analytics. Paste the site token here to switch it on. ----
  const CF_TOKEN='';
  if(CF_TOKEN){const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',JSON.stringify({token:CF_TOKEN}));document.head.appendChild(s);}
  function track(name){/* page views are counted by the beacon; named events are kept for later */ try{(window.__shrEv=window.__shrEv||[]).push([name,table(),Date.now()]);}catch(e){}}

  // ---- timer that stops while the page is hidden (phone locked / app switched) ----
  function clock(){let base=performance.now(),hid=0,extra=0;
    const c={reset(){base=performance.now();hid=document.hidden?base:0;extra=0;},add(s){extra+=s;},
      sec(){const now=hid||performance.now();return (now-base)/1000+extra;}};
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!hid)hid=performance.now();}else if(hid){base+=performance.now()-hid;hid=0;}});
    return c;}

  // ---- phone back button: returns to the level menu instead of leaving the game ----
  const stack=[];let ignore=0,inPop=false;
  function enter(key,onBack){if(stack.length&&stack[stack.length-1].key==key){stack[stack.length-1].fn=onBack;return;}
    stack.push({key,fn:onBack});try{history.pushState({shr:key},'');}catch(e){}}
  function leave(key){if(inPop)return;const k=stack.findIndex(s=>s.key==key);if(k<0)return;const n=stack.length-k;stack.length=k;ignore+=n;try{history.go(-n);}catch(e){ignore-=n;}}
  addEventListener('popstate',()=>{if(ignore>0){ignore--;return;}const s=stack.pop();if(s){inPop=true;try{s.fn();}finally{inPop=false;}}});

  // ---- share card (9:16 story size) ----
  const logo=new Image();logo.src='/logo.png';
  function shareCard(o){ // {game, en, big, unit, line, sub, img, file, text}
    const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
    g.fillStyle='#FFF6D9';g.fillRect(0,0,1080,1920);
    const topH=980;
    if(o.img&&(o.img.naturalWidth||o.img.width)){const iw=o.img.naturalWidth||o.img.width,ih=o.img.naturalHeight||o.img.height;const s=Math.max(1080/iw,topH/ih);
      g.save();g.beginPath();g.rect(0,0,1080,topH);g.clip();g.drawImage(o.img,(1080-iw*s)/2,(topH-ih*s)/2,iw*s,ih*s);g.restore();
      const gr=g.createLinearGradient(0,topH-260,0,topH);gr.addColorStop(0,'rgba(255,246,217,0)');gr.addColorStop(1,'#FFF6D9');g.fillStyle=gr;g.fillRect(0,topH-260,1080,260);}
    else{g.fillStyle='#1CABB0';g.fillRect(0,0,1080,topH);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<40;i++){g.beginPath();g.arc((i*137)%1080,(i*251)%topH,20+(i*13)%50,0,7);g.fill();}}
    if(logo.complete&&logo.naturalWidth){const lw=380,lh=lw*logo.naturalHeight/logo.naturalWidth;g.drawImage(logo,540-lw/2,topH+10,lw,lh);}
    g.textAlign='center';g.direction='rtl';g.fillStyle='#141414';
    g.font='900 64px "Noto Sans Arabic"';g.fillText(o.game,540,topH+280);
    g.font='600 30px Poppins';g.fillStyle='#5d564a';g.fillText(o.en||'',540,topH+328);
    g.fillStyle='#141414';g.font='800 '+(String(o.big).length>5?150:210)+'px Poppins';g.direction='ltr';g.fillText(o.big,540,topH+540);g.direction='rtl';
    g.font='700 40px "Noto Sans Arabic"';g.fillStyle='#5d564a';g.fillText(o.unit||'',540,topH+605);
    g.fillStyle='#141414';g.font='900 58px "Noto Sans Arabic"';if(o.line)g.fillText(o.line,540,topH+710);
    g.font='700 36px "Noto Sans Arabic"';g.fillStyle='#5d564a';if(o.sub)g.fillText(o.sub,540,topH+775);
    g.font='700 32px Poppins';g.fillStyle='#141414';g.direction='ltr';g.fillText('shrimpiyat-sa.github.io/games',540,1870);
    c.toBlob(async b=>{if(!b)return;const f=new File([b],o.file||'shrimpiyat.png',{type:'image/png'});track('share');
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:o.text||'تحداك في ألعاب شرمبيات 🍤 shrimpiyat-sa.github.io/games'});}catch(e){}}
      else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();a.remove();}
    },'image/png');}

  // ---- "did your order arrive?" nudge: once per visit, after 15 minutes, only on menus / result screens ----
  const MAPS='https://maps.app.goo.gl/P2oNNxL8UcENgEWM8';
  function nudge(){if(ss.get('shr_nudged'))return;const t0=+ss.get('shr_t0')||Date.now();if(Date.now()-t0<15*60*1000)return;ss.set('shr_nudged','1');
    const d=document.createElement('div');d.id='nudge';
    d.innerHTML='<button class="nx" aria-label="close">✕</button><b>طلبك وصل؟ بالعافية 🍤</b><span>إذا عجبك، قيّمنا على قوقل. تفرق معنا.</span><div class="nb"><a href="'+MAPS+'" target="_blank" rel="noopener">⭐ قيّمنا</a><a href="'+link('/index.html')+'">المنيو</a></div>';
    document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
    d.querySelector('.nx').onclick=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),300);};track('nudge');}
  return {table,link,track,clock,enter,leave,shareCard,nudge};
})();
