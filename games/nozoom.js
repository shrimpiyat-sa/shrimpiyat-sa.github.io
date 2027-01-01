// iOS Safari ignores user-scalable=no: block pinch and double-tap zoom so the games stay put
(function(){const o={passive:false};
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),o));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault();},o);
let last=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-last<320&&!e.target.closest('a'))e.preventDefault();last=n;},o);
document.addEventListener('dblclick',e=>e.preventDefault(),o);})();
