// iOS Safari ignores user-scalable=no: block pinch zoom (double-tap zoom is already off via touch-action:manipulation in common.css)
(function(){const o={passive:false};
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),o));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault();},o);})();
// safe localStorage (private mode / blocked storage / bad data must not break the games)
window.SAFE={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},raw(k){try{return localStorage.getItem(k);}catch(e){return null;}},rawSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
