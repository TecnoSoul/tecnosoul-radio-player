/*! TecnoSoul Radio Player | MIT | Generated: edit packages/ in https://github.com/TecnoSoul/tecnosoul-radio-player */
(()=>{var at=Object.defineProperty;var V=i=>{throw TypeError(i)};var ot=(i,s,t)=>s in i?at(i,s,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[s]=t;var X=(i,s,t)=>ot(i,typeof s!="symbol"?s+"":s,t),z=(i,s,t)=>s.has(i)||V("Cannot "+t);var e=(i,s,t)=>(z(i,s,"read from private field"),t?t.call(i):s.get(i)),l=(i,s,t)=>s.has(i)?V("Cannot add the same private member more than once"):s instanceof WeakSet?s.add(i):s.set(i,t),a=(i,s,t,o)=>(z(i,s,"write to private field"),o?o.call(i,t):s.set(i,t),t),r=(i,s,t)=>(z(i,s,"access private method"),t);var q=(i,s,t,o)=>({set _(h){a(i,s,h,t)},get _(){return e(i,s,o)}});var lt="tecnosoul-radio-player",B=new Set,C=null;function W(i){for(let s of[...B])s!==i&&s.stop()}function ht(){return!C&&typeof BroadcastChannel=="function"&&(C=new BroadcastChannel(lt),C.onmessage=i=>{i.data?.type==="play"&&W(null)},C.unref?.()),C}function J(i){W(i),B.add(i),ht()?.postMessage({type:"play"})}function K(i){B.delete(i)}function Q(i,s=!0){if(!s)return 6e4;let t=Math.max(0,i-1);return Math.min(1e3*2**t,3e4)}var pt=()=>globalThis.navigator?.onLine!==!1,c,T,p,b,m,g,x,y,M,A,k,I,n,P,w,U,$,tt,Y,L,S,et,R=class extends EventTarget{constructor({audio:t=new Audio}={}){super();l(this,n);l(this,c);l(this,T,"");l(this,p,"idle");l(this,b,!1);l(this,m,!1);l(this,g,0);l(this,x,null);l(this,y,null);l(this,M,0);l(this,A,!1);l(this,k,()=>{this.active&&e(this,p)!=="playing"&&r(this,n,w).call(this)});l(this,I,()=>{document.visibilityState==="visible"&&(e(this,x)||e(this,A))&&r(this,n,w).call(this)});a(this,c,t),e(this,c).preload="none",r(this,n,et).call(this)}get state(){return e(this,p)}get active(){return e(this,b)&&e(this,p)!=="paused"}get url(){return e(this,T)}get attempts(){return e(this,g)}play(t){if(r(this,n,L).call(this),a(this,T,t||""),a(this,m,!1),a(this,g,0),!e(this,T)){r(this,n,P).call(this,"error");return}J(this),e(this,b)||(globalThis.addEventListener?.("online",e(this,k)),globalThis.document?.addEventListener("visibilitychange",e(this,I))),a(this,b,!0),r(this,n,w).call(this)}stop(){r(this,n,P).call(this,"idle")}toggle(t){this.active&&t===e(this,T)?this.stop():this.play(t)}};c=new WeakMap,T=new WeakMap,p=new WeakMap,b=new WeakMap,m=new WeakMap,g=new WeakMap,x=new WeakMap,y=new WeakMap,M=new WeakMap,A=new WeakMap,k=new WeakMap,I=new WeakMap,n=new WeakSet,P=function(t){a(this,b,!1),a(this,A,!1),K(this),globalThis.removeEventListener?.("online",e(this,k)),globalThis.document?.removeEventListener("visibilitychange",e(this,I)),r(this,n,L).call(this),e(this,c).pause(),e(this,c).removeAttribute("src"),e(this,c).load(),a(this,g,0),r(this,n,S).call(this,t)},w=function(){r(this,n,L).call(this),a(this,A,!1),a(this,M,0),r(this,n,S).call(this,e(this,m)?"reconnecting":"loading"),e(this,c).src=e(this,T),e(this,c).load(),e(this,c).play()?.catch(t=>{if(!(t.name!=="NotAllowedError"||!this.active)){if(!e(this,m)){this.stop();return}r(this,n,$).call(this),a(this,A,!0)}}),r(this,n,Y).call(this,2e4)},U=function(){if(!(!this.active||e(this,x))){if(q(this,g)._++,!e(this,m)&&e(this,g)>3){r(this,n,P).call(this,"error");return}r(this,n,L).call(this),r(this,n,S).call(this,e(this,m)?"reconnecting":"loading"),a(this,x,setTimeout(()=>r(this,n,w).call(this),Q(e(this,g),pt())))}},$=function(){r(this,n,L).call(this),r(this,n,S).call(this,"paused")},tt=function(){e(this,c).pause(),e(this,c).removeAttribute("src"),e(this,c).load(),r(this,n,w).call(this)},Y=function(t){clearTimeout(e(this,y)),a(this,y,setTimeout(()=>r(this,n,U).call(this),t))},L=function(){clearTimeout(e(this,x)),clearTimeout(e(this,y)),a(this,x,null),a(this,y,null)},S=function(t){a(this,p,t),this.dispatchEvent(new Event("change"))},et=function(){let t=e(this,c);t.addEventListener("playing",()=>{e(this,b)&&(r(this,n,L).call(this),a(this,m,!0),a(this,g,0),r(this,n,S).call(this,"playing"),r(this,n,Y).call(this,15e3))});for(let o of["waiting","stalled"])t.addEventListener(o,()=>{e(this,p)==="playing"&&r(this,n,Y).call(this,15e3)});t.addEventListener("timeupdate",()=>{e(this,p)!=="playing"||t.currentTime<=e(this,M)||(a(this,M,t.currentTime),clearTimeout(e(this,y)))}),t.addEventListener("pause",()=>{!e(this,b)||!t.paused||t.ended||t.error&&e(this,p)==="playing"||(e(this,m)&&!t.error?r(this,n,$).call(this):this.stop())}),t.addEventListener("play",()=>{e(this,p)==="paused"&&!t.paused&&r(this,n,tt).call(this)}),t.addEventListener("ended",()=>r(this,n,U).call(this)),t.addEventListener("error",()=>r(this,n,U).call(this))};function ut(i){try{let s=new URL(i),t=s.pathname.match(/^\/stream\/(.+)$/);return t?`${s.origin}/json/stream/${t[1]}`:null}catch{return null}}function it(i,s){let t=ut(i);if(!t)return()=>{};let o=!1,h=null;async function d(){try{let _=await fetch(t),O=_.ok?await _.json():null;O&&!o&&s({track:O.nowplaying||"",cover:O.coverart||""})}catch{}o||(h=setTimeout(d,15e3))}return d(),()=>{o=!0,clearTimeout(h)}}var st=`
:host {
  --lap-accent: #4c365a;
  --lap-bg: #fff;
  --lap-thumb-bg: #f0f0f5;
  --lap-text: #1a1a1a;
  --lap-muted: #666680;
  --lap-live: var(--lap-accent);
  --lap-radius: 12px;
  display: block;
  color: var(--lap-text);
  font-family: inherit;
}
:host([hidden]) { display: none; }
:host([theme="dark"]) {
  --lap-bg: #1e1e35;
  --lap-thumb-bg: #16162a;
  --lap-text: #fff;
  --lap-muted: #a0a0c0;
  --lap-live: var(--lap-text);
}
*, *::before, *::after { box-sizing: border-box; }
.player {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: var(--lap-radius);
  background: var(--lap-bg);
}
.thumb {
  flex: none;
  width: 64px;
  height: 64px;
  overflow: hidden;
  border-radius: 8px;
  background: var(--lap-thumb-bg);
}
img { display: block; width: 100%; height: 100%; object-fit: cover; }
.thumb[hidden] { display: none; }
.info { flex: 1; min-width: 0; line-height: 1.4; }
.name, .track { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.name { font-size: 15px; font-weight: 600; }
.status { font-size: 12px; color: var(--lap-muted); }
.status.live { font-weight: 600; color: var(--lap-live); }
.track { font-size: 12px; }
.track:empty { display: none; }
button {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--lap-accent);
  color: #fff;
  cursor: pointer;
}
button:hover { filter: brightness(1.15); }
button:focus-visible { outline: 2px solid var(--lap-text); outline-offset: 2px; }
svg { width: 24px; height: 24px; fill: currentColor; }
.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 3s; } }
`;var ft='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',mt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>',gt='<span class="spinner"></span>',vt={idle:"Detenido",loading:"Conectando…",playing:"En vivo",reconnecting:"Reconectando…",paused:"En pausa",error:"No se pudo conectar"},bt="Sin conexión. Seguimos intentando…",Tt=6;function j(i){try{let{protocol:s,href:t}=new URL(i);return s==="http:"||s==="https:"?t:""}catch{return""}}var u,f,E,v,D,F,N=class extends HTMLElement{constructor(){super();l(this,v);l(this,u,new R);l(this,f);l(this,E,null);let t=this.attachShadow({mode:"open"});t.innerHTML=`<style>${st}</style>
      <div class="player" part="player">
        <div class="thumb" hidden><img alt=""></div>
        <div class="info">
          <div class="name"></div>
          <div class="status" role="status"></div>
          <div class="track"></div>
        </div>
        <button type="button" part="button"></button>
      </div>`,a(this,f,Object.fromEntries([".thumb","img",".name",".status",".track","button"].map(o=>[o.replace(".",""),t.querySelector(o)]))),e(this,f).img.addEventListener("error",()=>e(this,f).thumb.hidden=!0),e(this,f).button.addEventListener("click",()=>this.toggle()),e(this,u).addEventListener("change",()=>r(this,v,F).call(this)),r(this,v,F).call(this)}disconnectedCallback(){e(this,u).stop()}attributeChangedCallback(t,o,h){o!==h&&(t==="stream-url"&&(e(this,u).active||e(this,u).state==="paused")&&e(this,u).stop(),t==="station-name"&&r(this,v,F).call(this),t==="station-image"&&r(this,v,D).call(this,h),t==="accent-color"&&this.style.setProperty("--lap-accent",h))}toggle(){e(this,u).toggle(j(this.getAttribute("stream-url")))}};u=new WeakMap,f=new WeakMap,E=new WeakMap,v=new WeakSet,D=function(t){let{thumb:o,img:h}=e(this,f),d=j(t);h.getAttribute("src")!==d&&(o.hidden=!d,d?h.src=d:h.removeAttribute("src"))},F=function(){let{name:t,status:o,button:h}=e(this,f),{state:d,active:_,attempts:O}=e(this,u),H=this.getAttribute("station-name")||"Radio";t.textContent=H,o.textContent=d==="reconnecting"&&O>=Tt?bt:vt[d],o.classList.toggle("live",d==="playing"),h.innerHTML=d==="playing"?mt:_?gt:ft,h.setAttribute("aria-label",`${_?"Detener":"Reproducir"} ${H}`),_&&!e(this,E)?a(this,E,it(e(this,u).url,({track:rt,cover:G})=>{e(this,f).track.textContent=rt,j(G)&&r(this,v,D).call(this,G)})):!_&&e(this,E)&&(e(this,E).call(this),a(this,E,null),e(this,f).track.textContent="",r(this,v,D).call(this,this.getAttribute("station-image")))},X(N,"observedAttributes",["stream-url","station-name","station-image","accent-color"]);var nt=(i,s)=>{customElements.get(i)||customElements.define(i,s)};nt("tecnosoul-radio-player",N);nt("live-audio-player",class extends N{});})();
