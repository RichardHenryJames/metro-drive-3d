(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var a;{let e=a||={};e.Unimplemented=`UNIMPLEMENTED`,e.Unavailable=`UNAVAILABLE`}var ii=class extends Error{constructor(e,t,n){super(e),this.message=e,this.code=t,this.data=n}},tc=e=>e?.androidBridge?`android`:e?.webkit?.messageHandlers?.bridge?`ios`:`web`,nd=e=>{let t=e.CapacitorCustomPlatform||null,n=e.Capacitor||{},r=n.Plugins=n.Plugins||{},i=()=>t===null?tc(e):t.name,o=()=>i()!==`web`,s=e=>!!(u.get(e)?.platforms.has(i())||c(e)),c=e=>n.PluginHeaders?.find(t=>t.name===e),l=t=>e.console.error(t),u=new Map;return n.convertFileSrc||=e=>e,n.getPlatform=i,n.handleError=l,n.isNativePlatform=o,n.isPluginAvailable=s,n.registerPlugin=(e,o={})=>{let s=u.get(e);if(s)return console.warn(`Capacitor plugin "${e}" already registered. Cannot register plugins twice.`),s.proxy;let l=i(),d=c(e),f,p=async()=>(!f&&l in o?f=f=typeof o[l]==`function`?await o[l]():o[l]:t!==null&&!f&&`web`in o&&(f=f=typeof o.web==`function`?await o.web():o.web),f),m=(t,r)=>{if(d){let i=d?.methods.find(e=>r===e.name);if(i)return i.rtype===`promise`?t=>n.nativePromise(e,r.toString(),t):(t,i)=>n.nativeCallback(e,r.toString(),t,i);if(t)return t[r]?.bind(t)}else if(t)return t[r]?.bind(t);else throw new ii(`"${e}" plugin is not implemented on ${l}`,a.Unimplemented)},h=t=>{let n,r=(...r)=>{let i=p().then(i=>{let o=m(i,t);if(o){let e=o(...r);return n=e?.remove,e}throw new ii(`"${e}.${t}()" is not implemented on ${l}`,a.Unimplemented)});return t===`addListener`&&(i.remove=async()=>n()),i};return r.toString=()=>`${t.toString()}() { [capacitor code] }`,Object.defineProperty(r,"name",{value:t,writable:!1,configurable:!1}),r},g=h(`addListener`),_=h(`removeListener`),v=(e,t)=>{let n=g({eventName:e},t).then(e=>e),r=async()=>{let t=await n;await _({eventName:e,callbackId:t})},i=new Promise(e=>n.then(()=>e({remove:r})));return i.remove=async()=>{console.warn(`Using addListener() without 'await' is deprecated.`),await r()},i},y=new Proxy({},{get(e,t){switch(t){case`$$typeof`:return;case`toJSON`:return()=>({});case`addListener`:return d?v:g;case`removeListener`:return _;default:return h(t)}}});return r[e]=y,u.set(e,{name:e,proxy:y,platforms:new Set([...Object.keys(o),...d?[l]:[]])}),y},n.Exception=ii,n.DEBUG=!!n.DEBUG,n.isLoggingEnabled=!!n.isLoggingEnabled,n},i=(e=>e.Capacitor=nd(e))(typeof globalThis<`u`?globalThis:typeof self<`u`?self:typeof window<`u`?window:typeof global<`u`?global:{}),e=i.registerPlugin,o=class{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let n=!1;this.listeners[e]||(this.listeners[e]=[],n=!0),this.listeners[e].push(t);let r=this.windowListeners[e];return r&&!r.registered&&this.addWindowListener(r),n&&this.sendRetainedArgumentsForEvent(e),Promise.resolve({remove:async()=>this.removeListener(e,t)})}async removeAllListeners(){this.listeners={};for(let e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,n){let r=this.listeners[e];if(r)r.forEach(e=>e(t));else if(n){let n=this.retainedEventArguments[e];(n||=[]).push(t),this.retainedEventArguments[e]=n}}hasListeners(e){return!!this.listeners[e]?.length}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:e=>{this.notifyListeners(t,e)}}}unimplemented(e=`not implemented`){return new i.Exception(e,a.Unimplemented)}unavailable(e=`not available`){return new i.Exception(e,a.Unavailable)}async removeListener(e,t){let n=this.listeners[e];if(!n)return;let r=n.indexOf(t);r!==-1&&this.listeners[e].splice(r,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){let t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(t=>{this.notifyListeners(e,t)}))}},s=e=>encodeURIComponent(e).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),c=e=>e.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent),l=class extends o{async getCookies(){let e=document.cookie,t={};return e.split(`;`).forEach(e=>{if(e.length<=0)return;let[n,r]=e.replace(/=/,`CAP_COOKIE`).split(`CAP_COOKIE`);n=c(n).trim(),r=c(r).trim(),t[n]=r}),t}async setCookie(e){try{let t=s(e.key),n=s(e.value),r=e.expires?`; expires=${e.expires.replace(`expires=`,``)}`:``,i=(e.path||`/`).replace(`path=`,``),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:``;document.cookie=`${t}=${n||``}${r}; path=${i}; ${a};`}catch(e){return Promise.reject(e)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(e){return Promise.reject(e)}}async clearCookies(){try{let e=document.cookie.split(`;`)||[];for(let t of e)document.cookie=t.replace(/^ +/,``).replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}};e(`CapacitorCookies`,{web:()=>new l});var u=async e=>new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{let e=r.result;t(e.indexOf(`,`)>=0?e.split(`,`)[1]:e)},r.onerror=e=>n(e),r.readAsDataURL(e)}),d=(e={})=>{let t=Object.keys(e);return Object.keys(e).map(e=>e.toLocaleLowerCase()).reduce((n,r,i)=>(n[r]=e[t[i]],n),{})},f=(e,t=!0)=>e?Object.entries(e).reduce((e,n)=>{let[r,i]=n,a,o;return Array.isArray(i)?(o=``,i.forEach(e=>{a=t?encodeURIComponent(e):e,o+=`${r}=${a}&`}),o.slice(0,-1)):(a=t?encodeURIComponent(i):i,o=`${r}=${a}`),`${e}&${o}`},``).substr(1):null,p=(e,t={})=>{let n=Object.assign({method:e.method||`GET`,headers:e.headers},t),r=d(e.headers)[`content-type`]||``;if(typeof e.data==`string`)n.body=e.data;else if(r.includes(`application/x-www-form-urlencoded`)){let t=new URLSearchParams;for(let[n,r]of Object.entries(e.data||{}))t.set(n,r);n.body=t.toString()}else if(r.includes(`multipart/form-data`)||e.data instanceof FormData){let t=new FormData;if(e.data instanceof FormData)e.data.forEach((e,n)=>{t.append(n,e)});else for(let n of Object.keys(e.data))t.append(n,e.data[n]);n.body=t;let r=new Headers(n.headers);r.delete(`content-type`),n.headers=r}else(r.includes(`application/json`)||typeof e.data==`object`)&&(n.body=JSON.stringify(e.data));return n},m=class extends o{async request(e){let t=p(e,e.webFetchExtra),n=f(e.params,e.shouldEncodeUrlParams),r=n?`${e.url}?${n}`:e.url,i=await fetch(r,t),a=i.headers.get(`content-type`)||``,{responseType:o=`text`}=i.ok?e:{},s,c;switch(a.includes(`application/json`)&&(o=`json`),o){case`arraybuffer`:case`blob`:c=await i.blob(),s=await u(c);break;case`json`:s=await i.json();break;default:s=await i.text()}let l={};return i.headers.forEach((e,t)=>{l[t]=e}),{data:s,headers:l,status:i.status,url:i.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:`GET`}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:`POST`}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:`PUT`}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:`PATCH`}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:`DELETE`}))}};e(`CapacitorHttp`,{web:()=>new m});var h;{let e=h||={};e.Dark=`DARK`,e.Light=`LIGHT`,e.Default=`DEFAULT`}var g;{let e=g||={};e.StatusBar=`StatusBar`,e.NavigationBar=`NavigationBar`}var _=class extends o{async setStyle(){this.unavailable(`not available for web`)}async getStyle(){throw this.unavailable(`not available for web`)}async setAnimation(){this.unavailable(`not available for web`)}async show(){this.unavailable(`not available for web`)}async hide(){this.unavailable(`not available for web`)}};e(`SystemBars`,{web:()=>new _});var v=`modulepreload`,y={},b={},x=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},S=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return x(y,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?b[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:v,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete b[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(b[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},C=(e,t,n)=>S(e,t,n).then(e=>e?.()),w=e(`App`,{web:()=>C(()=>import(`./web-BvmO0fik.js`).then(e=>()=>new e.AppWeb),[],import.meta.url)}),T=`attached`,E=1e3,D=1001,O=1002,k=1003,A=1004,j=1005,M=1006,N=1007,ee=1008,te=1009,ne=1010,re=1011,ie=1012,ae=1013,oe=1014,se=1015,ce=1016,le=1017,ue=1018,de=1020,fe=35902,pe=35899,me=1021,he=1022,ge=1023,_e=1026,ve=1027,ye=1028,be=1029,xe=1030,Se=1031,Ce=1033,we=33776,Te=33777,Ee=33778,et=33779,tt=35840,nt=35841,rt=35842,it=35843,at=36196,ot=37492,st=37496,ct=37488,lt=37489,ut=37490,dt=37491,P=37808,ft=37809,pt=37810,mt=37811,F=37812,ht=37813,I=37814,L=37815,gt=37816,_t=37817,vt=37818,yt=37819,bt=37820,xt=37821,St=36492,Ct=36494,wt=36495,Tt=36283,Et=36284,en=36285,tn=36286,nn=2300,rn=2301,an=2302,on=2303,sn=2400,cn=2401,ln=2402,un=2500,dn=3200,fn=`srgb`,pn=`srgb-linear`,mn=`linear`,hn=`srgb`,gn=7680,_n=35044,vn=2e3;function yn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var bn={};function xn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Sn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=Sn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=Sn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Cn(...e){let t=e.join(` `);t in bn||(bn[t]=!0,R(...e))}var wn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Tn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},En=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),er=1234567,tr=Math.PI/180,nr=180/Math.PI;function rr(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(En[e&255]+En[e>>8&255]+En[e>>16&255]+En[e>>24&255]+`-`+En[t&255]+En[t>>8&255]+`-`+En[t>>16&15|64]+En[t>>24&255]+`-`+En[n&63|128]+En[n>>8&255]+`-`+En[n>>16&255]+En[n>>24&255]+En[r&255]+En[r>>8&255]+En[r>>16&255]+En[r>>24&255]).toLowerCase()}function B(e,t,n){return Math.max(t,Math.min(n,e))}function ir(e,t){return(e%t+t)%t}function ar(e,t,n){return(1-n)*e+n*t}function or(e){return 2**Math.floor(Math.log2(e))}function sr(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function cr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=sr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function lr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=sr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var ur={DEG2RAD:tr,RAD2DEG:nr,generateUUID:rr,clamp:B,euclideanModulo:ir,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:ar,damp:function(e,t,n,r){return ar(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(ir(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(er=e);let t=er+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*tr},radToDeg:function(e){return e*nr},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:or,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:R(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:lr,denormalize:cr},V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},dr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(B(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fr.copy(this).projectOnVector(e),this.sub(fr)}reflect(e){return this.sub(fr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fr=new H,pr=new dr,U=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Cn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(mr.makeScale(e,t)),this}rotate(e){return Cn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(mr.makeRotation(-e)),this}translate(e,t){return Cn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(mr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},mr=new U,hr=new U().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gr=new U().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),W=function(){let e={enabled:!0,workingColorSpace:pn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_r(e.r),e.g=_r(e.g),e.b=_r(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vr(e.r),e.g=vr(e.g),e.b=vr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?mn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[pn]:{primaries:t,whitePoint:r,transfer:mn,toXYZ:hr,fromXYZ:gr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:fn},outputColorSpaceConfig:{drawingBufferColorSpace:fn}},[fn]:{primaries:t,whitePoint:r,transfer:hn,toXYZ:hr,fromXYZ:gr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:fn}}}),e}();function _r(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yr,br=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yr===void 0&&(yr=yn(`canvas`)),yr.width=e.width,yr.height=e.height;let t=yr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=yn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_r(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_r(t[e]/255)*255):t[e]=_r(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xr=0,Sr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xr++}),this.uuid=rr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cr(r[t].image)):e.push(Cr(r[t]))}else e=Cr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?br.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var wr=0,Tr=new H,Er=class e extends Tn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=D,i=D,a=M,o=ee,s=ge,c=te,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wr++}),this.uuid=rr(),this.name=``,this.source=new Sr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tr).x}get height(){return this.source.getSize(Tr).y}get depth(){return this.source.getSize(Tr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case E:e.x-=Math.floor(e.x);break;case D:e.x=e.x<0?0:1;break;case O:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case E:e.y-=Math.floor(e.y);break;case D:e.y=e.y<0?0:1;break;case O:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Er.DEFAULT_IMAGE=null,Er.DEFAULT_MAPPING=300,Er.DEFAULT_ANISOTROPY=1;var ei=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=B(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this.w=B(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this.w=B(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ti=class extends Tn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:M,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ei(0,0,e,t),this.scissorTest=!1,this.viewport=new ei(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Er({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:M,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ni=class extends ti{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ri=class extends Er{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=k,this.minFilter=k,this.wrapR=D,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},t=class extends Er{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=k,this.minFilter=k,this.wrapR=D,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},G=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ai.setFromMatrixColumn(e,0).length(),i=1/ai.setFromMatrixColumn(e,1).length(),a=1/ai.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(si,e,ci)}lookAt(e,t,n){let r=this.elements;return di.subVectors(e,t),di.lengthSq()===0&&(di.z=1),di.normalize(),li.crossVectors(n,di),li.lengthSq()===0&&(Math.abs(n.z)===1?di.x+=1e-4:di.z+=1e-4,di.normalize(),li.crossVectors(n,di)),li.normalize(),ui.crossVectors(di,li),r[0]=li.x,r[4]=ui.x,r[8]=di.x,r[1]=li.y,r[5]=ui.y,r[9]=di.y,r[2]=li.z,r[6]=ui.z,r[10]=di.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ai.set(r[0],r[1],r[2]).length(),o=ai.set(r[4],r[5],r[6]).length(),s=ai.set(r[8],r[9],r[10]).length();i<0&&(a=-a),oi.copy(this);let c=1/a,l=1/o,u=1/s;return oi.elements[0]*=c,oi.elements[1]*=c,oi.elements[2]*=c,oi.elements[4]*=l,oi.elements[5]*=l,oi.elements[6]*=l,oi.elements[8]*=u,oi.elements[9]*=u,oi.elements[10]*=u,t.setFromRotationMatrix(oi),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=vn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=vn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ai=new H,oi=new G,si=new H(0,0,0),ci=new H(1,1,1),li=new H,ui=new H,di=new H,fi=new G,pi=new dr,mi=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(B(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-B(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(B(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-B(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(B(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-B(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fi.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fi,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pi.setFromEuler(this),this.setFromQuaternion(pi,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mi.DEFAULT_ORDER=`XYZ`;var hi=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},gi=0,_i=new H,vi=new dr,yi=new G,bi=new H,xi=new H,Si=new H,Ci=new dr,wi=new H(1,0,0),Ti=new H(0,1,0),Ei=new H(0,0,1),ea={type:`added`},ta={type:`removed`},na={type:`childadded`,child:null},ra={type:`childremoved`,child:null},ia=!0,aa=!0,oa=class e extends Tn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gi++}),this.uuid=rr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new mi,r=new dr,i=new H(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new G},normalMatrix:{value:new U}}),this.matrix=new G,this.matrixWorld=new G,this.matrixAutoUpdate=ia,this.matrixWorldAutoUpdate=aa,this.matrixWorldNeedsUpdate=!1,this.layers=new hi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.multiply(vi),this}rotateOnWorldAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.premultiply(vi),this}rotateX(e){return this.rotateOnAxis(wi,e)}rotateY(e){return this.rotateOnAxis(Ti,e)}rotateZ(e){return this.rotateOnAxis(Ei,e)}translateOnAxis(e,t){return _i.copy(e).applyQuaternion(this.quaternion),this.position.add(_i.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wi,e)}translateY(e){return this.translateOnAxis(Ti,e)}translateZ(e){return this.translateOnAxis(Ei,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?bi.copy(e):bi.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yi.lookAt(xi,bi,this.up):yi.lookAt(bi,xi,this.up),this.quaternion.setFromRotationMatrix(yi),r&&(yi.extractRotation(r.matrixWorld),vi.setFromRotationMatrix(yi),this.quaternion.premultiply(vi.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?z(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ea),na.child=e,this.dispatchEvent(na),na.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ta),ra.child=e,this.dispatchEvent(ra),ra.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yi.multiply(e.parent.matrixWorld)),e.applyMatrix4(yi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ea),na.child=e,this.dispatchEvent(na),na.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,e,Si),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,Ci,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Cn(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ia}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Cn(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ia=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Cn(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),aa}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Cn(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),aa=e}};oa.DEFAULT_UP=new H(0,1,0);var sa=class extends oa{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ca={type:`move`},la=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new sa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new sa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new sa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ca)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new sa;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ua={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},da={h:0,s:0,l:0},fa={h:0,s:0,l:0};function pa(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=fn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,W.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=W.workingColorSpace){return this.r=e,this.g=t,this.b=n,W.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=W.workingColorSpace){if(e=ir(e,1),t=B(t,0,1),n=B(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=pa(i,r,e+1/3),this.g=pa(i,r,e),this.b=pa(i,r,e-1/3)}return W.colorSpaceToWorking(this,r),this}setStyle(e,t=fn){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=fn){let n=ua[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_r(e.r),this.g=_r(e.g),this.b=_r(e.b),this}copyLinearToSRGB(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=fn){return W.workingToColorSpace(ma.copy(this),e),Math.round(B(ma.r*255,0,255))*65536+Math.round(B(ma.g*255,0,255))*256+Math.round(B(ma.b*255,0,255))}getHexString(e=fn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=W.workingColorSpace){W.workingToColorSpace(ma.copy(this),t);let n=ma.r,r=ma.g,i=ma.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=W.workingColorSpace){return W.workingToColorSpace(ma.copy(this),t),e.r=ma.r,e.g=ma.g,e.b=ma.b,e}getStyle(e=fn){W.workingToColorSpace(ma.copy(this),e);let t=ma.r,n=ma.g,r=ma.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(da),this.setHSL(da.h+e,da.s+t,da.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(da),e.getHSL(fa),da.s===0&&(da.h=fa.h),fa.s===0&&(fa.h=da.h);let n=ar(da.h,fa.h,t),r=ar(da.s,fa.s,t),i=ar(da.l,fa.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ma=new K;K.NAMES=ua;var ha=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new K(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ga=class extends oa{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mi,this.environmentIntensity=1,this.environmentRotation=new mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_a=new H,va=new H,ya=new H,ba=new H,xa=new H,Sa=new H,Ca=new H,wa=new H,Ta=new H,Ea=new H,eo=new ei,to=new ei,no=new ei,ro=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),_a.subVectors(e,t),r.cross(_a);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){_a.subVectors(r,t),va.subVectors(n,t),ya.subVectors(e,t);let a=_a.dot(_a),o=_a.dot(va),s=_a.dot(ya),c=va.dot(va),l=va.dot(ya),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ba)!==null&&ba.x>=0&&ba.y>=0&&ba.x+ba.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ba)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ba.x),s.addScaledVector(a,ba.y),s.addScaledVector(o,ba.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return eo.setScalar(0),to.setScalar(0),no.setScalar(0),eo.fromBufferAttribute(e,t),to.fromBufferAttribute(e,n),no.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(eo,i.x),a.addScaledVector(to,i.y),a.addScaledVector(no,i.z),a}static isFrontFacing(e,t,n,r){return _a.subVectors(n,t),va.subVectors(e,t),_a.cross(va).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _a.subVectors(this.c,this.b),va.subVectors(this.a,this.b),_a.cross(va).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;xa.subVectors(r,n),Sa.subVectors(i,n),wa.subVectors(e,n);let s=xa.dot(wa),c=Sa.dot(wa);if(s<=0&&c<=0)return t.copy(n);Ta.subVectors(e,r);let l=xa.dot(Ta),u=Sa.dot(Ta);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(xa,a);Ea.subVectors(e,i);let f=xa.dot(Ea),p=Sa.dot(Ea);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Sa,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ca.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ca,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(xa,a).addScaledVector(Sa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},io=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(oo.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(oo.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=oo.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,oo):oo.fromBufferAttribute(r,t),oo.applyMatrix4(e.matrixWorld),this.expandByPoint(oo);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),so.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),so.copy(e.boundingBox)),so.applyMatrix4(e.matrixWorld),this.union(so)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,oo),oo.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ho),go.subVectors(this.max,ho),co.subVectors(e.a,ho),lo.subVectors(e.b,ho),uo.subVectors(e.c,ho),!bo(yo,co,lo,uo,go)))return!1;fo.subVectors(lo,co),po.subVectors(uo,lo),mo.subVectors(co,uo);let t=[0,-fo.z,fo.y,0,-po.z,po.y,0,-mo.z,mo.y,fo.z,0,-fo.x,po.z,0,-po.x,mo.z,0,-mo.x,-fo.y,fo.x,0,-po.y,po.x,0,-mo.y,mo.x,0];return bo(t,co,lo,uo,go)?(_o.crossVectors(fo,po),t=[_o.x,_o.y,_o.z],bo(t,co,lo,uo,go)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,oo).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(oo).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ao[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ao[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ao[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ao[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ao[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ao[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ao[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ao[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ao)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ao=[new H,new H,new H,new H,new H,new H,new H,new H],oo=new H,so=new io,co=new H,lo=new H,uo=new H,fo=new H,po=new H,mo=new H,ho=new H,go=new H,_o=new H,vo=new H,yo=[1,0,0,0,1,0,0,0,1];function bo(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){vo.fromArray(e,a);let o=i.x*Math.abs(vo.x)+i.y*Math.abs(vo.y)+i.z*Math.abs(vo.z),s=t.dot(vo),c=n.dot(vo),l=r.dot(vo);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xo=new H,So=new V,Co=0,wo=class extends Tn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Co++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=_n,this.updateRanges=[],this.gpuType=se,this.version=0,this._normalizationScale=e===void 0?void 0:sr(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)So.fromBufferAttribute(this,t),So.applyMatrix3(e),this.setXY(t,So.x,So.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyMatrix3(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyMatrix4(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyNormalMatrix(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.transformDirection(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?cr(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?lr(e,this.array):Math.round(e*t)}},To=class extends wo{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Eo=class extends wo{constructor(e,t,n){super(new Uint32Array(e),t,n)}},q=class extends wo{constructor(e,t,n){super(new Float32Array(e),t,n)}},es=new io,ts=new H,ns=new H,rs=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?es.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ts.subVectors(e,this.center);let t=ts.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ts,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ns.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ts.copy(e.center).add(ns)),this.expandByPoint(ts.copy(e.center).sub(ns)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},is=0,as=new G,os=new oa,ss=new H,cs=new io,ls=new io,us=new H,ds=new H,fs=new H,ps=class e extends Tn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:is++}),this.uuid=rr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?Eo:To)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new U().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return as.makeRotationFromQuaternion(e),this.applyMatrix4(as),this}rotateX(e){return as.makeRotationX(e),this.applyMatrix4(as),this}rotateY(e){return as.makeRotationY(e),this.applyMatrix4(as),this}rotateZ(e){return as.makeRotationZ(e),this.applyMatrix4(as),this}translate(e,t,n){return as.makeTranslation(e,t,n),this.applyMatrix4(as),this}scale(e,t,n){return as.makeScale(e,t,n),this.applyMatrix4(as),this}lookAt(e){return os.lookAt(e),os.updateMatrix(),this.applyMatrix4(os.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new q(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new io);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];cs.setFromBufferAttribute(n),this.morphTargetsRelative?(ds.addVectors(this.boundingBox.min,cs.min),fs.addVectors(this.boundingBox.max,cs.max),this.boundingBox.expandByPoint(ds),this.boundingBox.expandByPoint(fs)):(this.boundingBox.expandByPoint(cs.min),this.boundingBox.expandByPoint(cs.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new rs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(cs.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ls.setFromBufferAttribute(n),this.morphTargetsRelative?(ds.addVectors(cs.min,ls.min),fs.addVectors(cs.max,ls.max),cs.expandByPoint(ds),cs.expandByPoint(fs)):(cs.expandByPoint(ls.min),cs.expandByPoint(ls.max))}cs.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)us.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(us));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)us.fromBufferAttribute(a,t),o&&(ss.fromBufferAttribute(e,t),us.add(ss)),r=Math.max(r,n.distanceToSquared(us))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wo(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wo(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)us.fromBufferAttribute(e,t),us.normalize(),e.setXYZ(t,us.x,us.y,us.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wo(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ms=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=_n,this.updateRanges=[],this.version=0,this.uuid=rr()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=hs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=hs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function hs(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=rr()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var gs=new H,_s=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:sr(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)gs.fromBufferAttribute(this,t),gs.applyMatrix4(e),this.setXYZ(t,gs.x,gs.y,gs.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gs.fromBufferAttribute(this,t),gs.applyNormalMatrix(e),this.setXYZ(t,gs.x,gs.y,gs.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gs.fromBufferAttribute(this,t),gs.transformDirection(e),this.setXYZ(t,gs.x,gs.y,gs.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){xn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new wo(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){xn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?cr(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?lr(e,this.data.array):Math.round(e*t)}},vs=new H,ys=new H,bs=new U,xs=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=vs.subVectors(n,t).cross(ys.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(vs),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||bs.getNormalMatrix(e),r=this.coplanarPoint(vs).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ss=0,Cs=class extends Tn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ss++}),this.uuid=rr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gn,this.stencilZFail=gn,this.stencilZPass=gn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new xs().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ws=new H,Ts=new H,Es=new H,ec=new H,n=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ws)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ws.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ws.copy(this.origin).addScaledVector(this.direction,t),ws.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Ts.copy(e).add(t).multiplyScalar(.5),Es.copy(t).sub(e).normalize(),ec.copy(this.origin).sub(Ts);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Es),o=ec.dot(this.direction),s=-ec.dot(Es),c=ec.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Ts).addScaledVector(Es,d),f}intersectSphere(e,t){if(e.radius<0)return null;ws.subVectors(e.center,this.origin);let n=ws.dot(this.direction),r=ws.dot(ws)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ws)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,te=C/w,ne=1/w,re=T-ee*D,ie=E-te*D,ae=O-ee*A,oe=k-te*A,se=j-ee*N,ce=M-te*N,le=se*oe-ce*ae,ue=re*ce-ie*se,de=ae*ie-oe*re;if(r){if(le<0||ue<0||de<0)return null}else if((le<0||ue<0||de<0)&&(le>0||ue>0||de>0))return null;let fe=le+ue+de;if(fe===0)return null;let pe=ne*(le*D+ue*A+de*N);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nc=class extends Cs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},rc=new G,ic=new n,ac=new rs,oc=new H,sc=new H,cc=new H,lc=new H,uc=new H,dc=new H,fc=new H,pc=new V,mc=new V,hc=new V,gc=new ei,_c=new ei,vc=new H,yc=new H,J=class extends oa{constructor(e=new ps,t=new nc){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){_c.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(gc.fromBufferAttribute(a[e],t),o?_c.addScaledVector(gc,r):_c.addScaledVector(gc.sub(n),r))}n.add(_c)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ac.copy(n.boundingSphere),ac.applyMatrix4(i),ic.copy(e.ray).recast(e.near),ac.containsPoint(ic.origin)===!1&&(ic.intersectSphere(ac,oc)===null||ic.origin.distanceToSquared(oc)>(e.far-e.near)**2)||(rc.copy(i).invert(),ic.copy(e.ray).applyMatrix4(rc),(n.boundingBox===null||ic.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ic)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=bc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=bc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=bc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=bc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function bc(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,sc),e.getVertexAttribute(`position`,c,cc),e.getVertexAttribute(`position`,l,lc);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;yc.copy(s),yc.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(yc);return c<n.near||c>n.far?null:{distance:c,point:yc.clone(),object:e}}(e,t,n,r,sc,cc,lc,vc);if(u){let t=new H;ro.getBarycoord(vc,sc,cc,lc,t),i&&(e.getVertexAttribute(`uv`,s,pc),e.getVertexAttribute(`uv`,c,mc),e.getVertexAttribute(`uv`,l,hc),u.uv=new V().addScaledVector(pc,t.x).addScaledVector(mc,t.y).addScaledVector(hc,t.z)),a&&(e.getVertexAttribute(`uv1`,s,pc),e.getVertexAttribute(`uv1`,c,mc),e.getVertexAttribute(`uv1`,l,hc),u.uv1=new V().addScaledVector(pc,t.x).addScaledVector(mc,t.y).addScaledVector(hc,t.z)),o&&(e.getVertexAttribute(`normal`,s,uc),e.getVertexAttribute(`normal`,c,dc),e.getVertexAttribute(`normal`,l,fc),u.normal=new H().addScaledVector(uc,t.x).addScaledVector(dc,t.y).addScaledVector(fc,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new H,materialIndex:0};ro.getNormal(sc,cc,lc,n.normal),u.face=n,u.barycoord=t}return u}var xc=new ei,Sc=new ei,Cc=new ei,wc=new ei,Tc=new ei,Ec=new H,el=new rs,tl=new G,nl=new n,rl=class extends J{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=T,this.bindMatrix=new G,this.bindMatrixInverse=new G,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new io),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Ec),this.boundingBox.expandByPoint(Ec)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new rs),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Ec),this.boundingSphere.expandByPoint(Ec)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),el.copy(this.boundingSphere),el.applyMatrix4(r),e.ray.intersectsSphere(el)!==!1&&(tl.copy(r).invert(),nl.copy(e.ray).applyMatrix4(tl),this.boundingBox===null||nl.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,nl))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(Tc.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,Tc),n.x=Tc.x,n.y=Tc.y,n.z=Tc.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new ei,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():R(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;Sc.fromBufferAttribute(r.attributes.skinIndex,e),Cc.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(xc.copy(t),t.set(0,0,0,0)):(xc.set(t.x,t.y,t.z,1),t.set(0,0,0)),xc.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=Cc.getComponent(e);if(r!==0){let i=Sc.getComponent(e);wc.copy(xc).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(wc,r)}}return t.isVector4&&(t.w=xc.w),t.applyMatrix4(this.bindMatrixInverse)}},il=class extends oa{constructor(){super(),this.isBone=!0,this.type=`Bone`}},al=class extends Er{constructor(e=null,t=1,n=1,r,i,a,o,s,c=k,l=k,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ol=new G,sl=new G,cl=class e{constructor(e=[],t=[]){this.uuid=rr(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){R(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new G)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new G;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:sl;ol.multiplyMatrices(i,t[r]),ol.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new al(t,e,e,ge,se);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(R(`Skeleton: No bone found with UUID:`,r),i=new il),this.bones.push(i),this.boneInverses.push(new G().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},ll=class extends wo{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ul=new G,dl=new G,fl=[],pl=new io,ml=new G,hl=new J,gl=new rs,_l=class extends J{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ll(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,ml)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new io),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ul),pl.copy(e.boundingBox).applyMatrix4(ul),this.boundingBox.union(pl)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new rs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ul),gl.copy(e.boundingSphere).applyMatrix4(ul),this.boundingSphere.union(gl)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(hl.geometry=this.geometry,hl.material=this.material,hl.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gl.copy(this.boundingSphere),gl.applyMatrix4(n),e.ray.intersectsSphere(gl)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ul),dl.multiplyMatrices(n,ul),hl.matrixWorld=dl,hl.raycast(e,fl);for(let e=0,n=fl.length;e<n;e++){let n=fl[e];n.instanceId=i,n.object=this,t.push(n)}fl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ll(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new al(new Float32Array(r*this.count),r,this.count,ye,se));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},vl=new rs,yl=new V(.5,.5),bl=new H,xl=class{constructor(e=new xs,t=new xs,n=new xs,r=new xs,i=new xs,a=new xs){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=vn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),vl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),vl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(vl)}intersectsSprite(e){return vl.center.set(0,0,0),vl.radius=.7071067811865476+yl.distanceTo(e.center),vl.applyMatrix4(e.matrixWorld),this.intersectsSphere(vl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(bl.x=r.normal.x>0?e.max.x:e.min.x,bl.y=r.normal.y>0?e.max.y:e.min.y,bl.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(bl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Sl=new G,Cl=class e{constructor(){this.coordinateSystem=vn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Sl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new xl),n[e].setFromProjectionMatrix(Sl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new xl),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},wl=class extends Cs{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Tl=new H,El=new H,eu=new G,tu=new n,nu=new rs,ru=new H,iu=new H,au=class extends oa{constructor(e=new ps,t=new wl){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Tl.fromBufferAttribute(t,e-1),El.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Tl.distanceTo(El);e.setAttribute(`lineDistance`,new q(n,1))}else R(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nu.copy(n.boundingSphere),nu.applyMatrix4(r),nu.radius+=i,e.ray.intersectsSphere(nu)===!1)return;eu.copy(r).invert(),tu.copy(e.ray).applyMatrix4(eu);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=ou(this,e,tu,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=ou(this,e,tu,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=ou(this,e,tu,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=ou(this,e,tu,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function ou(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Tl.fromBufferAttribute(s,i),El.fromBufferAttribute(s,a),n.distanceSqToSegment(Tl,El,ru,iu)>r)return;ru.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(ru);if(!(c<t.near||c>t.far))return{distance:c,point:iu.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var su=new H,cu=new H,lu=class extends au{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)su.fromBufferAttribute(t,e),cu.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+su.distanceTo(cu);e.setAttribute(`lineDistance`,new q(n,1))}else R(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},uu=class extends au{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},du=class extends Cs{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},fu=new G,pu=new n,mu=new rs,hu=new H,gu=class extends oa{constructor(e=new ps,t=new du){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mu.copy(n.boundingSphere),mu.applyMatrix4(r),mu.radius+=i,e.ray.intersectsSphere(mu)===!1)return;fu.copy(r).invert(),pu.copy(e.ray).applyMatrix4(fu);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);hu.fromBufferAttribute(l,n),_u(hu,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)hu.fromBufferAttribute(l,a),_u(hu,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function _u(e,t,n,r,i,a,o){let s=pu.distanceSqToPoint(e);if(s<n){let n=new H;pu.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var vu=class extends Er{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},yu=class extends Er{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},bu=class extends Er{constructor(e,t,n=oe,r,i,a,o=k,s=k,c,l=_e,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},xu=class extends bu{constructor(e,t=oe,n=301,r,i,a=k,o=k,s,c=_e){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Su=class extends Er{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Cu=class e extends ps{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},wu=class e extends ps{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new q(a,3)),this.setAttribute(`normal`,new q(o,3)),this.setAttribute(`uv`,new q(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Tu=class e extends ps{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new q(u,3)),this.setAttribute(`normal`,new q(d,3)),this.setAttribute(`uv`,new q(f,2));function _(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Eu=class e extends ps{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new H,r=new H,i=new H;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new H;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new H;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new H,t=new H,n=new H,r=new H,o=new V,s=new V,c=new V;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new q(i,3)),this.setAttribute(`normal`,new q(i.slice(),3)),this.setAttribute(`uv`,new q(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},ed=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){R(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new V:new H);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,r=[],i=[],a=[],o=new H,s=new G;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(B(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(B(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},td=class extends ed{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new V){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},r=class extends td{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function rd(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var id=new H,ad=new H,od=new rd,sd=new rd,cd=new rd,ld=class extends ed{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(ad.subVectors(n[0],n[1]).add(n[0]),s=ad);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(id.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=id),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),od.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),sd.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),cd.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(od.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),sd.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),cd.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(od.calc(o),sd.calc(o),cd.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ud(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function dd(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function fd(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var pd=class extends ed{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(fd(e,n.x,r.x,i.x,a.x),fd(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},md=class extends ed{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(fd(e,n.x,r.x,i.x,a.x),fd(e,n.y,r.y,i.y,a.y),fd(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},hd=class extends ed{constructor(e=new V,t=new V){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new V){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gd=class extends ed{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new H){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},_d=class extends ed{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2;return t.set(dd(e,n.x,r.x,i.x),dd(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vd=class extends ed{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=this.v0,r=this.v1,i=this.v2;return t.set(dd(e,n.x,r.x,i.x),dd(e,n.y,r.y,i.y),dd(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yd=class extends ed{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new V){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(ud(a,o.x,s.x,c.x,l.x),ud(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this}},bd=Object.freeze({__proto__:null,ArcCurve:r,CatmullRomCurve3:ld,CubicBezierCurve:pd,CubicBezierCurve3:md,EllipseCurve:td,LineCurve:hd,LineCurve3:gd,QuadraticBezierCurve:_d,QuadraticBezierCurve3:vd,SplineCurve:yd}),xd=class extends ed{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new bd[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new bd[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Sd=class extends xd{constructor(e){super(),this.type=`Path`,this.currentPoint=new V,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new hd(this.currentPoint.clone(),new V(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new _d(this.currentPoint.clone(),new V(e,t),new V(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new pd(this.currentPoint.clone(),new V(e,t),new V(n,r),new V(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new yd([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new td(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Cd=class extends Sd{constructor(e){super(e),this.uuid=rr(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Sd().fromJSON(n))}return this}};function wd(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Td(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Td(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(uf(o))}i.sort(of);for(let e=0;e<i.length;e++)n=sf(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ef(a,o,n,s,c,l,0),o}function Td(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=xf(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=xf(i/r|0,e[i],e[i+1],a);return a&&hf(a,a.next)&&(Sf(a),a=a.next),a}function Ed(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(hf(n,n.next)||mf(n.prev,n,n.next)===0)){if(Sf(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ef(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=lf(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?nf(e,r,i,a):tf(e))t.push(c.i,e.i,l.i),Sf(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=rf(Ed(e),t),ef(e,t,n,r,i,a,2)):o===2&&af(e,t,n,r,i,a):ef(Ed(e),t,n,r,i,a,1);break}}}function tf(e){let t=e.prev,n=e.next;if(mf(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&ff(r,o,i,s,a,c,p.x,p.y)&&mf(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function nf(e,t,n,r){let i=e.prev,a=e.next;if(mf(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=lf(f,p,t,n,r),_=lf(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&ff(o,l,s,u,c,d,v.x,v.y)&&mf(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&ff(o,l,s,u,c,d,y.x,y.y)&&mf(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&ff(o,l,s,u,c,d,v.x,v.y)&&mf(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&ff(o,l,s,u,c,d,y.x,y.y)&&mf(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function rf(e,t){let n=e;do{let r=n.prev,i=n.next.next;!hf(r,i)&&gf(r,n,n.next,i)&&yf(r,i)&&yf(i,r)&&(t.push(r.i,n.i,i.i),Sf(n),Sf(n.next),n=e=i),n=n.next}while(n!==e);return Ed(n)}function af(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&pf(o,e)){let s=bf(o,e);o=Ed(o,o.next),s=Ed(s,s.next),ef(o,t,n,r,i,a,0),ef(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function of(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function sf(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(hf(e,n))return n;do{if(hf(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&df(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);yf(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&cf(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=bf(n,e);return Ed(r,r.next),Ed(n,n.next)}function cf(e,t){return mf(e.prev,e,t.prev)<0&&mf(t.next,e,e.next)<0}function lf(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function uf(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function df(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function ff(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&df(e,t,n,r,i,a,o,s)}function pf(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&gf(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(yf(e,t)&&yf(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(mf(e.prev,e,t.prev)||mf(e,t.prev,t))||hf(e,t)&&mf(e.prev,e,e.next)>0&&mf(t.prev,t,t.next)>0)}function mf(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function hf(e,t){return e.x===t.x&&e.y===t.y}function gf(e,t,n,r){let i=vf(mf(e,t,n)),a=vf(mf(e,t,r)),o=vf(mf(n,r,e)),s=vf(mf(n,r,t));return!!(i!==a&&o!==s||i===0&&_f(e,n,t)||a===0&&_f(e,r,t)||o===0&&_f(n,e,r)||s===0&&_f(n,t,r))}function _f(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function vf(e){return e>0?1:e<0?-1:0}function yf(e,t){return mf(e.prev,e,e.next)<0?mf(e,t,e.next)>=0&&mf(e,e.prev,t)>=0:mf(e,t,e.prev)<0||mf(e,e.next,t)<0}function bf(e,t){let n=Cf(e.i,e.x,e.y),r=Cf(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function xf(e,t,n,r){let i=Cf(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Sf(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Cf(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var wf=class{static triangulate(e,t,n=2){return wd(e,t,n)}},Tf=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Ef(e),ep(n,e);let a=e.length;t.forEach(Ef);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,ep(n,t[e]);let o=wf.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Ef(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function ep(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var tp=class e extends Eu{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},np=class e extends ps{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},rp=class e extends ps{constructor(e=new Cd([new V(0,.5),new V(-.5,-.5),new V(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new q(r,3)),this.setAttribute(`normal`,new q(i,3)),this.setAttribute(`uv`,new q(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;Tf.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];Tf.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=Tf.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},ip=class e extends ps{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ap(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(sp(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(sp(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function op(e){let t={};for(let n=0;n<e.length;n++){let r=ap(e[n]);for(let e in r)t[e]=r[e]}return t}function sp(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function cp(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:W.workingColorSpace}var lp={clone:ap,merge:op},up=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,fp=class extends Cs{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=up,this.fragmentShader=dp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ap(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new ei().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new G().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},pp=class extends fp{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},mp=class extends Cs{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hp=class extends mp{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new V(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new K(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new K(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new K(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return B(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Cn(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Cn(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},gp=class extends Cs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},_p=class extends Cs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=dn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},vp=class extends Cs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function yp(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function bp(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function xp(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function Sp(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var Cp=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},wp=class extends Cp{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sn,endingEnd:sn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case cn:i=e,o=2*t-n;break;case ln:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case cn:a=e,s=2*n-t;break;case ln:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Tp=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Ep=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},em=class extends Cp{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=rm(n,t,g,y,r);i[p]=tm(x,o,_,b,m)}return i}};function tm(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function nm(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function rm(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=tm(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=nm(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var im=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=yp(t,this.TimeBufferType),this.values=yp(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:yp(e.times,Array),values:yp(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),bp(e.settings)&&(n.settings={inTangents:yp(e.settings.inTangents,Array),outTangents:yp(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ep(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Tp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new wp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new em(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case nn:t=this.InterpolantFactoryMethodDiscrete;break;case rn:t=this.InterpolantFactoryMethodLinear;break;case an:t=this.InterpolantFactoryMethodSmooth;break;case on:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return nn;case this.InterpolantFactoryMethodLinear:return rn;case this.InterpolantFactoryMethodSmooth:return an;case this.InterpolantFactoryMethodBezier:return on}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;bp(this.settings)&&(am(this.settings.inTangents,e),am(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;bp(this.settings)&&(om(this.settings.inTangents,e),om(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===an,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,bp(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function am(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function om(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}im.prototype.ValueTypeName=``,im.prototype.TimeBufferType=Float32Array,im.prototype.ValueBufferType=Float32Array,im.prototype.DefaultInterpolation=rn;var sm=class extends im{constructor(e,t,n){super(e,t,n)}};sm.prototype.ValueTypeName=`bool`,sm.prototype.ValueBufferType=Array,sm.prototype.DefaultInterpolation=nn,sm.prototype.InterpolantFactoryMethodLinear=void 0,sm.prototype.InterpolantFactoryMethodSmooth=void 0;var cm=class extends im{constructor(e,t,n,r){super(e,t,n,r)}};cm.prototype.ValueTypeName=`color`;var lm=class extends im{constructor(e,t,n,r){super(e,t,n,r)}};lm.prototype.ValueTypeName=`number`;var um=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)dr.slerpFlat(i,0,a,c-o,a,c,s);return i}},dm=class extends im{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new um(this.times,this.values,this.getValueSize(),e)}};dm.prototype.ValueTypeName=`quaternion`,dm.prototype.InterpolantFactoryMethodSmooth=void 0;var fm=class extends im{constructor(e,t,n){super(e,t,n)}};fm.prototype.ValueTypeName=`string`,fm.prototype.ValueBufferType=Array,fm.prototype.DefaultInterpolation=nn,fm.prototype.InterpolantFactoryMethodLinear=void 0,fm.prototype.InterpolantFactoryMethodSmooth=void 0;var pm=class extends im{constructor(e,t,n,r){super(e,t,n,r)}};pm.prototype.ValueTypeName=`vector`;var mm=class{constructor(e=``,t=-1,n=[],r=un){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=rr(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(hm(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(im.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=xp(o);o=Sp(o,1,c),s=Sp(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new lm(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function hm(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return lm;case`vector`:case`vector2`:case`vector3`:case`vector4`:return pm;case`color`:return cm;case`quaternion`:return dm;case`bool`:case`boolean`:return sm;case`string`:return fm}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),bp(e.settings)&&(n.settings={inTangents:yp(e.settings.inTangents,Float32Array),outTangents:yp(e.settings.outTangents,Float32Array)}),n}var gm={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(_m(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!_m(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function _m(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var vm=class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},ym=new vm,bm=class{constructor(e){this.manager=e===void 0?ym:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};bm.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var xm={},Sm=class extends Error{constructor(e,t){super(e),this.response=t}},Cm=class extends bm{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=gm.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(xm[e]!==void 0){xm[e].push({onLoad:t,onProgress:n,onError:r});return}xm[e]=[],xm[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&R(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=xm[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new Sm(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{gm.add(`file:${e}`,t);let n=xm[e];delete xm[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=xm[e];if(n===void 0)throw this.manager.itemError(e),t;delete xm[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},wm=new WeakMap,Tm=class extends bm{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=gm.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=wm.get(a);e===void 0&&(e=[],wm.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=yn(`img`);function s(){l(),t&&t(this);let n=wm.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}wm.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),gm.remove(`image:${e}`);let n=wm.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}wm.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),gm.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Em=class extends bm{constructor(e){super(e)}load(e,t,n,r){let i=new Er,a=new Tm(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},eh=class extends oa{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},th=class extends eh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(oa.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},nh=new G,rh=new H,ih=new H,ah=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=te,this.map=null,this.mapPass=null,this.matrix=new G,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xl,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new ei(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;rh.setFromMatrixPosition(e.matrixWorld),t.position.copy(rh),ih.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ih),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){nh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(nh,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(nh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},oh=new H,sh=new dr,ch=new H,lh=class extends oa{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new G,this.projectionMatrix=new G,this.projectionMatrixInverse=new G,this.coordinateSystem=vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(oh,sh,ch),ch.x===1&&ch.y===1&&ch.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oh,sh,ch.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(oh,sh,ch),ch.x===1&&ch.y===1&&ch.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oh,sh,ch.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},uh=new H,dh=new V,fh=new V,ph=class extends lh{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=nr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(tr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return nr*2*Math.atan(Math.tan(tr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){uh.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(uh.x,uh.y).multiplyScalar(-e/uh.z),uh.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(uh.x,uh.y).multiplyScalar(-e/uh.z)}getViewSize(e,t){return this.getViewBounds(e,dh,fh),t.subVectors(fh,dh)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(tr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},mh=class extends ah{constructor(){super(new ph(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=nr*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},hh=class extends eh{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(oa.DEFAULT_UP),this.updateMatrix(),this.target=new oa,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new mh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},gh=class extends ah{constructor(){super(new ph(90,1,.5,500)),this.isPointLightShadow=!0}},_h=class extends eh{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new gh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},vh=class extends lh{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},yh=class extends ah{constructor(){super(new vh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},bh=class extends eh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(oa.DEFAULT_UP),this.updateMatrix(),this.target=new oa,this.shadow=new yh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},xh=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},Sh=new WeakMap,Ch=class extends bm{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&R(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&R(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=gm.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{Sh.has(a)===!0?(r&&r(Sh.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return gm.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),Sh.set(s,t),gm.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});gm.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},wh=-90,Th=1,Eh=class extends oa{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ph(wh,Th,e,t);r.layers=this.layers,this.add(r);let i=new ph(wh,Th,e,t);i.layers=this.layers,this.add(i);let a=new ph(wh,Th,e,t);a.layers=this.layers,this.add(a);let o=new ph(wh,Th,e,t);o.layers=this.layers,this.add(o);let s=new ph(wh,Th,e,t);s.layers=this.layers,this.add(s);let c=new ph(wh,Th,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},eg=class extends ph{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},tg=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=ng.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function ng(){this._document.hidden===!1&&this.reset()}var rg=RegExp(`[\\[\\]\\.:\\/]`,`g`),ig=`[^\\[\\]\\.:\\/]`,ag=`((?:WC+[\\/:])*)`.replace(`WC`,ig),og=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,ig),sg=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,ig),cg=RegExp(`^`+ag+`([^\\[\\]:\\/]+)?`+og+sg+`$`),lg=[`material`,`materials`,`bones`,`map`],ug=[`__proto__`,`constructor`,`prototype`],dg=class{constructor(e,t,n){let r=n||fg.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},fg=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(rg,``)}static parseTrackName(e){let t=cg.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);lg.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(ug.includes(r)||ug.includes(n.objectIndex)||ug.includes(i)||ug.includes(a)){z(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){z(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){z(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function pg(e,t,n,r){let i=function(e){switch(e){case te:case ne:return{byteLength:1,components:1};case ie:case re:case ce:return{byteLength:2,components:1};case le:case ue:return{byteLength:2,components:4};case oe:case ae:case se:return{byteLength:4,components:1};case fe:case pe:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case me:return e*t;case ye:case be:return e*t/i.components*i.byteLength;case xe:case Se:return e*t*2/i.components*i.byteLength;case he:return e*t*3/i.components*i.byteLength;case ge:case Ce:return e*t*4/i.components*i.byteLength;case we:case Te:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ee:case et:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case nt:case it:return Math.max(e,16)*Math.max(t,8)/4;case tt:case rt:return Math.max(e,8)*Math.max(t,8)/2;case at:case ot:case ct:case lt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case st:case ut:case dt:case P:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ft:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case pt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case mt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case F:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ht:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case I:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case L:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case gt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case _t:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case vt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case yt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case bt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case xt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case St:case Ct:case wt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Tt:case Et:return Math.ceil(e/4)*Math.ceil(t/4)*8;case en:case tn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}fg.Composite=dg,fg.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},fg.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},fg.prototype.GetterByBindingType=[fg.prototype._getValue_direct,fg.prototype._getValue_array,fg.prototype._getValue_arrayElement,fg.prototype._getValue_toArray],fg.prototype.SetterByBindingTypeAndVersioning=[[fg.prototype._setValue_direct,fg.prototype._setValue_direct_setNeedsUpdate,fg.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fg.prototype._setValue_array,fg.prototype._setValue_array_setNeedsUpdate,fg.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fg.prototype._setValue_arrayElement,fg.prototype._setValue_arrayElement_setNeedsUpdate,fg.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fg.prototype._setValue_fromArray,fg.prototype._setValue_fromArray_setNeedsUpdate,fg.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function mg(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function hg(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var Y={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},gg=class extends ni{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new vu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Cu(5,5,5),i=new fp({name:`CubemapFromEquirect`,uniforms:ap(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new J(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=M),new Eh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},_g=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Eh(1,10,null),this._boxMesh=new J(new Cu(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=xg(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bg(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xg(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bg(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function vg(e,t,n){return new gg(e,{minFilter:ee,generateMipmaps:t,type:ce,colorSpace:pn,depthBuffer:n})}function yg(e,t,n){return new fp({name:e,uniforms:t,vertexShader:Y.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function bg(e){return yg(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function xg(e){return yg(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Sg=256,Cg=256,wg=512,Tg=class{constructor(e){this._cubeMapGenerator=new _g(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(or(6/i),16),Sg),o=Math.min(2*a,Cg),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=vg(a,!1,!1),n.texture.minFilter=M);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=yg(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(or(n),Cg),wg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=vg(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},X={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},Eg={basic:{uniforms:op([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.fog]),vertexShader:Y.meshbasic_vert,fragmentShader:Y.meshbasic_frag},lambert:{uniforms:op([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:Y.meshlambert_vert,fragmentShader:Y.meshlambert_frag},phong:{uniforms:op([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Y.meshphong_vert,fragmentShader:Y.meshphong_frag},standard:{uniforms:op([X.common,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.roughnessmap,X.metalnessmap,X.fog,X.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag},toon:{uniforms:op([X.common,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.gradientmap,X.fog,X.lights,{emissive:{value:new K(0)}}]),vertexShader:Y.meshtoon_vert,fragmentShader:Y.meshtoon_frag},matcap:{uniforms:op([X.common,X.bumpmap,X.normalmap,X.displacementmap,X.fog,{matcap:{value:null}}]),vertexShader:Y.meshmatcap_vert,fragmentShader:Y.meshmatcap_frag},points:{uniforms:op([X.points,X.fog]),vertexShader:Y.points_vert,fragmentShader:Y.points_frag},dashed:{uniforms:op([X.common,X.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Y.linedashed_vert,fragmentShader:Y.linedashed_frag},depth:{uniforms:op([X.common,X.displacementmap]),vertexShader:Y.depth_vert,fragmentShader:Y.depth_frag},normal:{uniforms:op([X.common,X.bumpmap,X.normalmap,X.displacementmap,{opacity:{value:1}}]),vertexShader:Y.meshnormal_vert,fragmentShader:Y.meshnormal_frag},sprite:{uniforms:op([X.sprite,X.fog]),vertexShader:Y.sprite_vert,fragmentShader:Y.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Y.background_vert,fragmentShader:Y.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:Y.backgroundCube_vert,fragmentShader:Y.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Y.cube_vert,fragmentShader:Y.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Y.equirect_vert,fragmentShader:Y.equirect_frag},distance:{uniforms:op([X.common,X.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Y.distance_vert,fragmentShader:Y.distance_frag},shadow:{uniforms:op([X.lights,X.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:Y.shadow_vert,fragmentShader:Y.shadow_frag}};Eg.physical={uniforms:op([Eg.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new U},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag};var e_={r:0,b:0,g:0},t_=new G,n_=new U;n_.set(-1,0,0,0,1,0,0,0,1);function r_(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new Tg(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(e_,cp(e)),n.buffers.color.setClear(e_.r,e_.g,e_.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new J(new Cu(1,1,1),new fp({name:`BackgroundCubeMaterial`,uniforms:ap(Eg.backgroundCube.uniforms),vertexShader:Eg.backgroundCube.vertexShader,fragmentShader:Eg.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(t_.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(n_),l.material.toneMapped=W.getTransfer(i.colorSpace)!==hn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new J(new np(2,2),new fp({name:`BackgroundMaterial`,uniforms:ap(Eg.background.uniforms),vertexShader:Eg.background.vertexShader,fragmentShader:Eg.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=W.getTransfer(i.colorSpace)!==hn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function i_(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function a_(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function o_(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(R(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function s_(e){let t=this,n=null,r=0,i=!1,a=!1,o=new xs,s=new U,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var c_=256,l_=3,u_=20,d_=256,f_=16,p_=3,m_=new H,h_=new K,g_=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new _g(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=m_}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(h_));let h=new Eh(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(c_,or(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?c_:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=vg(e,!1,!1),n=Math.log2(e)-l_;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=vg(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=yg(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${d_}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=yg(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:f_}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/f_);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-p_)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(d_*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=yg(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${u_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function __(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new g_(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new g_(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new gg(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function v_(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Cn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function y_(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Eo:To)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function b_(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function x_(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}}}function S_(e,t,n){let r=new WeakMap,i=new ei;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ri(h,p,m,u);g.type=se,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new V(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function C_(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var w_={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function T_(e,t,n,r,i,a){let o=new ni(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ps;u.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new q([0,2,0,0,2,0],2));let d=new pp({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new J(u,d),p=new vh(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ni(t,n,{type:ce,depthBuffer:!1,stencilBuffer:!1}),c=new ni(t,n,{type:ce,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new bu(t,n),a===!0&&(l.format=ve,l.type=de)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},W.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=w_[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var E_=new Er,e1=new bu(1,1),t1=new xu(1),n1=new ri,r1=new t,i1=new vu,a1=[],o1=[],s1=new Float32Array(16),c1=new Float32Array(9),l1=new Float32Array(4);function u1(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=a1[i];if(a===void 0&&(a=new Float32Array(i),a1[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function d1(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function f1(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function p1(e,t){let n=o1[t];n===void 0&&(n=new Int32Array(t),o1[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function m1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function h1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(d1(n,t))return;e.uniform2fv(this.addr,t),f1(n,t)}}function g1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(d1(n,t))return;e.uniform3fv(this.addr,t),f1(n,t)}}function _1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(d1(n,t))return;e.uniform4fv(this.addr,t),f1(n,t)}}function v1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(d1(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),f1(n,t)}else{if(d1(n,r))return;l1.set(r),e.uniformMatrix2fv(this.addr,!1,l1),f1(n,r)}}function y1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(d1(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),f1(n,t)}else{if(d1(n,r))return;c1.set(r),e.uniformMatrix3fv(this.addr,!1,c1),f1(n,r)}}function b1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(d1(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),f1(n,t)}else{if(d1(n,r))return;s1.set(r),e.uniformMatrix4fv(this.addr,!1,s1),f1(n,r)}}function x1(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function S1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(d1(n,t))return;e.uniform2iv(this.addr,t),f1(n,t)}}function C1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(d1(n,t))return;e.uniform3iv(this.addr,t),f1(n,t)}}function w1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(d1(n,t))return;e.uniform4iv(this.addr,t),f1(n,t)}}function T1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function E1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(d1(n,t))return;e.uniform2uiv(this.addr,t),f1(n,t)}}function e0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(d1(n,t))return;e.uniform3uiv(this.addr,t),f1(n,t)}}function t0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(d1(n,t))return;e.uniform4uiv(this.addr,t),f1(n,t)}}function n0(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function r0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?n0(e1):E_,n.setTexture2D(t||a,i)}function i0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||r1,i)}function a0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?n0(t1):i1,n.setTextureCube(t||a,i)}function o0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||n1,i)}function s0(e,t){e.uniform1fv(this.addr,t)}function c0(e,t){let n=u1(t,this.size,2);e.uniform2fv(this.addr,n)}function l0(e,t){let n=u1(t,this.size,3);e.uniform3fv(this.addr,n)}function u0(e,t){let n=u1(t,this.size,4);e.uniform4fv(this.addr,n)}function d0(e,t){let n=u1(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function f0(e,t){let n=u1(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function p0(e,t){let n=u1(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function m0(e,t){e.uniform1iv(this.addr,t)}function h0(e,t){e.uniform2iv(this.addr,t)}function g0(e,t){e.uniform3iv(this.addr,t)}function _0(e,t){e.uniform4iv(this.addr,t)}function v0(e,t){e.uniform1uiv(this.addr,t)}function y0(e,t){e.uniform2uiv(this.addr,t)}function b0(e,t){e.uniform3uiv(this.addr,t)}function x0(e,t){e.uniform4uiv(this.addr,t)}function S0(e,t,n){let r=this.cache,i=t.length,a=p1(n,i),o;d1(r,a)||(e.uniform1iv(this.addr,a),f1(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?n0(e1):E_;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function C0(e,t,n){let r=this.cache,i=t.length,a=p1(n,i);d1(r,a)||(e.uniform1iv(this.addr,a),f1(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||r1,a[e])}function w0(e,t,n){let r=this.cache,i=t.length,a=p1(n,i),o;d1(r,a)||(e.uniform1iv(this.addr,a),f1(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?n0(t1):i1;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function T0(e,t,n){let r=this.cache,i=t.length,a=p1(n,i);d1(r,a)||(e.uniform1iv(this.addr,a),f1(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||n1,a[e])}var E0=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return m1;case 35664:return h1;case 35665:return g1;case 35666:return _1;case 35674:return v1;case 35675:return y1;case 35676:return b1;case 5124:case 35670:return x1;case 35667:case 35671:return S1;case 35668:case 35672:return C1;case 35669:case 35673:return w1;case 5125:return T1;case 36294:return E1;case 36295:return e0;case 36296:return t0;case 35678:case 36198:case 36298:case 36306:case 35682:return r0;case 35679:case 36299:case 36307:return i0;case 35680:case 36300:case 36308:case 36293:return a0;case 36289:case 36303:case 36311:case 36292:return o0}}(t.type)}},ev=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return s0;case 35664:return c0;case 35665:return l0;case 35666:return u0;case 35674:return d0;case 35675:return f0;case 35676:return p0;case 5124:case 35670:return m0;case 35667:case 35671:return h0;case 35668:case 35672:return g0;case 35669:case 35673:return _0;case 5125:return v0;case 36294:return y0;case 36295:return b0;case 36296:return x0;case 35678:case 36198:case 36298:case 36306:case 35682:return S0;case 35679:case 36299:case 36307:return C0;case 35680:case 36300:case 36308:case 36293:return w0;case 36289:case 36303:case 36311:case 36292:return T0}}(t.type)}},tv=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},nv=/(\w+)(\])?(\[|\.)?/g;function rv(e,t){e.seq.push(t),e.map[t.id]=t}function iv(e,t,n){let r=e.name,i=r.length;for(nv.lastIndex=0;;){let a=nv.exec(r),o=nv.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){rv(n,l===void 0?new E0(s,e,t):new ev(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new tv(s),rv(n,e)),n=e}}}var av=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);iv(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ov(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var sv=37297,cv=0,lv=new U;function uv(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var dv={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},fv=new H;function pv(e){return e!==``}function mv(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function hv(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var gv=/^[ \t]*#include +<([\w\d./]+)>/gm;function _v(e){return e.replace(gv,vv)}function vv(e,t){let n=Y[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return _v(n)}var yv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bv(e){return e.replace(yv,xv)}function xv(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Sv(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Cv={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},wv={302:`ENVMAP_MODE_REFRACTION`},Tv={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Ev(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return Cv[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:wv[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:Tv[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(pv).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(pv).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(pv).join(`
`)).length>0&&(g+=`
`)):(h=[Sv(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(pv).join(`
`),g=[Sv(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Y.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=dv[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Y.colorspace_pars_fragment,function(e,t){let n=function(e){W._getMatrix(lv,W.workingColorSpace,e);let t=`mat3( ${lv.elements.map(e=>e.toFixed(4))} )`;switch(W.getTransfer(e)){case mn:return[t,`LinearTransferOETF`];case hn:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(W.getLuminanceCoefficients(fv),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${fv.x.toFixed(4)}, ${fv.y.toFixed(4)}, ${fv.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(pv).join(`
`)),o=_v(o),o=mv(o,n),o=hv(o,n),s=_v(s),s=mv(s,n),s=hv(s,n),o=bv(o),s=bv(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=ov(i,i.VERTEX_SHADER,v),x=ov(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=uv(i,b,`vertex`),n=uv(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new av(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,sv)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=cv++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var ey=0,ty=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ny(e),t.set(e,n)),n}},ny=class{constructor(e){this.id=ey++,this.code=e,this.usedTimes=0}};function ry(e,t,n,r,i,a){let o=new hi,s=new ty,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=Eg[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!x,ie=re&&x.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,_e=i.retroreflectivity>0,ve=i.iridescence>0,ye=i.sheen>0,be=i.transmission>0,xe=pe&&!!i.anisotropyMap,Se=me&&!!i.clearcoatMap,Ce=me&&!!i.clearcoatNormalMap,we=me&&!!i.clearcoatRoughnessMap,Te=he&&!!i.diffuseRoughnessMap,Ee=ve&&!!i.iridescenceMap,et=ve&&!!i.iridescenceThicknessMap,tt=ye&&!!i.sheenColorMap,nt=ye&&!!i.sheenRoughnessMap,rt=!!i.specularMap,it=!!i.specularColorMap,at=!!i.specularIntensityMap,ot=be&&!!i.transmissionMap,st=be&&!!i.thicknessMap,ct=!!i.gradientMap,lt=!!i.alphaMap,ut=i.alphaTest>0,dt=!!i.alphaHash,P=!!i.extensions,ft=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ft=e.toneMapping);let pt=ie?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,mt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:W.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:ie,envMapMaxLod:ie?pt.length-1:null,envMapSize:ie?pt[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:xe,clearcoat:me,clearcoatMap:Se,clearcoatNormalMap:Ce,clearcoatRoughnessMap:we,diffuseRoughness:he,diffuseRoughnessMap:Te,dispersion:ge,retroreflection:_e,iridescence:ve,iridescenceMap:Ee,iridescenceThicknessMap:et,sheen:ye,sheenColorMap:tt,sheenRoughnessMap:nt,specularMap:rt,specularColorMap:it,specularIntensityMap:at,transmission:be,transmissionMap:ot,thicknessMap:st,gradientMap:ct,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:lt,alphaTest:ut,alphaHash:dt,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:xe&&p(i.anisotropyMap.channel),clearcoatMapUv:Se&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Te&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ee&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:et&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:tt&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:nt&&p(i.sheenRoughnessMap.channel),specularMapUv:rt&&p(i.specularMap.channel),specularColorMapUv:it&&p(i.specularColorMap.channel),specularIntensityMapUv:at&&p(i.specularIntensityMap.channel),transmissionMapUv:ot&&p(i.transmissionMap.channel),thicknessMapUv:st&&p(i.thicknessMap.channel),alphaMapUv:lt&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||lt),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ft,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&W.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&W.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:P&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(P&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return mt.vertexUv1s=c.has(1),mt.vertexUv2s=c.has(2),mt.vertexUv3s=c.has(3),c.clear(),mt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=Eg[t];n=lp.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new Ev(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function iy(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ay(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function oy(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function sy(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ay),r.length>1&&r.sort(t||oy),i.length>1&&i.sort(t||oy)}}}function cy(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new sy,e.set(t,[i])):n>=r.length?(i=new sy,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function ly(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new K};break;case`SpotLight`:n={position:new H,direction:new H,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}var uy=0;function dy(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function fy(e){let t=new ly,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new H,a=new G,o=new G;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(dy);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=X.LTC_FLOAT_1,r.rectAreaLTC2=X.LTC_FLOAT_2):(r.rectAreaLTC1=X.LTC_HALF_1,r.rectAreaLTC2=X.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=uy++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function py(e){let t=new fy(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function my(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new py(e),t.set(n,[a])):r>=i.length?(a=new py(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var hy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,_y=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],vy=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],yy=new G,by=new H,xy=new H;function Sy(e,t,n){let r=new xl,i=new V,a=new V,o=new ei,s=new _p,c=new vp,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new fp({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:hy,fragmentShader:gy}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ps;m.setAttribute(`position`,new wo(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new J(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){R(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ni(i.x,i.y,{format:xe,type:ce,minFilter:M,magFilter:M,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new bu(i.x,i.y,se),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=_e,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=k,d.map.depthTexture.magFilter=k}else l.isPointLight?(d.map=new gg(i.x),d.map.depthTexture=new xu(i.x,oe)):(d.map=new ni(i.x,i.y),d.map.depthTexture=new bu(i.x,i.y,oe)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=_e,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=M,d.map.depthTexture.magFilter=M):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=k,d.map.depthTexture.magFilter=k);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),by.setFromMatrixPosition(l.matrixWorld),e.position.copy(by),xy.copy(e.position),xy.add(_y[t]),e.up.copy(vy[t]),e.lookAt(xy),e.updateMatrixWorld(),n.makeTranslation(-by.x,-by.y,-by.z),yy.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(yy,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ni(i.x,i.y,{format:xe,type:ce}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Cy(e,t){let n=new function(){let t=!1,n=new ei,r=null,i=new ei(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=wn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new ei().fromArray(te),ie=new ei().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),se(e.DEPTH_TEST),r.setFunc(3),fe(!1),pe(1),se(e.CULL_FACE),de(0);function se(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ce(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ce(e.BLEND),p=!1);else if(p===!1&&(se(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function fe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function pe(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function me(t,n,i){t?(se(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ce(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:se,disable:ce,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:de,setMaterial:function(t,a){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let o=t.side===1;a&&(o=!o),fe(o),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:fe,setCullFace:pe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:me,setScissorTest:function(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,ee={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function wy(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new V,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):yn(`canvas`)}function v(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?mn:W.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function te(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function ne(e){ie(e.target)}function re(e){ae(e.target)}function ie(e){e.removeEventListener(`dispose`,ne),te(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&oe(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function ae(t){t.removeEventListener(`dispose`,re),te(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ie(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function oe(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let se=0;function ce(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ge(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function le(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=me(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=W.getPrimaries(W.workingColorSpace),r=o.colorSpace===``?null:W.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Te(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(pe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===ve,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=Ee(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let ue={[E]:e.REPEAT,[D]:e.CLAMP_TO_EDGE,[O]:e.MIRRORED_REPEAT},de={[k]:e.NEAREST,[A]:e.NEAREST_MIPMAP_NEAREST,[j]:e.NEAREST_MIPMAP_LINEAR,[M]:e.LINEAR,[N]:e.LINEAR_MIPMAP_NEAREST,[ee]:e.LINEAR_MIPMAP_LINEAR},fe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function pe(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&Cn(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=k,s=s!==1003&&s!==1006&&a.mipmaps.length>0?A:k),e.texParameteri(n,e.TEXTURE_WRAP_S,ue[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ue[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ue[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,de[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,de[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,fe[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function me(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ne),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&oe(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function he(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ge(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=me(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=W.getPrimaries(W.workingColorSpace),r=o.colorSpace===``?null:W.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=Te(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);pe(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===ve,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=he(n.start,r.width,4),c=he(t.start,r.width,4);n.start<=i+1&&a===c&&he(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=pg(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=pg(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=Ee(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=Ee(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function _e(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),we(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Ce(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;we(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ce(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ce(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);we(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ce(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ce(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function be(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?le(i.depthTexture,0):ce(i.depthTexture,0);let u=c.__webglTexture,d=Ce(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)we(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)we(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function xe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)be(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?be(i.__webglFramebuffer[0],t,0):be(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ye(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ye(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let Se=[];function Ce(e){return Math.min(i.maxSamples,e.samples)}function we(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Te(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(W.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=se;return e>=i.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),se+=1,e},this.resetTextureUnits=function(){se=0},this.getTextureUnits=function(){return se},this.setTextureUnits=function(e){se=e},this.setTexture2D=ce,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=le,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&_e(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&xe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,re),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&we(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Ce(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ye(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),pe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)_e(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else _e(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),pe(c,a),_e(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),pe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)_e(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else _e(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&xe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(we(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Se.length=0,Se.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Se.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Se))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=xe,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=we,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ae(t):ie(t))}m.clear(),d.clear()}}function Ty(e,t){return{convert:function(n,r=``){let i,a=W.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Ey=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,e2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,t2=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Su(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new fp({vertexShader:Ey,fragmentShader:e2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new J(new np(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},n2=class extends Tn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new t2,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new V,C=null,w=null,T=new ph;T.viewport=new ei;let E=new ph;E.viewport=new ei;let D=[T,E],O=new eg,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new la,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new la,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new la,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ve:_e,a=_.stencil?de:oe);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ni(d.textureWidth,d.textureHeight,{format:ge,type:te,depthTexture:new bu(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ni(f.framebufferWidth,f.framebufferHeight,{format:ge,type:te,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=nr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null,re=new mg;re.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new ph,o.layers.enable(n),o.viewport=new ei,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Su,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},r2=new G,i2=new U;i2.set(-1,0,0,0,1,0,0,0,1);function a2(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(r2.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(i2),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,cp(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function o2(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var s2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),c2=null,l2=class{constructor(e={}){let{canvas:t=function(){let e=yn(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=te}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Ce,Se,be]),g=new Set([te,oe,ie,de,le,ue]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,O=null,k=null,A=null,j=null;this._outputColorSpace=fn;let N=0,ne=0,re=null,ae=-1,se=null,fe=new ei,pe=new ei,me=null,he=new K(0),ge=0,_e=t.width,ve=t.height,ye=1,we=null,Te=null,Ee=new ei(0,0,_e,ve),et=new ei(0,0,_e,ve),tt=!1,nt=new xl,rt=new Cl,it=!1,at=!1,ot=new G,st=new H,ct=new ei,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ut=!1;function dt(){return re===null?ye:1}let P=n;function ft(e,n){return t.getContext(e,n)}let pt,mt,F,ht,I,L,gt,_t,vt,yt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,rn,an,on;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,ln,!1),t.addEventListener(`webglcontextrestored`,un,!1),t.addEventListener(`webglcontextcreationerror`,dn,!1),P===null){let t=`webgl2`;if((P=ft(t,e))===null)throw ft(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}sn()}catch(e){throw t.removeEventListener(`webglcontextlost`,ln,!1),t.removeEventListener(`webglcontextrestored`,un,!1),t.removeEventListener(`webglcontextcreationerror`,dn,!1),z(`WebGLRenderer: `+e.message),e}function sn(){pt=new v_(P),pt.init(),rn=new Ty(P,pt),mt=new o_(P,pt,e,rn),F=new Cy(P,pt),mt.reversedDepthBuffer&&d&&F.buffers.depth.setReversed(!0),k=P.createFramebuffer(),A=P.createFramebuffer(),j=P.createFramebuffer(),ht=new x_(P),I=new iy,L=new wy(P,pt,F,I,mt,rn,ht),gt=new __(T),_t=new hg(P),an=new i_(P,_t),vt=new y_(P,_t,ht,an),yt=new C_(P,vt,_t,an,ht),en=new S_(P,mt,L),wt=new s_(I),bt=new ry(T,gt,pt,mt,an,wt),xt=new a2(T,I),St=new cy,Ct=new my(pt),Et=new r_(T,gt,F,yt,p,s),Tt=new Sy(T,yt,mt),on=new o2(P,ht,mt,F),tn=new a_(P,pt,ht),nn=new b_(P,pt,ht),ht.programs=bt.programs,T.capabilities=mt,T.extensions=pt,T.properties=I,T.renderLists=St,T.shadowMap=Tt,T.state=F,T.info=ht}m!==1009&&(w=new T_(m,t.width,t.height,o,r,i));let cn=new n2(T,P);function ln(e){e.preventDefault(),xn(`WebGLRenderer: Context Lost.`),E=!0}function un(){xn(`WebGLRenderer: Context Restored.`),E=!1;let e=ht.autoReset,t=Tt.enabled,n=Tt.autoUpdate,r=Tt.needsUpdate,i=Tt.type;sn(),ht.autoReset=e,Tt.enabled=t,Tt.autoUpdate=n,Tt.needsUpdate=r,Tt.type=i}function dn(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function pn(e){let t=e.target;t.removeEventListener(`dispose`,pn),function(e){(function(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){bt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&bt.releaseShaderCache(e)})(e),I.remove(e)}(t)}function mn(e,t,n,r){O!==null&&e.isNodeMaterial&&O.setObject(r,e),it===!0&&wt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,tr(e,t,r),e.side=0,e.needsUpdate=!0,tr(e,t,r),e.side=2):tr(e,t,r)}this.xr=cn,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=pt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=pt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(e){e!==void 0&&e!==ye&&(ye=e,this.setSize(_e,ve,!1))},this.getSize=function(e){return e.set(_e,ve)},this.setSize=function(e,n,r=!0){cn.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(_e=e,ve=n,t.width=Math.floor(e*ye),t.height=Math.floor(n*ye),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(_e*ye,ve*ye).floor()},this.setDrawingBufferSize=function(e,n,r){_e=e,ve=n,ye=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(Ee)},this.setViewport=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),F.viewport(fe.copy(Ee).multiplyScalar(dt()).round())},this.getScissor=function(e){return e.copy(et)},this.setScissor=function(e,t,n,r){e.isVector4?et.set(e.x,e.y,e.z,e.w):et.set(e,t,n,r),F.scissor(pe.copy(et).multiplyScalar(dt()).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(e){F.setScissorTest(tt=e)},this.setOpaqueSort=function(e){we=e},this.setTransparentSort=function(e){Te=e},this.getClearColor=function(e){return e.copy(Et.getClearColor())},this.setClearColor=function(){Et.setClearColor(...arguments)},this.getClearAlpha=function(){return Et.getClearAlpha()},this.setClearAlpha=function(){Et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(re!==null){let t=re.texture.format;e=h.has(t)}if(e){let e=re.texture.type,t=g.has(e),n=Et.getClearColor(),r=Et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,P.clearBufferuiv(P.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,P.clearBufferiv(P.COLOR,0,v))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),O=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ln,!1),t.removeEventListener(`webglcontextrestored`,un,!1),t.removeEventListener(`webglcontextcreationerror`,dn,!1),w!==null&&w.dispose(),Et.dispose(),St.dispose(),Ct.dispose(),L.dispose(),I.dispose(),gt.dispose(),yt.dispose(),vt.dispose(),an.dispose(),on.dispose(),bt.dispose(),cn.dispose(),cn.removeEventListener(`sessionstart`,gn),cn.removeEventListener(`sessionend`,_n),bn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=lt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=lt),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=re===null?T.outputColorSpace:re.isXRRenderTarget===!0?re.texture.colorSpace:W.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=gt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(re===null||re.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),b=x.state.lights;if(it===!0&&(at===!0||e!==se)){let t=e===se&&r.id===ae;wt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==wt.numPlanes||v.numIntersection!==wt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===er(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=tr(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):tr(r,t,i),O&&r.isNodeMaterial&&O.onUpdateProgram(r,w,v));let E=!1,k=!1,A=!1,j=w.getUniforms(),N=v.uniforms;if(F.useProgram(w.program)&&(A=k=E=!0),r.id!==ae&&(ae=r.id,k=!0),E||se!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),j.setValue(P,`projectionMatrix`,e.projectionMatrix),j.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=j.map.cameraPosition;t!==void 0&&t.setValue(P,st.setFromMatrixPosition(e.matrixWorld)),mt.logarithmicDepthBuffer&&j.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&j.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),se!==e&&(se=e,A=k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&j.setValue(P,`sunShadowMap`,b.state.sunShadowMap,L),b.state.directionalShadowMap.length>0&&j.setValue(P,`directionalShadowMap`,b.state.directionalShadowMap,L),b.state.spotShadowMap.length>0&&j.setValue(P,`spotShadowMap`,b.state.spotShadowMap,L),b.state.pointShadowMap.length>0&&j.setValue(P,`pointShadowMap`,b.state.pointShadowMap,L)),i.isSkinnedMesh){j.setOptional(P,i,`bindMatrix`),j.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),j.setValue(P,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(j.setOptional(P,i,`batchingTexture`),j.setValue(P,`batchingTexture`,i._matricesTexture,L),j.setOptional(P,i,`batchingIdTexture`),j.setValue(P,`batchingIdTexture`,i._indirectTexture,L),j.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&j.setValue(P,`batchingColorTexture`,i._colorsTexture,L));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&en.update(i,n,w),(k||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,j.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(N.envMapIntensity.value=t.environmentIntensity),N.dfgLUT!==void 0&&(N.dfgLUT.value=(c2===null&&(c2=new al(s2,16,16,xe,ce),c2.name=`DFG_LUT`,c2.minFilter=M,c2.magFilter=M,c2.wrapS=D,c2.wrapT=D,c2.generateMipmaps=!1,c2.needsUpdate=!0),c2)),k){if(j.setValue(P,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(N,A),a&&r.fog===!0&&xt.refreshFogUniforms(N,a),xt.refreshMaterialUniforms(N,r,ye,ve,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;N.probesSH.value=e.textures,N.probesMin.value=e.min,N.probesMax.value=e.max,N.probesResolution.value=e.resolution,N.probesIntensity.value=e.intensity}av.upload(P,nr(v),N,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(av.upload(P,nr(v),N,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&j.setValue(P,`center`,i.center),j.setValue(P,`modelViewMatrix`,i.modelViewMatrix),j.setValue(P,`normalMatrix`,i.normalMatrix),j.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];on.update(n,w),on.bind(n,w)}}return w}(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=vt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;an.setup(i,r,s,n,c);let h,g=tn;if(c!==null&&(h=_t.get(c),(g=nn).setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*dt()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*dt()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(pt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?_t.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),O!==null&&O.renderStart(e,t,n),x=Ct.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),O!==null&&O.updateLights(x.state.lightsArray),at=this.localClippingEnabled,(it=wt.init(this.clippingPlanes,at))===!0&&wt.setGlobalState(this.clippingPlanes,t),O!==null&&Tt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];mn(o,n,t,e),r.add(o)}else mn(i,n,t,e),r.add(i)}}),x=C.pop(),O!==null&&O.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}pt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let hn=null;function gn(){bn.stop()}function _n(){bn.start()}let bn=new mg;function Sn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?rt:nt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ct.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ot);let i=yt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ct.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?rt:nt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=yt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ct.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ct.copy(e.boundingSphere.center)),ct.applyMatrix4(e.matrixWorld).applyMatrix4(ot)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ct.z,s,t)}}else a.visible&&b.push(e,i,a,n,ct.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Sn(i[e],t,n,r)}function Cn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),it===!0&&wt.setGlobalState(T.clippingPlanes,n),r&&F.viewport(fe.copy(r)),i.length>0&&Tn(i,t,n),a.length>0&&Tn(a,t,n),o.length>0&&Tn(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function wn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=pt.has(`EXT_color_buffer_half_float`)||pt.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ni(1,1,{generateMipmaps:!0,type:e?ce:te,minFilter:ee,samples:Math.max(4,mt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:W.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||fe;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(he),(ge=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ut&&Et.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),it===!0&&wt.setGlobalState(T.clippingPlanes,r),Tn(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),pt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,En(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(he,ge),d!==void 0&&(r.viewport=d),T.toneMapping=u}function Tn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&En(o,t,n,s,l,c)}}function En(e,t,n,r,i,a){O!==null&&i.isNodeMaterial&&O.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function er(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function tr(e,t,n){t.isScene!==!0&&(t=lt);let r=I.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=bt.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=bt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=gt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,pn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return rr(e,s),d}else s.uniforms=bt.getUniforms(e),O!==null&&e.isNodeMaterial&&O.build(e,n,s),e.onBeforeCompile(s,T),d=bt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=wt.uniform),rr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=er(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function nr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=av.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function rr(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function B(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=mt.textureFormatReadable(e.format),t.__typeReadable=mt.textureTypeReadable(e.type)),t}bn.setAnimationLoop(function(e){hn&&hn(e)}),typeof self<`u`&&bn.setContext(self),this.setAnimationLoop=function(e){hn=e,cn.setAnimationLoop(e),e===null?bn.stop():bn.start()},cn.addEventListener(`sessionstart`,gn),cn.addEventListener(`sessionend`,_n),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;O!==null&&O.renderStart(e,t);let n=cn.enabled===!0&&cn.isPresenting===!0,r=w!==null&&(re===null||n)&&w.begin(T,re);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),cn.enabled===!0&&cn.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(cn.cameraAutoUpdate===!0&&cn.updateCamera(t),t=cn.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,re),x=Ct.get(e,C.length),x.init(t),x.state.textureUnits=L.getTextureUnits(),C.push(x),ot.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?rt.setFromArrayCamera(t):nt.setFromProjectionMatrix(ot,vn,t.reversedDepth),at=this.localClippingEnabled,it=wt.init(this.clippingPlanes,at),b=St.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,cn.enabled===!0&&cn.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&Sn(e,t,-1/0,T.sortObjects)}Sn(e,t,0,T.sortObjects),b.finish(),O!==null&&O.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(we,Te),(ut=cn.enabled===!1||cn.isPresenting===!1||cn.hasDepthSensing()===!1)&&Et.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),it===!0&&wt.beginShadows();let i=x.state.shadowsArray;if(Tt.render(i,e,t),it===!0&&wt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)wn(n,r,e,i[t]);ut&&Et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Cn(b,e,n,n.viewport)}}else r.length>0&&wn(n,r,e,t),ut&&Et.render(e),Cn(b,e,t)}re!==null&&ne===0&&(L.updateMultisampleRenderTarget(re),L.updateRenderTargetMipmap(re)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),an.resetDefaultState(),ae=-1,se=null,C.pop(),C.length>0?(x=C[C.length-1],L.setTextureUnits(x.state.textureUnits),it===!0&&wt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,O!==null&&O.renderEnd()},this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return ne},this.getRenderTarget=function(){return re},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){re=e,N=t,ne=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,F.viewport(fe),F.scissor(pe),F.setScissorTest(me),ae=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else fe.copy(Ee).multiplyScalar(ye).round(),pe.copy(et).multiplyScalar(ye).round(),me=tt;if(n!==0&&(r=k),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(fe),F.scissor(pe),F.setScissorTest(me),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=I.get(e.textures[r]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}ae=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=F.getBoundFramebuffer(P.READ_FRAMEBUFFER);F.bindFramebuffer(P.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=B(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,rn.convert(c),rn.convert(l),a)}finally{F.bindFramebuffer(P.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=F.getBoundFramebuffer(P.READ_FRAMEBUFFER);F.bindFramebuffer(P.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let f=B(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,rn.convert(u),rn.convert(d),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),F.bindFramebuffer(P.READ_FRAMEBUFFER,o);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(p),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),F.activeTexture(P.TEXTURE0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rn.convert(t.format),_=rn.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,A),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,j);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){N=0,ne=0,re=null,F.reset(),an.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=W._getDrawingBufferColorSpace(e),t.unpackColorSpace=W._getUnpackColorSpace()}},u2={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},d2=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},f2=new vh(-1,1,1,-1,0,1),p2=new class extends ps{constructor(){super(),this.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new q([0,2,0,0,2,0],2))}},m2=class{constructor(e){this._mesh=new J(p2,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,f2)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},h2=class extends d2{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof fp?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=lp.clone(e.uniforms),this.material=new fp({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new m2(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},g2=class extends d2{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},_2=class extends d2{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},v2=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new V);this._width=n.width,this._height=n.height,t=new ni(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ce}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new h2(u2),this.copyPass.material.blending=0,this.timer=new tg}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}g2!==void 0&&(r instanceof g2?n=!0:r instanceof _2&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new V);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},y2={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},b2=class extends d2{constructor(){super(),this.isOutputPass=!0,this.uniforms=lp.clone(y2.uniforms),this.material=new pp({name:y2.name,uniforms:this.uniforms,vertexShader:y2.vertexShader,fragmentShader:y2.fragmentShader}),this._fsQuad=new m2(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},W.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},x2=class extends d2{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new K}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},S2={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new K(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},C2=class e extends d2{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new V(256,256):new V(e.x,e.y),this.clearColor=new K(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ni(i,a,{type:ce,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new ni(i,a,{type:ce,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new ni(i,a,{type:ce,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=S2;this.highPassUniforms=lp.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new fp({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=lp.clone(u2.uniforms),this.blendMaterial=new fp({uniforms:this.copyUniforms,vertexShader:u2.vertexShader,fragmentShader:u2.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new K,this._oldClearAlpha=1,this._basic=new nc,this._fsQuad=new m2(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?t.setRenderTarget(null):t.setRenderTarget(r),this._fsQuad.render(t),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new fp({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new V(.5,.5)},direction:{value:new V(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new fp({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};C2.BlurDirectionX=new V(1,0),C2.BlurDirectionY=new V(0,1);var w2=class{ctx;master;motorGain;motorFilter;motors=[];rollGain;rollFilter;windGain;squealGain;brakeGain;rainGain;crowdGain;horn;noise;clackDistance=0;lastEffort=0;volume=.8;get running(){return!!this.ctx}start(){if(this.ctx)return void this.ctx.resume();let e=new AudioContext;this.ctx=e,this.master=e.createGain(),this.master.gain.value=this.volume,this.master.connect(e.destination),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let t=this.noise.getChannelData(0),n=0;for(let e=0;e<t.length;e++){let r=Math.random()*2-1;n=(n+.02*r)/1.02,t[e]=n*2.5+r*.25}this.motorGain=this.gain(0),this.motorFilter=this.filter(`bandpass`,700,1.1),this.motorFilter.connect(this.motorGain);for(let[t,n]of[[`sawtooth`,1],[`square`,1.5],[`sine`,3.01]]){let r=e.createOscillator();r.type=t,r.frequency.value=100*n;let i=e.createGain();i.gain.value=t===`sine`?.5:.28,r.connect(i).connect(this.motorFilter),r.start(),this.motors.push(r)}this.rollFilter=this.filter(`lowpass`,200,.7),this.rollGain=this.gain(0),this.loop(this.rollFilter).connect(this.rollGain),this.windGain=this.gain(0);let r=this.filter(`bandpass`,1100,.45);this.loop(r).connect(this.windGain),this.rainGain=this.gain(0);let i=this.filter(`highpass`,1600,.5);this.loop(i).connect(this.rainGain),this.crowdGain=this.gain(0);let a=this.filter(`bandpass`,520,.8);this.loop(a).connect(this.crowdGain),this.squealGain=this.gain(0);let o=e.createOscillator();o.frequency.value=2650;let s=e.createOscillator();s.frequency.value=7;let c=e.createGain();c.gain.value=60,s.connect(c).connect(o.frequency),o.connect(this.squealGain),o.start(),s.start(),this.brakeGain=this.gain(0);let l=this.filter(`bandpass`,3400,12);this.loop(l).connect(this.brakeGain)}setVolume(e){this.volume=e,this.ctx&&this.master.gain.setTargetAtTime(e,this.ctx.currentTime,.05)}pause(){this.ctx?.suspend()}resume(){this.ctx?.resume()}gain(e){let t=this.ctx.createGain();return t.gain.value=e,t.connect(this.master),t}filter(e,t,n){let r=this.ctx.createBiquadFilter();return r.type=e,r.frequency.value=t,r.Q.value=n,r}loop(e){let t=this.ctx.createBufferSource();return t.buffer=this.noise,t.loop=!0,t.loopStart=Math.random(),t.connect(e),t.start(),e}update(e,t){let n=this.ctx;if(!n)return;let r=n.currentTime,i=(e,t,n=.08)=>e.setTargetAtTime(t,r,n),a=e.speed,o=a*3.6,s=e.cab?1:1.25,c=o<8?190+Math.floor(o/2)*38:o<28?120+o*11:o<52?150+o*6.5:210+o*4.2;this.motors.forEach((e,t)=>i(e.frequency,c*[1,1.5,3.01][t],.03)),i(this.motorFilter.frequency,450+c*2.2);let l=Math.abs(e.effort);if(i(this.motorGain.gain,a<.2&&l<.05?0:Math.min(.11,.015+l*.1)*(a<.5?a*2:1)*s*(o>2||e.effort>0?1:.3)),i(this.rollFilter.frequency,90+a*(e.tunnel?60:36)),i(this.rollGain.gain,Math.min(.9,(a/22)**1.2)*(e.tunnel?.75:.45)*s),i(this.windGain.gain,Math.min(.3,(a/22)**2*(e.tunnel?.22:.1))*s),i(this.squealGain.gain,e.lateral>.45&&o>8&&o<55?Math.min(.035,(e.lateral-.45)*.05):0,.2),i(this.brakeGain.gain,e.effort<-.1&&a>.2&&a<3.5?.12*Math.min(1,-e.effort)*(1-a/3.5):0,.05),i(this.rainGain.gain,e.rain*(e.cab?.16:.22),.4),i(this.crowdGain.gain,e.doorsOpen?.11:0,.5),this.clackDistance+=a*t,this.clackDistance>58){this.clackDistance=0;for(let e of[0,2.2,14.5,16.7])this.thump(r+e/Math.max(a,3),.18*Math.min(1,a/12))}this.lastEffort<-.2&&e.effort>-.05&&a<.3&&this.hiss(.9),this.lastEffort=e.effort}thump(e,t){let n=this.ctx,r=n.createOscillator(),i=n.createGain();r.frequency.setValueAtTime(110,e),r.frequency.exponentialRampToValueAtTime(45,e+.09),i.gain.setValueAtTime(t,e),i.gain.exponentialRampToValueAtTime(.001,e+.12),r.connect(i).connect(this.master),r.start(e),r.stop(e+.14)}burst(e,t,n,r,i,a=0){let o=this.ctx;if(!o)return;let s=o.currentTime+a,c=o.createBufferSource();c.buffer=this.noise;let l=this.filter(e,t,.9);i&&l.frequency.exponentialRampToValueAtTime(i,s+r);let u=o.createGain();u.gain.setValueAtTime(.001,s),u.gain.exponentialRampToValueAtTime(n,s+.04),u.gain.exponentialRampToValueAtTime(.001,s+r),c.connect(l).connect(u).connect(this.master),c.start(s,Math.random()),c.stop(s+r+.05)}tone(e,t,n,r=0,i=`sine`){let a=this.ctx;if(!a)return;let o=a.currentTime+r,s=a.createOscillator();s.type=i,s.frequency.value=e;let c=a.createGain();c.gain.setValueAtTime(.001,o),c.gain.exponentialRampToValueAtTime(t,o+.015),c.gain.exponentialRampToValueAtTime(.001,o+n),s.connect(c).connect(this.master),s.start(o),s.stop(o+n+.05)}chime(){[784,659,523].forEach((e,t)=>this.tone(e,.22,.55,t*.22));for(let e=0;e<4;e++)this.tone(1568,.08,.12,.9+e*.25,`triangle`)}doors(){this.hiss(.5),this.burst(`lowpass`,700,.25,1.3,300,.3),this.thump((this.ctx?.currentTime??0)+1.7,.2)}hiss(e){this.burst(`highpass`,3e3,.12,e)}warning(){for(let e=0;e<3;e++)this.tone(1200,.14,.12,e*.18,`square`)}atpBrake(){for(let e=0;e<6;e++)this.tone(e%2?880:1320,.16,.14,e*.15,`square`);this.hiss(1.4)}click(){this.tone(2200,.06,.04,0,`triangle`)}thunder(){this.burst(`lowpass`,500,.9,3.5,60,.6)}success(){[523,659,784,1046].forEach((e,t)=>this.tone(e,.12,.3,t*.09,`triangle`))}setHorn(e){let t=this.ctx;if(t){if(e&&!this.horn){let e=t.createGain();e.gain.setValueAtTime(.001,t.currentTime),e.gain.exponentialRampToValueAtTime(.22,t.currentTime+.08);let n=this.filter(`lowpass`,1800,.6);e.connect(this.master),n.connect(e);let r=[311,392].map(e=>{let r=t.createOscillator();return r.type=`sawtooth`,r.frequency.value=e,r.connect(n),r.start(),r});this.horn={gain:e,oscillators:r}}else if(!e&&this.horn){let{gain:e,oscillators:n}=this.horn;e.gain.setTargetAtTime(.001,t.currentTime,.08),n.forEach(e=>e.stop(t.currentTime+.4)),this.horn=void 0}}}},T2=e=>e.toLowerCase().replace(/\(.*?\)|station|stn\.?|metro|[^a-z0-9]/g,``),E2=9.81,e4={carTare:38e3,carCapacity:333,carPower:533e3,passengerMass:65,maxAccel:1,maxServiceBrake:1.1,emergencyBrake:1.35,maxSpeed:80/3.6,reverseSpeed:5/3.6,rotatingMass:1.08,tractionLag:.3,brakeLag:.45,tractionJerk:.8,brakeJerk:.9,emergencyJerk:2.5,motoredShare:.67},t4=e=>e*e4.carCapacity,n4={dry:.3,rain:.13,storm:.1},r4=(e=0)=>({s:e,v:0,a:0,jerk:0,effort:0,slipping:!1,stopDecel:0,energyKwh:0,regenKwh:0}),i4=(e,t=6)=>t*e4.carTare+e*e4.passengerMass;function a4(e,t,n,r=6){return t*E2*.0015+(110*e+6.5*e*e)*(.4+r*.1)+(n<2e3?t*E2*.65/Math.max(n,90):0)}function o4(e,t,n=6){let r=Math.min(t,i4(t4(n),n))*e4.maxAccel,i=n*e4.carPower/Math.max(e,.5),a=e>16.7?16.7/e*i:i;return Math.min(r,a)}var s4=e=>Math.max(0,Math.min(100,Math.round(e))),c4=1/60,l4=e=>e===`L`?`LEFT`:`RIGHT`,u4=class{track;weather;train;startIndex;endIndex;schedule=[];events=[];results=[];phase=`boarding`;target;notch=0;emergency=!1;reverser=1;autopilot;doorSide=null;doorOpen=0;passengers=180;clock;atp=!1;boardingProgress=1;boardingTime=0;boardingStart=0;boardingEnd=0;dwellAfterBoarding=0;comfortPenalty=0;safetyPenalty=0;warned=!1;overrun=!1;announcedArrival=!1;arrivalClock=0;carry=0;previousS=0;isHub;constructor(e,t={}){this.track=e,this.weather=t.weather??`clear`,this.autopilot=t.autopilot??!1,this.isHub=t.isHub??(()=>!1);let n=e.stations.length-1;this.startIndex=Math.max(0,Math.min(n-1,t.startIndex??0)),this.endIndex=Math.max(this.startIndex+1,Math.min(n,t.endIndex??n)),this.target=this.startIndex,this.clock=t.startClock??25200,this.train=r4(e.stopPoint(this.startIndex)),this.previousS=this.train.s,this.buildSchedule(),this.doorSide=this.station.side,this.doorOpen=1,this.arrivalClock=this.clock,this.startBoarding(),this.events.push({type:`announce`,key:`welcome`,station:this.station},{type:`doors`,open:!0})}get station(){return this.track.stations[this.target]}get terminus(){return this.track.stations[this.endIndex]}get stopDistance(){return this.track.stopPoint(this.target)-this.train.s}permittedSpeed(e=0){let{track:t,train:n}=this,r=n.s+e,i=t.speedLimit(r)/3.6,a=(t.maxKmh/3.6)**2/1.1+40;for(let e=20;e<=a;e+=20){let n=t.speedLimit(r+e)/3.6;n<i&&(i=Math.min(i,Math.sqrt(n*n+1.1*e)))}return(this.phase===`running`||this.phase===`arrived`)&&(i=Math.min(i,Math.sqrt(1.9*Math.max(0,this.stopDistance-e+12)))),i}setNotch(e){this.notch=Math.max(-1,Math.min(1,e))}toggleEmergency(e){let t=e??!this.emergency;t&&!this.emergency&&this.train.v>2&&(this.comfortPenalty+=25),this.emergency=t,t&&(this.notch=Math.min(this.notch,0))}setReverser(e){if(this.train.v>.05)return this.say(`Stop before changing direction`,`bad`);if(!(e<0&&this.phase!==`running`&&this.phase!==`arrived`)){if(e<0&&Math.abs(this.stopDistance)>80)return this.say(`Reverse is only for correcting a station stop`,`bad`);this.reverser=e,this.say(e>0?`Forward`:`Reverse (max 5 km/h)`,`info`)}}openDoors(e){if(this.phase===`finished`||this.doorOpen>0)return;if(this.train.v>.05)return this.say(`Doors stay locked while the train is moving`,`bad`);let t=-this.stopDistance;if(this.phase!==`arrived`||Math.abs(t)>3)return this.say(`Not at the stop marker (${t>0?`+`:``}${t.toFixed(1)} m)`,`bad`);if(e!==this.station.side)return this.safetyPenalty+=20,this.say(`Wrong side! The platform is on the ${l4(this.station.side)}`,`bad`);this.doorSide=e,this.phase=`boarding`,this.reverser=1,this.events.push({type:`doors`,open:!0});let n=this.arrivalClock-this.schedule[this.target],r=function(e,t,n,r,i){let a=function(e){let t=Math.abs(e);return t<=.5?100:t<=1?85:t<=2?65:t<=3?45:20}(t),o=n>10?s4(100-(n-10)*1.5):n<-30?s4(100+(n+30)*.8):100,s=s4(100-r),c=s4(100-i);return{station:e,stopError:t,late:n,stop:a,time:o,comfort:s,safety:c,total:s4(a*.35+o*.2+s*.2+c*.25)}}(this.station.name,t,n,this.comfortPenalty,this.safetyPenalty);this.results.push(r),this.events.push({type:`result`,result:r}),this.startBoarding(),this.target===this.endIndex&&this.events.push({type:`announce`,key:`terminus`,station:this.station})}closeDoors(){this.phase!==`boarding`||this.doorOpen<1||(this.boardingProgress<.98&&(this.safetyPenalty+=Math.round((1-this.boardingProgress)*30),this.say(`Closed early: some passengers were left behind`,`bad`),this.boardingEnd=this.passengers,this.boardingProgress=1),this.phase=`closing`,this.events.push({type:`chime`},{type:`announce`,key:`doorsClosing`,station:this.station},{type:`doors`,open:!1}))}update(e){if(this.phase!==`finished`)for(this.carry+=Math.min(e,.25);this.carry>=c4;)this.carry-=c4,this.previousS=this.train.s,this.tick(c4)}get renderS(){return this.previousS+(this.train.s-this.previousS)*(this.carry/c4)}tick(e){this.clock+=e,this.autopilot&&this.drive(),this.updateDoors(e),this.supervise();let t=this.train,n=this.reverser>0,r=this.track.curvature(t.s-this.track.trainLength/2,30),i=t.v;if(function(e,t,n,r){let i=n.cars??6,a=n.maxSpeed??e4.maxSpeed,o=i4(n.passengers,i),s=Math.max(-1,Math.min(1,t.notch)),c=t.emergency||s<0,l=0;if(t.emergency)l=-o*e4.emergencyBrake;else if(s<0)l=o*e4.maxServiceBrake*s;else if(!t.tractionInhibit){let n=t.reverser<0&&e.v>e4.reverseSpeed?0:1;l=o4(e.v,o,i)*s*n*(e.v>=a?0:1)}let u=t.emergency?e4.emergencyJerk:c?e4.brakeJerk:e4.tractionJerk,d=c?e4.brakeLag:e4.tractionLag,f=e.effort+(l-e.effort)*(1-Math.exp(-r/d)),p=o*u*r;e.effort+=Math.max(-p,Math.min(p,f-e.effort)),t.tractionInhibit&&e.effort>0&&(e.effort=0);let m=n.adhesion*E2*o,h=e.effort>0?m*e4.motoredShare:m;e.slipping=Math.abs(e.effort)>h&&(e.v>.1||e.effort>0);let g=e.slipping?Math.sign(e.effort)*h*.85:e.effort,_=o*E2*n.gradient,v=o*e4.rotatingMass,y;if(e.v<=.001){let e=g-_,t=a4(0,o,n.radius,i);y=g>0&&e>t?(e-t)/v:0}else y=(g-a4(e.v,o,n.radius,i)-_)/v;let b=e.v,x=e.v+y*r;return(x<=0||x<.02&&y<=0)&&(b>0&&y<0&&(e.stopDecel=-y),x=0,y<0&&(y=0)),e.jerk=(y-e.a)/r,e.a=y,e.v=x,e.s+=(b+x)/2*r*t.reverser,g>0?e.energyKwh+=g*x*r/.85/36e5:g<0&&x>1.5&&!t.emergency&&(e.regenKwh+=-g*x*r*.65/36e5),e}(t,{notch:this.atp||this.overrun?-1:this.notch,emergency:this.emergency,reverser:this.reverser,tractionInhibit:this.doorOpen>0||this.phase===`boarding`||this.phase===`closing`},{gradient:this.averageGradient()*this.reverser,radius:r?1/Math.abs(r):1/0,adhesion:(e=>e===`clear`?n4.dry:e===`rain`?n4.rain:n4.storm)(this.weather),passengers:this.passengers,cars:this.track.cars,maxSpeed:this.track.maxKmh/3.6},e),t.s=Math.max(20,Math.min(this.track.length+30,t.s)),t.v>.5){let n=Math.abs(t.v*t.v*r);Math.abs(t.a)>1.15&&(this.comfortPenalty+=(Math.abs(t.a)-1.15)*e*30),Math.abs(t.jerk)>1.6&&!this.emergency&&(this.comfortPenalty+=e*8),n>1.3&&(this.comfortPenalty+=(n-1.3)*e*15)}else i>0&&t.v===0&&t.stopDecel>.75&&(this.comfortPenalty+=(t.stopDecel-.75)*30);this.progress(n)}progress(e){let t=this.train,n=this.stopDistance;if(this.phase===`ready`&&t.v>.3)this.target=Math.min(this.endIndex,this.target+1),this.phase=`running`,this.comfortPenalty=0,this.safetyPenalty=0,this.announcedArrival=!1,this.events.push({type:`announce`,key:`next`,station:this.station});else if(this.phase===`running`){if(!this.announcedArrival&&n<380&&n>0&&(this.announcedArrival=!0,this.events.push({type:`announce`,key:`arriving`,station:this.station})),t.v===0&&Math.abs(n)<=25){this.phase=`arrived`,this.arrivalClock=this.clock;let e=-n,t=Math.abs(e)<=.5?`Perfect stop!`:`${Math.abs(e).toFixed(1)} m ${e>0?`past`:`short of`} the marker`,r=Math.abs(e)<=3?`Open ${l4(this.station.side)} doors`:e>0?`Creep back in reverse`:`Creep forward`;this.say(`${t} — ${r}`,Math.abs(e)<=1?`good`:`info`)}else n<-30&&e&&t.v>.1&&!this.overrun&&(this.overrun=!0,this.safetyPenalty+=20,this.say(`Station overrun! ATP braking. Stop, then reverse`,`bad`),this.events.push({type:`atpBrake`}))}else this.phase===`arrived`&&t.v>.3&&(this.phase=`running`);this.overrun&&t.v===0&&(this.overrun=!1)}supervise(){let e=this.train.v;if(this.reverser<0||e<1){this.atp=!1;return}let t=this.permittedSpeed();!this.atp&&e>t+2.2?(this.atp=!0,this.safetyPenalty+=25,this.say(`Overspeed: ATP brake applied`,`bad`),this.events.push({type:`atpBrake`})):this.atp&&e<t-1.2&&(this.atp=!1),!this.warned&&e>t+.7?(this.warned=!0,this.safetyPenalty+=4,this.events.push({type:`atpWarning`})):e<t-.3&&(this.warned=!1)}drive(){let e=this.train;if(this.emergency=!1,this.phase===`boarding`)this.notch=-.5,this.boardingProgress>=1&&this.dwellAfterBoarding>2&&this.closeDoors();else if(this.phase===`ready`)this.notch=.6;else if(this.phase===`running`||this.phase===`arrived`){let t=this.stopDistance;if(this.phase===`arrived`&&e.v===0&&Math.abs(t)<=2.5)return this.openDoors(this.station.side);if(e.v===0&&t<-2.5?this.reverser=-1:e.v===0&&t>0&&(this.reverser=1),this.reverser<0){let n=-t;this.notch=n>1.2&&e.v<1.2?.25:-.45}else{let n=Math.max(Math.min(this.permittedSpeed(),this.permittedSpeed(e.v*2)),t>1?1.4:0);this.notch=function(e,t,n,r){let i=r*9;if(t<-.6)return-.6;if(t<.25||e<.05&&t<.45)return-.7;let a=e*e/(2*Math.max(.3,t-.55*e));if(a>.55||t<8&&e>.8)return-Math.min(1,Math.max(.12,a*(e<1.2?.8:1)/1.1-i));let o=Math.min(n-.7,Math.sqrt(1.1*Math.max(0,t-2))+.6)-e;return o>.4?Math.min(1,o*.45+.12+i):o<-.6?Math.max(-1,o*.3+i):Math.max(-.2,Math.min(.25,i+o*.2+.05))}(e.v,t,n,this.averageGradient())}}}averageGradient(){let{track:e,train:t}=this;return(e.rail(t.s)-e.rail(t.s-e.trainLength))/e.trainLength}startBoarding(){let e=this.isHub(this.station.name),t=this.clock/3600%24,n=t>=7.5&&t<11||t>=17&&t<21?1.7:t>=22||t<6?.35:1,r=Math.sin((this.target+1)*91.7+Math.floor(t))*43758.5,i=.6+(r-Math.floor(r))*.8,a=this.target===this.endIndex&&this.target!==this.startIndex,o=a?this.passengers:Math.round(this.passengers*(e?.32:.12)*i),s=this.track.cars/6,c=a?0:Math.round(110*s*n*i*(e?2.6:1)),l=Math.min(c,t4(this.track.cars)-(this.passengers-o));this.boardingStart=this.passengers,this.boardingEnd=this.passengers-o+l,this.boardingTime=Math.min(30,5+(o+l)/30),this.boardingProgress=0,this.dwellAfterBoarding=0}updateDoors(e){if(this.phase===`boarding`){if(this.doorOpen<1){this.doorOpen=Math.min(1,this.doorOpen+e/2);return}this.boardingProgress<1?(this.boardingProgress=Math.min(1,this.boardingProgress+e/this.boardingTime),this.passengers=Math.round(this.boardingStart+(this.boardingEnd-this.boardingStart)*this.boardingProgress),this.boardingProgress===1&&this.say(this.target===this.endIndex?`All passengers off. Close the doors to finish`:`Boarding complete — close the doors`,`info`)):this.dwellAfterBoarding+=e}else this.phase===`closing`&&(this.doorOpen=Math.max(0,this.doorOpen-e/2.6),this.doorOpen===0&&(this.doorSide=null,this.target===this.endIndex&&this.target!==this.startIndex?(this.phase=`finished`,this.events.push({type:`finished`})):(this.phase=`ready`,this.say(`Doors locked. Signal is green — depart when ready`,`good`))))}buildSchedule(){let{track:e}=this,t=e.maxKmh*.85/3.6,n=this.clock;this.schedule[this.startIndex]=n;for(let r=this.startIndex+1;r<=this.endIndex;r++){let i=0;for(let n=e.stopPoint(r-1);n<e.stopPoint(r);n+=10)i+=10/Math.min(e.speedLimit(n)/3.6,t);n+=20+t/1.4+t/1.1+Math.min(8,Math.max(0,r-this.startIndex-10))+i,this.schedule[r]=n}}get score(){return this.results.length?Math.round(this.results.reduce((e,t)=>e+t.total,0)/this.results.length):0}say(e,t){this.events.push({type:`message`,text:e,tone:t})}},d4=4.2,f4=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},p4=class{step;count;length;x;z;y;ground;ox;oz;stations;limits;line;direction;cars;trainLength;gauge;overhead;maxKmh;constructor(e,t=`forward`){this.line=e,this.direction=t,this.cars=e.cars??6,this.trainLength=this.cars*22,this.gauge=(e.gauge??1435)/1e3,this.overhead=e.power===`overhead`,this.maxKmh=e.maxKmh??80,this.step=e.step;let n=e.x.length;this.count=n,this.length=(n-1)*this.step;let r=Float64Array.from(e.x,e=>e/10),i=Float64Array.from(e.z,e=>e/10),a=new Float64Array(n),o=new Float64Array(n);for(let e=0;e<n;e++){let t=Math.max(0,e-1),s=Math.min(n-1,e+1),c=r[s]-r[t],l=i[s]-i[t],u=Math.hypot(c,l)||1,d=this.gapAtForward(e*this.step);a[e]=r[e]+-l/u*d,o[e]=i[e]+c/u*d}let s=e=>t===`reverse`?e.slice().reverse():e;this.x=s(t===`forward`?r:a),this.z=s(t===`forward`?i:o),this.ox=s(t===`forward`?a:r),this.oz=s(t===`forward`?o:i),this.y=s(Float64Array.from(e.rail,e=>e/100)),this.ground=s(Float64Array.from(e.ground,e=>e/100));let c=e.stations.map(e=>({...e,s:t===`forward`?e.s:this.length-e.s}));t===`reverse`&&c.reverse(),this.stations=c.map((e,t)=>({...e,index:t})),this.limits=this.buildLimits()}gapAtForward(e){let t=d4;for(let n of this.line.stations){if(n.side!==`R`)continue;let r=Math.abs(e-n.s);r<150&&(t=Math.max(t,d4+6.999999999999999*f4((150-r)/60)))}return t}sample(e,t){let n=Math.min(this.count-1.000001,Math.max(0,t/this.step)),r=n|0;return e[r]+(e[r+1]-e[r])*(n-r)}position(e,t=0,n=0,r={x:0,y:0,z:0}){if(r.x=this.sample(this.x,e),r.z=this.sample(this.z,e),r.y=this.sample(this.y,e)+n,e<0||e>this.length){let t=e<0?0:this.length,n=this.tangent(t);r.x+=n.x*(e-t),r.z+=n.z*(e-t)}if(t){let n=this.tangent(e);r.x+=-n.z*t,r.z+=n.x*t}return r}opposite(e,t=0,n={x:0,y:0,z:0}){return n.x=this.sample(this.ox,e),n.z=this.sample(this.oz,e),n.y=this.sample(this.y,e)+t,n}tangent(e){let t=Math.max(0,Math.min(this.length-6,e-3)),n=this.sample(this.x,t+6)-this.sample(this.x,t),r=this.sample(this.z,t+6)-this.sample(this.z,t),i=Math.hypot(n,r)||1;return{x:n/i,z:r/i}}curvature(e,t=20){let n=this.tangent(e-t),r=this.tangent(e+t);return Math.atan2(n.x*r.z-n.z*r.x,n.x*r.x+n.z*r.z)/(2*t)}rail(e){return this.sample(this.y,e)}groundAt(e){return this.sample(this.ground,e)}gradient(e){return(this.sample(this.y,e+8)-this.sample(this.y,e-8))/16}structure(e){let t=this.rail(e)-this.groundAt(e);return t>4?`elevated`:t<-5?`tunnel`:`grade`}buildLimits(){let e=this.count,t=new Float64Array(e);for(let n=0;n<e;n++)t[n]=Math.abs(this.curvature(n*this.step,24));let n=new Float64Array(e),r=Math.ceil(this.trainLength/this.step);for(let r=0;r<e;r++){let i=0,a=0;for(let n=Math.max(0,r-4);n<=Math.min(e-1,r+4);n++,a++)i+=t[n];let o=a&&i>0?a/i:1/0,s=Math.min(this.maxKmh,Math.floor(3.9*Math.sqrt(o)/5)*5),c=r*this.step;(c>this.length-260||c<60)&&(s=Math.min(s,35)),n[r]=Math.max(25,s)}let i=new Float64Array(e);for(let t=0;t<e;t++){let e=n[t];for(let i=Math.max(0,t-r);i<t;i++)e=Math.min(e,n[i]);i[t]=e}return i}speedLimit(e){return this.limits[Math.max(0,Math.min(this.count-1,Math.round(e/this.step)))]}nextRestriction(e,t=700){let n=this.speedLimit(e);for(let r=this.step;r<=t;r+=this.step){let t=this.speedLimit(e+r);if(t<n)return{distance:r,limit:t}}return null}stopPoint(e){return this.stations[e].s+this.trainLength/2}},m4;{let e=m4||={};e.Small=`small`,e.Medium=`medium`}var h4;{let e=h4||={};e.General=`General`,e.ParentalGuidance=`ParentalGuidance`,e.Teen=`Teen`,e.MatureAudience=`MatureAudience`}var g4;{let e=g4||={};e.SizeChanged=`bannerAdSizeChanged`,e.Loaded=`bannerAdLoaded`,e.FailedToLoad=`bannerAdFailedToLoad`,e.Opened=`bannerAdOpened`,e.Closed=`bannerAdClosed`,e.AdImpression=`bannerAdImpression`,e.AdPaid=`bannerAdPaid`}var _4;{let e=_4||={};e.TOP_CENTER=`TOP_CENTER`,e.CENTER=`CENTER`,e.BOTTOM_CENTER=`BOTTOM_CENTER`}var v4;{let e=v4||={};e.BANNER=`BANNER`,e.FULL_BANNER=`FULL_BANNER`,e.LARGE_BANNER=`LARGE_BANNER`,e.MEDIUM_RECTANGLE=`MEDIUM_RECTANGLE`,e.LEADERBOARD=`LEADERBOARD`,e.ADAPTIVE_BANNER=`ADAPTIVE_BANNER`,e.SMART_BANNER=`SMART_BANNER`}var y4;{let e=y4||={};e.Loaded=`interstitialAdLoaded`,e.FailedToLoad=`interstitialAdFailedToLoad`,e.Showed=`interstitialAdShowed`,e.FailedToShow=`interstitialAdFailedToShow`,e.Dismissed=`interstitialAdDismissed`,e.AdImpression=`interstitialAdImpression`}var b4;{let e=b4||={};e.Loaded=`onRewardedInterstitialAdLoaded`,e.FailedToLoad=`onRewardedInterstitialAdFailedToLoad`,e.Showed=`onRewardedInterstitialAdShowed`,e.FailedToShow=`onRewardedInterstitialAdFailedToShow`,e.Dismissed=`onRewardedInterstitialAdDismissed`,e.Rewarded=`onRewardedInterstitialAdReward`,e.AdImpression=`onRewardedInterstitialAdImpression`}var x4;{let e=x4||={};e.adClicked=`onRewardedVideoAdClicked`,e.Loaded=`onRewardedVideoAdLoaded`,e.FailedToLoad=`onRewardedVideoAdFailedToLoad`,e.Showed=`onRewardedVideoAdShowed`,e.FailedToShow=`onRewardedVideoAdFailedToShow`,e.Dismissed=`onRewardedVideoAdDismissed`,e.Rewarded=`onRewardedVideoAdReward`,e.AdImpression=`onRewardedVideoAdImpression`}var S4;{let e=S4||={};e.NOT_REQUIRED=`NOT_REQUIRED`,e.OBTAINED=`OBTAINED`,e.REQUIRED=`REQUIRED`,e.UNKNOWN=`UNKNOWN`}var C4;{let e=C4||={};e[e.DISABLED=0]=`DISABLED`,e[e.EEA=1]=`EEA`,e[e.NOT_EEA=2]=`NOT_EEA`,e[e.US=3]=`US`,e[e.OTHER=4]=`OTHER`}var w4;{let e=w4||={};e[e.Unknown=0]=`Unknown`,e[e.Estimated=1]=`Estimated`,e[e.PublisherProvided=2]=`PublisherProvided`,e[e.Precise=3]=`Precise`}var T4;{let e=T4||={};e.Loaded=`appOpenAdLoaded`,e.FailedToLoad=`appOpenAdFailedToLoad`,e.Opened=`appOpenAdOpened`,e.Closed=`appOpenAdClosed`,e.FailedToShow=`appOpenAdFailedToShow`,e.AdImpression=`appOpenAdImpression`}var E4;{let e=E4||={};e.Loaded=`nativeAdLoaded`,e.FailedToLoad=`nativeAdFailedToLoad`,e.Clicked=`nativeAdClicked`,e.AdImpression=`nativeAdImpression`,e.Opened=`nativeAdOpened`,e.Closed=`nativeAdClosed`,e.AdPaid=`nativeAdPaid`}var e3=e(`AdMob`,{web:()=>C(()=>import(`./web-GiIVe9yN.js`).then(e=>()=>new e.AdMobWeb),[],import.meta.url)}),t3={banner:`ca-app-pub-3940256099942544/9214589741`,interstitial:`ca-app-pub-3940256099942544/1033173712`,rewarded:`ca-app-pub-3940256099942544/5224354917`},n3=18e4,r3=i.isNativePlatform(),i3,a3=0,o3=!1,s3=!1,c3;async function l3(){if(!r3)return!1;try{await e3.initialize({initializeForTesting:!0,maxAdContentRating:h4.General})}catch(e){return console.warn(`AdMob unavailable`,e),!1}try{let e=await e3.requestConsentInfo();return e.status===S4.REQUIRED&&e.isConsentFormAvailable&&(e=await e3.showConsentForm()),e.canRequestAds}catch(e){return console.warn(`Consent check failed`,e),!0}}function u3(){return i3??=l3().then(e=>(e&&m3(),e))}async function d3(){await u3()&&await e3.showPrivacyOptionsForm().catch(()=>{})}async function f3(e){if(await u3())try{e&&!s3?(s3=!0,c3??=await e3.addListener(g4.SizeChanged,({height:e})=>p3(s3?e:0)),await e3.showBanner({adId:t3.banner,adSize:v4.ADAPTIVE_BANNER,position:_4.BOTTOM_CENTER,isTesting:!0})):!e&&s3&&(s3=!1,p3(0),await e3.removeBanner())}catch(e){s3=!1,p3(0),console.warn(`banner`,e)}}var p3=e=>document.documentElement.style.setProperty(`--ad-bottom`,`${e}px`);async function m3(){try{await e3.prepareInterstitial({adId:t3.interstitial,isTesting:!0}),o3=!0}catch{o3=!1}}async function h3(){if(!(!await u3()||Date.now()-a3<n3)){if(!o3)return void m3();a3=Date.now(),o3=!1,await e3.showInterstitial().catch(e=>console.warn(`interstitial`,e)),m3()}}async function g3(){if(!await u3())return!1;try{return await e3.prepareRewardVideoAd({adId:t3.rewarded,isTesting:!0}),!!await e3.showRewardVideoAd()}catch(e){return console.warn(`rewarded`,e),!1}}var _3;{let e=_3||={};e[e.Flush=0]=`Flush`,e[e.Add=1]=`Add`}var v3=e(`TextToSpeech`,{web:()=>C(()=>import(`./web-_TIFcnxd.js`).then(e=>()=>new e.TextToSpeechWeb),[],import.meta.url)});`speechSynthesis`in window&&window.speechSynthesis;var y3={en:`English`,hi:`हिन्दी`,kn:`ಕನ್ನಡ`,mr:`मराठी`,bn:`বাংলা`,ta:`தமிழ்`,te:`తెలుగు`,gu:`ગુજરાતી`,ml:`മലയാളം`},b3=(e,t,n)=>n.side===`L`?e:t,x3={en:{welcome:e=>`Welcome aboard. This train is for ${e.terminus}.`,next:e=>`Next station, ${e.station}. Doors will open on the ${b3(`left`,`right`,e)}.`,arriving:e=>`${e.station}.${e.change?` Change here for ${e.change}.`:``} Please mind the gap.`,doorsClosing:()=>`Doors are closing.`,terminus:e=>`This is ${e.station}. This train terminates here. Please alight.`},hi:{welcome:e=>`मेट्रो में आपका स्वागत है। यह ट्रेन ${e.terminus} जाएगी।`,next:e=>`अगला स्टेशन ${e.station} है।`,arriving:e=>`${e.station}। दरवाज़े ${b3(`बाईं`,`दाईं`,e)} ओर खुलेंगे।`,doorsClosing:()=>`दरवाज़े बंद हो रहे हैं।`,terminus:e=>`${e.station}। यह ट्रेन यहीं समाप्त होती है।`},kn:{welcome:e=>`ಮೆಟ್ರೋಗೆ ಸ್ವಾಗತ. ಈ ರೈಲು ${e.terminus} ಕಡೆಗೆ ಹೋಗುತ್ತದೆ.`,next:e=>`ಮುಂದಿನ ನಿಲ್ದಾಣ ${e.station}.`,arriving:e=>`${e.station}. ಬಾಗಿಲುಗಳು ${b3(`ಎಡಭಾಗದಲ್ಲಿ`,`ಬಲಭಾಗದಲ್ಲಿ`,e)} ತೆರೆಯುತ್ತವೆ.`,doorsClosing:()=>`ಬಾಗಿಲುಗಳು ಮುಚ್ಚುತ್ತಿವೆ.`,terminus:e=>`${e.station}. ಈ ರೈಲು ಇಲ್ಲಿಗೆ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ.`},mr:{welcome:e=>`मेट्रोमध्ये आपले स्वागत आहे. ही गाडी ${e.terminus} येथे जाणार आहे.`,next:e=>`पुढील स्थानक ${e.station}.`,arriving:e=>`${e.station}. दरवाजे ${b3(`डाव्या`,`उजव्या`,e)} बाजूस उघडतील.`,doorsClosing:()=>`दरवाजे बंद होत आहेत.`,terminus:e=>`${e.station}. ही गाडी येथे संपते.`},bn:{welcome:e=>`মেট্রোতে আপনাকে স্বাগত। এই ট্রেনটি ${e.terminus} যাবে।`,next:e=>`পরবর্তী স্টেশন ${e.station}।`,arriving:e=>`${e.station}। দরজা ${b3(`বাঁ`,`ডান`,e)} দিকে খুলবে।`,doorsClosing:()=>`দরজা বন্ধ হচ্ছে।`,terminus:e=>`${e.station}। এই ট্রেনটি এখানেই শেষ হচ্ছে।`},ta:{welcome:e=>`மெட்ரோ ரயிலுக்கு உங்களை வரவேற்கிறோம். இந்த ரயில் ${e.terminus} செல்லும்.`,next:e=>`அடுத்த நிலையம் ${e.station}.`,arriving:e=>`${e.station}. கதவுகள் ${b3(`இடது`,`வலது`,e)} பக்கம் திறக்கும்.`,doorsClosing:()=>`கதவுகள் மூடப்படுகின்றன.`,terminus:e=>`${e.station}. இந்த ரயில் இத்துடன் முடிவடைகிறது.`},te:{welcome:e=>`మెట్రోకు స్వాగతం. ఈ రైలు ${e.terminus} వెళ్తుంది.`,next:e=>`తదుపరి స్టేషన్ ${e.station}.`,arriving:e=>`${e.station}. తలుపులు ${b3(`ఎడమ`,`కుడి`,e)} వైపు తెరుచుకుంటాయి.`,doorsClosing:()=>`తలుపులు మూసుకుంటున్నాయి.`,terminus:e=>`${e.station}. ఈ రైలు ఇక్కడితో ముగుస్తుంది.`},gu:{welcome:e=>`મેટ્રોમાં આપનું સ્વાગત છે. આ ટ્રેન ${e.terminus} જશે.`,next:e=>`આગળનું સ્ટેશન ${e.station}.`,arriving:e=>`${e.station}. દરવાજા ${b3(`ડાબી`,`જમણી`,e)} બાજુ ખુલશે.`,doorsClosing:()=>`દરવાજા બંધ થઈ રહ્યા છે.`,terminus:e=>`${e.station}. આ ટ્રેન અહીં સમાપ્ત થાય છે.`},ml:{welcome:e=>`മെട്രോയിലേക്ക് സ്വാഗതം. ഈ ട്രെയിൻ ${e.terminus} വരെ പോകും.`,next:e=>`അടുത്ത സ്റ്റേഷൻ ${e.station}.`,arriving:e=>`${e.station}. വാതിലുകൾ ${b3(`ഇടതു`,`വലതു`,e)} വശത്ത് തുറക്കും.`,doorsClosing:()=>`വാതിലുകൾ അടയുന്നു.`,terminus:e=>`${e.station}. ഈ ട്രെയിൻ ഇവിടെ അവസാനിക്കുന്നു.`}};function S3(e,t,n){return t===n?e.kn??e.name:t===`hi`?e.hi??e.name:e.name}function C3(e,t,n){let r=n.languages[0];return(e===`doorsClosing`?n.languages.filter(e=>e===r||e===`en`):n.languages).map(i=>({lang:i,text:x3[i][e]({station:S3(t,i,r),terminus:S3(n.terminus,i,r),side:t.side,change:n.change})}))}var w3=class{enabled=!0;muted={};onSubtitle=()=>{};queue=[];speaking=!1;generation=0;native=i.isNativePlatform();supported=new Map;announce(e){let t=e.filter(e=>!this.muted[e.lang]);t.length&&(this.onSubtitle(t),this.enabled&&(this.queue=t.slice(),this.speaking||this.pump()))}stop(){this.generation++,this.queue=[],this.speaking=!1,this.native?v3.stop().catch(()=>{}):window.speechSynthesis?.cancel()}async available(e){if(!this.native)return!0;let t=this.supported.get(e);return t===void 0&&(t=await v3.isLanguageSupported({lang:`${e}-IN`}).then(e=>e.supported).catch(()=>!1),this.supported.set(e,t)),t}async pump(){let e=this.generation;for(this.speaking=!0;this.queue.length&&e===this.generation;){let e=this.queue.shift();if(await this.available(e.lang))try{this.native?await v3.speak({text:e.text,lang:`${e.lang}-IN`,rate:.95,queueStrategy:_3.Add}):await this.speakWeb(e)}catch{}}e===this.generation&&(this.speaking=!1)}speakWeb(e){let t=window.speechSynthesis;if(!t)return Promise.resolve();let n=`${e.lang}-IN`,r=t.getVoices(),i=r.find(e=>e.lang.replace(`_`,`-`)===n)??r.find(t=>t.lang.startsWith(e.lang));return r.length&&!i?Promise.resolve():new Promise(r=>{let a=new SpeechSynthesisUtterance(e.text);a.lang=n,i&&(a.voice=i),a.rate=.95,a.onend=a.onerror=()=>r(),t.speak(a),setTimeout(r,12e3)})}},T3=`metro-drive-settings`,E3={quality:`auto`,volume:.8,announce:!0,muted:{},goldUnlocked:!1,bestScores:{}};function e6(e){try{localStorage.setItem(T3,JSON.stringify(e))}catch{}}function t6(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ps;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=n6(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=n6(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function n6(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?se:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new wo(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function r6(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function i6(e,t=Math.PI/3,n=1e-4){n=Math.max(n,2**-52);let r=e.index?e.toNonIndexed():e,i=r.attributes.position,a=i.count,o;if(i.isBufferAttribute===!0&&i.itemSize===3&&i.normalized===!1)o=i.array;else{o=new Float64Array(a*3);for(let e=0;e<a;e++)o[3*e+0]=i.getX(e),o[3*e+1]=i.getY(e),o[3*e+2]=i.getZ(e)}let s=Math.cos(t),c=(1+1e-10)/n,l=a/3,u=new Float64Array(l*3);for(let e=0;e<l;e++){let t=9*e,n=o[t+0],r=o[t+1],i=o[t+2],a=o[t+3],s=o[t+4],c=o[t+5],l=o[t+6],d=o[t+7],f=o[t+8],p=l-a,m=d-s,h=f-c,g=n-a,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);u[3*e+0]=y*S,u[3*e+1]=b*S,u[3*e+2]=x*S}let d=new Int32Array(a),f=new Float64Array(a*3),p=1;for(;p<a*2;)p<<=1;let m=p-1,h=new Int32Array(p),g=0;for(let e=0;e<a;e++){let t=3*e,n=Math.trunc(o[t+0]*c),r=Math.trunc(o[t+1]*c),i=Math.trunc(o[t+2]*c),a=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&m;for(;;){let t=h[a];if(t===0){let t=3*g;f[t+0]=n,f[t+1]=r,f[t+2]=i,h[a]=g+1,d[e]=g++;break}let o=3*(t-1);if(f[o+0]===n&&f[o+1]===r&&f[o+2]===i){d[e]=t-1;break}a=a+1&m}}let _=new Int32Array(g+1);for(let e=0;e<a;e++)_[d[e]+1]++;for(let e=0;e<g;e++)_[e+1]+=_[e];let v=new Int32Array(a),y=_.slice(0,g);for(let e=0;e<l;e++){let t=3*e;v[y[d[t+0]]++]=e,v[y[d[t+1]]++]=e,v[y[d[t+2]]++]=e}let b=new Float32Array(a*3);for(let e=0;e<l;e++){let t=3*e,n=u[t+0],r=u[t+1],i=u[t+2];for(let e=0;e<3;e++){let a=t+e,o=d[a],c=0,l=0,f=0;for(let e=_[o],t=_[o+1];e<t;e++){let t=3*v[e],a=u[t+0],o=u[t+1],d=u[t+2];n*a+r*o+i*d>s&&(c+=a,l+=o,f+=d)}let p=1/(Math.sqrt(c*c+l*l+f*f)||1);b[3*a+0]=c*p,b[3*a+1]=l*p,b[3*a+2]=f*p}}return r.setAttribute(`normal`,new wo(b,3,!1)),r}var a6={night:{value:0},time:{value:0}},o6={indoors:!1,frustum:new xl},s6=[.88,0,0,0],c6=[.55,.05,0,0],l6=[.38,.85,0,0],u6=[.5,0,.16,0],d6=[.4,0,0,.35],f6=class{pos=new Float32Array(768);nor=new Float32Array(768);col=new Uint8Array(1024);sur=new Uint8Array(1024);idx=new Uint32Array(1024);nv=0;ni=0;r=200;g=200;b=200;tint=0;s0=224;s1=0;s2=0;s3=0;paint(e,t=s6,n=!1){return this.r=e>>16&255,this.g=e>>8&255,this.b=e&255,this.tint=n?255:0,this.s0=Math.round(t[0]*255),this.s1=Math.round(t[1]*255),this.s2=Math.round(Math.min(1,t[2])*255),this.s3=Math.round(Math.min(1,t[3])*255),this}get vertexCount(){return this.nv}reserve(e,t){if((this.nv+e)*3>this.pos.length){let t=this.pos.length;for(;(this.nv+e)*3>t;)t*=2;this.pos=m6(this.pos,new Float32Array(t)),this.nor=m6(this.nor,new Float32Array(t)),this.col=m6(this.col,new Uint8Array(t/3*4)),this.sur=m6(this.sur,new Uint8Array(t/3*4))}if(this.ni+t>this.idx.length){let e=this.idx.length;for(;this.ni+t>e;)e*=2;this.idx=m6(this.idx,new Uint32Array(e))}}vertex(e,t,n,r,i,a){let o=this.nv++,s=o*3;this.pos[s]=e,this.pos[s+1]=t,this.pos[s+2]=n,this.nor[s]=r,this.nor[s+1]=i,this.nor[s+2]=a;let c=o*4;return this.col[c]=this.r,this.col[c+1]=this.g,this.col[c+2]=this.b,this.col[c+3]=this.tint,this.sur[c]=this.s0,this.sur[c+1]=this.s1,this.sur[c+2]=this.s2,this.sur[c+3]=this.s3,o}quad(e,t,n,r,i,a,o,s,c,l,u,d){let f=o-e,p=s-t,m=c-n,h=l-r,g=u-i,_=d-a,v=p*_-m*g,y=m*h-f*_,b=f*g-p*h,x=Math.hypot(v,y,b)||1;v/=x,y/=x,b/=x,this.reserve(4,6);let S=this.vertex(e,t,n,v,y,b);this.vertex(r,i,a,v,y,b),this.vertex(o,s,c,v,y,b),this.vertex(l,u,d,v,y,b);let C=this.ni,w=this.idx;w[C]=S,w[C+1]=S+1,w[C+2]=S+2,w[C+3]=S,w[C+4]=S+2,w[C+5]=S+3,this.ni+=6}triangle(e,t,n,r,i,a,o,s,c){let l=r-e,u=i-t,d=a-n,f=o-e,p=s-t,m=c-n,h=u*m-d*p,g=d*f-l*m,_=l*p-u*f,v=Math.hypot(h,g,_)||1;h/=v,g/=v,_/=v,this.reserve(3,3);let y=this.vertex(e,t,n,h,g,_);this.vertex(r,i,a,h,g,_),this.vertex(o,s,c,h,g,_),this.idx[this.ni++]=y,this.idx[this.ni++]=y+1,this.idx[this.ni++]=y+2}box(e,t,n,r,i,a,o=0,s=`bottom`){let c=Math.cos(o),l=Math.sin(o),u=r/2,d=a/2,f=c*u,p=-l*u,m=l*d,h=c*d,g=t-i/2,_=t+i/2,v=e-f-m,y=n-p-h,b=e+f-m,x=n+p-h,S=e+f+m,C=n+p+h,w=e-f+m,T=n-p+h;this.quad(v,_,y,w,_,T,S,_,C,b,_,x),s===`none`&&this.quad(v,g,y,b,g,x,S,g,C,w,g,T),this.quad(w,g,T,S,g,C,S,_,C,w,_,T),this.quad(b,g,x,v,g,y,v,_,y,b,_,x),s!==`ends`&&(this.quad(S,g,C,b,g,x,b,_,x,S,_,C),this.quad(v,g,y,w,g,T,w,_,T,v,_,y))}strut(e,t,n,r,i,a,o){let s=r-e,c=i-t,l=a-n,u=Math.hypot(s,c,l);if(u<1e-4)return;let d=-l,f=s,p=Math.hypot(d,f);p<1e-4?(d=1,f=0):(d/=p,f/=p);let m=(c*f-l*0)/u,h=(l*d-s*f)/u,g=(s*0-c*d)/u,_=o/2;d*=_,f*=_,m*=_,h*=_,g*=_;let v=(r,i,a)=>[e+s*a+d*r+m*i,t+c*a+h*i,n+l*a+f*r+g*i];for(let[e,t,n,r]of[[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1],[1,-1,1,1]]){let i=v(e,t,0),a=v(n,r,0),o=v(n,r,1),s=v(e,t,1);this.quad(...i,...a,...o,...s)}}cylinder(e,t,n,r,i,a,o=8,s=!0){let c=t+a;for(let a=0;a<o;a++){let l=a/o*Math.PI*2,u=(a+1)/o*Math.PI*2,d=Math.cos(l),f=Math.sin(l),p=Math.cos(u),m=Math.sin(u);i>0?this.quad(e+p*r,t,n+m*r,e+d*r,t,n+f*r,e+d*i,c,n+f*i,e+p*i,c,n+m*i):this.triangle(e+p*r,t,n+m*r,e+d*r,t,n+f*r,e,c,n),s&&i>0&&this.triangle(e,c,n,e+p*i,c,n+m*i,e+d*i,c,n+f*i)}}geometry(e,t){this.append(e,t,!1)}baked(e,t,n){let r=this.nv;if(this.append(e,t,!0),n===void 0)return;let i=this.col;for(let e=r*4;e<this.nv*4;e+=4)i[e+3]<128||(i[e]=n>>16&255,i[e+1]=n>>8&255,i[e+2]=n&255,i[e+3]=0)}append(e,t,n){let r=e.attributes.position,i=e.attributes.normal,a=e.index,o=r.count;this.reserve(o,a?a.count:o);let s=this.nv,c=t?.elements,l=t?p6.getNormalMatrix(t).elements:void 0,u=n?e.attributes.paint.array:void 0,d=n?e.attributes.surface.array:void 0;for(let e=0;e<o;e++){let t=r.getX(e),n=r.getY(e),a=r.getZ(e),o=i?i.getX(e):0,s=i?i.getY(e):1,f=i?i.getZ(e):0;if(c&&l){let e=t,r=n,i=a;t=c[0]*e+c[4]*r+c[8]*i+c[12],n=c[1]*e+c[5]*r+c[9]*i+c[13],a=c[2]*e+c[6]*r+c[10]*i+c[14];let u=l[0]*o+l[3]*s+l[6]*f,d=l[1]*o+l[4]*s+l[7]*f,p=l[2]*o+l[5]*s+l[8]*f,m=Math.hypot(u,d,p)||1;o=u/m,s=d/m,f=p/m}let p=this.vertex(t,n,a,o,s,f);if(u&&d)for(let t=0;t<4;t++)this.col[p*4+t]=u[e*4+t],this.sur[p*4+t]=d[e*4+t]}let f=t?t.determinant()<0:!1,p=a?a.count:o;for(let e=0;e<p;e+=3){let t=a?a.getX(e):e,n=a?a.getX(e+1):e+1,r=a?a.getX(e+2):e+2;this.idx[this.ni++]=s+t,this.idx[this.ni++]=s+(f?r:n),this.idx[this.ni++]=s+(f?n:r)}}build(){if(!this.ni)return null;let e=new ps;e.setAttribute(`position`,new wo(this.pos.slice(0,this.nv*3),3)),e.setAttribute(`normal`,new wo(this.nor.slice(0,this.nv*3),3)),e.setAttribute(`paint`,new wo(this.col.slice(0,this.nv*4),4,!0)),e.setAttribute(`surface`,new wo(this.sur.slice(0,this.nv*4),4,!0));let t=this.idx.subarray(0,this.ni);return e.setIndex(new wo(this.nv<65536?Uint16Array.from(t):t.slice(),1)),e.computeBoundingSphere(),e}mesh(e=v6(),t=!1,n=!0){let r=this.build();if(!r)return null;let i=new J(r,e);return i.castShadow=t,i.receiveShadow=n,i}},p6=new U;function m6(e,t){return t.set(e),t}function h6(e,t){let n=new mp({name:e});return n.onBeforeCompile=function(e){return t=>{t.uniforms.uNight=a6.night,t.uniforms.uLift=e,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 paint;
attribute vec4 surface;
varying vec3 vPaint;
varying vec4 vSurface;`).replace(`#include <color_vertex>`,`#include <color_vertex>
      vPaint = paint.rgb * paint.rgb * (paint.rgb * 0.2 + 0.8);
      #ifdef USE_INSTANCING_COLOR
        if (paint.a > 0.5) vPaint *= instanceColor.rgb;
      #endif
      vSurface = surface;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uNight;
uniform float uLift;
varying vec3 vPaint;
varying vec4 vSurface;`).replace(`#include <color_fragment>`,`diffuseColor.rgb *= vPaint;`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = vSurface.x;`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = vSurface.y;`).replace(`#include <emissivemap_fragment>`,`totalEmissiveRadiance += vPaint * ((vSurface.z + uLift) * uNight + vSurface.w) * 4.0;`)}}({value:t}),n}var g6,_6;function v6(){return g6??=h6(`uber`,0)}function y6(){return _6??=h6(`lit`,.085)}var b6=/lamp|head|tail|glow/;function x6(e){if(e.name===`tint`)return{color:0xffffff,surface:[e.roughness,e.metalness,0,0],tint:!0};let t=0,n=0,r=e.emissive,i=r?Math.max(r.r,r.g,r.b)*e.emissiveIntensity:0;return i>.01&&(b6.test(e.name)?t=Math.min(1,i/4):n=Math.min(1,i/8)),{color:e.color.getHex(),surface:[e.roughness,e.metalness,t,n],tint:!1}}function S6(e,t=()=>!1,n=x6){e.updateMatrixWorld(!0);let r=e.matrixWorld.clone().invert(),i=new f6,a=new Map;e.traverse(e=>{if(!e.isMesh)return;let o=e.material,s=r.clone().multiply(e.matrixWorld);if(o.transparent||o.map||t(o)){let t=a.get(o);t||a.set(o,t=[]),t.push(e.geometry.clone().applyMatrix4(s))}else{let t=n(o);i.paint(t.color,t.surface,t.tint).geometry(e.geometry,s)}});let o=[];for(let[e,t]of a){let n=t.length>1?t6(t):t[0];n&&o.push({geometry:n,material:e})}return{solid:i.build(),rest:o}}var C6=[0xffffff,0xd6e6f5,0xcfe8de,0xe4ddf2,0xd9dee4,0xefe3d0],w6=[0x9c968c,0xb4ab9e,9078140,0xc9c2b4,0xa89e90,8358544],T6=[[`auto`,.2],[`car_hatch`,.18],[`car_sedan`,.14],[`car_suv`,.08],[`scooter`,.14],[`bike`,.14],[`bus`,.06],[`truck`,.03],[`tempo`,.03]],E6=(e=[],t=[])=>[...T6.filter(([e])=>!t.includes(e)),...e],eb={language:`hi`,homes:[0xe8d3b0,0xd9a07a,0xc7785a,0xf2ead8,0xe6c79c,0xcfc3b0,0xf4e3c1,0xd8b59a,0xbdd1c9,0xefcfc0],commercial:C6,roofs:w6,homeLayers:[`window`,`balcony`,`pair`,`grill`,`window`,`balcony`],storeys:[2,4],towers:.03,tiled:0,trees:[[`tree_round`,.4],[`tree_broad`,.25],[`tree_amaltas`,.15],[`tree_ashoka`,.2]],vehicles:E6([[`erickshaw`,.1]]),buses:[3050327,0xc0392b,2060210]},tb={bengaluru:{language:`kn`,homes:[0xf3e3c3,0xfaf6ec,0xf1c9a5,0xe9b7a6,0xbfd7e8,0xd9e8c2,0xf6d776,0xd7a57f,13484e3,0xf7f0d5,0xe5e0d6,0xbfa08a,0xf0a25a,0x9fd3c7],homeLayers:[`window`,`balcony`,`grill`,`pair`,`window`,`apartment`],storeys:[2,4],towers:.04,tiled:.08,trees:[[`tree_broad`,.32],[`tree_gulmohar`,.14],[`tree_jacaranda`,.12],[`tree_round`,.2],[`tree_palm`,.12],[`tree_ashoka`,.1]],vehicles:E6(),buses:[2060210,3050327,6986705]},delhi:{storeys:[2,5]},gurugram:{storeys:[3,6],towers:.14},noida:{storeys:[3,6],towers:.12},faridabad:{},ghaziabad:{},meerut:{storeys:[2,3],towers:.005},mumbai:{language:`mr`,homes:[0xe9e5da,0xcfd3d0,0xd9c7b0,0xbfd0d8,0xf0d9c0,0xa9b9b0,0xe8e1c8,0xc9b8a8,0xf2efe6],homeLayers:[`window`,`grill`,`tower`,`apartment`,`grill`,`arched`],storeys:[3,7],towers:.16,tiled:.05,trees:[[`tree_palm`,.34],[`tree_broad`,.3],[`tree_gulmohar`,.14],[`tree_round`,.22]],vehicles:E6([[`taxi_mumbai`,.18]],[`car_sedan`]),buses:[0xc0231b,0xc0231b,0xd8d8d4]},thane:{},navimumbai:{},pune:{language:`mr`,homes:[0xf0e0c0,0xd8b79a,0xf4eee0,0xc9d9cf,0xe7c0a0,0xd2c4b2],storeys:[2,5],trees:[[`tree_broad`,.35],[`tree_round`,.3],[`tree_gulmohar`,.2],[`tree_ashoka`,.15]],vehicles:E6([[`bike`,.1],[`scooter`,.1]])},nagpur:{language:`mr`,homes:[0xf5dcb4,0xeec39a,0xf6efe0,0xd9a57a,0xcddbc4],towers:.015,trees:[[`tree_broad`,.35],[`tree_round`,.3],[`tree_gulmohar`,.2],[`tree_ashoka`,.15]]},kolkata:{language:`bn`,homes:[0xe8c25a,0xd9a93a,0xefd9a0,0xc46a4a,0xf0e6c8,0xe3b566,0xd8ccb4,0xbcd0c0],homeLayers:[`arched`,`arched`,`window`,`balcony`,`grill`,`pair`],storeys:[2,5],towers:.05,trees:[[`tree_palm`,.25],[`tree_broad`,.4],[`tree_round`,.25],[`tree_gulmohar`,.1]],vehicles:E6([[`taxi_kolkata`,.2],[`erickshaw`,.06]],[`car_sedan`,`auto`]),buses:[2381478,0xd9b21f,0xc0392b]},chennai:{language:`ta`,homes:[0xf7f1e1,0xf2c4c4,0xc7e3f0,0xf9e29c,0xd4efc7,0xf4d0ac,0xe5d5f0],storeys:[2,4],tiled:.1,trees:[[`tree_palm`,.3],[`tree_round`,.35],[`tree_broad`,.2],[`tree_gulmohar`,.15]],vehicles:E6(),buses:[3050327,2060210,0xc0392b]},hyderabad:{language:`te`,extra:[`دواخانہ`,`بیکری`,`کپڑا گھر`,`ہوٹل`],homes:[0xf2ead3,0xe4d6b5,0xcfe0c8,0xf0cfa8,0xf8f4ea,0xd7c2e0,0xf5d88a],storeys:[2,4],towers:.08,trees:[[`tree_round`,.35],[`tree_gulmohar`,.2],[`tree_broad`,.25],[`tree_palm`,.1],[`tree_ashoka`,.1]],vehicles:E6(),buses:[0xc0392b,3050327,2060210]},ahmedabad:{language:`gu`,homes:[0xf0e2c4,0xd9c3a0,0xc98b64,0xf7f2e6,0xe2b896,0xcfd8cf],storeys:[2,4],trees:[[`tree_round`,.45],[`tree_broad`,.25],[`tree_ashoka`,.15],[`tree_palm`,.15]],vehicles:E6([[`bike`,.1],[`scooter`,.06]]),buses:[0xc0392b,0xe67e22]},surat:{},jaipur:{homes:[0xd9846a,13596e3,0xe39a7d,0xc96b58,0xe8a889,0xd27862,0xf0b89a],commercial:[0xd9846a,0xe39a7d,0xf2d7c4,0xffffff],homeLayers:[`jharokha`,`jharokha`,`window`,`balcony`,`pair`],storeys:[2,3],towers:.01,trees:[[`tree_round`,.6],[`tree_ashoka`,.2],[`tree_amaltas`,.2]],vehicles:E6([[`erickshaw`,.12]])},lucknow:{homes:[0xeddcb5,0xd8b26a,0xf3e7cc,0xc99a72,0xe9c7a9,0xdfe1d3],homeLayers:[`arched`,`window`,`balcony`,`pair`,`grill`],towers:.015,trees:[[`tree_round`,.35],[`tree_broad`,.35],[`tree_amaltas`,.15],[`tree_ashoka`,.15]]},kanpur:{storeys:[2,4],towers:.01},agra:{homes:[0xd9a27b,0xc98a6a,0xeed9b8,0xe3c2a0,0xb9785a],storeys:[1,3],towers:0},indore:{homes:[0xf2e3c6,0xd6b18e,0xf7efe0,0xc9d7c6,0xe8b7a2],towers:.015},bhopal:{homes:[0xf4ead2,0xd9c6a8,0xc8d9e0,0xe9c7b4,0xfaf4e8],towers:.01},patna:{homes:[0xe9d0a8,0xd48f6c,0xf2e8d4,0xc9b69c,0xd9dcc3],towers:.01},kochi:{language:`ml`,homes:[0xfbf8f0,0xf6e7b0,0xbfe0d0,0xf4c7b2,0xc9ddf0,0xf2d9e6],storeys:[1,3],tiled:.55,trees:[[`tree_palm`,.55],[`tree_banana`,.18],[`tree_broad`,.27]],vehicles:E6(),buses:[0xc0392b,2060210]}};function nb(e=`bengaluru`){let t={thane:`mumbai`,navimumbai:`mumbai`,surat:`ahmedabad`};return{...eb,...tb[t[e]??e]}}var rb=[`MOBILES`,`ELECTRONICS`,`SUPER MART`,`BAKERY`,`MEDICALS`,`SILKS`,`SWEETS`,`HARDWARE`,`TEXTILES`,`OPTICALS`,`JEWELLERS`,`STATIONERY`,`TIFFINS`,`JUICE BAR`,`TAILORS`,`CYBER CAFE`],ib={kn:[`ಮೆಡಿಕಲ್ಸ್`,`ಹೋಟೆಲ್`,`ಬೇಕರಿ`,`ದರ್ಶಿನಿ`,`ಸೂಪರ್ ಮಾರ್ಕೆಟ್`,`ಜ್ಯೂಸ್ ಸೆಂಟರ್`,`ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್`,`ಬಟ್ಟೆ ಅಂಗಡಿ`,`ಹೂವಿನ ಅಂಗಡಿ`,`ಕಿರಾಣಿ ಅಂಗಡಿ`],hi:[`मेडिकल स्टोर`,`भोजनालय`,`मिठाई भंडार`,`किराना स्टोर`,`वस्त्रालय`,`जूस कॉर्नर`,`इलेक्ट्रॉनिक्स`,`बेकरी`,`आभूषण`,`डेयरी`],mr:[`मेडिकल`,`उपहार गृह`,`मिठाई`,`किराणा स्टोअर्स`,`कापड दुकान`,`स्वीट मार्ट`,`इलेक्ट्रिकल्स`,`बेकरी`,`सराफ`,`डेअरी`],bn:[`ওষুধের দোকান`,`মিষ্টান্ন ভাণ্ডার`,`বস্ত্রালয়`,`হোটেল`,`স্টেশনারি`,`ইলেকট্রনিক্স`,`চা ঘর`,`বেকারি`,`গহনা`,`মুদিখানা`],ta:[`மருந்தகம்`,`உணவகம்`,`பேக்கரி`,`மளிகைக் கடை`,`ஜவுளிக் கடை`,`இனிப்பகம்`,`மின்சாதனங்கள்`,`பழச்சாறு`,`நகைக் கடை`,`பூக்கடை`],te:[`మెడికల్స్`,`హోటల్`,`బేకరీ`,`కిరాణా స్టోర్`,`వస్త్రాలయం`,`స్వీట్ హౌస్`,`ఎలక్ట్రానిక్స్`,`జ్యూస్ సెంటర్`,`జ్యువెలర్స్`,`పూల దుకాణం`],gu:[`મેડિકલ સ્ટોર`,`ભોજનાલય`,`મીઠાઈ ઘર`,`કરિયાણા સ્ટોર`,`કાપડ ભંડાર`,`જ્યુસ સેન્ટર`,`ઇલેક્ટ્રોનિક્સ`,`બેકરી`,`ઝવેરી`,`ફરસાણ`],ml:[`മെഡിക്കൽസ്`,`ഹോട്ടൽ`,`ബേക്കറി`,`സൂപ്പർ മാർക്കറ്റ്`,`ടെക്സ്റ്റൈൽസ്`,`സ്റ്റോർസ്`,`ജ്യൂസ് കട`,`ഇലക്ട്രോണിക്സ്`,`ജ്വല്ലറി`,`പലചരക്ക്`]},ab={kn:[`ಬಿಸಿ ಬಿಸಿ ಕಾಫಿ`,`ಗರಿ ಗರಿ ದೋಸೆ`,`ಸಿಹಿ ತಿನಿಸುಗಳು`,`ರೇಷ್ಮೆ ಸೀರೆ`,`ಮರ ನೆಡಿ`,`ವಾರಾಂತ್ಯದ ಪ್ರವಾಸ`,`ಉದ್ಯೋಗ ಮೇಳ`,`ತಾಜಾ ಹೂವುಗಳು`],hi:[`गरमागरम चाय`,`कुरकुरा डोसा`,`ताज़ी मिठाइयाँ`,`रेशमी साड़ियाँ`,`पेड़ लगाओ`,`सप्ताहांत यात्रा`,`रोज़गार मेला`,`ताज़े फूल`],mr:[`गरम चहा`,`खमंग वडापाव`,`गोड मिठाई`,`पैठणी साडी`,`झाडे लावा`,`सहल चला`,`रोजगार मेळावा`,`ताजी फुले`],bn:[`গরম চা`,`মুচমুচে দোসা`,`রসগোল্লা`,`তাঁতের শাড়ি`,`গাছ লাগান`,`সপ্তাহান্তে ভ্রমণ`,`চাকরি মেলা`,`তাজা ফুল`],ta:[`சூடான காபி`,`மொறு மொறு தோசை`,`சுவையான இனிப்பு`,`பட்டுப் புடவை`,`மரம் நடுவோம்`,`வார இறுதி பயணம்`,`வேலைவாய்ப்பு முகாம்`,`புதிய பூக்கள்`],te:[`వేడి వేడి కాఫీ`,`కరకరలాడే దోశ`,`తియ్యని స్వీట్లు`,`పట్టు చీరలు`,`చెట్లు నాటండి`,`వారాంతపు విహారం`,`ఉద్యోగ మేళా`,`తాజా పూలు`],gu:[`ગરમ ચા`,`ખમણ ઢોકળાં`,`તાજી મીઠાઈ`,`પટોળા સાડી`,`વૃક્ષ વાવો`,`સપ્તાહાંત પ્રવાસ`,`રોજગાર મેળો`,`તાજાં ફૂલો`],ml:[`ചൂടുള്ള ചായ`,`മൊരിഞ്ഞ ദോശ`,`മധുര പലഹാരം`,`കസവ് സാരി`,`മരം നടൂ`,`വാരാന്ത്യ യാത്ര`,`തൊഴിൽ മേള`,`പുതിയ പൂക്കൾ`]};function ob(e,t,n,r=!0,i=!1){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`),e,t);let o=new yu(a);return r&&(o.colorSpace=fn),o.flipY=!i,o.anisotropy=8,o}function sb(e){let t=Math.floor(e)>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e^=e+Math.imul(e^e>>>7,61|e))^e>>>14)>>>0)/4294967296}}var cb=`"Noto Sans Kannada", "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Malayalam", "Nirmala UI", "Segoe UI", sans-serif`;function lb(e,t,n,r,i,a,o=700){e.font=`${o} ${a}px ${cb}`;let s=e.measureText(t).width;s>i&&(e.font=`${o} ${Math.max(10,Math.floor(a*i/s))}px ${cb}`),e.fillText(t,n,r)}function ub(e,t,n,r=!1,i=!1){return ob(512,112,(i,a,o)=>{i.fillStyle=`#0d2147`,i.fillRect(0,0,a,o),i.fillStyle=n,i.fillRect(0,0,18,o),i.fillRect(0,o-10,a,10),i.textAlign=`center`,i.fillStyle=`#fff`,t&&lb(i,t,a/2,46,a-60,40),lb(i,r?`${e} (under construction)`:e,a/2,t?90:66,a-60,32)},!0,i)}var db=[[`HOT COFFEE`,`#6b3a1e`,`#ffe2b8`],[`CRISPY DOSA`,`#c4411d`,`#fff3d6`],[`FRESH SWEETS`,`#e8a317`,`#3b2400`],[`SILK SAREES`,`#7b1f5c`,`#ffd9ef`],[`GREEN CITY`,`#1d6b3a`,`#e5ffe9`],[`WEEKEND TRIPS`,`#2a5f9e`,`#e8f4ff`],[`JOB FAIR`,`#202a44`,`#8fd0ff`],[`FRESH FLOWERS`,`#2f7d4a`,`#ffffff`]];function fb(e,t=512,n=256,r=!1,i=`kn`){let a=e%db.length,[o,s,c]=db[a],l=ab[i][a];return ob(t,n,(e,t,n)=>{let r=e.createLinearGradient(0,0,t,n);r.addColorStop(0,s),r.addColorStop(1,`#000000`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=c,e.globalAlpha=.15;for(let r=0;r<4;r++)e.beginPath(),e.arc(t*.85,n*.2,n*(.2+r*.18),0,Math.PI*2),e.lineWidth=6,e.strokeStyle=c,e.stroke();e.globalAlpha=1,e.textAlign=`left`,lb(e,l,t*.06,n*.42,t*.86,n*.22),lb(e,o,t*.06,n*.72,t*.86,n*.2,800)},!0,r)}var pb=[`#b8231c`,`#1b4fa0`,`#1c7a3f`,`#e0a100`,`#6d2a86`,`#c5561a`,`#0d7c86`,`#f4f4f0`,`#222a35`];function mb(e){return ob(128,128,t=>{t.fillStyle=`#fff`,t.beginPath(),t.arc(64,64,62,0,Math.PI*2),t.fill(),t.strokeStyle=`#c81e1e`,t.lineWidth=12,t.beginPath(),t.arc(64,64,55,0,Math.PI*2),t.stroke(),t.fillStyle=`#111`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`800 58px "Segoe UI", sans-serif`,t.fillText(String(e),64,68)})}function hb(e,t){return ob(128,128,n=>{n.fillStyle=t,n.fillRect(0,0,128,128),n.strokeStyle=`#fff`,n.lineWidth=8,n.strokeRect(6,6,116,116),n.fillStyle=`#fff`,n.textAlign=`center`,n.textBaseline=`middle`,n.font=`800 72px "Segoe UI", sans-serif`,n.fillText(e,64,70)})}function gb(e=512){let t=document.createElement(`canvas`),n=document.createElement(`canvas`);t.width=t.height=n.width=n.height=e;let r=t.getContext(`2d`,{willReadFrequently:!0}),i=n.getContext(`2d`,{willReadFrequently:!0}),a=e/4,o=sb(91),s=([e,t,n],r)=>`rgb(${Math.min(255,e*r)|0},${Math.min(255,t*r)|0},${Math.min(255,n*r)|0})`,c=(e,t)=>[e*a,(3-t)*a],l=(e,t,n,a,o,s)=>{for(let[c,l]of[[r,s],[i,`#fff`]])c.fillStyle=l,c.beginPath(),c.ellipse(e,t,n,a,o,0,Math.PI*2),c.fill()},u=(e,t,n,a,o)=>{for(let o of[r,i])o.save(),o.beginPath(),o.rect(e,t,n,a),o.clip();o(),r.restore(),i.restore()},d=(e,t,n,i,d,f)=>{let[p,m]=c(e,t);r.fillStyle=s(n,.85),r.fillRect(p,m,a,a),u(p,m,a,a,()=>{for(let e=0;e<i;e++){let e=Math.sqrt(o())*a*.43,t=o()*Math.PI*2;l(p+a/2+e*Math.cos(t),m+a/2+e*Math.sin(t),d*a,f*a,o()*Math.PI,s(n,.7+o()*.6))}})};d(0,0,[58,104,36],190,.062,.032),d(1,0,[96,134,38],190,.062,.032),d(2,0,[36,74,30],230,.058,.03),d(3,0,[214,70,22],260,.042,.032),d(0,1,[140,100,186],260,.042,.032),d(1,1,[236,196,30],250,.038,.03),d(3,2,[86,112,40],1,.6,.6);{let[e,t]=c(2,1);r.fillStyle=`#4c7a2a`,r.fillRect(e,t,a*2,a),u(e,t,a*2,a,()=>{for(let n=4;n<a*2-6;n+=5){let r=a*.44*Math.sin(Math.PI*(n/(a*2))*.92+.08);for(let i of[-1,1])l(e+n+8,t+a/2+i*r/2,r/2,a*.022,i*1.05,s([70,122,40],.75+o()*.45))}l(e+a,t+a/2,a,a*.02,0,`#8a8a3a`)})}{let[e,t]=c(2,2);r.fillStyle=`#4f8a2e`,r.fillRect(e,t,a,a),u(e,t,a,a,()=>{l(e+a/2,t+a/2,a*.5,a*.36,0,`#5a9a30`),r.strokeStyle=`rgba(30,60,15,0.6)`,i.strokeStyle=`#000`;for(let n=0;n<9;n++){let o=e+8+a/9.5*n;for(let e of[r,i])e.lineWidth=e===i?2:1.5,e.beginPath(),e.moveTo(o,t+a/2),e.lineTo(o+10,t+(n%2?a*.14:a*.86)),e.stroke()}l(e+a/2,t+a/2,a*.5,a*.02,0,`#b6c95a`)})}let f=(e,t,n,l)=>{let[u,d]=c(e,t);for(let e of[r,i])e.fillStyle=e===r?s(n,1):`#fff`,e.fillRect(u,d,a,a);for(let e=0;e<90;e++)r.fillStyle=s(n,.6+o()*.65),l?r.fillRect(u,d+o()*a,a,1+o()*3):r.fillRect(u+o()*a,d+o()*a,2+o()*3,6+o()*18)};f(0,2,[92,70,50],!1),f(1,2,[128,110,90],!0);let p=r.getImageData(0,0,e,e).data,m=i.getImageData(0,0,e,e).data,h=new Uint8Array(e*e*4);for(let e=0;e<h.length;e+=4)h[e]=p[e],h[e+1]=p[e+1],h[e+2]=p[e+2],h[e+3]=m[e];let g=new al(h,e,e,ge);return g.colorSpace=fn,g.magFilter=M,g.minFilter=ee,g.generateMipmaps=!0,g.anisotropy=4,g.needsUpdate=!0,g}var _b=`"Noto Sans Kannada", "Noto Sans Devanagari", "Nirmala UI", "Segoe UI", sans-serif`,vb=e=>e.image.getContext(`2d`);function yb(e,t){let n=ob(e,t,()=>{},!0,!0),r=``;return{texture:n,show(i,a){i!==r&&(r=i,a(vb(n),e,t),n.needsUpdate=!0)}}}function bb(e,t,n,r){e.fillStyle=`#080604`,e.fillRect(0,0,t,n),e.fillStyle=`#ff9a1f`,e.textAlign=`center`,e.textBaseline=`middle`,e.font=`700 ${Math.round(n*.56)}px ${_b}`,e.fillText(r,t/2,n/2+1,t-12)}var xb=class{mesh;canvas=document.createElement(`canvas`);texture;drops=[];rnd=sb(77);timer=0;constructor(e,t){this.canvas.width=512,this.canvas.height=160,this.texture=new yu(this.canvas),this.texture.colorSpace=fn,this.mesh=new J(new np(e,t),new nc({map:this.texture,transparent:!0,depthWrite:!1,side:2})),this.mesh.renderOrder=4,this.mesh.visible=!1;for(let e=0;e<220;e++)this.drops.push(this.drop(this.rnd()*160))}drop(e){let t=.8+this.rnd()*this.rnd()*3.2;return{x:this.rnd()*512,y:e,r:t,v:t>2.4&&this.rnd()<.5?20+this.rnd()*40:0}}update(e,t){if(this.mesh.visible=t>0,!this.mesh.visible||(this.timer-=e,this.timer>0))return;this.timer=.07;let n=this.canvas.getContext(`2d`);n.globalCompositeOperation=`destination-out`,n.fillStyle=`rgba(0,0,0,0.25)`,n.fillRect(0,0,512,160),n.globalCompositeOperation=`source-over`;let r=Math.round(this.drops.length*Math.min(1,t));for(let e=0;e<r;e++){let t=this.drops[e];t.y+=t.v*.07,(t.y>164||this.rnd()<.004)&&Object.assign(t,this.drop(t.v?-4:this.rnd()*160)),n.fillStyle=`rgba(205,220,235,0.34)`,n.beginPath(),n.arc(t.x,t.y,t.r,0,Math.PI*2),n.fill(),n.fillStyle=`rgba(255,255,255,0.55)`,n.beginPath(),n.arc(t.x-t.r*.3,t.y-t.r*.35,t.r*.35,0,Math.PI*2),n.fill()}this.texture.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.texture.dispose()}},Sb=[6.6,1.9,-2.8,-7.75],Cb=[7.75,2.6,-2.6,-7.75],wb=e=>11+e*22,Tb=e=>Math.ceil((e*22+2)/15),Eb=e=>Tb(e)*15/2,e8=5.3,t8=4.55;function n8(e,t){let n=e===0||e===t-1?Sb:Cb,r=e===t-1?-1:1;return n.map(t=>wb(e)-t*r)}var r8=7.25,i8=1.13,a8=1.435,o8=4.02,s8=-1.5,c8=new H(.93,2.39,.55),l8=/^(interior_panel|seat|seat_priority|floor|floor_door|pole|strap|alarm_red)$/,u8=[`L`,`R`],d8=e=>{let t=Math.floor(e)%86400;return`${String(Math.floor(t/3600)).padStart(2,`0`)}:${String(Math.floor(t%3600/60)).padStart(2,`0`)}`},f8=new Map,p8=new Map,m8,h8,g8=class{group=new sa;headlight=new hh(0xfff0d0,0,170,.4,1,1);cars=[];track;doorMeshes=[];wheels;midParts=[];cabParts=[];shadow;pantographs;pantographCars=[];wire=[];riders;slots=[];riderTotals=[0,0,0,0];inView=[];sphere=new rs(new H,12);glass=new mp({name:`coach_glass`,color:2768199,metalness:.2,roughness:.04,transparent:!0,opacity:.42,depthWrite:!1,emissive:0xffdca8,emissiveIntensity:0});headMaterials=[];rain=new xb(3.4,1);cabRoot;screens={};rainTexture;lever;wiper;eb;ebHome=0;doorButtons={};windscreen;screenTimer=0;wiperPhase=0;wiperAngle=s8;riderCount=0;cabView=!1;passengerView=!1;doorState={side:null,open:0};matrix=new G;local=new G;a=new H;b=new H;chainage=[];constructor(e,t,n){h8?.dispose(),h8=this,this.track=n;let r=n.cars,i=function(e,t){let n=f8.get(t);if(n)return n;let r=new K(t).getHex(),i=e=>{let t=x6(e);return e.name===`livery`?{...t,color:r}:l8.test(e.name)?{...t,surface:[t.surface[0],t.surface[1],.07,.05]}:t},a=(e,t)=>{let n=e.getObjectByName(t);if(!n)throw Error(`Train model is missing ${t}`);return n},o=e=>{let{solid:t,rest:n}=S6(e,void 0,i);return{solid:t,glass:n.find(e=>e.material.name===`window_glass`).geometry}},s=e=>{let t=new Map;a(e,`signs`).traverse(e=>{if(!e.isMesh)return;let n=e.material.name,r=t.get(n);r||t.set(n,r=[]),r.push(e.geometry.clone().applyMatrix4(e.matrixWorld))});let n=new Map;for(let[e,r]of t)n.set(e,t6(r));return{...o(a(e,`body`)),panels:n}};e.trainCab.updateMatrixWorld(!0),e.trainMid.updateMatrixWorld(!0);let c=t=>{let n=t.map(t=>a(e.trainCab,t));return{geometry:t6(n.map(e=>e.geometry.clone().applyMatrix4(e.matrixWorld))),material:n[0].material}},l=c([`headlight_0`,`headlight_1`]),u=c([`taillight_0`,`taillight_1`]);return n={cab:s(e.trainCab),mid:s(e.trainMid),doors:[`door_L_0_a`,`door_L_0_b`].map(t=>{let n=o(a(e.trainMid,t));for(let e of[n.solid,n.glass])e.translate(0,0,-Cb[0]);return n}),wheels:S6(a(e.trainMid,`wheels`),void 0,i).solid,pantograph:S6(a(e.trainMid,`pantograph`),void 0,i).solid,headlights:l.geometry,taillights:u.geometry,lampColours:[l.material,u.material]},f8.set(t,n),n}(e,t);for(let e=0;e<r;e++){let t=e===0||e===r-1,n=new oa;n.rotation.order=`YXZ`,this.cars.push({node:n,cab:t,reversed:e===r-1&&e>0})}this.group.add(this.cars[0].node),m8??={route:yb(512,80),pis:yb(256,56),destination:yb(256,48),ads:function(){let e=[[`#0f4c81`,`#ffffff`,`SMART CARD`,`Tap in. Ride. Save 5%`],[`#e8a317`,`#2a1a00`,`FILTER COFFEE`,`Fresh at every station`],[`#1d6b3a`,`#eaffea`,`PLANT A TREE`,`Keep the city green`],[`#7b1f5c`,`#ffe3f4`,`SILK HOUSE`,`Festival collection`],[`#b8231c`,`#ffffff`,`STAY SAFE`,`Stand behind the yellow line`]];return ob(1024,64,(t,n,r)=>{t.fillStyle=`#e9e9e4`,t.fillRect(0,0,n,r);let i=n/e.length;e.forEach(([e,n,a,o],s)=>{let c=s*i+4;t.fillStyle=e,t.fillRect(c,3,i-8,r-6),t.fillStyle=n,t.textAlign=`center`,t.font=`800 22px ${_b}`,t.fillText(a,c+i/2-4,30,i-16),t.font=`500 14px ${_b}`,t.fillText(o,c+i/2-4,50,i-16)})},!0,!0)}()};let a=(e,t,n)=>{let r=new _l(e,t,n);return r.frustumCulled=!1,r.receiveShadow=!0,this.group.add(r),r},o={ad_panel:new mp({map:m8.ads,emissive:0xffffff,emissiveMap:m8.ads,emissiveIntensity:.3,roughness:.6}),route_map:new mp({map:m8.route.texture,emissive:0xffffff,emissiveMap:m8.route.texture,emissiveIntensity:.45,roughness:.5}),pis_display:new nc({map:m8.pis.texture,toneMapped:!1})},s=(e,t)=>{let n=[a(e.solid,v6(),t),a(e.glass,this.glass,t)];for(let[r,i]of e.panels)o[r]&&n.push(a(i,o[r],t));return n};this.cabParts=s(i.cab,Math.min(2,r)),r>2&&(this.midParts=s(i.mid,r-2)),this.wheels=a(i.wheels,v6(),r);for(let e of i.doors)this.doorMeshes.push([a(e.solid,v6(),r*8),a(e.glass,this.glass,r*8)]);n.overhead&&(this.pantographCars=r>3?[1,r-2]:[Math.min(1,r-1)],this.pantographs=a(i.pantograph,v6(),this.pantographCars.length),this.wire=this.pantographCars.map(()=>e8));let c=new Cu(2.84,2.9,21.4).translate(0,2.3,0);this.shadow=new _l(c,new nc({colorWrite:!1,depthWrite:!1}),r),this.shadow.castShadow=!0,this.shadow.frustumCulled=!1,this.group.add(this.shadow),this.lamps(i);let l=this.cars[0].node,u=i.cab.panels.get(`destination`);u&&l.add(new J(u,new nc({map:m8.destination.texture,toneMapped:!1}))),this.cabRoot=e.cab.clone(!0),this.rainTexture=ob(512,280,()=>{},!0,!0),this.setupCab(),l.add(this.cabRoot),this.cabRoot.visible=!1;let d=this.passengerCar;this.rain.mesh.position.set(1.452,2.5,0),this.rain.mesh.rotation.y=Math.PI/2,this.cars[d].node.add(this.rain.mesh),d>0&&this.group.add(this.cars[d].node);let f=[e.props.person_a,e.props.person_b,e.props.person_sit_a,e.props.person_sit_b];this.seatRiders(d),this.riders=f.map((e,t)=>{let n=this.slots.filter(e=>e.model===t).length,r=a(e[0].geometry,e[0].material,Math.max(1,n));return r.setColorAt(0,this.slots[0].colour),r.count=0,r}),this.inView=this.cars.map(()=>!0),this.headlight.position.set(0,1.7,10.9),this.headlight.target.position.set(0,.2,60),l.add(this.headlight,this.headlight.target)}get passengerCar(){return Math.floor((this.track.cars-1)/2)}lamps(e){let[t,n]=e.lampColours,r=this.cars.length;for(let[i,a]of[[0,t],[r-1,n]])for(let[r,o]of[[e.headlights,t],[e.taillights,n]]){let e=o.clone(),n=o===a;e.emissiveIntensity=n?4:0,n||e.color.multiplyScalar(.25),n&&o===t&&this.headMaterials.push(e);let s=new J(r,e);this.cars[i].node.add(s)}r>1&&this.group.add(this.cars[r-1].node)}setupCab(){let e={};for(let t of[...this.cabRoot.children])if(e[t.name]=t,t.name===`cab_shell`||t.name===`lever`||t.name===`wiper`){let n=p8.get(t.name);n||p8.set(t.name,n=S6(t).solid);let r=new J(n,v6());r.position.copy(t.position),r.quaternion.copy(t.quaternion),r.name=t.name,this.cabRoot.remove(t),this.cabRoot.add(r),e[t.name]=r}this.cabRoot.traverse(e=>{if(!e.isMesh)return;e.castShadow=!1,e.receiveShadow=!1;let t=e.material.name;if([`screen_speed`,`screen_tms`,`screen_cctv`,`dmi_station`].includes(t)){let n=ob(t===`dmi_station`?512:256,t===`dmi_station`?96:184,()=>{},!0,!0);this.screens[t]=n,e.material=new nc({map:n,toneMapped:!1})}else t===`windscreen_glass`&&(e.material=new nc({map:this.rainTexture,transparent:!0,depthWrite:!1,side:2}),e.renderOrder=5,this.windscreen=e)}),this.lever=e.lever,this.wiper=e.wiper,this.eb=e.btn_eb,this.ebHome=this.eb?.position.y??0;for(let t of u8)e[`btn_door_${t}`]?.traverse(e=>{if(!e.isMesh)return;let n=e.material.clone();e.material=n,this.doorButtons[t]=n})}seatRiders(e){let t=sb(41),n=[],r=[],i=new H(0,1,0),a=(a,o,s,c,l)=>{let u=.93+t()*.1,d=new G().compose(new H(s,i8,c),new dr().setFromAxisAngle(i,l),new H(u,u,u));(a===e&&Math.hypot(s-c8.x,c-c8.z)<5&&s*c8.x<.2?n:r).push({car:a,model:o,matrix:d})};this.cars.forEach((n,r)=>{let i=(n.cab?Sb:Cb).map(e=>-e),o=[(n.cab?-8.2:-10.8)+.2,...i.flatMap(e=>[e-.85,e+.85]),10.6];for(let n=0;n<o.length;n+=2){let i=o[n+1]-o[n];if(i<.8)continue;let s=Math.max(1,Math.floor(i/.52));for(let c=0;c<s;c++){let l=-(o[n]+i/s*(c+.5));for(let n of[-1,1])r===e&&n>0&&l>-.8&&l<1.9||t()<.7&&a(r,t()<.55?2:3,n*1.04,l,-n*Math.PI/2)}}for(let i=0;i<9;i++){let i=(t()-.5)*1.1,o=(t()-.5)*19;n.cab&&(o=Math.min(o,7.6)),r===e&&Math.hypot(i-c8.x,o-c8.z)<2.2||a(r,t()<.55?0:1,i,o,t()*Math.PI*2)}});let o=e=>{for(let n=e.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[e[n],e[r]]=[e[r],e[n]]}return e};o(n);let s=sb(5);for(let e of[...n.slice(0,5),...o([...n.slice(5),...r])])this.slots.push({...e,colour:new K().setHSL(s(),.55,.3+s()*.35)})}setCabView(e){this.cabView=e,this.cabRoot.visible=e}setPassengerView(e){this.passengerView=e,this.glass.opacity=e?.1:.42,e||(this.rain.mesh.visible=!1)}dispose(){this.group.traverse(e=>{e.isInstancedMesh&&e.dispose()}),this.shadow.geometry.dispose(),this.rain.dispose(),this.rainTexture.dispose();for(let e of Object.values(this.screens))e.dispose()}cull(e){let t=!1;this.cars.forEach((n,r)=>{this.sphere.center.copy(n.node.position).y+=2.2;let i=e.intersectsSphere(this.sphere);i!==this.inView[r]&&(this.inView[r]=i,t=!0)}),t&&this.sync()}place(e,t,n){let{a:r,b:i}=this;this.cars.forEach((a,o)=>{let s=t-wb(o);this.chainage[o]=s,e.position(s+r8,0,0,r),e.position(s-r8,0,0,i),a.node.position.addVectors(r,i).multiplyScalar(.5),r.sub(i).normalize();let c=Math.atan2(r.x,r.z),l=-n*.012;a.reversed?a.node.rotation.set(Math.asin(r.y),c+Math.PI,-l):a.node.rotation.set(-Math.asin(r.y),c,l),a.node.updateMatrixWorld()})}driverEye(e,t){let n=this.cars[0].node;e.set(.32,2.8,9.45).applyMatrix4(n.matrixWorld),t.set(0,0,1).applyQuaternion(n.quaternion)}passengerEye(e,t){let n=this.cars[this.passengerCar].node;e.copy(c8).applyMatrix4(n.matrixWorld),t.copy(n.quaternion)}carPosition(e,t){return t.copy(this.cars[e].node.position)}update(e,t){this.doorState.side=t.doorSide,this.doorState.open=t.doorOpen;let n=t.passengers/t4(this.cars.length);this.riderCount=Math.min(this.slots.length,Math.round(this.cars.length*(1.5+n*22))),this.glass.emissiveIntensity=this.passengerView?0:t.night*.25;for(let e of this.headMaterials)e.emissiveIntensity=2+t.night*5;this.headlight.intensity=t.night>.3?85*t.night:0,this.pantographCars.forEach((t,n)=>{let r=this.track.structure(this.chainage[t])===`tunnel`?t8:e8;this.wire[n]+=(r-this.wire[n])*Math.min(1,e*3)}),this.lever&&(this.lever.rotation.x=t.emergency?-.62:t.notch*.45),this.eb&&(this.eb.position.y=this.ebHome-(t.emergency?.025:0));let r=Math.floor(performance.now()/400)%2;for(let e of u8){let n=this.doorButtons[e];n&&(n.emissiveIntensity=t.doorSide===e&&t.doorOpen>0?3:t.requestSide===e?r*3:.3)}this.cabView&&(this.updateWiper(e,t),this.screenTimer-=e,this.screenTimer<=0&&(this.screenTimer=.12,this.drawScreens(t))),this.drawBoards(t),this.passengerView&&this.rain.update(e,t.rain),this.sync()}sync(){let{matrix:e,local:t}=this,n=this.cabView,r=0,i=0,a=0,o=[0,0],s=this.track.gauge/a8;this.cars.forEach((c,l)=>{if(this.shadow.setMatrixAt(l,c.node.matrixWorld),!this.inView[l]||n&&l===0)return;let u=c.node.matrixWorld,d=c.cab?this.cabParts:this.midParts,f=c.cab?i++:r++;for(let e of d)e.setMatrixAt(f,u);this.wheels.setMatrixAt(a++,e.multiplyMatrices(u,t.makeScale(s,1,1))),this.doors(l,o)});for(let e of this.cabParts)e.count=i;for(let e of this.midParts)e.count=r;this.wheels.count=a,this.doorMeshes.forEach((e,t)=>e.forEach(e=>e.count=o[t]));let c=0;this.pantographCars.forEach((n,r)=>{this.inView[n]&&(t.compose(this.a.set(0,o8,0),_8,this.b.set(1,this.wire[r]-o8,1)),this.pantographs.setMatrixAt(c++,e.multiplyMatrices(this.cars[n].node.matrixWorld,t)))}),this.pantographs&&(this.pantographs.count=c);let l=this.riderTotals.fill(0);for(let t=0;t<this.riderCount;t++){let r=this.slots[t];if(!this.inView[r.car]||n&&r.car===0)continue;let i=l[r.model]++;this.riders[r.model].setMatrixAt(i,e.multiplyMatrices(this.cars[r.car].node.matrixWorld,r.matrix)),this.riders[r.model].setColorAt(i,r.colour)}this.riders.forEach((e,t)=>{e.count=l[t],e.instanceColor&&(e.instanceColor.needsUpdate=!0)});for(let e of this.group.children)e.isInstancedMesh&&(e.instanceMatrix.needsUpdate=!0)}doors(e,t){let n=this.cars[e],r=n.cab?Sb:Cb,{matrix:i,local:a}=this;for(let e=0;e<r.length;e++)for(let o=0;o<2;o++){let s=n.reversed?u8[1-o]:u8[o],c=this.doorState.side===s?this.doorState.open:0,l=Math.min(1,c*5)*.05*(o===0?1:-1),u=ur.smoothstep(c,.15,1)*.68;for(let s=0;s<2;s++){let c=o===0?s:1-s;a.makeTranslation(l,0,r[e]+(s===0?u:-u)),o===1&&a.multiply(v8),i.multiplyMatrices(n.node.matrixWorld,a);let d=t[c]++;for(let e of this.doorMeshes[c])e.setMatrixAt(d,i)}}}updateWiper(e,t){let n=this.rainTexture.image.getContext(`2d`);this.windscreen&&(this.windscreen.visible=t.rain>0);let r=t.wipers&&t.rain>0,i=this.wiperAngle;if(r?(this.wiperPhase+=e*(t.rain>.8?4.2:3),this.wiperAngle=s8*Math.cos(this.wiperPhase)):(this.wiperPhase=0,this.wiperAngle+=(s8-this.wiperAngle)*Math.min(1,e*3)),this.wiper&&this.wiper.rotation.set(0,0,this.wiperAngle),t.rain<=0)return;let a=Math.floor(t.rain*220*e+Math.random());for(let e=0;e<a;e++){let e=Math.random()*512,t=Math.random()*280,r=1+Math.random()*3.2,i=n.createRadialGradient(e-r/3,t-r/3,0,e,t,r);i.addColorStop(0,`rgba(235,245,255,0.55)`),i.addColorStop(.7,`rgba(160,180,200,0.22)`),i.addColorStop(1,`rgba(60,70,80,0.35)`),n.fillStyle=i,n.beginPath(),n.arc(e,t,r,0,Math.PI*2),n.fill()}if(r){n.save(),n.globalCompositeOperation=`destination-out`,n.lineWidth=14,n.strokeStyle=`#000`;for(let e=0;e<=6;e++){let t=i+(this.wiperAngle-i)*e/6,r=Math.sin(t)*221,a=-Math.cos(t)*221;n.beginPath(),n.moveTo(245+r*.4,265+a*.4),n.lineTo(245+r*1.05,265+a*1.05),n.stroke()}n.restore()}this.rainTexture.needsUpdate=!0}drawBoards(e){let{route:t,pis:n,destination:r}=m8,i=Math.floor(performance.now()/600)%2==0,a=Math.floor(performance.now()/3e3);if(r.show(`${e.destination}|${a%2}`,(t,n,r)=>{bb(t,n,r,a%2&&e.destinationKn?e.destinationKn:e.destination.toUpperCase())}),this.cabView)return;let o=this.track.stations.findIndex(t=>t.name===e.nextName);t.show(`${this.track.line.id}|${this.track.direction}|${o}|${i}`,(t,n,r)=>function(e,t,n,r,i,a,o){e.fillStyle=`#f4f4ef`,e.fillRect(0,0,t,n);let s=t-18,c=n*.62,l=e=>18+(s-18)*e/Math.max(1,r.length-1);e.lineWidth=7,e.strokeStyle=`#b9b9b3`,e.beginPath(),e.moveTo(18,c),e.lineTo(l(a),c),e.stroke(),e.strokeStyle=i,e.beginPath(),e.moveTo(l(a),c),e.lineTo(s,c),e.stroke();for(let t=0;t<r.length;t++)e.fillStyle=t<a?`#9a9a94`:`#ffffff`,e.strokeStyle=t<a?`#77776f`:`#222`,e.lineWidth=2,e.beginPath(),e.arc(l(t),c,r.length>24?3.4:5,0,Math.PI*2),e.fill(),e.stroke();o&&(e.strokeStyle=`#e02222`,e.lineWidth=3.5,e.beginPath(),e.arc(l(a),c,9,0,Math.PI*2),e.stroke()),e.fillStyle=`#111`,e.font=`700 17px ${_b}`;let u=`Next: ${r[a]??``}`,d=Math.min(e.measureText(u).width,t*.6)/2;e.textAlign=`center`,e.fillText(u,Math.max(d+6,Math.min(t-d-6,l(a))),n*.3,t*.6),e.font=`600 12px ${_b}`,e.textAlign=`right`,e.fillText(r[r.length-1]??``,s,n-6,t*.3),e.textAlign=`left`,e.fillText(r[0]??``,8,n-6,t*.3)}(t,n,r,this.track.stations.map(e=>e.name),e.lineColor,Math.max(0,o),i));let s=e.requestSide??(e.doorOpen>0?e.doorSide:null),c=[`Next: ${e.nextName}`,e.nextKn??e.nextName,s?`Doors open on the ${s===`L`?`LEFT`:`RIGHT`}`:`For ${e.destination}`],l=c[a%c.length];n.show(l,(e,t,n)=>bb(e,t,n,l))}drawScreens(e){let t=(e,t)=>{let n=this.screens[e];if(!n)return;let r=n.image,i=r.getContext(`2d`);i.fillStyle=`#060b14`,i.fillRect(0,0,r.width,r.height),i.textBaseline=`alphabetic`,t(i,r.width,r.height),n.needsUpdate=!0},n=Math.round(e.speed*3.6),r=Math.round(e.permitted*3.6),i=Math.round(e.passengers/t4(this.cars.length)*100);t(`screen_speed`,(t,i)=>{let a=e=>Math.PI*.75+Math.min(e,100)/100*Math.PI*1.5,o=(e,n,r)=>{t.strokeStyle=r,t.beginPath(),t.arc(i/2,98,76,e,n),t.stroke()};t.lineWidth=12,o(a(0),a(100),`#1d2a3f`),o(a(0),a(n),e.atp?`#ff3b30`:n>r?`#ffb020`:`#34d17a`),o(a(r)-.03,a(r)+.03,`#ffd60a`),t.textAlign=`center`,t.fillStyle=`#fff`,t.font=`800 52px "Segoe UI", sans-serif`,t.fillText(String(n),i/2,112),t.font=`14px sans-serif`,t.fillStyle=`#8aa0c0`,t.fillText(`km/h · limit ${r}`,i/2,134),t.fillStyle=e.atp?`#ff3b30`:`#34d17a`,t.fillText(e.atp?`ATP BRAKE`:e.emergency?`EMERGENCY`:`ATP ON`,i/2,172)}),t(`screen_tms`,(t,n)=>{t.fillStyle=e.lineColor,t.fillRect(0,0,n,26),t.fillStyle=`#000`,t.font=`700 15px sans-serif`,t.textAlign=`left`,t.fillText(e.lineName.replace(/\s*\(.*\)/,``).toUpperCase(),8,18,n-66),t.textAlign=`right`,t.fillText(d8(e.clock),n-8,18),t.textAlign=`left`,t.fillStyle=`#8aa0c0`,t.font=`12px sans-serif`,t.fillText(`NEXT`,8,46),t.fillStyle=`#fff`,t.font=`700 17px sans-serif`,t.fillText(e.nextName,8,66,n-16),e.nextKn&&t.fillText(e.nextKn,8,88,n-16),t.fillStyle=`#34d17a`,t.font=`700 26px sans-serif`,t.fillText(e.distance>999?`${(e.distance/1e3).toFixed(2)} km`:`${Math.max(0,Math.round(e.distance))} m`,8,122);let r=(e,n,r)=>{t.fillStyle=r?`#ff9f0a`:`#2b3a55`,t.fillRect(n,136,70,24),t.fillStyle=`#fff`,t.font=`12px sans-serif`,t.fillText(`${e} ${r?`OPEN`:`SHUT`}`,n+6,152)};r(`L`,8,e.doorSide===`L`&&e.doorOpen>0),r(`R`,86,e.doorSide===`R`&&e.doorOpen>0),t.fillStyle=`#8aa0c0`,t.fillText(`LOAD ${i}%`,168,152)}),t(`screen_cctv`,(t,n,r)=>{for(let a=0;a<4;a++){let o=a%2*(n/2),s=Math.floor(a/2)*(r/2);t.fillStyle=`#1a222c`,t.fillRect(o+2,s+2,n/2-4,r/2-4),t.fillStyle=`#39424f`,t.beginPath(),t.moveTo(o+10,s+r/2-6),t.lineTo(o+n/4,s+20),t.lineTo(o+n/2-10,s+r/2-6),t.fill(),t.fillStyle=`#aeb8c4`;let c=Math.round(i/100*14)+a;for(let e=0;e<c;e++)t.fillRect(o+16+e*37%(n/2-36),s+48+e*17%26,4,9);t.font=`10px monospace`,t.textAlign=`left`,t.fillText(`CAR ${a+1}  ${d8(e.clock)}`,o+6,s+14)}}),t(`dmi_station`,(t,n,r)=>{t.fillStyle=`#ff9d1c`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`700 44px "Noto Sans Kannada", "Nirmala UI", sans-serif`;let i=Math.floor(e.clock/3)%2&&e.nextKn;t.fillText(`▶ ${i?e.nextKn:e.nextName}`,n/2,r/2,n-20)})}},_8=new dr,v8=new G().makeRotationY(Math.PI),y8=[1,.75,.5,.25,0,-.25,-.5,-.75,-1],b8=[`P4`,`P3`,`P2`,`P1`,`N`,`B1`,`B2`,`B3`,`B4`,`EB`],x8=b8.map((e,t)=>4+t/(b8.length-1)*92),S8=class{root;el={};toastTimer=0;subtitleTimer=0;last=``;onAction=()=>{};onNotch=()=>{};constructor(e){this.root=document.createElement(`div`),this.root.className=`hud hidden`;let t=b8.map((e,t)=>`<div class="mark ${e[0]===`P`?`p`:e===`N`?``:`b`}" style="top:${x8[t]}%">${e}</div>`).join(``);this.root.innerHTML=`
      <div class="panel top-left"><div class="line-chip"></div><div><b data-el="line"></b><small data-el="terminus"></small></div></div>
      <div class="panel next"><small>Next station</small><b data-el="next"></b><div class="kn" data-el="kn"></div>
        <div class="meta"><span data-el="distance"></span><span data-el="late"></span></div></div>
      <div class="top-right">
        <div class="panel stat"><b data-el="clock"></b><br><span data-el="score"></span></div>
        <button class="panel icon" data-action="autopilot" title="Autopilot (T)">🤖</button>
        <button class="panel icon" data-action="camera" title="Camera (V)">🎥</button>
        <button class="panel icon" data-action="map" title="Route map (M)">🗺️</button>
        <button class="panel icon" data-action="pause" title="Pause (Esc)">⏸</button>
      </div>
      <div class="panel precision hidden" data-el="precision"><div data-el="precisionText"></div>
        <div class="bar"><div class="zone" style="left:47.5%;width:5%"></div><div class="mark" data-el="precisionMark"></div></div></div>
      <div class="panel speedo">
        <svg viewBox="0 0 150 118">
          <path d="M 30 105 A 60 60 0 1 1 120 105" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
          <path data-el="arc" d="M 30 105 A 60 60 0 1 1 120 105" fill="none" stroke="#34d17a" stroke-width="11" stroke-linecap="round"/>
          <line data-el="permit" x1="75" y1="4" x2="75" y2="22" stroke="#ffd60a" stroke-width="4"/>
          <text class="value" x="75" y="74" text-anchor="middle" data-el="speed">0</text>
          <text class="unit" x="75" y="90" text-anchor="middle">km/h</text>
          <text class="unit" x="75" y="103" text-anchor="middle" data-el="limit"></text>
        </svg>
        <div class="slip hidden" data-el="slip">⚠ WHEEL SLIP</div>
        <div class="info"><span data-el="gradient"></span><span data-el="load"></span></div>
      </div>
      <div class="panel restriction hidden" data-el="restriction"><i data-el="restrictionLimit"></i><span data-el="restrictionText"></span></div>
      <div class="actions">
        <button class="panel action" data-action="openL"><b>⇤</b>DOORS L</button>
        <button class="panel action" data-action="close"><b>⇥⇤</b>CLOSE</button>
        <button class="panel action" data-action="openR"><b>⇥</b>DOORS R</button>
        <button class="panel action" data-action="horn"><b>📢</b>HORN</button>
        <button class="panel action" data-action="reverser"><b data-el="reverserIcon">⬆</b><span data-el="reverserText">FWD</span></button>
        <button class="panel action hidden" data-action="wipers"><b>☔</b>WIPER</button>
      </div>
      <div class="panel controller" data-el="controller"><div class="rail" data-el="rail">${t}<div class="knob" data-el="knob">N</div></div></div>
      <div class="panel toast fade" data-el="toast"></div>
      <div class="panel subtitle fade" data-el="subtitle"></div>`,e.appendChild(this.root),this.root.querySelectorAll(`[data-el]`).forEach(e=>this.el[e.dataset.el]=e),this.bind()}bind(){this.root.querySelectorAll(`[data-action]`).forEach(e=>{let t=e.dataset.action;if(t===`horn`){e.addEventListener(`pointerdown`,n=>{e.setPointerCapture(n.pointerId),this.onAction(t,!0)});for(let n of[`pointerup`,`pointercancel`])e.addEventListener(n,()=>this.onAction(t,!1))}else e.addEventListener(`click`,()=>this.onAction(t,!0));e.addEventListener(`keydown`,e=>e.preventDefault())});let e=this.el.rail,t=t=>{let n=e.getBoundingClientRect(),r=(t.clientY-n.top)/n.height*100,i=0;x8.forEach((e,t)=>{Math.abs(e-r)<Math.abs(x8[i]-r)&&(i=t)}),i===b8.length-1?this.onNotch(-1,!0):this.onNotch(y8[i],!1)},n=this.el.controller;n.addEventListener(`pointerdown`,e=>{n.setPointerCapture(e.pointerId),t(e)}),n.addEventListener(`pointermove`,e=>{n.hasPointerCapture(e.pointerId)&&t(e)})}show(e){this.root.classList.toggle(`hidden`,!e)}reset(){this.el.toast.classList.add(`fade`),this.el.subtitle.classList.add(`fade`),this.el.subtitle.replaceChildren(),this.toastTimer=this.subtitleTimer=0,this.last=``}toast(e,t=`info`){let n=this.el.toast;n.textContent=e,n.className=`panel toast ${t===`info`?``:t}`,this.toastTimer=3.5}subtitle(e){this.el.subtitle.replaceChildren(...e.map(e=>{let t=document.createElement(`div`);return t.textContent=e.text,t.lang=e.lang,t})),this.el.subtitle.classList.remove(`fade`),this.subtitleTimer=6}text(e,t){this.el[e].textContent!==t&&(this.el[e].textContent=t)}update(e,t){this.toastTimer>0&&(this.toastTimer-=e)<=0&&this.el.toast.classList.add(`fade`),this.subtitleTimer>0&&(this.subtitleTimer-=e)<=0&&this.el.subtitle.classList.add(`fade`);let n=Math.round(t.speed*3.6),r=Math.round(t.permitted*3.6),i=[t.nextName,n,r,t.limit,Math.round(t.distance),Math.round(t.late),t.clock,t.score,t.notch,t.emergency,t.reverser,t.doorSide,t.doorOpen>0,t.doorsReady,t.passengers,t.wipers,t.raining,t.autopilot,t.slipping,t.precision?.toFixed(1),t.restriction?.limit,t.restriction&&Math.round(t.restriction.distance/10)].join(`|`);if(i===this.last)return;this.last=i,this.root.style.setProperty(`--line`,t.lineColor),this.text(`line`,t.lineName),this.text(`terminus`,`to ${t.terminus}`),this.text(`next`,t.nextName),this.text(`kn`,t.nextKn??``),this.text(`distance`,t.distance>999?`${(t.distance/1e3).toFixed(2)} km`:`${Math.max(0,Math.round(t.distance))} m`);let a=Math.round(t.late);this.text(`late`,a>5?`${a}s late`:a<-20?`${-a}s early`:`on time`),this.el.late.className=a>5?`late`:`ontime`,this.text(`clock`,t.clock),this.text(`score`,`Score ${t.score}`),this.text(`speed`,String(n)),this.text(`limit`,`ATP ${r}`);let o=this.el.arc.getTotalLength();this.el.arc.style.strokeDasharray=`${Math.min(100,n)/100*o} ${o}`,this.el.arc.style.stroke=n>r+2?`#ff5a52`:n>r-3?`#ffb020`:`#34d17a`;let s=-135+Math.min(100,r)/100*270;this.el.permit.setAttribute(`transform`,`rotate(${s} 75 62)`),this.text(`gradient`,`${t.gradient>=0?`↗`:`↘`} ${Math.abs(t.gradient*100).toFixed(1)}%`),this.text(`load`,`👥 ${t.passengers}`),this.el.restriction.classList.toggle(`hidden`,!t.restriction),t.restriction&&(this.text(`restrictionLimit`,String(t.restriction.limit)),this.text(`restrictionText`,`in ${Math.round(t.restriction.distance/10)*10} m`));let c=t.emergency?b8.length-1:y8.reduce((e,n,r)=>Math.abs(n-t.notch)<Math.abs(y8[e]-t.notch)?r:e,4);this.el.knob.style.top=`${x8[c]}%`,this.text(`knob`,b8[c]),this.el.knob.classList.toggle(`eb`,t.emergency);let l=e=>this.root.querySelector(`[data-action="${e}"]`);for(let e of[`L`,`R`]){let n=l(e===`L`?`openL`:`openR`);n.classList.toggle(`open`,t.doorSide===e&&t.doorOpen>0),n.classList.toggle(`ready`,t.doorsReady===e)}if(l(`close`).classList.toggle(`ready`,t.doorsReady===`close`),l(`reverser`).classList.toggle(`on`,t.reverser<0),this.text(`reverserIcon`,t.reverser>0?`⬆`:`⬇`),this.text(`reverserText`,t.reverser>0?`FWD`:`REV`),l(`wipers`).classList.toggle(`hidden`,!t.raining),l(`wipers`).classList.toggle(`on`,t.wipers),l(`autopilot`).classList.toggle(`on`,t.autopilot),this.el.precision.classList.toggle(`hidden`,t.precision===null),this.el.slip.classList.toggle(`hidden`,!t.slipping),t.precision!==null){let e=t.precision;this.text(`precisionText`,Math.abs(e)<=.5?`✔ On the marker`:e>0?`Stop marker in ${e<10?e.toFixed(1):Math.round(e)} m`:`${(-e).toFixed(1)} m past the marker`),this.el.precisionMark.style.left=`calc(${Math.max(0,Math.min(100,50-e/20*50))}% - 2px)`}}},C8={open:`OPEN`,partial:`PART OPEN`,construction:`UNDER CONSTRUCTION`,planned:`PLANNED`},w8=`https://richardhenryjames.github.io/metro-drive-3d/privacy.html`,T8=[[`morning`,`🌅 Morning`],[`noon`,`☀️ Noon`],[`evening`,`🌇 Evening`],[`night`,`🌙 Night`]],E8=[[`clear`,`🌤 Clear`],[`rain`,`🌧 Rain`],[`storm`,`⛈ Monsoon storm`]],ex=(e,...t)=>e.reduce((e,n,r)=>e+n+(r<t.length?String(t[r]):``),``),tx=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),nx=class{root;current=`none`;returnTo=`main`;cities=[];mapCity=``;results;config={city:`bengaluru`,lineId:`yellow`,direction:`forward`,start:0,length:`quick`,time:`morning`,weather:`clear`,livery:`line`,autopilot:!1};handlers;settings;native;constructor(e,t,n,r){this.settings=t,this.handlers=n,this.native=r,this.root=document.createElement(`div`),e.appendChild(this.root),this.root.addEventListener(`click`,e=>this.click(e)),this.root.addEventListener(`change`,e=>this.change(e)),this.root.addEventListener(`input`,e=>this.change(e))}get screen(){return this.current}setData(e){this.cities=e.cities,this.cities.some(e=>e.key===this.config.city)||(this.config.city=this.cities[0].key),this.selectCity(this.config.city)}city(e=this.config.city){return this.cities.find(t=>t.key===e)??this.cities[0]}selectCity(e){let t=this.city(e);this.config.city=t.key,t.lines.some(e=>e.id===this.config.lineId)||(this.config.lineId=t.lines[0].id),this.config.start=0,this.handlers.configChanged(this.config)}setResults(e,t,n,r,i){this.results={results:e,score:t,lineName:n,key:r,used:i.energyKwh,regained:i.regenKwh}}progress(e,t){let n=this.root.querySelector(`.progress i`);n&&(n.style.width=`${Math.round(e*100)}%`);let r=this.root.querySelector(`[data-progress]`);r&&(r.textContent=t)}show(e){this.current=e,this.root.innerHTML=this.render(e),e===`map`&&this.drawMap(),this.root.querySelector(`.city.selected`)?.scrollIntoView({block:`nearest`,inline:`center`})}async drawMap(){let e=this.city(this.mapCity),t=await this.handlers.network(e.key),n=this.root.querySelector(`#map-canvas`);if(!n||this.current!==`map`||n.dataset.city!==e.key)return;{let e=Math.min(3,window.devicePixelRatio||1),r=n.clientWidth||800,i=n.clientHeight||600;n.width=Math.round(r*e),n.height=Math.round(i*e);let a=n.getContext(`2d`);a.scale(e,e);let o=Math.max(.8,Math.min(1.4,Math.min(r,i)/480)),s=1/0,c=-1/0,l=1/0,u=-1/0;for(let e of t.lines)for(let t of e.paths)for(let e=0;e<t.length;e+=2)s=Math.min(s,t[e]),c=Math.max(c,t[e]),l=Math.min(l,t[e+1]),u=Math.max(u,t[e+1]);let d=Math.min((r-48)/(c-s),(i-48)/(u-l)),f=(r-(c-s)*d)/2-s*d,p=(i-(u-l)*d)/2-l*d,m=e=>e*d+f,h=e=>e*d+p;a.lineCap=`round`,a.lineJoin=`round`;for(let e of t.lines){a.strokeStyle=e.color,a.lineWidth=(e.status===`planned`?2:4)*o,a.setLineDash(e.status===`construction`||e.status===`planned`?[7,5]:[]),a.globalAlpha=e.status===`planned`?.7:1;for(let t of e.paths){a.beginPath();for(let e=0;e<t.length;e+=2)a[e?`lineTo`:`moveTo`](m(t[e]),h(t[e+1]));a.stroke()}}a.setLineDash([]),a.globalAlpha=1;let g=t.lines.flatMap(e=>e.stations.map(t=>({s:t,color:e.color})));for(let{s:e,color:t}of g){let[,n,r,i]=e;a.beginPath(),a.arc(m(n),h(r),2.6*o,0,Math.PI*2),a.fillStyle=i?`#0b1426`:`#fff`,a.fill(),a.lineWidth=1.5*o,a.strokeStyle=t,a.stroke()}let _=new Map;for(let e of t.lines)for(let t of e.stations)_.set(T2(t[0]),(_.get(T2(t[0]))??0)+1);let v=t.lines.flatMap(e=>e.stations.map((t,n)=>({s:t,rank:(_.get(T2(t[0]))??0)>1?0:n===0||n===e.stations.length-1?1:2})));v.sort((e,t)=>e.rank-t.rank);let y=Math.round(10.5*o);a.font=`600 ${y}px "Segoe UI", Roboto, sans-serif`,a.textBaseline=`middle`;let b=[],x=new Set;for(let{s:e}of v){let[t,n,i]=e,s=T2(t);if(x.has(s))continue;let c=t.replace(/ \(.*\)/,``),l=a.measureText(c).width,u=m(n)+6*o,d=h(i)-8*o;u+l>r||b.some(e=>Math.abs(e.y-d)<y+3&&u<e.x+e.w+5&&e.x<u+l+5)||(x.add(s),b.push({x:u,y:d,w:l}),a.fillStyle=`rgba(11,20,38,0.8)`,a.fillRect(u-2,d-y/2-2,l+4,y+4),a.fillStyle=`#e2e8f0`,a.fillText(c,u,d))}}let r=this.root.querySelector(`.legend`);r&&(r.innerHTML=t.lines.map(e=>`<span style="--c:${e.color}"><i></i>${tx(e.name)}${e.status===`construction`?` (being built)`:e.status===`partial`?` (part open)`:``}</span>`).join(``))}back(){if(this.current===`setup`||this.current===`about`)this.show(`main`);else if(this.current===`settings`||this.current===`map`)this.show(this.returnTo);else if(this.current===`pause`)this.handlers.resume();else if(this.current===`results`)this.handlers.quit();else return!1;return!0}open(e){this.returnTo=this.current===`none`?`pause`:this.current,e===`map`&&(this.mapCity=this.config.city),this.show(e)}render(e){switch(e){case`loading`:return ex`<div class="screen solid">${this.title()}<div class="progress"><i></i></div><p class="note" data-progress>Loading…</p></div>`;case`main`:return ex`<div class="screen scrim">${this.title()}
          <div class="stack">
            <button class="btn primary" data-go="setup">▶ Drive</button>
            <button class="btn" data-do="watch">🎬 Watch autopilot</button>
            <button class="btn" data-open="map">🗺️ Route maps</button>
            <button class="btn" data-open="settings">⚙️ Settings</button>
            <button class="btn" data-go="about">ℹ️ About & privacy</button>
            ${this.native?``:`<a class="btn" href="https://play.google.com/store/apps/details?id=com.plaxlabs.metrodrive" target="_blank" rel="noopener">▶️ Get it on Google Play</a>`}
          </div>
          <p class="note">Fan-made simulator. Not affiliated with any metro operator.</p></div>`;case`setup`:return this.setup();case`pause`:return ex`<div class="screen scrim"><div class="title"><h1>PAUSED</h1></div>
          <div class="stack">
            <button class="btn primary" data-do="resume">▶ Resume</button>
            <button class="btn" data-do="restart">↻ Restart run</button>
            <button class="btn" data-open="map">🗺️ Route map</button>
            <button class="btn" data-open="settings">⚙️ Settings</button>
            <button class="btn" data-do="quit">⌂ Main menu</button>
          </div>
          <p class="note">Keys: W/S power & brake · Space emergency · Q/E doors · C close · H horn · V camera · R reverser · L wipers · T autopilot</p></div>`;case`results`:return this.resultsScreen();case`settings`:return this.settingsScreen();case`map`:return ex`<div class="screen scrim"><div class="panel card">
          <header><h2>${tx(this.city(this.mapCity).system)} map</h2><button class="btn small" data-back>✕ Close</button></header>
          ${this.cityPicker(this.mapCity,`data-map-city`)}
          <canvas id="map-canvas" data-city="${this.city(this.mapCity).key}"></canvas>
          <div class="legend"></div>
          <p class="note">Route data © OpenStreetMap contributors. Dashed lines are planned or under construction.</p></div></div>`;case`about`:return ex`<div class="screen scrim"><div class="panel card">
          <header><h2>About</h2><button class="btn small" data-back>✕ Close</button></header>
          <p class="note">Metro Drive 3D is an independent, fan-made train simulator. It is not affiliated with, endorsed by or connected to any metro operator.</p>
          <h3>Credits</h3>
          <p class="note">Routes and stations © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). Buildings, roads and water: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a> (OpenStreetMap, Google Open Buildings, Microsoft; ODbL). Terrain: NASA SRTM via OpenTopoData. Textures: <a href="https://ambientcg.com" target="_blank" rel="noopener">ambientCG</a> (CC0). 3D models made for this game with Blender. Graphics with three.js. Sounds synthesised in the browser.</p>
          <h3>Privacy</h3>
          <p class="note">The game stores settings and scores only on your device. The Android app shows ads through Google AdMob, which may use device identifiers. <a href="${this.native?w8:`privacy.html`}" target="_blank" rel="noopener">Read the privacy policy</a>.</p>
          ${this.native?`<div class="footer-actions"><button class="btn small" data-do="privacy">Ad privacy choices</button></div>`:``}
          </div></div>`;default:return``}}title(){let e=this.cities.reduce((e,t)=>e+t.lines.length,0);return ex`<div class="title"><h1>METRO DRIVE <span>3D</span></h1><h2>INDIAN METRO SIMULATOR</h2><p>${e?`${e} real metro lines in ${this.cities.length} Indian cities`:`Real Indian metro lines in 3D`}</p></div>`}cityPicker(e,t){return`<div class="cities">${this.cities.map(n=>`<button class="city ${n.key===e?`selected`:``}" ${t}="${n.key}"><b>${tx(n.name)}</b><span>${tx(n.local)}</span></button>`).join(``)}</div>`}line(){let e=this.city();return e.lines.find(e=>e.id===this.config.lineId)??e.lines[0]}setup(){let e=this.line(),t=this.config.direction===`forward`?e.stations:e.stations.slice().reverse(),n=t[0][0],r=t[t.length-1][0],i=Math.min(this.config.start,t.length-2);return this.config.start=i,ex`<div class="screen scrim"><div class="panel card">
      <header><h2>Set up your run</h2><button class="btn small" data-back>✕ Back</button></header>
      <h3>City</h3>
      ${this.cityPicker(this.config.city,`data-city`)}
      <h3>Line</h3>
      <div class="lines">${this.city().lines.map(t=>ex`<button class="line-card ${t.id===e.id?`selected`:``}" style="--c:${t.color}" data-line="${t.id}">
          <b>${tx(t.name)}</b><span>${t.km} km · ${t.stations.length} stations · ${t.cars} cars</span><i class="tag ${t.status}">${C8[t.status]}</i></button>`).join(``)}</div>
      ${e.status===`open`?``:`<p class="note">${e.status===`partial`?`Part of this line is still being built in real life: drive all of it as a preview.`:`Still under construction in real life: drive it early as a preview.`}</p>`}
      <div class="grid2">
        <div><h3>Direction</h3><div class="chips">
          <button class="chip selected" data-dir>${tx(n)} → ${tx(r)} ⇄</button></div></div>
        <div><h3>Start station</h3><select data-start>${t.slice(0,-1).map((e,t)=>`<option value="${t}" ${t===i?`selected`:``}>${tx(e[0])}${e[1]?` · ${tx(e[1])}`:``}</option>`).join(``)}</select></div>
        <div><h3>Trip</h3><div class="chips">
          ${this.chips(`length`,[[`quick`,`Quick · 4 stops`],[`full`,`To the terminus`]],this.config.length)}</div></div>
        <div><h3>Driving</h3><div class="chips">
          ${this.chips(`autopilot`,[[`false`,`🧑‍✈️ I drive`],[`true`,`🤖 Autopilot`]],String(this.config.autopilot))}</div></div>
        <div><h3>Time</h3><div class="chips">${this.chips(`time`,T8,this.config.time)}</div></div>
        <div><h3>Weather</h3><div class="chips">${this.chips(`weather`,E8,this.config.weather)}</div></div>
        <div><h3>Train</h3><div class="chips">
          ${this.chips(`livery`,[[`line`,`Line colours`],[`gold`,this.settings.goldUnlocked?`✨ Golden`:this.native?`🔒 Golden (watch ad)`:`✨ Golden`]],this.config.livery)}</div></div>
      </div>
      <div class="footer-actions"><button class="btn primary" data-do="drive">▶ Start driving</button></div>
    </div></div>`}chips(e,t,n){return t.map(([t,r])=>`<button class="chip ${t===n?`selected`:``}" data-set="${e}" data-value="${t}">${r}</button>`).join(``)}resultsScreen(){var e;let t=this.results;if(!t)return``;let n=t.results.map(e=>ex`<tr><td>${tx(e.station)}</td><td>${e.stopError>=0?`+`:``}${e.stopError.toFixed(1)} m</td><td>${e.late>0?`+`:``}${Math.round(e.late)} s</td><td>${e.comfort}</td><td>${e.safety}</td><td><b>${e.total}</b></td></tr>`).join(``),r=Math.max(t.score,this.settings.bestScores[t.key]??0);return ex`<div class="screen scrim"><div class="panel card">
      <header><div><h2>${tx(t.lineName)} run complete</h2><p class="note">Score ${t.score} · Best on this line ${r} · ${Math.round(t.used)} kWh used, ${Math.round(t.regained)} kWh regained by braking</p></div><div class="grade">${(e=t.score)>=92?`S`:e>=80?`A`:e>=65?`B`:e>=50?`C`:`D`}</div></header>
      <div class="table-wrap"><table><tr><th>Station</th><th>Stop</th><th>Time</th><th>Comfort</th><th>Safety</th><th>Score</th></tr>${n}</table></div>
      <div class="footer-actions"><button class="btn" data-do="quit">⌂ Main menu</button><button class="btn" data-do="restart">↻ Again</button><button class="btn primary" data-do="return">⇄ Return trip</button></div>
    </div></div>`}settingsScreen(){let e=this.settings,t=this.city().languages;return ex`<div class="screen scrim"><div class="panel card">
      <header><h2>Settings</h2><button class="btn small" data-back>✓ Done</button></header>
      <h3>Graphics</h3><div class="chips">${this.chips(`quality`,[[`auto`,`Auto`],[`low`,`Low`],[`medium`,`Medium`],[`high`,`High`]],e.quality)}</div>
      <p class="note">Graphics changes apply to the next run.</p>
      <h3>Sound volume</h3><input type="range" min="0" max="1" step="0.05" value="${e.volume}" data-volume>
      <h3>Announcements</h3><div class="chips">${this.chips(`announce`,[[`true`,`🔊 On`],[`false`,`🔇 Off`]],String(e.announce))}</div>
      <h3>Announcement languages in ${tx(this.city().name)}</h3><div class="chips">${t.map(t=>`<button class="chip ${e.muted[t]?``:`selected`}" data-lang="${t}">${y3[t]}</button>`).join(``)}</div>
      <p class="note">Regional voices need your device's text-to-speech to have them installed. Subtitles always show.</p>
      ${this.native?`<div class="footer-actions"><button class="btn small" data-do="privacy">Ad privacy choices</button></div>`:``}
    </div></div>`}change(e){let t=e.target;t.matches(`[data-start]`)&&(this.config.start=Number(t.value)),t.matches(`[data-volume]`)&&(this.settings.volume=Number(t.value),this.handlers.settingsChanged(this.settings))}click(e){let t=e.target.closest(`button`);if(!t)return;this.handlers.click();let{go:n,open:r,line:i,dir:a,set:o,value:s,lang:c,city:l,mapCity:u}=t.dataset;if(t.hasAttribute(`data-back`))return void this.back();if(n)return this.show(n);if(r)return this.open(r);if(l)return this.selectCity(l),this.show(`setup`);if(u)return this.mapCity=u,this.show(`map`);if(i)return this.config.lineId=i,this.config.start=0,this.show(`setup`);if(a!==void 0)return this.config.direction=this.config.direction===`forward`?`reverse`:`forward`,this.config.start=0,this.show(`setup`);if(c){let e=c;return this.settings.muted[e]=!this.settings.muted[e],this.handlers.settingsChanged(this.settings),this.show(`settings`)}if(o)return void this.set(o,s);switch(t.dataset.do){case`drive`:return this.handlers.drive({...this.config});case`watch`:return this.handlers.watch();case`resume`:return this.handlers.resume();case`restart`:return this.handlers.restart();case`quit`:return this.handlers.quit();case`return`:return this.handlers.returnTrip();case`privacy`:return this.handlers.privacyOptions()}}async set(e,t){if(e===`quality`)this.settings.quality=t;else if(e===`announce`)this.settings.announce=t===`true`;else if(e===`autopilot`)this.config.autopilot=t===`true`;else if(e===`length`)this.config.length=t;else if(e===`time`)this.config.time=t;else if(e===`weather`)this.config.weather=t;else if(e===`livery`){if(t===`gold`&&!this.settings.goldUnlocked){if(this.native&&!await this.handlers.unlockGold())return;this.settings.goldUnlocked=!0,this.handlers.settingsChanged(this.settings)}this.config.livery=t}(e===`quality`||e===`announce`)&&this.handlers.settingsChanged(this.settings),this.show(this.current)}},rx=[`cab`,`window`,`chase`,`trackside`,`platform`,`aerial`],ix=18,ax=class{mode=`cab`;yaw=0;pitch=0;spot=-1;spotSide=1;orbit=0;time=0;speed=0;lastSpeed=0;accel=0;joint=0;knock=1;underground=!1;eye=new H;target=new H;forward=new H;orientation=new dr;offset=new H;projection=new G;focus=new H;setMode(e){this.mode=e,this.yaw=0,this.pitch=0,this.spot=-1}next(){let e=rx.indexOf(this.mode);do e=(e+1)%rx.length;while(rx[e]===`aerial`&&this.underground);return this.setMode(rx[e]),this.mode}look(e,t){this.yaw=this.mode===`cab`?Math.max(-1.9,Math.min(1.9,this.yaw+e)):this.yaw+e,this.pitch=Math.max(this.mode===`window`?-.8:-.6,Math.min(.9,this.pitch+t))}vibration(e,t){let n=Math.min(1,this.speed/22),r=this.time,i=Math.floor(t/ix);i!==this.joint&&(this.joint=i,this.knock=0),this.knock+=e;let a=e=>e>0&&e<.25?Math.sin(e*70)*Math.exp(-e*18):0,o=(a(this.knock)+.7*a(this.knock-14/Math.max(4,this.speed)))*Math.min(1,this.speed/6);return{x:(Math.sin(r*6.3)+.6*Math.sin(r*10.7+2))*.0045*n,y:(Math.sin(r*24)*.5+Math.sin(r*37.3+1)*.3)*.0035*n+o*.008,roll:(Math.sin(r*3.1)*.6+Math.sin(r*5.3+.7)*.4)*.0028*n}}update(e,t,n){this.time+=e;let{track:r,front:i}=n,a=this.mode===`cab`||this.mode===`window`;if(o6.indoors=a,n.train.setPassengerView(this.mode===`window`),e>0){let t=(n.speed-this.lastSpeed)/e;this.accel+=(Math.max(-1.5,Math.min(1.5,t))-this.accel)*Math.min(1,e*3),this.lastSpeed=n.speed,this.speed+=(n.speed-this.speed)*Math.min(1,e*1.5)}let o=Math.min(1,this.speed/22),s=r.structure(i-20)===`tunnel`;this.underground=s;let c=(e,t,n,i)=>r.position(e,t,n,i),l=62+o*3;if(t.up.set(0,1,0),a){let r=this.vibration(e,i),a=t.aspect<1.2,s=this.accel*.012;if(this.mode===`cab`){n.train.driverEye(this.eye,this.forward);let e=Math.atan2(this.forward.x,this.forward.z)-this.yaw,i=Math.asin(this.forward.y)-.165-this.pitch+s;this.offset.set(r.x*Math.cos(e),r.y,-r.x*Math.sin(e)),t.position.copy(this.eye.add(this.offset)),this.target.set(Math.sin(e)*Math.cos(i),Math.sin(i),Math.cos(e)*Math.cos(i)).add(this.eye),t.lookAt(this.target),l=(a?86:68)+o*o*9,this.focus.copy(this.eye).addScaledVector(this.forward,40)}else{n.train.passengerEye(this.eye,this.orientation),this.offset.set(r.x,r.y,s*.6).applyQuaternion(this.orientation),t.position.copy(this.eye.add(this.offset));let e=1.02-this.yaw,i=-.16-this.pitch;this.forward.set(Math.sin(e)*Math.cos(i),Math.sin(i),Math.cos(e)*Math.cos(i)).applyQuaternion(this.orientation),t.up.applyQuaternion(this.orientation),t.lookAt(this.target.copy(this.eye).add(this.forward)),l=(a?84:66)+o*8,this.focus.copy(this.eye).addScaledVector(this.forward,30)}t.rotateZ(r.roll)}else{let a=this.mode===`platform`&&r.stopPoint(n.nextStation)-i>400?`chase`:this.mode;if(a===`aerial`&&s&&(a=`chase`),a===`chase`){if(c(i-24,0,2.4,this.target),s)c(i+14,1.3,3.2,this.eye);else{let e=r.tangent(i),t=Math.atan2(e.x,e.z)+this.yaw+.55;this.eye.set(this.target.x+Math.sin(t)*26,this.target.y+6+this.pitch*20,this.target.z+Math.cos(t)*26)}}else if(a===`trackside`)(this.spot<0||i-this.spot>150||this.spot-i>220)&&(this.spot=i+110,this.spotSide=-this.spotSide),c(this.spot,s?this.spotSide*1.7:this.spotSide*14,s?2.6:3.2+this.pitch*12,this.eye),c(Math.min(i,this.spot+20),0,2.2,this.target),l=Math.max(26,Math.min(65,2e3/Math.max(30,this.eye.distanceTo(this.target))));else if(a===`platform`){let e=r.stations[n.nextStation],t=r.stopPoint(n.nextStation),a=e.side===`L`?-1:1;c(Math.min(t+4,e.s+Eb(r.cars)-1.2),a*4.2,2.9,this.eye),c(Math.min(i+2,t-10),a*.6,2.1,this.target),this.target.x+=Math.sin(this.yaw)*6,this.target.y+=-this.pitch*6}else{this.orbit+=e*.05,c(i-r.trainLength/2,0,0,this.target);let t=this.orbit+this.yaw;this.eye.set(this.target.x+Math.sin(t)*120,this.target.y+60+this.pitch*60,this.target.z+Math.cos(t)*120)}t.position.copy(this.eye),t.lookAt(this.target),this.focus.copy(this.target)}Math.abs(t.fov-l)>.05&&(t.fov=l,t.updateProjectionMatrix()),this.publish(t,n.train)}publish(e,t){e.updateMatrixWorld(),o6.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)),t.cull(o6.frustum)}};function ox(e){let t=new Map,n=new Map,r=e.clone();return sx(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function sx(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)sx(e.children[r],t.children[r],n)}var cx=class extends bm{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new mx(e)}),this.register(function(e){return new hx(e)}),this.register(function(e){return new gx(e)}),this.register(function(e){return new Tx(e)}),this.register(function(e){return new Ex(e)}),this.register(function(e){return new e5(e)}),this.register(function(e){return new vx(e)}),this.register(function(e){return new yx(e)}),this.register(function(e){return new bx(e)}),this.register(function(e){return new xx(e)}),this.register(function(e){return new px(e)}),this.register(function(e){return new Sx(e)}),this.register(function(e){return new _x(e)}),this.register(function(e){return new wx(e)}),this.register(function(e){return new Cx(e)}),this.register(function(e){return new dx(e)}),this.register(function(e){return new t5(e,Z.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new t5(e,Z.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new n5(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=xh.extractUrlBase(e);a=xh.resolveURL(t,this.path)}else a=xh.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new Cm(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===r5){try{a[Z.KHR_BINARY_GLTF]=new o5(e)}catch(e){r&&r(e);return}i=JSON.parse(a[Z.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new r7(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case Z.KHR_MATERIALS_UNLIT:a[t]=new fx;break;case Z.KHR_DRACO_MESH_COMPRESSION:a[t]=new s5(i,this.dracoLoader);break;case Z.KHR_TEXTURE_TRANSFORM:a[t]=new c5;break;case Z.KHR_MESH_QUANTIZATION:a[t]=new l5;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function lx(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function ux(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var Z={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},dx=class{constructor(e){this.parser=e,this.name=Z.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new K(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],pn);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new bh(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new _h(s),o.distance=c;break;case`spot`:o=new hh(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),w5(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},fx=class{constructor(){this.name=Z.KHR_MATERIALS_UNLIT}getMaterialType(){return nc}extendParams(e,t,n){let r=[];e.color=new K(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],pn),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,fn))}return Promise.all(r)}},px=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},mx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new V(e,e)}return Promise.all(r)}},hx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},gx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_DISPERSION}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},_x=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},vx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_SHEEN}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new K(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],pn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,fn)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},yx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},bx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_VOLUME}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new K().setRGB(i[0],i[1],i[2],pn),Promise.all(r)}},xx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_IOR}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Sx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_SPECULAR}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new K().setRGB(i[0],i[1],i[2],pn),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,fn)),Promise.all(r)}},Cx=class{constructor(e){this.parser=e,this.name=Z.EXT_MATERIALS_BUMP}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},wx=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return ux(this.parser,e,this.name)===null?null:hp}extendMaterialParams(e,t){let n=ux(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},Tx=class{constructor(e){this.parser=e,this.name=Z.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},Ex=class{constructor(e){this.parser=e,this.name=Z.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},e5=class{constructor(e){this.parser=e,this.name=Z.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},t5=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},n5=class{constructor(e){this.name=Z.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==p5.TRIANGLES&&e.mode!==p5.TRIANGLE_STRIP&&e.mode!==p5.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new G,n=new H,a=new dr,s=new H(1,1,1),c=new _l(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new ll(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new ps,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new ll(t.array,t.itemSize,t.normalized))}oa.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},r5=`glTF`,i5=12,a5={JSON:0x4e4f534a,BIN:5130562},o5=class{constructor(e){this.name=Z.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,i5),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==r5)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-i5,i=new DataView(e,i5),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===a5.JSON){let r=new Uint8Array(e,i5+a,t);this.content=n.decode(r)}else if(r===a5.BIN){let n=i5+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},s5=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=Z.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=v5[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=v5[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=m5[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,pn,n)})})}},c5=class{constructor(){this.name=Z.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},l5=class{constructor(){this.name=Z.KHR_MESH_QUANTIZATION}},u5=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},d5=new dr,f5=class extends u5{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return d5.fromArray(i).normalize().toArray(i),i}},p5={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},m5={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},h5={9728:k,9729:M,9984:A,9985:N,9986:j,9987:ee},g5={33071:D,33648:O,10497:E},_5={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},v5={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},y5={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},b5={CUBICSPLINE:void 0,LINEAR:rn,STEP:nn},x5={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function S5(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new mp({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function C5(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function w5(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function T5(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function E5(e){let t,n=e.extensions&&e.extensions[Z.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+e7(n.attributes):e.indices+`:`+e7(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+e7(e.targets[n]);return t}function e7(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function t7(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var n7=new G,r7=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new lx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new Em(this.options.manager):new Ch(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Cm(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return C5(i,a,r),w5(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Z.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(xh.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=_5[r.type],t=m5[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new wo(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=_5[r.type],o=m5[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new ms(f,u/s),t.cache.add(n,c)),p=new _s(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new wo(f,a,d);if(r.sparse!==void 0){let t=_5.SCALAR,n=m5[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new wo(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=h5[n.magFilter]||1006,t.minFilter=h5[n.minFilter]||1008,t.wrapS=g5[n.wrapS]||1e3,t.wrapT=g5[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new Er(e);t.needsUpdate=!0,n(t)}),t.load(xh.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),w5(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[Z.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[Z.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[Z.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new du,Cs.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new wl,Cs.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return mp}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[Z.KHR_MATERIALS_UNLIT]){let e=r[Z.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new K(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],pn),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,fn)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||x5.OPAQUE;if(l===x5.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===x5.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==nc&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new V(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==nc&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==nc){let e=i.emissiveFactor;o.emissive=new K().setRGB(e[0],e[1],e[2],pn)}return i.emissiveTexture!==void 0&&a!==nc&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,fn)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),w5(n,i),t.associations.set(n,{materials:e}),i.extensions&&C5(r,n,i),n})}createUniqueName(e){let t=fg.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[Z.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return i7(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=E5(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[Z.KHR_DRACO_MESH_COMPRESSION]?i(o):i7(new ps,o,t),o.mode===p5.TRIANGLE_STRIP?e=e.then(e=>r6(e,1)):o.mode===p5.TRIANGLE_FAN&&(e=e.then(e=>r6(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?S5(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===p5.TRIANGLES||u.mode===p5.TRIANGLE_STRIP||u.mode===p5.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new rl(l,f):new J(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===p5.LINES)d=new lu(l,f);else if(u.mode===p5.LINE_STRIP)d=new au(l,f);else if(u.mode===p5.LINE_LOOP)d=new uu(l,f);else if(u.mode===p5.POINTS)d=new gu(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&T5(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),w5(d,i),u.extensions&&C5(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&C5(r,c[0],i),c[0];let l=new sa;i.extensions&&C5(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new ph(ur.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new vh(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),w5(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new G;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new cl(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new mm(i,void 0,l);return w5(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,n7)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new H().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new il:t.length>1?new sa:t.length===1?t[0]:new oa)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),w5(o,i),i.extensions&&C5(n,o,i),i.matrix!==void 0){let e=new G;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new sa;n.name&&(i.name=r.createUniqueName(n.name)),w5(i,n),n.extensions&&C5(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(ox(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof Cs||e instanceof Er)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(y5[i.path]===y5.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),y5[i.path]){case y5.weights:c=lm;break;case y5.rotation:c=dm;break;case y5.translation:case y5.scale:c=pm;break;default:c=n.itemSize===1?lm:pm}let u=r.interpolation===void 0?rn:b5[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+y5[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=t7(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof dm?f5:u5)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function i7(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=v5[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return W.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${W.workingColorSpace}" not supported.`),w5(e,t),function(e,t,n){let r=t.attributes,i=new io;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new H(t[0],t[1],t[2]),new H(a[0],a[1],a[2])),e.normalized){let t=t7(m5[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new H,t=new H;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=t7(m5[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new rs;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var Q={wall:0,window:1,balcony:2,pair:3,grill:4,apartment:5,curtain:6,ribbon:7,office:8,arched:9,jharokha:10,tower:11,shutter:12,storefront:13,entry:14,metal:15},$=256,a7=16,o7={paint:`#ffffff`,fixed:`#808080`,glass:`#000000`},s7=class{colour=document.createElement(`canvas`);mask=document.createElement(`canvas`);g;m;constructor(){this.colour.width=this.colour.height=this.mask.width=this.mask.height=$,this.g=this.colour.getContext(`2d`,{willReadFrequently:!0}),this.m=this.mask.getContext(`2d`,{willReadFrequently:!0})}rect(e,t,n,r,i,a=`fixed`){this.g.fillStyle=i,this.g.fillRect(e,t,n,r),this.m.fillStyle=o7[a],this.m.fillRect(e,t,n,r)}path(e,t,n=`fixed`){for(let[r,i]of[[this.g,t],[this.m,o7[n]]])r.fillStyle=i,r.beginPath(),e(r),r.fill()}shade(e,t,n,r,i){this.g.fillStyle=i,this.g.fillRect(e,t,n,r)}write(e,t){let n=this.g.getImageData(0,0,$,$).data,r=this.m.getImageData(0,0,$,$).data,i=t*$*$*4;for(let t=255;t>=0;t--)for(let a=0;a<$;a++,i+=4){let o=(t*$+a)*4;e[i]=n[o],e[i+1]=n[o+1],e[i+2]=n[o+2],e[i+3]=r[o]}}};function c7(e,t){e.rect(0,0,$,$,`#f2efe8`,`paint`);for(let n=0;n<900;n++){let n=t();e.shade(t()*$,t()*$,2+t()*5,1+t()*3,n<.5?`rgba(90,80,60,0.05)`:`rgba(255,255,255,0.08)`)}e.shade(0,247,$,9,`rgba(70,60,50,0.18)`),e.shade(0,245,$,2,`rgba(255,255,255,0.35)`)}function l7(e,t,n,r,i){for(let a=0;a<5;a++)e.shade(n+t()*i,r,2+t()*5,18+t()*50,`rgba(80,70,55,0.08)`)}function u7(e,t,n,r,i,a=`#8fb0c8`,o=`#2c3e4e`){let s=e.g.createLinearGradient(t,n,t+r*.4,n+i);s.addColorStop(0,a),s.addColorStop(1,o),e.rect(t,n,r,i,s,`glass`),e.shade(t+r*.1,n+2,r*.16,i-4,`rgba(220,235,250,0.12)`)}function d7(e,t,n,r,i,a,o,s,c=`#f4f4f0`){if(e.rect(n-6,r-6,i+12,a+12,c),u7(e,n,r,i,a),t()<.6){let o=[`#b86b5a`,`#6d8f6a`,`#c9a35f`,`#7a6ea0`,`#a9b7c4`],s=i*(.2+t()*.3),c=o[t()*o.length|0];e.shade(t()<.5?n:n+i-s,r,s,a,`${c}66`)}for(let t=1;t<o;t++)e.rect(n+i*t/o-2,r,4,a,c);if(s){for(let t=n+8;t<n+i-4;t+=14)e.rect(t,r,2,a,`#3d3d40`);for(let t=r+a*.33;t<r+a-4;t+=a*.33)e.rect(n,t,i,2,`#3d3d40`)}e.rect(n-10,r+a+4,i+20,8,`#dcd8cd`),e.shade(n-10,r+a+12,i+20,5,`rgba(0,0,0,0.22)`),l7(e,t,n-8,r+a+14,i+16)}var f7=(e,t,n,r)=>{e.shade(t-16,n-24,r+32,9,`rgba(120,110,95,0.45)`),e.shade(t-12,n-15,r+24,12,`rgba(0,0,0,0.22)`)},p7={[Q.wall]:(e,t)=>{c7(e,t),l7(e,t,20,0,216),e.rect(188,74,44,56,`#4b6072`,`glass`),e.rect(184,70,52,6,`#d9d4c8`),e.rect(32,0,5,$,`#8c8a86`)},[Q.window]:(e,t)=>{c7(e,t),f7(e,62,70,132),d7(e,t,62,70,132,108,3,!0)},[Q.balcony]:(e,t)=>{c7(e,t),f7(e,26,58,96),e.rect(20,52,108,196,`#e9e6dc`),e.rect(28,60,44,188,`#6e4a2f`),u7(e,76,60,44,150),e.rect(76,210,44,38,`#7a5436`),e.rect(62,150,6,16,`#c9a445`),d7(e,t,162,74,66,92,2,!0)},[Q.pair]:(e,t)=>{c7(e,t);for(let n of[34,164])f7(e,n,74,58),d7(e,t,n,74,58,100,2,t()<.5,`#7b5338`)},[Q.grill]:(e,t)=>{c7(e,t),f7(e,36,58,184),d7(e,t,36,58,184,118,4,!0),e.rect(150,196,66,40,`#e8e8e4`),e.path(e=>e.arc(183,216,15,0,Math.PI*2),`#9a9c9d`),e.shade(150,236,66,8,`rgba(0,0,0,0.2)`)},[Q.apartment]:(e,t)=>{c7(e,t),e.rect(0,0,$,26,`#cfc9bd`,`paint`),d7(e,t,26,46,204,150,3,!1,`#b9bec3`),e.rect(20,204,216,6,`#565b60`);for(let t=24;t<232;t+=18)e.rect(t,210,3,30,`#565b60`);e.rect(20,238,216,5,`#565b60`)},[Q.curtain]:(e,t)=>{u7(e,0,0,$,$,`#9fc3d8`,`#23394c`);for(let n=0;n<6;n++)e.shade(t()*$,0,12+t()*30,$,`rgba(255,255,255,0.06)`);e.rect(0,210,$,46,`#3c5566`,`glass`);for(let t=0;t<=$;t+=$/3)e.rect(t-3,0,6,$,`#c3cbd1`);e.rect(0,206,$,6,`#c3cbd1`),e.rect(0,0,$,5,`#c3cbd1`)},[Q.ribbon]:(e,t)=>{c7(e,t),e.rect(0,48,$,124,`#c9cdd0`),u7(e,0,56,$,108,`#86a9c2`,`#24384a`);for(let t=0;t<$;t+=64)e.rect(t,56,5,108,`#aeb4b8`);e.shade(0,172,$,14,`rgba(0,0,0,0.2)`)},[Q.office]:(e,t)=>{c7(e,t);for(let n of[22,142])d7(e,t,n,56,92,140,2,!1,`#8d949b`)},[Q.arched]:(e,t)=>{c7(e,t),e.rect(0,8,$,14,`#efe7d2`),e.shade(0,22,$,6,`rgba(0,0,0,0.2)`);for(let t of[20,236])e.rect(t-8,28,16,228,`#ece2c8`);let n=(e,t)=>{e.moveTo(70-t,214+t),e.lineTo(70-t,104),e.arc(128,104,58+t,Math.PI,0),e.lineTo(186+t,214+t)};e.path(e=>n(e,12),`#efe7d2`),e.path(e=>n(e,0),`#41546a`,`glass`);for(let t of[70,150]){e.rect(t,112,36,102,`#2f6b4a`);for(let n=118;n<210;n+=9)e.shade(t+3,n,30,3,`rgba(0,0,0,0.3)`)}e.rect(126,66,4,148,`#efe7d2`),e.rect(56,214,144,12,`#d8ccb0`),l7(e,t,60,226,130)},[Q.jharokha]:(e,t)=>{c7(e,t),e.rect(0,0,$,10,`#f6ede0`);let n=(e,t,n,r,i)=>{e.moveTo(t,n+i),e.lineTo(t,n+r*.4),e.quadraticCurveTo(t+r*.02,n+r*.18,t+r*.22,n+r*.22),e.quadraticCurveTo(t+r*.3,n,t+r*.5,n),e.quadraticCurveTo(t+r*.7,n,t+r*.78,n+r*.22),e.quadraticCurveTo(t+r*.98,n+r*.18,t+r,n+r*.4),e.lineTo(t+r,n+i)};for(let t of[26,142]){e.path(e=>n(e,t-9,54,106,162),`#fbf4e8`),e.path(e=>n(e,t,66,88,146),`#4a3a33`,`glass`);for(let n=120;n<212;n+=12)e.rect(t,n,88,3,`#f3e6d4`);for(let n=t+14;n<t+88;n+=15)e.rect(n,116,3,96,`#f3e6d4`);e.rect(t-12,214,112,10,`#f6ede0`)}},[Q.tower]:(e,t)=>{e.rect(0,0,$,$,`#e9e4da`,`paint`),e.rect(0,0,26,$,`#cfc8bb`,`paint`),e.rect(244,0,12,$,`#cfc8bb`,`paint`),u7(e,44,46,96,150),u7(e,160,86,68,110),e.rect(44,196,184,10,`#7a7f84`),e.rect(92,46,4,150,`#c7ccd0`),e.shade(0,246,$,10,`rgba(60,55,50,0.3)`),l7(e,t,40,206,180)},[Q.shutter]:(e,t)=>{c7(e,t),e.rect(14,40,228,216,`#3a3c3f`);let n=e.g.createLinearGradient(0,130,0,$);n.addColorStop(0,`#f5e3bb`),n.addColorStop(1,`#a98b5c`),e.rect(22,128,212,128,n,`glass`);for(let n=0;n<46;n++){let r=[`#c0392b`,`#2471a3`,`#f1c40f`,`#27ae60`,`#8e44ad`,`#ecf0f1`,`#e67e22`];e.shade(28+n%12*17,140+Math.floor(n/12)*24,12,18+t()*6,r[t()*r.length|0])}e.rect(22,214,212,30,`#7c5a3a`),e.rect(22,48,212,80,`#9ea4a8`);for(let t=52;t<128;t+=8)e.shade(22,t,212,3,`rgba(0,0,0,0.3)`);e.rect(0,244,$,12,`#8a847a`)},[Q.storefront]:(e,t)=>{c7(e,t),e.rect(8,34,240,222,`#54606b`),u7(e,16,44,224,200,`#d6e4ee`,`#5c6f7e`);for(let t of[16,88,168,238])e.rect(t,44,4,200,`#c9ced3`);e.rect(16,74,224,4,`#c9ced3`);for(let n=0;n<3;n++)e.shade(30+n*80,100+t()*40,44,70,[`rgba(220,60,40,0.55)`,`rgba(30,110,190,0.55)`,`rgba(250,190,30,0.55)`][n]);e.rect(122,120,5,40,`#eceff1`),e.rect(0,244,$,12,`#8a847a`)},[Q.entry]:(e,t)=>{c7(e,t),f7(e,30,66,80),e.rect(24,60,92,196,`#e3ded2`),e.rect(32,68,76,188,`#5f3d27`),e.shade(68,68,3,188,`rgba(0,0,0,0.35)`),e.rect(92,160,8,12,`#d1aa45`),d7(e,t,150,96,74,82,2,!0),e.rect(140,196,26,36,`#8f9396`),e.rect(0,244,$,12,`#8a847a`),l7(e,t,130,190,110)},[Q.metal]:(e,t)=>{e.rect(0,0,$,$,`#e6e8ea`,`paint`);for(let t=0;t<$;t+=16)e.shade(t,0,5,$,`rgba(0,0,0,0.18)`),e.shade(t+6,0,4,$,`rgba(255,255,255,0.3)`);for(let n=0;n<10;n++)e.shade(t()*$,t()*$,4+t()*10,20+t()*60,`rgba(140,80,40,0.25)`);e.rect(70,96,116,160,`#6d7378`);for(let t=104;t<$;t+=12)e.shade(70,t,116,3,`rgba(0,0,0,0.25)`)}};function m7(e,t){let n=new mp({name:t,emissive:0xffffff,emissiveIntensity:0,roughness:.85});return n.onBeforeCompile=t=>{t.uniforms.uFacade={value:e},t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 fuv;
attribute vec2 facade;
attribute vec3 paint;
varying vec2 vFuv;
varying vec2 vFacade;
varying vec3 vPaint;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vFuv = fuv;
vFacade = facade;
vPaint = paint * paint * (paint * 0.2 + 0.8);`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform highp sampler2DArray uFacade;
varying vec2 vFuv;
varying vec2 vFacade;
varying vec3 vPaint;`).replace(`#include <map_fragment>`,`vec4 texel = texture(uFacade, vec3(vFuv, floor(vFacade.x + 0.5)));
        float wallness = clamp(texel.a * 2.0 - 1.0, 0.0, 1.0);
        float glassness = clamp(1.0 - texel.a * 2.0, 0.0, 1.0);
        diffuseColor.rgb = mix(texel.rgb, texel.rgb * vPaint * 1.1, wallness);`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = mix(roughness, 0.12, glassness);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = glassness * 0.35;`).replace(`#include <emissivemap_fragment>`,`{
          vec2 bay = floor(vFuv);
          // Rounded, so interpolation noise cannot flip single pixels between lit and dark.
          float pick = fract(sin(dot(bay + floor(vFacade.y + 0.5) * 0.37, vec2(12.9898, 78.233))) * 43758.5453);
          // Shops stay open late, so their glass is lit far more often.
          float share = vFacade.x > 11.5 && vFacade.x < 13.5 ? 0.8 : 0.34;
          float lit = step(pick, share);
          vec3 lamp = fract(pick * 17.0) < 0.3 ? vec3(0.75, 0.85, 1.0) : vec3(1.0, 0.74, 0.42);
          totalEmissiveRadiance *= glassness * lit * lamp * (0.5 + fract(pick * 7.0));
        }`)},n}function h7(e,t){let n=!1;e.traverse(e=>{e.isMesh&&e.material.name===`tint`&&(n=!0)});let{solid:r,rest:i}=S6(e,e=>e.name===`foliage`||e.name===`billboard_face`),a=[];r&&a.push({geometry:r,material:v6(),tint:n});for(let{geometry:e,material:n}of i)n.name===`foliage`&&g7(e),a.push({geometry:e,material:n.name===`foliage`?t:n,tint:n.name===`foliage`});for(let e of a)e.geometry.userData.shared=!0;return a}function g7(e){e.computeBoundingBox();let t=e.boundingBox,n=new H(0,t.min.y+(t.max.y-t.min.y)*.7,0),r=e.attributes.position,i=e.attributes.normal,a=new H;for(let e=0;e<r.count;e++)a.fromBufferAttribute(r,e).sub(n),a.y=a.y*.7+.6,a.normalize(),i.setXYZ(e,a.x,a.y,a.z)}async function _7(e=()=>{}){let t=new vm;t.onProgress=(t,n,r)=>e(n/r);let n=new cx(t),r=new Em(t),i=[],a=function(e){let t=(t,n={})=>new mp({map:e(`${t}_color`,!0),normalMap:e(`${t}_normal`,!1),roughness:.92,...n}),n=(e,t={})=>new mp({color:e,roughness:.8,...t}),r=function(){let e=new Uint8Array($*$*4*a7),t=new s7;for(let n=0;n<a7;n++)t.g.clearRect(0,0,$,$),p7[n](t,sb(n*131+7)),t.write(e,n);let n=new ri(e,$,$,a7);return n.colorSpace=fn,n.wrapS=n.wrapT=E,n.magFilter=M,n.minFilter=ee,n.generateMipmaps=!0,n.anisotropy=4,n.needsUpdate=!0,n}();return{concrete:t(`concrete`,{color:0xdcd8d0}),pierConcrete:t(`concrete`,{color:0xc9c5bc}),asphalt:t(`asphalt`,{color:new K().setScalar(2.4)}),ground:new mp({map:function(){let e=ob(512,512,(e,t,n)=>{let r=sb(29);e.fillStyle=`#cfc6b6`,e.fillRect(0,0,t,n);let i=(r,i,a,o)=>{e.fillStyle=o;for(let o of[-t,0,t])for(let s of[-n,0,n])r+o<-a||r+o>t+a||i+s<-a||i+s>n+a||(e.beginPath(),e.arc(r+o,i+s,a,0,Math.PI*2),e.fill())};for(let e=0;e<90;e++)i(r()*t,r()*n,12+r()*40,r()<.5?`rgba(150,130,105,0.12)`:`rgba(235,228,212,0.12)`);for(let e=0;e<5e3;e++){let e=120+r()*120;i(r()*t,r()*n,.6+r()*1.8,`rgba(${e},${e*.94},${e*.86},0.5)`)}for(let e=0;e<160;e++)i(r()*t,r()*n,2+r()*3,`rgba(110,100,88,0.45)`)});return e.wrapS=e.wrapT=E,e}(),vertexColors:!0,roughness:1}),paving:t(`paving`,{color:0xbdb6aa}),rail:n(0x9a9ea4,{metalness:.95,roughness:.32}),railSide:n(6112824,{metalness:.6,roughness:.7}),plinth:t(`concrete`,{color:0xa6a29a}),thirdRail:n(0xd9a400,{roughness:.5}),fastener:n(3026480,{metalness:.7,roughness:.5}),tunnel:new mp({map:function(){let e=ob(256,256,(e,t,n)=>{e.fillStyle=`#8b8a85`,e.fillRect(0,0,t,n);let r=sb(3);for(let i=0;i<1800;i++){let i=120+r()*40;e.fillStyle=`rgba(${i},${i},${i-4},0.35)`,e.fillRect(r()*t,r()*n,2+r()*3,2+r()*3)}e.fillStyle=`#4b4a47`,e.fillRect(0,0,t,4),e.fillRect(0,n/2,t,2);for(let r=0;r<t;r+=t/3)e.fillRect(r,0,3,n);e.fillStyle=`#3a3936`;for(let n=20;n<t;n+=t/6)e.fillRect(n,14,8,5)});return e.wrapS=e.wrapT=E,e}(),roughness:.9,side:2}),tunnelLight:new nc({color:0xfff1cf}),darkMetal:n(2829617,{metalness:.6,roughness:.55}),steel:n(0x9ea3a8,{metalness:.85,roughness:.35}),water:function(){let e=new mp({name:`water`,color:2837063,metalness:.3,roughness:.08,envMapIntensity:1.5});return e.onBeforeCompile=e=>{e.uniforms.uTime=a6.time,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vGround;`).replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
vGround = (modelMatrix * vec4(transformed, 1.0)).xz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uTime;
varying vec2 vGround;`).replace(`#include <normal_fragment_maps>`,`{
          // Ripples too fine for the pixels they cover are faded out to avoid shimmer.
          float fw = length(fwidth(vGround));
          vec2 slope = vec2(0.0);
          vec2 d; float k;
          d = vec2(0.8, 0.6); k = 0.55; slope += d * cos(dot(d, vGround) * k + uTime * 1.3) * 0.045 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(-0.5, 0.87); k = 1.3; slope += d * cos(dot(d, vGround) * k + uTime * 2.1) * 0.03 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(0.2, -0.98); k = 2.9; slope += d * cos(dot(d, vGround) * k + uTime * 3.4 + sin(vGround.x * 0.7)) * 0.022 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(-0.97, -0.24); k = 6.1; slope += d * cos(dot(d, vGround) * k + uTime * 4.6) * 0.012 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          normal = normalize((viewMatrix * vec4(-slope.x, 1.0, -slope.y, 0.0)).xyz);
        }`)},e}(),houses:m7(r,`houses`),offices:m7(r,`offices`),shopSigns:new mp({emissive:0xffffff,emissiveIntensity:0,roughness:.6}),lightPool:new nc({map:ob(64,64,e=>{let t=e.createRadialGradient(32,32,0,32,32,32);t.addColorStop(0,`rgba(255,255,255,1)`),t.addColorStop(.45,`rgba(255,255,255,0.45)`),t.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=t,e.fillRect(0,0,64,64)}),color:0xffb45a,transparent:!0,opacity:0,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),concourse:n(0xcfd3d6,{roughness:.6,metalness:.2})}}((e,t)=>{let n,a;i.push(new Promise((e,t)=>[n,a]=[e,t]));let o=r.load(`textures/${e}.jpg`,()=>n(),void 0,a);return o.wrapS=o.wrapT=E,o.anisotropy=8,t&&(o.colorSpace=fn),o}),[o,s,c,l,u,d,f]=await Promise.all([`train_cab`,`train_mid`,`cab`,`station`,`station_ug`,`pier`,`props`].map(async e=>(await n.loadAsync(`models/${e}.glb`)).scene));await Promise.all(i);let p={},m=function(){let e=new mp({name:`foliage`,map:gb(),alphaTest:.4,side:2,roughness:.9});return e.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,Y.normal_fragment_begin.replace(`normal *= faceDirection;`,``))},e}();for(let e of f.children)p[e.name]=h7(e,m);return{trainCab:o,trainMid:s,cab:c,station:l,stationUg:u,pier:d,props:p,materials:a}}var v7={morning:{top:6001617,horizon:0xf0d6b6,sunColor:0xffd9a8,sun:2.7,elevation:17,azimuth:100,hemiSky:0xc9dcff,hemiGround:8021584,hemi:1.1,exposure:.95,night:.05},noon:{top:4029641,horizon:0xc3dbf0,sunColor:0xfff4e2,sun:3,elevation:62,azimuth:160,hemiSky:0xd6e7ff,hemiGround:8746339,hemi:1.15,exposure:.9,night:0},evening:{top:3754883,horizon:0xf4955a,sunColor:0xff8f45,sun:2.4,elevation:7,azimuth:262,hemiSky:0x99a6d8,hemiGround:6046774,hemi:.95,exposure:1,night:.55},night:{top:396060,horizon:3352650,sunColor:0x9db4ff,sun:.4,elevation:45,azimuth:220,hemiSky:4477052,hemiGround:5914672,hemi:1,exposure:1.1,night:1}},y7=`varying vec3 vDir;
void main() {
  vDir = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w;
}`,b7=`uniform vec3 topColor, horizonColor, sunColor, sunDir;
uniform float stars, cloudCover, time, glow;
varying vec3 vDir;
// Sine-free hash: stays random at large coordinates on mobile GPUs.
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.53; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizonColor, topColor, pow(h, 0.5));
  col = mix(col, horizonColor * 1.06, exp(-h * 18.0) * 0.55);
  col += vec3(0.16, 0.085, 0.035) * glow * exp(-h * 9.0);
  if (d.y < 0.0) col = mix(horizonColor, horizonColor * 0.45, min(1.0, -d.y * 4.0));
  float sd = max(dot(d, sunDir), 0.0);
  col += sunColor * (smoothstep(0.99935, 0.99965, sd) * 4.0 + pow(sd, 500.0) * 0.6 + pow(sd, 40.0) * 0.14 + pow(sd, 5.0) * 0.12 * (1.0 - h));
  if (d.y > 0.0) {
    vec2 p = d.xz / (d.y + 0.12) * 1.3 + vec2(time * 0.004, 0.0);
    float f = fbm(p);
    float c = smoothstep(1.0 - cloudCover, 1.25 - cloudCover, f);
    // Thick parts are shaded, thin edges catch the sun.
    vec3 cloud = mix(horizonColor, vec3(1.0), 0.48) * (0.66 + 0.36 * sunColor) + sunColor * pow(sd, 6.0) * 0.22;
    cloud *= 1.0 - 0.24 * smoothstep(1.12 - cloudCover, 1.45 - cloudCover, f);
    cloud = mix(cloud, horizonColor * 0.9 + vec3(0.05, 0.03, 0.02) * glow, step(0.5, stars + glow * 0.5));
    col = mix(col, cloud, c * smoothstep(0.0, 0.18, d.y) * 0.85);
    vec2 g = floor(d.xz / (d.y + 0.35) * 260.0);
    float star = hash(g);
    col += stars * step(0.9985, star) * (1.0 - c) * smoothstep(0.08, 0.35, d.y) * vec3(0.35 + 0.6 * fract(star * 517.0));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,x7=2400,S7=new WeakMap,C7=class{sun=new bh(0xffffff,3);hemi=new th(0xffffff,4473924,1);sky;rain;drops=new Float32Array(x7*3);sunDir=new H;cache;night=0;weather=`clear`;time=`morning`;flash=0;nextFlash=8;onThunder;renderer;scene;viewDistance;constructor(e,t,n,r){this.renderer=e,this.scene=t,this.viewDistance=r;let i={topColor:{value:new K},horizonColor:{value:new K},sunColor:{value:new K},sunDir:{value:new H},stars:{value:0},cloudCover:{value:.45},time:{value:0},glow:{value:0}};if(this.sky=new J(new ip(100,32,16),new fp({uniforms:i,vertexShader:y7,fragmentShader:b7,side:1,depthWrite:!1,fog:!1})),this.sky.frustumCulled=!1,this.sky.renderOrder=10,this.cache=S7.get(e)??{pmrem:new g_(e)},S7.set(e,this.cache),this.sun.castShadow=n>0,n>0){this.sun.shadow.mapSize.set(n,n);let e=this.sun.shadow.camera;e.left=e.bottom=-90,e.right=e.top=90,e.near=1,e.far=500,this.sun.shadow.bias=-4e-4,this.sun.shadow.normalBias=.6}let a=new ps;a.setAttribute(`position`,new wo(new Float32Array(x7*6),3));for(let e=0;e<x7;e++)this.drops.set([(Math.random()-.5)*60,Math.random()*25,(Math.random()-.5)*60],e*3);this.rain=new lu(a,new wl({color:0xaebfd0,transparent:!0,opacity:.45})),this.rain.frustumCulled=!1,this.rain.visible=!1,t.add(this.sky,this.sun,this.sun.target,this.hemi,this.rain),t.fog=new ha(0xffffff,100,r),this.cache.release?.(),this.cache.release=()=>{for(let e of[this.sky,this.rain])e.geometry.dispose(),e.material.dispose()}}set(e,t){this.time=e,this.weather=t;let n=v7[e],r=t===`clear`?0:t===`rain`?.7:1,i=new K(n.night>.9?1382948:9081756),a=this.sky.material.uniforms;a.topColor.value.set(n.top).lerp(i,r*.85),a.horizonColor.value.set(n.horizon).lerp(i.clone().offsetHSL(0,0,.08),r*.85),a.sunColor.value.set(n.sunColor).multiplyScalar(1-r*.9),a.stars.value=+(n.night>.9&&!r),a.cloudCover.value=.42+r*.45,a.glow.value=n.night>.9?1:n.night>.3?.35:0;let o=ur.degToRad(n.elevation),s=ur.degToRad(n.azimuth);this.sunDir.set(Math.sin(s)*Math.cos(o),Math.sin(o),-Math.cos(s)*Math.cos(o)),a.sunDir.value.copy(this.sunDir),this.sun.color.set(n.sunColor),this.sun.intensity=n.sun*(1-r*.75),this.hemi.color.set(n.hemiSky).lerp(i,r*.5),this.hemi.groundColor.set(n.hemiGround),this.hemi.intensity=n.hemi*(1+r*.15),this.renderer.toneMappingExposure=n.exposure*(1-r*.08),this.night=Math.max(n.night,r*.35),a6.night.value=this.night;let c=this.scene.fog;c.color.copy(a.horizonColor.value).multiplyScalar(n.night>.9?.8:.96),c.near=this.viewDistance*(r?.1:.3),c.far=this.viewDistance*(t===`storm`?.65:t===`rain`?.82:1),this.rain.visible=r>0;let l=new ga;l.add(this.sky.clone()),this.cache.target?.dispose(),this.cache.target=this.cache.pmrem.fromScene(l,.02,.1,500),this.scene.environment=this.cache.target.texture,this.scene.environmentIntensity=n.night>.9?.4:.55}update(e,t,n){this.sky.position.copy(t.position),this.sky.material.uniforms.time.value+=e,a6.time.value+=e,this.sun.target.position.copy(n),this.sun.position.copy(n).addScaledVector(this.sunDir,200),this.rain.visible&&this.updateRain(e,t.position),this.weather===`storm`&&(this.nextFlash-=e,this.nextFlash<0&&(this.nextFlash=7+Math.random()*18,this.flash=1,this.onThunder?.())),this.flash>0&&(this.flash=Math.max(0,this.flash-e*3),this.hemi.intensity=v7[this.time].hemi*1.15+this.flash*4*(Math.random()>.4))}updateRain(e,t){let n=this.rain.geometry.attributes.position,r=this.weather===`storm`?x7:x7/2,i=this.drops;for(let a=0;a<r;a++){let r=i[a*3+1]-17*e;r<0&&(r+=25),i[a*3+1]=r;let o=i[a*3],s=i[a*3+2],c=o6.indoors?Math.hypot(o,s):99;if(c<4.5){let e=4.5/Math.max(c,.1);o*=e,s*=e}let l=t.x+o,u=t.y-8+r,d=t.z+s;n.setXYZ(a*2,l,u,d),n.setXYZ(a*2+1,l+.05,u+.55,d)}this.rain.geometry.setDrawRange(0,r*2),n.needsUpdate=!0}},w7=3.3,T7=3.1,E7=3.2,e9=[0xf4f1e8,0xe8e2d2,9071183,5991282,0xd9cfc0],t9=[3042724,0xc0392b,3046735,0xe08a1e,7031946,9080724],n9=[0xc0392b,0xf1c40f,3049153,0xecf0f1,9323693,2600544,0xe67e22,0xf5b7c5],r9=[1381653,1381653,1381653,0xf2f2ee,0xd8b22a],i9=class{position=[];normal=[];uv=[];facade=[];paint=[];index=[];wall(e,t,n,r,i,a,o,s,c,l,u,d=1){let f=n-e,p=r-t,m=Math.hypot(f,p)||1,h=p/m,g=-f/m,_=this.position.length/3;this.position.push(n,i,r,e,i,t,e,a,t,n,a,r);for(let e=0;e<4;e++){this.normal.push(h,0,g),this.facade.push(c,l);let t=e<2?d:1;this.paint.push((u>>16&255)*t,(u>>8&255)*t,(u&255)*t)}this.uv.push(0,0,o,0,o,s,0,s),this.index.push(_,_+1,_+2,_,_+2,_+3)}mesh(e,t){if(!this.index.length)return null;let n=new ps;n.setAttribute(`position`,new q(this.position,3)),n.setAttribute(`normal`,new q(this.normal,3)),n.setAttribute(`fuv`,new q(this.uv,2)),n.setAttribute(`facade`,new q(this.facade,2)),n.setAttribute(`paint`,new wo(Uint8Array.from(this.paint),3,!0)),n.setIndex(this.index),n.computeBoundingSphere();let r=new J(n,e);return r.castShadow=t,r.receiveShadow=!0,r}},a9=class{position=[];normal=[];uv=[];index=[];add(e,t,n,r,i,a,o,s){let c=r*i/2,l=-n*i/2,u=s%4/4,d=1-(Math.floor(s/4)+1)/8,f=u+.25,p=d+1/8,m=this.position.length/3;this.position.push(e-c,a,t-l,e+c,a,t+l,e+c,o,t+l,e-c,o,t-l);for(let e=0;e<4;e++)this.normal.push(n,0,r);this.uv.push(u,d,f,d,f,p,u,p),this.index.push(m,m+1,m+2,m,m+2,m+3)}mesh(e){if(!this.index.length)return null;let t=new ps;return t.setAttribute(`position`,new q(this.position,3)),t.setAttribute(`normal`,new q(this.normal,3)),t.setAttribute(`uv`,new q(this.uv,2)),t.setIndex(this.index),t.computeBoundingSphere(),new J(t,e)}};function o9(e){let t=0;for(let n=0;n<e.length;n+=2){let r=(n+2)%e.length;t+=e[n]*e[r+1]-e[r]*e[n+1]}return t/2}function s9(e,t,n){let r=!1;for(let i=0,a=e.length-2;i<e.length;a=i,i+=2){let o=e[i+1],s=e[a+1];o>n!=s>n&&t<(e[a]-e[i])*(n-o)/(s-o)+e[i]&&(r=!r)}return r}var c9=(e,t)=>e[Math.min(e.length-1,Math.floor(t*e.length))],l9=class{style;constructor(e){this.style=e}build(e,t,n){let r=sb(e.seed),i=this.style,a=e.ring,o=[];for(let e=0;e<a.length;e+=2){let n=(e+2)%a.length,[r,i,s,c]=[a[e],a[e+1],a[n],a[n+1]],l=Math.hypot(s-r,c-i);if(l<.3)continue;let u=(c-i)/l,d=-(s-r)/l,f=u*t.fx+d*t.fz>.55;o.push({ax:r,az:i,bx:s,bz:c,len:l,nx:u,nz:d,front:f,seen:f||u*t.lx+d*t.lz>.55})}if(o.length<3)return;let s=t.ground-.2,c=e.type===1||e.type===2?e.type:0,l=e.h>24,u=c9(c===1||l?i.commercial:i.homes,r()),d=Math.floor(r()*97),f;f=c===2?Q.metal:l?r()<.55?Q.curtain:Q.tower:c===1?c9([Q.ribbon,Q.curtain,Q.office,Q.ribbon],r()):Q[c9(i.homeLayers,r())];let p=e.h<5?Math.max(2.8,e.h):w7,m=e.h<5?0:Math.max(1,Math.round((e.h-w7)/T7)),h=s+p+m*T7,g=c===1||c===0&&r()<(l?.6:.34),_=c===0&&!l&&r()<.55?r()<.5?Q.wall:Q.pair:f;if(t.lod===2){for(let e of o){let t=Math.max(1,Math.round(e.len/E7));n.walls.wall(e.ax,e.az,e.bx,e.bz,s,h,t,Math.max(1,Math.round((h-s)/T7)),e.len<2?Q.wall:f,d,u)}this.roof(e,o,h,r,n.detail,u,!1);return}let v=!1;for(let e of o){let i=Math.max(1,Math.round(e.len/E7)),a=e.len<2.2?Q.wall:e.seen?f:_,o=e.len<2.2?Q.wall:a===Q.metal?Q.metal:Q.window;if(g&&e.front&&e.len>=2.2?o=r()<.55?Q.shutter:Q.storefront:e.seen&&!v&&e.len>=2.5&&c!==2?(o=Q.entry,v=!0):(l||c===1)&&(o=Q.storefront),n.walls.wall(e.ax,e.az,e.bx,e.bz,s,s+p,i,1,o,d,u,.62),m&&n.walls.wall(e.ax,e.az,e.bx,e.bz,s+p,h,i,m,a,d,u),e.front&&(o===Q.shutter||o===Q.storefront)&&e.len>=2.6&&this.shopFront(e,s,r,n),t.lod===0&&m&&c===0&&!l&&e.len>=2.6)this.facadeRelief(e,s+p,m,u,r,n.detail);else if(t.lod===0&&m&&e.seen&&c===1&&!l)for(let t=1;t<=m;t++)this.slab(n.detail,e,s+p+t*T7-.12,.3,.14,0xd8d4ca)}this.roof(e,o,h,r,n.detail,u,!0,t.lod===0),t.lod===0&&c===0&&!l&&this.acUnits(o,s+p,m,r,n.detail)}slab(e,t,n,r,i,a,o=.1){let s=(t.ax+t.bx)/2+t.nx*r/2,c=(t.az+t.bz)/2+t.nz*r/2,l=Math.atan2(-(t.bz-t.az),t.bx-t.ax);e.paint(a,s6).box(s,n,c,t.len-o*2,i,r,l,`ends`)}facadeRelief(e,t,n,r,i,a){let o=e.seen&&i()<.55,s=!o&&i()<(e.seen?.8:.3),c=c9(e9,i()),l=Math.atan2(-(e.bz-e.az),e.bx-e.ax);for(let u=0;u<n;u++){let n=t+u*T7;if(s&&this.slab(a,e,n+2.42,.45,.09,c),o&&i()<.75){let t=Math.min(e.len-.6,i()<.5?e.len-.6:2.6),o=(i()-.5)*Math.max(0,e.len-t-.6),s=(e.bx-e.ax)/e.len,u=(e.bz-e.az)/e.len,d=(e.ax+e.bx)/2+s*o,f=(e.az+e.bz)/2+u*o;a.paint(c,s6).box(d+e.nx*.425,n+.02,f+e.nz*.425,t,.14,.85,l,`none`);let p=i()<.5?4540493:r;a.paint(p,c6).box(d+e.nx*.85,n+.55,f+e.nz*.85,t,.9,.07,l);for(let r of[-1,1]){let i=d+s*r*(t/2-.035)+e.nx*.425,o=f+u*r*(t/2-.035)+e.nz*.425;a.box(i,n+.55,o,.07,.9,.78,l)}i()<.35&&this.laundry(a,d+e.nx*.9,n+.95,f+e.nz*.9,s,u,t,i)}}}laundry(e,t,n,r,i,a,o,s){for(let c=0;c<3;c++){let l=(c-1)*Math.min(.55,o/3.5),u=.3+s()*.45,d=.14+s()*.08,f=t+i*l,p=r+a*l;e.paint(c9(n9,s()),s6),e.quad(f-i*d,n-u,p-a*d,f+i*d,n-u,p+a*d,f+i*d,n,p+a*d,f-i*d,n,p-a*d),e.quad(f+i*d,n-u,p+a*d,f-i*d,n-u,p-a*d,f-i*d,n,p-a*d,f+i*d,n,p+a*d)}}shopFront(e,t,n,r){let i=Math.min(e.len-.3,6.5),a=(e.ax+e.bx)/2+e.nx*.12,o=(e.az+e.bz)/2+e.nz*.12;if(r.signs.add(a,o,e.nx,e.nz,i,t+2.62,t+3.42,Math.floor(n()*4*8)),n()<.45){let s=c9(t9,n()),c=e.nz*i/2,l=-e.nx*i/2,u=+e.nx,d=+e.nz;r.detail.paint(s,c6).quad(a-c+u,t+2.2,o-l+d,a+c+u,t+2.2,o+l+d,a+c,t+2.6,o+l,a-c,t+2.6,o-l),r.detail.quad(a+c+u,t+2.2,o+l+d,a-c+u,t+2.2,o-l+d,a-c,t+2.6,o-l,a+c,t+2.6,o+l)}}acUnits(e,t,n,r,i){if(!(!n||r()>.5)){i.paint(0xe6e6e2,c6);for(let a=0;a<3;a++){let a=c9(e,r());if(a.len<2||a.front)continue;let o=.2+r()*.6,s=a.ax+(a.bx-a.ax)*o+a.nx*.2,c=a.az+(a.bz-a.az)*o+a.nz*.2;i.box(s,t+Math.floor(r()*n)*T7+.5,c,.75,.55,.32,Math.atan2(-(a.bz-a.az),a.bx-a.ax),`none`)}}}roof(e,t,n,r,i,a,o,s=!1){let c=this.style,l=e.ring;if(e.h<12&&l.length===8&&e.type!==1&&r()<c.tiled){this.hipRoof(l,n,i,r()<.75?0xa4452f:9132604);return}let u=e.type===2?r()<.5?4882357:9410204:c9(c.roofs,r()),d=[];for(let e=0;e<l.length;e+=2)d.push(new V(l[e],l[e+1]));i.paint(u,e.type===2?c6:s6);for(let[e,t,r]of Tf.triangulateShape(d,[])){let[a,o,s]=[d[e],d[t],d[r]],[c,l]=(o.y-a.y)*(s.x-a.x)-(o.x-a.x)*(s.y-a.y)>0?[o,s]:[s,o];i.triangle(a.x,n,a.y,c.x,n,c.y,l.x,n,l.y)}if(!o||e.type===2)return;let f=.55+r()*.55;i.paint(a,s6);for(let e of t){i.quad(e.bx,n,e.bz,e.ax,n,e.az,e.ax,n+f,e.az,e.bx,n+f,e.bz);let t=-e.nx*.18,r=-e.nz*.18;i.quad(e.ax+t,n,e.az+r,e.bx+t,n,e.bz+r,e.bx+t,n+f,e.bz+r,e.ax+t,n+f,e.az+r),s&&i.quad(e.ax,n+f,e.az,e.ax+t,n+f,e.az+r,e.bx+t,n+f,e.bz+r,e.bx,n+f,e.bz)}this.rooftop(e,n,r,i,a,s)}hipRoof(e,t,n,r){let i=[0,2,4,6].map(t=>[e[t],e[t+1]]),a=Math.hypot(i[1][0]-i[0][0],i[1][1]-i[0][1]),o=Math.hypot(i[2][0]-i[1][0],i[2][1]-i[1][1]),s=a>=o?i:[i[1],i[2],i[3],i[0]],c=Math.max(a,o),l=Math.min(a,o),u=(s[0][0]+s[1][0]+s[2][0]+s[3][0])/4,d=(s[0][1]+s[1][1]+s[2][1]+s[3][1])/4,[f,p,m,h]=s.map(e=>[u+(e[0]-u)*1.08,d+(e[1]-d)*1.08]),g=(s[1][0]-s[0][0])/(Math.max(a,o)||1),_=(s[1][1]-s[0][1])/(Math.max(a,o)||1),v=Math.max(0,(c-l)/2),y=l*.28,b=[u-g*v,d-_*v],x=[u+g*v,d+_*v],S=t+y;n.paint(r,s6),n.quad(p[0],t,p[1],f[0],t,f[1],b[0],S,b[1],x[0],S,x[1]),n.quad(h[0],t,h[1],m[0],t,m[1],x[0],S,x[1],b[0],S,b[1]),n.triangle(m[0],t,m[1],p[0],t,p[1],x[0],S,x[1]),n.triangle(f[0],t,f[1],h[0],t,h[1],b[0],S,b[1])}plant(e,t,n,r,i,a){let o=1/0,s=1/0,c=-1/0,l=-1/0;for(let t=0;t<e.length;t+=2)o=Math.min(o,e[t]),c=Math.max(c,e[t]),s=Math.min(s,e[t+1]),l=Math.max(l,e[t+1]);let u=Math.cos(i),d=-Math.sin(i);for(let f=0;f<a;f++){let a=o+n()*(c-o),f=s+n()*(l-s),p=n();if([[2,0],[-2,0],[0,2],[0,-2]].every(([t,n])=>s9(e,a+t,f+n))){if(p<.35)r.paint(0xb9bdc0,c6).box(a,t+.5,f,1.4+n()*1.2,1,1.2,i,`none`);else if(p<.55)r.paint(c9(r9,n()),c6).cylinder(a,t,f,.8,.8,1.3,8);else if(p<.75)r.paint(4874610,[.15,.4,0,0]).box(a,t+.2,f,3.2,.4,1.6,i,`none`);else for(let e=-1;e<=1;e++){let n=a-d*e*1.3,i=f+u*e*1.3;r.paint(1979730,[.2,.6,0,0]).quad(n-u*1.5-d*.45,t+.25,i-d*1.5+u*.45,n+u*1.5-d*.45,t+.25,i+d*1.5+u*.45,n+u*1.5+d*.45,t+.75,i+d*1.5-u*.45,n-u*1.5+d*.45,t+.75,i-d*1.5-u*.45)}}}}rooftop(e,t,n,r,i,a){let o=e.ring,s=o.length/2,c=1/0;for(let t=0;t<o.length;t+=2)c=Math.min(c,Math.hypot(o[t]-e.x,o[t+1]-e.z));if(c<2.2)return;let l=t=>{let r=Math.floor(n()*s)*2;return[e.x+(o[r]-e.x)*t,e.z+(o[r+1]-e.z)*t]},u=Math.atan2(-(o[3]-o[1]),o[2]-o[0]),d=Math.abs(o9(o));if(d>220&&this.plant(o,t,n,r,u,Math.floor(Math.min(a?24:8,d/(a?90:200)))),e.type===1||e.h>24){for(let e=0;e<(a?3:1);e++){let[e,i]=l(.25+n()*.3);r.paint(0xb9bdc0,c6).box(e,t+.55,i,1.6+n(),1.1,1.2,u)}e.h>24&&r.paint(5593180,l6).box(e.x,t+3,e.z,.18,6,.18);return}let[f,p]=l(.45),m=n()<.7;if(m&&(r.paint(i,s6).box(f,t+1.35,p,2.4,2.7,2.6,u),r.paint(7031348,s6).box(f,t+2.75,p,2.6,.14,2.8,u)),n()<(a?.85:.6)){let[e,i]=m&&n()<.7?[f,p]:l(.55),o=m&&e===f?t+2.8:t+.45;r.paint(9078398,s6),o<t+1&&r.box(e,t+.22,i,1.1,.45,1.1),r.paint(c9(r9,n()),c6).cylinder(e,o,i,.55,.55,1.05+n()*.3,a?8:6)}if(a){if(n()<.3){let[e,n]=l(.55),i=Math.cos(u),a=-Math.sin(u);r.paint(1979730,[.2,.6,0,0]).quad(e-i*1.1-a*.7,t+.35,n-a*1.1+i*.7,e+i*1.1-a*.7,t+.35,n+a*1.1+i*.7,e+i*1.1+a*.6,t+1.25,n+a*1.1-i*.6,e-i*1.1+a*.6,t+1.25,n-a*1.1-i*.6),r.paint(0xdfe2e4,l6).box(e+a*.75,t+1.35,n-i*.75,2.2,.45,.45,u,`none`)}if(n()<.25){let[e,n]=l(.7);r.paint(0x9aa0a6,l6).box(e,t+.7,n,.07,1.4,.07),r.paint(0xe5e5e2,c6).cylinder(e,t+1.35,n,.1,.55,.22,8,!1)}if(n()<.12){let[e,i]=l(.6),[a,o]=l(.6);r.paint(7830400,l6).box(e,t+.9,i,.06,1.8,.06),r.box(a,t+.9,o,.06,1.8,.06);let s=Math.hypot(a-e,o-i)||1;this.laundry(r,(e+a)/2,t+1.7,(i+o)/2,(a-e)/s,(o-i)/s,s,n)}if(n()<.05){let[e,n]=l(.3);r.paint(0xb33a2e,l6);for(let[i,a]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])r.box(e+i*.7,t+5,n+a*.7,.09,10,.09);for(let i=1;i<=4;i++)r.paint(i%2?0xe8e8e8:0xb33a2e,l6).box(e,t+i*2.4,n,.8,.07,.8,0,`none`);r.paint(0xd8dadc,c6);for(let i of[0,2.1,4.2])r.box(e+Math.cos(i)*.55,t+9.6,n+Math.sin(i)*.55,.18,1.3,.3,-i)}if(e.h<14&&n()<.04){let[i,a]=[e.x,e.z];r.paint(5593180,l6).box(i-1.8,t+1.3,a,.12,2.6,.12),r.box(i+1.8,t+1.3,a,.12,2.6,.12),r.paint(c9(t9,n()),u6).box(i,t+3.3,a,5,2.2,.2)}}}},u9=()=>({position:[],normal:[],uv:[]});function d9(e,t){if(!e.position.length)return null;let n=new ps;n.setAttribute(`position`,new q(e.position,3)),n.setAttribute(`normal`,new q(e.normal,3)),n.setAttribute(`uv`,new q(e.uv,2)),n.computeBoundingSphere();let r=new J(n,t);return r.receiveShadow=!0,r}function f9(e,t,n,r,i,a,o,s,c){let l=(n[2]-t[2])*(i[0]-t[0])-(n[0]-t[0])*(i[2]-t[2])>0,u=[[t,a,s],[n,o,s],[r,o,c],[t,a,s],[r,o,c],[i,a,c]];for(let t of l?[0,1,2,3,4,5]:[0,2,1,3,5,4]){let[n,r,i]=u[t];e.position.push(n[0],n[1],n[2]),e.normal.push(0,1,0),e.uv.push(r,i)}}var p9=32,m9=(e,t)=>(e+32768)*65536+t+32768,h9=class{roads=[];segments=new Map;junctions=new Map;ground;constructor(e,t,n){this.ground=t;let r=new Set;for(let t of e)if(!t.l)for(let e of[0,t.p.length-2])r.add(`${Math.round(t.p[e]/30)},${Math.round(t.p[e+1]/30)}`);let i=new Map;e.forEach((e,a)=>{if(e.p.length<4)return;let o=[];for(let t=0;t<e.p.length;t+=2)o.push([e.p[t]/10,e.p[t+1]/10]);let s=[o[0]];for(let e=1;e<o.length;e++){let[t,n]=o[e-1],[r,i]=o[e],a=Math.max(1,Math.ceil(Math.hypot(r-t,i-n)/12));for(let e=1;e<=a;e++)s.push([t+(r-t)*e/a,n+(i-n)*e/a])}let c=[0];for(let e=1;e<s.length;e++)c.push(c[e-1]+Math.hypot(s[e][0]-s[e-1][0],s[e][1]-s[e-1][1]));let l=c[c.length-1],u=e.l&&r.has(`${Math.round(e.p[0]/30)},${Math.round(e.p[1]/30)}`),d=e.l&&r.has(`${Math.round(e.p[e.p.length-2]/30)},${Math.round(e.p[e.p.length-1]/30)}`),f=(e.c<=2?.14:e.c<=4?.11:.08)+a%7*.003,p=new Float32Array(s.length*3);s.forEach(([r,i],a)=>{let o=e.l*6.5;u&&(o*=Math.min(1,c[a]/70)),d&&(o*=Math.min(1,(l-c[a])/70));let s=t(r,i)+f+o;e.l&&n&&(s=n(r,i,s,e.w/20)),p.set([r,s,i],a*3)});let m={c:e.c,level:e.l,width:e.w/10,oneway:!!e.o,points:p,length:l};if(this.roads.push(m),!m.level){for(let e=0;e+1<s.length;e++){let[t,n]=s[e],[r,i]=s[e+1],a={road:m,ax:t,az:n,bx:r,bz:i};for(let e of g9(Math.min(t,r)-m.width,Math.min(n,i)-m.width,Math.max(t,r)+m.width,Math.max(n,i)+m.width)){let t=this.segments.get(e);t||this.segments.set(e,t=[]),t.push(a)}}o.forEach(([e,t],n)=>{let r=`${Math.round(e)},${Math.round(t)}`,a=i.get(r);a||i.set(r,a={x:e,z:t,arms:[]});for(let r of[n-1,n+1]){if(r<0||r>=o.length)continue;let n=o[r][0]-e,i=o[r][1]-t,s=Math.hypot(n,i)||1;a.arms.push({dx:n/s,dz:i/s,width:m.width,road:m})}})}});for(let e of i.values()){if(e.arms.length<3)continue;let t=Math.max(...e.arms.map(e=>e.width))/2+1,n={x:e.x,z:e.z,radius:t,arms:e.arms};for(let r of g9(e.x-t-4,e.z-t-4,e.x+t+4,e.z+t+4))this.junctions.has(r)||this.junctions.set(r,n)}}onRoad(e,t,n=0,r){for(let i of this.segments.get(m9(Math.floor(e/p9),Math.floor(t/p9)))??[])if(i.road!==r&&_9(e,t,i)<i.road.width/2+n)return!0;return!1}nearestRoad(e,t,n=30){let r,i=n;for(let a=Math.floor((e-n)/p9);a<=Math.floor((e+n)/p9);a++)for(let o=Math.floor((t-n)/p9);o<=Math.floor((t+n)/p9);o++)for(let n of this.segments.get(m9(a,o))??[]){let a=_9(e,t,n);a<i&&(i=a,r=n)}if(!r)return;let a=r.bx-r.ax,o=r.bz-r.az,s=Math.hypot(a,o)||1,c=Math.max(0,Math.min(1,((e-r.ax)*a+(t-r.az)*o)/(s*s)));return{road:r.road,x:r.ax+a*c,z:r.az+o*c,distance:i,dx:a/s,dz:o/s}}nearJunction(e,t,n=0){let r=this.junctions.get(m9(Math.floor(e/p9),Math.floor(t/p9)));return r&&Math.hypot(r.x-e,r.z-t)<r.radius+n?r:void 0}build(e,t,n,r){let i=e.points,a=i.length/3,o=sb(r),s=[];for(let e=0;e<a;e++){let t=Math.max(0,e-1)*3,n=Math.min(a-1,e+1)*3,r=i[n]-i[t],o=i[n+2]-i[t+2],c=Math.hypot(r,o)||1;s.push([-o/c,r/c])}let c=e.width/2,l=(e,t,n=0)=>[i[e*3]+s[e][0]*t,i[e*3+1]+n,i[e*3+2]+s[e][1]*t],u=!e.oneway&&e.c<=2&&e.width>=9&&!e.level,d=0,f=8+o()*20,p=o()*20,m=o()<.5?-1:1,h=o()<.5?-1:1,g,_=0;for(let r=0;r+1<a;r++){let a=Math.hypot(i[r*3+3]-i[r*3],i[r*3+5]-i[r*3+2]),v=(e,t,n)=>{let i=l(r,e,n),a=l(r+1,e,n);return[i[0]+(a[0]-i[0])*t,i[1]+(a[1]-i[1])*t,i[2]+(a[2]-i[2])*t]};f9(t.asphalt,l(r,-c),l(r,c),l(r+1,c),l(r+1,-c),0,e.width/4,d/4,(d+a)/4);let y=(i[r*3]+i[r*3+3])/2,b=(i[r*3+2]+i[r*3+5])/2,x=!e.level&&this.nearJunction(y,b,3);if(!x&&e.c<=4&&this.markings(e,t.paint,v,d,a,u),u&&!x&&this.median(t,v,d,a,n,o),e.c<=3&&!e.level&&this.footpaths(e,t,l,r,c,d,a,n),e.level&&i[r*3+1]-this.ground(i[r*3],i[r*3+2])>1.5&&this.deck(t.paint,l,r,c,d,a,e),n&&!e.level){for(;e.c<=3&&f<d+a;){let n=(f-d)/a,i=v(m*(c+.55),n,0),o=s[r][0]*-m,l=s[r][1]*-m;this.onRoad(i[0],i[2],.2,e)||(t.lamps.push([i[0],i[1]-.05,i[2],Math.atan2(-l,o)]),t.pools.push(i[0]+o*1.7,i[1]+.06,i[2]+l*1.7,8)),f+=34,m=-m}for(;e.c>=4&&p<d+a;){let n=(p-d)/a,i=v(h*(c+.5),n,0);this.onRoad(i[0],i[2],.2,e)?g=void 0:(t.poles.push([i[0],i[1]-.1,i[2],Math.atan2(-s[r][1],s[r][0])]),++_%2&&t.pools.push(i[0]-s[r][0]*h*2,i[1]+.05,i[2]-s[r][1]*h*2,5.5),g&&Math.hypot(i[0]-g[0],i[2]-g[2])<45&&this.string(t.wires,g,i,s[r]),g=i),p+=27}}d+=a}n&&!e.level&&e.c<=3&&this.crossings(e,t.paint,l,a,t.signals)}markings(e,t,n,r,i,a){let o=e.width/2,s=(e,r,i,a)=>{let o=n(e-r/2,i,.02),s=n(e+r/2,i,.02),c=n(e+r/2,a,.02),l=n(e-r/2,a,.02);t.quad(o[0],o[1],o[2],s[0],s[1],s[2],c[0],c[1],c[2],l[0],l[1],l[2])},c=(e,t,n)=>{let a=t+n;for(let n=Math.floor(r/a)*a;n<r+i;n+=a){let a=Math.max(0,(n-r)/i),o=Math.min(1,(n+t-r)/i);o>a&&s(e,.14,a,o)}};if(t.paint(0xe9e7df,s6),e.c<=3)for(let e of[-1,1])s(e*(o-.35),.12,0,1);if(e.oneway){let t=Math.max(1,Math.round(e.width/3.3));for(let n=1;n<t;n++)c(-o+e.width*n/t,3,5)}else{if(e.width>=11)for(let e of[-1,1])c(e*(o/2+.2),3,5);if(!a){if(e.c<=3){t.paint(0xe5b51d,s6);for(let e of[-.13,.13])s(e,.12,0,1)}else c(0,2.5,4)}}}median(e,t,n,r,i,a){let o=e.paint,s=i?Math.max(1,Math.round(r/1.2)):1;for(let e=0;e<s;e++){let a=e/s,c=(e+1)/s;o.paint(i&&Math.floor((n+r*a)/1.2)%2?1907997:0xe8b81a,c6);for(let e of[-1,1]){let n=t(e*.42,a,0),r=t(e*.42,c,0),i=t(e*.34,c,.32),s=t(e*.34,a,.32);e>0?o.quad(n[0],n[1],n[2],r[0],r[1],r[2],i[0],i[1],i[2],s[0],s[1],s[2]):o.quad(r[0],r[1],r[2],n[0],n[1],n[2],s[0],s[1],s[2],i[0],i[1],i[2])}}o.paint(7170640,s6);let c=t(-.34,0,.32),l=t(.34,0,.32),u=t(.34,1,.32),d=t(-.34,1,.32);if(o.quad(c[0],c[1],c[2],l[0],l[1],l[2],u[0],u[1],u[2],d[0],d[1],d[2]),i&&a()<.3){let n=t(0,a(),.3);e.shrubs.push(n)}}footpaths(e,t,n,r,i,a,o,s){for(let c of[-1,1]){let l=n(r,c*(i+1.1)),u=n(r+1,c*(i+1.1));if(this.onRoad((l[0]+u[0])/2,(l[2]+u[2])/2,.6,e))continue;f9(t.paving,n(r,c*i,.18),n(r,c*(i+2.2),.18),n(r+1,c*(i+2.2),.18),n(r+1,c*i,.18),0,1,a/2.5,(a+o)/2.5);let d=s?Math.max(1,Math.round(o/2)):1;for(let e=0;e<d;e++){let o=e/d,l=(e+1)/d,u=n(r,c*i),f=n(r+1,c*i),p=u[0]+(f[0]-u[0])*o,m=u[2]+(f[2]-u[2])*o,h=u[0]+(f[0]-u[0])*l,g=u[2]+(f[2]-u[2])*l,_=u[1]+(f[1]-u[1])*o,v=u[1]+(f[1]-u[1])*l;t.paint.paint(s&&Math.floor(a/2+e)%2?2763306:0xd8d6cf,s6),c>0?t.paint.quad(h,v,g,p,_,m,p,_+.2,m,h,v+.2,g):t.paint.quad(p,_,m,h,v,g,h,v+.2,g,p,_+.2,m)}}}deck(e,t,n,r,i,a,o){e.paint(0xbdb8ac,s6);for(let i of[-1,1]){let a=t(n,i*r,-.7),o=t(n+1,i*r,-.7),s=t(n+1,i*r,.85),c=t(n,i*r,.85),[l,u,d,f]=i>0?[a,o,s,c]:[o,a,c,s];e.quad(l[0],l[1],l[2],u[0],u[1],u[2],d[0],d[1],d[2],f[0],f[1],f[2]),e.quad(u[0],u[1],u[2],l[0],l[1],l[2],f[0],f[1],f[2],d[0],d[1],d[2])}let s=t(n,r,-.7),c=t(n,-r,-.7),l=t(n+1,-r,-.7),u=t(n+1,r,-.7);if(e.quad(s[0],s[1],s[2],c[0],c[1],c[2],l[0],l[1],l[2],u[0],u[1],u[2]),Math.floor(i/30)!==Math.floor((i+a)/30)){let t=o.points[n*3],r=o.points[n*3+2],i=this.ground(t,r),a=o.points[n*3+1]-.7;a-i>2&&e.paint(0xa9a49a,s6).cylinder(t,i,r,.75,.75,a-i,8,!1)}}string(e,t,n,r){for(let[i,a]of[[-.7,8.66],[0,8.66],[.7,8.66],[.45,7.96]]){let o=t[0]+r[0]*i,s=t[1]+a,c=t[2]+r[1]*i;for(let l=1;l<=3;l++){let u=l/3,d=t[0]+(n[0]-t[0])*u+r[0]*i,f=t[1]+(n[1]-t[1])*u+a-1.8*u*(1-u),p=t[2]+(n[2]-t[2])*u+r[1]*i;e.push(o,s,c,d,f,p),[o,s,c]=[d,f,p]}}}crossings(e,t,n,r,i){t.paint(0xf2f0ea,s6);let a=e.width/2;for(let[e,o]of[[0,1],[r-1,-1]]){let s=n(e,0),c=this.nearJunction(s[0],s[2],2);if(!c||r<3)continue;let l=e,u=0;for(;l+o>=0&&l+o<r&&u<c.radius+1;){let e=n(l,0),t=n(l+o,0);u+=Math.hypot(t[0]-e[0],t[2]-e[2]),l+=o}let d=l+o;if(d<0||d>=r)continue;let f=n(l,0,.025),p=n(d,0,.025),m=p[0]-f[0],h=p[2]-f[2],g=Math.hypot(m,h)||1,_=m/g,v=h/g;for(let e=-a+.6;e<a-.4;e+=1){let n=-v*e,r=_*e,i=f[0]+n,a=f[2]+r,o=i+_*2.8,s=a+v*2.8;t.quad(i+v*.25,f[1],a-_*.25,i-v*.25,f[1],a+_*.25,o-v*.25,p[1],s+_*.25,o+v*.25,p[1],s-_*.25)}let y=a+.5;i.push([f[0]-v*y,f[1],f[2]+_*y,Math.atan2(_,v)])}}};function*g9(e,t,n,r){for(let i=Math.floor(e/p9);i<=Math.floor(n/p9);i++)for(let e=Math.floor(t/p9);e<=Math.floor(r/p9);e++)yield m9(i,e)}function _9(e,t,n){let r=n.bx-n.ax,i=n.bz-n.az,a=r*r+i*i||1,o=Math.max(0,Math.min(1,((e-n.ax)*r+(t-n.az)*i)/a));return Math.hypot(e-n.ax-r*o,t-n.az-i*o)}function v9(e,t,n=!1){let r=n?e.opposite(t):e.position(t),i=e.tangent(t);return{x:r.x,y:r.y,z:r.z,rx:-i.z,rz:i.x,s:t}}function y9(e,t,n=3){let r=[],i=[],a=[];for(let o=0;o+1<e.length;o++){let s=e[o],c=e[o+1],l=t(s),u=t(c),d=s.s/n,f=c.s/n,p=0;for(let e=0;e+1<l.length;e++){let t=l[e+1][1]-l[e][1],o=l[e+1][0]-l[e][0],m=Math.hypot(t,o);if(m<1e-4)continue;let h=-t/m,g=o/m,_=s.rx*h,v=s.rz*h,y=s.x+s.rx*l[e][0],b=s.y+l[e][1],x=s.z+s.rz*l[e][0],S=s.x+s.rx*l[e+1][0],C=s.y+l[e+1][1],w=s.z+s.rz*l[e+1][0],T=c.x+c.rx*u[e+1][0],E=c.y+u[e+1][1],D=c.z+c.rz*u[e+1][0],O=c.x+c.rx*u[e][0],k=c.y+u[e][1],A=c.z+c.rz*u[e][0],j=p/n,M=(p+m)/n;p+=m;let N=S-y,ee=C-b,te=w-x,ne=T-y,re=E-b,ie=D-x;(ee*ie-te*re)*_+(te*ne-N*ie)*g+(N*re-ee*ne)*v<0?(r.push(y,b,x,T,E,D,S,C,w,y,b,x,O,k,A,T,E,D),a.push(d,j,f,M,d,M,d,j,f,j,f,M)):(r.push(y,b,x,S,C,w,T,E,D,y,b,x,T,E,D,O,k,A),a.push(d,j,d,M,f,M,d,j,f,M,f,j));for(let e=0;e<6;e++)i.push(_,g,v)}}let o=new ps;return o.setAttribute(`position`,new q(r,3)),o.setAttribute(`normal`,new q(i,3)),o.setAttribute(`uv`,new q(a,2)),o}function b9(e,t){let n=[],r=[];return e.forEach((i,a)=>{t(i)?(!r.length&&a>0&&r.push(e[a-1]),r.push(i)):r.length&&(n.push(r),r=[])}),r.length&&n.push(r),n.filter(e=>e.length>1)}function x9(e,t,n,r=!1){let i=new _l(e,t,n.length);return n.forEach((e,t)=>i.setMatrixAt(t,e)),i.castShadow=r,i.receiveShadow=!0,i.computeBoundingSphere(),i}function S9(e,t,n,r,i=1,a=1,o=1){return new G().compose(new H(e,t,n),new dr().setFromAxisAngle(new H(0,1,0),r),new H(i,a,o))}function C9(e,t){let n=e.tangent(t);return Math.atan2(n.x,n.z)}var w9=e=>Math.max(80,e.trainLength/2+14),T9=new wu(2.9,32);T9.userData.shared=!0;var E9=new nc({color:461069,side:2});function eS(e,t=2.85){let n=e/2;if(n>t)return[-n,n].map(e=>new Sd().absarc(e,1.9,t,0,Math.PI*2,!0));let r=Math.acos(n/t);return[new Sd().absarc(n,1.9,t,r-Math.PI,Math.PI-r,!1).absarc(-n,1.9,t,r,2*Math.PI-r,!1)]}function tS(e,t,n){let r=new J(Math.abs(t)<2.9?function(e){return new rp(new Cd(Array.from({length:33},(t,n)=>new V(Math.min(2.9*Math.cos(n/16*Math.PI),e),2.9*Math.sin(n/16*Math.PI)))))}(Math.abs(t)):T9,E9);return r.position.set(t,1.9,n).applyEuler(e.rotation).add(e.position),r.rotation.copy(e.rotation),r}var nS=40,rS=class{stationZones;boards=new Map;track;assets;portalWall;wireMaterial=new wl({color:2039842});constructor(e,t){this.track=e,this.assets=t;let n=w9(e);this.stationZones=e.stations.filter(t=>e.structure(t.s)===`tunnel`).map(e=>[e.s-n,e.s+n])}inStationBox(e){return this.stationZones.some(([t,n])=>e>t&&e<n)}midFrame(e){let t=v9(this.track,e),n=this.track.opposite(e),r=Math.hypot(n.x-t.x,n.z-t.z);return{...t,x:(t.x+n.x)/2,z:(t.z+n.z)/2,half:r/2+2.35}}*build(e,t,n){let r=this.assets.materials,i=this.track,a=function(e,t,n){let r=[];for(let i=e;i<t-.01;i+=n)r.push(i);return r.push(t),r}(t,Math.min(n,i.length),4),o=[],s=[],c=[],l=new f6,u=(t,n,r)=>{if(!t)return;let i=new J(t,n);i.castShadow=r,i.receiveShadow=!0,e.add(i)};this.girder(a,o,l),yield,this.grade(a,o),yield,this.tunnels(a,c,s,o,l),yield;for(let e of[!1,!0])yield*this.rails(a,t,n,e,s,l);if(this.piers(t,n,o),yield,this.lineside(t,n,l),this.signs(e,t,n),this.portals(e,a),yield,i.overhead){let r=[];if(this.catenary(t,Math.min(n,i.length),l,r),r.length){let t=new ps;t.setAttribute(`position`,new q(r,3)),t.computeBoundingSphere(),e.add(new lu(t,this.wireMaterial))}yield}u(aS(o),r.concrete,!0),yield,u(aS(s),r.plinth,!1),u(aS(c),r.tunnel,!1),u(l.build(),v6(),!1)}girder(e,t,n){for(let r of b9(e,e=>this.track.structure(e)===`elevated`)){let e=r.map(e=>this.midFrame(e));t.push(y9(e,e=>{let t=e.half;return[[0,-2.45],[-1.6,-2.45],[-t+.3,-.6],[-t,-.45],[-t,.9],[-t+.22,.9],[-t+.22,-.22],[t-.22,-.22],[t-.22,.9],[t,.9],[t,-.45],[t-.3,-.6],[1.6,-2.45],[0,-2.45]]}));for(let t of[-1,1])n.paint(3816512,l6).geometry(y9(e,e=>{let n=t*(e.half-.42);return t<0?[[n-.1,.35],[n+.1,.35],[n+.1,.25]]:[[n-.1,.25],[n-.1,.35],[n+.1,.35]]},1))}}grade(e,t){for(let n of b9(e,e=>this.track.structure(e)===`grade`)){let e=n.map(e=>this.midFrame(e));t.push(y9(e,e=>{let t=e.half,n=this.track.groundAt(e.s)-e.y,r=Math.min(-1.2,n-.8),i=Math.max(.9,n+.6);return[[-t-.1,r],[-t-.1,i],[-t+.25,i],[-t+.25,-.22],[t-.25,-.22],[t-.25,i],[t+.1,i],[t+.1,r]]}))}}tunnels(e,t,n,r,i){let a=this.track,o=e=>a.structure(e)===`tunnel`;for(let s of b9(e,e=>o(e)&&!this.inStationBox(e))){let e=s.map(e=>v9(a,e)),o=[];for(let e=0;e<=24;e++){let t=-Math.PI/2+e/24*Math.PI*2;o.push([Math.cos(t)*2.9,1.9+Math.sin(t)*2.9])}t.push(y9(e,()=>o,2.4)),n.push(y9(e,()=>[[-2.3,-.24],[2.3,-.24]])),r.push(y9(e,()=>[[2.2,-.2],[2.2,.3],[1.7,.3],[1.7,-.2]]));let[c,l]=[s[0],s[s.length-1]];for(let e=Math.ceil(c/8)*8;e<l;e+=8){let t=C9(a,e),n=a.position(e,-2.72,2.7);i.paint(0xfff1cf,d6).box(n.x,n.y,n.z,.08,.12,.9,t,`none`)}for(let e=Math.ceil(c/3)*3;e<l;e+=3){let t=C9(a,e),n=a.position(e,2.74,1.9);i.paint(5593182,l6).box(n.x,n.y,n.z,.16,.6,.08,t,`none`)}for(let[t,n]of[[2.66,2.15],[2.66,1.7]])i.paint(1842464,c6).geometry(y9(e,()=>[[t,n+.06],[t,n-.06]],1))}for(let t of b9(e,e=>o(e)&&this.inStationBox(e)))n.push(y9(t.map(e=>this.midFrame(e)),e=>{let t=e.half+2.2;return[[-t,-.25],[t,-.25]]}))}*rails(e,t,n,r,i,a){let o=this.track;if(r&&e.every(e=>o.structure(e)===`tunnel`&&!this.inStationBox(e)))return;let s=e.map(e=>v9(o,e,r)),c=o.gauge/2;for(let e of[-c,c])i.push(y9(s,()=>[[e-.19,-.23],[e-.19,-.16],[e+.19,-.16],[e+.19,-.23]])),a.paint(6112824,[.7,.6,0,0]).geometry(y9(s,()=>[[e-.036,-.16],[e-.036,-.01]])),a.geometry(y9(s,()=>[[e+.036,-.01],[e+.036,-.16]])),a.paint(0xb8bcc2,[.25,.95,0,0]).geometry(y9(s,()=>[[e-.036,-.01],[e-.02,0],[e+.02,0],[e+.036,-.01]])),yield;if(!o.overhead){let e=r?-c-.73:c+.73;a.paint(0xd9a400,c6).geometry(y9(s,()=>[[e-.07,-.05],[e-.07,.06],[e+.07,.06],[e+.07,-.05]],1))}let l=Math.min(n,o.length);a.paint(3749946,[.55,.7,0,0]);for(let e=Math.ceil(t/.65)*.65;e<l;e+=.65){let t=o.tangent(e),n=r?o.opposite(e):o.position(e);for(let e of[-c,c]){let r=n.x-t.z*e,i=n.z+t.x*e;iS(a,r,n.y-.14,i,t.x,t.z)}}yield}piers(e,t,n){let r=this.track,i=[];this.assets.pier.traverse(e=>{e.isMesh&&i.push({mesh:e,column:e.parent?.name===`pier_column`||e.name.startsWith(`pier_column`)})});for(let a=Math.ceil(e/30)*30;a<Math.min(t,r.length);a+=30){if(r.structure(a)!==`elevated`)continue;let e=this.midFrame(a),t=r.groundAt(a),o=C9(r,a),s=e.y-2.45,c=s-1.5-t;if(c<1)continue;let l=S9(e.x,s,e.z,o,e.half/4.45,1,1),u=S9(e.x,s-1.5,e.z,o,1.05,c+.3,1.05);for(let e of i){let t=e.mesh.geometry.index?e.mesh.geometry.toNonIndexed():e.mesh.geometry.clone();t.applyMatrix4(e.column?u:l),t.attributes.uv||t.setAttribute(`uv`,new wo(new Float32Array(t.attributes.position.count*2),2)),n.push(t)}}}lineside(e,t,n){let r=this.track,i=Math.min(t,r.length);for(let t=Math.ceil(e/2.5)*2.5;t<i;t+=2.5){if(r.structure(t)!==`elevated`)continue;let e=this.midFrame(t),i=C9(r,t);for(let t of[-1,1]){let r=t*(e.half-.235);n.paint(7828331,s6).box(e.x+e.rx*r,e.y+.32,e.z+e.rz*r,.02,1.08,.07,i)}if(Math.abs(t%20)<1.2)for(let t of[-1,1]){let r=t*(e.half-.1),a=e.x+e.rx*r,o=e.z+e.rz*r;n.paint(9080982,l6).box(a,e.y+1.42,o,.06,1.04,.06,i),n.paint(0xd8dbdd,c6).box(a,e.y+1.98,o,.12,.09,.2,i,`none`)}}for(let t=Math.ceil(e/100)*100;t<i;t+=100){let e=r.position(t,-r.gauge/2-.9,.25),i=C9(r,t);n.paint(2237994,s6).box(e.x,e.y-.1,e.z,.08,.6,.08,i),n.paint(0xf2c200,c6).box(e.x,e.y+.3,e.z,.32,.22,.04,i,`none`)}}catenary(e,t,n,r){let i=this.track,a=Eb(i.cars),o=e=>i.stations.some(t=>Math.abs(t.s-e)<a+4),s=(e,t)=>r.push(e.x,e.y,e.z,t.x,t.y,t.z),c=e=>.2*(1-2*Math.abs((e/nS%2+2)%2-1));for(let r of[!1,!0]){let a=(e,t,n)=>{let a=v9(i,e,r);return{x:a.x+a.rx*t,y:a.y+n,z:a.z+a.rz*t}};for(let r=Math.ceil(e/5)*5;r<t;r+=5){let e=r,t=r+5;if(i.structure(e)===`tunnel`&&i.structure(t)===`tunnel`){let r=a(e,0,t8+.03),i=a(t,0,t8+.03);if(n.paint(9212053,l6).strut(r.x,r.y,r.z,i.x,i.y,i.z,.09),e%10==0){let t=a(e,0,t8+.3);n.paint(5593182,l6).strut(r.x,r.y,r.z,t.x,t.y,t.z,.06)}continue}let o=e=>i.structure(e)===`tunnel`?t8:e8,l=e=>{let t=(e%nS+nS)%nS/nS;return o(e)+1.05-2.4*t*(1-t)},u=a(e,c(e),o(e));if(s(u,a(t,c(t),o(t))),i.structure(e)===`tunnel`||i.structure(t)===`tunnel`)continue;let d=a(e,c(e)*.5,l(e));s(d,a(t,c(t)*.5,l(t))),e%nS!==0&&s(d,u)}for(let s=Math.ceil(e/nS)*nS;s<t;s+=nS){if(i.structure(s)===`tunnel`||o(s))continue;let e=this.midFrame(s),t=v9(i,s,r),l=Math.sign((t.x-e.x)*t.rx+(t.z-e.z)*t.rz)||(r?1:-1),u={x:e.x+e.rx*l*(e.half-.2),y:t.y-.2,z:e.z+e.rz*l*(e.half-.2)},d={...u,y:t.y+e8+1.55};n.paint(9411749,l6).strut(u.x,u.y,u.z,d.x,d.y,d.z,.18),n.box(u.x,u.y+.15,u.z,.34,.3,.34);let f=a(s,c(s)*.5,e8+1.05),p=a(s,c(s),e8+.05),m={...u,y:t.y+e8+.3};n.paint(0xaab3ba,l6),n.strut(d.x,d.y-.45,d.z,f.x,f.y+.08,f.z,.07),n.strut(m.x,m.y,m.z,f.x,f.y,f.z,.07),n.strut(m.x,m.y-.1,m.z,p.x,p.y+.06,p.z,.045),n.paint(9124394,c6).box(u.x+(f.x-u.x)*.1,t.y+e8+.5,u.z+(f.z-u.z)*.1,.12,.22,.12,0,`none`)}}}signs(e,t,n){let r=this.track;for(let i=t;i<Math.min(n,r.length);i+=r.step){let t=r.speedLimit(i);t!==r.speedLimit(i-r.step)&&this.holds(i,t)&&this.sign(e,i,-2,1.9,.75,this.board(`v${t}`,()=>mb(t)))}for(let i of r.stations){let a=r.stopPoint(i.index);a>=t&&a<n&&this.sign(e,a+.6,i.side===`L`?1.85:-1.85,1.6,.55,this.board(`stop`,()=>hb(`S`,`#1d4fa3`)))}}holds(e,t){for(let n=this.track.step;n<=60;n+=this.track.step)if(this.track.speedLimit(e+n)!==t)return!1;return!0}portals(e,t){let n=this.track;for(let r=1;r<t.length;r++){let i=n.structure(t[r-1])===`tunnel`,a=n.structure(t[r])===`tunnel`;if(i===a||this.inStationBox(t[r]))continue;let o=t[r],s=this.midFrame(o),c=(s.half-2.35)*2,l=new Cd;l.moveTo(-s.half-1,-1),l.lineTo(s.half+1,-1),l.lineTo(s.half+1,7.5),l.lineTo(-s.half-1,7.5);for(let e of eS(c))l.holes.push(e);this.portalWall??=Object.assign(this.assets.materials.concrete.clone(),{side:2});let u=new J(new rp(l,32),this.portalWall);u.position.set(s.x,s.y,s.z),u.rotation.y=C9(n,o),u.receiveShadow=!0,e.add(u),a&&e.add(tS(u,-c/2,.6))}}board(e,t){let n=this.boards.get(e);if(!n){let r=t();n=new mp({map:r,roughness:.5,emissive:0xffffff,emissiveMap:r,emissiveIntensity:.25}),this.boards.set(e,n)}return n}sign(e,t,n,r,i,a){let o=this.track,s=C9(o,t)+Math.PI,c=o.position(t,n,r),l=new J(new np(i,i),a);l.position.set(c.x,c.y,c.z),l.rotation.y=s,e.add(l);let u=new J(new Cu(.06,r-.2,.06),this.assets.materials.darkMetal),d=o.position(t,n,r/2-.2);u.position.set(d.x,d.y,d.z),e.add(u)}dispose(){this.wireMaterial.dispose();for(let e of this.boards.values())e.map?.dispose(),e.dispose()}};function iS(e,t,n,r,i,a){let o=i*.07,s=a*.07,c=-a*.15,l=i*.15,u=n+.025;e.quad(t-o-c,u,r-s-l,t-o+c,u,r-s+l,t+o+c,u,r+s+l,t+o-c,u,r+s-l),e.quad(t-o-c,n,r-s-l,t-o+c,n,r-s+l,t-o+c,u,r-s+l,t-o-c,u,r-s-l)}function aS(e){if(!e.length)return null;let t=e.length>1?t6(e):e[0];if(e.length>1)for(let t of e)t.dispose();return t?.computeBoundingSphere(),t}var oS={auto:[2.6,8],car_hatch:[3.7,11],car_sedan:[4.5,11],car_suv:[4.6,11],scooter:[1.8,9],bike:[2,11],bus:[10.6,7],truck:[6.6,7],tempo:[3.6,8],erickshaw:[2.5,4.5],taxi_mumbai:[4,10],taxi_kolkata:[4.3,9]},sS=[0xf5f5f5,0xf5f5f5,0xe8e8e8,0xc0392b,2388387,1845299,0xb2babb,1145445,8070172,0xd4ac0d,6122878],cS=[0xf39c12,2388387,1999945,0xc0392b,0xf5f5f5],lS=[1999945,2388387,0xd4ac0d],uS=class{group=new sa;types;weights;meshes;beams;beamMaterial;vehicles=[];capacity;buses;matrix=new G;quaternion=new dr;position=new H;one=new H(1,1,1);beamScale=new H(1,1,1);up=new H(0,1,0);sphere=new rs(new H,12);counts;constructor(e,t,n){this.capacity=n,this.buses=t.buses,this.types=t.vehicles.map(([e])=>e);let r=t.vehicles.reduce((e,[,t])=>e+t,0),i=0;this.weights=t.vehicles.map(([,e])=>i+=e/r),this.counts=this.types.map(()=>0),this.meshes=this.types.map(t=>e.props[t].map(e=>{let t=new _l(e.geometry,e.material,n);return t.userData.tint=e.tint,e.tint&&t.setColorAt(0,new K(1,1,1)),t.count=0,t.frustumCulled=!1,t.receiveShadow=!0,this.group.add(t),t})),this.beamMaterial=e.materials.lightPool.clone(),this.beamMaterial.color.set(0xfff0c8);let a=new np(1,1).rotateX(-Math.PI/2);this.beams=new _l(a,this.beamMaterial,n),this.beams.frustumCulled=!1,this.beams.count=0,this.beams.renderOrder=2,this.group.add(this.beams)}setRoads(e,t,n,r){let i=sb(r+17),a=e=>{let r=Math.floor(e.points.length/6)*3;return(e.distance??100)*2+Math.hypot(e.points[r]-t,e.points[r+2]-n)+e.c*25},o=e.filter(e=>e.c<=4&&e.length>25).sort((e,t)=>a(e)-a(t)),s=new Map;for(let e of this.vehicles){let t=s.get(e.road);t||s.set(e.road,t=[]),t.push(e)}let c=[];for(let e of o){if(c.length>=this.capacity)break;let t=s.get(e);if(t){c.push(...t.slice(0,this.capacity-c.length));continue}let n=e.c<=2?17:e.c===3?30:55,r=Math.floor(e.length/n+i()),a=dS(e),o=e.width>=(e.oneway?6.5:12)?2:1;for(let t=0;t<r&&c.length<this.capacity;t++){let t=i(),n=Math.max(0,this.weights.findIndex(e=>t<=e)),r=e.oneway||i()<.5?1:-1,s=Math.floor(i()*o),l=e.oneway?o===2?(s?-1:1)*e.width*.23:0:o===2?e.width*(s?.36:.15):e.width*.25,u=this.types[n],[,d]=oS[u],f=d*(.8+i()*.4)*(e.c<=2?1.15:1),p=u===`bus`?this.buses:u===`truck`||u===`tempo`?cS:u===`erickshaw`?lS:sS,m=new K(p[Math.floor(i()*p.length)]);c.push({road:e,cum:a,dist:i()*e.length,cruise:f,speed:f,dir:r,lane:l,type:n,seg:0,colour:m})}}this.vehicles=c,this.queue()}queue(){let e=new Map;for(let t of this.vehicles){let n=e.get(t.road);n||e.set(t.road,n=new Map);let r=`${t.dir}:${t.lane}`,i=n.get(r);i||n.set(r,i=[]),i.push(t)}for(let t of e.values())for(let e of t.values())e.sort((e,t)=>(e.dist-t.dist)*e.dir),e.forEach((t,n)=>t.leader=e.length>1?e[(n+1)%e.length]:void 0)}update(e){let t=a6.night.value;this.beamMaterial.opacity=t*.3,this.beamMaterial.visible=t>.25,this.counts.fill(0);let n=0;for(let t of this.vehicles){let r=t.road.length,[i]=oS[this.types[t.type]],a=t.cruise;if(t.leader){let e=((t.leader.dist-t.dist)*t.dir%r+r)%r-i-2;e<10&&(a=Math.min(a,t.leader.speed*Math.max(0,e/10)+Math.max(0,e-4)*.3))}t.speed+=(a-t.speed)*Math.min(1,e*2),t.dist+=t.speed*t.dir*e,t.dist>r&&(t.dist-=r),t.dist<0&&(t.dist+=r);let o=t.road.points,s=t.cum,c=Math.min(t.seg,s.length-2);for(;c>0&&s[c]>t.dist;)c--;for(;c<s.length-2&&s[c+1]<t.dist;)c++;t.seg=c;let l=(t.dist-s[c])/(s[c+1]-s[c]||1),u=(o[c*3+3]-o[c*3])*t.dir,d=(o[c*3+5]-o[c*3+2])*t.dir,f=Math.hypot(u,d)||1,p=o[c*3]+(o[c*3+3]-o[c*3])*l+d/f*t.lane,m=o[c*3+2]+(o[c*3+5]-o[c*3+2])*l-u/f*t.lane,h=o[c*3+1]+(o[c*3+4]-o[c*3+1])*l;if(this.sphere.center.set(p,h+1.5,m),!o6.frustum.intersectsSphere(this.sphere))continue;this.quaternion.setFromAxisAngle(this.up,Math.atan2(u,d)),this.matrix.compose(this.position.set(p,h,m),this.quaternion,this.one);let g=this.counts[t.type]++;for(let e of this.meshes[t.type])e.setMatrixAt(g,this.matrix),e.userData.tint&&e.setColorAt(g,t.colour);if(this.beamMaterial.visible){let e=i/2+3.2;this.position.set(p+u/f*e,h+.05,m+d/f*e),this.matrix.compose(this.position,this.quaternion,this.beamScale.set(3.2,1,6.5)),this.beams.setMatrixAt(n++,this.matrix)}}this.meshes.forEach((e,t)=>{for(let n of e)n.count=this.counts[t],n.instanceMatrix.needsUpdate=!0,n.instanceColor&&(n.instanceColor.needsUpdate=!0)}),this.beams.count=n,n&&(this.beams.instanceMatrix.needsUpdate=!0)}dispose(){this.beams.geometry.dispose(),this.beamMaterial.dispose();for(let e of this.meshes)for(let t of e)t.dispose()}};function dS(e){let t=e.points,n=new Float32Array(t.length/3);for(let e=1;e<n.length;e++)n[e]=n[e-1]+Math.hypot(t[e*3]-t[e*3-3],t[e*3+2]-t[e*3-1]);return n}var fS={tree_broad:4155946,tree_round:3496998,tree_gulmohar:0xa8462a,tree_jacaranda:8019094,tree_amaltas:0xa89a32,tree_palm:4880942,tree_ashoka:2969122,tree_banana:5934132,bush:4485164},pS={tree_broad:[6.4,4.4,.5],tree_round:[4.8,2.6,.85],tree_gulmohar:[5.2,3.3,.45],tree_jacaranda:[5.4,2.6,.7],tree_amaltas:[4,2,.8],tree_palm:[8.4,2.4,.35],tree_ashoka:[4.2,1.1,2.6],tree_banana:[2.2,1.4,.7],bush:[.45,.75,.6]},mS=new tp(1,0),hS=class{near=new Map;style;total;matrix=new G;quaternion=new dr;position=new H;scale=new H;up=new H(0,1,0);constructor(e){this.style=e,this.total=e.trees.reduce((e,[,t])=>e+t,0)}species(e){let t=0;for(let[n,r]of this.style.trees)if(t+=r/this.total,e<t)return n;return this.style.trees[0][0]}add(e,t,n,r,i,a,o,s){if(o){let o=this.near.get(e);o||this.near.set(e,o={matrices:[],tints:[]}),this.quaternion.setFromAxisAngle(this.up,a),o.matrices.push(new G().compose(this.position.set(t,n,r),this.quaternion,this.scale.setScalar(i))),o.tints.push(.82+a*7.31%1*.3);return}let[c,l,u]=pS[e];this.quaternion.setFromAxisAngle(this.up,a),this.matrix.compose(this.position.set(t,n+c*i,r),this.quaternion,this.scale.set(l*i,l*u*i,l*i)),s.paint(fS[e],s6).geometry(mS,this.matrix),e!==`bush`&&s.paint(e===`tree_palm`?9075302:6178352,s6).box(t,n+c*i/2,r,.35,c*i,.35,a,`bottom`)}meshes(e,t){let n=[],r=new K;for(let[i,a]of this.near)for(let o of e.props[i]){let e=x9(o.geometry,o.material,a.matrices,t);a.tints.forEach((t,n)=>e.setColorAt(n,r.setRGB(t,t*1.02,t*.92))),n.push(e)}return n}},gS=100,_S=100,vS=13,yS=(e,t)=>(Math.imul(Math.round(e*10),73856093)^Math.imul(Math.round(t*10),19349663))>>>0,bS=class{chunkRoads=new Map;style;streets;exclusions=[];areas=new sa;surfaces=[];plots=new Map;waterGrid=new Map;parkGrid=new Map;built=new Map;hash=new Map;occupied=new Set;flyovers=[];architect;billboards;wireMaterial=new wl({color:3355443,transparent:!0,opacity:.55,depthWrite:!1});poolMaterial;track;assets;detail;constructor(e,t,n,r){this.track=e,this.assets=n,this.detail=r,this.style=nb(t.city),this.architect=new l9(this.style);for(let t=0;t<e.count;t++){let n=m9(Math.floor(e.x[t]/_S),Math.floor(e.z[t]/_S)),r=this.hash.get(n);r||this.hash.set(n,r=[]),r.push(t)}this.streets=new h9(t.roads,(e,t)=>this.groundAt(e,t),(e,t,n,r)=>this.clearOfTrack(e,t,n,r));for(let e of this.streets.roads){let t=e.points.length/3,n=Math.floor(t/2)*3;e.distance=this.nearest(e.points[n],e.points[n+2])?.d,this.file(this.chunkRoads,e.points[n],e.points[n+2],e);for(let n=0;n<t;n++)this.occupy(e.points[n*3],e.points[n*3+2],e.width/2+3)}this.loadWater(t.water),this.loadParks(t.parks),this.loadBuildings(t);let i=function(e){return ob(1024,512,(t,n,r)=>{let i=sb(11),a=n/4,o=r/8;for(let n=0;n<32;n++){let r=n%4*a,s=Math.floor(n/4)*o,c=pb[Math.floor(i()*pb.length)];t.fillStyle=c,t.fillRect(r,s,a,o),t.fillStyle=c===`#f4f4f0`?`#c0151b`:c===`#e0a100`?`#1c1c1c`:`#ffffff`,t.textAlign=`center`;let[l,u]=e[n%e.length];lb(t,l,r+a/2,s+o*.55,a-16,o*.52,800),lb(t,u,r+a/2,s+o*.9,a-30,o*.3,700),t.fillStyle=`rgba(255,255,255,0.35)`,t.fillRect(r,s+1,a,2),t.fillRect(r,s+o-3,a,2)}})}(function(e,t){let n=ib[e.language];return Array.from({length:t},(t,r)=>[e.extra&&r%5==3?e.extra[r/5%e.extra.length|0]:n[r*3%n.length],rb[r*7%rb.length]])}(this.style,32)),a=n.materials.shopSigns;a.map?.dispose(),a.map=a.emissiveMap=i,a.needsUpdate=!0,this.billboards=[0,3,5,6].map(e=>{let t=fb(e,512,264,!0,this.style.language);return new mp({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25})}),this.poolMaterial=n.materials.lightPool}loadBuildings(e){let t=e.footprints??[];for(let e=0;e+2<t.length;){let n=t[e],r=[];for(let i=0;i<n;i++)r.push(t[e+3+i*2]/10,t[e+4+i*2]/10);n>=3&&this.addPlot(r,t[e+1]/10,t[e+2]),e+=3+n*2}let n=e.buildings;for(let e=0;e<n.length;e+=7){let[t,r,i,a]=[n[e]/10,n[e+1]/10,n[e+2]/10,n[e+3]/10];if(this.inBuilding(t,r))continue;let o=n[e+4]*Math.PI/180;this.addPlot(xS(t,r,i,a,o),n[e+5]/10,n[e+6])}}addPlot(e,t,n){let r=o9(e);if(Math.abs(r)<14)return;if(r<0)for(let t=0,n=e.length-2;t<n;t+=2,n-=2)[e[t],e[n]]=[e[n],e[t]],[e[t+1],e[n+1]]=[e[n+1],e[t+1]];let i=0,a=0;for(let t=0;t<e.length;t+=2)i+=e[t],a+=e[t+1];i/=e.length/2,a/=e.length/2;let o=this.nearest(i,a);if(!o)return;let s=this.clearance(i,a,o);for(let t=0;t<e.length;t+=2)s=Math.min(s,this.clearance(e[t],e[t+1],o));let c=this.track.structure(o.s);if(c!==`tunnel`){if(s<9&&this.nearStation(o.s))return;if(s<1.2){let e=o.rail-o.ground-3.4;if(c!==`elevated`||e<3)return;t=Math.min(t,e)}}let l=Math.floor(o.s/200),u=this.plots.get(l);u||this.plots.set(l,u=[]),u.push({ring:e,h:Math.max(2.8,t),type:n,x:i,z:a,seed:yS(i,a)}),this.occupyArea(e,5);for(let t of wS(e,40)){let n=this.built.get(t);n||this.built.set(t,n=[]),n.push(e)}}inBuilding(e,t){return!!this.built.get(m9(Math.floor(e/40),Math.floor(t/40)))?.some(n=>s9(n,e,t))}loadWater(e){for(let t of e){let e=t.map(e=>e/10),n=this.lowestGround(e);if(n===void 0)continue;let r={ring:e,box:SS(e),level:n-.15};this.surfaces.push(r),this.index(this.waterGrid,r),this.occupyArea(e)}}loadParks(e){for(let t of e){let e=t.map(e=>e/10);this.index(this.parkGrid,{ring:e}),this.occupyArea(e)}}index(e,t){for(let n of wS(t.ring,_S)){let r=e.get(n);r||e.set(n,r=[]),r.push(t)}}lowestGround(e){let t;for(let n=0,r=e.length-2;n<e.length;r=n,n+=2){let i=e[n]-e[r],a=e[n+1]-e[r+1],o=Math.max(1,Math.ceil(Math.hypot(i,a)/150));for(let n=0;n<o;n++){let s=this.nearest(e[r]+i*n/o,e[r+1]+a*n/o);s&&(t===void 0||s.ground<t)&&(t=s.ground)}}return t}areaAt(e,t,n){return e.get(m9(Math.floor(t/_S),Math.floor(n/_S)))?.find(e=>s9(e.ring,t,n))}waterLevel(e,t){return this.areaAt(this.waterGrid,e,t)?.level}showAreas(e,t,n){for(let r of this.surfaces){let i=CS(r.box,e,t)<n;i&&!r.mesh&&(r.mesh=this.waterMesh(r.ring,r.level),this.areas.add(r.mesh)),r.mesh&&(r.mesh.visible=i)}}waterMesh(e,t){let n=[];for(let r=0;r<e.length;r+=2)n.push(e[r],t,e[r+1]);let r=new ps;r.setAttribute(`position`,new q(n,3)),r.setAttribute(`normal`,new q(n.map((e,t)=>+(t%3==1)),3)),r.setIndex(function(e){let t=[];for(let n=0;n<e.length;n+=2)t.push(new V(e[n],e[n+1]));return Tf.triangulateShape(t,[]).map(([e,n,r])=>{let i=t[e],a=t[n],o=t[r];return(a.y-i.y)*(o.x-i.x)-(a.x-i.x)*(o.y-i.y)>0?[e,n,r]:[e,r,n]})}(e).flat()),r.computeBoundingSphere();let i=new J(r,this.assets.materials.water);return i.receiveShadow=!0,i}nearest(e,t,n=5){let r=Math.floor(e/_S),i=Math.floor(t/_S),a=-1,o=1/0;for(let s=0;s<=n;s++){for(let n=-s;n<=s;n++){let c=Math.abs(n)===s?1:2*s;for(let l=-s;l<=s;l+=c){let s=this.hash.get(m9(r+n,i+l));if(s)for(let n of s){let r=(this.track.x[n]-e)**2+(this.track.z[n]-t)**2;r<o&&(o=r,a=n)}}}if(a>=0&&Math.sqrt(o)<=s*_S)break}if(a<0)return;let s=this.track,c=Math.hypot(s.ox[a]-s.x[a],s.oz[a]-s.z[a])/2+2.35;return{i:a,s:a*s.step,d:Math.sqrt(o),ground:s.ground[a],rail:s.y[a],half:c}}groundAt(e,t){return this.nearest(e,t)?.ground??0}closestGround(e,t){let n=this.track,r=0;for(let i=1;i<n.x.length;i++)(n.x[i]-e)**2+(n.z[i]-t)**2<(n.x[r]-e)**2+(n.z[r]-t)**2&&(r=i);return n.ground[r]}clearance(e,t,n){let r=this.track;return Math.hypot(e-(r.x[n.i]+r.ox[n.i])/2,t-(r.z[n.i]+r.oz[n.i])/2)-n.half}clearOfTrack(e,t,n,r){let i=this.nearest(e,t,1);if(!i||this.track.structure(i.s)===`tunnel`)return n;i.d-r<10&&this.flyovers.push(i.s);let a=Math.max(0,this.clearance(e,t,i)-r-1.5)*.1;return i.rail-6>i.ground+.5?Math.min(n,i.rail-6+a):Math.max(n,i.rail+6.5-a)}flyoverNear(e,t){return this.flyovers.some(n=>Math.abs(n-e)<t)}nearStation(e,t=12){let n=this.track.trainLength/2+t;return this.track.stations.some(t=>Math.abs(t.s-e)<n)}excluded(e,t,n=0){return this.exclusions.find(r=>{let i=e-r.x,a=t-r.z;return Math.abs(i*r.cos-a*r.sin)<r.hx+n&&Math.abs(i*r.sin+a*r.cos)<r.hz+n})}exclude(e,t,n,r){let i=this.nearest(e,t,12)?.ground??this.closestGround(e,t),a=Math.cos(n),o=Math.sin(n),s=(r.min.x+r.max.x)/2,c=(r.min.z+r.max.z)/2;return this.exclusions.push({x:e+s*a+c*o,z:t-s*o+c*a,hx:(r.max.x-r.min.x)/2,hz:(r.max.z-r.min.z)/2,cos:a,sin:o,y:i}),i}file(e,t,n,r){let i=this.nearest(t,n);if(!i)return;let a=Math.floor(i.s/200),o=e.get(a);o||e.set(a,o=[]),o.push(r)}occupy(e,t,n){let r=Math.ceil(n/vS),i=Math.round(e/vS),a=Math.round(t/vS);for(let e=-r;e<=r;e++)for(let t=-r;t<=r;t++)Math.hypot(e,t)*vS<=n+6&&this.occupied.add(m9(i+e,a+t))}occupyArea(e,t=0){let[n,r,i,a]=SS(e);if(!((i-n)*(a-r)>4e5))for(let o=Math.ceil((n-t)/vS);o<=(i+t)/vS;o++)for(let n=Math.ceil((r-t)/vS);n<=(a+t)/vS;n++)(s9(e,o*vS,n*vS)||t&&tC(e,o*vS,n*vS)<t)&&this.occupied.add(m9(o,n))}*build(e,t){let n=this.assets.materials,r=e=>{e&&(e.matrixAutoUpdate=!1,e.updateMatrix(),t.add(e))};yield*this.terrain(e,r);let i={walls:new i9,detail:new f6,signs:new a9},a={walls:new i9,detail:new f6,signs:i.signs},o={asphalt:u9(),paving:u9(),paint:a.detail,wires:[],lamps:[],poles:[],signals:[],pools:[],shrubs:[]};yield*this.roads(e,o),r(d9(o.asphalt,n.asphalt)),r(d9(o.paving,n.paving)),yield,this.viaductMedian(e,o),yield;let s=sb(e*7919+5),c={trees:[],shrubs:o.shrubs,temples:[],mosques:[],churches:[]},l=(this.plots.get(e)??[]).concat(yield*this.infill(e,s,c));for(let e of l)this.excluded(e.x,e.z,4)||(this.construct(e,i,a),yield);r(i.walls.mesh(n.houses,!0)),yield,r(a.walls.mesh(n.offices,!1)),r(i.signs.mesh(n.shopSigns)),yield;let u=new hS(this.style);yield*this.greenery(e,u,a.detail,c);let d=yield*this.streetProps(e,a.detail,i.detail,c,o,s);yield,r(i.detail.mesh(v6(),!0)),yield,r(a.detail.mesh(v6(),!1)),yield;for(let e of u.meshes(this.assets,!0))r(e);for(let[e,t,n]of d)r(x9(n,e,t));r(this.wires(o.wires)),r(this.pools(o.pools))}construct(e,t,n){let r=this.nearest(e.x,e.z);if(!r)return;let i=r.d<this.detail.near?0:r.d<this.detail.mid?1:2,a=this.track,o=a.x[r.i]-e.x,s=a.z[r.i]-e.z,c=Math.hypot(o,s)||1;o/=c,s/=c;let l=i<2?this.streets.nearestRoad(e.x,e.z,28):void 0,u=l?l.x-e.x:o,d=l?l.z-e.z:s,f=Math.hypot(u,d)||1;u/=f,d/=f,this.architect.build(e,{ground:r.ground,lod:i,fx:u,fz:d,lx:o,lz:s},i===0?t:n)}*terrain(e,t){let n=this.track,r=this.detail.radius,i=new Set,a=Math.floor(e*200/n.step),o=Math.min(n.count-1,Math.ceil((e+1)*200/n.step)),s=Math.ceil(r/gS);for(let e=a;e<=o;e+=10){let t=Math.floor(n.x[e]/gS),r=Math.floor(n.z[e]/gS);for(let e=-s;e<=s;e++)for(let n=-s;n<=s;n++)i.add(m9(t+e,r+n))}let c=new Set;for(let t of this.exclusions){let n=this.nearest(t.x,t.z,12);if(!n||Math.floor(n.s/200)!==e)continue;let r=Math.hypot(t.hx,t.hz)+60;for(let e=Math.floor((t.x-r)/gS);e<=(t.x+r)/gS;e++)for(let n=Math.floor((t.z-r)/gS);n<=(t.z+r)/gS;n++)c.add(m9(e,n))}for(let e of c)i.add(e);let l=[],u=[],d=[],f=[],p=0;for(let t of i){let[n,i]=TS(t),a=this.nearest((n+.5)*gS,(i+.5)*gS,12);if(!a||(a.d>r?!c.has(t):Math.floor(a.s/200)!==e))continue;let o=a.rail-a.ground,s=a.d<90&&o<1&&o>-8,m=s?20:a.d<150?8:4,h=l.length/3;for(let e=0;e<=m;e++){for(let t=0;t<=m;t++){let r=(n+t/m)*gS,o=(i+e/m)*gS,s=this.nearest(r,o)??a,c=s.ground-.05,f=s.rail-s.ground;s.d<s.half+4&&f<.8&&f>-6&&(c=Math.min(c,s.rail-1.6));let p=this.waterLevel(r,o);p!==void 0&&(c=Math.min(c,p-.8));let h=this.excluded(r,o,4);h&&(c=Math.min(c,h.y-.2)),l.push(r,c,o),u.push(r/7,o/7),d.push(...s.d>=s.half+14&&this.areaAt(this.parkGrid,r,o)?ES:eC(r,o,s.d<s.half+14))}s&&e%5==4&&(yield)}let g=m+1;for(let e=0;e<m;e++)for(let t=0;t<m;t++){let n=h+e*g+t;f.push(n,n+g,n+1,n+1,n+g,n+g+1)}++p&&(yield)}if(f.length){let e=new ps;e.setAttribute(`position`,new q(l,3)),e.setAttribute(`uv`,new q(u,2)),e.setAttribute(`color`,new q(d,3)),e.setIndex(f),e.computeVertexNormals(),e.computeBoundingSphere();let n=new J(e,this.assets.materials.ground);n.receiveShadow=!0,t(n)}yield}*roads(e,t){let n=0;for(let r of this.chunkRoads.get(e)??[]){let e=Math.floor(r.points.length/6)*3,i=this.nearest(r.points[e],r.points[e+2]);this.streets.build(r,t,!!i&&i.d<this.detail.near+90,yS(r.points[0],r.points[2])),++n%2==0&&(yield)}}viaductMedian(e,t){let n=this.track,r=Math.ceil(e*200/n.step),i=Math.min(n.count-1,Math.ceil((e+1)*200/n.step)),a,o=t.paint;for(let e=r;e<=i;e++){let r=e*n.step,i;if(n.structure(r)===`elevated`){let t=(n.x[e]+n.ox[e])/2,a=(n.z[e]+n.oz[e])/2,o=n.tangent(r),s=-o.z,c=o.x;if(!this.streets.onRoad(t,a,.6)){let r=e=>{for(let n=1.5;n<20;n+=1)if(this.streets.onRoad(t+s*n*e,a+c*n*e,.4))return n;return 0},o=r(-1),l=o?r(1):0;o&&l&&(i={x:t,z:a,rx:s,rz:c,w:Math.min(3.2,o-.4,l-.4),y:n.ground[e]})}}if(a&&i){let n=a,r=i,s=(e,t,n,r)=>[e.x+e.rx*(e.w-n)*t,e.y+r,e.z+e.rz*(e.w-n)*t];for(let t of[-1,1])for(let i=0;i<3;i++){let a=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],c=a(s(n,t,0,.02),s(r,t,0,.02),i/3),l=a(s(n,t,0,.02),s(r,t,0,.02),(i+1)/3),u=a(s(n,t,.12,.34),s(r,t,.12,.34),(i+1)/3),d=a(s(n,t,.12,.34),s(r,t,.12,.34),i/3);o.paint((e*3+i)%2?2105376:0xf0c21c),t>0?o.quad(c[0],c[1],c[2],l[0],l[1],l[2],u[0],u[1],u[2],d[0],d[1],d[2]):o.quad(l[0],l[1],l[2],c[0],c[1],c[2],d[0],d[1],d[2],u[0],u[1],u[2])}o.paint(5204785);let c=s(n,-1,.12,.34),l=s(n,1,.12,.34),u=s(r,1,.12,.34),d=s(r,-1,.12,.34);o.quad(c[0],c[1],c[2],l[0],l[1],l[2],u[0],u[1],u[2],d[0],d[1],d[2]),e%2==0&&r.w>1&&t.shrubs.push([r.x+r.rx*(r.w-.8),r.y+.3,r.z+r.rz*(r.w-.8)],[r.x-r.rx*(r.w-.8),r.y+.3,r.z-r.rz*(r.w-.8)])}a=i}}*infill(e,t,n){let r=[],i=this.track,a=new Set,o=Math.min(this.detail.radius-30,380),s=this.style,c=Math.floor(e*200/i.step),l=Math.min(i.count-1,Math.floor((e+1)*200/i.step)-1),u=0;for(let d=c;d<=l;d+=3){let c=i.tangent(d*i.step),l=-c.z,f=c.x;for(let c=-o;c<=o;c+=12){let o=Math.round((i.x[d]+l*c)/vS),p=Math.round((i.z[d]+f*c)/vS),m=m9(o,p);if(a.has(m))continue;a.add(m);let h=this.areaAt(this.parkGrid,o*vS,p*vS);if(!h&&this.occupied.has(m))continue;++u%12==0&&(yield);let g=o*vS+(t()-.5)*2,_=p*vS+(t()-.5)*2,v=this.nearest(g,_);if(!v||Math.floor(v.s/200)!==e)continue;if(h){let e=g+(t()-.5)*8,r=_+(t()-.5)*8,i=(v.d<this.detail.trees?.6:.45)*this.detail.density;t()<i&&!this.inBuilding(e,r)&&this.waterLevel(e,r)===void 0&&n.trees.push([e,v.ground,r]);continue}let y=i.structure(v.s);if(y!==`tunnel`){let e=this.clearance(g,_,v);if(e<8||y===`grade`&&e<14||e<16&&this.nearStation(v.s))continue}if(this.excluded(g,_,8)||this.waterLevel(g,_)!==void 0)continue;let b=v.d>150,x=this.detail.density*(b?.55:.7),S=t();if(S<x)r.push(this.invent(g,_,t,v,s));else if(S<x+(b?.14:.2))n.trees.push([g,v.ground,_]);else if(v.d<160&&S>.996-(this.style.language===`ml`?.004:0)){let e=Math.atan2(i.x[v.i]-g,i.z[v.i]-_),r=S9(g,v.ground-.1,_,e),a=t();a<.6&&!n.temples.length?n.temples.push(r):a<.85&&!n.mosques.length?n.mosques.push(r):n.churches.length||n.churches.push(r)}}}return r}invent(e,t,n,r,i){let a=r.d<200?this.streets.nearestRoad(e,t,36):void 0,o=a?{x:a.dx,z:a.dz}:this.track.tangent(r.s),s=Math.atan2(o.z,o.x)+(n()-.5)*.08,c=n()<i.towers,l=!c&&n()<(a&&a.road.c<=3?.35:.07),u=!c&&!l&&n()<.03,d=c?11.5:7+n()*4.2,f=c?11:7+n()*4.2,[p,m]=i.storeys,h=c?8+Math.floor(n()*12):u?1:p+Math.floor(n()*n()*(m-p+1.6)),g=xS(e,t,d,f,s);if(!c&&!u&&d>8.5&&n()<.25){let[e,t,r,i,a,o,s,c]=g,l=.35+n()*.2,u=.35+n()*.2;g=[e,t,r,i,r+(a-r)*(1-u),i+(o-i)*(1-u),r+(a-r)*(1-u)+(e-r)*l,i+(o-i)*(1-u)+(t-i)*l,a+(s-a)*l,o+(c-o)*l,s,c]}return{ring:g,h:3.5+(h-1)*3.1,type:u?2:l||c&&n()<.5?1:0,x:e,z:t,seed:yS(e,t)}}*greenery(e,t,n,r){let i=sb(e*3571+9),a=[...r.trees];for(let t of this.chunkRoads.get(e)??[]){if(t.level)continue;let e=t.points,n=6+i()*12,r=0;for(let o=0;o+1<e.length/3;o++){let s=e[o*3+3]-e[o*3],c=e[o*3+5]-e[o*3+2],l=Math.hypot(s,c)||1;for(;n<r+l;){let u=(n-r)/l,d=i()<.5?-1:1,f=t.width/2+(t.c<=3?1.8:1.4),p=e[o*3]+s*u-c/l*f*d,m=e[o*3+2]+c*u+s/l*f*d;i()<(t.c<=4?.75:.45)*this.detail.density&&!this.streets.onRoad(p,m,.3,t)&&!this.inBuilding(p,m)&&a.push([p,NaN,m]),n+=9+i()*13}r+=l}yield}let o=0;for(let[e,r,s]of a){let a=this.nearest(e,s);if(!a||this.track.structure(a.s)!==`tunnel`&&this.clearance(e,s,a)<3.5||this.excluded(e,s,3))continue;let c=.72+i()*.45;t.add(t.species(i()),e,(Number.isNaN(r)?a.ground:r)-.1,s,c,i()*Math.PI*2,a.d<this.detail.trees,n),++o%20==0&&(yield)}for(let[e,a,o]of r.shrubs){let r=this.nearest(e,o);r&&t.add(`bush`,e,a,o,.8+i()*.5,i()*Math.PI*2,r.d<this.detail.trees,n)}}*streetProps(e,t,n,r,i,a){let o=this.assets.props,s=new Map,c=v6(),l=(t,n,r)=>{for(let i of n)if(i.material===c)t.baked(i.geometry,r);else{let t=this.billboards[(e+Math.floor(Math.abs(r.elements[12])/37))%this.billboards.length],n=`${t.uuid}:${i.geometry.uuid}`,a=s.get(n);a||s.set(n,a=[t,[],i.geometry]),a[1].push(r)}};for(let[e,n,r,a]of i.lamps)l(t,o.streetlight,S9(e,n,r,a));for(let[e,n,r,a]of i.poles)l(t,o.power_pole,S9(e,n,r,a));for(let[e,n,r,a]of i.signals)l(t,o.traffic_signal,S9(e,n,r,a));for(let e of r.temples)l(n,o.temple,e);for(let e of r.mosques)l(n,o.mosque,e);for(let e of r.churches)l(n,o.church,e);yield;let u=0,d=0,f=0,p=0,m=this.style.vehicles.filter(([e])=>!/bus|truck|bike|scooter/.test(e)),h=m.reduce((e,[,t])=>e+t,0);for(let r of this.chunkRoads.get(e)??[]){if(r.level)continue;let e=r.points;for(let i=0;i+1<e.length/3;i++){let s=e[i*3],c=e[i*3+2],g=e[i*3+3]-s,_=e[i*3+5]-c,v=Math.hypot(g,_)||1,y=-_/v,b=g/v,x=a()<.5?-1:1,S=a(),C=this.nearest(s,c);if(!C)continue;let w=this.track.structure(C.s)!==`tunnel`&&this.nearStation(C.s,60),T=e=>[s+y*(r.width/2+e)*x,c+b*(r.width/2+e)*x],E=(e,t)=>!this.streets.onRoad(e,t,.6)&&!this.inBuilding(e,t)&&this.clearance(e,t,this.nearest(e,t)??C)>4,D=Math.atan2(-y*x,-b*x);if(r.c>=4&&p<12&&C.d<this.detail.near+40&&a()<.3*this.detail.density){let[e,n]=T(1.1);if(E(e,n)){let r=a()*h,i=(m.find(([,e])=>(r-=e)<=0)??m[0])[0],s=Math.atan2(g,_)+(a()<.5?Math.PI:0),c=i===`erickshaw`?lS:i===`tempo`?cS:sS,l=c[Math.floor(a()*c.length)];for(let r of o[i])t.baked(r.geometry,S9(e,this.groundAt(e,n)+.05,n,s),l);p++}}if(r.c<=2&&u<2&&S<.012){let[e,n]=T(7);E(e,n)&&(l(t,o.billboard,S9(e,this.groundAt(e,n),n,Math.atan2(g,_)+Math.PI+.35)),u++)}else if(r.c<=3&&w&&d<2&&S<.1){let[e,n]=T(3.4);E(e,n)&&(l(t,o.bus_shelter,S9(e,this.groundAt(e,n)+.2,n,D)),d++)}else if(r.c>=3&&f<(w?8:3)&&S<(w?.14:.03)){let[e,t]=T(1.4);E(e,t)&&(l(n,o.cart,S9(e,this.groundAt(e,t)+.12,t,D+(a()-.5))),f++)}}yield}return[...s.values()]}wires(e){if(!e.length)return null;let t=new ps;return t.setAttribute(`position`,new q(e,3)),t.computeBoundingSphere(),new lu(t,this.wireMaterial)}pools(e){if(!e.length)return null;let t=[],n=[],r=[];for(let i=0;i<e.length;i+=4){let[a,o,s,c]=e.slice(i,i+4),l=t.length/3;t.push(a-c,o,s-c,a-c,o,s+c,a+c,o,s+c,a+c,o,s-c),n.push(0,0,0,1,1,1,1,0),r.push(l,l+1,l+2,l,l+2,l+3)}let i=new ps;i.setAttribute(`position`,new q(t,3)),i.setAttribute(`uv`,new q(n,2)),i.setIndex(r),i.computeBoundingSphere();let a=new J(i,this.poolMaterial);return a.renderOrder=2,a}dispose(){for(let e of this.billboards)e.map?.dispose(),e.dispose();this.wireMaterial.dispose();for(let e of this.surfaces)e.mesh?.geometry.dispose()}};function xS(e,t,n,r,i){let a=Math.cos(i)*n/2,o=Math.sin(i)*n/2,s=-Math.sin(i)*r/2,c=Math.cos(i)*r/2;return[e-a-s,t-o-c,e+a-s,t+o-c,e+a+s,t+o+c,e-a+s,t-o+c]}function SS(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a=0;a<e.length;a+=2)t=Math.min(t,e[a]),r=Math.max(r,e[a]),n=Math.min(n,e[a+1]),i=Math.max(i,e[a+1]);return[t,n,r,i]}function CS([e,t,n,r],i,a){return Math.hypot(Math.max(e-i,0,i-n),Math.max(t-a,0,a-r))}function wS(e,t){let[n,r,i,a]=SS(e),o=[];for(let e=Math.floor(n/t);e<=Math.floor(i/t);e++)for(let n=Math.floor(r/t);n<=Math.floor(a/t);n++)o.push(m9(e,n));return o}var TS=e=>[Math.floor(e/65536)-32768,e%65536-32768],ES=[.36,.55,.22];function eC(e,t,n){if(n)return[.62,.58,.5];let r=Math.sin(e*.031)*Math.cos(t*.047)+Math.sin((e+t)*.013)+.6*Math.sin(e*.11+Math.sin(t*.07))*Math.sin(t*.09);return r>.95?[.38,.5,.22]:r<-.55?[.5,.48,.46]:[.74+r*.05,.58+r*.06,.4]}function tC(e,t,n){let r=1/0;for(let i=0,a=e.length-2;i<e.length;a=i,i+=2){let o=e[a],s=e[a+1],c=e[i]-o,l=e[i+1]-s,u=Math.max(0,Math.min(1,((t-o)*c+(n-s)*l)/(c*c+l*l||1)));r=Math.min(r,Math.hypot(t-o-c*u,n-s-l*u))}return r}var nC,rC=new Map,iC;function aC(){if(!iC){let e=v6();iC=new mp({name:`landmark`}),iC.onBeforeCompile=(t,n)=>{e.onBeforeCompile(t,n),t.fragmentShader=t.fragmentShader.replace(`#include <fog_fragment>`,`#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, min(0.8, smoothstep(fogNear, fogFar, vFogDepth)));
#endif`)},iC.customProgramCacheKey=()=>`landmark`}return iC}function oC(e,t){let n=rC.get(e);return n||(t.node.traverse(e=>{e.isMesh&&(e.geometry=i6(e.geometry,Math.PI/4.5))}),n=S6(t.node).solid,n.userData.shared=!0,rC.set(e,n)),n}var sC=class{jobs=new Map;get size(){return this.jobs.size}has(e){return this.jobs.has(e)}add(e,t,n){this.jobs.set(e,{job:n,priority:t})}prioritise(e,t){let n=this.jobs.get(e);n&&(n.priority=t)}cancel(e){this.jobs.get(e)?.job.return(),this.jobs.delete(e)}clear(){for(let e of[...this.jobs.keys()])this.cancel(e)}run(e){let t=performance.now()+e;for(;this.jobs.size;){let e=``,n;for(let[t,r]of this.jobs)(!n||r.priority<n.priority)&&([e,n]=[t,r]);let r=!1;for(;!r;){try{r=!!n.job.next().done}catch(t){console.error(`Building ${e} failed`,t),r=!0}if(!r&&performance.now()>=t)return}if(this.jobs.delete(e),performance.now()>=t)return}}},cC=`varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,lC=`uniform sampler2D map;
uniform vec3 fogColor;
uniform float night, repeat;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(map, vec2(vUv.x * repeat, vUv.y));
  if (t.a < 0.5) discard;
  vec3 body = mix(fogColor, vec3(0.24, 0.27, 0.34), 0.2 - 0.08 * vUv.y);
  body = mix(body, vec3(0.04, 0.05, 0.08), night * 0.55);
  body += vec3(1.0, 0.72, 0.4) * t.r * night * 0.9;
  gl_FragColor = vec4(mix(fogColor, body, smoothstep(0.03, 0.22, vUv.y)), 1.0);
}`,uC=class{group=new sa;ring;plain;track;level=NaN;here=new H;constructor(e,t,n){this.track=e;let r=t*1.25,i=new Tu(r,r,200,96,1,!0),a=new fp({uniforms:lp.merge([X.fog,{map:{value:null},night:{value:0},repeat:{value:3}}]),vertexShader:cC,fragmentShader:lC,side:1,fog:!0});a.uniforms.map.value=function(e){let t=ob(2048,256,(t,n,r)=>{let i=sb(23);t.clearRect(0,0,n,r);for(let a=0;a<2;a++)for(let o=-20;o<n;){let n=i()<e.towers*1.5,s=n?10+i()*16:8+i()*34,c=n?70+i()*90:22+i()*i()*52+a*8;t.fillStyle=`#000`,t.fillRect(o,r-c,s,c),i()<.3&&t.fillRect(o+s*.3,r-c-5,s*.3,5),i()<.06&&t.fillRect(o+s*.5,r-c-22,2,22);for(let e=0;e<c/9;e++)i()<.3&&(t.fillStyle=`#f00`,t.fillRect(o+2+i()*(s-5),r-c+4+i()*(c-8),2,2));o+=s+(i()<.25?i()*22:0)}t.fillStyle=`#000`;for(let e=0;e<n;e+=6)t.beginPath(),t.arc(e,r-4-i()*8,5+i()*7,0,Math.PI*2),t.fill()},!1);return t.wrapS=E,t}(n),a.uniforms.night=a6.night,this.ring=new J(i,a);let o=new wu(r*1.02,48).rotateX(-Math.PI/2),s=function(e){let t=ob(256,256,(t,n,r)=>{let i=sb(57);t.fillStyle=`#9c8f7a`,t.fillRect(0,0,n,r);let a=e=>`#${e.toString(16).padStart(6,`0`)}`;for(let o=0;o<520;o++){let o=i()*n,s=i()*r,c=i();t.fillStyle=c<.3?`#56713c`:a(c<.6?e.homes[i()*e.homes.length|0]:e.roofs[i()*e.roofs.length|0]),c<.3?(t.beginPath(),t.arc(o,s,2+i()*5,0,Math.PI*2),t.fill()):t.fillRect(o,s,5+i()*9,5+i()*9)}t.fillStyle=`#4c4a47`;for(let e=30;e<n;e+=85)t.fillRect(e,0,4,r);for(let e=50;e<r;e+=110)t.fillRect(0,e,n,3)});return t.wrapS=t.wrapT=E,t}(n),c=o.attributes.uv;for(let e=0;e<c.count;e++)c.setXY(e,c.getX(e)*r*2/256,c.getY(e)*r*2/256);this.plain=new J(o,new gp({map:s})),this.ring.frustumCulled=!1,this.group.add(this.ring,this.plain)}update(e){if(this.group.visible=this.track.structure(e)!==`tunnel`,!this.group.visible)return;let t=this.track.position(e,0,0,this.here),n=1/0;for(let t=-600;t<=900;t+=150)n=Math.min(n,this.track.groundAt(e+t));this.level=Number.isNaN(this.level)?n:this.level+(n-this.level)*.02,this.group.position.set(t.x,this.level,t.z),this.plain.position.y=-8,this.ring.position.y=91}dispose(){for(let e of[this.ring,this.plain]){e.geometry.dispose();let t=e.material;(t.uniforms?.map.value)?.dispose(),t.map?.dispose(),t.dispose()}}},dC=1.12,fC=[0xc0392b,3049153,0xf1c40f,2600544,9323693,0xecf0f1,2899536,0xe67e22,1482885,0xd35480,8359053,1725046],pC=/Junction|Central|Chowk|Majestic|Vidyalaya|Silk|Jayadeva|Gandhi|Electronic|Rajiv|Kashmere|Howrah|Esplanade|Ameerpet|CSMT|Secretariat|Bus/i,mC=class{group=new sa;meshes;people=[];track;dirty=new Set;matrix=new G;quaternion=new dr;position=new H;scale=new H;up=new H(0,1,0);onExchange;constructor(e,t,n,r){this.track=e,this.meshes=t.map(e=>e.map(e=>{let t=new _l(e.geometry,r,n);return t.userData.tint=e.tint,t.count=0,t.frustumCulled=!1,t.castShadow=!1,this.group.add(t),t}))}add(e,t){let n=this.meshes[e.model],r=n[0].count,i=new K(t);for(let t of n){if(r>=t.instanceMatrix.count)return{...e,index:-1,heading:0};t.count=r+1,t.userData.tint&&t.setColorAt(r,i)}let a={...e,index:r,heading:C9(this.track,e.s)+(e.lateral<0?-1:1)*(Math.PI/2)};return this.people.push(a),this.place(a),a}place(e){let t=this.track.position(e.s,e.lateral,dC,this.position),n=e.state===`gone`?0:1;this.quaternion.setFromAxisAngle(this.up,e.heading),this.matrix.compose(t,this.quaternion,this.scale.setScalar(n));for(let t of this.meshes[e.model])t.setMatrixAt(e.index,this.matrix);this.dirty.add(e.model)}exchange(e,t,n){this.onExchange?.();let r=t===`L`?-1.45:1.45,i=t===`L`?-1:1,a=[];for(let t=0;t<this.track.cars;t++)for(let n of n8(t,this.track.cars))a.push(e-n);let o=e=>a.reduce((t,n)=>Math.abs(n-e)<Math.abs(t-e)?n:t);for(let e of this.people)e.state!==`waiting`||Math.sign(e.lateral)!==i||Math.abs(e.lateral)>6||(e.state=`boarding`,e.targetS=o(e.s)+(Math.random()-.5)*.8,e.targetLateral=r,e.delay=Math.random()*n*.55,e.speed=Math.max(1,e.speed));for(let e=0;e<16;e++){let t=a[Math.floor(Math.random()*a.length)];this.add({s:t,lateral:r,model:e%2,state:`alighting`,targetS:t+(Math.random()-.5)*14,targetLateral:i*(4.6+Math.random()),delay:Math.random()*n*.4,speed:1+Math.random()*.5},fC[Math.floor(Math.random()*fC.length)])}}update(e){for(let t of this.people){if(t.state!==`boarding`&&t.state!==`alighting`)continue;if(t.delay>0){t.delay-=e;continue}let n=t.targetS-t.s,r=t.targetLateral-t.lateral,i=Math.hypot(n,r);if(i<.15)t.state=`gone`;else{let a=Math.min(i,t.speed*e);t.s+=n/i*a,t.lateral+=r/i*a,t.heading=C9(this.track,t.s)+Math.atan2(-r,n)+Math.sin(t.s*9)*.05}this.place(t)}for(let e of this.dirty)for(let t of this.meshes[e])t.instanceMatrix.needsUpdate=!0;this.dirty.clear()}},hC=class{signs=new Map;adverts=new Map;parts=new Map;glass=new mp({color:7181224,metalness:.5,roughness:.05,transparent:!0,opacity:.32,depthWrite:!1,side:2});concrete;logo;psdFrame;psdGlass;track;assets;style;blocked;constructor(e,t,n,r){this.track=e,this.assets=t,this.style=n,this.blocked=r,this.concrete=Object.assign(t.materials.concrete.clone(),{side:2});let i=new K(e.line.color).getHex();for(let[e,n]of[[`station`,t.station],[`station_ug`,t.stationUg]]){n.updateMatrixWorld(!0);for(let t of n.children){let n=S6(t,e=>e.name===`sign`||e.name===`advert`,t=>{let n=x6(t);return t.name===`accent`?{...n,color:i}:e===`station_ug`&&!n.surface[3]?{...n,surface:[n.surface[0],n.surface[1],0,.05]}:n});n.solid?.applyMatrix4(t.matrixWorld);for(let e of n.rest)e.geometry.applyMatrix4(t.matrixWorld);this.parts.set(`${e}/${t.name}`,n)}}let a=ob(128,128,t=>{t.fillStyle=`#ffffff`,t.fillRect(0,0,128,128),t.strokeStyle=e.line.color,t.lineWidth=16,t.beginPath(),t.arc(64,64,48,0,Math.PI*2),t.stroke(),t.fillStyle=`#14213d`,t.font=`900 64px "Segoe UI", sans-serif`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(`M`,64,68)});this.logo=new mp({map:a,emissive:0xffffff,emissiveMap:a,emissiveIntensity:.35});let o=new f6().paint(0xc7ccd1,l6);for(let e of[-.49,.49])o.box(0,1.14,e,.06,2.2,.04);for(let e of[.1,1.05,2.2])o.box(0,e,0,.05,e===1.05?.04:.1,.98,0,`none`);o.paint(2764081,c6).box(0,1.05,.38,.07,.4,.04,0,`none`),this.psdFrame=o.build(),this.psdFrame.userData.shared=!0,this.psdGlass=new np(.96,2.1).rotateY(Math.PI/2).translate(0,1.15,0),this.psdGlass.userData.shared=!0;for(let t=0;t<Math.min(8,e.stations.length);t++)this.advertMaterial(t)}signMaterial(e,t){let n=`${e.name}:${t}`,r=this.signs.get(n);if(!r){let i=ub(e.name,e.kn,this.track.line.color,e.uc,t);r=new mp({map:i,emissive:0xffffff,emissiveMap:i,emissiveIntensity:.55}),this.signs.set(n,r)}return r}advertMaterial(e){let t=this.adverts.get(e);if(!t){let n=fb(e,512,256,!0,this.style.language);t=new mp({map:n,emissive:0xffffff,emissiveMap:n,emissiveIntensity:.15}),this.adverts.set(e,t)}return t}*build(e){let t=this.track,n=new sa,r=t.structure(e.s)===`tunnel`,i=e.side===`R`,a=Tb(t.cars),o=Eb(t.cars),s=r?`station_ug`:`station`,c=[s,`sign_a`,`sign_b`];i?r&&c.push(`station_ug_wall`,`sign_wall`):c.push(`${s}_back`);let l=new f6,u=new Map,d=[];for(let n=0;n<a;n++){let r=e.s-o+15*(n+.5),a=C9(t,r),f=t.position(r),p=t.opposite(r),m=[S9(f.x,f.y,f.z,a+(i?Math.PI:0)),S9(p.x,p.y,p.z,a+(i?0:Math.PI))];for(let t of m){for(let n of c){let r=this.parts.get(`${s}/${n}`)??this.parts.get(`station/${n}`);if(r){r.solid&&l.baked(r.solid,t);for(let{geometry:n,material:i}of r.rest){let r=i.name===`sign`?this.signMaterial(e,!0):i.name===`advert`?this.advertMaterial(e.index%8):i,a=u.get(r);a||u.set(r,a=[]),a.push(n.clone().applyMatrix4(t))}}}yield}d.push(r)}let f=e=>e&&n.add(e);f(l.mesh(r?v6():y6(),!r));for(let[e,t]of u){let n=t6(t);for(let e of t)e.dispose();n&&f(new J(n,e))}yield;let p=new f6,m=new f6;this.platformEnds(p,e,o);let h;r?(this.endWalls(n,e,o),h=this.screenDoors(n,p,m,e,o)):(this.stairwells(p,m,e,o),yield,this.concourse(n,p,m,e,o)),yield,f(p.mesh(y6(),!r)),f(m.mesh(this.glass,!1,!1));let g=this.boards(n,e,o);yield;let _=new mC(t,[this.assets.props.person_a,this.assets.props.person_b],160,y6());this.populate(_,e,o),n.add(_.group),this.seatPassengers(n,e,d,r),yield;let v=new nc({color:0xff2a1f});this.signal(n,e,v);let y=0,b=0;h&&(_.onExchange=()=>y=1);let x=0,S=``;return{station:e,group:n,crowd:_,setSignal:e=>{v.color.set(e?2883434:0xff2a1f),e&&(y=0)},update:(t,n)=>{if(h&&b!==y&&(b=y>b?Math.min(y,b+t/1.6):Math.max(y,b-t/1.6),this.placeScreens(h,ur.smoothstep(b,0,1))),(x-=t)>0)return;x=1;let r=this.departures(e,n);r.join()!==S&&(S=r.join(),g.draw(r))},dispose:()=>{n.traverse(e=>{e.isInstancedMesh?e.dispose():e.isMesh&&!e.geometry.userData.shared&&e.geometry.dispose()}),g.dispose(),v.dispose()}}}departures(e,t){let n=this.track,r=n.stopPoint(e.index)-t,i=n.stations.length-1,a=e=>`${Math.max(1,Math.ceil(e/600+.3))} min`,o=Math.abs(r)<4?`BOARDING`:r>0?r<250?`ARRIVING`:a(r):r>-250?`DEPARTED`:a(3600);return[e.index===i?`Terminating`:n.stations[i].name,e.index===i?``:n.stations[i].kn??``,o,n.stations[0].name,`${3+e.index%4} min`]}boards(e,t,n){let r=ob(512,192,()=>{}),i=new nc({map:r,toneMapped:!1}),a=this.track,o=t.side===`L`?-1:1,s=new f6,c=[],l=new H(0,1,0),u=Math.min(22,n-10);for(let e of[!1,!0])for(let n of[-u,u]){let r=t.s+n,i=v9(a,r,e),u=(e?t.side===`L`?1:-1:o)*3.3,d=i.x+i.rx*u,f=i.z+i.rz*u,p=C9(a,r);s.paint(1513757,c6).box(d,i.y+3.62,f,.12,.84,2.16,p,`none`);for(let e of[-.9,.9]){let t=a.tangent(r);s.paint(3816512,l6).box(d+t.x*e,i.y+4.45,f+t.z*e,.04,.82,.04)}for(let e of[-1,1]){let t=new np(2.04,.76),n=i.rx*e,r=i.rz*e;t.applyQuaternion(new dr().setFromAxisAngle(l,Math.atan2(n,r))),t.translate(d+n*.065,i.y+3.62,f+r*.065),c.push(t)}}let d=t6(c);for(let e of c)e.dispose();d&&e.add(new J(d,i));let f=s.mesh();f&&e.add(f);let p=this.track.line.color;return{draw:([e,t,n,i,a])=>{let o=r.image.getContext(`2d`);o.fillStyle=`#06080d`,o.fillRect(0,0,512,192),o.fillStyle=p,o.fillRect(0,0,512,40),o.fillStyle=`#000`,o.textBaseline=`middle`,o.font=`800 24px "Segoe UI", sans-serif`,o.textAlign=`left`,o.fillText(`NEXT TRAINS`,14,21),o.textAlign=`right`,o.fillText(this.track.line.name.toUpperCase(),498,21,260);let s=(e,t,n,r,i)=>{o.textAlign=`left`,o.fillStyle=`#fff`,o.font=`700 22px "Segoe UI", sans-serif`,o.fillText(t,14,e),o.fillStyle=`#ffb020`,o.font=`700 28px "Segoe UI", sans-serif`,o.fillText(n,48,e-(r?10:0),330),r&&(o.font=`600 22px "Noto Sans Kannada", "Noto Sans Devanagari", "Nirmala UI", sans-serif`,o.fillText(r,48,e+20,330)),o.textAlign=`right`,o.fillStyle=i===`ARRIVING`||i===`BOARDING`?`#3cff8a`:`#ffb020`,o.font=`800 30px "Segoe UI", sans-serif`,o.fillText(i,498,e,130)};s(84,`1`,e,t,n),s(154,`2`,i,``,a),r.needsUpdate=!0},dispose:()=>{r.dispose(),i.dispose()}}}platformEnds(e,t,n){let r=this.track,i=t.side===`L`?-1:1;for(let a of[-1,1]){let o=t.s+a*(n-.05),s=C9(r,o);for(let n of[!1,!0]){let a=v9(r,o,n),c=n?t.side===`L`?1:-1:i,l=(e,t)=>[a.x+a.rx*e,a.y+t,a.z+a.rz*e],[u,d,f]=l(c*3.92,2.17);e.paint(0xb8bec4,l6).box(u,d,f,3.6,.07,.07,s);for(let t=2.12;t<=5.720000000000001;t+=.6){let[n,r,i]=l(c*t,1.6400000000000001);e.box(n,r,i,.04,1.05,.04,s)}}}}stairwells(e,t,n,r){let i=this.track,a=n.side===`L`?-1:1;for(let o of[-r*.45,r*.4])for(let r of[!1,!0]){if(n.side===`R`&&r)continue;let s=n.s+o,c=r?1:a,l=C9(i,s),u=i.tangent(s),d=v9(i,s,r),f=c*4.82,p=d.x+d.rx*f,m=d.z+d.rz*f,h=d.y+dC;e.paint(1776671,s6).box(p,h+.008,m,1.5,.016,5.4,l);for(let t=0;t<7;t++){let n=-2.3+t*.6;e.paint(9276036,s6).box(p+u.x*n,h+.022+(6-t)*.001,m+u.z*n,1.5,.008,.08+t*.02,l)}for(let[n,r,i]of[[.8,5.5,0],[-.8,5.5,0],[0,1.6,-2.75]]){let a=p+d.rx*n+u.x*i,o=m+d.rz*n+u.z*i,[s,c]=n?[.03,r]:[r,.03];t.paint(0x9fc4d8).box(a,h+.55,o,s,.9,c,l),e.paint(0xd4d8dc,l6).box(a,h+1.02,o,n?.07:r,.06,n?r:.07,l,`none`)}e.paint(2434859,c6).box(p+u.x*2.95,h+.55,m+u.z*2.95,.12,.14,.8,l,`none`)}}signal(e,t,n){let r=this.track,i=r.stopPoint(t.index)+11,a=t.side===`L`?2.15:-2.15,o=r.position(i,a,1.6),s=new J(new Tu(.05,.05,3.2,8),this.assets.materials.darkMetal);s.position.set(o.x,o.y,o.z);let c=new J(new Cu(.22,.42,.18),this.assets.materials.darkMetal);c.position.set(o.x,o.y+1.75,o.z),c.rotation.y=C9(r,i);let l=new J(new ip(.085,12,8),n),u=r.tangent(i);l.position.set(o.x-u.x*.1,o.y+1.75,o.z-u.z*.1),e.add(s,c,l)}endWalls(e,t,n){let r=this.track,i=w9(r);for(let a of[-1,1]){let o=t.s+a*i,s=r.position(o),c=r.opposite(o),l=Math.hypot(c.x-s.x,c.z-s.z),u=l/2+6.2,d=new Cd;d.moveTo(-u,-1.2),d.lineTo(u,-1.2),d.lineTo(u,5.3),d.lineTo(-u,5.3);for(let e of eS(l))d.holes.push(e);let f=new J(new rp(d,32),this.concrete);f.position.set((s.x+c.x)/2,s.y,(s.z+c.z)/2),f.rotation.y=C9(r,o),e.add(f,tS(f,-l/2,a*.4));let p=i-n;if(p<.5)continue;let m=t.s+a*(n+p/2),h=r.position(m),g=r.opposite(m),_=new sa;_.position.set((h.x+g.x)/2,h.y,(h.z+g.z)/2),_.rotation.y=C9(r,m);let v=Math.hypot(g.x-h.x,g.z-h.z)/2+6.2;for(let[e,t,n,r]of[[v*2,.3,0,5.15],[.3,5.6,-v,2.3],[.3,5.6,v,2.3]]){let i=new J(new Cu(e,t,p+.5),this.assets.materials.concrete);i.position.set(n,r,0),_.add(i)}e.add(_)}}screenDoors(e,t,n,r,i){let a=this.track,o=r.side===`L`?-1:1,s=[];for(let e=0;e<a.cars;e++)for(let t of n8(e,a.cars))s.push(r.s+a.trainLength/2-t);s.sort((e,t)=>e-t);let c=new K(a.line.color).getHex(),l=[];for(let e of[!1,!0]){let u=e?r.side===`L`?1:-1:o,d=(t,n)=>{let r=v9(a,t,e);return[r.x+r.rx*u*1.62,r.y+n,r.z+r.rz*u*1.62,C9(a,t)]};for(let e=r.s-i+2;e<r.s+i;e+=4){let[n,r,i,a]=d(e,3.52);t.paint(2829875,c6).box(n,r,i,.16,.34,4.04,a,`none`),t.paint(c,c6).box(n,r+.04,i,.18,.1,4.05,a,`none`)}let f=r.s-i;for(let a of[...s,r.s+i+1]){let o=Math.min(a-1.02,r.s+i),s=Math.max(0,Math.ceil((o-f)/2.4));for(let e=0;e<s;e++){let r=f+(o-f)*e/s,i=f+(o-f)*(e+1)/s,[a,c,l,u]=d((r+i)/2,2.25);n.paint(0xa8cadc).box(a,c,l,.02,2.2,i-r-.06,u,`none`);let[p,m,h]=d(r,2.25);t.paint(0xc7ccd1,l6).box(p,m,h,.07,2.24,.06,u)}if(a<=r.s+i)for(let n of[-1,1]){l.push({opposite:e,out:u,s:a,dir:n});let[r,i,o,s]=d(a+n*1.02,2.25);t.paint(0xc7ccd1,l6).box(r,i,o,.09,2.24,.08,s)}f=a+1.02}}let u=new _l(this.psdFrame,v6(),l.length),d=new _l(this.psdGlass,this.glass,l.length),f={frames:u,glass:d,panels:l};return this.placeScreens(f,0),u.computeBoundingSphere(),d.computeBoundingSphere(),e.add(u,d),f}placeScreens(e,t){let n=this.track,r=new G,i=new dr,a=new H,o=new H(1,1,1),s=new H(0,1,0);e.panels.forEach((c,l)=>{let u=c.opposite?0:t,d=c.s+c.dir*(.5+u*.95),f=v9(n,d,c.opposite),p=c.out*(1.6400000000000001+u*.02);a.set(f.x+f.rx*p,f.y+dC,f.z+f.rz*p),i.setFromAxisAngle(s,C9(n,d)),r.compose(a,i,o),e.frames.setMatrixAt(l,r),e.glass.setMatrixAt(l,r)}),e.frames.instanceMatrix.needsUpdate=!0,e.glass.instanceMatrix.needsUpdate=!0}concourse(e,t,n,r,i){let a=this.track,o=r.s,s=C9(a,o),c=a.position(o),l=a.opposite(o),u=Math.hypot(l.x-c.x,l.z-c.z),d=a.groundAt(o),f=r.side===`L`?u/2+5.7:u/2+2.2,p=(c.x+l.x)/2,m=(c.z+l.z)/2,h={x:-Math.cos(s),z:Math.sin(s)},g={x:Math.sin(s),z:Math.cos(s)},_=(e,n,r,i,a,o,c=t)=>c.box(p+h.x*e+g.x*n,r,m+h.z*e+g.z*n,i,a,o,s,`none`),v=new K(a.line.color).getHex(),y=Math.min(i*1.3,84);if(this.blocked(o,y/2))return;let b=c.y-7.9,x=c.y-4.5;if(b-d>1.8){t.paint(0xd6d3cb,s6),_(0,0,b+.15,f*2,.3,y),_(0,0,x-.15,f*2+.3,.3,y+.3),t.paint(v,c6),_(0,0,x+.02,f*2+.34,.2,y+.34);for(let e of[-1,1]){t.paint(0xe8e6df,s6),_(e*(f-.08),0,b+.8,.16,1,y);for(let n=-y/2;n<=y/2+.1;n+=3)t.paint(9344669,l6),_(e*f,n,(b+x)/2+.2,.12,x-b-.4,.14);n.paint(9418444),_(e*(f-.06),0,(b+1.3+x-.3)/2,.04,x-b-1.6,y-.1,n)}for(let e of[-1,1])t.paint(0xd9d6ce,s6),_(0,e*(y/2-.1),(b+x)/2,f*2,x-b,.2);for(let e=-f+1.2;e<=f-1.2;e+=1.15)t.paint(0xb9bfc4,l6),_(e,4,b+.8,.22,1,1.4),t.paint(3066993,d6),_(e,3.3,b+1.34,.18,.05,.05);t.paint(v,c6),_(0,-10,b+.85,Math.min(f*1.4,8),1.1,1.2),t.paint(0xfff6e0,d6);for(let e of[-f/2,f/2])_(e,0,x-.32,.18,.04,y-4);t.paint(0xb6b0a4,s6);for(let e of[-y*.36,0,y*.36])for(let t of[-f+1,f-1])_(t,e,(b+d)/2,1,b-d,1)}let S=Math.max(0,b+.3-d);if(S>2){let r=S*1.75,i=Math.ceil(S/.18),a=(e,t,n)=>[p+h.x*e+g.x*t,n,m+h.z*e+g.z*t],o=(e,n,r,i,o,s)=>{let[c,l,u,d]=[a(e,r,i),a(n,r,i),a(n,o,s),a(e,o,s)];t.quad(...c,...l,...u,...d),t.quad(...d,...u,...l,...c)};for(let n of[-1,1]){let a=n*(f+2.4);for(let[c,l]of[[1,-y/2-r+4],[-1,y/2+r-4]]){for(let e=0;e<i;e++){let o=l+c*((e+.5)*r)/i,s=d+(e+1)*S/i;t.paint(e%2?0xa7a299:0xb5b0a6,s6),_(a-n*.55,o,s-.12,2,.24,r/i+.02)}let u=l+c*r,f=a+n*1.15;t.paint(4540493,l6),o(f-.5,f+.5,l,d+.05,u,b+.35),t.paint(1908257,c6);for(let e of[-.55,.55])o(f+e-.05,f+e+.05,l,d+.95,u,b+1.25);t.paint(v,c6),o(a-1.7,a+2.2,l,d+3,u,b+3.3);for(let e=0;e<=3;e++){let i=l+c*r*e/3,o=d+S*e/3;t.paint(9344669,l6);for(let e of[-1.65,2.15])_(a+n*e,i,o+1.5,.12,3,.12)}let y=new J(new np(1,1),this.logo),x=l-c*1.2;y.position.set(p+h.x*a+g.x*x,d+3.4,m+h.z*a+g.z*x),y.rotation.y=s+(c>0?Math.PI:0),e.add(y),t.paint(3816512,l6),_(a,x,d+1.5,.12,3,.12)}t.paint(0xd0ccc3,s6),_(n*(f+1.6),-y/2+4,b+.15,3.4,.3,3.4),_(n*(f+1.6),y/2-4,b+.15,3.4,.3,3.4)}t.paint(0x9aa1a8,l6),_(-f-2.2,8,d+(x-d)/2,2.1,x-d,.12),_(-f-2.2,10,d+(x-d)/2,2.1,x-d,.12),n.paint(9418444),_(-f-2.2,9,d+(x-d)/2,2,x-d,1.9,n)}let C=this.signMaterial(r,!1);for(let t of[-1,1]){let n=new J(new np(13,2.85),C);n.position.set(p+h.x*t*(f+.2),x+.25,m+h.z*t*(f+.2)),n.rotation.y=s-Math.PI/2*t,e.add(n)}}populate(e,t,n){let r=sb(t.index*977+13),i=t.side===`L`?-1:1,a=pC.test(t.name),o=this.track.cars/6,s=t.uc?0:Math.round((a?62:36)*o);for(let a=0;a<s;a++){let a=t.s+(r()-.5)*(n*2-6),o=i*(2.2+r()*2.4);e.add({s:a,lateral:o,model:r()<.55?0:1,state:`waiting`,targetS:a,targetLateral:o,delay:0,speed:1.1+r()*.6},fC[Math.floor(r()*fC.length)])}let c=this.track.opposite(t.s),l=this.track.position(t.s),u=Math.hypot(c.x-l.x,c.z-l.z);for(let i=0;i<(t.uc?0:Math.round(16*o));i++){let a=t.s+(r()-.5)*(n*2-10),o=2.3+r()*2.2,s=t.side===`L`?u+o:u-o;e.add({s:a,lateral:s,model:i%2,state:`waiting`,targetS:a,targetLateral:s,delay:0,speed:0},fC[Math.floor(r()*fC.length)])}}seatPassengers(e,t,n,r){if(t.uc)return;let i=this.track,a=sb(t.index*631+5),o=t.side===`L`?-1:1,s=r?5.27:4.62,c=[];for(let e of n)for(let n of[!1,!0]){let l=n?t.side===`L`?1:-1:o;for(let t of[-.55,0,.55]){if(a()>.28)continue;let o=v9(i,e+t+(r?.3:0),n),u=Math.atan2(-o.rx*l,-o.rz*l);c.push([S9(o.x+o.rx*l*s,o.y+dC,o.z+o.rz*l*s,u),a()<.5?0:1])}}let l=[this.assets.props.person_sit_a,this.assets.props.person_sit_b],u=new K;l.forEach((t,n)=>{let r=c.filter(([,e])=>e===n).map(([e])=>e);if(r.length)for(let n of t){let t=new _l(n.geometry,y6(),r.length);r.forEach((e,r)=>{t.setMatrixAt(r,e),n.tint&&t.setColorAt(r,u.set(fC[Math.floor(a()*fC.length)]))}),t.computeBoundingSphere(),e.add(t)}})}dispose(){for(let e of[...this.signs.values(),...this.adverts.values(),this.logo])e.map?.dispose(),e.dispose();this.glass.dispose(),this.concrete.dispose();for(let e of this.parts.values()){e.solid?.dispose();for(let t of e.rest)t.geometry.dispose()}}},gC=[0xc0392b,3049153,0xf1c40f,2600544,9323693,0xecf0f1,3426654,0xe67e22,1482885,0xd35480,0xaed6f1,0xf5cba7,8070172],_C=class{group=new sa;meshes;walkers=[];capacity;matrix=new G;quaternion=new dr;position=new H;one=new H(1,1,1);up=new H(0,1,0);counts=[0,0];sphere=new rs(new H,5);time=0;constructor(e,t){this.capacity=t,this.meshes=[e.props.person_a,e.props.person_b].map(([e])=>{let n=new _l(e.geometry,e.material,t);return n.setColorAt(0,new K(1,1,1)),n.count=0,n.frustumCulled=!1,this.group.add(n),n})}setRoads(e,t,n,r){let i=sb(r+91),a=e=>{let r=Math.floor(e.points.length/6)*3;return(e.distance??100)+Math.hypot(e.points[r]-t,e.points[r+2]-n)*.6},o=e.filter(e=>!e.level&&e.length>20).sort((e,t)=>a(e)-a(t)),s=[];for(let e of o){if(s.length>=this.capacity)break;let t=Math.floor(e.length/(e.c<=3?16:24)+i()),n=vC(e);for(let r=0;r<t&&s.length<this.capacity;r++){let t=(i()<.5?-1:1)*(e.width/2+(e.c<=3?.5+i()*1.4:-.45)),r=new K(gC[Math.floor(i()*gC.length)]);s.push({road:e,cum:n,dist:i()*e.length,dir:i()<.5?1:-1,offset:t,speed:.8+i()*.7,model:i()<.55?0:1,seg:0,phase:i()*6,colour:r})}}this.walkers=s}update(e){this.time+=e,this.counts[0]=this.counts[1]=0;for(let t of this.walkers){let n=t.road.length;t.dist+=t.speed*t.dir*e,t.dist>n&&(t.dir=-1),t.dist<0&&(t.dir=1);let r=t.road.points,i=t.cum,a=Math.min(t.seg,i.length-2);for(;a>0&&i[a]>t.dist;)a--;for(;a<i.length-2&&i[a+1]<t.dist;)a++;t.seg=a;let o=(t.dist-i[a])/(i[a+1]-i[a]||1),s=r[a*3+3]-r[a*3],c=r[a*3+5]-r[a*3+2],l=Math.hypot(s,c)||1,u=r[a*3]+s*o-c/l*t.offset,d=r[a*3+2]+c*o+s/l*t.offset,f=this.time*t.speed*4.5+t.phase,p=r[a*3+1]+(r[a*3+4]-r[a*3+1])*o+(t.road.c<=3?.16:.02)+Math.abs(Math.sin(f))*.035;if(this.sphere.center.set(u,p,d),!o6.frustum.intersectsSphere(this.sphere))continue;this.quaternion.setFromAxisAngle(this.up,Math.atan2(s*t.dir,c*t.dir)+Math.sin(f)*.06),this.matrix.compose(this.position.set(u,p,d),this.quaternion,this.one);let m=this.counts[t.model]++;this.meshes[t.model].setMatrixAt(m,this.matrix),this.meshes[t.model].setColorAt(m,t.colour)}this.meshes.forEach((e,t)=>{e.count=this.counts[t],e.instanceMatrix.needsUpdate=!0,e.instanceColor.needsUpdate=!0})}dispose(){for(let e of this.meshes)e.dispose()}};function vC(e){let t=e.points,n=new Float32Array(t.length/3);for(let e=1;e<n.length;e++)n[e]=n[e-1]+Math.hypot(t[e*3]-t[e*3-3],t[e*3+2]-t[e*3-1]);return n}var yC={low:{name:`low`,pixelRatio:1,shadows:0,view:550,density:.6,vehicles:45,bloom:!1,near:45,mid:110,trees:45,walkers:25},medium:{name:`medium`,pixelRatio:1.5,shadows:1024,view:850,density:.82,vehicles:100,bloom:!1,near:70,mid:170,trees:75,walkers:70},high:{name:`high`,pixelRatio:2,shadows:2048,view:1150,density:1,vehicles:200,bloom:!0,near:110,mid:260,trees:130,walkers:150}},bC=4,xC=28,SC=2400,CC=class{group=new sa;city;structures;stations;traffic;walkers;skyline;scheduler=new sC;chunks=new Map;stationViews=new Map;list=[];chunkKeys;stationKeys;trafficKey=-1;here=new H;landmarks=new sa;waiting=!1;disposed=!1;ready=!1;calls=0;queued=0;s=0;track;quality;assets;constructor(e,t,n){this.track=e,this.quality=n,this.assets=t,this.chunkKeys=Array.from({length:Math.floor(e.length/200)+1},(e,t)=>`c${t}`),this.stationKeys=e.stations.map(e=>`s${e.index}`),this.city=new bS(e,e.line,t,{radius:Math.min(420,n.view*.55),near:n.near,mid:n.mid,trees:n.trees,density:n.density}),this.structures=new rS(e,t),this.stations=new hC(e,t,this.city.style,(e,t)=>this.city.flyoverNear(e,t)),this.traffic=new uS(t,this.city.style,n.vehicles),this.walkers=new _C(t,n.walkers),this.skyline=new uC(e,n.view,this.city.style),this.group.add(this.traffic.group,this.walkers.group,this.skyline.group,this.landmarks,this.city.areas),this.placeLandmarks()}placeLandmarks(){let e=this.track.line.landmarks??[];e.length&&(this.waiting=!0,((nC??=new cx().loadAsync(`models/landmarks.glb`).then(e=>new Map(e.scene.children.map(e=>[e.name,{node:e,box:new io().setFromObject(e)}])))).catch(()=>nC=void 0),nC).then(t=>{if(this.disposed)return;let n=e.flatMap(e=>{let n=t.get(e.id);return n?[{...e,model:n,y:this.city.exclude(e.x,e.z,e.heading,n.box)}]:[]});this.queue(`landmarks`,-1,this.buildLandmarks(n))}).catch(e=>console.warn(`Landmarks unavailable`,e)).finally(()=>this.waiting=!1))}*buildLandmarks(e){for(let t of e){let e=new J(oC(t.id,t.model),aC());e.position.set(t.x,t.y,t.z),e.userData.home=e.position.clone(),e.rotation.y=t.heading,e.updateMatrix(),e.matrixAutoUpdate=!1,e.castShadow=!0,e.receiveShadow=!0,this.landmarks.add(e),yield}}wanted(e,t){let n=Math.max(0,Math.floor((e-140-t)/200)),r=Math.min(this.chunkKeys.length-1,Math.floor((e+this.quality.view*.85)/200)),i=this.list;i.length=0;for(let e=n;e<=r;e++)i.push(e);return i}queue(e,t,n){this.scheduler.add(e,t,n),this.queued++}*buildChunk(e,t){yield*this.structures.build(t,e*200,(e+1)*200),yield*this.city.build(e,t)}*buildStation(e){let t=yield*this.stations.build(e);this.stationViews.set(e.index,t),this.group.add(t.group)}stream(e,t,n=0){this.s=e;let r=this.wanted(e,n);if(this.waiting)return r.length+1;for(let[e,t]of this.chunks)r.includes(e)||(this.scheduler.cancel(this.chunkKeys[e]),this.group.remove(t),wC(t),this.chunks.delete(e));let i=e/200;for(let e of r){let t=this.chunkKeys[e],n=Math.abs(e+.5-i)+(e+1<i?1.5:0);if(this.chunks.has(e))this.scheduler.prioritise(t,n);else{let r=new sa;this.chunks.set(e,r),this.group.add(r),this.queue(t,n,this.buildChunk(e,r))}}for(let t of this.track.stations){let r=t.s-e,i=r>-400-n&&r<this.quality.view*.85,a=this.stationKeys[t.index],o=this.stationViews.get(t.index);i&&!o&&!this.scheduler.has(a)?this.queue(a,Math.max(0,Math.abs(r)/200-.6),this.buildStation(t)):i||(this.scheduler.cancel(a),o&&(this.group.remove(o.group),o.dispose(),this.stationViews.delete(t.index)))}this.scheduler.run(this.ready?bC*Math.max(1,t):xC);let a=this.scheduler.size;a||(this.ready=!0);let o=this.track.position(e,0,0,this.here);this.city.showAreas(o.x,o.z,this.quality.view);let s=(r[0]??0)*1e5+r.length;if(s!==this.trafficKey&&!r.some(e=>this.scheduler.has(this.chunkKeys[e]))){this.trafficKey=s;let e=[];for(let t of r)e.push(...this.city.chunkRoads.get(t)??[]);this.traffic.setRoads(e,o.x,o.z,r[0]??0),this.walkers.setRoads(e,o.x,o.z,r[0]??0)}return this.calls++,a?Math.ceil(a*this.calls/Math.max(1,this.queued-a)):0}station(e){return this.stationViews.get(e)}update(e,t){this.traffic.update(e),this.walkers.update(e);for(let[n,r]of this.stationViews)r.setSignal(t(n)),r.update(e,this.s),r.crowd.update(e);let n=a6.night.value,r=this.assets.materials.lightPool;r.opacity=n*.65,r.visible=n>.2,this.skyline.update(this.s);let i=this.track.position(this.s,0,0,this.here);for(let e of this.landmarks.children){let t=e.userData.home,n=Math.hypot(t.x-i.x,t.z-i.z);e.visible=n<SC;let r=Math.min(1,this.quality.view/Math.max(1,n));Math.abs(r-e.scale.x)<.001&&r===1||(e.position.copy(t).sub(i).multiplyScalar(r).add(i),e.scale.setScalar(r),e.updateMatrix())}}dispose(){this.disposed=!0,this.scheduler.clear();for(let e of this.chunks.values())wC(e);for(let e of this.stationViews.values())e.dispose();this.chunks.clear(),this.stationViews.clear(),this.city.dispose(),this.stations.dispose(),this.structures.dispose(),this.skyline.dispose(),this.traffic.dispose(),this.walkers.dispose(),this.group.removeFromParent()}};function wC(e){e.traverse(e=>{if(e.isInstancedMesh)e.dispose();else{let t=e.geometry;t&&!t.userData.shared&&t.dispose()}})}var TC={morning:27e3,noon:43200,evening:63720,night:77040},EC=()=>new Promise(e=>requestAnimationFrame(()=>e())),ew=class{renderer;camera=new ph(65,1,.25,2500);settings=function(){try{let e=JSON.parse(localStorage.getItem(T3)??`{}`);return{...E3,...e,muted:{...e.muted},bestScores:{...e.bestScores}}}catch{return structuredClone(E3)}}();audio=new w2;announcer=new w3;cameras=new ax;hud;menu;lines=new Map;networks=new Map;assets;run;paused=!1;busy=!1;last=performance.now();slow=0;pixelRatio=1;canvas;constructor(e,t){this.canvas=e,this.renderer=new l2({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.toneMapping=4,this.renderer.shadowMap.type=1,this.hud=new S8(t),this.menu=new nx(t,this.settings,{drive:e=>void this.startRun(e),watch:()=>void this.startRun({...this.menu.config,autopilot:!0,length:`full`},!1,!0),resume:()=>this.resume(),restart:()=>void this.afterRun(()=>this.startRun(this.run.config,!1,this.run.watch)),quit:()=>void this.afterRun(()=>this.toMenu()),returnTrip:()=>void this.afterRun(()=>this.returnTrip()),settingsChanged:()=>this.applySettings(),configChanged:e=>{this.settings.city=e.city,e6(this.settings)},unlockGold:()=>g3(),privacyOptions:()=>void d3(),network:e=>this.network(e),click:()=>{this.audio.start(),this.audio.click()}},r3),this.hud.onAction=(e,t)=>this.action(e,t),this.hud.onNotch=(e,t)=>this.setNotch(e,t),this.announcer.onSubtitle=e=>this.hud.subtitle(e),this.applySettings(),this.listen()}applySettings(){e6(this.settings),this.audio.setVolume(this.settings.volume),this.announcer.enabled=this.settings.announce,this.announcer.muted=this.settings.muted}async start(){this.menu.show(`loading`),this.resize();let[e,t]=await Promise.all([_7(e=>this.menu.progress(e*.6,`Loading trains and the city…`)),this.json(`data/index.json`)]);this.assets=e,this.menu.config.city=this.settings.city??`bengaluru`,this.menu.setData(t),await this.startRun(this.demoConfig(),!0),this.menu.show(`main`),u3().then(()=>{this.menu.screen===`main`&&f3(!0)}),this.renderer.setAnimationLoop(()=>this.frame())}demoConfig(){let e=[`morning`,`evening`,`evening`,`night`][Math.floor(Math.random()*4)],t=this.menu.city().lines.filter(e=>e.status!==`construction`),n=(t.length?t:this.menu.city().lines)[Math.floor(Math.random()*Math.max(1,t.length))],r=Math.floor(Math.random()*Math.max(1,n.stations.length-3));return{city:this.menu.config.city,lineId:n.id,direction:Math.random()<.5?`forward`:`reverse`,start:r,length:`full`,time:e,weather:`clear`,livery:`line`,autopilot:!0}}async json(e){let t=await fetch(e);if(!t.ok)throw Error(`Could not load ${e}`);return await t.json()}async line(e,t){let n=`${e}/${t}`,r=this.lines.get(n);return r||(r=await this.json(`data/${n}.json`),this.lines.size>=3&&this.lines.delete(this.lines.keys().next().value),this.lines.set(n,r)),r}async network(e){let t=this.networks.get(e);return t||this.networks.set(e,t=await this.json(`data/${e}/network.json`)),t}quality(){if(this.settings.quality!==`auto`)return yC[this.settings.quality];let e=matchMedia(`(pointer: coarse)`).matches||/Android|iPhone|iPad/.test(navigator.userAgent),t=navigator.hardwareConcurrency||4,n=navigator.deviceMemory??4;return!e&&t>=8?yC.high:t>=6&&n>=4?yC.medium:yC.low}async startRun(e,t=!1,n=!1){if(this.busy)return;this.busy=!0,this.announcer.stop(),this.hud.show(!1),t||(f3(!1),this.menu.show(`loading`),this.enterFullscreen()),this.disposeRun();let r=this.menu.city(e.city),i=await this.line(r.key,e.lineId),a=this.quality();this.pixelRatio=Math.min(window.devicePixelRatio,a.pixelRatio),this.renderer.setPixelRatio(this.pixelRatio),this.renderer.shadowMap.enabled=a.shadows>0;let o=new ga,s=new C7(this.renderer,o,a.shadows,a.view);s.set(e.time,e.weather),s.onThunder=()=>this.audio.thunder();let c=this.assets.materials;c.houses.emissiveIntensity=s.night*1.3,c.offices.emissiveIntensity=s.night*.9,c.shopSigns.emissiveIntensity=s.night*.7,this.hud.reset();let l=new p4(i,e.direction),u=l.stations.length-1,d=Math.min(e.start,u-1);if(t){let t=l.stations.slice(0,-3).filter(e=>l.structure(e.s+200)!==`tunnel`);t.length&&(d=t[e.start%t.length].index)}let f=e.length===`quick`?Math.min(d+4,u):u,p=function(e){let t=new Map;for(let n of e.lines)for(let[e]of n.stations){let r=T2(e),i=t.get(r)??[];i.some(e=>e.id===n.id)||i.push({id:n.id,name:n.name.replace(/\s*\(.*\)/,``)}),t.set(r,i)}for(let[e,n]of t)n.length<2&&t.delete(e);return t}(r),m=new u4(l,{startIndex:d,endIndex:f,weather:e.weather,startClock:TC[e.time],autopilot:t||n||e.autopilot,isHub:e=>p.has(T2(e))}),h=new CC(l,this.assets,a);o.add(h.group);let g=new g8(this.assets,e.livery===`gold`?`#d9ad35`:i.color,l);o.add(g.group);let _=1,v=0;for(;_>0;)_=h.stream(m.train.s,t?2:1,150),v++,this.menu.progress(.6+.38*v/(v+_),`Laying track and building the city…`),await EC();let y={config:e,demo:t,watch:n,city:r,changes:p,data:i,track:l,session:m,scene:o,env:s,world:h,train:g,quality:a,wipers:e.weather!==`clear`,camTimer:10};this.cameras.setMode(t||n?`chase`:`cab`),g.setCabView(this.cameras.mode===`cab`),g.place(l,m.train.s,0),a.bloom&&(y.composer=this.composer(o)),this.run=y,this.resize(),await this.renderer.compileAsync(o,this.camera).catch(()=>{}),this.busy=!1,this.paused=!1,this.last=performance.now(),t||(this.menu.show(`none`),this.hud.show(!0),this.audio.start(),this.audio.resume(),navigator.wakeLock?.request(`screen`).catch(()=>{}),n||this.hud.toast(e.autopilot?`Autopilot engaged — sit back`:`Close the doors once boarding is complete, then drive`,`info`))}composer(e){let t=this.renderer.getDrawingBufferSize(new V),n=new ni(t.x,t.y,{samples:4,type:ce}),r=new v2(this.renderer,n);return r.addPass(new x2(e,this.camera)),r.addPass(new C2(t,.35,.45,.92)),r.addPass(new b2),r}disposeRun(){let e=this.run;e&&(e.world.dispose(),e.composer?.dispose(),e.env.sun.shadow.map?.dispose(),e.scene.environment?.dispose(),this.run=void 0)}async toMenu(){this.audio.pause(),await this.startRun(this.demoConfig(),!0),this.menu.show(`main`),this.audio.resume(),f3(!0)}async returnTrip(){let e=this.run.config,t=e.direction===`forward`?`reverse`:`forward`,n=this.run.track.stations.length-1-this.run.session.endIndex;this.menu.config={...e,direction:t,start:Math.max(0,n)},await this.startRun(this.menu.config)}async afterRun(e){this.run?.session.phase===`finished`&&await h3(),await e()}pause(){!this.run||this.run.demo||this.paused||this.run.session.phase===`finished`||(this.paused=!0,this.audio.setHorn(!1),this.audio.pause(),this.announcer.stop(),this.hud.show(!1),this.menu.show(`pause`))}resume(){this.paused=!1,this.menu.show(`none`),this.hud.show(!0),this.audio.resume(),this.last=performance.now()}setNotch(e,t){let n=this.run?.session;n&&(n.autopilot&&(n.autopilot=!1,this.hud.toast(`Manual control`,`info`)),n.toggleEmergency(t),t||n.setNotch(e),this.audio.click())}stepNotch(e){let t=this.run?.session;if(!t)return;if(t.emergency)return this.setNotch(e>0?0:-1,e<0);let n=[...y8].reverse(),r=n.reduce((e,r,i)=>Math.abs(r-t.notch)<Math.abs(n[e]-t.notch)?i:e,4);this.setNotch(n[Math.max(0,Math.min(n.length-1,r+e))],!1)}action(e,t){let n=this.run;if(!n)return;let r=n.session;if(e===`horn`)return this.audio.setHorn(t);switch(this.audio.click(),e){case`openL`:case`openR`:return r.openDoors(e===`openL`?`L`:`R`);case`close`:return r.closeDoors();case`camera`:{n.watch=!1;let e=this.cameras.next();return n.train.setCabView(e===`cab`),this.hud.toast(`${e[0].toUpperCase()}${e.slice(1)} view`)}case`pause`:return this.pause();case`map`:return this.pause(),this.menu.open(`map`);case`reverser`:return r.setReverser(r.reverser>0?-1:1);case`wipers`:n.wipers=!n.wipers;return;case`autopilot`:return r.autopilot=!r.autopilot,r.autopilot||r.setNotch(0),this.hud.toast(r.autopilot?`Autopilot on`:`Manual control`)}}listen(){window.addEventListener(`resize`,()=>this.resize()),window.addEventListener(`keydown`,e=>{if(this.menu.screen!==`none`){e.key===`Escape`&&this.menu.back();return}if(e.repeat&&![`KeyW`,`KeyS`,`ArrowUp`,`ArrowDown`].includes(e.code))return;let t={KeyW:()=>this.stepNotch(1),ArrowUp:()=>this.stepNotch(1),KeyS:()=>this.stepNotch(-1),ArrowDown:()=>this.stepNotch(-1),KeyX:()=>this.setNotch(0,!1),Space:()=>this.setNotch(0,!this.run?.session.emergency),KeyQ:()=>this.action(`openL`,!0),KeyE:()=>this.action(`openR`,!0),KeyC:()=>this.action(`close`,!0),KeyH:()=>this.action(`horn`,!0),KeyV:()=>this.action(`camera`,!0),KeyR:()=>this.action(`reverser`,!0),KeyL:()=>this.action(`wipers`,!0),KeyM:()=>this.action(`map`,!0),KeyT:()=>this.action(`autopilot`,!0),KeyP:()=>this.pause(),Escape:()=>this.pause()};t[e.code]&&(e.preventDefault(),t[e.code]())}),window.addEventListener(`keyup`,e=>e.code===`KeyH`&&this.audio.setHorn(!1));let e;this.canvas.addEventListener(`pointerdown`,t=>{this.canvas.setPointerCapture(t.pointerId),e={x:t.clientX,y:t.clientY,id:t.pointerId}}),this.canvas.addEventListener(`pointermove`,t=>{e?.id===t.pointerId&&(this.cameras.look(-(t.clientX-e.x)*.004,-(t.clientY-e.y)*.003),e={x:t.clientX,y:t.clientY,id:t.pointerId})});for(let t of[`pointerup`,`pointercancel`])this.canvas.addEventListener(t,()=>e=void 0);document.addEventListener(`visibilitychange`,()=>{document.hidden?(this.pause(),this.audio.pause()):this.paused||this.audio.resume()}),r3&&w.addListener(`backButton`,()=>{this.menu.screen===`none`?this.pause():this.menu.back()||w.exitApp()})}enterFullscreen(){r3||!matchMedia(`(pointer: coarse)`).matches||document.fullscreenElement||document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.(`landscape`)).catch(()=>{})}resize(){let e=window.innerWidth,t=window.innerHeight;this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.run?.composer?.setPixelRatio(this.pixelRatio),this.run?.composer?.setSize(e,t)}frame(){let e=performance.now(),t=Math.min(.1,(e-this.last)/1e3);this.last=e;let n=this.run;n&&!this.busy&&(this.paused||this.step(n,t),n.composer&&n.env.night>.4?n.composer.render():this.renderer.render(n.scene,this.camera),this.slow=t>.042?this.slow+t:Math.max(0,this.slow-t*2),this.slow>3&&this.pixelRatio>.75&&(this.slow=0,this.pixelRatio=Math.max(.75,this.pixelRatio-.25),this.renderer.setPixelRatio(this.pixelRatio),this.resize()))}step(e,t){let{session:n,track:r,world:i,train:a,env:o}=e;if(n.update(t),this.handle(e,n.events.splice(0)),this.run!==e)return;let s=n.renderS,c=n.train.v,l=r.curvature(s-r.trainLength/2,30),u=c*c*l;i.stream(s,1,this.cameras.mode===`cab`?0:150),a.place(r,s,u);let d=n.station,f=n.stopDistance,p=n.phase===`arrived`&&Math.abs(f)<=3,m=n.phase===`boarding`&&n.boardingProgress>=1,h=n.weather===`clear`?0:n.weather===`rain`?.6:1,g=n.terminus;if(a.update(t,{speed:c,permitted:n.permittedSpeed(),notch:n.notch,emergency:n.emergency,atp:n.atp,doorOpen:n.doorOpen,doorSide:n.doorSide,requestSide:p?d.side:null,passengers:n.passengers,nextName:d.name,nextKn:d.kn,destination:g.name,destinationKn:g.kn,distance:f,clock:n.clock,lineName:e.data.name,lineColor:e.data.color,wipers:e.wipers,rain:h,night:o.night}),i.update(t,e=>!(e===n.target&&[`boarding`,`closing`,`arrived`].includes(n.phase))),(e.demo||e.watch)&&(e.camTimer-=t,e.camTimer<=0)){e.camTimer=14;let t=e.demo?[`chase`,`trackside`,`aerial`]:[`chase`,`trackside`,`cab`,`window`,`platform`,`aerial`],n=t[(t.indexOf(this.cameras.mode)+1)%t.length];this.cameras.setMode(n),a.setCabView(n===`cab`)}if(this.cameras.update(t,this.camera,{track:r,train:a,front:s,speed:c,nextStation:n.target}),o.update(t,this.camera,this.cameras.focus),e.demo)return;this.audio.update({speed:c,effort:n.train.effort/(i4(n.passengers,r.cars)*e4.maxServiceBrake),lateral:Math.abs(u),rain:h,tunnel:r.structure(s-20)===`tunnel`,doorsOpen:n.doorOpen>.5,cab:this.cameras.mode===`cab`||this.cameras.mode===`window`},t);let _=n.phase===`running`||n.phase===`arrived`,v=_?n.clock+Math.max(0,f)/15-n.schedule[n.target]:n.clock-n.schedule[n.target],y=r.nextRestriction(s);this.hud.update(t,{lineName:e.data.name,lineColor:e.data.color,terminus:g.name,nextName:d.name,nextKn:d.kn,distance:f,late:n.phase===`boarding`&&n.target===n.startIndex?0:v,clock:d8(n.clock),score:n.score,speed:c,permitted:n.permittedSpeed(),limit:r.speedLimit(s),restriction:y&&y.distance<500&&y.limit<r.speedLimit(s)?y:null,gradient:r.gradient(s-r.trainLength/2)*n.reverser,passengers:n.passengers,notch:n.atp?-1:n.notch,emergency:n.emergency,reverser:n.reverser,doorSide:n.doorSide,doorOpen:n.doorOpen,doorsReady:p?d.side:m?`close`:null,wipers:e.wipers,raining:h>0,autopilot:n.autopilot,precision:_&&f<120&&f>-30?f:null,slipping:n.train.slipping})}handle(e,t){let{session:n}=e;for(let r of t)if(!(e.demo&&r.type!==`doors`&&r.type!==`finished`))switch(r.type){case`announce`:{let t=e.changes.get(T2(r.station.name))?.filter(t=>t.id!==e.data.id)??[],i=t.length?`the ${t.map(e=>e.name).join(` and the `)}`:void 0;this.announcer.announce(C3(r.key,r.station,{languages:e.city.languages,terminus:n.terminus,change:i}));break}case`message`:this.hud.toast(r.text,r.tone);break;case`chime`:this.audio.chime();break;case`doors`:e.demo||this.audio.doors(),r.open&&e.world.station(n.target)?.crowd.exchange(n.train.s,n.station.side,14);break;case`atpWarning`:this.audio.warning();break;case`atpBrake`:this.audio.atpBrake();break;case`result`:r.result.total>=85&&this.audio.success(),this.hud.toast(`${r.result.station}: ${r.result.total} points`,r.result.total>=70?`good`:`info`);break;case`finished`:e.demo?this.startRun(this.demoConfig(),!0):this.finish(e)}}finish(e){let t=e.session.score,n=`${e.city.key}/${e.data.id}`,r=this.settings.bestScores[n]??0;!e.config.autopilot&&!e.watch&&(this.settings.bestScores[n]=Math.max(r,t)),e6(this.settings),this.audio.success(),this.hud.show(!1),this.cameras.setMode(`chase`),e.train.setCabView(!1),this.menu.setResults(e.session.results,t,e.data.name,n,e.session.train),this.menu.show(`results`)}},tw=document.querySelector(`#view`),nw=document.querySelector(`#ui`),rw=e=>{nw.innerHTML=`<div class="screen solid"><div class="title"><h1>METRO DRIVE</h1><p></p></div></div>`,nw.querySelector(`p`).textContent=e};document.createElement(`canvas`).getContext(`webgl2`)?new ew(tw,nw).start().catch(e=>{console.error(e),rw(`Something went wrong while loading: ${e.message??e}`)}):rw(`This device or browser does not support WebGL 2, which the game needs. Try an up-to-date Chrome.`);export{o as n,S4 as t};