(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const ep=.22;function yr(n){return n.kind==="target"&&"practice"in n}const ru=new WeakMap,hg=1e-9,rs=100;function ai(n,t){if(yr(n))return n.practice;const e=ru.get(n);if(e)return e;const i={hp:t,maxHp:t};return ru.set(n,i),i}function ie(n){if(n)return yr(n)?n.practice:ru.get(n)}function dg(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;if(r===0)return n;const o=(e.x-n.x)*i+(e.z-n.z)*s,a=Math.max(0,Math.min(1,o/r));return{x:n.x+i*a,z:n.z+s*a}}function In(n,t){const e=n.shape==="circle"?n.center:dg(n.from,n.to,t.position),i=t.position.x-e.x,s=t.position.z-e.z,r=n.radius+t.radius+hg;return i*i+s*s<=r*r}function Cn(n,t,e,i,s=1){const r=i.state.entities.get(n.sourceId),o=r?.kind==="player",a=t.kind==="player";if(t.id===n.sourceId||o===a||o&&ie(r)?.hp===0)return;const c=ie(t),l=t.damageTakenMultiplier??1,u=l*s,h=n.stunSeconds??0,d=[n.area.radius,n.damage,l,s,u,h];if(!c||c.hp<=0||d.some(M=>!Number.isFinite(M)||M<0))return;let f=e.get(n.id);if(f?.has(t.id)||!In(n.area,t)||(f||(f=new Set,e.set(n.id,f)),f.add(t.id),u===0))return;let p=n.damage*u;const x=t.armor??0;if(x>0){p*=.85;const M=Math.min(x,p);t.armor=x-M,p-=M}const m=Math.min(c.hp,p);c.hp-=m,n.lift&&h>0&&c.hp>0&&t.kind!=="egg"&&t.kind!=="boss"&&(t.launch={start:i.state.timeSeconds,duration:n.lift});const g={type:"hit",attackId:n.id,sourceId:n.sourceId,targetId:t.id,damage:m,impact:x>0&&(r?.kind==="rift"||r?.kind==="charger"||r?.kind==="shooter")?"light":n.impact,stunSeconds:h};return i.emit(g),c.hp===0&&i.emit({type:"entity-defeated",entityId:t.id}),g}function Lc(n){return n.surface==="shutter"||n.surface==="nest"}function Dc(n,t){n.entities.delete(t.id),t.webId&&n.entities.delete(t.webId)}const fg=1e-4;function yh(n){return n.kind==="obstacle"}function en(n){return Fo(n).filter(t=>t.surface!=="silk")}function Fo(n){return[...n.entities.values()].filter(yh)}function qn(n,t,e){return{x:n.x+(t.x-n.x)*e,z:n.z+(t.z-n.z)*e}}function ou(n,t,e){const i=n.x**2+n.z**2-e**2;if(i<=0)return 0;const s=t.x**2+t.z**2,r=n.x*t.x+n.z*t.z,o=r**2-s*i;return s===0||r>=0||o<0?1/0:(-r-Math.sqrt(o))/s}function wd(n,t,e,i){let s=0,r=1;for(const[o,a,c]of[[n.x,t.x,e],[n.z,t.z,i]]){if(a===0){if(Math.abs(o)>c)return 1/0;continue}const l=(-c-o)/a,u=(c-o)/a;if(s=Math.max(s,Math.min(l,u)),r=Math.min(r,Math.max(l,u)),s>r)return 1/0}return s}function Cs(n,t,e,i){const s={x:n.x-i.position.x,z:n.z-i.position.z},r={x:t.x-n.x,z:t.z-n.z},o=i.halfExtents,a=o?s.x-Math.max(-o.x,Math.min(o.x,s.x)):s.x,c=o?s.z-Math.max(-o.z,Math.min(o.z,s.z)):s.z,l=(o?e:e+i.radius)**2,u=a**2+c**2-l,h=8*Number.EPSILON*Math.max(1,l);if(Math.abs(u)<=h&&a*r.x+c*r.z>0)return;let d;if(o){if(d=Math.min(wd(s,r,o.x+e,o.z),wd(s,r,o.x,o.z+e)),e>0)for(const f of[-o.x,o.x])for(const p of[-o.z,o.z])d=Math.min(d,ou({x:s.x-f,z:s.z-p},r,e))}else d=ou(s,r,e+i.radius);return d<=1?d:void 0}function vn(n,t,e,i){let s;for(const r of i){const o=Cs(n,t,e,r);o!==void 0&&(!s||o<s.fraction)&&(s={obstacle:r,fraction:o})}return s}function Pn(n,t,e,i){const s=vn(n,t,e,i);if(!s)return t;const r=Math.hypot(t.x-n.x,t.z-n.z);return r>0?qn(n,t,Math.max(0,s.fraction-fg/r)):n}const gn={grass:{name:"Nature",weapon:"Sylvaris",role:"Đấu sĩ roi gai",hp:90,mana:75,dmg:85,cr:5,cd:1.5,spd:125,haste:1.25},earth:{name:"Earth",weapon:"Titanheart",role:"Người đá tiên phong",hp:175,mana:0,dmg:125,cr:2,cd:1.5,spd:70,haste:.8},wind:{name:"Aero",weapon:"Skyreaver",role:"Xạ thủ cơ động",hp:75,mana:0,dmg:75,cr:4,cd:1.5,spd:150,haste:1.2},storm:{name:"Thunder",weapon:"Mijonia",role:"Đấu sĩ toàn diện",hp:100,mana:75,dmg:100,cr:2,cd:1.5,spd:100,haste:1},ice:{name:"Galacier",weapon:"Frostmaul",role:"Đấu sĩ đỡ đòn",hp:150,mana:75,dmg:150,cr:2,cd:1.5,spd:75,haste:.75},fire:{name:"Pyro",weapon:"Ignivar",role:"Pháp sư hiệu ứng",hp:75,mana:75,dmg:75,cr:2,cd:1.5,spd:100,haste:1}},mr={hp:["HP tối đa",1,500,1,""],armor:["Giáp tối đa",0,350,1,""],mana:["Mana tối đa",0,350,1,""],dmg:["DMG",5,500,1,"%"],cr:["CR",0,75,1,"%"],cd:["CD",1,5,.05,"×"],spd:["SPD",10,300,1,"%"],haste:["A.SPD",.25,2.5,.05,"×"]};function np(n){return{...gn[n],armor:n==="earth"?50:0,form:n,dash:2,chain:!1}}function Nc(n,t){return t==="armor"?n==="earth":t==="mana"?gn[n].mana>0:!0}function ip(n,t,e){if(!Number.isFinite(e)||!Nc(n.form,t))return n;const[,i,s,r]=mr[t],o=Number((Math.round(e/r)*r).toFixed(2));return{...n,[t]:Math.max(i,Math.min(t==="cr"||t==="haste"?s:1/0,o))}}function Xn(n,t,e=!1,i=Math.random){return n?t*n.dmg/100*(e&&i()*100<n.cr?n.cd:1):t}const Sh={dash:["Rare","Bước chớp","+1 lượt Dash · Tối đa 3"],chain:["Rare","Liên ảnh","Bỏ khoảng chờ giữa hai Dash"],hp:["Uncommon","Sinh lực","+25 HP hiện tại và tối đa"],armor:["Uncommon","Địa tầng","+15 Giáp tối đa"],mana:["Uncommon","Nguồn phép","+35 Mana tối đa"],dmg:["Common","Sức mạnh","+10% DMG"],cr:["Common","Chính xác","+3% CR"],cd:["Common","Đòn hiểm","+0,25 hệ số chí mạng"],spd:["Common","Nhanh nhẹn","+25% tốc độ di chuyển"],haste:["Common","Tốc kích","+0,25 tốc độ đánh thường"]},pg={hp:25,armor:15,mana:35,dmg:10,cr:3,cd:.25,spd:25,haste:.25};function mg(n,t){return t==="dash"?{...n,dash:3}:t==="chain"?{...n,chain:!0}:ip(n,t,n[t]+pg[t])}function gg(n=Math.random,t,e=5){const i=1+Math.floor(n()*e),s={hp:0,armor:0,mana:0};let r;function o(a){return a.splice(Math.floor(n()*a.length),1)[0]}return{rareShown:()=>r,offer(a,c){const l=["dmg","cd","spd"];a.cr<75&&l.push("cr"),a.haste<2.5&&l.push("haste"),s.hp<3&&l.push("hp");for(const h of["mana","armor"])Nc(a.form,h)&&s[h]<3&&l.push(h);const u=[];if(c===i&&!r){const h=[];a.dash<3&&t!=="dash"&&h.push("dash"),!a.chain&&t!=="chain"&&h.push("chain"),h.length&&(r=o(h),u.push(r))}for(;u.length<2;)u.push(o(l));for(const h of u)(h==="hp"||h==="mana"||h==="armor")&&s[h]++;return n()<.5?u:u.reverse()}}}const Ge={stepSeconds:1/60,maxFrameSeconds:.1},bh={speedMultiplier:.75,ticks:Math.round(1.5/Ge.stepSeconds)},gr={inner:2.4,outer:5.6},ce={halfWidth:13,halfDepth:10,spawn:{x:0,z:0}},es={...ce,halfWidth:17,halfDepth:13},lo={azimuth:{label:"Xoay",min:-180,max:180,initial:22,unit:"°"},elevation:{label:"Độ nghiêng",min:30,max:78,initial:55,unit:"°"},zoom:{label:"Thu phóng",min:75,max:150,initial:100,unit:"%"}},tc={zoom:1.5,portraitInset:.3,easeSeconds:.14},au={azimuth:lo.azimuth.initial,elevation:lo.elevation.initial,zoom:lo.zoom.initial};function oe(n,t,e){return{x:n.x+Math.sin(t)*e,z:n.z+Math.cos(t)*e}}function _o(n,t,e=0){const{halfWidth:i,halfDepth:s}=t.bounds??ce;return{x:Math.max(e-i,Math.min(i-e,n.x)),z:Math.max(e-s,Math.min(s-e,n.z))}}function sp(n){return n.kind==="boss"||n.kind==="rift"&&n.species==="warden"}function Ed(n,t,e){if(sp(t)||t.kind==="egg")return!1;const i=t.position,s=oe(i,e,3),r=_o(s,n,t.radius);return t.position=Pn(i,r,t.radius,en(n)),t.position!==r||s.x!==r.x||s.z!==r.z}function xg(n,t){if(!t)return null;let e=null,i=1/0;for(const s of n.entities.values()){if(s.kind==="player"||!ie(s)?.hp)continue;const r=s.position.x-t.position.x,o=s.position.z-t.position.z,a=r*r+o*o;a<i&&(i=a,e=s.position)}return e}function vg(n,t,e){const i=Math.hypot(n,t),s=Math.min(1,i/e),r=Math.max(0,(s-.12)/.88),o=r?s/i:0;return{right:n*o,down:t*o,strength:r}}function Mg(n,t){let e=!1;const i=c=>c instanceof Node&&n.contains(c);function s(c){e=t()&&Array.from(c.touches).some(l=>i(l.target))}function r(c){s(c),e&&c.touches.length>1&&c.cancelable&&c.preventDefault()}function o(c){t()&&(e||i(c.target))&&c.cancelable&&c.preventDefault()}const a={capture:!0,passive:!1};window.addEventListener("touchstart",r,a),window.addEventListener("touchmove",r,a),window.addEventListener("touchend",s,{capture:!0,passive:!0}),window.addEventListener("touchcancel",s,{capture:!0,passive:!0}),window.addEventListener("gesturestart",o,a),window.addEventListener("gesturechange",o,a)}function _g(n,t){const{pad:e,aim:i}=n.touch,s=e.querySelector('[data-pad="move"] span'),r=new Map;function o(c,l){const{left:u,top:h,width:d,height:f}=c.getBoundingClientRect(),p=d*.27,x=vg(l.clientX-u-d/2,l.clientY-h-f/2,p);s.style.transform=`translate(${x.right*p}px, ${x.down*p}px)`,t.move(x)}function a(c,l){const u=r.get(c);u===void 0||l&&u!==l.pointerId||(r.delete(c),delete c.dataset.down,c.hasPointerCapture(u)&&c.releasePointerCapture(u),c.dataset.pad==="move"?(s.style.transform="",t.move(null)):c.dataset.pad==="primary"&&t.release(l?.timeStamp??0,l?.type!=="pointerup"))}for(const c of e.querySelectorAll("button"))c.addEventListener("pointerdown",l=>{if(!(l.button!==0||e.hidden||n.isPaused())&&(l.preventDefault(),!r.has(c)))switch(c.setPointerCapture(l.pointerId),r.set(c,l.pointerId),c.dataset.down="",c.dataset.pad){case"move":o(c,l);break;case"primary":t.press(l.timeStamp);break;case"secondary":n.dispatch({type:"secondary",aim:i(!0)});break;case"dash":n.dispatch({type:"dash"});break}}),c.addEventListener("pointermove",l=>{c.dataset.pad==="move"&&r.get(c)===l.pointerId&&o(c,l)}),c.addEventListener("pointerup",l=>a(c,l)),c.addEventListener("pointercancel",l=>a(c,l)),c.addEventListener("lostpointercapture",l=>a(c,l));return()=>{for(const c of r.keys())a(c)}}const yo=.18,yg=new Set(["KeyW","KeyA","KeyS","KeyD"]);function Sg(n){const{canvas:t,dispatch:e,getAim:i,isPaused:s,canPressPrimary:r,screenToWorldDirection:o}=n,a=new Set;let c=null,l=!1,u=null;function h(){if(u){e({type:"move",direction:o(u.right,u.down),strength:u.strength});return}const p=Number(a.has("KeyD"))-Number(a.has("KeyA")),x=Number(a.has("KeyS"))-Number(a.has("KeyW"));e({type:"move",direction:o(p,x)})}function d(){c=null,l=!1}const f=_g(n,{move(p){u=p,h()},press(p){c!==null||!r()||(c=p,l=!0,e({type:"primary",phase:"pressed",aim:n.touch.aim()}))},release(p,x){if(!l||c===null)return;const m=(p-c)/1e3>=yo?"hold":"tap";d(),!s()&&e(x?{type:"primary",phase:"cancelled",aim:null}:{type:"primary",phase:"released",gesture:m,aim:n.touch.aim(!0)})}});return window.addEventListener("keydown",p=>{if(!(s()||p.altKey||p.ctrlKey||p.metaKey)&&!(p.target instanceof HTMLSelectElement)){if(yg.has(p.code)){if(p.repeat)return;a.add(p.code),h()}else if(p.code==="Space"){if(p.target instanceof HTMLElement&&p.target.closest("button, input, a, summary"))return;p.preventDefault(),p.repeat||e({type:"dash"})}}}),window.addEventListener("keyup",p=>{a.delete(p.code)&&h()}),t.addEventListener("mousedown",p=>{if(s())return;const x=i(p);p.button===0&&c===null&&r()?(c=p.timeStamp,e({type:"primary",phase:"pressed",aim:x})):p.button===2&&e({type:"secondary",aim:x})}),window.addEventListener("mouseup",p=>{if(p.button!==0||c===null||l)return;const x=(p.timeStamp-c)/1e3>=yo?"hold":"tap";if(d(),!s()){const m=p.target===t?i(x==="tap"?p:void 0):null;e({type:"primary",phase:"released",aim:m,gesture:x})}}),window.addEventListener("pointercancel",p=>{p.pointerType!=="mouse"||c===null||l||(d(),e({type:"primary",phase:"cancelled",aim:null}))}),{refreshMovement:h,cancelPrimary:d,cancelTouch:f,cancel(){a.clear(),d(),f()}}}const rp="mjolnir";function cu(n){const t=n.entities.get(rp);return t?.kind==="hammer"?t:void 0}function bg(n){for(const t of n.entities.values())if(t.kind==="electric-field")return t}const lu=.001,Re={maxEnergy:70,cost:35,range:8,speed:22,windupSpeed:2,damage:40,pathCore:.4,pathOuter:1.25,landingCore:.95,landingOuter:2.05,landingFlashSeconds:.42};function op({position:n,radius:t},e,i=ce){const s=i.halfWidth-t,r=i.halfDepth-t,o=Math.max(-s,Math.min(s,e.x))-n.x,a=Math.max(-r,Math.min(r,e.z))-n.z;return{x:o,z:a,distance:Math.hypot(o,a)}}function wg(n,t,e,i=ce){const{position:s,radius:r}=n,{x:o,z:a,distance:c}=op(n,t,i);if(!Number.isFinite(c)||c<lu)return null;const l=Math.min(1,Re.range/c),u={x:s.x+o*l,z:s.z+a*l},h=Pn(s,u,r,e),d=Math.hypot(h.x-s.x,h.z-s.z);return d<lu?null:{destination:h,distance:d,facing:Math.atan2(o,a)}}function wh(n,t,e,i=ce){if(n.energy<Re.cost)return{status:"no-energy",trajectory:null};if(!t||!(op(n,t,i).distance>=lu))return{status:"no-aim",trajectory:null};const s=wg(n,t,e,i);return s?{status:"ready",trajectory:s}:{status:"blocked",trajectory:null}}const Eh="188",Eg=0,Td=1,Tg=2,uo=1,Ag=2,eo=3,Ps=0,xn=1,fe=2,xr=0,ho=1,ec=2,Ad=3,Rd=4,Rg=5,lr=100,Cg=101,Pg=102,Ig=103,Lg=104,Dg=200,Ng=201,kg=202,Ug=203,ap=204,cp=205,zg=206,Fg=207,Og=208,Bg=209,Hg=210,Gg=211,Vg=212,Wg=213,qg=214,uu=0,hu=1,du=2,So=3,fu=4,pu=5,nc=6,mu=7,lp=0,Xg=1,$g=2,Li=0,up=1,hp=2,dp=3,fp=4,pp=5,mp=6,gp=7,xp=300,os=301,Is=302,Ua=303,za=304,gu=1e3,Ci=1001,xu=1002,He=1003,Jc=1004,Cd=1005,Sn=1006,Yg=1007,Sr=1008,An=1009,vp=1010,Mp=1011,bo=1012,Th=1013,di=1014,Rn=1015,fi=1016,Ah=1017,Rh=1018,br=1020,_p=35902,yp=35899,Sp=1021,bp=1022,ii=1023,Ni=1026,Ai=1027,Ch=1028,Ph=1029,Ls=1030,Ih=1031,Lh=1033,Fa=33776,Oa=33777,Ba=33778,Ha=33779,vu=35840,Mu=35841,_u=35842,yu=35843,Su=36196,bu=37492,wu=37496,Eu=37488,Tu=37489,ic=37490,Au=37491,Ru=37808,Cu=37809,Pu=37810,Iu=37811,Lu=37812,Du=37813,Nu=37814,ku=37815,Uu=37816,zu=37817,Fu=37818,Ou=37819,Bu=37820,Hu=37821,Gu=36492,Vu=36494,Wu=36495,qu=36283,Xu=36284,sc=36285,$u=36286,Zg=3200,Yu=0,Kg=1,Qi="",yn="srgb",rc="srgb-linear",oc="linear",Ae="srgb",Qc=7680,Jg=519,Qg=512,jg=513,t1=514,wp=515,e1=516,n1=517,Ep=518,Tp=519,Ap=35044,wo=35048,Pd="300 es",Wn=2e3,Eo=2001;function i1(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ac(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function s1(){const n=ac("canvas");return n.style.display="block",n}const Id={};function cc(...n){const t="THREE."+n.shift();console.log(t,...n)}function Rp(n){const t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ae(...n){n=Rp(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function ye(...n){n=Rp(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Pi(...n){const t=n.join(" ");t in Id||(Id[t]=!0,ae(...n))}function r1(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const o1={[uu]:uu,[du]:nc,[fu]:fu,[So]:pu,[hu]:hu,[nc]:du,[mu]:mu,[pu]:So};class Ns{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ld=1234567;const fo=Math.PI/180,To=180/Math.PI;function Fi(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]+"-"+an[t&255]+an[t>>8&255]+"-"+an[t>>16&15|64]+an[t>>24&255]+"-"+an[e&63|128]+an[e>>8&255]+"-"+an[e>>16&255]+an[e>>24&255]+an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]).toLowerCase()}function me(n,t,e){return Math.max(t,Math.min(e,n))}function Dh(n,t){return(n%t+t)%t}function a1(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function c1(n,t,e){return n!==t?(e-n)/(t-n):0}function po(n,t,e){return(1-e)*n+e*t}function l1(n,t,e,i){return po(n,t,1-Math.exp(-e*i))}function u1(n,t=1){return t-Math.abs(Dh(n,t*2)-t)}function h1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function d1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function f1(n,t){return n+Math.floor(Math.random()*(t-n+1))}function p1(n,t){return n+Math.random()*(t-n)}function m1(n){return n*(.5-Math.random())}function g1(n){n!==void 0&&(Ld=n);let t=Ld+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function x1(n){return n*fo}function v1(n){return n*To}function M1(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function _1(n){return Math.pow(2,Math.ceil(Math.log2(n)))}function lc(n){return Math.pow(2,Math.floor(Math.log2(n)))}function y1(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),u=o((t+i)/2),h=r((t-i)/2),d=o((t-i)/2),f=r((i-t)/2),p=o((i-t)/2);switch(s){case"XYX":n.set(a*u,c*h,c*d,a*l);break;case"YZY":n.set(c*d,a*u,c*h,a*l);break;case"ZXZ":n.set(c*h,c*d,a*u,a*l);break;case"XZX":n.set(a*u,c*p,c*f,a*l);break;case"YXY":n.set(c*f,a*u,c*p,a*l);break;case"ZYZ":n.set(c*p,c*f,a*u,a*l);break;default:ae("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function kc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nh(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;const e=kc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function kh(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;const e=kc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}const mn={DEG2RAD:fo,RAD2DEG:To,generateUUID:Fi,clamp:me,euclideanModulo:Dh,mapLinear:a1,inverseLerp:c1,lerp:po,damp:l1,pingpong:u1,smoothstep:h1,smootherstep:d1,randInt:f1,randFloat:p1,randFloatSpread:m1,seededRandom:g1,degToRad:x1,radToDeg:v1,isPowerOfTwo:M1,ceilPowerOfTwo:_1,floorPowerOfTwo:lc,setQuaternionFromProperEuler:y1,normalize:kh,denormalize:Nh},gd=class gd{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};gd.prototype.isVector2=!0;let Nt=gd;class ks{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],u=i[s+2],h=i[s+3],d=r[o+0],f=r[o+1],p=r[o+2],x=r[o+3];if(h!==x||c!==d||l!==f||u!==p){let m=c*d+l*f+u*p+h*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){const M=Math.acos(m),y=Math.sin(M);g=Math.sin(g*M)/y,a=Math.sin(a*M)/y,c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a}else{c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a;const M=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=M,l*=M,u*=M,h*=M}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],u=i[s+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+u*h+c*f-l*d,t[e+1]=c*p+u*d+l*h-a*f,t[e+2]=l*p+u*f+a*d-c*h,t[e+3]=u*p-a*h-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),u=a(s/2),h=a(r/2),d=c(i/2),f=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"YZX":this._x=d*u*h+l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h-d*f*p;break;case"XZY":this._x=d*u*h-l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h+d*f*p;break;default:ae("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],d=i+a+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(i>a&&i>h){const f=2*Math.sqrt(1+i-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-i-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+u)/f}else{const f=2*Math.sqrt(1+h-i-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(me(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=i*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-i*l,this._z=r*u+o*l+i*c-s*a,this._w=o*u-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){const l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const xd=class xd{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Dd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Dd.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),u=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+c*l+o*h-a*u,this.y=i+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return jc.copy(this).projectOnVector(t),this.sub(jc)}reflect(t){return this.sub(jc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};xd.prototype.isVector3=!0;let V=xd;const jc=new V,Dd=new ks,vd=class vd{constructor(t,e,i,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=i,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],u=i[4],h=i[7],d=i[2],f=i[5],p=i[8],x=s[0],m=s[3],g=s[6],M=s[1],y=s[4],_=s[7],T=s[2],w=s[5],v=s[8];return r[0]=o*x+a*M+c*T,r[3]=o*m+a*y+c*w,r[6]=o*g+a*_+c*v,r[1]=l*x+u*M+h*T,r[4]=l*m+u*y+h*w,r[7]=l*g+u*_+h*v,r[2]=d*x+f*M+p*T,r[5]=d*m+f*y+p*w,r[8]=d*g+f*_+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-i*r*u+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,d=a*c-u*r,f=l*r-o*c,p=e*h+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=h*x,t[1]=(s*l-u*i)*x,t[2]=(a*i-s*o)*x,t[3]=d*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=f*x,t[7]=(i*c-l*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Pi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(tl.makeScale(t,e)),this}rotate(t){return Pi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(tl.makeRotation(-t)),this}translate(t,e){return Pi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(tl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};vd.prototype.isMatrix3=!0;let he=vd;const tl=new he,Nd=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kd=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function S1(){const n={enabled:!0,workingColorSpace:rc,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ae&&(s.r=Di(s.r),s.g=Di(s.g),s.b=Di(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ae&&(s.r=vr(s.r),s.g=vr(s.g),s.b=vr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qi?oc:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[rc]:{primaries:t,whitePoint:i,transfer:oc,toXYZ:Nd,fromXYZ:kd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:yn},outputColorSpaceConfig:{drawingBufferColorSpace:yn}},[yn]:{primaries:t,whitePoint:i,transfer:Ae,toXYZ:Nd,fromXYZ:kd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:yn}}}),n}const Me=S1();function Di(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function vr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Bs;class b1{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Bs===void 0&&(Bs=ac("canvas")),Bs.width=t.width,Bs.height=t.height;const s=Bs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Bs}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ac("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Di(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Di(e[i]/255)*255):e[i]=Di(e[i]);return{data:e,width:t.width,height:t.height}}else return ae("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let w1=0;class Uh{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:w1++}),this.uuid=Fi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(el(s[o].image)):r.push(el(s[o]))}else r=el(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function el(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?b1.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ae("Texture: Unable to serialize Texture."),{})}let E1=0;const nl=new V;class ln extends Ns{constructor(t=ln.DEFAULT_IMAGE,e=ln.DEFAULT_MAPPING,i=Ci,s=Ci,r=Sn,o=Sr,a=ii,c=An,l=ln.DEFAULT_ANISOTROPY,u=Qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:E1++}),this.uuid=Fi(),this.name="",this.source=new Uh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Nt(0,0),this.repeat=new Nt(1,1),this.center=new Nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(nl).x}get height(){return this.source.getSize(nl).y}get depth(){return this.source.getSize(nl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){ae(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ae(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xp)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case gu:t.x=t.x-Math.floor(t.x);break;case Ci:t.x=t.x<0?0:1;break;case xu:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case gu:t.y=t.y-Math.floor(t.y);break;case Ci:t.y=t.y<0?0:1;break;case xu:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ln.DEFAULT_IMAGE=null;ln.DEFAULT_MAPPING=xp;ln.DEFAULT_ANISOTROPY=1;const Md=class Md{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=me(t.w,-1,1);this.w=2*Math.acos(e);const i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],u=c[4],h=c[8],d=c[1],f=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(l+1)/2,_=(f+1)/2,T=(g+1)/2,w=(u+d)/4,v=(h+x)/4,b=(p+m)/4;return y>_&&y>T?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=w/i,r=v/i):_>T?_<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),i=w/s,r=b/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=v/r,s=b/r),this.set(i,s,r,e),this}let M=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(M)<.001&&(M=1),this.x=(m-p)/M,this.y=(h-x)/M,this.z=(d-u)/M,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this.w=me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this.w=me(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Md.prototype.isVector4=!0;let Ne=Md;class T1 extends Ns{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Sn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ne(0,0,t,e),this.scissorTest=!1,this.viewport=new Ne(0,0,t,e),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new ln({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:Sn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){const a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=t,c.height=e,c.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Uh(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ci extends T1{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Cp extends ln{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=Ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class A1 extends ln{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=Ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const Ic=class Ic{constructor(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m)}set(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ic().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,s=1/Hs.setFromMatrixColumn(t,0).length(),r=1/Hs.setFromMatrixColumn(t,1).length(),o=1/Hs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=f+p*l,e[5]=d-x*l,e[9]=-a*c,e[2]=x-d*l,e[6]=p+f*l,e[10]=o*c}else if(t.order==="YXZ"){const d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d+x*a,e[4]=p*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=x+d*a,e[10]=o*c}else if(t.order==="ZXY"){const d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d-x*a,e[4]=-o*h,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=x-d*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=p*l-f,e[8]=d*l+x,e[1]=c*h,e[5]=x*l+d,e[9]=f*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){const d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=d*h+x,e[5]=o*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=a*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(R1,t,C1)}lookAt(t,e,i){const s=this.elements;return bn.subVectors(t,e),bn.lengthSq()===0&&(bn.z=1),bn.normalize(),Gi.crossVectors(i,bn),Gi.lengthSq()===0&&(Math.abs(i.z)===1?bn.x+=1e-4:bn.z+=1e-4,bn.normalize(),Gi.crossVectors(i,bn)),Gi.normalize(),$o.crossVectors(bn,Gi),s[0]=Gi.x,s[4]=$o.x,s[8]=bn.x,s[1]=Gi.y,s[5]=$o.y,s[9]=bn.y,s[2]=Gi.z,s[6]=$o.z,s[10]=bn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],u=i[1],h=i[5],d=i[9],f=i[13],p=i[2],x=i[6],m=i[10],g=i[14],M=i[3],y=i[7],_=i[11],T=i[15],w=s[0],v=s[4],b=s[8],C=s[12],E=s[1],S=s[5],A=s[9],R=s[13],I=s[2],L=s[6],z=s[10],F=s[14],H=s[3],q=s[7],Z=s[11],k=s[15];return r[0]=o*w+a*E+c*I+l*H,r[4]=o*v+a*S+c*L+l*q,r[8]=o*b+a*A+c*z+l*Z,r[12]=o*C+a*R+c*F+l*k,r[1]=u*w+h*E+d*I+f*H,r[5]=u*v+h*S+d*L+f*q,r[9]=u*b+h*A+d*z+f*Z,r[13]=u*C+h*R+d*F+f*k,r[2]=p*w+x*E+m*I+g*H,r[6]=p*v+x*S+m*L+g*q,r[10]=p*b+x*A+m*z+g*Z,r[14]=p*C+x*R+m*F+g*k,r[3]=M*w+y*E+_*I+T*H,r[7]=M*v+y*S+_*L+T*q,r[11]=M*b+y*A+_*z+T*Z,r[15]=M*C+y*R+_*F+T*k,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],m=t[11],g=t[15],M=c*f-l*d,y=a*f-l*h,_=a*d-c*h,T=o*f-l*u,w=o*d-c*u,v=o*h-a*u;return e*(x*M-m*y+g*_)-i*(p*M-m*T+g*w)+s*(p*y-x*T+g*v)-r*(p*_-x*w+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],u=t[10];return e*(o*u-a*l)-i*(r*u-a*c)+s*(r*l-o*c)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],m=t[14],g=t[15],M=e*a-i*o,y=e*c-s*o,_=e*l-r*o,T=i*c-s*a,w=i*l-r*a,v=s*l-r*c,b=u*x-h*p,C=u*m-d*p,E=u*g-f*p,S=h*m-d*x,A=h*g-f*x,R=d*g-f*m,I=M*R-y*A+_*S+T*E-w*C+v*b;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const L=1/I;return t[0]=(a*R-c*A+l*S)*L,t[1]=(s*A-i*R-r*S)*L,t[2]=(x*v-m*w+g*T)*L,t[3]=(d*w-h*v-f*T)*L,t[4]=(c*E-o*R-l*C)*L,t[5]=(e*R-s*E+r*C)*L,t[6]=(m*_-p*v-g*y)*L,t[7]=(u*v-d*_+f*y)*L,t[8]=(o*A-a*E+l*b)*L,t[9]=(i*E-e*A-r*b)*L,t[10]=(p*w-x*_+g*M)*L,t[11]=(h*_-u*w-f*M)*L,t[12]=(a*C-o*S-c*b)*L,t[13]=(e*S-i*C+s*b)*L,t[14]=(x*y-p*T-m*M)*L,t[15]=(u*T-h*y+d*M)*L,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+i,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,d=r*l,f=r*u,p=r*h,x=o*u,m=o*h,g=a*h,M=c*l,y=c*u,_=c*h,T=i.x,w=i.y,v=i.z;return s[0]=(1-(x+g))*T,s[1]=(f+_)*T,s[2]=(p-y)*T,s[3]=0,s[4]=(f-_)*w,s[5]=(1-(d+g))*w,s[6]=(m+M)*w,s[7]=0,s[8]=(p+y)*v,s[9]=(m-M)*v,s[10]=(1-(d+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=Hs.set(s[0],s[1],s[2]).length();const a=Hs.set(s[4],s[5],s[6]).length(),c=Hs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Fn.copy(this);const l=1/o,u=1/a,h=1/c;return Fn.elements[0]*=l,Fn.elements[1]*=l,Fn.elements[2]*=l,Fn.elements[4]*=u,Fn.elements[5]*=u,Fn.elements[6]*=u,Fn.elements[8]*=h,Fn.elements[9]*=h,Fn.elements[10]*=h,e.setFromRotationMatrix(Fn),i.x=o,i.y=a,i.z=c,this}makePerspective(t,e,i,s,r,o,a=Wn,c=!1){const l=this.elements,u=2*r/(e-t),h=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s);let p,x;if(c)p=r/(o-r),x=o*r/(o-r);else if(a===Wn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Eo)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Wn,c=!1){const l=this.elements,u=2/(e-t),h=2/(i-s),d=-(e+t)/(e-t),f=-(i+s)/(i-s);let p,x;if(c)p=1/(o-r),x=o/(o-r);else if(a===Wn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Eo)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Ic.prototype.isMatrix4=!0;let we=Ic;const Hs=new V,Fn=new we,R1=new V(0,0,0),C1=new V(1,1,1),Gi=new V,$o=new V,bn=new V,Ud=new we,zd=new ks;class ki{constructor(t=0,e=0,i=0,s=ki.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-me(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:ae("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Ud.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ud,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zd.setFromEuler(this),this.setFromQuaternion(zd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ki.DEFAULT_ORDER="XYZ";class zh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let P1=0;const Fd=new V,Gs=new ks,xi=new we,Yo=new V,Fr=new V,I1=new V,L1=new ks,Od=new V(1,0,0),Bd=new V(0,1,0),Hd=new V(0,0,1),Gd={type:"added"},D1={type:"removed"},Vs={type:"childadded",child:null},il={type:"childremoved",child:null};let sl=!0,rl=!0;class $e extends Ns{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:P1++}),this.uuid=Fi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=$e.DEFAULT_UP.clone();const t=new V,e=new ki,i=new ks,s=new V(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new we},normalMatrix:{value:new he}}),this.matrix=new we,this.matrixWorld=new we,this.matrixAutoUpdate=sl,this.matrixWorldAutoUpdate=rl,this.matrixWorldNeedsUpdate=!1,this.layers=new zh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.multiply(Gs),this}rotateOnWorldAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.premultiply(Gs),this}rotateX(t){return this.rotateOnAxis(Od,t)}rotateY(t){return this.rotateOnAxis(Bd,t)}rotateZ(t){return this.rotateOnAxis(Hd,t)}translateOnAxis(t,e){return Fd.copy(t).applyQuaternion(this.quaternion),this.position.add(Fd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Od,t)}translateY(t){return this.translateOnAxis(Bd,t)}translateZ(t){return this.translateOnAxis(Hd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(xi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Yo.copy(t):Yo.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xi.lookAt(Fr,Yo,this.up):xi.lookAt(Yo,Fr,this.up),this.quaternion.setFromRotationMatrix(xi),s&&(xi.extractRotation(s.matrixWorld),Gs.setFromRotationMatrix(xi),this.quaternion.premultiply(Gs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ye("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Gd),Vs.child=t,this.dispatchEvent(Vs),Vs.child=null):ye("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(D1),il.child=t,this.dispatchEvent(il),il.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),xi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),xi.multiply(t.parent.matrixWorld)),t.applyMatrix4(xi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Gd),Vs.child=t,this.dispatchEvent(Vs),Vs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,t,I1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,L1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){const c=[];for(const l in a){const u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Pi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),sl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Pi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),sl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Pi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),rl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Pi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),rl=t}}$e.DEFAULT_UP=new V(0,1,0);class Dt extends $e{constructor(){super(),this.isGroup=!0,this.type="Group"}}const N1={type:"move"};class ol{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;l.inputState.pinching&&d>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(N1)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Dt;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Pp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},On={h:0,s:0,l:0},ps={h:0,s:0,l:0};function al(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class $t{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=yn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Me.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Me.workingColorSpace){return this.r=t,this.g=e,this.b=i,Me.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Me.workingColorSpace){if(t=Dh(t,1),e=me(e,0,1),i=me(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=al(o,r,t+1/3),this.g=al(o,r,t),this.b=al(o,r,t-1/3)}return Me.colorSpaceToWorking(this,s),this}setStyle(t,e=yn){function i(r){r!==void 0&&parseFloat(r)<1&&ae("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ae("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ae("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=yn){const i=Pp[t.toLowerCase()];return i!==void 0?this.setHex(i,e):ae("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Di(t.r),this.g=Di(t.g),this.b=Di(t.b),this}copyLinearToSRGB(t){return this.r=vr(t.r),this.g=vr(t.g),this.b=vr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=yn){return Me.workingToColorSpace(cn.copy(this),t),Math.round(me(cn.r*255,0,255))*65536+Math.round(me(cn.g*255,0,255))*256+Math.round(me(cn.b*255,0,255))}getHexString(t=yn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Me.workingColorSpace){Me.workingToColorSpace(cn.copy(this),e);const i=cn.r,s=cn.g,r=cn.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const u=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=Me.workingColorSpace){return Me.workingToColorSpace(cn.copy(this),e),t.r=cn.r,t.g=cn.g,t.b=cn.b,t}getStyle(t=yn){Me.workingToColorSpace(cn.copy(this),t);const e=cn.r,i=cn.g,s=cn.b;return t!==yn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(On),this.setHSL(On.h+t,On.s+e,On.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(On),t.getHSL(ps),On.s===0&&(On.h=ps.h),ps.s===0&&(ps.h=On.h);const i=po(On.h,ps.h,e),s=po(On.s,ps.s,e),r=po(On.l,ps.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const cn=new $t;$t.NAMES=Pp;class Uc{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new $t(t),this.near=e,this.far=i}clone(){return new Uc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Zu extends $e{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ki,this.environmentIntensity=1,this.environmentRotation=new ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Bn=new V,vi=new V,cl=new V,Mi=new V,Ws=new V,qs=new V,Vd=new V,ll=new V,ul=new V,hl=new V,dl=new Ne,fl=new Ne,pl=new Ne;class Ri{constructor(t=new V,e=new V,i=new V){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Bn.subVectors(t,e),s.cross(Bn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Bn.subVectors(s,e),vi.subVectors(i,e),cl.subVectors(t,e);const o=Bn.dot(Bn),a=Bn.dot(vi),c=Bn.dot(cl),l=vi.dot(vi),u=vi.dot(cl),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(l*c-a*u)*d,p=(o*u-a*c)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Mi)===null?!1:Mi.x>=0&&Mi.y>=0&&Mi.x+Mi.y<=1}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,Mi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Mi.x),c.addScaledVector(o,Mi.y),c.addScaledVector(a,Mi.z),c)}static getInterpolatedAttribute(t,e,i,s,r,o){return dl.setScalar(0),fl.setScalar(0),pl.setScalar(0),dl.fromBufferAttribute(t,e),fl.fromBufferAttribute(t,i),pl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(dl,r.x),o.addScaledVector(fl,r.y),o.addScaledVector(pl,r.z),o}static isFrontFacing(t,e,i,s){return Bn.subVectors(i,e),vi.subVectors(t,e),Bn.cross(vi).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Bn.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),Bn.cross(vi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ri.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ri.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return Ri.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return Ri.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ri.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;Ws.subVectors(s,i),qs.subVectors(r,i),ll.subVectors(t,i);const c=Ws.dot(ll),l=qs.dot(ll);if(c<=0&&l<=0)return e.copy(i);ul.subVectors(t,s);const u=Ws.dot(ul),h=qs.dot(ul);if(u>=0&&h<=u)return e.copy(s);const d=c*h-u*l;if(d<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),e.copy(i).addScaledVector(Ws,o);hl.subVectors(t,r);const f=Ws.dot(hl),p=qs.dot(hl);if(p>=0&&f<=p)return e.copy(r);const x=f*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(i).addScaledVector(qs,a);const m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return Vd.subVectors(r,s),a=(h-u)/(h-u+(f-p)),e.copy(s).addScaledVector(Vd,a);const g=1/(m+x+d);return o=x*g,a=d*g,e.copy(i).addScaledVector(Ws,o).addScaledVector(qs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class pi{constructor(t=new V(1/0,1/0,1/0),e=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Hn):Hn.fromBufferAttribute(r,o),Hn.applyMatrix4(t.matrixWorld),this.expandByPoint(Hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Zo.copy(i.boundingBox)),Zo.applyMatrix4(t.matrixWorld),this.union(Zo)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Hn),Hn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Or),Ko.subVectors(this.max,Or),Xs.subVectors(t.a,Or),$s.subVectors(t.b,Or),Ys.subVectors(t.c,Or),!ml(k1,Xs,$s,Ys,Ko)))return!1;Vi.subVectors($s,Xs),Wi.subVectors(Ys,$s),ms.subVectors(Xs,Ys);let e=[0,-Vi.z,Vi.y,0,-Wi.z,Wi.y,0,-ms.z,ms.y,Vi.z,0,-Vi.x,Wi.z,0,-Wi.x,ms.z,0,-ms.x,-Vi.y,Vi.x,0,-Wi.y,Wi.x,0,-ms.y,ms.x,0];return ml(e,Xs,$s,Ys,Ko)?(Jo.crossVectors(Vi,Wi),e=[Jo.x,Jo.y,Jo.z],ml(e,Xs,$s,Ys,Ko)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(_i[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),_i[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),_i[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),_i[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),_i[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),_i[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),_i[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),_i[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(_i),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const _i=[new V,new V,new V,new V,new V,new V,new V,new V],Hn=new V,Zo=new pi,Xs=new V,$s=new V,Ys=new V,Vi=new V,Wi=new V,ms=new V,Or=new V,Ko=new V,Jo=new V,gs=new V,k1=[1,0,0,0,1,0,0,0,1];function ml(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){gs.fromArray(n,r);const a=s.x*Math.abs(gs.x)+s.y*Math.abs(gs.y)+s.z*Math.abs(gs.z),c=t.dot(gs),l=e.dot(gs),u=i.dot(gs);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}const Ve=new V,Qo=new Nt;let U1=0;class li extends Ns{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:U1++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ap,this.updateRanges=[],this.gpuType=Rn,this.version=0,this._normalizationScale=t!==void 0?kc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Qo.fromBufferAttribute(this,e),Qo.applyMatrix3(t),this.setXY(e,Qo.x,Qo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nh(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):kh(t,this.array)}}class Ip extends li{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Lp extends li{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Xt extends li{constructor(t,e,i){super(new Float32Array(t),e,i)}}const z1=new pi,Br=new V,gl=new V;class Us{constructor(t=new V,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):z1.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Br.subVectors(t,this.center);const e=Br.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Br,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(gl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Br.copy(t.center).add(gl)),this.expandByPoint(Br.copy(t.center).sub(gl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let F1=0;const Nn=new we,xl=new $e,Zs=new V,wn=new pi,Hr=new pi,Zn=new V,jo=new V,ta=new V;class ue extends Ns{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:F1++}),this.uuid=Fi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(i1(t)?Lp:Ip)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new he().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Nn.makeRotationFromQuaternion(t),this.applyMatrix4(Nn),this}rotateX(t){return Nn.makeRotationX(t),this.applyMatrix4(Nn),this}rotateY(t){return Nn.makeRotationY(t),this.applyMatrix4(Nn),this}rotateZ(t){return Nn.makeRotationZ(t),this.applyMatrix4(Nn),this}translate(t,e,i){return Nn.makeTranslation(t,e,i),this.applyMatrix4(Nn),this}scale(t,e,i){return Nn.makeScale(t,e,i),this.applyMatrix4(Nn),this}lookAt(t){return xl.lookAt(t),xl.updateMatrix(),this.applyMatrix4(xl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zs).negate(),this.translate(Zs.x,Zs.y,Zs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Xt(i,3))}else{const i=Math.min(t.length,e.count);for(let s=0;s<i;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ae("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(jo.addVectors(this.boundingBox.min,wn.min),ta.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(jo),this.boundingBox.expandByPoint(ta)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Us);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){const i=this.boundingSphere.center;if(wn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Hr.setFromBufferAttribute(a),this.morphTargetsRelative?(jo.addVectors(wn.min,Hr.min),ta.addVectors(wn.max,Hr.max),wn.expandByPoint(jo),wn.expandByPoint(ta)):(wn.expandByPoint(Hr.min),wn.expandByPoint(Hr.max))}wn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Zn.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Zn));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Zn.fromBufferAttribute(a,l),c&&(Zs.fromBufferAttribute(t,l),Zn.add(Zs)),s=Math.max(s,i.distanceToSquared(Zn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,s=e.normal,r=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new li(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));const a=[],c=[],l=new Uint8Array(i.count);for(let C=0;C<i.count;C++)a[C]=new V,c[C]=new V;const u=new V,h=new V,d=new V,f=new Nt,p=new Nt,x=new Nt,m=new V,g=new V;function M(C,E,S){l[C]=l[E]=l[S]=1,u.fromBufferAttribute(i,C),h.fromBufferAttribute(i,E),d.fromBufferAttribute(i,S),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,E),x.fromBufferAttribute(r,S),h.sub(u),d.sub(u),p.sub(f),x.sub(f);const A=1/(p.x*x.y-x.x*p.y);isFinite(A)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(A),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(A),a[C].add(m),a[E].add(m),a[S].add(m),c[C].add(g),c[E].add(g),c[S].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let C=0,E=y.length;C<E;++C){const S=y[C],A=S.start,R=S.count;for(let I=A,L=Math.min(t.count,A+R);I<L;I+=3)M(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const _=new V,T=new V,w=new V,v=new V;function b(C){w.fromBufferAttribute(s,C),v.copy(w);const E=a[C];_.copy(E),_.sub(w.multiplyScalar(w.dot(E))).normalize(),_.lengthSq()===0&&(Math.abs(v.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(v,_).normalize()),T.crossVectors(v,E);const A=T.dot(c[C])<0?-1:1;o.setXYZW(C,_.x,_.y,_.z,A)}for(let C=0,E=i.count;C<E;++C)l[C]&&b(C);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new li(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const s=new V,r=new V,o=new V,a=new V,c=new V,l=new V,u=new V,h=new V;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(i,p),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,m),a.add(u),c.add(u),l.add(u),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Zn.fromBufferAttribute(t,e),Zn.normalize(),t.setXYZ(e,Zn.x,Zn.y,Zn.z)}toNonIndexed(){function t(a,c){const l=a.array,u=a.itemSize,h=a.normalized,d=new l.constructor(c.length*u);let f=0,p=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*u;for(let g=0;g<u;g++)d[p++]=l[f++]}return new li(d,u,h)}if(this.index===null)return ae("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ue,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){const d=l[u],f=t(d,i);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){const f=l[h];u.push(f.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const s=t.attributes;for(const l in s){const u=s[l];this.setAttribute(l,u.clone(e))}const r=t.morphAttributes;for(const l in r){const u=[],h=r[l];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,u=o.length;l<u;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class O1{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ap,this.updateRanges=[],this.version=0,this.uuid=Fi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Wd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Wd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function Wd(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Fi()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}const dn=new V;class uc{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?kc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix4(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.applyNormalMatrix(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.transformDirection(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){cc("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new li(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new uc(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){cc("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nh(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):kh(t,this.data.array)}}const vl=new V,B1=new V,H1=new he;class Ti{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=vl.subVectors(i,e).cross(B1.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const s=t.delta(vl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||H1.getNormalMatrix(t),s=this.coplanarPoint(vl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let G1=0;class us extends Ns{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:G1++}),this.uuid=Fi(),this.name="",this.type="Material",this.blending=ho,this.side=Ps,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ap,this.blendDst=cp,this.blendEquation=lr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $t(0,0,0),this.blendAlpha=0,this.depthFunc=So,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Jg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qc,this.stencilZFail=Qc,this.stencilZPass=Qc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){ae(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ae(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new $t().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ti().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Nt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Nt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Fh extends us{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new $t(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ks;const Gr=new V,Js=new V,Qs=new V,js=new Nt,Vr=new Nt,Dp=new we,ea=new V,Wr=new V,na=new V,qd=new Nt,Ml=new Nt,Xd=new Nt;class Np extends $e{constructor(t=new Fh){if(super(),this.isSprite=!0,this.type="Sprite",Ks===void 0){Ks=new ue;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new O1(e,5);Ks.setIndex([0,1,2,0,2,3]),Ks.setAttribute("position",new uc(i,3,0,!1)),Ks.setAttribute("uv",new uc(i,2,3,!1))}this.geometry=Ks,this.material=t,this.center=new Nt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&ye('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Js.setFromMatrixScale(this.matrixWorld),Dp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Qs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Js.multiplyScalar(-Qs.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const o=this.center;ia(ea.set(-.5,-.5,0),Qs,o,Js,s,r),ia(Wr.set(.5,-.5,0),Qs,o,Js,s,r),ia(na.set(.5,.5,0),Qs,o,Js,s,r),qd.set(0,0),Ml.set(1,0),Xd.set(1,1);let a=t.ray.intersectTriangle(ea,Wr,na,!1,Gr);if(a===null&&(ia(Wr.set(-.5,.5,0),Qs,o,Js,s,r),Ml.set(0,1),a=t.ray.intersectTriangle(ea,na,Wr,!1,Gr),a===null))return;const c=t.ray.origin.distanceTo(Gr);c<t.near||c>t.far||e.push({distance:c,point:Gr.clone(),uv:Ri.getInterpolation(Gr,ea,Wr,na,qd,Ml,Xd,new Nt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}}function ia(n,t,e,i,s,r){js.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(Vr.x=r*js.x-s*js.y,Vr.y=s*js.x+r*js.y):Vr.copy(js),n.copy(t),n.x+=Vr.x,n.y+=Vr.y,n.applyMatrix4(Dp)}const yi=new V,_l=new V,sa=new V,ra=new V;class zc{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,yi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=yi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(yi.copy(this.origin).addScaledVector(this.direction,e),yi.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){_l.copy(t).add(e).multiplyScalar(.5),sa.copy(e).sub(t).normalize(),ra.copy(this.origin).sub(_l);const r=t.distanceTo(e)*.5,o=-this.direction.dot(sa),a=ra.dot(this.direction),c=-ra.dot(sa),l=ra.lengthSq(),u=Math.abs(1-o*o);let h,d,f,p;if(u>0)if(h=o*c-a,d=o*a-c,p=r*u,h>=0)if(d>=-p)if(d<=p){const x=1/u;h*=x,d*=x,f=h*(h+o*d+2*a)+d*(o*h+d+2*c)+l}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l):d<=p?(h=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(_l).addScaledVector(sa,d),f}intersectSphere(t,e){if(t.radius<0)return null;yi.subVectors(t.center,this.origin);const i=yi.dot(this.direction),s=yi.dot(yi)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(i=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(i=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-d.z)*h,c=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,c=(t.min.z-d.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,yi)!==null}intersectTriangle(t,e,i,s,r){const o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,h=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=i.x-o.x,M=i.y-o.y,y=i.z-o.z,_=Math.abs(c),T=Math.abs(l),w=Math.abs(u);let v,b,C,E,S,A,R,I,L,z,F,H;if(_>=T&&_>=w?(C=c,A=h,L=p,H=g,c>=0?(v=l,b=u,E=d,S=f,R=x,I=m,z=M,F=y):(v=u,b=l,E=f,S=d,R=m,I=x,z=y,F=M)):T>=w?(C=l,A=d,L=x,H=M,l>=0?(v=u,b=c,E=f,S=h,R=m,I=p,z=y,F=g):(v=c,b=u,E=h,S=f,R=p,I=m,z=g,F=y)):(C=u,A=f,L=m,H=y,u>=0?(v=c,b=l,E=h,S=d,R=p,I=x,z=g,F=M):(v=l,b=c,E=d,S=h,R=x,I=p,z=M,F=g)),C===0)return null;const q=v/C,Z=b/C,k=1/C,O=E-q*A,B=S-Z*A,G=R-q*L,$=I-Z*L,K=z-q*H,nt=F-Z*H,J=K*$-nt*G,tt=O*nt-B*K,ft=G*B-$*O;if(s){if(J<0||tt<0||ft<0)return null}else if((J<0||tt<0||ft<0)&&(J>0||tt>0||ft>0))return null;const ot=J+tt+ft;if(ot===0)return null;const D=k*(J*A+tt*L+ft*H);return(ot>0?D<0:D>0)?null:this.at(D/ot,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ot extends us{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=lp,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const $d=new we,xs=new zc,oa=new Us,Yd=new V,aa=new V,ca=new V,la=new V,Zd=new V,Kd=new V,Jd=new V,ua=new Nt,ha=new Nt,da=new Nt,yl=new Ne,fa=new Ne,Qd=new V,pa=new V;class Rt extends $e{constructor(t=new ue,e=new Ot){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){const s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;i.fromBufferAttribute(r,e);const c=this.morphTargetInfluences;if(o&&c){fa.setScalar(0);for(let l=0,u=o.length;l<u;l++){const h=c[l];h!==0&&(yl.fromBufferAttribute(o[l],e),a?fa.addScaledVector(yl,h):fa.addScaledVector(yl.sub(i),h))}i.add(fa)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),oa.copy(i.boundingSphere),oa.applyMatrix4(r),xs.copy(t.ray).recast(t.near),!(oa.containsPoint(xs.origin)===!1&&(xs.intersectSphere(oa,Yd)===null||xs.origin.distanceToSquared(Yd)>(t.far-t.near)**2))&&($d.copy(r).invert(),xs.copy(t.ray).applyMatrix4($d),!(i.boundingBox!==null&&xs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,xs)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),y=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let _=M,T=y;_<T;_+=3){const w=a.getX(_),v=a.getX(_+1),b=a.getX(_+2);s=ma(this,g,t,i,l,u,h,w,v,b),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=a.getX(m),y=a.getX(m+1),_=a.getX(m+2);s=ma(this,o,t,i,l,u,h,M,y,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),y=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let _=M,T=y;_<T;_+=3){const w=_,v=_+1,b=_+2;s=ma(this,g,t,i,l,u,h,w,v,b),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=m,y=m+1,_=m+2;s=ma(this,o,t,i,l,u,h,M,y,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function V1(n,t,e,i,s,r,o,a){let c;if(t.side===xn?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===Ps,a),c===null)return null;pa.copy(a),pa.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(pa);return l<e.near||l>e.far?null:{distance:l,point:pa.clone(),object:n}}function ma(n,t,e,i,s,r,o,a,c,l){n.getVertexAttribute("position",a,aa),n.getVertexAttribute("position",c,ca),n.getVertexAttribute("position",l,la);const u=V1(n,t,e,i,aa,ca,la,Qd);if(u){const h=new V;Ri.getBarycoord(Qd,aa,ca,la,h),s&&(n.getVertexAttribute("uv",a,ua),n.getVertexAttribute("uv",c,ha),n.getVertexAttribute("uv",l,da),u.uv=new Nt().addScaledVector(ua,h.x).addScaledVector(ha,h.y).addScaledVector(da,h.z)),r&&(n.getVertexAttribute("uv1",a,ua),n.getVertexAttribute("uv1",c,ha),n.getVertexAttribute("uv1",l,da),u.uv1=new Nt().addScaledVector(ua,h.x).addScaledVector(ha,h.y).addScaledVector(da,h.z)),o&&(n.getVertexAttribute("normal",a,Zd),n.getVertexAttribute("normal",c,Kd),n.getVertexAttribute("normal",l,Jd),u.normal=new V().addScaledVector(Zd,h.x).addScaledVector(Kd,h.y).addScaledVector(Jd,h.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new V,materialIndex:0};Ri.getNormal(aa,ca,la,d.normal),u.face=d,u.barycoord=h}return u}class kp extends ln{constructor(t=null,e=1,i=1,s,r,o,a,c,l=He,u=He,h,d){super(null,o,a,c,l,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class wr extends li{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const tr=new we,jd=new we,ga=[],tf=new pi,W1=new we,qr=new Rt,Xr=new Us;class hc extends Rt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new wr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,W1)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new pi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,tr),tf.copy(t.boundingBox).applyMatrix4(tr),this.boundingBox.union(tf)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Us),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,tr),Xr.copy(t.boundingSphere).applyMatrix4(tr),this.boundingSphere.union(Xr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){const i=this.matrixWorld,s=this.count;if(qr.geometry=this.geometry,qr.material=this.material,qr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xr.copy(this.boundingSphere),Xr.applyMatrix4(i),t.ray.intersectsSphere(Xr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,tr),jd.multiplyMatrices(i,tr),qr.matrixWorld=jd,qr.raycast(t,ga);for(let o=0,a=ga.length;o<a;o++){const c=ga[o];c.instanceId=r,c.object=this,e.push(c)}ga.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new wr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new kp(new Float32Array(s*this.count),s,this.count,Ch,Rn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<i.length;l++)o+=i[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const vs=new Us,q1=new Nt(.5,.5),xa=new V;class Ao{constructor(t=new Ti,e=new Ti,i=new Ti,s=new Ti,r=new Ti,o=new Ti){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Wn,i=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],x=r[9],m=r[10],g=r[11],M=r[12],y=r[13],_=r[14],T=r[15];if(s[0].setComponents(l-o,f-u,g-p,T-M).normalize(),s[1].setComponents(l+o,f+u,g+p,T+M).normalize(),s[2].setComponents(l+a,f+h,g+x,T+y).normalize(),s[3].setComponents(l-a,f-h,g-x,T-y).normalize(),i)s[4].setComponents(c,d,m,_).normalize(),s[5].setComponents(l-c,f-d,g-m,T-_).normalize();else if(s[4].setComponents(l-c,f-d,g-m,T-_).normalize(),e===Wn)s[5].setComponents(l+c,f+d,g+m,T+_).normalize();else if(e===Eo)s[5].setComponents(c,d,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),vs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),vs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(vs)}intersectsSprite(t){vs.center.set(0,0,0);const e=q1.distanceTo(t.center);return vs.radius=.7071067811865476+e,vs.applyMatrix4(t.matrixWorld),this.intersectsSphere(vs)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(xa.x=s.normal.x>0?t.max.x:t.min.x,xa.y=s.normal.y>0?t.max.y:t.min.y,xa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(xa)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const ef=new we;class Oh{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];ef.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Ao),i[s].setFromProjectionMatrix(ef,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ao),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new Oh().copy(this)}}class Bh extends us{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new $t(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const dc=new V,fc=new V,nf=new we,$r=new zc,va=new Us,Sl=new V,sf=new V;class Up extends $e{constructor(t=new ue,e=new Bh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)dc.fromBufferAttribute(e,s-1),fc.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=dc.distanceTo(fc);t.setAttribute("lineDistance",new Xt(i,1))}else ae("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),va.copy(i.boundingSphere),va.applyMatrix4(s),va.radius+=r,t.ray.intersectsSphere(va)===!1)return;nf.copy(s).invert(),$r.copy(t.ray).applyMatrix4(nf);const a=r/s.getMaxScaleOnAxis(),c=a*a,l=this.isLineSegments?2:1,u=i.index,d=i.attributes.position;if(u!==null){const f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){const g=u.getX(x),M=u.getX(x+1),y=Ma(this,t,$r,c,g,M,x);y&&e.push(y)}if(this.isLineLoop){const x=u.getX(p-1),m=u.getX(f),g=Ma(this,t,$r,c,x,m,p-1);g&&e.push(g)}}else{const f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){const g=Ma(this,t,$r,c,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){const x=Ma(this,t,$r,c,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ma(n,t,e,i,s,r,o){const a=n.geometry.attributes.position;if(dc.fromBufferAttribute(a,s),fc.fromBufferAttribute(a,r),e.distanceSqToSegment(dc,fc,Sl,sf)>i)return;Sl.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(Sl);if(!(l<t.near||l>t.far))return{distance:l,point:sf.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}const rf=new V,of=new V;class X1 extends Up{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)rf.fromBufferAttribute(e,s),of.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+rf.distanceTo(of);t.setAttribute("lineDistance",new Xt(i,1))}else ae("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class $1 extends Up{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class zp extends us{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $t(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const af=new we,Ku=new zc,_a=new Us,ya=new V;class Y1 extends $e{constructor(t=new ue,e=new zp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),_a.copy(i.boundingSphere),_a.applyMatrix4(s),_a.radius+=r,t.ray.intersectsSphere(_a)===!1)return;af.copy(s).invert(),Ku.copy(t.ray).applyMatrix4(af);const a=r/s.getMaxScaleOnAxis(),c=a*a,l=i.index,h=i.attributes.position;if(l!==null){const d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let p=d,x=f;p<x;p++){const m=l.getX(p);ya.fromBufferAttribute(h,m),cf(ya,m,c,s,t,e,this)}}else{const d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=d,x=f;p<x;p++)ya.fromBufferAttribute(h,p),cf(ya,p,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function cf(n,t,e,i,s,r,o){const a=Ku.distanceSqToPoint(n);if(a<e){const c=new V;Ku.closestPointToPoint(n,c),c.applyMatrix4(i);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class Fp extends ln{constructor(t=[],e=os,i,s,r,o,a,c,l,u){super(t,e,i,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Op extends ln{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Er extends ln{constructor(t,e,i=di,s,r,o,a=He,c=He,l,u=Ni,h=1){if(u!==Ni&&u!==Ai)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:h};super(d,s,r,o,a,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Uh(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class Bp extends Er{constructor(t,e=di,i=os,s,r,o=He,a=He,c,l=Ni){const u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,i,s,r,o,a,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Hp extends ln{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Fe extends ue{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],u=[],h=[];let d=0,f=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,s,o,2),p("x","z","y",1,-1,t,i,-e,s,o,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(u,3)),this.setAttribute("uv",new Xt(h,2));function p(x,m,g,M,y,_,T,w,v,b,C){const E=_/v,S=T/b,A=_/2,R=T/2,I=w/2,L=v+1,z=b+1;let F=0,H=0;const q=new V;for(let Z=0;Z<z;Z++){const k=Z*S-R;for(let O=0;O<L;O++){const B=O*E-A;q[x]=B*M,q[m]=k*y,q[g]=I,l.push(q.x,q.y,q.z),q[x]=0,q[m]=0,q[g]=w>0?1:-1,u.push(q.x,q.y,q.z),h.push(O/v),h.push(1-Z/b),F+=1}}for(let Z=0;Z<b;Z++)for(let k=0;k<v;k++){const O=d+k+L*Z,B=d+k+L*(Z+1),G=d+(k+1)+L*(Z+1),$=d+(k+1)+L*Z;c.push(O,B,$),c.push(B,G,$),H+=6}a.addGroup(f,H,C),f+=H,d+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Fe(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class Ui extends ue{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new V,u=new Nt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){const f=i+h/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[d]/t+1)/2,u.y=(o[d+1]/t+1)/2,c.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("normal",new Xt(a,3)),this.setAttribute("uv",new Xt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ui(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ce extends ue{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],d=[],f=[];let p=0;const x=[],m=i/2;let g=0;M(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new Xt(h,3)),this.setAttribute("normal",new Xt(d,3)),this.setAttribute("uv",new Xt(f,2));function M(){const _=new V,T=new V;let w=0;const v=(e-t)/i;for(let b=0;b<=r;b++){const C=[],E=b/r,S=E*(e-t)+t;for(let A=0;A<=s;A++){const R=A/s,I=R*c+a,L=Math.sin(I),z=Math.cos(I);T.x=S*L,T.y=-E*i+m,T.z=S*z,h.push(T.x,T.y,T.z),_.set(L,v,z).normalize(),d.push(_.x,_.y,_.z),f.push(R,1-E),C.push(p++)}x.push(C)}for(let b=0;b<s;b++)for(let C=0;C<r;C++){const E=x[C][b],S=x[C+1][b],A=x[C+1][b+1],R=x[C][b+1];(t>0||C!==0)&&(u.push(E,S,R),w+=3),(e>0||C!==r-1)&&(u.push(S,A,R),w+=3)}l.addGroup(g,w,0),g+=w}function y(_){const T=p,w=new Nt,v=new V;let b=0;const C=_===!0?t:e,E=_===!0?1:-1;for(let A=1;A<=s;A++)h.push(0,m*E,0),d.push(0,E,0),f.push(.5,.5),p++;const S=p;for(let A=0;A<=s;A++){const I=A/s*c+a,L=Math.cos(I),z=Math.sin(I);v.x=C*z,v.y=m*E,v.z=C*L,h.push(v.x,v.y,v.z),d.push(0,E,0),w.x=L*.5+.5,w.y=z*.5*E+.5,f.push(w.x,w.y),p++}for(let A=0;A<s;A++){const R=T+A,I=S+A;_===!0?u.push(I,I+1,R):u.push(I+1,I,R),b+=3}l.addGroup(g,b,_===!0?1:2),g+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ce(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class zs extends Ce{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new zs(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Oo extends ue{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};const r=[],o=[];a(s),l(i),u(),this.setAttribute("position",new Xt(r,3)),this.setAttribute("normal",new Xt(r.slice(),3)),this.setAttribute("uv",new Xt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const y=new V,_=new V,T=new V;for(let w=0;w<e.length;w+=3)f(e[w+0],y),f(e[w+1],_),f(e[w+2],T),c(y,_,T,M)}function c(M,y,_,T){const w=T+1,v=[];for(let b=0;b<=w;b++){v[b]=[];const C=M.clone().lerp(_,b/w),E=y.clone().lerp(_,b/w),S=w-b;for(let A=0;A<=S;A++)A===0&&b===w?v[b][A]=C:v[b][A]=C.clone().lerp(E,A/S)}for(let b=0;b<w;b++)for(let C=0;C<2*(w-b)-1;C++){const E=Math.floor(C/2);C%2===0?(d(v[b][E+1]),d(v[b+1][E]),d(v[b][E])):(d(v[b][E+1]),d(v[b+1][E+1]),d(v[b+1][E]))}}function l(M){const y=new V;for(let _=0;_<r.length;_+=3)y.x=r[_+0],y.y=r[_+1],y.z=r[_+2],y.normalize().multiplyScalar(M),r[_+0]=y.x,r[_+1]=y.y,r[_+2]=y.z}function u(){const M=new V;for(let y=0;y<r.length;y+=3){M.x=r[y+0],M.y=r[y+1],M.z=r[y+2];const _=m(M)/2/Math.PI+.5,T=g(M)/Math.PI+.5;o.push(_,1-T)}p(),h()}function h(){for(let M=0;M<o.length;M+=6){const y=o[M+0],_=o[M+2],T=o[M+4],w=Math.max(y,_,T),v=Math.min(y,_,T);w>.9&&v<.1&&(y<.2&&(o[M+0]+=1),_<.2&&(o[M+2]+=1),T<.2&&(o[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,y){const _=M*3;y.x=t[_+0],y.y=t[_+1],y.z=t[_+2]}function p(){const M=new V,y=new V,_=new V,T=new V,w=new Nt,v=new Nt,b=new Nt;for(let C=0,E=0;C<r.length;C+=9,E+=6){M.set(r[C+0],r[C+1],r[C+2]),y.set(r[C+3],r[C+4],r[C+5]),_.set(r[C+6],r[C+7],r[C+8]),w.set(o[E+0],o[E+1]),v.set(o[E+2],o[E+3]),b.set(o[E+4],o[E+5]),T.copy(M).add(y).add(_).divideScalar(3);const S=m(T);x(w,E+0,M,S),x(v,E+2,y,S),x(b,E+4,_,S)}}function x(M,y,_,T){T<0&&M.x===1&&(o[y]=M.x-1),_.x===0&&_.z===0&&(o[y]=T/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function g(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Oo(t.vertices,t.indices,t.radius,t.detail)}}class ni extends Oo{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ni(t.radius,t.detail)}}class mi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ae("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let s=0;const r=i.length;let o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const u=i[s],d=i[s+1]-u,f=(o-u)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new Nt:new V);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new V,s=[],r=[],o=[],a=new V,c=new we;for(let f=0;f<=t;f++){const p=f/t;s[f]=this.getTangentAt(p,new V)}r[0]=new V,o[0]=new V;let l=Number.MAX_VALUE;const u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=l&&(l=u,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),d<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(me(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(me(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Hh extends mi{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new Nt){const i=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*u-f*h+this.aX,l=d*h+f*u+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Z1 extends Hh{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Gh(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,h){let d=(o-r)/l-(a-r)/(l+u)+(a-o)/u,f=(a-o)/u-(c-o)/(u+h)+(c-a)/h;d*=u,f*=u,s(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return n+t*r+e*o+i*a}}}const lf=new V,uf=new V,bl=new Gh,wl=new Gh,El=new Gh;class pc extends mi{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new V){const i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(uf.subVectors(s[0],s[1]).add(s[0]),l=uf);const h=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(lf.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=lf),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),bl.initNonuniformCatmullRom(l.x,h.x,d.x,u.x,p,x,m),wl.initNonuniformCatmullRom(l.y,h.y,d.y,u.y,p,x,m),El.initNonuniformCatmullRom(l.z,h.z,d.z,u.z,p,x,m)}else this.curveType==="catmullrom"&&(bl.initCatmullRom(l.x,h.x,d.x,u.x,this.tension),wl.initCatmullRom(l.y,h.y,d.y,u.y,this.tension),El.initCatmullRom(l.z,h.z,d.z,u.z,this.tension));return i.set(bl.calc(c),wl.calc(c),El.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new V().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function hf(n,t,e,i,s){const r=(i-t)*.5,o=(s-e)*.5,a=n*n,c=n*a;return(2*e-2*i+r+o)*c+(-3*e+3*i-2*r-o)*a+r*n+e}function K1(n,t){const e=1-n;return e*e*t}function J1(n,t){return 2*(1-n)*n*t}function Q1(n,t){return n*n*t}function mo(n,t,e,i){return K1(n,t)+J1(n,e)+Q1(n,i)}function j1(n,t){const e=1-n;return e*e*e*t}function tx(n,t){const e=1-n;return 3*e*e*n*t}function ex(n,t){return 3*(1-n)*n*n*t}function nx(n,t){return n*n*n*t}function go(n,t,e,i,s){return j1(n,t)+tx(n,e)+ex(n,i)+nx(n,s)}class Gp extends mi{constructor(t=new Nt,e=new Nt,i=new Nt,s=new Nt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new Nt){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(go(t,s.x,r.x,o.x,a.x),go(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class ix extends mi{constructor(t=new V,e=new V,i=new V,s=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new V){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(go(t,s.x,r.x,o.x,a.x),go(t,s.y,r.y,o.y,a.y),go(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Vp extends mi{constructor(t=new Nt,e=new Nt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Nt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Nt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class sx extends mi{constructor(t=new V,e=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new V){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new V){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Wp extends mi{constructor(t=new Nt,e=new Nt,i=new Nt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Nt){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(mo(t,s.x,r.x,o.x),mo(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class qp extends mi{constructor(t=new V,e=new V,i=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new V){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(mo(t,s.x,r.x,o.x),mo(t,s.y,r.y,o.y),mo(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Xp extends mi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Nt){const i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(hf(a,c.x,l.x,u.x,h.x),hf(a,c.y,l.y,u.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new Nt().fromArray(s))}return this}}var mc=Object.freeze({__proto__:null,ArcCurve:Z1,CatmullRomCurve3:pc,CubicBezierCurve:Gp,CubicBezierCurve3:ix,EllipseCurve:Hh,LineCurve:Vp,LineCurve3:sx,QuadraticBezierCurve:Wp,QuadraticBezierCurve3:qp,SplineCurve:Xp});class rx extends mi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new mc[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const u=c[l];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new mc[s.type]().fromJSON(s))}return this.cacheLengths=null,this}}class Ju extends rx{constructor(t){super(),this.type="Path",this.currentPoint=new Nt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Vp(this.currentPoint.clone(),new Nt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new Wp(this.currentPoint.clone(),new Nt(t,e),new Nt(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,o){const a=new Gp(this.currentPoint.clone(),new Nt(t,e),new Nt(i,s),new Nt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Xp(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,i,s,r,o),this}absarc(t,e,i,s,r,o){return this.absellipse(t,e,i,i,s,r,o),this}ellipse(t,e,i,s,r,o,a,c){const l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,i,s,r,o,a,c),this}absellipse(t,e,i,s,r,o,a,c){const l=new Hh(t,e,i,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Un extends Ju{constructor(t){super(t),this.uuid=Fi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new Ju().fromJSON(s))}return this}}function ox(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=$p(n,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(i&&(r=hx(n,t,r,e)),n.length>80*e){a=n[0],c=n[1];let u=a,h=c;for(let d=e;d<s;d+=e){const f=n[d],p=n[d+1];f<a&&(a=f),p<c&&(c=p),f>u&&(u=f),p>h&&(h=p)}l=Math.max(u-a,h-c),l=l!==0?32767/l:0}return Ro(r,o,e,a,c,l,0),o}function $p(n,t,e,i,s){let r;if(s===Sx(n,t,e,i)>0)for(let o=t;o<e;o+=i)r=df(o/i|0,n[o],n[o+1],r);else for(let o=e-i;o>=t;o-=i)r=df(o/i|0,n[o],n[o+1],r);return r&&Tr(r,r.next)&&(Po(r),r=r.next),r}function Ds(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Tr(e,e.next)||ze(e.prev,e,e.next)===0)){if(Po(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Ro(n,t,e,i,s,r,o){if(!n)return;!o&&r&&gx(n,i,s,r);let a=n;for(;n.prev!==n.next;){const c=n.prev,l=n.next;if(r?cx(n,i,s,r):ax(n)){t.push(c.i,n.i,l.i),Po(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=lx(Ds(n),t),Ro(n,t,e,i,s,r,2)):o===2&&ux(n,t,e,i,s,r):Ro(Ds(n),t,e,i,s,r,1);break}}}function ax(n){const t=n.prev,e=n,i=n.next;if(ze(t,e,i)>=0)return!1;const s=t.x,r=e.x,o=i.x,a=t.y,c=e.y,l=i.y,u=Math.min(s,r,o),h=Math.min(a,c,l),d=Math.max(s,r,o),f=Math.max(a,c,l);let p=i.next;for(;p!==t;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&no(s,a,r,c,o,l,p.x,p.y)&&ze(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function cx(n,t,e,i){const s=n.prev,r=n,o=n.next;if(ze(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,u=s.y,h=r.y,d=o.y,f=Math.min(a,c,l),p=Math.min(u,h,d),x=Math.max(a,c,l),m=Math.max(u,h,d),g=Qu(f,p,t,e,i),M=Qu(x,m,t,e,i);let y=n.prevZ,_=n.nextZ;for(;y&&y.z>=g&&_&&_.z<=M;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&no(a,u,c,h,l,d,y.x,y.y)&&ze(y.prev,y,y.next)>=0||(y=y.prevZ,_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==o&&no(a,u,c,h,l,d,_.x,_.y)&&ze(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;y&&y.z>=g;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&no(a,u,c,h,l,d,y.x,y.y)&&ze(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;_&&_.z<=M;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==o&&no(a,u,c,h,l,d,_.x,_.y)&&ze(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function lx(n,t){let e=n;do{const i=e.prev,s=e.next.next;!Tr(i,s)&&Zp(i,e,e.next,s)&&Co(i,s)&&Co(s,i)&&(t.push(i.i,e.i,s.i),Po(e),Po(e.next),e=n=s),e=e.next}while(e!==n);return Ds(e)}function ux(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Mx(o,a)){let c=Kp(o,a);o=Ds(o,o.next),c=Ds(c,c.next),Ro(o,t,e,i,s,r,0),Ro(c,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function hx(n,t,e,i){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*i,c=r<o-1?t[r+1]*i:n.length,l=$p(n,a,c,i,!1);l===l.next&&(l.steiner=!0),s.push(vx(l))}s.sort(dx);for(let r=0;r<s.length;r++)e=fx(s[r],e);return e}function dx(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function fx(n,t){const e=px(n,t);if(!e)return t;const i=Kp(e,n);return Ds(i,i.next),Ds(e,e.next)}function px(n,t){let e=t;const i=n.x,s=n.y;let r=-1/0,o;if(Tr(n,e))return e;do{if(Tr(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const h=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=i&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===i))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,c=o.x,l=o.y;let u=1/0;e=o;do{if(i>=e.x&&e.x>=c&&i!==e.x&&Yp(s<l?i:r,s,c,l,s<l?r:i,s,e.x,e.y)){const h=Math.abs(s-e.y)/(i-e.x);Co(e,n)&&(h<u||h===u&&(e.x>o.x||e.x===o.x&&mx(o,e)))&&(o=e,u=h)}e=e.next}while(e!==a);return o}function mx(n,t){return ze(n.prev,n,t.prev)<0&&ze(t.next,n,n.next)<0}function gx(n,t,e,i){let s=n;do s.z===0&&(s.z=Qu(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,xx(s)}function xx(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let o=i,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,e*=2}while(t>1);return n}function Qu(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function vx(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Yp(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function no(n,t,e,i,s,r,o,a){return!(n===o&&t===a)&&Yp(n,t,e,i,s,r,o,a)}function Mx(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!_x(n,t)&&(Co(n,t)&&Co(t,n)&&yx(n,t)&&(ze(n.prev,n,t.prev)||ze(n,t.prev,t))||Tr(n,t)&&ze(n.prev,n,n.next)>0&&ze(t.prev,t,t.next)>0)}function ze(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Tr(n,t){return n.x===t.x&&n.y===t.y}function Zp(n,t,e,i){const s=ba(ze(n,t,e)),r=ba(ze(n,t,i)),o=ba(ze(e,i,n)),a=ba(ze(e,i,t));return!!(s!==r&&o!==a||s===0&&Sa(n,e,t)||r===0&&Sa(n,i,t)||o===0&&Sa(e,n,i)||a===0&&Sa(e,t,i))}function Sa(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function ba(n){return n>0?1:n<0?-1:0}function _x(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Zp(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Co(n,t){return ze(n.prev,n,n.next)<0?ze(n,t,n.next)>=0&&ze(n,n.prev,t)>=0:ze(n,t,n.prev)<0||ze(n,n.next,t)<0}function yx(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Kp(n,t){const e=ju(n.i,n.x,n.y),i=ju(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function df(n,t,e,i){const s=ju(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Po(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function ju(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Sx(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class bx{static triangulate(t,e,i=2){return ox(t,e,i)}}class Ii{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Ii.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];ff(t),pf(i,t);let o=t.length;e.forEach(ff);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,pf(i,e[c]);const a=bx.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function ff(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function pf(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class Ir extends ue{constructor(t=new Un([new Nt(.5,.5),new Nt(-.5,.5),new Nt(-.5,-.5),new Nt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new Xt(s,3)),this.setAttribute("uv",new Xt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:wx;let y,_=!1,T,w,v,b;if(g){y=g.getSpacedPoints(u),_=!0,d=!1;const j=g.isCatmullRomCurve3?g.closed:!1;T=g.computeFrenetFrames(u,j),w=new V,v=new V,b=new V}d||(m=0,f=0,p=0,x=0);const C=a.extractPoints(l);let E=C.shape;const S=C.holes;!Ii.isClockWise(E)&&(E=E.reverse());for(let j=0,Y=S.length;j<Y;j++){const W=S[j];Ii.isClockWise(W)&&(S[j]=W.reverse())}function R(j){const W=10000000000000001e-36;let dt=j[0];for(let et=1;et<=j.length;et++){const rt=et%j.length,at=j[rt],Mt=at.x-dt.x,Tt=at.y-dt.y,Ct=Mt*Mt+Tt*Tt,X=Math.max(Math.abs(at.x),Math.abs(at.y),Math.abs(dt.x),Math.abs(dt.y)),Kt=W*X*X;if(Ct<=Kt){j.splice(rt,1),et--;continue}dt=at}}R(E),S.forEach(R);const I=S.length,L=E;for(let j=0;j<I;j++){const Y=S[j];E=E.concat(Y)}function z(j,Y,W){return Y||ye("ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(Y,W)}const F=E.length;function H(j,Y,W){let dt,et,rt;const at=j.x-Y.x,Mt=j.y-Y.y,Tt=W.x-j.x,Ct=W.y-j.y,X=at*at+Mt*Mt,Kt=at*Ct-Mt*Tt;if(Math.abs(Kt)>Number.EPSILON){const lt=Math.sqrt(X),Pt=Math.sqrt(Tt*Tt+Ct*Ct),yt=Y.x-Mt/lt,mt=Y.y+at/lt,ut=W.x-Ct/Pt,ht=W.y+Tt/Pt,N=((ut-yt)*Ct-(ht-mt)*Tt)/(at*Ct-Mt*Tt);dt=yt+at*N-j.x,et=mt+Mt*N-j.y;const P=dt*dt+et*et;if(P<=2)return new Nt(dt,et);rt=Math.sqrt(P/2)}else{let lt=!1;at>Number.EPSILON?Tt>Number.EPSILON&&(lt=!0):at<-Number.EPSILON?Tt<-Number.EPSILON&&(lt=!0):Math.sign(Mt)===Math.sign(Ct)&&(lt=!0),lt?(dt=-Mt,et=at,rt=Math.sqrt(X)):(dt=at,et=Mt,rt=Math.sqrt(X/2))}return new Nt(dt/rt,et/rt)}const q=[];for(let j=0,Y=L.length,W=Y-1,dt=j+1;j<Y;j++,W++,dt++)W===Y&&(W=0),dt===Y&&(dt=0),q[j]=H(L[j],L[W],L[dt]);const Z=[];let k,O=q.concat();for(let j=0,Y=I;j<Y;j++){const W=S[j];k=[];for(let dt=0,et=W.length,rt=et-1,at=dt+1;dt<et;dt++,rt++,at++)rt===et&&(rt=0),at===et&&(at=0),k[dt]=H(W[dt],W[rt],W[at]);Z.push(k),O=O.concat(k)}let B;if(m===0)B=Ii.triangulateShape(L,S);else{const j=[],Y=[];for(let W=0;W<m;W++){const dt=W/m,et=f*Math.cos(dt*Math.PI/2),rt=p*Math.sin(dt*Math.PI/2)+x;for(let at=0,Mt=L.length;at<Mt;at++){const Tt=z(L[at],q[at],rt);tt(Tt.x,Tt.y,-et),dt===0&&j.push(Tt)}for(let at=0,Mt=I;at<Mt;at++){const Tt=S[at];k=Z[at];const Ct=[];for(let X=0,Kt=Tt.length;X<Kt;X++){const lt=z(Tt[X],k[X],rt);tt(lt.x,lt.y,-et),dt===0&&Ct.push(lt)}dt===0&&Y.push(Ct)}}B=Ii.triangulateShape(j,Y)}const G=B.length,$=p+x;for(let j=0;j<F;j++){const Y=d?z(E[j],O[j],$):E[j];_?(v.copy(T.normals[0]).multiplyScalar(Y.x),w.copy(T.binormals[0]).multiplyScalar(Y.y),b.copy(y[0]).add(v).add(w),tt(b.x,b.y,b.z)):tt(Y.x,Y.y,0)}for(let j=1;j<=u;j++)for(let Y=0;Y<F;Y++){const W=d?z(E[Y],O[Y],$):E[Y];_?(v.copy(T.normals[j]).multiplyScalar(W.x),w.copy(T.binormals[j]).multiplyScalar(W.y),b.copy(y[j]).add(v).add(w),tt(b.x,b.y,b.z)):tt(W.x,W.y,h/u*j)}for(let j=m-1;j>=0;j--){const Y=j/m,W=f*Math.cos(Y*Math.PI/2),dt=p*Math.sin(Y*Math.PI/2)+x;for(let et=0,rt=L.length;et<rt;et++){const at=z(L[et],q[et],dt);tt(at.x,at.y,h+W)}for(let et=0,rt=S.length;et<rt;et++){const at=S[et];k=Z[et];for(let Mt=0,Tt=at.length;Mt<Tt;Mt++){const Ct=z(at[Mt],k[Mt],dt);_?tt(Ct.x,Ct.y+y[u-1].y,y[u-1].x+W):tt(Ct.x,Ct.y,h+W)}}}K(),nt();function K(){const j=s.length/3;if(d){let Y=0,W=F*Y;for(let dt=0;dt<G;dt++){const et=B[dt];ft(et[2]+W,et[1]+W,et[0]+W)}Y=u+m*2,W=F*Y;for(let dt=0;dt<G;dt++){const et=B[dt];ft(et[0]+W,et[1]+W,et[2]+W)}}else{for(let Y=0;Y<G;Y++){const W=B[Y];ft(W[2],W[1],W[0])}for(let Y=0;Y<G;Y++){const W=B[Y];ft(W[0]+F*u,W[1]+F*u,W[2]+F*u)}}i.addGroup(j,s.length/3-j,0)}function nt(){const j=s.length/3;let Y=0;J(L,Y),Y+=L.length;for(let W=0,dt=S.length;W<dt;W++){const et=S[W];J(et,Y),Y+=et.length}i.addGroup(j,s.length/3-j,1)}function J(j,Y){let W=j.length;for(;--W>=0;){const dt=W;let et=W-1;et<0&&(et=j.length-1);for(let rt=0,at=u+m*2;rt<at;rt++){const Mt=F*rt,Tt=F*(rt+1),Ct=Y+dt+Mt,X=Y+et+Mt,Kt=Y+et+Tt,lt=Y+dt+Tt;ot(Ct,X,Kt,lt)}}}function tt(j,Y,W){c.push(j),c.push(Y),c.push(W)}function ft(j,Y,W){D(j),D(Y),D(W);const dt=s.length/3,et=M.generateTopUV(i,s,dt-3,dt-2,dt-1);it(et[0]),it(et[1]),it(et[2])}function ot(j,Y,W,dt){D(j),D(Y),D(dt),D(Y),D(W),D(dt);const et=s.length/3,rt=M.generateSideWallUV(i,s,et-6,et-3,et-2,et-1);it(rt[0]),it(rt[1]),it(rt[3]),it(rt[1]),it(rt[2]),it(rt[3])}function D(j){s.push(c[j*3+0]),s.push(c[j*3+1]),s.push(c[j*3+2])}function it(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return Ex(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new mc[s.type]().fromJSON(s)),new Ir(i,t.options)}}const wx={generateTopUV:function(n,t,e,i,s){const r=t[e*3],o=t[e*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],u=t[s*3+1];return[new Nt(r,o),new Nt(a,c),new Nt(l,u)]},generateSideWallUV:function(n,t,e,i,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[i*3],u=t[i*3+1],h=t[i*3+2],d=t[s*3],f=t[s*3+1],p=t[s*3+2],x=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new Nt(o,1-c),new Nt(l,1-h),new Nt(d,1-p),new Nt(x,1-g)]:[new Nt(a,1-c),new Nt(u,1-h),new Nt(f,1-p),new Nt(m,1-g)]}};function Ex(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class as extends Oo{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new as(t.radius,t.detail)}}class Ln extends Oo{constructor(t=1,e=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ln(t.radius,t.detail)}}class kn extends ue{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,u=c+1,h=t/a,d=e/c,f=[],p=[],x=[],m=[];for(let g=0;g<u;g++){const M=g*d-o;for(let y=0;y<l;y++){const _=y*h-r;p.push(_,-M,0),x.push(0,0,1),m.push(y/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let M=0;M<a;M++){const y=M+l*g,_=M+l*(g+1),T=M+1+l*(g+1),w=M+1+l*g;f.push(y,_,w),f.push(_,T,w)}this.setIndex(f),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new kn(t.width,t.height,t.widthSegments,t.heightSegments)}}class _e extends ue{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],u=[];let h=t;const d=(e-t)/s,f=new V,p=new Nt;for(let x=0;x<=s;x++){for(let m=0;m<=i;m++){const g=r+m/i*o;f.x=h*Math.cos(g),f.y=h*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,u.push(p.x,p.y)}h+=d}for(let x=0;x<s;x++){const m=x*(i+1);for(let g=0;g<i;g++){const M=g+m,y=M,_=M+i+1,T=M+i+2,w=M+1;a.push(y,_,w),a.push(_,T,w)}}this.setIndex(a),this.setAttribute("position",new Xt(c,3)),this.setAttribute("normal",new Xt(l,3)),this.setAttribute("uv",new Xt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Oi extends ue{constructor(t=new Un([new Nt(0,.5),new Nt(-.5,-.5),new Nt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let u=0;u<t.length;u++)l(t[u]),this.addGroup(a,c,u),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new Xt(s,3)),this.setAttribute("normal",new Xt(r,3)),this.setAttribute("uv",new Xt(o,2));function l(u){const h=s.length/3,d=u.extractPoints(e);let f=d.shape;const p=d.holes;Ii.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const M=p[m];Ii.isClockWise(M)===!0&&(p[m]=M.reverse())}const x=Ii.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const M=p[m];f=f.concat(M)}for(let m=0,g=f.length;m<g;m++){const M=f[m];s.push(M.x,M.y,0),r.push(0,0,1),o.push(M.x,M.y)}for(let m=0,g=x.length;m<g;m++){const M=x[m],y=M[0]+h,_=M[1]+h,T=M[2]+h;i.push(y,_,T),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Tx(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];i.push(o)}return new Oi(i,t.curveSegments)}}function Tx(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class hs extends ue{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const u=[],h=new V,d=new V,f=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const M=[],y=g/i,_=o+y*a,T=t*Math.cos(_),w=Math.sqrt(t*t-T*T);let v=0;g===0&&o===0?v=.5/e:g===i&&c===Math.PI&&(v=-.5/e);for(let b=0;b<=e;b++){const C=b/e,E=s+C*r;h.x=-w*Math.cos(E),h.y=T,h.z=w*Math.sin(E),p.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),m.push(C+v,1-y),M.push(l++)}u.push(M)}for(let g=0;g<i;g++)for(let M=0;M<e;M++){const y=u[g][M+1],_=u[g][M],T=u[g+1][M],w=u[g+1][M+1];(g!==0||o>0)&&f.push(y,_,w),(g!==i-1||c<Math.PI)&&f.push(_,T,w)}this.setIndex(f),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hs(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Vh extends ue{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);const c=[],l=[],u=[],h=[],d=new V,f=new V,p=new V;for(let x=0;x<=i;x++){const m=o+x/i*a;for(let g=0;g<=s;g++){const M=g/s*r;f.x=(t+e*Math.cos(m))*Math.cos(M),f.y=(t+e*Math.cos(m))*Math.sin(M),f.z=e*Math.sin(m),l.push(f.x,f.y,f.z),d.x=t*Math.cos(M),d.y=t*Math.sin(M),p.subVectors(f,d).normalize(),u.push(p.x,p.y,p.z),h.push(g/s),h.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=s;m++){const g=(s+1)*x+m-1,M=(s+1)*(x-1)+m-1,y=(s+1)*(x-1)+m,_=(s+1)*x+m;c.push(g,M,_),c.push(M,y,_)}this.setIndex(c),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(u,3)),this.setAttribute("uv",new Xt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vh(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Io extends ue{constructor(t=new qp(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new V,c=new V,l=new Nt;let u=new V;const h=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Xt(h,3)),this.setAttribute("normal",new Xt(d,3)),this.setAttribute("uv",new Xt(f,2));function x(){for(let y=0;y<e;y++)m(y);m(r===!1?e:0),M(),g()}function m(y){u=t.getPointAt(y/e,u);const _=o.normals[y],T=o.binormals[y];for(let w=0;w<=s;w++){const v=w/s*Math.PI*2,b=Math.sin(v),C=-Math.cos(v);c.x=C*_.x+b*T.x,c.y=C*_.y+b*T.y,c.z=C*_.z+b*T.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=u.x+i*c.x,a.y=u.y+i*c.y,a.z=u.z+i*c.z,h.push(a.x,a.y,a.z)}}function g(){for(let y=1;y<=e;y++)for(let _=1;_<=s;_++){const T=(s+1)*(y-1)+(_-1),w=(s+1)*y+(_-1),v=(s+1)*y+_,b=(s+1)*(y-1)+_;p.push(T,w,b),p.push(w,v,b)}}function M(){for(let y=0;y<=e;y++)for(let _=0;_<=s;_++)l.x=y/e,l.y=_/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Io(new mc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function Ar(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];if(mf(s))s.isRenderTargetTexture?(ae("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(mf(s[0])){const r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function fn(n){const t={};for(let e=0;e<n.length;e++){const i=Ar(n[e]);for(const s in i)t[s]=i[s]}return t}function mf(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Ax(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Jp(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Me.workingColorSpace}const Rx={clone:Ar,merge:fn};var Cx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Px=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Mn extends us{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Cx,this.fragmentShader=Px,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ar(t.uniforms),this.uniformsGroups=Ax(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new $t().setHex(s.value);break;case"v2":this.uniforms[i].value=new Nt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new V().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Ne().fromArray(s.value);break;case"m3":this.uniforms[i].value=new he().fromArray(s.value);break;case"m4":this.uniforms[i].value=new we().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Ix extends Mn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Jt extends us{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new $t(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $t(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yu,this.normalScale=new Nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Lx extends us{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Zg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Dx extends us{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Qp extends $e{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new $t(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class Wh extends Qp{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $t(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Tl=new we,gf=new V,xf=new V;class Nx{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Nt(512,512),this.mapType=An,this.map=null,this.mapPass=null,this.matrix=new we,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ao,this._frameExtents=new Nt(1,1),this._viewportCount=1,this._viewports=[new Ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;gf.setFromMatrixPosition(t.matrixWorld),e.position.copy(gf),xf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(xf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){Tl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Tl,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Eo||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(Tl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const wa=new V,Ea=new ks,Kn=new V;class jp extends $e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new we,this.projectionMatrix=new we,this.projectionMatrixInverse=new we,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(wa,Ea,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Ea,Kn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){const s=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(wa,Ea,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Ea,Kn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const qi=new V,vf=new Nt,Mf=new Nt;class ti extends jp{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=To*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(fo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return To*2*Math.atan(Math.tan(fo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qi.x,qi.y).multiplyScalar(-t/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(qi.x,qi.y).multiplyScalar(-t/qi.z)}getViewSize(t,e){return this.getViewBounds(t,vf,Mf),e.subVectors(Mf,vf)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(fo*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Fc extends jp{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class kx extends Nx{constructor(){super(new Fc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Lo extends Qp{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.target=new $e,this.shadow=new kx}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class qh extends ue{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}const er=-90,nr=1;class Xh extends $e{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new ti(er,nr,t,e);s.layers=this.layers,this.add(s);const r=new ti(er,nr,t,e);r.layers=this.layers,this.add(r);const o=new ti(er,nr,t,e);o.layers=this.layers,this.add(o);const a=new ti(er,nr,t,e);a.layers=this.layers,this.add(a);const c=new ti(er,nr,t,e);c.layers=this.layers,this.add(c);const l=new ti(er,nr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Wn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Eo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class Ux extends ti{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const _f=new we;class tm{constructor(t,e,i=0,s=1/0){this.ray=new zc(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new zh,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ye("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return _f.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(_f),this}intersectObject(t,e=!0,i=[]){return th(t,this,i,e),i.sort(yf),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)th(t[s],this,i,e);return i.sort(yf),i}}function yf(n,t){return n.distance-t.distance}function th(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){const r=n.children;for(let o=0,a=r.length;o<a;o++)th(r[o],t,e,!0)}}function Sf(n,t,e,i){const s=zx(i);switch(e){case Sp:return n*t;case Ch:return n*t/s.components*s.byteLength;case Ph:return n*t/s.components*s.byteLength;case Ls:return n*t*2/s.components*s.byteLength;case Ih:return n*t*2/s.components*s.byteLength;case bp:return n*t*3/s.components*s.byteLength;case ii:return n*t*4/s.components*s.byteLength;case Lh:return n*t*4/s.components*s.byteLength;case Fa:case Oa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ba:case Ha:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Mu:case yu:return Math.max(n,16)*Math.max(t,8)/4;case vu:case _u:return Math.max(n,8)*Math.max(t,8)/2;case Su:case bu:case Eu:case Tu:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case wu:case ic:case Au:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ru:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Cu:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Pu:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Iu:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Lu:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Du:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Nu:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case ku:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Uu:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case zu:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Fu:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Ou:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Bu:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Hu:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Gu:case Vu:case Wu:return Math.ceil(n/4)*Math.ceil(t/4)*16;case qu:case Xu:return Math.ceil(n/4)*Math.ceil(t/4)*8;case sc:case $u:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function zx(n){switch(n){case An:case vp:return{byteLength:1,components:1};case bo:case Mp:case fi:return{byteLength:2,components:1};case Ah:case Rh:return{byteLength:2,components:4};case di:case Th:case Rn:return{byteLength:4,components:1};case _p:case yp:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Eh}}));typeof window<"u"&&(window.__THREE__?ae("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Eh);function em(){let n=null,t=!1,e=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Fx(n){const t=new WeakMap;function e(c,l){const u=c.array,h=c.usage,d=u.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,u,h),c.onUploadCallback();let p;if(u instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=n.HALF_FLOAT;else if(u instanceof Uint16Array)p=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=n.SHORT;else if(u instanceof Uint32Array)p=n.UNSIGNED_INT;else if(u instanceof Int32Array)p=n.INT;else if(u instanceof Int8Array)p=n.BYTE;else if(u instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:d}}function i(c,l,u){const h=l.array,d=l.updateRanges;if(n.bindBuffer(u,c),d.length===0)n.bufferSubData(u,0,h);else{d.sort(s);let f=0;for(let p=1;p<d.length;p++){const x=d[f],m=d[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++f,d[f]=m)}d.length=f+1;for(let p=0,x=d.length;p<x;p++){const m=d[p];n.bufferSubData(u,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const l=t.get(c);l&&(n.deleteBuffer(l.buffer),t.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const h=t.get(c);(!h||h.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const u=t.get(c);if(u===void 0)t.set(c,e(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,c,l),u.version=c.version}}return{get:r,remove:o,update:a}}var Ox=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bx=`#ifdef USE_ALPHAHASH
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
#endif`,Hx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qx=`#ifdef USE_AOMAP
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
#endif`,Xx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$x=`#ifdef USE_BATCHING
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
#endif`,Yx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Qx=`#ifdef USE_IRIDESCENCE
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
#endif`,jx=`#ifdef USE_BUMPMAP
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
#endif`,tv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,ev=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,iv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,rv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ov=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,av=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,cv=`#define PI 3.141592653589793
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
} // validated`,lv=`vec3 transformedNormal = objectNormal;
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
#endif`,uv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,hv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,fv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,pv="gl_FragColor = linearToOutputTexel( gl_FragColor );",mv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gv=`#ifdef USE_ENVMAP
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
#endif`,xv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,vv=`#ifdef USE_ENVMAP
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
#endif`,Mv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_v=`#ifdef USE_ENVMAP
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
#endif`,yv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ev=`#ifdef USE_GRADIENTMAP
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
}`,Tv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Av=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cv=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Pv=`#ifdef USE_ANISOTROPY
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
#endif`,Iv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kv=`PhysicalMaterial material;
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
#endif`,Uv=`uniform sampler2D dfgLUT;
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
}`,zv=`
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
#endif`,Fv=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ov=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bv=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Hv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,qv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$v=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Yv=`#if defined( USE_POINTS_UV )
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
#endif`,Zv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Kv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Jv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qv=`#if defined( USE_MORPHCOLORS )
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
#endif`,jv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,t2=`#ifdef USE_MORPHTARGETS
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
#endif`,e2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,i2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,s2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,r2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,a2=`#ifdef USE_NORMALMAP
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
#endif`,c2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,l2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,h2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,d2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,f2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,p2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,m2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,g2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,x2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,v2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,M2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,y2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,S2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,b2=`float getShadowMask() {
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
}`,w2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,E2=`#ifdef USE_SKINNING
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
#endif`,T2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,A2=`#ifdef USE_SKINNING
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
#endif`,R2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,C2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,P2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,I2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,L2=`#ifdef USE_TRANSMISSION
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
#endif`,D2=`#ifdef USE_TRANSMISSION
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
#endif`,N2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,k2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,U2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,z2=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const F2=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,O2=`uniform sampler2D t2D;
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
}`,B2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H2=`uniform float backgroundBlurriness;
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
}`,G2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V2=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,W2=`#include <common>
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
}`,q2=`#if DEPTH_PACKING == 3200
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
}`,X2=`#define DISTANCE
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
}`,$2=`#define DISTANCE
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
}`,Y2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Z2=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,K2=`uniform float scale;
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
}`,J2=`uniform vec3 diffuse;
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
}`,Q2=`#include <common>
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
}`,j2=`uniform vec3 diffuse;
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
}`,tM=`#define LAMBERT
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
}`,eM=`#define LAMBERT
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
}`,nM=`#define MATCAP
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
}`,iM=`#define MATCAP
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
}`,sM=`#define NORMAL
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
}`,rM=`#define NORMAL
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
}`,oM=`#define PHONG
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
}`,aM=`#define PHONG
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
}`,cM=`#define STANDARD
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
}`,lM=`#define STANDARD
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
}`,uM=`#define TOON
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
}`,hM=`#define TOON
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
}`,dM=`uniform float size;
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
}`,fM=`uniform vec3 diffuse;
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
}`,pM=`#include <common>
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
}`,mM=`uniform vec3 color;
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
}`,gM=`uniform float rotation;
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
}`,xM=`uniform vec3 diffuse;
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
}`,pe={alphahash_fragment:Ox,alphahash_pars_fragment:Bx,alphamap_fragment:Hx,alphamap_pars_fragment:Gx,alphatest_fragment:Vx,alphatest_pars_fragment:Wx,aomap_fragment:qx,aomap_pars_fragment:Xx,batching_pars_vertex:$x,batching_vertex:Yx,begin_vertex:Zx,beginnormal_vertex:Kx,bsdfs:Jx,iridescence_fragment:Qx,bumpmap_pars_fragment:jx,clipping_planes_fragment:tv,clipping_planes_pars_fragment:ev,clipping_planes_pars_vertex:nv,clipping_planes_vertex:iv,color_fragment:sv,color_pars_fragment:rv,color_pars_vertex:ov,color_vertex:av,common:cv,defaultnormal_vertex:lv,displacementmap_pars_vertex:uv,displacementmap_vertex:hv,emissivemap_fragment:dv,emissivemap_pars_fragment:fv,colorspace_fragment:pv,colorspace_pars_fragment:mv,envmap_fragment:gv,envmap_common_pars_fragment:xv,envmap_pars_fragment:vv,envmap_pars_vertex:Mv,envmap_physical_pars_fragment:Pv,envmap_vertex:_v,fog_vertex:yv,fog_pars_vertex:Sv,fog_fragment:bv,fog_pars_fragment:wv,gradientmap_pars_fragment:Ev,lightmap_pars_fragment:Tv,lights_lambert_fragment:Av,lights_lambert_pars_fragment:Rv,lights_pars_begin:Cv,lights_toon_fragment:Iv,lights_toon_pars_fragment:Lv,lights_phong_fragment:Dv,lights_phong_pars_fragment:Nv,lights_physical_fragment:kv,lights_physical_pars_fragment:Uv,lights_fragment_begin:zv,lights_fragment_maps:Fv,lights_fragment_end:Ov,lightprobes_pars_fragment:Bv,logdepthbuf_fragment:Hv,logdepthbuf_pars_fragment:Gv,logdepthbuf_pars_vertex:Vv,logdepthbuf_vertex:Wv,map_fragment:qv,map_pars_fragment:Xv,map_particle_fragment:$v,map_particle_pars_fragment:Yv,metalnessmap_fragment:Zv,metalnessmap_pars_fragment:Kv,morphinstance_vertex:Jv,morphcolor_vertex:Qv,morphnormal_vertex:jv,morphtarget_pars_vertex:t2,morphtarget_vertex:e2,normal_fragment_begin:n2,normal_fragment_maps:i2,normal_pars_fragment:s2,normal_pars_vertex:r2,normal_vertex:o2,normalmap_pars_fragment:a2,clearcoat_normal_fragment_begin:c2,clearcoat_normal_fragment_maps:l2,clearcoat_pars_fragment:u2,iridescence_pars_fragment:h2,opaque_fragment:d2,packing:f2,premultiplied_alpha_fragment:p2,project_vertex:m2,dithering_fragment:g2,dithering_pars_fragment:x2,roughnessmap_fragment:v2,roughnessmap_pars_fragment:M2,shadowmap_pars_fragment:_2,shadowmap_pars_vertex:y2,shadowmap_vertex:S2,shadowmask_pars_fragment:b2,skinbase_vertex:w2,skinning_pars_vertex:E2,skinning_vertex:T2,skinnormal_vertex:A2,specularmap_fragment:R2,specularmap_pars_fragment:C2,tonemapping_fragment:P2,tonemapping_pars_fragment:I2,transmission_fragment:L2,transmission_pars_fragment:D2,uv_pars_fragment:N2,uv_pars_vertex:k2,uv_vertex:U2,worldpos_vertex:z2,background_vert:F2,background_frag:O2,backgroundCube_vert:B2,backgroundCube_frag:H2,cube_vert:G2,cube_frag:V2,depth_vert:W2,depth_frag:q2,distance_vert:X2,distance_frag:$2,equirect_vert:Y2,equirect_frag:Z2,linedashed_vert:K2,linedashed_frag:J2,meshbasic_vert:Q2,meshbasic_frag:j2,meshlambert_vert:tM,meshlambert_frag:eM,meshmatcap_vert:nM,meshmatcap_frag:iM,meshnormal_vert:sM,meshnormal_frag:rM,meshphong_vert:oM,meshphong_frag:aM,meshphysical_vert:cM,meshphysical_frag:lM,meshtoon_vert:uM,meshtoon_frag:hM,points_vert:dM,points_frag:fM,shadow_vert:pM,shadow_frag:mM,sprite_vert:gM,sprite_frag:xM};class $h extends ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Fp(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Fe(5,5,5),r=new Mn({name:"CubemapFromEquirect",uniforms:Ar(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xn,blending:xr});r.uniforms.tEquirect.value=e;const o=new Rt(s,r),a=e.minFilter;return e.minFilter===Sr&&(e.minFilter=Sn),new Xh(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}class nm{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Xh(1,10,null),this._boxMesh=new Rt(new Fe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===os||t.mapping===Is?(this._cubemapMaterial===null&&(this._cubemapMaterial=wf(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bf(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function gc(n,t,e){return new $h(n,{minFilter:Sr,generateMipmaps:t,type:fi,colorSpace:rc,depthBuffer:e})}function Lr(n,t,e){return new Mn({name:n,uniforms:t,vertexShader:pe.cube_vert,fragmentShader:e,side:xn,blending:xr,depthTest:!1,depthWrite:!1})}function bf(n){return Lr(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function wf(n){return Lr(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const vM=256,Ef=256,MM=512;class _M{constructor(t){this._cubeMapGenerator=new nm(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){const s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(lc(6/r),16),vM),a=Math.min(2*o,Ef),c=2/a,l=2/o,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=gc(o,!1,!1),i.texture.minFilter=Sn);const h=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=yM());const d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,s=t.mapping===os||t.mapping===Is?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(lc(s),Ef),MM);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=gc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function yM(){return Lr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const qt={common:{diffuse:{value:new $t(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $t(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new $t(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new $t(16777215)},opacity:{value:1},center:{value:new Nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},ei={basic:{uniforms:fn([qt.common,qt.specularmap,qt.envmap,qt.aomap,qt.lightmap,qt.fog]),vertexShader:pe.meshbasic_vert,fragmentShader:pe.meshbasic_frag},lambert:{uniforms:fn([qt.common,qt.specularmap,qt.envmap,qt.aomap,qt.lightmap,qt.emissivemap,qt.bumpmap,qt.normalmap,qt.displacementmap,qt.fog,qt.lights,{emissive:{value:new $t(0)},envMapIntensity:{value:1}}]),vertexShader:pe.meshlambert_vert,fragmentShader:pe.meshlambert_frag},phong:{uniforms:fn([qt.common,qt.specularmap,qt.envmap,qt.aomap,qt.lightmap,qt.emissivemap,qt.bumpmap,qt.normalmap,qt.displacementmap,qt.fog,qt.lights,{emissive:{value:new $t(0)},specular:{value:new $t(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pe.meshphong_vert,fragmentShader:pe.meshphong_frag},standard:{uniforms:fn([qt.common,qt.envmap,qt.aomap,qt.lightmap,qt.emissivemap,qt.bumpmap,qt.normalmap,qt.displacementmap,qt.roughnessmap,qt.metalnessmap,qt.fog,qt.lights,{emissive:{value:new $t(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag},toon:{uniforms:fn([qt.common,qt.aomap,qt.lightmap,qt.emissivemap,qt.bumpmap,qt.normalmap,qt.displacementmap,qt.gradientmap,qt.fog,qt.lights,{emissive:{value:new $t(0)}}]),vertexShader:pe.meshtoon_vert,fragmentShader:pe.meshtoon_frag},matcap:{uniforms:fn([qt.common,qt.bumpmap,qt.normalmap,qt.displacementmap,qt.fog,{matcap:{value:null}}]),vertexShader:pe.meshmatcap_vert,fragmentShader:pe.meshmatcap_frag},points:{uniforms:fn([qt.points,qt.fog]),vertexShader:pe.points_vert,fragmentShader:pe.points_frag},dashed:{uniforms:fn([qt.common,qt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pe.linedashed_vert,fragmentShader:pe.linedashed_frag},depth:{uniforms:fn([qt.common,qt.displacementmap]),vertexShader:pe.depth_vert,fragmentShader:pe.depth_frag},normal:{uniforms:fn([qt.common,qt.bumpmap,qt.normalmap,qt.displacementmap,{opacity:{value:1}}]),vertexShader:pe.meshnormal_vert,fragmentShader:pe.meshnormal_frag},sprite:{uniforms:fn([qt.sprite,qt.fog]),vertexShader:pe.sprite_vert,fragmentShader:pe.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pe.background_vert,fragmentShader:pe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:pe.backgroundCube_vert,fragmentShader:pe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pe.cube_vert,fragmentShader:pe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pe.equirect_vert,fragmentShader:pe.equirect_frag},distance:{uniforms:fn([qt.common,qt.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pe.distance_vert,fragmentShader:pe.distance_frag},shadow:{uniforms:fn([qt.lights,qt.fog,{color:{value:new $t(0)},opacity:{value:1}}]),vertexShader:pe.shadow_vert,fragmentShader:pe.shadow_frag}};ei.physical={uniforms:fn([ei.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new $t(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new $t(0)},specularColor:{value:new $t(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag};const Ta={r:0,b:0,g:0},SM=new we,im=new he;im.set(-1,0,0,0,1,0,0,0,1);function bM(n,t,e,i,s,r){const o=new $t(0);let a=s===!0?0:1,c,l,u=null,h=0,d=null,f=new WeakMap,p=null;function x(T){let w=T.isScene===!0?T.background:null;if(w&&w.isTexture){const v=w.mapping;(v===os||v===Is||v===Ua||v===za)&&T.backgroundBlurriness>0&&w.isPMREMTexture===!1?w=m(T):w=t.get(w)}return w}function m(T){const w=T.background;let v=f.get(T);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},f.set(T,v));const b=T.backgroundBlurriness;if(v.texture!==w||v.version!==w.pmremVersion||v.blurriness!==b){const C=w.image;if(!(C&&(w.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;p===null&&(p=new _M(n)),v.renderTarget=p.fromTexture(w,b,v.renderTarget),v.texture!==w&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),w.addEventListener("dispose",v.onTextureDispose),v.texture=w),v.version=w.pmremVersion,v.blurriness=b}return v.renderTarget.texture}function g(T){let w=!1;const v=x(T);v===null?y(o,a):v&&v.isColor&&(y(v,1),w=!0);const b=n.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||w)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(T,w){const v=x(w);v&&v.isCubeTexture?(l===void 0&&(l=new Rt(new Fe(1,1,1),new Mn({name:"BackgroundCubeMaterial",uniforms:Ar(ei.backgroundCube.uniforms),vertexShader:ei.backgroundCube.vertexShader,fragmentShader:ei.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(b,C,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(SM.makeRotationFromEuler(w.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(im),l.material.toneMapped=Me.getTransfer(v.colorSpace)!==Ae,(u!==v||h!==v.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,h=v.version,d=n.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Rt(new kn(2,2),new Mn({name:"BackgroundMaterial",uniforms:Ar(ei.background.uniforms),vertexShader:ei.background.vertexShader,fragmentShader:ei.background.fragmentShader,side:Ps,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=Me.getTransfer(v.colorSpace)!==Ae,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||h!==v.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,h=v.version,d=n.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function y(T,w){T.getRGB(Ta,Jp(n)),e.buffers.color.setClear(Ta.r,Ta.g,Ta.b,w,r)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(T,w=1){o.set(T),a=w,y(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(T){a=T,y(o,a)},render:g,addToRenderList:M,dispose:_}}function wM(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,o=!1;function a(S,A,R,I,L){let z=!1;const F=h(S,I,R,A);r!==F&&(r=F,l(r.object)),z=f(S,I,R,L),z&&p(S,I,R,L),L!==null&&t.update(L,n.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,_(S,A,R,I),L!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(L).buffer))}function c(){return n.createVertexArray()}function l(S){return n.bindVertexArray(S)}function u(S){return n.deleteVertexArray(S)}function h(S,A,R,I){const L=I.wireframe===!0;let z=i[A.id];z===void 0&&(z={},i[A.id]=z);const F=S.isInstancedMesh===!0?S.id:0;let H=z[F];H===void 0&&(H={},z[F]=H);let q=H[R.id];q===void 0&&(q={},H[R.id]=q);let Z=q[L];return Z===void 0&&(Z=d(c()),q[L]=Z),Z}function d(S){const A=[],R=[],I=[];for(let L=0;L<e;L++)A[L]=0,R[L]=0,I[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:R,attributeDivisors:I,object:S,attributes:{},index:null}}function f(S,A,R,I){const L=r.attributes,z=A.attributes;let F=0;const H=R.getAttributes();for(const q in H)if(H[q].location>=0){const k=L[q];let O=z[q];if(O===void 0&&(q==="instanceMatrix"&&S.instanceMatrix&&(O=S.instanceMatrix),q==="instanceColor"&&S.instanceColor&&(O=S.instanceColor)),k===void 0||k.attribute!==O||O&&k.data!==O.data)return!0;F++}return r.attributesNum!==F||r.index!==I}function p(S,A,R,I){const L={},z=A.attributes;let F=0;const H=R.getAttributes();for(const q in H)if(H[q].location>=0){let k=z[q];k===void 0&&(q==="instanceMatrix"&&S.instanceMatrix&&(k=S.instanceMatrix),q==="instanceColor"&&S.instanceColor&&(k=S.instanceColor));const O={};O.attribute=k,k&&k.data&&(O.data=k.data),L[q]=O,F++}r.attributes=L,r.attributesNum=F,r.index=I}function x(){const S=r.newAttributes;for(let A=0,R=S.length;A<R;A++)S[A]=0}function m(S){g(S,0)}function g(S,A){const R=r.newAttributes,I=r.enabledAttributes,L=r.attributeDivisors;R[S]=1,I[S]===0&&(n.enableVertexAttribArray(S),I[S]=1),L[S]!==A&&(n.vertexAttribDivisor(S,A),L[S]=A)}function M(){const S=r.newAttributes,A=r.enabledAttributes;for(let R=0,I=A.length;R<I;R++)A[R]!==S[R]&&(n.disableVertexAttribArray(R),A[R]=0)}function y(S,A,R,I,L,z,F){F===!0?n.vertexAttribIPointer(S,A,R,L,z):n.vertexAttribPointer(S,A,R,I,L,z)}function _(S,A,R,I){x();const L=I.attributes,z=R.getAttributes(),F=A.defaultAttributeValues;for(const H in z){const q=z[H];if(q.location>=0){let Z=L[H];if(Z===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(Z=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(Z=S.instanceColor)),Z!==void 0){const k=Z.normalized,O=Z.itemSize,B=t.get(Z);if(B===void 0)continue;const G=B.buffer,$=B.type,K=B.bytesPerElement,nt=$===n.INT||$===n.UNSIGNED_INT||Z.gpuType===Th;if(Z.isInterleavedBufferAttribute){const J=Z.data,tt=J.isInterleavedBuffer===!0?J.stride:J.itemSize,ft=Z.offset;if(J.isInstancedInterleavedBuffer||J.isInstancedBufferAttribute){for(let ot=0;ot<q.locationSize;ot++)g(q.location+ot,J.meshPerAttribute);S.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let ot=0;ot<q.locationSize;ot++)m(q.location+ot);n.bindBuffer(n.ARRAY_BUFFER,G);for(let ot=0;ot<q.locationSize;ot++)y(q.location+ot,O/q.locationSize,$,k,tt*K,(ft+O/q.locationSize*ot)*K,nt)}else{if(Z.isInstancedBufferAttribute){for(let J=0;J<q.locationSize;J++)g(q.location+J,Z.meshPerAttribute);S.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let J=0;J<q.locationSize;J++)m(q.location+J);n.bindBuffer(n.ARRAY_BUFFER,G);for(let J=0;J<q.locationSize;J++)y(q.location+J,O/q.locationSize,$,k,O*K,O/q.locationSize*J*K,nt)}}else if(F!==void 0){const k=F[H];if(k!==void 0)switch(k.length){case 2:n.vertexAttrib2fv(q.location,k);break;case 3:n.vertexAttrib3fv(q.location,k);break;case 4:n.vertexAttrib4fv(q.location,k);break;default:n.vertexAttrib1fv(q.location,k)}}}}M()}function T(){C();for(const S in i){const A=i[S];for(const R in A){const I=A[R];for(const L in I){const z=I[L];for(const F in z)u(z[F].object),delete z[F];delete I[L]}}delete i[S]}}function w(S){if(i[S.id]===void 0)return;const A=i[S.id];for(const R in A){const I=A[R];for(const L in I){const z=I[L];for(const F in z)u(z[F].object),delete z[F];delete I[L]}}delete i[S.id]}function v(S){for(const A in i){const R=i[A];for(const I in R){const L=R[I];if(L[S.id]===void 0)continue;const z=L[S.id];for(const F in z)u(z[F].object),delete z[F];delete L[S.id]}}}function b(S){for(const A in i){const R=i[A],I=S.isInstancedMesh===!0?S.id:0,L=R[I];if(L!==void 0){for(const z in L){const F=L[z];for(const H in F)u(F[H].object),delete F[H];delete L[z]}delete R[I],Object.keys(R).length===0&&delete i[A]}}}function C(){E(),o=!0,r!==s&&(r=s,l(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfObject:b,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:M}}function EM(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function o(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function a(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let d=0;for(let f=0;f<u;f++)d+=l[f];e.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function TM(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(v){return!(v!==ii&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(v){const b=v===fi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==An&&v!==Rn&&!b&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const u=c(l);u!==l&&(ae("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&ae("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&ae("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),_=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:M,maxVaryings:y,maxFragmentUniforms:_,maxSamples:T,samples:w}}function AM(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new Ti,a=new he,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||s;return s=d,i=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){const p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=n.get(h);if(!s||p===null||p.length===0||r&&!m)r?u(null):l();else{const M=r?0:i,y=M*4;let _=g.clippingState||null;c.value=_,_=u(p,d,y,f);for(let T=0;T!==y;++T)_[T]=e[T];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,f,p){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=c.value,p!==!0||m===null){const g=f+x*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<g)&&(m=new Float32Array(g));for(let y=0,_=f;y!==x;++y,_+=4)o.copy(h[y]).applyMatrix4(M,a),o.normal.toArray(m,_),m[_+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}const Tf=256,RM=3,CM=20,sm=256,rm=16,PM=3,IM=new V,LM=new $t;class xc{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new nm(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){const{size:o=256,position:a=IM}=r,c=this._renderer;this._setSize(o);const l=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);const h=c.autoClear,d=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(LM));const m=new Xh(i,s,u);return m.position.copy(a),m.update(c,t),c.autoClear=h,c.autoClearColor=d,c.autoClearDepth=f,c.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Tf,lc(t))}_fromTexture(t,e){t.mapping===os||t.mapping===Is?this._setSize(t.image.length===0?Tf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=gc(t,!1,!1),i=Math.log2(t)-RM;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=gc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=DM(),this._integrationMaterial=NM());const e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/rm);for(let o=0;o<=i;o++){const a=xc.lodToRoughness(o,i);if(o>i-PM)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{const c=a>0?Math.log2(e)+.5*Math.log2(6/(sm*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=kM());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}}function DM(){return Lr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${sm}u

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
	`)}function NM(){return Lr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:rm}},`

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
	`)}function kM(){return Lr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${CM}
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
	`)}function UM(n){let t=new WeakMap,e=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===Ua||f===za)if(t.has(d)){const p=t.get(d).texture;return a(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const x=new $h(p.height);return x.fromEquirectangularTexture(n,d),t.set(d,x),d.addEventListener("dispose",l),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===Ua||f===za,x=f===os||f===Is;if(p||x){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new xc(n)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const M=d.image;return p&&M&&M.height>0||x&&M&&c(M)?(i===null&&(i=new xc(n)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function a(d,f){return f===Ua?d.mapping=os:f===za&&(d.mapping=Is),d}function c(d){let f=0;const p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function l(d){const f=d.target;f.removeEventListener("dispose",l);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:h}}function zM(n){const t={};function e(i){if(t[i]!==void 0)return t[i];const s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const s=e(i);return s===null&&Pi("WebGLRenderer: "+i+" extension not supported."),s}}}function FM(n,t,e,i){const s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);const x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function u(p){const x=p.attributes;for(const m in x)t.update(x[m],n.ARRAY_BUFFER)}function h(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const M=x!==null?x.count:m.count-1,y=m.count>=65535?Lp:Ip,_=new y(Math.ceil(M/3)*6,1),T=_.array;if(x!==null){const v=x.array;g=x.version;for(let b=0,C=0;b<M;b+=3){const E=v[b+0],S=v[b+1],A=v[b+2];T[C++]=E,T[C++]=S,T[C++]=S,T[C++]=A,T[C++]=A,T[C++]=E}}else{g=m.version;for(let v=0,b=0;v<M;v+=3){const C=v+0,E=v+1,S=v+2;T[b++]=C,T[b++]=E,T[b++]=E,T[b++]=S,T[b++]=S,T[b++]=C}}_.version=g;const w=r.get(p);w&&t.remove(w),r.set(p,_)}function d(p){const x=r.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return r.get(p)}function f(){for(const p in s){const x=s[p].deref();x!==void 0&&c(x)}}return{get:l,update:u,getWireframeAttribute:d,dispose:f}}function OM(n,t,e){let i;function s(h){i=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function c(h,d){n.drawElements(i,d,r,h*o),e.update(d,i,1)}function l(h,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,h*o,f),e.update(d,i,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,i,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function BM(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:ye("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function HM(n,t,e){const i=new WeakMap,s=new Ne;function r(o,a,c){const l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(a);if(d===void 0||d.count!==h){let E=function(){b.dispose(),i.delete(a),a.removeEventListener("dispose",E)};var f=E;d!==void 0&&d.texture.dispose();const p=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],M=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let _=0;p===!0&&(_=1),x===!0&&(_=2),m===!0&&(_=3);let T=a.attributes.position.count*_,w=1;T>t.maxTextureSize&&(w=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);const v=new Float32Array(T*w*4*h),b=new Cp(v,T,w,h);b.type=Rn,b.needsUpdate=!0;const C=_*4;for(let S=0;S<h;S++){const A=g[S],R=M[S],I=y[S],L=T*w*4*S;for(let z=0;z<A.count;z++){const F=z*C;p===!0&&(s.fromBufferAttribute(A,z),v[L+F+0]=s.x,v[L+F+1]=s.y,v[L+F+2]=s.z,v[L+F+3]=0),x===!0&&(s.fromBufferAttribute(R,z),v[L+F+4]=s.x,v[L+F+5]=s.y,v[L+F+6]=s.z,v[L+F+7]=0),m===!0&&(s.fromBufferAttribute(I,z),v[L+F+8]=s.x,v[L+F+9]=s.y,v[L+F+10]=s.z,v[L+F+11]=I.itemSize===4?s.w:1)}}d={count:h,texture:b,size:new Nt(T,w)},i.set(a,d),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let m=0;m<l.length;m++)p+=l[m];const x=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",x),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function GM(n,t,e,i,s){let r=new WeakMap;function o(l){const u=s.render.frame,h=l.geometry,d=t.get(l,h);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function c(l){const u=l.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}const VM={[up]:"LINEAR_TONE_MAPPING",[hp]:"REINHARD_TONE_MAPPING",[dp]:"CINEON_TONE_MAPPING",[fp]:"ACES_FILMIC_TONE_MAPPING",[mp]:"AGX_TONE_MAPPING",[gp]:"NEUTRAL_TONE_MAPPING",[pp]:"CUSTOM_TONE_MAPPING"};function WM(n,t,e,i,s,r){const o=new ci(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,c=null,l=null;const u=new ue;u.setAttribute("position",new Xt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Xt([0,2,0,0,2,0],2));const h=new Ix({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Rt(u,h),f=new Fc(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,M=null,y=[],_=!1,T=performance.now();this.setSize=function(w,v){o.setSize(w,v),a!==null&&a.setSize(w,v),c!==null&&c.setSize(w,v);for(let b=0;b<y.length;b++){const C=y[b];C.setSize&&C.setSize(w,v)}},this.setEffects=function(w){y=w,_=y.length>0&&y[0].isRenderPass===!0;const v=o.width,b=o.height;y.length>0&&a===null&&(a=new ci(v,b,{type:fi,depthBuffer:!1,stencilBuffer:!1}),c=new ci(v,b,{type:fi,depthBuffer:!1,stencilBuffer:!1}));const C=s===!0&&y.some(E=>E.needsDepthTexture===!0);C!==(o.depthTexture!==null)&&(C===!0&&l===null&&(l=new Er(v,b),r===!0&&(l.format=Ai,l.type=br)),o.dispose(),o.depthTexture=C?l:null,o.resolveDepthBuffer=C,o.storeMultisampledDepthBuffer=C);for(let E=0;E<y.length;E++){const S=y[E];S.setSize&&S.setSize(v,b),C&&S.needsDepthTexture===!0&&S.setDepthTexture&&S.setDepthTexture(l)}},this.begin=function(w,v){if(m||w.toneMapping===Li&&y.length===0)return!1;if(M=v,v!==null){const b=v.width,C=v.height;(o.width!==b||o.height!==C)&&this.setSize(b,C)}return _===!1&&w.setRenderTarget(o),g=w.toneMapping,w.toneMapping=Li,!0},this.hasRenderPass=function(){return _},this.end=function(w){w.toneMapping=g,m=!0;const v=performance.now(),b=(v-T)/1e3;T=v;let C=o,E=a;for(let S=0;S<y.length;S++){const A=y[S];A.enabled!==!1&&(A.render(w,E,C,b),A.needsSwap!==!1&&(C=E,E=E===a?c:a))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,h.defines={},Me.getTransfer(p)===Ae&&(h.defines.SRGB_TRANSFER="");const S=VM[x];S&&(h.defines[S]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=C.texture,w.setRenderTarget(M),w.render(d,f),M=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const om=new ln,am=new Er(1,1),cm=new Bp(1),lm=new Cp,um=new A1,hm=new Fp,Af=[],Rf=[],Cf=new Float32Array(16),Pf=new Float32Array(9),If=new Float32Array(4);function Dr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=Af[s];if(r===void 0&&(r=new Float32Array(s),Af[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Ye(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ze(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Oc(n,t){let e=Rf[t];e===void 0&&(e=new Int32Array(t),Rf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function qM(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function XM(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;n.uniform2fv(this.addr,t),Ze(e,t)}}function $M(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;n.uniform3fv(this.addr,t),Ze(e,t)}}function YM(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;n.uniform4fv(this.addr,t),Ze(e,t)}}function ZM(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ye(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,i))return;If.set(i),n.uniformMatrix2fv(this.addr,!1,If),Ze(e,i)}}function KM(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ye(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,i))return;Pf.set(i),n.uniformMatrix3fv(this.addr,!1,Pf),Ze(e,i)}}function JM(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ye(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,i))return;Cf.set(i),n.uniformMatrix4fv(this.addr,!1,Cf),Ze(e,i)}}function QM(n,t){const e=this.cache;t=Number(t),e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function jM(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;n.uniform2iv(this.addr,t),Ze(e,t)}}function t_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;n.uniform3iv(this.addr,t),Ze(e,t)}}function e_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;n.uniform4iv(this.addr,t),Ze(e,t)}}function n_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function i_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;n.uniform2uiv(this.addr,t),Ze(e,t)}}function s_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;n.uniform3uiv(this.addr,t),Ze(e,t)}}function r_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;n.uniform4uiv(this.addr,t),Ze(e,t)}}function Bc(n){return n.version===0&&(n.compareFunction=Tp,n.needsUpdate=!0),n}function o_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Bc(am):r=om,e.setTexture2D(t||r,s)}function a_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||um,s)}function c_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Bc(cm):r=hm,e.setTextureCube(t||r,s)}function l_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||lm,s)}function u_(n){switch(n){case 5126:return qM;case 35664:return XM;case 35665:return $M;case 35666:return YM;case 35674:return ZM;case 35675:return KM;case 35676:return JM;case 5124:case 35670:return QM;case 35667:case 35671:return jM;case 35668:case 35672:return t_;case 35669:case 35673:return e_;case 5125:return n_;case 36294:return i_;case 36295:return s_;case 36296:return r_;case 35678:case 36198:case 36298:case 36306:case 35682:return o_;case 35679:case 36299:case 36307:return a_;case 35680:case 36300:case 36308:case 36293:return c_;case 36289:case 36303:case 36311:case 36292:return l_}}function h_(n,t){n.uniform1fv(this.addr,t)}function d_(n,t){const e=Dr(t,this.size,2);n.uniform2fv(this.addr,e)}function f_(n,t){const e=Dr(t,this.size,3);n.uniform3fv(this.addr,e)}function p_(n,t){const e=Dr(t,this.size,4);n.uniform4fv(this.addr,e)}function m_(n,t){const e=Dr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function g_(n,t){const e=Dr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function x_(n,t){const e=Dr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function v_(n,t){n.uniform1iv(this.addr,t)}function M_(n,t){n.uniform2iv(this.addr,t)}function __(n,t){n.uniform3iv(this.addr,t)}function y_(n,t){n.uniform4iv(this.addr,t)}function S_(n,t){n.uniform1uiv(this.addr,t)}function b_(n,t){n.uniform2uiv(this.addr,t)}function w_(n,t){n.uniform3uiv(this.addr,t)}function E_(n,t){n.uniform4uiv(this.addr,t)}function T_(n,t,e){const i=this.cache,s=t.length,r=Oc(e,s);Ye(i,r)||(n.uniform1iv(this.addr,r),Ze(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=Bc(am):o=om;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function A_(n,t,e){const i=this.cache,s=t.length,r=Oc(e,s);Ye(i,r)||(n.uniform1iv(this.addr,r),Ze(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||um,r[o])}function R_(n,t,e){const i=this.cache,s=t.length,r=Oc(e,s);Ye(i,r)||(n.uniform1iv(this.addr,r),Ze(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Bc(cm):o=hm;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function C_(n,t,e){const i=this.cache,s=t.length,r=Oc(e,s);Ye(i,r)||(n.uniform1iv(this.addr,r),Ze(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||lm,r[o])}function P_(n){switch(n){case 5126:return h_;case 35664:return d_;case 35665:return f_;case 35666:return p_;case 35674:return m_;case 35675:return g_;case 35676:return x_;case 5124:case 35670:return v_;case 35667:case 35671:return M_;case 35668:case 35672:return __;case 35669:case 35673:return y_;case 5125:return S_;case 36294:return b_;case 36295:return w_;case 36296:return E_;case 35678:case 36198:case 36298:case 36306:case 35682:return T_;case 35679:case 36299:case 36307:return A_;case 35680:case 36300:case 36308:case 36293:return R_;case 36289:case 36303:case 36311:case 36292:return C_}}class I_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=u_(e.type)}}class L_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=P_(e.type)}}class D_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const Al=/(\w+)(\])?(\[|\.)?/g;function Lf(n,t){n.seq.push(t),n.map[t.id]=t}function N_(n,t,e){const i=n.name,s=i.length;for(Al.lastIndex=0;;){const r=Al.exec(i),o=Al.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Lf(e,l===void 0?new I_(a,n,t):new L_(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new D_(a),Lf(e,h)),e=h}}}class Ga{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);N_(a,c,this)}const s=[],r=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function Df(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const k_=37297;let U_=0;function z_(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}const Nf=new he;function F_(n){Me._getMatrix(Nf,Me.workingColorSpace,n);const t=`mat3( ${Nf.elements.map(e=>e.toFixed(4))} )`;switch(Me.getTransfer(n)){case oc:return[t,"LinearTransferOETF"];case Ae:return[t,"sRGBTransferOETF"];default:return ae("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function kf(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+z_(n.getShaderSource(t),a)}else return r}function O_(n,t){const e=F_(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const B_={[up]:"Linear",[hp]:"Reinhard",[dp]:"Cineon",[fp]:"ACESFilmic",[mp]:"AgX",[gp]:"Neutral",[pp]:"Custom"};function H_(n,t){const e=B_[t];return e===void 0?(ae("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Aa=new V;function G_(){Me.getLuminanceCoefficients(Aa);const n=Aa.x.toFixed(4),t=Aa.y.toFixed(4),e=Aa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function V_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(io).join(`
`)}function W_(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function q_(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function io(n){return n!==""}function Uf(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function zf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const X_=/^[ \t]*#include +<([\w\d./]+)>/gm;function eh(n){return n.replace(X_,$_)}function $_(n,t){const e=pe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return eh(e)}const Y_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ff(n){return n.replace(Y_,Z_)}function Z_(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Of(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const K_={[uo]:"SHADOWMAP_TYPE_PCF",[eo]:"SHADOWMAP_TYPE_VSM"};function J_(n){return K_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Q_={[Is]:"ENVMAP_MODE_REFRACTION"};function j_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Q_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const ty={[lp]:"ENVMAP_BLENDING_MULTIPLY",[Xg]:"ENVMAP_BLENDING_MIX",[$g]:"ENVMAP_BLENDING_ADD"};function ey(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":ty[n.combine]||"ENVMAP_BLENDING_NONE"}function ny(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=J_(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=j_(e),h=ey(e),d=V_(e),f=W_(r),p=s.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(io).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(io).join(`
`),m.length>0&&(m+=`
`)):(x=[Of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(io).join(`
`),m=[Of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Li?"#define TONE_MAPPING":"",e.toneMapping!==Li?pe.tonemapping_pars_fragment:"",e.toneMapping!==Li?H_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",pe.colorspace_pars_fragment,O_("linearToOutputTexel",e.outputColorSpace),G_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(io).join(`
`)),o=eh(o),o=Uf(o,e),o=zf(o,e),a=eh(a),a=Uf(a,e),a=zf(a,e),o=Ff(o),a=Ff(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Pd?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Pd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=g+x+o,y=g+m+a,_=Df(s,s.VERTEX_SHADER,M),T=Df(s,s.FRAGMENT_SHADER,y);s.attachShader(p,_),s.attachShader(p,T),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function w(E){if(n.debug.checkShaderErrors){const S=s.getProgramInfoLog(p)||"",A=s.getShaderInfoLog(_)||"",R=s.getShaderInfoLog(T)||"",I=S.trim(),L=A.trim(),z=R.trim();let F=!0,H=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(F=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,_,T);else{const q=kf(s,_,"vertex"),Z=kf(s,T,"fragment");ye("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+I+`
`+q+`
`+Z)}else I!==""?ae("WebGLProgram: Program Info Log:",I):(L===""||z==="")&&(H=!1);H&&(E.diagnostics={runnable:F,programLog:I,vertexShader:{log:L,prefix:x},fragmentShader:{log:z,prefix:m}})}s.deleteShader(_),s.deleteShader(T),v=new Ga(s,p),b=q_(s,p)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(p,k_)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=U_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=T,this}let iy=0;class sy{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new ry(t),e.set(t,i)),i}}class ry{constructor(t){this.id=iy++,this.code=t,this.usedTimes=0}}function oy(n){return n===Ls||n===ic||n===sc}function ay(n,t,e,i,s,r){const o=new zh,a=new sy,c=new Set,l=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,b,C,E,S,A){const R=E.fog,I=S.geometry,L=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?E.environment:null,z=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,F=t.get(v.envMap||L,z),H=d[v.type];let q=i.precision;v.precision!==null&&(q=i.getMaxPrecision(v.precision),q!==v.precision&&ae("WebGLProgram.getParameters:",v.precision,"not supported, using",q,"instead."));const Z=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,k=Z!==void 0?Z.length:0;let O=0;I.morphAttributes.position!==void 0&&(O=1),I.morphAttributes.normal!==void 0&&(O=2),I.morphAttributes.color!==void 0&&(O=3);let B,G,$,K;if(H){const zt=ei[H];B=zt.vertexShader,G=zt.fragmentShader}else{B=v.vertexShader,G=v.fragmentShader;const zt=a.getVertexShaderStage(v),Ht=a.getFragmentShaderStage(v);a.update(v,zt,Ht),$=zt.id,K=Ht.id}const nt=n.getRenderTarget(),J=n.state.buffers.depth.getReversed(),tt=S.isInstancedMesh===!0,ft=S.isBatchedMesh===!0,ot=!!v.map,D=!!v.matcap,it=!!F,j=it&&F.isPMREMTexture===!0,Y=!!v.aoMap,W=!!v.lightMap,dt=!!v.bumpMap&&v.wireframe===!1,et=!!v.normalMap,rt=!!v.displacementMap,at=!!v.emissiveMap,Mt=!!v.metalnessMap,Tt=!!v.roughnessMap,Ct=v.anisotropy>0,X=v.clearcoat>0,Kt=v.diffuseRoughness>0,lt=v.dispersion>0,Pt=v.retroreflectivity>0,yt=v.iridescence>0,mt=v.sheen>0,ut=v.transmission>0,ht=Ct&&!!v.anisotropyMap,N=X&&!!v.clearcoatMap,P=X&&!!v.clearcoatNormalMap,st=X&&!!v.clearcoatRoughnessMap,xt=Kt&&!!v.diffuseRoughnessMap,pt=yt&&!!v.iridescenceMap,bt=yt&&!!v.iridescenceThicknessMap,Lt=mt&&!!v.sheenColorMap,St=mt&&!!v.sheenRoughnessMap,wt=!!v.specularMap,Ut=!!v.specularColorMap,Wt=!!v.specularIntensityMap,Q=ut&&!!v.transmissionMap,Et=ut&&!!v.thicknessMap,It=!!v.gradientMap,kt=!!v.alphaMap,Ft=v.alphaTest>0,Bt=!!v.alphaHash,ee=!!v.extensions;let At=Li;v.toneMapped&&(nt===null||nt.isXRRenderTarget===!0)&&(At=n.toneMapping);const se=j?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,Zt={shaderID:H,shaderType:v.type,shaderName:v.name,vertexShader:B,fragmentShader:G,defines:v.defines,customVertexShaderID:$,customFragmentShaderID:K,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:q,batching:ft,batchingColor:ft&&S._colorsTexture!==null,instancing:tt,instancingColor:tt&&S.instanceColor!==null,instancingMorph:tt&&S.morphTexture!==null,outputColorSpace:nt===null?n.outputColorSpace:nt.isXRRenderTarget===!0?nt.texture.colorSpace:Me.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:ot,matcap:D,envMap:it,envMapMode:it&&F.mapping,envMapPMREM:j,envMapMaxLod:j?se.length-1:null,envMapSize:j?se[0].width:null,aoMap:Y,lightMap:W,bumpMap:dt,normalMap:et,displacementMap:rt,emissiveMap:at,normalMapObjectSpace:et&&v.normalMapType===Kg,normalMapTangentSpace:et&&v.normalMapType===Yu,packedNormalMap:et&&v.normalMapType===Yu&&oy(v.normalMap.format),metalnessMap:Mt,roughnessMap:Tt,anisotropy:Ct,anisotropyMap:ht,clearcoat:X,clearcoatMap:N,clearcoatNormalMap:P,clearcoatRoughnessMap:st,diffuseRoughness:Kt,diffuseRoughnessMap:xt,dispersion:lt,retroreflection:Pt,iridescence:yt,iridescenceMap:pt,iridescenceThicknessMap:bt,sheen:mt,sheenColorMap:Lt,sheenRoughnessMap:St,specularMap:wt,specularColorMap:Ut,specularIntensityMap:Wt,transmission:ut,transmissionMap:Q,thicknessMap:Et,gradientMap:It,opaque:v.transparent===!1&&v.blending===ho&&v.alphaToCoverage===!1,alphaMap:kt,alphaTest:Ft,alphaHash:Bt,combine:v.combine,mapUv:ot&&f(v.map.channel),aoMapUv:Y&&f(v.aoMap.channel),lightMapUv:W&&f(v.lightMap.channel),bumpMapUv:dt&&f(v.bumpMap.channel),normalMapUv:et&&f(v.normalMap.channel),displacementMapUv:rt&&f(v.displacementMap.channel),emissiveMapUv:at&&f(v.emissiveMap.channel),metalnessMapUv:Mt&&f(v.metalnessMap.channel),roughnessMapUv:Tt&&f(v.roughnessMap.channel),anisotropyMapUv:ht&&f(v.anisotropyMap.channel),clearcoatMapUv:N&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:P&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xt&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:pt&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:bt&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:Lt&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:St&&f(v.sheenRoughnessMap.channel),specularMapUv:wt&&f(v.specularMap.channel),specularColorMapUv:Ut&&f(v.specularColorMap.channel),specularIntensityMapUv:Wt&&f(v.specularIntensityMap.channel),transmissionMapUv:Q&&f(v.transmissionMap.channel),thicknessMapUv:Et&&f(v.thicknessMap.channel),alphaMapUv:kt&&f(v.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(et||Ct),vertexNormals:!!I.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!I.attributes.uv&&(ot||kt),fog:!!R,useFog:v.fog===!0,fogExp2:!!R&&R.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||I.attributes.normal===void 0&&et===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:J,skinning:S.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:k,morphTextureStride:O,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:A.filter(zt=>zt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:At,decodeVideoTexture:ot&&v.map.isVideoTexture===!0&&Me.getTransfer(v.map.colorSpace)===Ae,decodeVideoTextureEmissive:at&&v.emissiveMap.isVideoTexture===!0&&Me.getTransfer(v.emissiveMap.colorSpace)===Ae,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===fe,flipSided:v.side===xn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:ee&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ee&&v.extensions.multiDraw===!0||ft)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Zt.vertexUv1s=c.has(1),Zt.vertexUv2s=c.has(2),Zt.vertexUv3s=c.has(3),c.clear(),Zt}function x(v){const b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(const C in v.defines)b.push(C),b.push(v.defines[C]);return v.isRawShaderMaterial===!1&&(m(b,v),g(b,v)),b.push(v.customProgramCacheKey),b.join()}function m(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapPMREM),v.push(b.envMapMaxLod),v.push(b.envMapSize),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.diffuseRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.numSunLights),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numSunLightShadows),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbeGrids),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function g(v,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function M(v){const b=d[v.type];let C;if(b){const E=ei[b];C=Rx.clone(E.uniforms)}else C=v.uniforms;return C}function y(v,b){let C=u.get(b);return C!==void 0?++C.usedTimes:(C=new ny(n,b,v,s),l.push(C),u.set(b,C)),C}function _(v){if(--v.usedTimes===0){const b=l.indexOf(v);l[b]=l[l.length-1],l.pop(),u.delete(v.cacheKey),v.destroy()}}function T(v){a.remove(v)}function w(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:M,acquireProgram:y,releaseProgram:_,releaseShaderCache:T,programs:l,dispose:w}}function cy(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,c){n.get(o)[a]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function ly(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Bf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Hf(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,x,m,g){let M=n[t];return M===void 0?(M={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},n[t]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=p,M.materialVariant=o(d),M.groupOrder=x,M.renderOrder=d.renderOrder,M.z=m,M.group=g),t++,M}function c(d,f,p,x,m,g,M){M.reversedDepth===!0&&(m=-m);const y=a(d,f,p,x,m,g);p.transmission>0?i.push(y):p.transparent===!0?s.push(y):e.push(y)}function l(d,f,p,x,m,g){const M=a(d,f,p,x,m,g);p.transmission>0?i.unshift(M):p.transparent===!0?s.unshift(M):e.unshift(M)}function u(d,f){e.length>1&&e.sort(d||ly),i.length>1&&i.sort(f||Bf),s.length>1&&s.sort(f||Bf)}function h(){for(let d=t,f=n.length;d<f;d++){const p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:h,sort:u}}function uy(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new Hf,n.set(i,[o])):s>=r.length?(o=new Hf,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function hy(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new V,color:new $t};break;case"SpotLight":e={position:new V,direction:new V,color:new $t,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new V,color:new $t,distance:0,decay:0};break;case"HemisphereLight":e={direction:new V,skyColor:new $t,groundColor:new $t};break;case"RectAreaLight":e={color:new $t,position:new V,halfWidth:new V,halfHeight:new V};break}return n[t.id]=e,e}}}function dy(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let fy=0;function py(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function my(n){const t=new hy,e=dy(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new V,r=new we,o=new we;function a(l){let u=0,h=0,d=0,f=0,p=0,x=0,m=0,g=0,M=0,y=0,_=0,T=0,w=0,v=0,b=0,C=0;l.sort(py);for(let S=0,A=l.length;S<A;S++){const R=l[S],I=R.color,L=R.intensity,z=R.distance;let F=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===Ls?F=R.shadow.map.texture:F=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)u+=I.r*L,h+=I.g*L,d+=I.b*L;else if(R.isSunLight){const H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const q=R.shadow,Z=e.get(R);Z.shadowIntensity=q.intensity,Z.shadowBias=q.bias,Z.shadowNormalBias=q.normalBias,Z.shadowRadius=q.radius,Z.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[p]=Z,i.sunShadowMap[p]=F;const k=q.getViewportCount();for(let O=0;O<k;O++)i.sunShadowMatrix[x+O]=q.getMatrix(O),i.sunShadowCascade[x+O]=q._cascadeData[O];x+=k,p++}i.sun[f]=H,f++}else if(R.isDirectionalLight){const H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const q=R.shadow,Z=e.get(R);Z.shadowIntensity=q.intensity,Z.shadowBias=q.bias,Z.shadowNormalBias=q.normalBias,Z.shadowRadius=q.radius,Z.shadowMapSize=q.mapSize,i.directionalShadow[m]=Z,i.directionalShadowMap[m]=F,i.directionalShadowMatrix[m]=R.shadow.matrix,T++}i.directional[m]=H,m++}else if(R.isSpotLight){const H=t.get(R);H.position.setFromMatrixPosition(R.matrixWorld),H.color.copy(I).multiplyScalar(L),H.distance=z,H.coneCos=Math.cos(R.angle),H.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),H.decay=R.decay,i.spot[M]=H;const q=R.shadow;if(R.map&&(i.spotLightMap[b]=R.map,b++,q.updateMatrices(R),R.castShadow&&C++),i.spotLightMatrix[M]=q.matrix,R.castShadow){const Z=e.get(R);Z.shadowIntensity=q.intensity,Z.shadowBias=q.bias,Z.shadowNormalBias=q.normalBias,Z.shadowRadius=q.radius,Z.shadowMapSize=q.mapSize,i.spotShadow[M]=Z,i.spotShadowMap[M]=F,v++}M++}else if(R.isRectAreaLight){const H=t.get(R);H.color.copy(I).multiplyScalar(L),H.halfWidth.set(R.width*.5,0,0),H.halfHeight.set(0,R.height*.5,0),i.rectArea[y]=H,y++}else if(R.isPointLight){const H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),H.distance=R.distance,H.decay=R.decay,R.castShadow){const q=R.shadow,Z=e.get(R);Z.shadowIntensity=q.intensity,Z.shadowBias=q.bias,Z.shadowNormalBias=q.normalBias,Z.shadowRadius=q.radius,Z.shadowMapSize=q.mapSize,Z.shadowCameraNear=q.camera.near,Z.shadowCameraFar=q.camera.far,i.pointShadow[g]=Z,i.pointShadowMap[g]=F,i.pointShadowMatrix[g]=R.shadow.matrix,w++}i.point[g]=H,g++}else if(R.isHemisphereLight){const H=t.get(R);H.skyColor.copy(R.color).multiplyScalar(L),H.groundColor.copy(R.groundColor).multiplyScalar(L),i.hemi[_]=H,_++}}y>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=qt.LTC_FLOAT_1,i.rectAreaLTC2=qt.LTC_FLOAT_2):(i.rectAreaLTC1=qt.LTC_HALF_1,i.rectAreaLTC2=qt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const E=i.hash;(E.sunLength!==f||E.directionalLength!==m||E.pointLength!==g||E.spotLength!==M||E.rectAreaLength!==y||E.hemiLength!==_||E.numSunShadows!==p||E.numDirectionalShadows!==T||E.numPointShadows!==w||E.numSpotShadows!==v||E.numSpotMaps!==b)&&(i.sun.length=f,i.directional.length=m,i.spot.length=M,i.rectArea.length=y,i.point.length=g,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+b-C,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=C,E.sunLength=f,E.directionalLength=m,E.pointLength=g,E.spotLength=M,E.rectAreaLength=y,E.hemiLength=_,E.numSunShadows=p,E.numDirectionalShadows=T,E.numPointShadows=w,E.numSpotShadows=v,E.numSpotMaps=b,i.version=fy++)}function c(l,u){let h=0,d=0,f=0,p=0,x=0,m=0;const g=u.matrixWorldInverse;for(let M=0,y=l.length;M<y;M++){const _=l[M];if(_.isSunLight){const T=i.sun[h];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),h++}else if(_.isDirectionalLight){const T=i.directional[d];T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),d++}else if(_.isSpotLight){const T=i.spot[p];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),p++}else if(_.isRectAreaLight){const T=i.rectArea[x];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),o.identity(),r.copy(_.matrixWorld),r.premultiply(g),o.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),x++}else if(_.isPointLight){const T=i.point[f];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),f++}else if(_.isHemisphereLight){const T=i.hemi[m];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:i}}function Gf(n){const t=new my(n),e=[],i=[],s=[];function r(h){u.camera=h,e.length=0,i.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):e.push(h)}function a(h){i.push(h)}function c(){t.setup(e),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function l(h){t.setupView(e,h)}const u={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function gy(n){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Gf(n),t.set(s,[a])):r>=o.length?(a=new Gf(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}const xy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vy=`uniform sampler2D shadow_pass;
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
}`,My=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],_y=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],Vf=new we,Yr=new V,Rl=new V;function yy(n,t,e){let i=new Ao;const s=new Nt,r=new Nt,o=new Ne,a=new Lx,c=new Dx,l={},u=e.maxTextureSize,h={[Ps]:xn,[xn]:Ps,[fe]:fe},d=new Mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Nt},radius:{value:4}},vertexShader:xy,fragmentShader:vy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new ue;p.setAttribute("position",new li(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Rt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=uo;let g=this.type;this.render=function(w,v,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===Ag&&(ae("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=uo);const C=n.getRenderTarget(),E=n.getActiveCubeFace(),S=n.getActiveMipmapLevel(),A=n.state;A.setBlending(xr),A.buffers.depth.getReversed()===!0?A.buffers.color.setClear(0,0,0,0):A.buffers.color.setClear(1,1,1,1),A.buffers.depth.setTest(!0),A.setScissorTest(!1);const R=g!==this.type;R&&v.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(L=>L.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,L=w.length;I<L;I++){const z=w[I],F=z.shadow;if(F===void 0){ae("WebGLShadowMap:",z,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);const H=F.getFrameExtents();s.multiply(H),r.copy(F.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/H.x),s.x=r.x*H.x,F.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/H.y),s.y=r.y*H.y,F.mapSize.y=r.y));const q=n.state.buffers.depth.getReversed();if(F.camera._reversedDepth=q,F.map===null||R===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===eo){if(z.isPointLight){ae("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new ci(s.x,s.y,{format:Ls,type:fi,minFilter:Sn,magFilter:Sn,generateMipmaps:!1}),F.map.texture.name=z.name+".shadowMap",F.map.depthTexture=new Er(s.x,s.y,Rn),F.map.depthTexture.name=z.name+".shadowMapDepth",F.map.depthTexture.format=Ni,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=He,F.map.depthTexture.magFilter=He}else z.isPointLight?(F.map=new $h(s.x),F.map.depthTexture=new Bp(s.x,di)):(F.map=new ci(s.x,s.y),F.map.depthTexture=new Er(s.x,s.y,di)),F.map.depthTexture.name=z.name+".shadowMap",F.map.depthTexture.format=Ni,this.type===uo?(F.map.depthTexture.compareFunction=q?Ep:wp,F.map.depthTexture.minFilter=Sn,F.map.depthTexture.magFilter=Sn):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=He,F.map.depthTexture.magFilter=He);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);const Z=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();z.isPointLight!==!0&&F.updateMatrices(z,b);const k=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:b.layers;for(let O=0;O<Z;O++){const B=F.getCamera(O);if(z.isPointLight){const G=F.camera,$=F.matrix,K=z.distance||G.far;K!==G.far&&(G.far=K,G.updateProjectionMatrix()),Yr.setFromMatrixPosition(z.matrixWorld),G.position.copy(Yr),Rl.copy(G.position),Rl.add(My[O]),G.up.copy(_y[O]),G.lookAt(Rl),G.updateMatrixWorld(),$.makeTranslation(-Yr.x,-Yr.y,-Yr.z),Vf.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Vf,G.coordinateSystem,G.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)n.setRenderTarget(F.map,O),n.clear();else{O===0&&(n.setRenderTarget(F.map),n.clear());const G=F.getViewport(O);o.set(r.x*G.x,r.y*G.y,r.x*G.z,r.y*G.w),A.viewport(o)}i=F.getFrustum(O),_(v,b,B,z,k,this.type)}F.isPointLightShadow!==!0&&this.type===eo&&M(F,b),F.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(C,E,S)};function M(w,v){const b=t.update(x);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new ci(s.x,s.y,{format:Ls,type:fi}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(v,null,b,d,x,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(v,null,b,f,x,null)}function y(w,v,b,C){let E=null;const S=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(S!==void 0)E=S;else if(E=b.isPointLight===!0?c:a,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const A=E.uuid,R=v.uuid;let I=l[A];I===void 0&&(I={},l[A]=I);let L=I[R];L===void 0&&(L=E.clone(),I[R]=L,v.addEventListener("dispose",T)),E=L}if(E.visible=v.visible,E.wireframe=v.wireframe,C===eo?E.side=v.shadowSide!==null?v.shadowSide:v.side:E.side=v.shadowSide!==null?v.shadowSide:h[v.side],E.alphaMap=v.alphaMap,E.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,E.map=v.map,E.clipShadows=v.clipShadows,E.clippingPlanes=v.clippingPlanes,E.clipIntersection=v.clipIntersection,E.displacementMap=v.displacementMap,E.displacementScale=v.displacementScale,E.displacementBias=v.displacementBias,E.wireframeLinewidth=v.wireframeLinewidth,E.linewidth=v.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const A=n.properties.get(E);A.light=b}return E}function _(w,v,b,C,E,S){if(w.visible===!1)return;if(w.layers.test(E)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&S===eo)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);const I=t.update(w),L=w.material;if(Array.isArray(L)){const z=I.groups;for(let F=0,H=z.length;F<H;F++){const q=z[F],Z=L[q.materialIndex];if(Z&&Z.visible){const k=y(w,Z,C,S);w.onBeforeShadow(n,w,v,b,I,k,q),n.renderBufferDirect(b,null,I,k,w,q),w.onAfterShadow(n,w,v,b,I,k,q)}}}else if(L.visible){const z=y(w,L,C,S);w.onBeforeShadow(n,w,v,b,I,z,null),n.renderBufferDirect(b,null,I,z,w,null),w.onAfterShadow(n,w,v,b,I,z,null)}}const R=w.children;for(let I=0,L=R.length;I<L;I++)_(R[I],v,b,C,E,S)}function T(w){w.target.removeEventListener("dispose",T);for(const b in l){const C=l[b],E=w.target.uuid;E in C&&(C[E].dispose(),delete C[E])}}}function Sy(n,t){function e(){let Q=!1;const Et=new Ne;let It=null;const kt=new Ne(0,0,0,0);return{setMask:function(Ft){It!==Ft&&!Q&&(n.colorMask(Ft,Ft,Ft,Ft),It=Ft)},setLocked:function(Ft){Q=Ft},setClear:function(Ft,Bt,ee,At,se){se===!0&&(Ft*=At,Bt*=At,ee*=At),Et.set(Ft,Bt,ee,At),kt.equals(Et)===!1&&(n.clearColor(Ft,Bt,ee,At),kt.copy(Et))},reset:function(){Q=!1,It=null,kt.set(-1,0,0,0)}}}function i(){let Q=!1,Et=!1,It=null,kt=null,Ft=null;return{setReversed:function(Bt){if(Et!==Bt){const ee=t.get("EXT_clip_control");Bt?ee.clipControlEXT(ee.LOWER_LEFT_EXT,ee.ZERO_TO_ONE_EXT):ee.clipControlEXT(ee.LOWER_LEFT_EXT,ee.NEGATIVE_ONE_TO_ONE_EXT),Et=Bt;const At=Ft;Ft=null,this.setClear(At)}},getReversed:function(){return Et},setTest:function(Bt){Bt?J(n.DEPTH_TEST):tt(n.DEPTH_TEST)},setMask:function(Bt){It!==Bt&&!Q&&(n.depthMask(Bt),It=Bt)},setFunc:function(Bt){if(Et&&(Bt=o1[Bt]),kt!==Bt){switch(Bt){case uu:n.depthFunc(n.NEVER);break;case hu:n.depthFunc(n.ALWAYS);break;case du:n.depthFunc(n.LESS);break;case So:n.depthFunc(n.LEQUAL);break;case fu:n.depthFunc(n.EQUAL);break;case pu:n.depthFunc(n.GEQUAL);break;case nc:n.depthFunc(n.GREATER);break;case mu:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}kt=Bt}},setLocked:function(Bt){Q=Bt},setClear:function(Bt){Ft!==Bt&&(Ft=Bt,Et&&(Bt=1-Bt),n.clearDepth(Bt))},reset:function(){Q=!1,It=null,kt=null,Ft=null,Et=!1}}}function s(){let Q=!1,Et=null,It=null,kt=null,Ft=null,Bt=null,ee=null,At=null,se=null;return{setTest:function(Zt){Q||(Zt?J(n.STENCIL_TEST):tt(n.STENCIL_TEST))},setMask:function(Zt){Et!==Zt&&!Q&&(n.stencilMask(Zt),Et=Zt)},setFunc:function(Zt,zt,Ht){(It!==Zt||kt!==zt||Ft!==Ht)&&(n.stencilFunc(Zt,zt,Ht),It=Zt,kt=zt,Ft=Ht)},setOp:function(Zt,zt,Ht){(Bt!==Zt||ee!==zt||At!==Ht)&&(n.stencilOp(Zt,zt,Ht),Bt=Zt,ee=zt,At=Ht)},setLocked:function(Zt){Q=Zt},setClear:function(Zt){se!==Zt&&(n.clearStencil(Zt),se=Zt)},reset:function(){Q=!1,Et=null,It=null,kt=null,Ft=null,Bt=null,ee=null,At=null,se=null}}}const r=new e,o=new i,a=new s;let c={};const l=new WeakMap;let u={},h={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,y=null,_=null,T=null,w=null,v=null,b=new $t(0,0,0),C=0,E=!1,S=null,A=null,R=null,I=null,L=null;const z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,H=0;const q=n.getParameter(n.VERSION);q.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(q)[1]),F=H>=1):q.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),F=H>=2);let Z=null,k={};const O=n.getParameter(n.SCISSOR_BOX),B=n.getParameter(n.VIEWPORT),G=new Ne().fromArray(O),$=new Ne().fromArray(B);function K(Q,Et,It,kt){const Ft=new Uint8Array(4),Bt=n.createTexture();n.bindTexture(Q,Bt),n.texParameteri(Q,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(Q,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ee=0;ee<It;ee++)Q===n.TEXTURE_3D||Q===n.TEXTURE_2D_ARRAY?n.texImage3D(Et,0,n.RGBA,1,1,kt,0,n.RGBA,n.UNSIGNED_BYTE,Ft):n.texImage2D(Et+ee,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ft);return Bt}const nt={};nt[n.TEXTURE_2D]=K(n.TEXTURE_2D,n.TEXTURE_2D,1),nt[n.TEXTURE_CUBE_MAP]=K(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),nt[n.TEXTURE_2D_ARRAY]=K(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),nt[n.TEXTURE_3D]=K(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),J(n.DEPTH_TEST),o.setFunc(So),et(!1),rt(Td),J(n.CULL_FACE),W(xr);function J(Q){u[Q]!==!0&&(n.enable(Q),u[Q]=!0)}function tt(Q){u[Q]!==!1&&(n.disable(Q),u[Q]=!1)}function ft(Q,Et){return Q===n.FRAMEBUFFER?d[n.DRAW_FRAMEBUFFER]===Et&&d[n.READ_FRAMEBUFFER]===Et?!1:(n.bindFramebuffer(n.FRAMEBUFFER,Et),d[n.DRAW_FRAMEBUFFER]=Et,d[n.READ_FRAMEBUFFER]=Et,!0):d[Q]===Et?!1:(n.bindFramebuffer(Q,Et),d[Q]=Et,!0)}function ot(Q){return Q===n.FRAMEBUFFER&&(Q=n.DRAW_FRAMEBUFFER),d[Q]||null}function D(Q,Et){let It=p,kt=!1;if(Q){It=f.get(Et),It===void 0&&(It=[],f.set(Et,It));const Ft=Q.textures;if(It.length!==Ft.length||It[0]!==n.COLOR_ATTACHMENT0){for(let Bt=0,ee=Ft.length;Bt<ee;Bt++)It[Bt]=n.COLOR_ATTACHMENT0+Bt;It.length=Ft.length,kt=!0}}else It[0]!==n.BACK&&(It[0]=n.BACK,kt=!0);kt&&n.drawBuffers(It)}function it(Q){return x!==Q?(n.useProgram(Q),x=Q,!0):!1}const j={[lr]:n.FUNC_ADD,[Cg]:n.FUNC_SUBTRACT,[Pg]:n.FUNC_REVERSE_SUBTRACT};j[Ig]=n.MIN,j[Lg]=n.MAX;const Y={[Dg]:n.ZERO,[Ng]:n.ONE,[kg]:n.SRC_COLOR,[ap]:n.SRC_ALPHA,[Hg]:n.SRC_ALPHA_SATURATE,[Og]:n.DST_COLOR,[zg]:n.DST_ALPHA,[Ug]:n.ONE_MINUS_SRC_COLOR,[cp]:n.ONE_MINUS_SRC_ALPHA,[Bg]:n.ONE_MINUS_DST_COLOR,[Fg]:n.ONE_MINUS_DST_ALPHA,[Gg]:n.CONSTANT_COLOR,[Vg]:n.ONE_MINUS_CONSTANT_COLOR,[Wg]:n.CONSTANT_ALPHA,[qg]:n.ONE_MINUS_CONSTANT_ALPHA};function W(Q,Et,It,kt,Ft,Bt,ee,At,se,Zt){if(Q===xr){m===!0&&(tt(n.BLEND),m=!1);return}if(m===!1&&(J(n.BLEND),m=!0),Q!==Rg){if(Q!==g||Zt!==E){if((M!==lr||T!==lr)&&(n.blendEquation(n.FUNC_ADD),M=lr,T=lr),Zt)switch(Q){case ho:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ec:n.blendFunc(n.ONE,n.ONE);break;case Ad:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Rd:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ye("WebGLState: Invalid blending: ",Q);break}else switch(Q){case ho:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ec:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ad:ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Rd:ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ye("WebGLState: Invalid blending: ",Q);break}y=null,_=null,w=null,v=null,b.set(0,0,0),C=0,g=Q,E=Zt}return}Ft=Ft||Et,Bt=Bt||It,ee=ee||kt,(Et!==M||Ft!==T)&&(n.blendEquationSeparate(j[Et],j[Ft]),M=Et,T=Ft),(It!==y||kt!==_||Bt!==w||ee!==v)&&(n.blendFuncSeparate(Y[It],Y[kt],Y[Bt],Y[ee]),y=It,_=kt,w=Bt,v=ee),(At.equals(b)===!1||se!==C)&&(n.blendColor(At.r,At.g,At.b,se),b.copy(At),C=se),g=Q,E=!1}function dt(Q,Et){Q.side===fe?tt(n.CULL_FACE):J(n.CULL_FACE);let It=Q.side===xn;Et&&(It=!It),et(It),Q.blending===ho&&Q.transparent===!1?W(xr):W(Q.blending,Q.blendEquation,Q.blendSrc,Q.blendDst,Q.blendEquationAlpha,Q.blendSrcAlpha,Q.blendDstAlpha,Q.blendColor,Q.blendAlpha,Q.premultipliedAlpha),o.setFunc(Q.depthFunc),o.setTest(Q.depthTest),o.setMask(Q.depthWrite),r.setMask(Q.colorWrite);const kt=Q.stencilWrite;a.setTest(kt),kt&&(a.setMask(Q.stencilWriteMask),a.setFunc(Q.stencilFunc,Q.stencilRef,Q.stencilFuncMask),a.setOp(Q.stencilFail,Q.stencilZFail,Q.stencilZPass)),Mt(Q.polygonOffset,Q.polygonOffsetFactor,Q.polygonOffsetUnits),Q.alphaToCoverage===!0?J(n.SAMPLE_ALPHA_TO_COVERAGE):tt(n.SAMPLE_ALPHA_TO_COVERAGE)}function et(Q){S!==Q&&(Q?n.frontFace(n.CW):n.frontFace(n.CCW),S=Q)}function rt(Q){Q!==Eg?(J(n.CULL_FACE),Q!==A&&(Q===Td?n.cullFace(n.BACK):Q===Tg?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):tt(n.CULL_FACE),A=Q}function at(Q){Q!==R&&(F&&n.lineWidth(Q),R=Q)}function Mt(Q,Et,It){Q?(J(n.POLYGON_OFFSET_FILL),(I!==Et||L!==It)&&(I=Et,L=It,o.getReversed()&&(Et=-Et,It=-It),n.polygonOffset(Et,It))):tt(n.POLYGON_OFFSET_FILL)}function Tt(Q){Q?J(n.SCISSOR_TEST):tt(n.SCISSOR_TEST)}function Ct(Q){Q===void 0&&(Q=n.TEXTURE0+z-1),Z!==Q&&(n.activeTexture(Q),Z=Q)}function X(Q,Et,It){It===void 0&&(Z===null?It=n.TEXTURE0+z-1:It=Z);let kt=k[It];kt===void 0&&(kt={type:void 0,texture:void 0},k[It]=kt),(kt.type!==Q||kt.texture!==Et)&&(Z!==It&&(n.activeTexture(It),Z=It),n.bindTexture(Q,Et||nt[Q]),kt.type=Q,kt.texture=Et)}function Kt(){const Q=k[Z];Q!==void 0&&Q.type!==void 0&&(n.bindTexture(Q.type,null),Q.type=void 0,Q.texture=void 0)}function lt(){try{n.compressedTexImage2D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function Pt(){try{n.compressedTexImage3D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function yt(){try{n.texSubImage2D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function mt(){try{n.texSubImage3D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function ut(){try{n.compressedTexSubImage2D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function ht(){try{n.compressedTexSubImage3D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function N(){try{n.texStorage2D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function P(){try{n.texStorage3D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function st(){try{n.texImage2D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function xt(){try{n.texImage3D(...arguments)}catch(Q){ye("WebGLState:",Q)}}function pt(Q){return h[Q]!==void 0?h[Q]:n.getParameter(Q)}function bt(Q,Et){h[Q]!==Et&&(n.pixelStorei(Q,Et),h[Q]=Et)}function Lt(Q){G.equals(Q)===!1&&(n.scissor(Q.x,Q.y,Q.z,Q.w),G.copy(Q))}function St(Q){$.equals(Q)===!1&&(n.viewport(Q.x,Q.y,Q.z,Q.w),$.copy(Q))}function wt(Q,Et){let It=l.get(Et);It===void 0&&(It=new WeakMap,l.set(Et,It));let kt=It.get(Q);kt===void 0&&(kt=n.getUniformBlockIndex(Et,Q.name),n.uniformBlockBinding(Et,kt,kt),It.set(Q,kt))}function Ut(Q,Et,It){const Ft=l.get(Et).get(Q);c[Ft]!==It&&(n.bindBufferBase(n.UNIFORM_BUFFER,Ft,It),c[Ft]=It)}function Wt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},h={},Z=null,k={},d={},c={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,y=null,_=null,T=null,w=null,v=null,b=new $t(0,0,0),C=0,E=!1,S=null,A=null,R=null,I=null,L=null,G.set(0,0,n.canvas.width,n.canvas.height),$.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:J,disable:tt,bindFramebuffer:ft,getBoundFramebuffer:ot,drawBuffers:D,useProgram:it,setBlending:W,setMaterial:dt,setFlipSided:et,setCullFace:rt,setLineWidth:at,setPolygonOffset:Mt,setScissorTest:Tt,activeTexture:Ct,bindTexture:X,unbindTexture:Kt,compressedTexImage2D:lt,compressedTexImage3D:Pt,texImage2D:st,texImage3D:xt,pixelStorei:bt,getParameter:pt,updateUBOMapping:wt,uniformBlockBinding:Ut,texStorage2D:N,texStorage3D:P,texSubImage2D:yt,texSubImage3D:mt,compressedTexSubImage2D:ut,compressedTexSubImage3D:ht,scissor:Lt,viewport:St,reset:Wt}}function by(n,t,e,i,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Nt,u=new WeakMap,h=new Set;let d;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(N=>p.delete(N));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(N,P){return m?new OffscreenCanvas(N,P):ac("canvas")}function M(N,P,st){let xt=1;const pt=ht(N);if((pt.width>st||pt.height>st)&&(xt=st/Math.max(pt.width,pt.height)),xt<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){const bt=Math.floor(xt*pt.width),Lt=Math.floor(xt*pt.height);d===void 0&&(d=g(bt,Lt));const St=P?g(bt,Lt):d;return St.width=bt,St.height=Lt,St.getContext("2d").drawImage(N,0,0,bt,Lt),ae("WebGLRenderer: Texture has been resized from ("+pt.width+"x"+pt.height+") to ("+bt+"x"+Lt+")."),St}else return"data"in N&&ae("WebGLRenderer: Image in DataTexture is too big ("+pt.width+"x"+pt.height+")."),N;return N}function y(N){return N.type===Rn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:N.generateMipmaps}function _(N){n.generateMipmap(N)}function T(N){return N.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?n.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(N,P,st,xt,pt,bt=!1){if(N!==null){if(n[N]!==void 0)return n[N];ae("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let Lt;xt&&(Lt=t.get("EXT_texture_norm16"),Lt||ae("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let St=P;if(P===n.RED&&(st===n.FLOAT&&(St=n.R32F),st===n.HALF_FLOAT&&(St=n.R16F),st===n.UNSIGNED_BYTE&&(St=n.R8),st===n.UNSIGNED_SHORT&&Lt&&(St=Lt.R16_EXT),st===n.SHORT&&Lt&&(St=Lt.R16_SNORM_EXT)),P===n.RED_INTEGER&&(st===n.UNSIGNED_BYTE&&(St=n.R8UI),st===n.UNSIGNED_SHORT&&(St=n.R16UI),st===n.UNSIGNED_INT&&(St=n.R32UI),st===n.BYTE&&(St=n.R8I),st===n.SHORT&&(St=n.R16I),st===n.INT&&(St=n.R32I)),P===n.RG&&(st===n.FLOAT&&(St=n.RG32F),st===n.HALF_FLOAT&&(St=n.RG16F),st===n.UNSIGNED_BYTE&&(St=n.RG8),st===n.UNSIGNED_SHORT&&Lt&&(St=Lt.RG16_EXT),st===n.SHORT&&Lt&&(St=Lt.RG16_SNORM_EXT)),P===n.RG_INTEGER&&(st===n.UNSIGNED_BYTE&&(St=n.RG8UI),st===n.UNSIGNED_SHORT&&(St=n.RG16UI),st===n.UNSIGNED_INT&&(St=n.RG32UI),st===n.BYTE&&(St=n.RG8I),st===n.SHORT&&(St=n.RG16I),st===n.INT&&(St=n.RG32I)),P===n.RGB_INTEGER&&(st===n.UNSIGNED_BYTE&&(St=n.RGB8UI),st===n.UNSIGNED_SHORT&&(St=n.RGB16UI),st===n.UNSIGNED_INT&&(St=n.RGB32UI),st===n.BYTE&&(St=n.RGB8I),st===n.SHORT&&(St=n.RGB16I),st===n.INT&&(St=n.RGB32I)),P===n.RGBA_INTEGER&&(st===n.UNSIGNED_BYTE&&(St=n.RGBA8UI),st===n.UNSIGNED_SHORT&&(St=n.RGBA16UI),st===n.UNSIGNED_INT&&(St=n.RGBA32UI),st===n.BYTE&&(St=n.RGBA8I),st===n.SHORT&&(St=n.RGBA16I),st===n.INT&&(St=n.RGBA32I)),P===n.RGB&&(st===n.UNSIGNED_SHORT&&Lt&&(St=Lt.RGB16_EXT),st===n.SHORT&&Lt&&(St=Lt.RGB16_SNORM_EXT),st===n.UNSIGNED_INT_5_9_9_9_REV&&(St=n.RGB9_E5),st===n.UNSIGNED_INT_10F_11F_11F_REV&&(St=n.R11F_G11F_B10F)),P===n.RGBA){const wt=bt?oc:Me.getTransfer(pt);st===n.FLOAT&&(St=n.RGBA32F),st===n.HALF_FLOAT&&(St=n.RGBA16F),st===n.UNSIGNED_BYTE&&(St=wt===Ae?n.SRGB8_ALPHA8:n.RGBA8),st===n.UNSIGNED_SHORT&&Lt&&(St=Lt.RGBA16_EXT),st===n.SHORT&&Lt&&(St=Lt.RGBA16_SNORM_EXT),st===n.UNSIGNED_SHORT_4_4_4_4&&(St=n.RGBA4),st===n.UNSIGNED_SHORT_5_5_5_1&&(St=n.RGB5_A1)}return(St===n.R16F||St===n.R32F||St===n.RG16F||St===n.RG32F||St===n.RGBA16F||St===n.RGBA32F)&&t.get("EXT_color_buffer_float"),St}function v(N,P){let st;return N?P===null||P===di||P===br?st=n.DEPTH24_STENCIL8:P===Rn?st=n.DEPTH32F_STENCIL8:P===bo&&(st=n.DEPTH24_STENCIL8,ae("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):P===null||P===di||P===br?st=n.DEPTH_COMPONENT24:P===Rn?st=n.DEPTH_COMPONENT32F:P===bo&&(st=n.DEPTH_COMPONENT16),st}function b(N,P){return y(N)===!0||N.isFramebufferTexture&&N.minFilter!==He&&N.minFilter!==Sn?Math.log2(Math.max(P.width,P.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?P.mipmaps.length:1}function C(N){const P=new WeakRef(N);i.get(N).__ref=P,p.add(P),x.register(N,P,P)}function E(N){const P=i.get(N).__ref;P!==void 0&&(p.delete(P),x.unregister(P))}function S(N){R(N.target)}function A(N){I(N.target)}function R(N){N.removeEventListener("dispose",S),E(N),z(N),N.isVideoTexture&&u.delete(N),N.isHTMLTexture&&h.delete(N)}function I(N){N.removeEventListener("dispose",A),E(N),H(N)}function L(){for(const N of p){const P=N.deref();P!==void 0&&(P.isRenderTarget===!0?I(P):R(P))}p.clear(),h.clear()}function z(N){const P=i.get(N);if(P.__webglInit===void 0)return;const st=N.source,xt=f.get(st);if(xt){const pt=xt[P.__cacheKey];pt.usedTimes--,pt.usedTimes===0&&F(N),Object.keys(xt).length===0&&f.delete(st)}i.remove(N)}function F(N){const P=i.get(N);n.deleteTexture(P.__webglTexture);const st=N.source,xt=f.get(st);delete xt[P.__cacheKey],o.memory.textures--}function H(N){const P=i.get(N);P.__depthDisposeCallback&&P.__depthDisposeCallback();const st=N.depthTexture;if(st&&st.renderTarget===N&&R(st),N.isWebGLCubeRenderTarget)for(let pt=0;pt<6;pt++){if(Array.isArray(P.__webglFramebuffer[pt]))for(let bt=0;bt<P.__webglFramebuffer[pt].length;bt++)n.deleteFramebuffer(P.__webglFramebuffer[pt][bt]);else n.deleteFramebuffer(P.__webglFramebuffer[pt]);P.__webglDepthbuffer&&n.deleteRenderbuffer(P.__webglDepthbuffer[pt])}else{if(Array.isArray(P.__webglFramebuffer))for(let pt=0;pt<P.__webglFramebuffer.length;pt++)n.deleteFramebuffer(P.__webglFramebuffer[pt]);else n.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer&&n.deleteRenderbuffer(P.__webglDepthbuffer),P.__webglMultisampledFramebuffer&&n.deleteFramebuffer(P.__webglMultisampledFramebuffer),P.__webglColorRenderbuffer)for(let pt=0;pt<P.__webglColorRenderbuffer.length;pt++)P.__webglColorRenderbuffer[pt]&&n.deleteRenderbuffer(P.__webglColorRenderbuffer[pt]);P.__webglDepthRenderbuffer&&n.deleteRenderbuffer(P.__webglDepthRenderbuffer)}const xt=N.textures;for(let pt=0,bt=xt.length;pt<bt;pt++){const Lt=i.get(xt[pt]);Lt.__webglTexture&&(n.deleteTexture(Lt.__webglTexture),o.memory.textures--),i.remove(xt[pt])}i.remove(N)}let q=0;function Z(){q=0}function k(){return q}function O(N){q=N}function B(){const N=q;return N>=s.maxTextures&&ae("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,N}function G(N){const P=[];return P.push(N.wrapS),P.push(N.wrapT),P.push(N.wrapR||0),P.push(N.magFilter),P.push(N.minFilter),P.push(N.anisotropy),P.push(N.internalFormat),P.push(N.format),P.push(N.type),P.push(N.generateMipmaps),P.push(N.mipmapsAutoUpdate),P.push(N.premultiplyAlpha),P.push(N.flipY),P.push(N.unpackAlignment),P.push(N.colorSpace),P.join()}function $(N,P){const st=i.get(N);if(N.isVideoTexture&&mt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&st.__version!==N.version){const xt=N.image;if(xt===null)ae("WebGLRenderer: Texture marked for update but no image data found.");else if(xt.complete===!1)ae("WebGLRenderer: Texture marked for update but image is incomplete");else{W(st,N,P);return}}else N.isExternalTexture&&(st.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,st.__webglTexture,n.TEXTURE0+P)}function K(N,P){const st=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&st.__version!==N.version){W(st,N,P);return}else N.isExternalTexture&&(st.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,st.__webglTexture,n.TEXTURE0+P)}function nt(N,P){const st=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&st.__version!==N.version){W(st,N,P);return}e.bindTexture(n.TEXTURE_3D,st.__webglTexture,n.TEXTURE0+P)}function J(N,P){const st=i.get(N);if(N.version>0&&st.__version!==N.version){dt(st,N,P);return}e.bindTexture(n.TEXTURE_CUBE_MAP,st.__webglTexture,n.TEXTURE0+P)}const tt={[gu]:n.REPEAT,[Ci]:n.CLAMP_TO_EDGE,[xu]:n.MIRRORED_REPEAT},ft={[He]:n.NEAREST,[Jc]:n.NEAREST_MIPMAP_NEAREST,[Cd]:n.NEAREST_MIPMAP_LINEAR,[Sn]:n.LINEAR,[Yg]:n.LINEAR_MIPMAP_NEAREST,[Sr]:n.LINEAR_MIPMAP_LINEAR},ot={[Qg]:n.NEVER,[Tp]:n.ALWAYS,[jg]:n.LESS,[wp]:n.LEQUAL,[t1]:n.EQUAL,[Ep]:n.GEQUAL,[e1]:n.GREATER,[n1]:n.NOTEQUAL};function D(N,P){let st=P.magFilter,xt=P.minFilter;if(P.type===Rn&&P.format!==Ni&&P.format!==Ai&&t.has("OES_texture_float_linear")===!1&&((st!==He||xt!==He&&xt!==Jc)&&Pi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),st=He,xt=xt!==He&&xt!==Sn&&P.mipmaps.length>0?Jc:He),n.texParameteri(N,n.TEXTURE_WRAP_S,tt[P.wrapS]),n.texParameteri(N,n.TEXTURE_WRAP_T,tt[P.wrapT]),(N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY)&&n.texParameteri(N,n.TEXTURE_WRAP_R,tt[P.wrapR]),n.texParameteri(N,n.TEXTURE_MAG_FILTER,ft[st]),n.texParameteri(N,n.TEXTURE_MIN_FILTER,ft[xt]),P.compareFunction&&(n.texParameteri(N,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(N,n.TEXTURE_COMPARE_FUNC,ot[P.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===He||P.minFilter!==Cd&&P.minFilter!==Sr||P.type===Rn&&t.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||i.get(P).__currentAnisotropy){const pt=t.get("EXT_texture_filter_anisotropic");n.texParameterf(N,pt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,s.getMaxAnisotropy())),i.get(P).__currentAnisotropy=P.anisotropy}}}function it(N,P){let st=!1;N.__webglInit===void 0&&(N.__webglInit=!0,P.addEventListener("dispose",S),C(P));const xt=P.source;let pt=f.get(xt);pt===void 0&&(pt={},f.set(xt,pt));const bt=G(P);if(bt!==N.__cacheKey){pt[bt]===void 0&&(pt[bt]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,st=!0),pt[bt].usedTimes++;const Lt=pt[N.__cacheKey];Lt!==void 0&&(pt[N.__cacheKey].usedTimes--,Lt.usedTimes===0&&F(P)),N.__cacheKey=bt,N.__webglTexture=pt[bt].texture}return st}function j(N,P,st){return Math.floor(Math.floor(N/st)/P)}function Y(N,P,st,xt){const bt=N.updateRanges;if(bt.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,P.width,P.height,st,xt,P.data);else{bt.sort((Wt,Q)=>Wt.start-Q.start);let Lt=0;for(let Wt=1;Wt<bt.length;Wt++){const Q=bt[Lt],Et=bt[Wt],It=Q.start+Q.count,kt=j(Et.start,P.width,4),Ft=j(Q.start,P.width,4);Et.start<=It+1&&kt===Ft&&j(Et.start+Et.count-1,P.width,4)===kt?Q.count=Math.max(Q.count,Et.start+Et.count-Q.start):(++Lt,bt[Lt]=Et)}bt.length=Lt+1;const St=e.getParameter(n.UNPACK_ROW_LENGTH),wt=e.getParameter(n.UNPACK_SKIP_PIXELS),Ut=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,P.width);for(let Wt=0,Q=bt.length;Wt<Q;Wt++){const Et=bt[Wt],It=Math.floor(Et.start/4),kt=Math.ceil(Et.count/4),Ft=It%P.width,Bt=Math.floor(It/P.width),ee=kt,At=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,Ft),e.pixelStorei(n.UNPACK_SKIP_ROWS,Bt),e.texSubImage2D(n.TEXTURE_2D,0,Ft,Bt,ee,At,st,xt,P.data)}N.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,St),e.pixelStorei(n.UNPACK_SKIP_PIXELS,wt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Ut)}}function W(N,P,st){let xt=n.TEXTURE_2D;(P.isDataArrayTexture||P.isCompressedArrayTexture)&&(xt=n.TEXTURE_2D_ARRAY),P.isData3DTexture&&(xt=n.TEXTURE_3D);const pt=it(N,P),bt=P.source;e.bindTexture(xt,N.__webglTexture,n.TEXTURE0+st);const Lt=i.get(bt);if(bt.version!==Lt.__version||pt===!0){if(e.activeTexture(n.TEXTURE0+st),(typeof ImageBitmap<"u"&&P.image instanceof ImageBitmap)===!1){const At=Me.getPrimaries(Me.workingColorSpace),se=P.colorSpace===Qi?null:Me.getPrimaries(P.colorSpace),Zt=P.colorSpace===Qi||At===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,P.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Zt)}e.pixelStorei(n.UNPACK_ALIGNMENT,P.unpackAlignment);let wt=M(P.image,!1,s.maxTextureSize);wt=ut(P,wt);const Ut=r.convert(P.format,P.colorSpace),Wt=r.convert(P.type);let Q=w(P.internalFormat,Ut,Wt,P.normalized,P.colorSpace,P.isVideoTexture);D(xt,P);let Et;const It=P.mipmaps,kt=P.isVideoTexture!==!0,Ft=Lt.__version===void 0||pt===!0,Bt=bt.dataReady,ee=b(P,wt);if(P.isDepthTexture)Q=v(P.format===Ai,P.type),Ft&&(kt?e.texStorage2D(n.TEXTURE_2D,1,Q,wt.width,wt.height):e.texImage2D(n.TEXTURE_2D,0,Q,wt.width,wt.height,0,Ut,Wt,null));else if(P.isDataTexture)if(It.length>0){kt&&Ft&&e.texStorage2D(n.TEXTURE_2D,ee,Q,It[0].width,It[0].height);for(let At=0,se=It.length;At<se;At++)Et=It[At],kt?Bt&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,Et.width,Et.height,Ut,Wt,Et.data):e.texImage2D(n.TEXTURE_2D,At,Q,Et.width,Et.height,0,Ut,Wt,Et.data);P.generateMipmaps=!1}else kt?(Ft&&e.texStorage2D(n.TEXTURE_2D,ee,Q,wt.width,wt.height),Bt&&Y(P,wt,Ut,Wt)):e.texImage2D(n.TEXTURE_2D,0,Q,wt.width,wt.height,0,Ut,Wt,wt.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){kt&&Ft&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ee,Q,It[0].width,It[0].height,wt.depth);for(let At=0,se=It.length;At<se;At++)if(Et=It[At],P.format!==ii)if(Ut!==null)if(kt){if(Bt)if(P.layerUpdates.size>0){const Zt=Sf(Et.width,Et.height,P.format,P.type);for(const zt of P.layerUpdates){const Ht=Et.data.subarray(zt*Zt/Et.data.BYTES_PER_ELEMENT,(zt+1)*Zt/Et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,zt,Et.width,Et.height,1,Ut,Ht)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,0,Et.width,Et.height,wt.depth,Ut,Et.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,At,Q,Et.width,Et.height,wt.depth,0,Et.data,0,0);else ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?Bt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,0,Et.width,Et.height,wt.depth,Ut,Wt,Et.data):e.texImage3D(n.TEXTURE_2D_ARRAY,At,Q,Et.width,Et.height,wt.depth,0,Ut,Wt,Et.data);P.layerUpdates.size>0&&P.clearLayerUpdates()}else{kt&&Ft&&e.texStorage2D(n.TEXTURE_2D,ee,Q,It[0].width,It[0].height);for(let At=0,se=It.length;At<se;At++)Et=It[At],P.format!==ii?Ut!==null?kt?Bt&&e.compressedTexSubImage2D(n.TEXTURE_2D,At,0,0,Et.width,Et.height,Ut,Et.data):e.compressedTexImage2D(n.TEXTURE_2D,At,Q,Et.width,Et.height,0,Et.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?Bt&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,Et.width,Et.height,Ut,Wt,Et.data):e.texImage2D(n.TEXTURE_2D,At,Q,Et.width,Et.height,0,Ut,Wt,Et.data)}else if(P.isDataArrayTexture)if(kt){if(Ft&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ee,Q,wt.width,wt.height,wt.depth),Bt)if(P.layerUpdates.size>0){const At=Sf(wt.width,wt.height,P.format,P.type);for(const se of P.layerUpdates){const Zt=wt.data.subarray(se*At/wt.data.BYTES_PER_ELEMENT,(se+1)*At/wt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,se,wt.width,wt.height,1,Ut,Wt,Zt)}P.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,wt.width,wt.height,wt.depth,Ut,Wt,wt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Q,wt.width,wt.height,wt.depth,0,Ut,Wt,wt.data);else if(P.isData3DTexture)kt?(Ft&&e.texStorage3D(n.TEXTURE_3D,ee,Q,wt.width,wt.height,wt.depth),Bt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,wt.width,wt.height,wt.depth,Ut,Wt,wt.data)):e.texImage3D(n.TEXTURE_3D,0,Q,wt.width,wt.height,wt.depth,0,Ut,Wt,wt.data);else if(P.isFramebufferTexture){if(Ft)if(kt)e.texStorage2D(n.TEXTURE_2D,ee,Q,wt.width,wt.height);else{let At=wt.width,se=wt.height;for(let Zt=0;Zt<ee;Zt++)e.texImage2D(n.TEXTURE_2D,Zt,Q,At,se,0,Ut,Wt,null),At>>=1,se>>=1}}else if(P.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const At=n.canvas;if(At.getAttribute("content")!=="drawable"&&At.setAttribute("content","drawable"),wt.hasAttribute("drawable")||wt.setAttribute("drawable",""),wt.parentNode!==At){At.appendChild(wt),h.add(P),At.onpaint=Ht=>{const ge=Ht.changedElements;for(const je of h)ge.includes(je.image)&&(je.needsUpdate=!0)},At.requestPaint();return}let se;try{se=At.getElementImageDefaultSize(wt)}catch(Ht){if(Ht.name!=="InvalidStateError")throw Ht;At.requestPaint();return}const Zt=Math.ceil(se.width),zt=Math.ceil(se.height);if(Zt===0||zt===0)return;(Ft||N.__width!==Zt||N.__height!==zt)&&(e.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Zt,zt,0,n.RGBA,n.UNSIGNED_BYTE,null),N.__width=Zt,N.__height=zt),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,wt,{width:Zt,height:zt}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(It.length>0){if(kt&&Ft){const At=ht(It[0]);e.texStorage2D(n.TEXTURE_2D,ee,Q,At.width,At.height)}for(let At=0,se=It.length;At<se;At++)Et=It[At],kt?Bt&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,Ut,Wt,Et):e.texImage2D(n.TEXTURE_2D,At,Q,Ut,Wt,Et);P.generateMipmaps=!1}else if(kt){if(Ft){const At=ht(wt);e.texStorage2D(n.TEXTURE_2D,ee,Q,At.width,At.height)}Bt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,Ut,Wt,wt)}else e.texImage2D(n.TEXTURE_2D,0,Q,Ut,Wt,wt);y(P)&&P.mipmapsAutoUpdate===!0&&_(xt),Lt.__version=bt.version,P.onUpdate&&P.onUpdate(P)}N.__version=P.version}function dt(N,P,st){if(P.image.length!==6)return;const xt=it(N,P),pt=P.source;e.bindTexture(n.TEXTURE_CUBE_MAP,N.__webglTexture,n.TEXTURE0+st);const bt=i.get(pt);if(pt.version!==bt.__version||xt===!0){e.activeTexture(n.TEXTURE0+st);const Lt=Me.getPrimaries(Me.workingColorSpace),St=P.colorSpace===Qi?null:Me.getPrimaries(P.colorSpace),wt=P.colorSpace===Qi||Lt===St?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,P.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,P.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const Ut=P.isCompressedTexture||P.image[0].isCompressedTexture,Wt=P.image[0]&&P.image[0].isDataTexture,Q=[];for(let zt=0;zt<6;zt++)!Ut&&!Wt?Q[zt]=M(P.image[zt],!0,s.maxCubemapSize):Q[zt]=Wt?P.image[zt].image:P.image[zt],Q[zt]=ut(P,Q[zt]);const Et=Q[0],It=r.convert(P.format,P.colorSpace),kt=r.convert(P.type);let Ft=w(P.internalFormat,It,kt,P.normalized,P.colorSpace);const Bt=P.isVideoTexture!==!0,ee=bt.__version===void 0||xt===!0,At=pt.dataReady;let se=b(P,Et);D(n.TEXTURE_CUBE_MAP,P);let Zt;if(P.isDepthTexture){if(Ft=v(P.format===Ai,P.type),ee)if(Bt)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,Ft,Et.width,Et.height);else for(let zt=0;zt<6;zt++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Ft,Et.width,Et.height,0,It,kt,null)}else if(Ut){Bt&&ee&&e.texStorage2D(n.TEXTURE_CUBE_MAP,se,Ft,Et.width,Et.height);for(let zt=0;zt<6;zt++){Zt=Q[zt].mipmaps;for(let Ht=0;Ht<Zt.length;Ht++){const ge=Zt[Ht];P.format!==ii?It!==null?Bt?At&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht,0,0,ge.width,ge.height,It,ge.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht,Ft,ge.width,ge.height,0,ge.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht,0,0,ge.width,ge.height,It,kt,ge.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht,Ft,ge.width,ge.height,0,It,kt,ge.data)}}}else{if(Zt=P.mipmaps,Bt&&ee){Zt.length>0&&se++;const zt=ht(Q[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,se,Ft,zt.width,zt.height)}for(let zt=0;zt<6;zt++)if(Wt){Bt?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,0,0,Q[zt].width,Q[zt].height,It,kt,Q[zt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Ft,Q[zt].width,Q[zt].height,0,It,kt,Q[zt].data);for(let Ht=0;Ht<Zt.length;Ht++){const je=Zt[Ht].image[zt].image;Bt?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht+1,0,0,je.width,je.height,It,kt,je.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht+1,Ft,je.width,je.height,0,It,kt,je.data)}}else{Bt?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,0,0,It,kt,Q[zt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Ft,It,kt,Q[zt]);for(let Ht=0;Ht<Zt.length;Ht++){const ge=Zt[Ht];Bt?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht+1,0,0,It,kt,ge.image[zt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Ht+1,Ft,It,kt,ge.image[zt])}}}y(P)&&P.mipmapsAutoUpdate===!0&&_(n.TEXTURE_CUBE_MAP),bt.__version=pt.version,P.onUpdate&&P.onUpdate(P)}N.__version=P.version}function et(N,P,st,xt,pt,bt){const Lt=r.convert(st.format,st.colorSpace),St=r.convert(st.type),wt=w(st.internalFormat,Lt,St,st.normalized,st.colorSpace),Ut=i.get(P),Wt=i.get(st);if(Wt.__renderTarget=P,!Ut.__hasExternalTextures){const Q=Math.max(1,P.width>>bt),Et=Math.max(1,P.height>>bt);pt===n.TEXTURE_3D||pt===n.TEXTURE_2D_ARRAY?e.texImage3D(pt,bt,wt,Q,Et,P.depth,0,Lt,St,null):e.texImage2D(pt,bt,wt,Q,Et,0,Lt,St,null)}e.bindFramebuffer(n.FRAMEBUFFER,N),yt(P)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,xt,pt,Wt.__webglTexture,0,Pt(P)):(pt===n.TEXTURE_2D||pt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&pt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,xt,pt,Wt.__webglTexture,bt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function rt(N,P,st){if(n.bindRenderbuffer(n.RENDERBUFFER,N),P.depthBuffer){const xt=P.depthTexture,pt=xt&&xt.isDepthTexture?xt.type:null,bt=v(P.stencilBuffer,pt),Lt=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;yt(P)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pt(P),bt,P.width,P.height):st?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pt(P),bt,P.width,P.height):n.renderbufferStorage(n.RENDERBUFFER,bt,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Lt,n.RENDERBUFFER,N)}else{const xt=P.textures;for(let pt=0;pt<xt.length;pt++){const bt=xt[pt],Lt=r.convert(bt.format,bt.colorSpace),St=r.convert(bt.type),wt=w(bt.internalFormat,Lt,St,bt.normalized,bt.colorSpace);yt(P)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pt(P),wt,P.width,P.height):st?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pt(P),wt,P.width,P.height):n.renderbufferStorage(n.RENDERBUFFER,wt,P.width,P.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function at(N,P,st){const xt=P.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,N),!(P.depthTexture&&P.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const pt=i.get(P.depthTexture);pt.__renderTarget=P;const bt=xt?P.depthTexture.image[0]:P.depthTexture.image;(!pt.__webglTexture||bt.width!==P.width||bt.height!==P.height)&&(bt.width=P.width,bt.height=P.height,P.depthTexture.needsUpdate=!0),xt?J(P.depthTexture,0):$(P.depthTexture,0);const Lt=pt.__webglTexture,St=Pt(P),wt=xt?n.TEXTURE_CUBE_MAP_POSITIVE_X+st:n.TEXTURE_2D,Ut=P.depthTexture.format===Ai?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(P.depthTexture.format===Ni)yt(P)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Ut,wt,Lt,0,St):n.framebufferTexture2D(n.FRAMEBUFFER,Ut,wt,Lt,0);else if(P.depthTexture.format===Ai)yt(P)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Ut,wt,Lt,0,St):n.framebufferTexture2D(n.FRAMEBUFFER,Ut,wt,Lt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mt(N){const P=i.get(N),st=N.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==N.depthTexture){const xt=N.depthTexture;if(P.__depthDisposeCallback&&P.__depthDisposeCallback(),xt){const pt=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,xt.removeEventListener("dispose",pt)};xt.addEventListener("dispose",pt),P.__depthDisposeCallback=pt}P.__boundDepthTexture=xt}if(N.depthTexture&&!P.__autoAllocateDepthBuffer)if(st)for(let xt=0;xt<6;xt++)at(P.__webglFramebuffer[xt],N,xt);else N.texture.mipmaps.length>0?at(P.__webglFramebuffer[0],N,0):at(P.__webglFramebuffer,N,0);else if(st){P.__webglDepthbuffer=[];for(let xt=0;xt<6;xt++)if(e.bindFramebuffer(n.FRAMEBUFFER,P.__webglFramebuffer[xt]),P.__webglDepthbuffer[xt]===void 0)P.__webglDepthbuffer[xt]=n.createRenderbuffer(),rt(P.__webglDepthbuffer[xt],N,!1);else{const pt=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,bt=P.__webglDepthbuffer[xt];n.bindRenderbuffer(n.RENDERBUFFER,bt),n.framebufferRenderbuffer(n.FRAMEBUFFER,pt,n.RENDERBUFFER,bt)}}else if(N.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,P.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,P.__webglFramebuffer),P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=n.createRenderbuffer(),rt(P.__webglDepthbuffer,N,!1);else{const pt=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,bt=P.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,bt),n.framebufferRenderbuffer(n.FRAMEBUFFER,pt,n.RENDERBUFFER,bt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Tt(N,P,st){const xt=i.get(N);P!==void 0&&et(xt.__webglFramebuffer,N,N.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),st!==void 0&&Mt(N)}function Ct(N){const P=N.texture,st=i.get(N),xt=i.get(P);N.addEventListener("dispose",A),C(N);const pt=N.textures,bt=N.isWebGLCubeRenderTarget===!0,Lt=pt.length>1;if(Lt||(xt.__webglTexture===void 0&&(xt.__webglTexture=n.createTexture()),xt.__version=P.version,o.memory.textures++),bt){st.__webglFramebuffer=[];for(let St=0;St<6;St++)if(P.mipmaps.length>0){st.__webglFramebuffer[St]=[];for(let wt=0;wt<P.mipmaps.length;wt++)st.__webglFramebuffer[St][wt]=n.createFramebuffer()}else st.__webglFramebuffer[St]=n.createFramebuffer()}else{if(P.mipmaps.length>0){st.__webglFramebuffer=[];for(let St=0;St<P.mipmaps.length;St++)st.__webglFramebuffer[St]=n.createFramebuffer()}else st.__webglFramebuffer=n.createFramebuffer();if(Lt)for(let St=0,wt=pt.length;St<wt;St++){const Ut=i.get(pt[St]);Ut.__webglTexture===void 0&&(Ut.__webglTexture=n.createTexture(),o.memory.textures++)}if(N.samples>0&&yt(N)===!1){st.__webglMultisampledFramebuffer=n.createFramebuffer(),st.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,st.__webglMultisampledFramebuffer);for(let St=0;St<pt.length;St++){const wt=pt[St];st.__webglColorRenderbuffer[St]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,st.__webglColorRenderbuffer[St]);const Ut=r.convert(wt.format,wt.colorSpace),Wt=r.convert(wt.type),Q=w(wt.internalFormat,Ut,Wt,wt.normalized,wt.colorSpace,N.isXRRenderTarget===!0),Et=Pt(N);n.renderbufferStorageMultisample(n.RENDERBUFFER,Et,Q,N.width,N.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+St,n.RENDERBUFFER,st.__webglColorRenderbuffer[St])}n.bindRenderbuffer(n.RENDERBUFFER,null),N.depthBuffer&&(st.__webglDepthRenderbuffer=n.createRenderbuffer(),rt(st.__webglDepthRenderbuffer,N,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(bt){e.bindTexture(n.TEXTURE_CUBE_MAP,xt.__webglTexture),D(n.TEXTURE_CUBE_MAP,P);for(let St=0;St<6;St++)if(P.mipmaps.length>0)for(let wt=0;wt<P.mipmaps.length;wt++)et(st.__webglFramebuffer[St][wt],N,P,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+St,wt);else et(st.__webglFramebuffer[St],N,P,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+St,0);y(P)?_(n.TEXTURE_CUBE_MAP):P.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,P.mipmaps.length-1),e.unbindTexture()}else if(Lt){for(let St=0,wt=pt.length;St<wt;St++){const Ut=pt[St],Wt=i.get(Ut);let Q=n.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Q=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(Q,Wt.__webglTexture),D(Q,Ut),et(st.__webglFramebuffer,N,Ut,n.COLOR_ATTACHMENT0+St,Q,0),y(Ut)&&_(Q)}e.unbindTexture()}else{let St=n.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(St=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(St,xt.__webglTexture),D(St,P),P.mipmaps.length>0)for(let wt=0;wt<P.mipmaps.length;wt++)et(st.__webglFramebuffer[wt],N,P,n.COLOR_ATTACHMENT0,St,wt);else et(st.__webglFramebuffer,N,P,n.COLOR_ATTACHMENT0,St,0);y(P)?_(St):P.mipmaps.length>0&&n.texParameteri(St,n.TEXTURE_MAX_LEVEL,P.mipmaps.length-1),e.unbindTexture()}N.depthBuffer&&Mt(N)}function X(N){const P=N.textures;for(let st=0,xt=P.length;st<xt;st++){const pt=P[st];if(y(pt)&&pt.mipmapsAutoUpdate===!0){const bt=T(N),Lt=i.get(pt).__webglTexture;e.bindTexture(bt,Lt),_(bt),e.unbindTexture()}}}const Kt=[];function lt(N){if(N.samples>0){if(yt(N)===!1){const P=N.textures,st=N.width,xt=N.height;let pt=n.COLOR_BUFFER_BIT;const bt=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Lt=i.get(N),St=P.length>1;if(St)for(let Ut=0;Ut<P.length;Ut++)e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ut,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ut,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Ut=0;Ut<P.length;Ut++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(pt|=n.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(pt|=n.STENCIL_BUFFER_BIT)),St){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ut]);const Wt=i.get(P[Ut]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Wt,0)}n.blitFramebuffer(0,0,st,xt,0,0,st,xt,pt,n.NEAREST),c===!0&&(Kt.length=0,Kt.push(n.COLOR_ATTACHMENT0+Ut),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&Kt.push(bt),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Kt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),St)for(let Ut=0;Ut<P.length;Ut++){e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ut,n.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ut]);const Wt=i.get(P[Ut]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ut,n.TEXTURE_2D,Wt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){const P=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[P])}}}function Pt(N){return Math.min(s.maxSamples,N.samples)}function yt(N){const P=i.get(N);return N.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function mt(N){const P=o.render.frame;u.get(N)!==P&&(u.set(N,P),N.update())}function ut(N,P){const st=N.colorSpace,xt=N.format,pt=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||st!==rc&&st!==Qi&&(Me.getTransfer(st)===Ae?(xt!==ii||pt!==An)&&ae("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ye("WebGLTextures: Unsupported texture color space:",st)),P}function ht(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=Z,this.getTextureUnits=k,this.setTextureUnits=O,this.setTexture2D=$,this.setTexture2DArray=K,this.setTexture3D=nt,this.setTextureCube=J,this.rebindTextures=Tt,this.setupRenderTarget=Ct,this.updateRenderTargetMipmap=X,this.updateMultisampleRenderTarget=lt,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=et,this.useMultisampledRTT=yt,this.dispose=L}function wy(n,t){function e(i,s=Qi){let r;const o=Me.getTransfer(s);if(i===An)return n.UNSIGNED_BYTE;if(i===Ah)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Rh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===_p)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===yp)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===vp)return n.BYTE;if(i===Mp)return n.SHORT;if(i===bo)return n.UNSIGNED_SHORT;if(i===Th)return n.INT;if(i===di)return n.UNSIGNED_INT;if(i===Rn)return n.FLOAT;if(i===fi)return n.HALF_FLOAT;if(i===Sp)return n.ALPHA;if(i===bp)return n.RGB;if(i===ii)return n.RGBA;if(i===Ni)return n.DEPTH_COMPONENT;if(i===Ai)return n.DEPTH_STENCIL;if(i===Ch)return n.RED;if(i===Ph)return n.RED_INTEGER;if(i===Ls)return n.RG;if(i===Ih)return n.RG_INTEGER;if(i===Lh)return n.RGBA_INTEGER;if(i===Fa||i===Oa||i===Ba||i===Ha)if(o===Ae)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Fa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Fa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Oa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ba)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ha)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===vu||i===Mu||i===_u||i===yu)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===vu)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Mu)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===_u)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===yu)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Su||i===bu||i===wu||i===Eu||i===Tu||i===ic||i===Au)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Su||i===bu)return o===Ae?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===wu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Eu)return r.COMPRESSED_R11_EAC;if(i===Tu)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ic)return r.COMPRESSED_RG11_EAC;if(i===Au)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ru||i===Cu||i===Pu||i===Iu||i===Lu||i===Du||i===Nu||i===ku||i===Uu||i===zu||i===Fu||i===Ou||i===Bu||i===Hu)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ru)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Cu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Pu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Iu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Lu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Du)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Nu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ku)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Uu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===zu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Fu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ou)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Bu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Hu)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Gu||i===Vu||i===Wu)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Gu)return o===Ae?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Vu)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Wu)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===qu||i===Xu||i===sc||i===$u)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===qu)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Xu)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===sc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===$u)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===br?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Ey=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ty=`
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

}`;class Ay{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new Hp(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Mn({vertexShader:Ey,fragmentShader:Ty,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Rt(new kn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ry extends Ns{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new Ay,g={},M=e.getContextAttributes();let y=null,_=null;const T=[],w=[],v=new Nt;let b=null,C=null;const E=new ti;E.viewport=new Ne;const S=new ti;S.viewport=new Ne;const A=[E,S],R=new Ux;let I=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let $=T[G];return $===void 0&&($=new ol,T[G]=$),$.getTargetRaySpace()},this.getControllerGrip=function(G){let $=T[G];return $===void 0&&($=new ol,T[G]=$),$.getGripSpace()},this.getHand=function(G){let $=T[G];return $===void 0&&($=new ol,T[G]=$),$.getHandSpace()};function z(G){const $=w.indexOf(G.inputSource);if($===-1)return;const K=T[$];K!==void 0&&(K.update(G.inputSource,G.frame,l||o),K.dispatchEvent({type:G.type,data:G.inputSource}))}function F(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",H);for(let G=0;G<T.length;G++){const $=w[G];$!==null&&(w[G]=null,T[G].disconnect($))}I=null,L=null,m.reset();for(const G in g)delete g[G];if(t.setRenderTarget(y),f=null,d=null,h=null,s=null,_=null,B.stop(),i.isPresenting=!1,t.setPixelRatio(b),t.setSize(v.width,v.height,!1),C!==null){const G=C.camera;G.fov=C.fov,G.zoom=C.zoom,G.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,i.isPresenting===!0&&ae("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,i.isPresenting===!0&&ae("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(G){l=G},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",F),s.addEventListener("inputsourceschange",H),M.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let K=null,nt=null,J=null;M.depth&&(J=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,K=M.stencil?Ai:Ni,nt=M.stencil?br:di);const tt={colorFormat:e.RGBA8,depthFormat:J,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(tt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new ci(d.textureWidth,d.textureHeight,{format:ii,type:An,depthTexture:new Er(d.textureWidth,d.textureHeight,nt,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const K={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,K),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new ci(f.framebufferWidth,f.framebufferHeight,{format:ii,type:An,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),B.setContext(s),B.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function H(G){for(let $=0;$<G.removed.length;$++){const K=G.removed[$],nt=w.indexOf(K);nt>=0&&(w[nt]=null,T[nt].disconnect(K))}for(let $=0;$<G.added.length;$++){const K=G.added[$];let nt=w.indexOf(K);if(nt===-1){for(let tt=0;tt<T.length;tt++)if(tt>=w.length){w.push(K),nt=tt;break}else if(w[tt]===null){w[tt]=K,nt=tt;break}if(nt===-1)break}const J=T[nt];J&&J.connect(K)}}function q(G,$){$===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices($.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let $=G.near,K=G.far;m.texture!==null&&(m.depthNear>0&&($=m.depthNear),m.depthFar>0&&(K=m.depthFar)),R.near=S.near=E.near=$,R.far=S.far=E.far=K,(I!==R.near||L!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),I=R.near,L=R.far),R.layers.mask=G.layers.mask|6,E.layers.mask=R.layers.mask&-5,S.layers.mask=R.layers.mask&-3;const nt=G.parent,J=R.cameras;q(R,nt);for(let tt=0;tt<J.length;tt++)q(J[tt],nt);R.projectionMatrix.copy(E.projectionMatrix),R.projectionMatrixInverse.copy(E.projectionMatrixInverse),C===null&&G.isPerspectiveCamera&&(C={camera:G,fov:G.fov,zoom:G.zoom}),Z(G,R,nt)};function Z(G,$,K){K===null?G.matrix.copy($.matrixWorld):(G.matrix.copy(K.matrixWorld),G.matrix.invert(),G.matrix.multiply($.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy($.projectionMatrix),G.projectionMatrixInverse.copy($.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=To*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(G){c=G,d!==null&&(d.fixedFoveation=G),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=G)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(G){return g[G]};let k=null;function O(G,$){if(u=$.getViewerPose(l||o),p=$,u!==null){const K=u.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let nt=!1;K.length!==R.cameras.length&&(R.cameras.length=0,nt=!0);for(let ot=0;ot<K.length;ot++){const D=K[ot];let it=null;if(f!==null)it=f.getViewport(D);else{const Y=h.getViewSubImage(d,D);it=Y.viewport,ot===0&&(t.setRenderTargetTextures(_,Y.colorTexture,Y.depthStencilTexture),t.setRenderTarget(_))}let j=A[ot];j===void 0&&(j=new ti,j.layers.enable(ot),j.viewport=new Ne,A[ot]=j),j.matrix.fromArray(D.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(D.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(it.x,it.y,it.width,it.height),ot===0&&(R.matrix.copy(j.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),nt===!0&&R.cameras.push(j)}const J=s.enabledFeatures;if(J&&J.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const ot=h.getDepthInformation(K[0]);ot&&ot.isValid&&ot.texture&&m.init(ot,s.renderState)}if(J&&J.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let ot=0;ot<K.length;ot++){const D=K[ot].camera;if(D){let it=g[D];it||(it=new Hp,g[D]=it);const j=h.getCameraImage(D);it.sourceTexture=j}}}}for(let K=0;K<T.length;K++){const nt=w[K],J=T[K];nt!==null&&J!==void 0&&J.update(nt,$,l||o)}k&&k(G,$),$.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:$}),p=null}const B=new em;B.setAnimationLoop(O),this.setAnimationLoop=function(G){k=G},this.dispose=function(){}}}const Cy=new we,dm=new he;dm.set(-1,0,0,0,1,0,0,0,1);function Py(n,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Jp(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,M,y,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,M,y):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===xn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===xn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const M=t.get(g),y=M.envMap,_=M.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(Cy.makeRotationFromEuler(_)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(dm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,M,y){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*M,m.scale.value=y*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,M){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===xn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const M=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Iy(n,t,e,i){let s={},r={};function o(M,y){const _=y.program;i.uniformBlockBinding(M,_,s[M.id])}function a(M,y){let _=s[M.id];_===void 0&&(p(M),_=c(M),s[M.id]=_,M.addEventListener("dispose",m));const T=y.program;i.updateUBOMapping(M,T);const w=t.render.frame;r[M.id]!==w&&(l(M),r[M.id]=w)}function c(M){const y=n.createBuffer(),_=M.__size,T=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,_,T),n.bindBuffer(n.UNIFORM_BUFFER,null),y}function l(M){const y=s[M.id],_=M.uniforms,T=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let w=0,v=_.length;w<v;w++){const b=_[w];if(Array.isArray(b))for(let C=0,E=b.length;C<E;C++)u(b[C],w,C,T);else u(b,w,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(M,y,_,T){if(d(M,y,_,T)===!0){const w=M.__offset,v=M.value;if(Array.isArray(v)){let b=0;for(let C=0;C<v.length;C++){const E=v[C],S=x(E,!0);h(E,M.__data,b),b+=S.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,M.__data)}}function h(M,y,_){typeof M=="number"||typeof M=="boolean"?y[_]=M:M.isMatrix3?(y[_]=M.elements[0],y[_+1]=M.elements[1],y[_+2]=M.elements[2],y[_+3]=0,y[_+4]=M.elements[3],y[_+5]=M.elements[4],y[_+6]=M.elements[5],y[_+7]=0,y[_+8]=M.elements[6],y[_+9]=M.elements[7],y[_+10]=M.elements[8],y[_+11]=0):ArrayBuffer.isView(M)?y.set(M.subarray(0,y.length-_),_):M.toArray(y,_)}function d(M,y,_,T){const w=M.value,v=y+"_"+_;if(Array.isArray(w)){T[v]===void 0&&(T[v]=[]);const b=T[v];let C=!1;for(let E=0;E<w.length;E++)f(w[E],b,E)===!0&&(C=!0);return C}return f(w,T,v)}function f(M,y,_){if(y[_]===void 0)return typeof M=="number"||typeof M=="boolean"?y[_]=M:ArrayBuffer.isView(M)?y[_]=M.slice():y[_]=M.clone(),!0;{const T=y[_];if(typeof M=="number"||typeof M=="boolean"){if(T!==M)return y[_]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(T.equals(M)===!1)return T.copy(M),!0}}return!1}function p(M){const y=M.uniforms;let _=0;const T=16;for(let v=0,b=y.length;v<b;v++){const C=Array.isArray(y[v])?y[v]:[y[v]];for(let E=0,S=C.length;E<S;E++){const A=C[E],R=Array.isArray(A.value)?A.value:[A.value],I=Array.isArray(y[v])||Array.isArray(A.value);let L=_;for(let F=0,H=R.length;F<H;F++){const q=R[F],Z=x(q,I),k=_%T,O=k%Z.boundary,B=k+O;_+=O,B!==0&&T-B<Z.storage&&(_+=T-B),F===0&&(L=_),_+=Z.storage}const z=A.type==="int"?Int32Array:A.type==="uint"?Uint32Array:Float32Array;A.__data=new z((_-L)/Float32Array.BYTES_PER_ELEMENT),A.__offset=L}}const w=_%T;return w>0&&(_+=T-w),M.__size=_,M.__cache={},this}function x(M,y){const _={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(_.boundary=4,_.storage=4):M.isVector2?(_.boundary=8,_.storage=8):M.isVector3||M.isColor?(_.boundary=16,_.storage=12):M.isVector4?(_.boundary=16,_.storage=16):M.isMatrix3?(_.boundary=16,_.storage=48):M.isMatrix4?(_.boundary=16,_.storage=64):M.isTexture?ae("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(_.boundary=16,_.storage=M.byteLength):ae("WebGLRenderer: Unsupported uniform value type.",M),y===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(M){const y=M.target;y.removeEventListener("dispose",m),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function g(){for(const M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:o,update:a,dispose:g}}const Ly=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Jn=null;function Dy(){return Jn===null&&(Jn=new kp(Ly,16,16,Ls,fi),Jn.name="DFG_LUT",Jn.minFilter=Sn,Jn.magFilter=Sn,Jn.wrapS=Ci,Jn.wrapT=Ci,Jn.generateMipmaps=!1,Jn.needsUpdate=!0),Jn}class Ny{constructor(t={}){const{canvas:e=s1(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=An}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;const x=f,m=new Set([Lh,Ih,Ph]),g=new Set([An,di,bo,br,Ah,Rh]),M=new Uint32Array(4),y=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]};let T=null,w=null;const v=[],b=[];let C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let S=!1,A=null,R=null,I=null,L=null;this._outputColorSpace=yn;let z=0,F=0,H=null,q=-1,Z=null;const k=new Ne,O=new Ne;let B=null;const G=new $t(0);let $=0,K=e.width,nt=e.height,J=1,tt=null,ft=null;const ot=new Ne(0,0,K,nt),D=new Ne(0,0,K,nt);let it=!1;const j=new Ao,Y=new Oh;let W=!1,dt=!1;const et=new we,rt=new V,at=new Ne,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Tt=!1;function Ct(){return H===null?J:1}let X=i;function Kt(U,ct){return e.getContext(U,ct)}let lt,Pt,yt,mt,ut,ht,N,P,st,xt,pt,bt,Lt,St,wt,Ut,Wt,Q,Et,It,kt,Ft,Bt;try{const U={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Eh}`),e.addEventListener("webglcontextlost",se,!1),e.addEventListener("webglcontextrestored",Zt,!1),e.addEventListener("webglcontextcreationerror",zt,!1),X===null){const ct="webgl2";if(X=Kt(ct,U),X===null)throw Kt(ct)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ee()}catch(U){throw e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Zt,!1),e.removeEventListener("webglcontextcreationerror",zt,!1),ye("WebGLRenderer: "+U.message),U}function ee(){lt=new zM(X),lt.init(),kt=new wy(X,lt),Pt=new TM(X,lt,t,kt),yt=new Sy(X,lt),Pt.reversedDepthBuffer&&d&&yt.buffers.depth.setReversed(!0),R=X.createFramebuffer(),I=X.createFramebuffer(),L=X.createFramebuffer(),mt=new BM(X),ut=new cy,ht=new by(X,lt,yt,ut,Pt,kt,mt),N=new UM(E),P=new Fx(X),Ft=new wM(X,P),st=new FM(X,P,mt,Ft),xt=new GM(X,st,P,Ft,mt),Q=new HM(X,Pt,ht),wt=new AM(ut),pt=new ay(E,N,lt,Pt,Ft,wt),bt=new Py(E,ut),Lt=new uy,St=new gy(lt),Wt=new bM(E,N,yt,xt,p,c),Ut=new yy(E,xt,Pt),Bt=new Iy(X,mt,Pt,yt),Et=new EM(X,lt,mt),It=new OM(X,lt,mt),mt.programs=pt.programs,E.capabilities=Pt,E.extensions=lt,E.properties=ut,E.renderLists=Lt,E.shadowMap=Ut,E.state=yt,E.info=mt}x!==An&&(C=new WM(x,e.width,e.height,a,s,r));const At=new Ry(E,X);this.xr=At,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){const U=lt.get("WEBGL_lose_context");U&&U.loseContext()},this.forceContextRestore=function(){const U=lt.get("WEBGL_lose_context");U&&U.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(U){U===void 0||U===J||(J=U,this.setSize(K,nt,!1))},this.getSize=function(U){return U.set(K,nt)},this.setSize=function(U,ct,_t=!0){if(At.isPresenting){ae("WebGLRenderer: Can't change size while VR device is presenting.");return}K=U,nt=ct,e.width=Math.floor(U*J),e.height=Math.floor(ct*J),_t===!0&&(e.style.width=U+"px",e.style.height=ct+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,U,ct)},this.getDrawingBufferSize=function(U){return U.set(K*J,nt*J).floor()},this.setDrawingBufferSize=function(U,ct,_t){K=U,nt=ct,J=_t,e.width=Math.floor(U*_t),e.height=Math.floor(ct*_t),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,U,ct)},this.setEffects=function(U){if(x===An){ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(U){for(let ct=0;ct<U.length;ct++)if(U[ct].isOutputPass===!0){ae("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(U||[])},this.getCurrentViewport=function(U){return U.copy(k)},this.getViewport=function(U){return U.copy(ot)},this.setViewport=function(U,ct,_t,gt){U.isVector4?ot.set(U.x,U.y,U.z,U.w):ot.set(U,ct,_t,gt),yt.viewport(k.copy(ot).multiplyScalar(Ct()).round())},this.getScissor=function(U){return U.copy(D)},this.setScissor=function(U,ct,_t,gt){U.isVector4?D.set(U.x,U.y,U.z,U.w):D.set(U,ct,_t,gt),yt.scissor(O.copy(D).multiplyScalar(Ct()).round())},this.getScissorTest=function(){return it},this.setScissorTest=function(U){yt.setScissorTest(it=U)},this.setOpaqueSort=function(U){tt=U},this.setTransparentSort=function(U){ft=U},this.getClearColor=function(U){return U.copy(Wt.getClearColor())},this.setClearColor=function(){Wt.setClearColor(...arguments)},this.getClearAlpha=function(){return Wt.getClearAlpha()},this.setClearAlpha=function(){Wt.setClearAlpha(...arguments)},this.clear=function(U=!0,ct=!0,_t=!0){let gt=0;if(U){let vt=!1;if(H!==null){const Gt=H.texture.format;vt=m.has(Gt)}if(vt){const Gt=H.texture.type,jt=g.has(Gt),Vt=Wt.getClearColor(),Yt=Wt.getClearAlpha(),re=Vt.r,le=Vt.g,ve=Vt.b;jt?(M[0]=re,M[1]=le,M[2]=ve,M[3]=Yt,X.clearBufferuiv(X.COLOR,0,M)):(y[0]=re,y[1]=le,y[2]=ve,y[3]=Yt,X.clearBufferiv(X.COLOR,0,y))}else gt|=X.COLOR_BUFFER_BIT}ct&&(gt|=X.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),_t&&(gt|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),gt!==0&&X.clear(gt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(U){U.setRenderer(this),A=U},this.dispose=function(){e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Zt,!1),e.removeEventListener("webglcontextcreationerror",zt,!1),C!==null&&C.dispose(),Wt.dispose(),Lt.dispose(),St.dispose(),ht.dispose(),ut.dispose(),N.dispose(),xt.dispose(),st.dispose(),Ft.dispose(),Bt.dispose(),pt.dispose(),At.dispose(),At.removeEventListener("sessionstart",Oe),At.removeEventListener("sessionend",nn),de.stop()};function se(U){U.preventDefault(),cc("WebGLRenderer: Context Lost."),S=!0}function Zt(){cc("WebGLRenderer: Context Restored."),S=!1;const U=mt.autoReset,ct=Ut.enabled,_t=Ut.autoUpdate,gt=Ut.needsUpdate,vt=Ut.type;ee(),mt.autoReset=U,Ut.enabled=ct,Ut.autoUpdate=_t,Ut.needsUpdate=gt,Ut.type=vt}function zt(U){ye("WebGLRenderer: A WebGL context could not be created. Reason: ",U.statusMessage)}function Ht(U){const ct=U.target;ct.removeEventListener("dispose",Ht),ge(ct)}function ge(U){je(U),ut.remove(U)}function je(U){const ct=ut.get(U).programs;ct!==void 0&&(ct.forEach(function(_t){pt.releaseProgram(_t)}),(U.isShaderMaterial||U.isNodeMaterial)&&pt.releaseShaderCache(U))}this.renderBufferDirect=function(U,ct,_t,gt,vt,Gt){ct===null&&(ct=Mt);const jt=vt.isMesh&&vt.matrixWorld.determinantAffine()<0,Vt=cg(U,ct,_t,gt,vt);yt.setMaterial(gt,jt);let Yt=_t.index,re=1;if(gt.wireframe===!0){if(Yt=st.getWireframeAttribute(_t),Yt===void 0)return;re=2}const le=_t.drawRange,ve=_t.attributes.position;let ne=le.start*re,xe=(le.start+le.count)*re;Gt!==null&&(ne=Math.max(ne,Gt.start*re),xe=Math.min(xe,(Gt.start+Gt.count)*re)),Yt!==null?(ne=Math.max(ne,0),xe=Math.min(xe,Yt.count)):ve!=null&&(ne=Math.max(ne,0),xe=Math.min(xe,ve.count));const Be=xe-ne;if(Be<0||Be===1/0)return;Ft.setup(vt,gt,Vt,_t,Yt);let Ie,Pe=Et;if(Yt!==null&&(Ie=P.get(Yt),Pe=It,Pe.setIndex(Ie)),vt.isMesh)gt.wireframe===!0?(yt.setLineWidth(gt.wireframeLinewidth*Ct()),Pe.setMode(X.LINES)):Pe.setMode(X.TRIANGLES);else if(vt.isLine){let rn=gt.linewidth;rn===void 0&&(rn=1),yt.setLineWidth(rn*Ct()),vt.isLineSegments?Pe.setMode(X.LINES):vt.isLineLoop?Pe.setMode(X.LINE_LOOP):Pe.setMode(X.LINE_STRIP)}else vt.isPoints?Pe.setMode(X.POINTS):vt.isSprite&&Pe.setMode(X.TRIANGLES);if(vt.isBatchedMesh)if(lt.get("WEBGL_multi_draw"))Pe.renderMultiDraw(vt._multiDrawStarts,vt._multiDrawCounts,vt._multiDrawCount);else{const rn=vt._multiDrawStarts,te=vt._multiDrawCounts,hn=vt._multiDrawCount,Ee=Yt?P.get(Yt).bytesPerElement:1,ds=ut.get(gt).currentProgram.getUniforms();for(let on=0;on<hn;on++)ds.setValue(X,"_gl_DrawID",on),Pe.render(rn[on]/Ee,te[on])}else if(vt.isInstancedMesh)Pe.renderInstances(ne,Be,vt.count);else if(_t.isInstancedBufferGeometry){const rn=_t._maxInstanceCount!==void 0?_t._maxInstanceCount:1/0,te=Math.min(_t.instanceCount,rn);Pe.renderInstances(ne,Be,te)}else Pe.render(ne,Be)};function Dn(U,ct,_t,gt){A!==null&&U.isNodeMaterial&&A.setObject(gt,U),W===!0&&wt.setState(U,_t,!1),U.transparent===!0&&U.side===fe&&U.forceSinglePass===!1?(U.side=xn,U.needsUpdate=!0,zr(U,ct,gt),U.side=Ps,U.needsUpdate=!0,zr(U,ct,gt),U.side=fe):zr(U,ct,gt)}this.compile=function(U,ct,_t=null){_t===null&&(_t=U),A!==null&&A.renderStart(U,ct,_t),w=St.get(_t),w.init(ct),b.push(w),_t.traverseVisible(function(vt){vt.isLight&&vt.layers.test(ct.layers)&&(w.pushLight(vt),vt.castShadow&&w.pushShadow(vt))}),U!==_t&&U.traverseVisible(function(vt){vt.isLight&&vt.layers.test(ct.layers)&&(w.pushLight(vt),vt.castShadow&&w.pushShadow(vt))}),w.setupLights(),A!==null&&A.updateLights(w.state.lightsArray),dt=this.localClippingEnabled,W=wt.init(this.clippingPlanes,dt),W===!0&&wt.setGlobalState(this.clippingPlanes,ct),A!==null&&Ut.render(w.state.shadowsArray,_t,ct);const gt=new Set;return U.traverse(function(vt){if(!(vt.isMesh||vt.isPoints||vt.isLine||vt.isSprite))return;const Gt=vt.material;if(Gt)if(Array.isArray(Gt))for(let jt=0;jt<Gt.length;jt++){const Vt=Gt[jt];Dn(Vt,_t,ct,vt),gt.add(Vt)}else Dn(Gt,_t,ct,vt),gt.add(Gt)}),w=b.pop(),A!==null&&A.renderEnd(),gt},this.compileAsync=function(U,ct,_t=null){const gt=this.compile(U,ct,_t);return new Promise(vt=>{function Gt(){if(gt.forEach(function(jt){const Yt=ut.get(jt).currentProgram;(Yt===void 0||Yt.isReady())&&gt.delete(jt)}),gt.size===0){vt(U);return}setTimeout(Gt,10)}lt.get("KHR_parallel_shader_compile")!==null?Gt():setTimeout(Gt,10)})};let _n=null;function $n(U){_n&&_n(U)}function Oe(){de.stop()}function nn(){de.start()}const de=new em;de.setAnimationLoop($n),typeof self<"u"&&de.setContext(self),this.setAnimationLoop=function(U){_n=U,At.setAnimationLoop(U),U===null?de.stop():de.start()},At.addEventListener("sessionstart",Oe),At.addEventListener("sessionend",nn),this.render=function(U,ct){if(ct!==void 0&&ct.isCamera!==!0){ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;A!==null&&A.renderStart(U,ct);const _t=At.enabled===!0&&At.isPresenting===!0,gt=C!==null&&(H===null||_t)&&C.begin(E,H);if(U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ct.parent===null&&ct.matrixWorldAutoUpdate===!0&&ct.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(ct),ct=At.getCamera()),U.isScene===!0&&U.onBeforeRender(E,U,ct,H),w=St.get(U,b.length),w.init(ct),w.state.textureUnits=ht.getTextureUnits(),b.push(w),et.multiplyMatrices(ct.projectionMatrix,ct.matrixWorldInverse),ct.isArrayCamera?Y.setFromArrayCamera(ct):j.setFromProjectionMatrix(et,Wn,ct.reversedDepth),dt=this.localClippingEnabled,W=wt.init(this.clippingPlanes,dt),T=Lt.get(U,v.length),T.init(),v.push(T),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){const jt=E.xr.getDepthSensingMesh();jt!==null&&ke(jt,ct,-1/0,E.sortObjects)}ke(U,ct,0,E.sortObjects),T.finish(),A!==null&&A.updateLights(w.state.lightsArray),E.sortObjects===!0&&T.sort(tt,ft),Tt=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,Tt&&Wt.addToRenderList(T,U),this.info.autoReset===!0&&this.info.reset(),W===!0&&wt.beginShadows();const vt=w.state.shadowsArray;if(Ut.render(vt,U,ct),W===!0&&wt.endShadows(),(gt&&C.hasRenderPass())===!1){const jt=T.opaque,Vt=T.transmissive;if(w.setupLights(),ct.isArrayCamera){const Yt=ct.cameras;if(Vt.length>0)for(let re=0,le=Yt.length;re<le;re++){const ve=Yt[re];sn(jt,Vt,U,ve)}Tt&&Wt.render(U);for(let re=0,le=Yt.length;re<le;re++){const ve=Yt[re];un(T,U,ve,ve.viewport)}}else Vt.length>0&&sn(jt,Vt,U,ct),Tt&&Wt.render(U),un(T,U,ct)}H!==null&&F===0&&(ht.updateMultisampleRenderTarget(H),ht.updateRenderTargetMipmap(H)),gt&&C.end(E),U.isScene===!0&&U.onAfterRender(E,U,ct),Ft.resetDefaultState(),q=-1,Z=null,b.pop(),b.length>0?(w=b[b.length-1],ht.setTextureUnits(w.state.textureUnits),W===!0&&wt.setGlobalState(E.clippingPlanes,w.state.camera)):w=null,v.pop(),v.length>0?T=v[v.length-1]:T=null,A!==null&&A.renderEnd()};function ke(U,ct,_t,gt){if(U.visible===!1)return;if(U.layers.test(ct.layers)){if(U.isGroup)_t=U.renderOrder;else if(U.isLOD)U.autoUpdate===!0&&U.update(ct);else if(U.isLight)w.pushLight(U),U.castShadow&&w.pushShadow(U);else if(U.isSprite){const jt=ct.isArrayCamera?Y:j;if(!U.frustumCulled||U.intersectsFrustum(jt)){gt&&at.setFromMatrixPosition(U.matrixWorld).applyMatrix4(et);const Vt=xt.update(U),Yt=U.material;Yt.visible&&T.push(U,Vt,Yt,_t,at.z,null,ct)}}else if(U.isMesh||U.isLine||U.isPoints){const jt=ct.isArrayCamera?Y:j;if(!U.frustumCulled||U.intersectsFrustum(jt)){const Vt=xt.update(U),Yt=U.material;if(gt&&(U.boundingSphere!==void 0?(U.boundingSphere===null&&U.computeBoundingSphere(),at.copy(U.boundingSphere.center)):(Vt.boundingSphere===null&&Vt.computeBoundingSphere(),at.copy(Vt.boundingSphere.center)),at.applyMatrix4(U.matrixWorld).applyMatrix4(et)),Array.isArray(Yt)){const re=Vt.groups;for(let le=0,ve=re.length;le<ve;le++){const ne=re[le],xe=Yt[ne.materialIndex];xe&&xe.visible&&T.push(U,Vt,xe,_t,at.z,ne,ct)}}else Yt.visible&&T.push(U,Vt,Yt,_t,at.z,null,ct)}}}const Gt=U.children;for(let jt=0,Vt=Gt.length;jt<Vt;jt++)ke(Gt[jt],ct,_t,gt)}function un(U,ct,_t,gt){const{opaque:vt,transmissive:Gt,transparent:jt}=U;w.setupLightsView(_t),W===!0&&wt.setGlobalState(E.clippingPlanes,_t),gt&&yt.viewport(k.copy(gt)),vt.length>0&&Os(vt,ct,_t),Gt.length>0&&Os(Gt,ct,_t),jt.length>0&&Os(jt,ct,_t),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function sn(U,ct,_t,gt){if((_t.isScene===!0?_t.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[gt.id]===void 0){const ne=lt.has("EXT_color_buffer_half_float")||lt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[gt.id]=new ci(1,1,{generateMipmaps:!0,type:ne?fi:An,minFilter:Sr,samples:Math.max(4,Pt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Me.workingColorSpace})}const Gt=w.state.transmissionRenderTarget[gt.id],jt=gt.viewport||k;Gt.setSize(jt.z*E.transmissionResolutionScale,jt.w*E.transmissionResolutionScale);const Vt=E.getRenderTarget(),Yt=E.getActiveCubeFace(),re=E.getActiveMipmapLevel();E.setRenderTarget(Gt),E.getClearColor(G),$=E.getClearAlpha(),$<1&&E.setClearColor(16777215,.5),E.clear(),Tt&&Wt.render(_t);const le=E.toneMapping;E.toneMapping=Li;const ve=gt.viewport;if(gt.viewport!==void 0&&(gt.viewport=void 0),w.setupLightsView(gt),W===!0&&wt.setGlobalState(E.clippingPlanes,gt),Os(U,_t,gt),ht.updateMultisampleRenderTarget(Gt),ht.updateRenderTargetMipmap(Gt),lt.has("WEBGL_multisampled_render_to_texture")===!1){let ne=!1;for(let xe=0,Be=ct.length;xe<Be;xe++){const Ie=ct[xe],{object:Pe,geometry:rn,material:te,group:hn}=Ie;if(te.side===fe&&Pe.layers.test(gt.layers)){const Ee=te.side;te.side=xn,te.needsUpdate=!0,qo(Pe,_t,gt,rn,te,hn),te.side=Ee,te.needsUpdate=!0,ne=!0}}ne===!0&&(ht.updateMultisampleRenderTarget(Gt),ht.updateRenderTargetMipmap(Gt))}E.setRenderTarget(Vt,Yt,re),E.setClearColor(G,$),ve!==void 0&&(gt.viewport=ve),E.toneMapping=le}function Os(U,ct,_t){const gt=ct.isScene===!0?ct.overrideMaterial:null;for(let vt=0,Gt=U.length;vt<Gt;vt++){const jt=U[vt],{object:Vt,geometry:Yt,group:re}=jt;let le=jt.material;le.allowOverride===!0&&gt!==null&&(le=gt),Vt.layers.test(_t.layers)&&qo(Vt,ct,_t,Yt,le,re)}}function qo(U,ct,_t,gt,vt,Gt){A!==null&&vt.isNodeMaterial&&A.setObject(U,vt),U.onBeforeRender(E,ct,_t,gt,vt,Gt),U.modelViewMatrix.multiplyMatrices(_t.matrixWorldInverse,U.matrixWorld),U.normalMatrix.getNormalMatrix(U.modelViewMatrix),vt.onBeforeRender(E,ct,_t,gt,U,Gt),vt.transparent===!0&&vt.side===fe&&vt.forceSinglePass===!1?(vt.side=xn,vt.needsUpdate=!0,E.renderBufferDirect(_t,ct,gt,vt,U,Gt),vt.side=Ps,vt.needsUpdate=!0,E.renderBufferDirect(_t,ct,gt,vt,U,Gt),vt.side=fe):E.renderBufferDirect(_t,ct,gt,vt,U,Gt),U.onAfterRender(E,ct,_t,gt,vt,Gt)}function gi(U){let ct=0;for(const _t of U)_t.texture!==null&&ct++;return ct}function zr(U,ct,_t){ct.isScene!==!0&&(ct=Mt);const gt=ut.get(U),vt=w.state.lights,Gt=w.state.shadowsArray,jt=vt.state.version,Vt=pt.getParameters(U,vt.state,Gt,ct,_t,w.state.lightProbeGridArray),Yt=pt.getProgramCacheKey(Vt);let re=gt.programs;gt.environment=U.isMeshStandardMaterial||U.isMeshLambertMaterial||U.isMeshPhongMaterial?ct.environment:null,gt.fog=ct.fog;const le=U.isMeshStandardMaterial||U.isMeshLambertMaterial&&!U.envMap||U.isMeshPhongMaterial&&!U.envMap;gt.envMap=N.get(U.envMap||gt.environment,le),gt.envMapRotation=gt.environment!==null&&U.envMap===null?ct.environmentRotation:U.envMapRotation,re===void 0&&(U.addEventListener("dispose",Ht),re=new Map,gt.programs=re,gt.programVariants=new Map);let ve=re.get(Yt);if(ve!==void 0){if(gt.currentProgram===ve&&gt.lightsStateVersion===jt)return yd(U,Vt),ve}else Vt.uniforms=pt.getUniforms(U),A!==null&&U.isNodeMaterial&&A.build(U,_t,Vt),U.onBeforeCompile(Vt,E),ve=pt.acquireProgram(Vt,Yt),re.set(Yt,ve),gt.uniforms=Vt.uniforms;const ne=gt.uniforms;return(!U.isShaderMaterial&&!U.isRawShaderMaterial||U.clipping===!0)&&(ne.clippingPlanes=wt.uniform),yd(U,Vt),gt.needsLights=ug(U),gt.lightsStateVersion=jt,gt.needsLights&&(ne.ambientLightColor.value=vt.state.ambient,ne.sunLights.value=vt.state.sun,ne.sunLightShadows.value=vt.state.sunShadow,ne.directionalLights.value=vt.state.directional,ne.directionalLightShadows.value=vt.state.directionalShadow,ne.spotLights.value=vt.state.spot,ne.spotLightShadows.value=vt.state.spotShadow,ne.rectAreaLights.value=vt.state.rectArea,ne.ltc_1.value=vt.state.rectAreaLTC1,ne.ltc_2.value=vt.state.rectAreaLTC2,ne.pointLights.value=vt.state.point,ne.pointLightShadows.value=vt.state.pointShadow,ne.hemisphereLights.value=vt.state.hemi,ne.sunShadowMatrix.value=vt.state.sunShadowMatrix,ne.sunShadowCascade.value=vt.state.sunShadowCascade,ne.directionalShadowMatrix.value=vt.state.directionalShadowMatrix,ne.spotLightMatrix.value=vt.state.spotLightMatrix,ne.spotLightMap.value=vt.state.spotLightMap,ne.pointShadowMatrix.value=vt.state.pointShadowMatrix),gt.numLightProbeGrids=gi(w.state.lightProbeGridArray),gt.currentProgram=ve,gt.uniformsList=null,ve}function ag(U,ct,_t,gt,vt){const Gt=ut.get(U),jt=Gt.currentProgram.id+","+gt+","+vt;let Vt=Gt.programVariants.get(jt);return Vt===void 0?(Vt=zr(U,ct,_t),Gt.programVariants.set(jt,Vt)):(Gt.currentProgram=Vt,Gt.uniformsList=null,Gt.outputColorSpace=gt,Gt.toneMapping=vt),Vt}function _d(U){if(U.uniformsList===null){const ct=U.currentProgram.getUniforms();U.uniformsList=Ga.seqWithValue(ct.seq,U.uniforms)}return U.uniformsList}function yd(U,ct){const _t=ut.get(U);_t.outputColorSpace=ct.outputColorSpace,_t.batching=ct.batching,_t.batchingColor=ct.batchingColor,_t.instancing=ct.instancing,_t.instancingColor=ct.instancingColor,_t.instancingMorph=ct.instancingMorph,_t.skinning=ct.skinning,_t.morphTargets=ct.morphTargets,_t.morphNormals=ct.morphNormals,_t.morphColors=ct.morphColors,_t.morphTargetsCount=ct.morphTargetsCount,_t.numClippingPlanes=ct.numClippingPlanes,_t.numIntersection=ct.numClipIntersection,_t.vertexAlphas=ct.vertexAlphas,_t.vertexTangents=ct.vertexTangents,_t.toneMapping=ct.toneMapping}function cg(U,ct,_t,gt,vt){ct.isScene!==!0&&(ct=Mt),ht.resetTextureUnits();const Gt=ct.fog,jt=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial?ct.environment:null,Vt=H===null?E.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:Me.workingColorSpace,Yt=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial&&!gt.envMap||gt.isMeshPhongMaterial&&!gt.envMap,re=N.get(gt.envMap||jt,Yt),le=gt.vertexColors===!0&&!!_t.attributes.color&&_t.attributes.color.itemSize===4,ve=!!_t.attributes.tangent&&(!!gt.normalMap||gt.anisotropy>0),ne=!!_t.morphAttributes.position,xe=!!_t.morphAttributes.normal,Be=!!_t.morphAttributes.color;let Ie=Li;gt.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(Ie=E.toneMapping);const Pe=_t.morphAttributes.position||_t.morphAttributes.normal||_t.morphAttributes.color,rn=Pe!==void 0?Pe.length:0,te=ut.get(gt),hn=w.state.lights;if(W===!0&&(dt===!0||U!==Z)){const De=U===Z&&gt.id===q;wt.setState(gt,U,De)}let Ee=!1,ds=!1;gt.version===te.__version?te.needsLights&&te.lightsStateVersion!==hn.state.version||vt.isBatchedMesh&&te.batching===!1||!vt.isBatchedMesh&&te.batching===!0||vt.isBatchedMesh&&te.batchingColor===!0&&vt._colorsTexture===null||vt.isBatchedMesh&&te.batchingColor===!1&&vt._colorsTexture!==null||vt.isInstancedMesh&&te.instancing===!1||!vt.isInstancedMesh&&te.instancing===!0||vt.isSkinnedMesh&&te.skinning===!1||!vt.isSkinnedMesh&&te.skinning===!0||vt.isInstancedMesh&&te.instancingColor===!0&&vt.instanceColor===null||vt.isInstancedMesh&&te.instancingColor===!1&&vt.instanceColor!==null||vt.isInstancedMesh&&te.instancingMorph===!0&&vt.morphTexture===null||vt.isInstancedMesh&&te.instancingMorph===!1&&vt.morphTexture!==null||te.envMap!==re||gt.fog===!0&&te.fog!==Gt||te.numClippingPlanes!==void 0&&(te.numClippingPlanes!==wt.numPlanes||te.numIntersection!==wt.numIntersection)||te.vertexAlphas!==le||te.vertexTangents!==ve||te.morphTargets!==ne||te.morphNormals!==xe||te.morphColors!==Be||te.morphTargetsCount!==rn||te.numLightProbeGrids!==gi(w.state.lightProbeGridArray)?Ee=!0:(te.outputColorSpace!==Vt||te.toneMapping!==Ie)&&(ds=!0):(Ee=!0,te.__version=gt.version);let on=te.currentProgram;(Ee===!0||ds===!0)&&(on=ds===!0?ag(gt,ct,vt,Vt,Ie):zr(gt,ct,vt),A&&gt.isNodeMaterial&&A.onUpdateProgram(gt,on,te));let Xo=!1,Hi=!1,fs=!1;const Se=on.getUniforms(),Ke=te.uniforms;if(yt.useProgram(on.program)&&(Xo=!0,Hi=!0,fs=!0),gt.id!==q&&(q=gt.id,Hi=!0),Xo||Z!==U){yt.buffers.depth.getReversed()&&U.reversedDepth!==!0&&(U._reversedDepth=!0,U.updateProjectionMatrix()),Se.setValue(X,"projectionMatrix",U.projectionMatrix),Se.setValue(X,"viewMatrix",U.matrixWorldInverse);const We=Se.map.cameraPosition;We!==void 0&&We.setValue(X,rt.setFromMatrixPosition(U.matrixWorld)),Pt.logarithmicDepthBuffer&&Se.setValue(X,"logDepthBufFC",2/(Math.log(U.far+1)/Math.LN2)),(gt.isMeshPhongMaterial||gt.isMeshToonMaterial||gt.isMeshLambertMaterial||gt.isMeshBasicMaterial||gt.isMeshStandardMaterial||gt.isShaderMaterial)&&Se.setValue(X,"isOrthographic",U.isOrthographicCamera===!0),Z!==U&&(Z=U,Hi=!0,fs=!0)}if(te.needsLights&&(hn.state.sunShadowMap.length>0&&Se.setValue(X,"sunShadowMap",hn.state.sunShadowMap,ht),hn.state.directionalShadowMap.length>0&&Se.setValue(X,"directionalShadowMap",hn.state.directionalShadowMap,ht),hn.state.spotShadowMap.length>0&&Se.setValue(X,"spotShadowMap",hn.state.spotShadowMap,ht),hn.state.pointShadowMap.length>0&&Se.setValue(X,"pointShadowMap",hn.state.pointShadowMap,ht)),vt.isSkinnedMesh){Se.setOptional(X,vt,"bindMatrix"),Se.setOptional(X,vt,"bindMatrixInverse");const De=vt.skeleton;De&&(De.boneTexture===null&&De.computeBoneTexture(),Se.setValue(X,"boneTexture",De.boneTexture,ht))}vt.isBatchedMesh&&(Se.setOptional(X,vt,"batchingTexture"),Se.setValue(X,"batchingTexture",vt._matricesTexture,ht),Se.setOptional(X,vt,"batchingIdTexture"),Se.setValue(X,"batchingIdTexture",vt._indirectTexture,ht),Se.setOptional(X,vt,"batchingColorTexture"),vt._colorsTexture!==null&&Se.setValue(X,"batchingColorTexture",vt._colorsTexture,ht));const zn=_t.morphAttributes;if((zn.position!==void 0||zn.normal!==void 0||zn.color!==void 0)&&Q.update(vt,_t,on),(Hi||te.receiveShadow!==vt.receiveShadow)&&(te.receiveShadow=vt.receiveShadow,Se.setValue(X,"receiveShadow",vt.receiveShadow)),(gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial)&&gt.envMap===null&&ct.environment!==null&&(Ke.envMapIntensity.value=ct.environmentIntensity),Ke.dfgLUT!==void 0&&(Ke.dfgLUT.value=Dy()),Hi){if(Se.setValue(X,"toneMappingExposure",E.toneMappingExposure),te.needsLights&&lg(Ke,fs),Gt&&gt.fog===!0&&bt.refreshFogUniforms(Ke,Gt),bt.refreshMaterialUniforms(Ke,gt,J,nt,w.state.transmissionRenderTarget[U.id]),te.needsLights&&te.numLightProbeGrids>0){const De=_;let We=0;for(const Yn of w.state.lightProbeGridArray)Yn.texture!==null&&(De.textures[We]=Yn.texture,De.min[We]=Yn.boundingBox.min,De.max[We]=Yn.boundingBox.max,De.resolution[We]=Yn.resolution,De.intensity[We]=Yn.intensity,We++);for(const Yn in De)De[Yn].length=We;Ke.probesSH.value=De.textures,Ke.probesMin.value=De.min,Ke.probesMax.value=De.max,Ke.probesResolution.value=De.resolution,Ke.probesIntensity.value=De.intensity}Ga.upload(X,_d(te),Ke,ht)}if(gt.isShaderMaterial&&gt.uniformsNeedUpdate===!0&&(Ga.upload(X,_d(te),Ke,ht),gt.uniformsNeedUpdate=!1),gt.isSpriteMaterial&&Se.setValue(X,"center",vt.center),Se.setValue(X,"modelViewMatrix",vt.modelViewMatrix),Se.setValue(X,"normalMatrix",vt.normalMatrix),Se.setValue(X,"modelMatrix",vt.matrixWorld),gt.uniformsGroups!==void 0){const De=gt.uniformsGroups;for(let We=0,Yn=De.length;We<Yn;We++){const bd=De[We];Bt.update(bd,on),Bt.bind(bd,on)}}return on}function lg(U,ct){U.ambientLightColor.needsUpdate=ct,U.sunLights.needsUpdate=ct,U.sunLightShadows.needsUpdate=ct,U.directionalLights.needsUpdate=ct,U.directionalLightShadows.needsUpdate=ct,U.pointLights.needsUpdate=ct,U.pointLightShadows.needsUpdate=ct,U.spotLights.needsUpdate=ct,U.spotLightShadows.needsUpdate=ct,U.rectAreaLights.needsUpdate=ct,U.hemisphereLights.needsUpdate=ct}function ug(U){return U.isMeshLambertMaterial||U.isMeshToonMaterial||U.isMeshPhongMaterial||U.isMeshStandardMaterial||U.isShadowMaterial||U.isShaderMaterial&&U.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(U,ct,_t){const gt=ut.get(U);gt.__autoAllocateDepthBuffer=U.resolveDepthBuffer===!1,gt.__autoAllocateDepthBuffer===!1&&(gt.__useRenderToTexture=!1),ut.get(U.texture).__webglTexture=ct,ut.get(U.depthTexture).__webglTexture=gt.__autoAllocateDepthBuffer?void 0:_t,gt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(U,ct){const _t=ut.get(U);_t.__webglFramebuffer=ct,_t.__useDefaultFramebuffer=ct===void 0},this.setRenderTarget=function(U,ct=0,_t=0){H=U,z=ct,F=_t;let gt=null,vt=!1,Gt=!1;if(U){const Vt=ut.get(U);if(Vt.__useDefaultFramebuffer!==void 0){yt.bindFramebuffer(X.FRAMEBUFFER,Vt.__webglFramebuffer),k.copy(U.viewport),O.copy(U.scissor),B=U.scissorTest,yt.viewport(k),yt.scissor(O),yt.setScissorTest(B),q=-1;return}else if(Vt.__webglFramebuffer===void 0)ht.setupRenderTarget(U);else if(Vt.__hasExternalTextures)ht.rebindTextures(U,ut.get(U.texture).__webglTexture,ut.get(U.depthTexture).__webglTexture);else if(U.depthBuffer){const le=U.depthTexture;if(Vt.__boundDepthTexture!==le){if(le!==null&&ut.has(le)&&(U.width!==le.image.width||U.height!==le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ht.setupDepthRenderbuffer(U)}}const Yt=U.texture;(Yt.isData3DTexture||Yt.isDataArrayTexture||Yt.isCompressedArrayTexture)&&(Gt=!0);const re=ut.get(U).__webglFramebuffer;U.isWebGLCubeRenderTarget?(Array.isArray(re[ct])?gt=re[ct][_t]:gt=re[ct],vt=!0):U.samples>0&&ht.useMultisampledRTT(U)===!1?gt=ut.get(U).__webglMultisampledFramebuffer:Array.isArray(re)?gt=re[_t]:gt=re,k.copy(U.viewport),O.copy(U.scissor),B=U.scissorTest}else k.copy(ot).multiplyScalar(J).round(),O.copy(D).multiplyScalar(J).round(),B=it;if(_t!==0&&(gt=R),yt.bindFramebuffer(X.FRAMEBUFFER,gt)&&yt.drawBuffers(U,gt),yt.viewport(k),yt.scissor(O),yt.setScissorTest(B),vt){const Vt=ut.get(U.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Vt.__webglTexture,_t)}else if(Gt){const Vt=ct;for(let Yt=0;Yt<U.textures.length;Yt++){const re=ut.get(U.textures[Yt]);X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0+Yt,re.__webglTexture,_t,Vt)}}else if(U!==null&&_t!==0){const Vt=ut.get(U.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Vt.__webglTexture,_t)}q=-1};function Sd(U){const ct=ut.get(U);return(ct.__readFormat!==U.format||ct.__readType!==U.type)&&(ct.__readFormat=U.format,ct.__readType=U.type,ct.__formatReadable=Pt.textureFormatReadable(U.format),ct.__typeReadable=Pt.textureTypeReadable(U.type)),ct}this.readRenderTargetPixels=function(U,ct,_t,gt,vt,Gt,jt,Vt=0){if(!(U&&U.isWebGLRenderTarget)){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Yt=ut.get(U).__webglFramebuffer;if(U.isWebGLCubeRenderTarget&&jt!==void 0&&(Yt=Yt[jt]),Array.isArray(Yt)&&(Yt=Yt[0]),Yt){const re=yt.getBoundFramebuffer(X.READ_FRAMEBUFFER);yt.bindFramebuffer(X.READ_FRAMEBUFFER,Yt);try{const le=U.textures[Vt],ve=le.format,ne=le.type;U.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Vt);const xe=Sd(le);if(xe.__formatReadable===!1){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(xe.__typeReadable===!1){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}ct>=0&&ct<=U.width-gt&&_t>=0&&_t<=U.height-vt&&X.readPixels(ct,_t,gt,vt,kt.convert(ve),kt.convert(ne),Gt)}finally{yt.bindFramebuffer(X.READ_FRAMEBUFFER,re)}}},this.readRenderTargetPixelsAsync=async function(U,ct,_t,gt,vt,Gt,jt,Vt=0){if(!(U&&U.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Yt=ut.get(U).__webglFramebuffer;if(U.isWebGLCubeRenderTarget&&jt!==void 0&&(Yt=Yt[jt]),Array.isArray(Yt)&&(Yt=Yt[0]),Yt)if(ct>=0&&ct<=U.width-gt&&_t>=0&&_t<=U.height-vt){const re=yt.getBoundFramebuffer(X.READ_FRAMEBUFFER);yt.bindFramebuffer(X.READ_FRAMEBUFFER,Yt);const le=U.textures[Vt],ve=le.format,ne=le.type;U.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Vt);const xe=Sd(le);if(xe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(xe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Be=X.createBuffer();X.bindBuffer(X.PIXEL_PACK_BUFFER,Be),X.bufferData(X.PIXEL_PACK_BUFFER,Gt.byteLength,X.STREAM_READ),X.readPixels(ct,_t,gt,vt,kt.convert(ve),kt.convert(ne),0),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),yt.bindFramebuffer(X.READ_FRAMEBUFFER,re);const Ie=X.fenceSync(X.SYNC_GPU_COMMANDS_COMPLETE,0);return X.flush(),await r1(X,Ie,4),X.bindBuffer(X.PIXEL_PACK_BUFFER,Be),X.getBufferSubData(X.PIXEL_PACK_BUFFER,0,Gt),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),X.deleteBuffer(Be),X.deleteSync(Ie),Gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(U,ct=null,_t=0){const gt=Math.pow(2,-_t),vt=Math.floor(U.image.width*gt),Gt=Math.floor(U.image.height*gt),jt=ct!==null?ct.x:0,Vt=ct!==null?ct.y:0;ht.setTexture2D(U,0),yt.activeTexture(X.TEXTURE0),X.copyTexSubImage2D(X.TEXTURE_2D,_t,0,0,jt,Vt,vt,Gt),yt.unbindTexture()},this.copyTextureToTexture=function(U,ct,_t=null,gt=null,vt=0,Gt=0){let jt,Vt,Yt,re,le,ve,ne,xe,Be;const Ie=U.isCompressedTexture?U.mipmaps[Gt]:U.image;if(_t!==null)jt=_t.max.x-_t.min.x,Vt=_t.max.y-_t.min.y,Yt=_t.isBox3?_t.max.z-_t.min.z:1,re=_t.min.x,le=_t.min.y,ve=_t.isBox3?_t.min.z:0;else{const Se=Math.pow(2,-vt);jt=Math.floor(U.width*Se),Vt=Math.floor(U.height*Se),U.isDataArrayTexture?Yt=Ie.depth:U.isData3DTexture?Yt=Math.floor(Ie.depth*Se):Yt=1,re=0,le=0,ve=0}gt!==null?(ne=gt.x,xe=gt.y,Be=gt.z):(ne=0,xe=0,Be=0);const Pe=kt.convert(ct.format),rn=kt.convert(ct.type);let te;ct.isData3DTexture?(ht.setTexture3D(ct,0),te=X.TEXTURE_3D):ct.isDataArrayTexture||ct.isCompressedArrayTexture?(ht.setTexture2DArray(ct,0),te=X.TEXTURE_2D_ARRAY):(ht.setTexture2D(ct,0),te=X.TEXTURE_2D),yt.activeTexture(X.TEXTURE0),yt.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,ct.flipY),yt.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ct.premultiplyAlpha),yt.pixelStorei(X.UNPACK_ALIGNMENT,ct.unpackAlignment);const hn=yt.getParameter(X.UNPACK_ROW_LENGTH),Ee=yt.getParameter(X.UNPACK_IMAGE_HEIGHT),ds=yt.getParameter(X.UNPACK_SKIP_PIXELS),on=yt.getParameter(X.UNPACK_SKIP_ROWS),Xo=yt.getParameter(X.UNPACK_SKIP_IMAGES);yt.pixelStorei(X.UNPACK_ROW_LENGTH,Ie.width),yt.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Ie.height),yt.pixelStorei(X.UNPACK_SKIP_PIXELS,re),yt.pixelStorei(X.UNPACK_SKIP_ROWS,le),yt.pixelStorei(X.UNPACK_SKIP_IMAGES,ve);const Hi=U.isDataArrayTexture||U.isData3DTexture,fs=ct.isDataArrayTexture||ct.isData3DTexture;if(U.isDepthTexture){const Se=ut.get(U),Ke=ut.get(ct),zn=ut.get(Se.__renderTarget),De=ut.get(Ke.__renderTarget);yt.bindFramebuffer(X.READ_FRAMEBUFFER,zn.__webglFramebuffer),yt.bindFramebuffer(X.DRAW_FRAMEBUFFER,De.__webglFramebuffer);for(let We=0;We<Yt;We++)Hi&&(X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,ut.get(U).__webglTexture,vt,ve+We),X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,ut.get(ct).__webglTexture,Gt,Be+We)),X.blitFramebuffer(re,le,re+jt,le+Vt,ne,xe,ne+jt,xe+Vt,X.DEPTH_BUFFER_BIT,X.NEAREST);yt.bindFramebuffer(X.READ_FRAMEBUFFER,null),yt.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else if(vt!==0||U.isRenderTargetTexture||ut.has(U)){const Se=ut.get(U),Ke=ut.get(ct);yt.bindFramebuffer(X.READ_FRAMEBUFFER,I),yt.bindFramebuffer(X.DRAW_FRAMEBUFFER,L);for(let zn=0;zn<Yt;zn++)Hi?X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,Se.__webglTexture,vt,ve+zn):X.framebufferTexture2D(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Se.__webglTexture,vt),fs?X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,Ke.__webglTexture,Gt,Be+zn):X.framebufferTexture2D(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Ke.__webglTexture,Gt),vt!==0?X.blitFramebuffer(re,le,re+jt,le+Vt,ne,xe,ne+jt,xe+Vt,X.COLOR_BUFFER_BIT,X.NEAREST):fs?X.copyTexSubImage3D(te,Gt,ne,xe,Be+zn,re,le,jt,Vt):X.copyTexSubImage2D(te,Gt,ne,xe,re,le,jt,Vt);yt.bindFramebuffer(X.READ_FRAMEBUFFER,null),yt.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else fs?U.isDataTexture||U.isData3DTexture?X.texSubImage3D(te,Gt,ne,xe,Be,jt,Vt,Yt,Pe,rn,Ie.data):ct.isCompressedArrayTexture?X.compressedTexSubImage3D(te,Gt,ne,xe,Be,Ie.width,Ie.height,Yt,Pe,Ie.data):X.texSubImage3D(te,Gt,ne,xe,Be,jt,Vt,Yt,Pe,rn,Ie):U.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,Gt,ne,xe,jt,Vt,Pe,rn,Ie.data):U.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,Gt,ne,xe,Ie.width,Ie.height,Pe,Ie.data):X.texSubImage2D(X.TEXTURE_2D,Gt,ne,xe,jt,Vt,Pe,rn,Ie);yt.pixelStorei(X.UNPACK_ROW_LENGTH,hn),yt.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Ee),yt.pixelStorei(X.UNPACK_SKIP_PIXELS,ds),yt.pixelStorei(X.UNPACK_SKIP_ROWS,on),yt.pixelStorei(X.UNPACK_SKIP_IMAGES,Xo),Gt===0&&ct.generateMipmaps===!0&&ct.mipmapsAutoUpdate===!0&&X.generateMipmap(te),yt.unbindTexture()},this.initRenderTarget=function(U){ut.get(U).__webglFramebuffer===void 0&&ht.setupRenderTarget(U)},this.initTexture=function(U){U.isCubeTexture?ht.setTextureCube(U,0):U.isData3DTexture?ht.setTexture3D(U,0):U.isDataArrayTexture||U.isCompressedArrayTexture?ht.setTexture2DArray(U,0):ht.setTexture2D(U,0),yt.unbindTexture()},this.resetState=function(){z=0,F=0,H=null,yt.reset(),Ft.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Me._getDrawingBufferColorSpace(t),e.unpackColorSpace=Me._getUnpackColorSpace()}}const Va=new V(0,1,0);function ji(n){return new Jt({color:n,roughness:.84,flatShading:!0,side:fe})}function Ss(n,t,e,i,s,r){const o=new V(...e),a=new V(...i).sub(o),c=o.addScaledVector(a,.5);n(t,new Ce(s*.65,s,a.length(),5),c.toArray(),r).quaternion.setFromUnitVectors(Va,a.normalize())}function fm(){const n=new ue,t=[],e=[[0,0,0],[.19,.66,-.08],[.41,1,-.11],[.67,.78,.04],[1,0,.42]];for(let i=1;i<e.length;i++)for(const s of[-1,1]){const[r,o,a]=e[i-1],[c,l,u]=e[i],h=[a,r,o*.32],d=[u,c,l*.32],f=[a+s*o,r,0],p=[u+s*l,c,0];t.push(...h,...f,...d,...f,...p,...d)}return n.setAttribute("position",new Xt(t,3)),n.computeVertexNormals(),n}function ky(n){const t=new Dt,e=new Dt;t.name="Sylvaris";const i=ji(5778972),s=ji(16762459),r=ji(1274950),o=ji(8640810),a=new Ot({color:15269772,side:fe}),c=ji(2408032);c.emissive.setHex(807458);const l=fm(),u=new Dt;t.add(u),Ss(n,u,[0,-.21,0],[0,.25,0],.06,i);for(const w of[-1,1]){const v=n(u,l,[0,.11,0],s);v.scale.set(.061,.34,.15),v.rotation.z=w*.61,n(u,new Ln(.084),[0,w*.2,0],a).scale.y=1.4}const h=new Ce(.93,1,1,6),d=new Ce(0,1,1,5),f=Array.from({length:28},(w,v)=>({segment:n(t,h,[0,0,0],v%4===0?r:c),barb:v%2?n(t,d,[0,0,0],v%4===1?a:o):null,leaf:v%4===3?n(t,l,[0,0,0],v%8===3?c:o):null})),p=new V,x=new V,m=new V,g=new V,M=new V;function y(w,v,b,C,E){u.rotation.set(b*Math.PI/2,v,-.26*(1-b),"YXZ"),p.set(0,.23,0).applyQuaternion(u.quaternion);for(const[S,A]of f.entries()){const R=(S+1)/f.length,I=R*4.85,L=Math.sin(w*3-5*R),z=v+E*R*R,F=.23+(C-.23)*R;x.set(.06+.47*(1-Math.cos(I))+R*L*.08,.22+.61*Math.sin(I)+R*.08,.28*Math.sin(R*5.5)-R*.37+L*R*.17),x.lerp(m.set(Math.sin(z)*F,.21*Math.sin(7*R-w*13)*R,Math.cos(z)*F),b);const H=.052-R*.026;if(m.subVectors(x,p),A.segment.position.lerpVectors(p,x,.5),A.segment.scale.set(H,m.length()+H*.5,H),m.normalize(),A.segment.quaternion.setFromUnitVectors(Va,m),A.barb){const q=S%4===1?-1:1;g.set(m.y,-m.x,0).lerp(M.set(Math.cos(z),.38,-Math.sin(z)),b).normalize().multiplyScalar(q).addScaledVector(m,-.52).normalize(),A.barb.position.copy(x).addScaledVector(g,.065),A.barb.scale.set(.049,.19,.049),A.barb.quaternion.setFromUnitVectors(Va,g),A.leaf&&(A.leaf.position.copy(x),A.leaf.scale.set(.085,S===f.length-1?.4:.26,.16),A.leaf.quaternion.setFromUnitVectors(Va,m.addScaledVector(g,-.85).normalize()),A.leaf.rotateY(.45*Math.sin(S+w)))}p.copy(x)}}const _=new Dt;e.add(_),_.position.set(0,.68,-.13);for(let w=-3;w<=3;w++){const v=n(_,l,[w*.088,0,-.05],w%2?r:c);v.scale.set(.167,1.02-Math.abs(w)*.13,.24),v.rotation.set(.41,0,Math.PI+w*.13)}const T=n(e,new ni(.225),[-.345,.59,0],i);T.scale.y=.72;for(let w=0;w<5;w++){const v=n(e,l,[-.27,.61,.15-.063*w],w%2?o:r);v.scale.set(.093,.38+w*.025,.15),v.rotation.set(-.18*w,0,1.84-.3*w)}return{whip:t,lash:y,leaves:e,cape:_,jade:c}}function Uy(n,t,e){const i=new Dt,s=ji(4403769),r=ji(9461828),o=ji(13206087),a=new Ot({color:16746013}),c=new Ot({color:16772228}),l=new ni(1);function u(p,x,m,g,M=0){const y=n(p,l,x,g);return y.scale.set(...m),y.rotation.set(.18,.36+M,M),y}u(i,[0,.42,0],[.46,.36,.26],s),u(i,[0,.49,.228],[.18,.204,.074],a),n(i,new Ln(.12),[0,.5,.296],c).scale.y=1.26;const h=new Dt;e.add(h),u(h,[0,.136,-.026],[.197,.14,.194],r);const d=[],f=[-1,1].map((p,x)=>{const m=new Dt,g=new Dt;t[x].add(g),d.push(g),u(g,[0,-.19,0],[.16,.207,.15],s),u(g,[0,-.455,.025],[.15,.21,.16],r),u(g,[0,-.61,.07],[.154,.11,.204],s),u(h,[p*.133,-.045,.055],[.064,.094,.083],s),u(i,[p*.43,.575,0],[.286,.24,.295],r,p*.3),u(i,[p*.48,.663,0],[.25,.174,.249],o,p*.48),u(i,[p*.263,.49,.127],[.205,.165,.159],r,p*.22);for(let M=0;M<3;M++){const y=.13+M*.1;u(i,[p*(.13+.026*M),y,.11],[.138,.092,.098],M%2?r:s,p*.29)}Ss(n,i,[p*.12,.47,.285],[p*.27,.54,.282],.023,a),Ss(n,i,[p*.27,.54,.282],[p*.37,.51,.254],.015,a),Ss(n,i,[p*.46,.68,.238],[p*.51,.61,.254],.014,a),Ss(n,i,[p*.51,.61,.254],[p*.61,.65,.195],.019,a),Ss(n,g,[0,-.39,.167],[p*.053,-.47,.173],.012,a),Ss(n,g,[p*.053,-.47,.173],[-p*.002,-.51,.168],.012,a),u(m,[0,0,0],[.29,.297,.3],s),u(m,[0,.17,-.07],[.265,.17,.27],r,p*.3),u(m,[0,.11,.146],[.226,.064,.16],a);for(let M=0;M<4;M++)u(m,[(M-1.5)*.104,-.037,.203],[.08,.144,.117],M%2?o:r);return u(m,[-p*.2,-.048,.073],[.11,.15,.148],r,-p*.46),m});return{body:i,fists:f,boots:d,crown:h,core:c}}function zy(){const n=[],t=[];function e(c,l,u,h){const d=new $t(h);n.push(...c,...l,...u);for(let f=0;f<3;f++)t.push(d.r,d.g,d.b)}const i=[],s=[],r=[],o=[7754570,4929331,3680811,6309175,9793107,5257520];for(let c=0;c<6;c++){const l=c*Math.PI/3,u=Math.cos(l),h=Math.sin(l);i.push([u,-.06,h]),s.push([u*.78,.52+u*.17,h*.85+.19]),r.push([u*.43+.12,.86+u*.14,h*.46+.33])}for(let c=0;c<6;c++){const l=(c+1)%6;e(i[c],i[l],s[l],3483690),e(i[c],s[l],s[c],o[c]),e(s[c],s[l],r[c],o[c]),e(r[c],s[l],r[l],c%2?8413776:11832687),e(r[c],r[l],[.12,.9,.33],c<3?14332554:12950128)}const a=new ue;return a.setAttribute("position",new Xt(n,3)),a.setAttribute("color",new Xt(t,3)),a}function Fy(){const n=[],t=[],e=[],i=new $t(14860177),s=new $t(7885632);for(let o=0;o<=32;o++){const a=o/32,c=a*7.7,l=.56*(1-a),u=Math.sin(Math.PI*Math.sqrt(a))*.18;for(const d of[-1,1]){const f=l+d*u;n.push(f*Math.sin(c)+Math.min(0,a*6-1),.55-f*Math.cos(c),.65*a+d*u);const p=d>0?i:s;t.push(p.r,p.g,p.b,d>0?.78:.31)}const h=2*o;o&&e.push(h-2,h-1,h,h,h-1,h+1)}const r=new ue;return r.setAttribute("position",new Xt(n,3)),r.setAttribute("color",new Xt(t,4)),r.setIndex(e),r}function Wf(n){const t=[],e=[],i=[],s=n?[[0,2826017,0],[.36,3746089,.84],[.66,6901830,.9],[.93,11569771,.68],[1,16768146,.9]]:[[0,14778409,0],[.48,16100939,.36],[.82,16767617,.96],[1,16774591,1]];for(let o=0;o<=32;o++){const a=o/32,c=(a-.5)*2.45,l=Math.sin(a*Math.PI)*(n?.46:.2);for(const[u,[h,d,f]]of s.entries()){const p=1-l*(1-h)*(1+.18*Math.sin(23*a+h));t.push(Math.sin(c)*p,l*h*h,Math.cos(c)*p);const x=new $t(d);if(e.push(x.r,x.g,x.b,f*Math.min(1,l*20)),!o||!u)continue;const m=o*s.length+u,g=m-s.length;i.push(g-1,g,m,m,m-1,g-1)}}const r=new ue;return r.setAttribute("position",new Xt(t,3)),r.setAttribute("color",new Xt(e,4)),r.setIndex(i),r}const Oy={ice:[1200279,2529253,7658239,15859711],grass:[3564566,7974681,13432134,16777154],wind:[419160,1488532,6419388,13565932],storm:[9781253,15239442,16762421,16775365]},qf=18;function Yh(n){const t=[],e=[],i=[],s=Oy[n].map(c=>new $t(c)),r=[0,.43,.84,1];function o(c,l,u){for(let h=0;h<=c;h++){const d=h/c,f=Math.min(1,(1-d)*12,d*12);for(const[p,x]of r.entries()){const m=t.length/3;t.push(...u(d,x,h));const g=s[p];if(e.push(g.r,g.g,g.b,l*f*(p?1:.52)),!p||!h)continue;const M=m-r.length;i.push(M-1,M,m,m,m-1,M-1)}}}function a(){const c=new ue;return c.setAttribute("position",new Xt(t,3)),c.setAttribute("color",new Xt(e,4)),c.setIndex(i),c}return{add:o,finish:a}}function nh(n,t,e,i,s,r,o=0){const a=Yh(n);return a.add(t,1,(c,l,u)=>{const h=e+(i-e)*c,d=u%7===3?.48:u%7===4?1.12:1,f=r*Math.sin(c*Math.PI)**.74*(1-l),p=s-f*d;return[p*Math.sin(h),c*o+f*.36,p*Math.cos(h)]}),a.finish()}const Xf=Math.PI*2,By=new V(1,0,0);function $f(n){const t=[],e=[],i=[],s=[1325079,2331181,9625384,16121754,13041475,5292064,1140011,404771].map(u=>new $t(u)),r=64,o=s.length,a=n?2:1;function c(u,h,d,f){t.push(u,h,d),e.push(f.r,f.g,f.b)}for(let u=0;u<a;u++){let h=0;for(let d=0;d<=r;d++){const f=t.length/3,p=d/r,x=n?.94:1.76,m=Xf*(u/a+p*x),g=n?1-p**4:Math.min(1,p*9,(1-p)*9),M=n?1-.46*p**3:.17*g,y=n?.18*g:.139,_=n?p*(u===1?2.12:2.56):0;for(let T=0;T<o;T++){const w=T*Xf/o,v=M+y*Math.sin(w),b=s[n?(T+u)%o:[1,2,4,3,4,2,1,0][T]];if(n?c(Math.cos(m)*v,_+.17*Math.cos(w)*g,Math.sin(m)*v,b):c(p,Math.cos(m)*M+Math.sin(w)*y,Math.sin(m)*M+Math.cos(w)*y,b),!d)continue;const C=t.length/3-1,E=T===o-1?C+1-o:C+1;i.push(h+T,C,E,h+T,E,h+(T+1)%o)}if(h=f,d%(n?16:9)===6&&p<.89){let T=function(v,b,C,E){const S=Math.cos(m)*b-Math.sin(m)*C,A=Math.sin(m)*b+Math.cos(m)*C;n?c(S,_+v,A,s[E]):c(p+v*.12,S,A,s[E])};const w=t.length/3;T(0,M,0,1),T(.14,M+.16,.11,2),T(.46,M+.38,0,3),T(.14,M+.16,-.11,5),T(.16,M+.24,0,4);for(let v=0;v<4;v++)i.push(w+v,w+4,w+(v+1)%4)}}}const l=new ue;return l.setAttribute("position",new Xt(t,3)),l.setAttribute("color",new Xt(e,3)),l.setIndex(i),l}function Hy(n,t){const e=new Ot({vertexColors:!0,side:fe}),i=$f(!0),s=new Rt($f(!1),e);s.name="Sylvaris tether",n.add(s);const r=[],o=new V;return{update(a,c){const l=a.vine;if(s.visible=!!l,l){const{target:h,tip:d,start:f}=l,p=c.tick-f,x=h?.position??d;n.worldToLocal(t.getWorldPosition(s.position)),o.set(x.x,.82,x.z).sub(s.position);const m=Math.min(1,(p+1)/5,(Te.vineVisualTicks-p)/8),g=Math.min(1,o.length()*.65+.25,m*2);s.scale.set(o.length()*m,g,g),s.quaternion.setFromUnitVectors(By,o.normalize()),s.rotateX(p*.12)}let u=0;for(const h of c.entities.values()){const d=(h.rootedUntil??0)-c.timeSeconds;if(d<=0||!ie(h)?.hp)continue;if(u===r.length){const g=new Rt(i,e);g.name="Sylvaris bind",r.push(g),n.add(g)}const f=r[u++],p=Te.vineStun-d,x=Math.min(1,(p+.02)*7,d*7),m=(h.radius+.32)*(.78+.22*x);f.visible=!0,f.position.set(h.position.x,.06,h.position.z),f.scale.set(m,x*(.83+h.radius*.33),m),f.rotation.y=p*1.45+x*.97}for(let h=u;h<r.length;h++)r[h].visible=!1},dispose(){s.geometry.dispose(),i.dispose(),e.dispose()}}}const Gy=new V(0,1,0);function Vy(){const n=[],t=[],e=new $t(16772522),i=new $t(16759888),s=new $t(3678749);function r(a,c,l,u,h){const d=Math.atan2(c.x-a.x,c.z-a.z)+Math.PI/2,f=oe(a,d,-l),p=oe(a,d,l),x=oe(c,d,l*.38);for(const m of[f,p,x,x,c,f])n.push(m.x,u,m.z),t.push(h.r,h.g,h.b,.96)}for(let a=0;a<9;a++){const c=a*.698+.19*Math.sin(7*a);let l=oe({x:0,z:0},c,.07);for(let u=1;u<=6;u++){const h=oe({x:0,z:0},c+Math.sin(a*4+u*3.85)*.13,.07+u*(.136+.018*Math.cos(a))),d=.024-.0026*u;r(l,h,d*2,0,s),r(l,h,d,.004,(a+u)%3?i:e),(u===3||u===5)&&r(l,oe(l,c+Math.sin(a+u)*1.47,.19),d*.75,.005,e),l=h}}const o=new ue;return o.setAttribute("position",new Xt(n,3)),o.setAttribute("color",new Xt(t,4)),o}function Wy(n,t){const e=new Dt,i=n?Hy(e,t):void 0,s=($,K=1)=>new Ot({color:$,side:fe,transparent:!0,depthWrite:!1,opacity:K}),r=Vy(),o=nh("grass",28,-Te.halfAngle,Te.halfAngle,1,.31),a=new Ot({vertexColors:!0,transparent:!0,side:fe,depthWrite:!1}),c=n?[]:Array.from({length:12},($,K)=>{const nt=a.clone();return nt.opacity=(K+1)/12,nt}),l=$=>c[Math.max(0,Math.ceil($*12)-1)],u=s(11593272,.95),h=s(n?15269781:16772254),d=s(n?10213171:16759380,.68),f=s(n?9552165:15774836,.23),p=new Jt({color:n?5949496:9197121,flatShading:!0,side:fe,emissive:n?1527051:3281683}),x=new Jt({color:n?3175221:4602183,flatShading:!0}),m=new Jt({color:15049812,flatShading:!0,emissive:6497539}),g=new Ce(.91,1.08,1,6),M=new Ot({vertexColors:!0,side:fe}),y=Fy(),_=zy(),T=Wf(!1),w=Wf(!0),v=s(13082748,.32),b=new ni(1),C=n?fm():b,E=new Ln(1),S=new _e(.96,1,64),A=new _e(.77,1,64),R=nh("grass",21,-.81,.81,1,.185),I=[];let L=0;function z($,K,nt,J,tt,ft=tt,ot=tt){if(L===I.length){const it=new Rt($,K);e.add(it),I.push(it)}const D=I[L++];return D.visible=!0,D.geometry=$,D.material=K,D.position.set(nt.x,J,nt.z),D.scale.set(tt,ft,ot),D.rotation.set(0,0,0),D}function F($,K,nt,J,tt=!1){z(tt?A:S,J,$,nt,K).rotation.x=-Math.PI/2}function H($,K,nt,J,tt){if(nt<.02)return;const ft=z(g,x,$,nt*.29,J,nt*.76,J);ft.rotation.set(tt,K,0,"YXZ");const ot=oe($,K,nt*.36*Math.sin(tt));z(g,d,ot,nt*.66,J,nt*.13,J).rotation.copy(ft.rotation);const D=oe($,K,nt*.55*Math.sin(tt));z(g,p,D,nt*.84,J*.98,nt*.32,J*.98).rotation.copy(ft.rotation),z(g,m,D,nt,J*.87,.055,J*.88).rotation.copy(ft.rotation)}function q($,K,nt,J,tt,ft,ot=!1,D=a){z(ot?T:w,D,$,nt,J,ft,tt).rotation.y=K}function Z($,K,nt,J){z(_,M,$,0,J,nt,J*.78).rotation.y=K}function k($,K){const{center:nt,facing:J,radius:tt,start:ft}=$,ot=Math.min(1,K*5,(1-K)*2.25),D=Math.floor(ft/2)%2?1:-1,it=tt*(.87+.17*Math.cos(ft*2))*ot,j=J+D*Math.PI/2,Y=oe(nt,j,.29);Z(Y,j+.64,it*2.5,it),Z(oe(nt,j,-.26),j+3.5,it*1.32,it*.84),z(E,d,nt,.07,.085*ot,.042,.45*ot).rotation.y=J;const W=oe(Y,j,.08+K*(.61+.3*Math.cos(ft)));z(b,v,W,.13+K*.32,.46*ot,.35*ot,.61*ot).rotation.y=J,ft%4<2&&(z(y,a,W,.09,ot*.84,ot,ot*.94).rotation.y=j-Math.PI/2),z(b,p,W,.17+Math.sin(K*Math.PI)*.74,it*.37).rotation.set(K*6,ft,K*4)}function O($,K){const{center:nt,facing:J,radius:tt}=$,ft=tt*(1-K*K);z(E,h,nt,.98,ft*.45,ft*.8).rotation.y=J;for(let ot=0;ot<7;ot++){const D=J+ot*2*Math.PI/7,it=ft*(ot%2?.66:.98),j=oe(nt,D,tt*(.32+K*.74));z(E,ot%2?d:h,j,1.01+K*Math.cos(ot),.12*it,.16*it,.74*it).rotation.set(-.48*Math.cos(ot),D,0,"YXZ")}}function B($,K){const{center:nt,radius:J,move:tt}=$,ft=tt==="quake",ot=J*Math.min(1,.17+K*2.72),D=Math.min(1,(1-K)*2.6),it=Math.sin(Math.PI*Math.sqrt(K)),j=ft?9+Math.round(J*1.8):10,Y=l(Math.min(1,(1-K)**2*2.2));z(r,Y,nt,.067,ot,1,ot).rotation.y=J*1.78,K<.7&&F(nt,J,.065,f),K<.36&&F(nt,ot,.09,h);for(let W=0;W<3&&K<.81;W++){const dt=W*Math.PI*2/3+J+K*.68,et=l((.81-K)*.89);q(nt,dt,.095,ot,ot,it*1.28,!1,et),q(nt,dt-K,.12,ot*.86,ot*.86,it*.84,!0,et)}for(let W=0;W<j;W++){const dt=(W+.19*Math.sin(W*4))*2*Math.PI/j+J*.42,et=.78+Math.cos(W*7.7)*.22,rt=Math.min(J*.16,.72)*et,at=oe(nt,dt,ot-rt*.68),Mt=it*et*(ft?.85+J*.22:J*.32);Z(at,dt+.48*Math.cos(W*3.7),Mt,rt*D);const Tt=oe(at,dt+1.28,rt*.94);z(b,v,Tt,.09+Mt*.22,rt*1.52*D,Mt*.59,rt*D).rotation.y=dt,W%3===0&&(z(y,Y,Tt,.08,rt*1.92,Mt*.92,rt*1.82).rotation.y=dt-1.19),W%2===0&&(Z(oe(at,dt-.92,-.52*rt),dt-.49,Mt*.59,rt*.77*D),z(E,h,oe(at,dt,-rt),Mt*.54,.062*D,Mt*.78,.09*D).rotation.set(.53,dt,0,"YXZ"));const Ct=oe(nt,dt+.12,ot*(.72+.42*K));z(b,W%3?p:h,Ct,.2+Mt*1.56,.14*D,.22*D).rotation.set(W+K*7,dt,K*9)}}function G($,K,nt){const{center:J,facing:tt,move:ft,radius:ot}=$,D=K/$.duration,it=Math.sin(Math.PI*D);if(ft==="rubble")return k($,D);if(ft==="stone-hit")return O($,D);if(ft==="guard"){for(const Y of[-1,1]){const W=ot*(.92+.22*it);q(nt,tt+Y*Math.PI/2+D*2,.12+D*1.6,W,W,it*1.65,!0)}return}if(ft==="slam"||ft==="quake"||ft==="crash"){B($,D);return}if(ft==="clap"){const Y=oe(J,tt,Ue.clapCenter),W=ot-Ue.clapCenter;for(const dt of[-1,1]){const et=tt+dt*Math.PI/2,rt=oe(Y,et,.33+W*1.15*(1-Math.min(1,D*2)));H(rt,et,1.45*it,.42*it,-.23);const at=oe(rt,et,(1-D)*.76);q(at,et+Math.PI,.48,it*W,it,it*1.6),q(at,et+Math.PI,1.1,it*W,.92*it,it,!0),z(y,a,at,.12,it,it,it).rotation.y=et+Math.PI/2}if(D>.36){z(E,h,Y,.91,.25*it,1.35*it,.22*it).rotation.y=tt;for(let dt=0;dt<8;dt++){const et=dt*Math.PI/4;z(E,dt%2?d:h,oe(Y,et,W*1.65*(D-.27)),.94+.38*Math.cos(dt),.072*it,.08*it,.7*it).rotation.y=et}}return}if(ft==="ram"||ft==="punch"){const Y=ft==="ram";if(!Y){const W=ot*(.52+.48*Math.sin(Math.PI*Math.sqrt(D))),dt=tt+.64-1.52*D;q(J,dt,.64,1.64*it,W,it),q(J,dt-.13,.84,1.54*it,W*.98,it,!0),q(J,tt,.08,1.15*it,W*.71,.58)}for(let W=0;W<5;W++){const dt=Math.max(0,Math.min(1,(D-W*.075)/.7)),et=Math.sin(dt*Math.PI),rt=oe(J,tt,ot*(Y?(W+1)/5:1-W*.17));if(Y){H(rt,tt,et*(1.12+W*.26),.5*et,.42);const at=oe(rt,tt+Math.PI/2,W%2?.52:-.52);Z(at,tt,et*(1+W*.21),.44*et),q(rt,tt,.11,et*1.39,et*.83,et*1.18),z(y,a,at,.08,et,1.28*et,et).rotation.y=tt-Math.PI/2}for(const at of[-1,1]){const Mt=tt+at*(Y?.8:-.78),Tt=oe(rt,tt+at*Math.PI/2,Ue.halfWidth*(Y?.6:.42)*et);z(E,W%2?d:h,Tt,.12+et*.52,.1*et,.16*et,.72*et).rotation.y=Mt,z(b,p,Tt,et*(.95+W*.13),.14*et).rotation.set(D*6,W,Mt)}}return}if(ft==="thorn"){const Y=oe(J,tt,ot/2),W=Math.min(1,(1-D)*2.4);z(E,u,Y,.88,.29*W,.15*W,ot/2).rotation.y=tt;const dt=oe(J,tt,ot);for(let et=0;et<7;et++){const rt=tt+(et-3)*.81,at=oe(dt,rt,D*1.25);z(C,et%2?u:h,at,.85+it*(et%3)*.44,.12*W,.52*W,.2*W).rotation.set(.78+D,rt,et+D*4,"YXZ")}z(E,h,Y,.94,.15*W,.12*W,ot/2).rotation.y=tt;for(let et=1;et<=6;et++){const rt=et%2?1:-1,at=oe(J,tt,ot*et/7),Mt=oe(at,tt+rt*Math.PI/2,.22*W);z(C,et%2?u:h,Mt,.96,.23*W,.59*W,.18*W).rotation.set(Math.PI/2,tt+rt*.65,0,"YXZ")}for(const et of[-1,1]){const rt=oe(Y,tt+Math.PI/2,et*(.18+D*.56));z(E,d,rt,.81,.048*W,.05*W,ot*.46).rotation.y=tt+et*.064;for(let at=0;at<6;at++){const Mt=oe(J,tt,ot*((at*.16+D*.3)%1)),Tt=oe(Mt,tt+Math.PI/2,et*(.28+it*(.54+.44*Math.sin(at*4)))),Ct=Math.sqrt(1-D);z(C,at%3===1?u:at%3?p:h,Tt,.92+Math.cos(5*at)*it*.86,.18*Ct,.65*Ct,.3*Ct).rotation.set(1.22+.5*Math.sin(at*2),tt+et*(.44+.7*D),et*(at+D*7),"YXZ")}}return}const j=ot*Math.min(1,.12+2.3*D);D<.76&&F(J,j,.062,d),F(J,j*(.8+D*.2),.052,f,!0);for(let Y=0;Y<18;Y++){const W=Y*Math.PI/9,dt=oe(J,W,j*(.87+.1*Math.sin(7*Y))),et=it;z(C,Y%3?d:h,dt,.13+(.72+Math.cos(Y)*.45)*it,.084*et,.22*et).rotation.set(Y+5*D,W,D*6)}}return{root:e,update($,K){L=0;const nt=$.fighter,{position:J,facing:tt}=$,{tick:ft,timeSeconds:ot}=K;if(e.rotation.y=-tt,e.position.set(-J.x,0,-J.z).applyAxisAngle(Gy,-tt),i?.update(nt,K),nt.rush){const W=nt.rush.facing,dt=oe(J,W,.18);q(dt,W,.36,1.14,1.15,1.53),q(dt,W,.89,1.08,1.12,.74,!0);for(const et of[-1,1]){const rt=oe(J,W+Math.PI/2,et*.76);q(rt,W+et*.84,.1,.83,.56,1.3)}}if(nt.quake){const W=(ft-nt.quake.start)/Ue.stompTicks-nt.quake.index,dt=Ue.quakeRadii[nt.quake.index];F(J,.74,.07,x,!0);const et=dt*(1-W*.83);for(let rt=0;rt<3;rt++)q(J,W*2.6+rt*2.094,.074,et,et,.38,!0);W>.65&&F(J,dt,.075,f)}for(const W of nt.effects)G(W,ft-W.start,J);for(const W of nt.waves){const dt=(ft-W.start)/W.duration,et=zm(W,ft),rt=W.move==="reverse"||W.move==="spin"?-1:1,at=Te.arcRadius,Mt=rt*(W.move==="lash"?.42:.23);z(o,a,et,.89,at).rotation.set(0,W.facing,Mt,"YXZ");for(let Tt=0;Tt<12;Tt++){const Ct=(dt*1.8+Tt*.618)%1,X=(Tt/11-.5)*1.96,Kt=oe(et,W.facing+X,at-Ct*.82),lt=1-Ct;z(C,Tt%3?p:h,Kt,.85+Mt*Math.sin(X)*at+Ct*.42,.15*lt,.49*lt,.19*lt).rotation.set(1.23,W.facing+X,6*Ct+Tt,"YXZ")}}if(nt.storm){const{start:W,duration:dt,radius:et,empowered:rt,facing:at}=nt.storm,Mt=ft-W,Tt=at+Mt*Math.PI/15,Ct=Math.min(1,(Mt+1)/5,(dt-Mt)/8),X=1-Mt%Te.pulseTicks/Te.pulseTicks;F(J,et,.065,f);for(let Kt=0;Kt<3;Kt++){const lt=Tt+Kt*Math.PI*2/3,Pt=et*(.94+.06*X),yt=.14*Math.sin(lt)*Ct;z(R,a,J,.81,Pt,Ct,Pt).rotation.set(0,lt,yt,"YXZ"),rt&&z(R,a,J,.65,Pt*.74,Ct,Pt*.74).rotation.set(0,lt-.51,-yt,"YXZ")}for(let Kt=0;Kt<24;Kt++){const lt=(Mt/50+Kt*.618)%1,Pt=Tt*(Kt%2?.71:.48)+Kt*2.4,yt=et*(.36+.59*lt+.07*Math.cos(3*Pt)),mt=oe(J,Pt,yt),ut=Math.sin(lt*Math.PI)*Ct;z(C,Kt%4===0?h:Kt%4===1?d:p,mt,.12+lt*2.14,.17*ut,.62*ut,.28*ut).rotation.set(1.09,Pt+1.34,lt*6+Kt,"YXZ")}}for(const[W,dt]of nt.marks){const et=W.position,rt=1.1+W.radius*1.4+Math.sin(ot*5)*.09;for(let at=0;at<dt.count;at++){const Mt=oe(et,1.57,(at-(dt.count-1)/2)*.24);z(E,h,Mt,rt,.104,.216).rotation.y=ot*3,z(E,d,Mt,rt,.151,.29).rotation.y=ot*3}}const D=nt.pressed===null?0:ft-nt.pressed,it=n&&D>=10&&ft>=nt.ultimate&&$.energy>=30,j=it?Math.min(1,D/Te.chargeTicks):0;it&&F(J,.83+j*.63,.086,d);const Y=it?15:nt.sap===5?9:0;for(let W=0;W<Y;W++){const dt=ot*4.5+W*2.4,et=(ot*1.6+W/Y)%1,rt=oe(J,dt,.7+(1-et)*(it?1.4:.34));z(C,W%3?p:h,rt,.15+et*1.7,.085,.24).rotation.set(dt,dt,et*6)}if($.dash.endTick!==null||n&&Math.hypot($.movement.x,$.movement.z)){const W=$.dash.endTick!==null?$.dash.direction:$.movement;for(let dt=0;dt<7;dt++){const et=(ot*3+dt/7)%1,rt=oe(J,Math.atan2(W.x,W.z),-et*($.dash.endTick?3.3:1.4)),at=(n?.08:.19)*(1-et);z(C,p,{x:rt.x+.28*Math.sin(dt),z:rt.z},.12+et*.41,at,at*2.6).rotation.z=dt+et*4}}!n&&$.armor===0&&F(J,.68+Math.sin(ot*7)*.073,.09,d);for(let W=L;W<I.length;W++)I[W].visible=!1},dispose(){i?.dispose();for(const $ of new Set([o,r,a,...c,u,b,C,E,_,y,T,w,M,v,S,A,g,m,R,h,d,f,p,x]))$.dispose()}}}const qy=.82,Wa=36,vc=1.68,pm=1.14;function Mr(n,t){return(n==="left"?-1:1)*(1.06-1.92*t)}function Yf(n,t,e){const i=t.facing+Mr(t.type,e);return{x:n.x+vc*Math.sin(i),z:n.z+vc*Math.cos(i)}}const Xy=21,qa={speed:60,radius:2,direct:1.5,splash:.6};function $y(){return{pressed:null,next:0,secondary:0,ultimate:0,dashUntil:0,dashSpent:!1,ring:!1,rains:[],waves:[],ridges:[],get wave(){return this.waves.at(-1)??null},get ridge(){return this.ridges.at(-1)??null},hook:null,left:!0,serial:0,pose:null,zones:[],hits:[],sparks:[],burns:new Map}}const ns={ice:180,fire:240},Yy=Math.ceil(yo*60),Xa=3.15,Es=24,Mc=48,_c=2.95;function Ts(n,t,e,i,s,r=0,o,a){const c=Qt(n.state),l=t+":"+ ++c.caster.serial;n.dispatch({type:"attack",attack:{id:l,sourceId:c.id,targetId:o?.id,origin:a,area:{shape:"circle",center:e,radius:i},impact:r?"heavy":"light",stunSeconds:r,lift:r,damage:s}}),n.dispatch({type:"attack-ended",attackId:l})}function Zy(n,t,e,i=ce){const{x:s,z:r}=n.position,o=t?t.x-s:Math.sin(n.facing)*2,a=t?t.z-r:Math.cos(n.facing)*2,c=Math.min(1,e/(Math.hypot(o,a)||1));return{x:Math.max(-i.halfWidth,Math.min(i.halfWidth,s+o*c)),z:Math.max(-i.halfDepth,Math.min(i.halfDepth,r+a*c))}}function Ra(n,t,e,i=n.state.tick){const{state:s}=n,{tick:r,frost:o}=s,a=Qt(s),c=a.caster;if(!Xe(a,r))return;const l=a.hero,u=l.form==="ice",h=Zy(a,e,u?13:48,s.bounds),d=o&&r<o.end?o:void 0,f=Xn(l,20)+(d?.bonus??0);if(t==="hold"){if(r<c.ultimate)return;if(u){if(!a.energy||o&&!a.training)return;const T=a.energy;Rr(a,T),s.frost={start:r,end:r+600,bonus:T/2,slow:.3},c.ultimate=ui(a,r,600),c.next=r,c.pose={type:"slam",start:r}}return}if(t==="secondary"){if(r<c.secondary||c.pressed!==null)return;if(u){c.secondary=ui(a,r,180);const T=a.position,w=Math.hypot(h.x-T.x,h.z-T.z);c.pose={type:"ridge",start:r},c.ridges.push({id:"ridge:"+ ++c.serial,start:r,from:T,to:h,ticks:Math.max(1,Math.ceil(w/.85)),scale:d?1.5:1,damage:d?f:f*.45})}else a.energy>=15&&(Rr(a,15),c.secondary=ui(a,r,240),c.rains.push({center:h,start:r,damage:f*.65}),c.pose={type:"rain",start:r});return}const p=a.dash.endTick,x=!c.dashSpent&&(i<c.dashUntil||p!==null&&i===p);if(!x&&r<c.next)return;c.next=r+Math.ceil((u?22:19)/(l.haste*(d?2:1)));const m=x&&!u,g=f*(!m&&Math.random()*100<l.cr?l.cd:1),M=h.x-a.position.x,y=h.z-a.position.z,_=M||y?Math.atan2(M,y):a.facing;if(x&&(c.dashSpent=!0,c.dashUntil=0),x&&u)c.pose={type:"slam",start:r},c.zones.push({type:"slam",center:a.position,facing:_,radius:2.4,start:r,end:r+31}),Ts(n,"slam",a.position,2.4,g*1.25,.55);else if(u){const T=c.left?"left":"right";c.pose={type:T,start:r},c.hook={type:T,id:T+":"+ ++c.serial,start:r,damage:g,ticks:Math.min(8,c.next-r),facing:_},c.left=!c.left}else{const T=m?"arrow":"bolt";c.pose={type:T,start:r},c.sparks.push({type:T,origin:a.position,position:a.position,angle:_,damage:m?f:g*.65,end:r+130})}}function Ky(n,t,e){const i=n.state.tick;function s(o,a,c,l,u=0,h){n.dispatch({type:"attack",attack:{id:o.id,sourceId:t.id,origin:h,area:{shape:"capsule",from:a,to:c,radius:l},impact:u?"heavy":"light",damage:o.damage,stunSeconds:u,lift:u}}),i-o.start+1===o.ticks&&n.dispatch({type:"attack-ended",attackId:o.id})}const r=e.hook;if(r){const o=i-r.start;o<r.ticks?s(r,Yf(t.position,r,o/r.ticks),Yf(t.position,r,(o+1)/r.ticks),pm):o>=r.ticks+6&&(e.hook=null)}for(const o of e.ridges){const a=i-o.start;a<o.ticks&&s(o,qn(o.from,o.to,a/o.ticks),qn(o.from,o.to,(a+1)/o.ticks),qy*o.scale,.55,o.from)}e.ridges.length&&(e.ridges=e.ridges.filter(o=>i-o.start<o.ticks+Wa))}const mm=120;function gm(n,t,e,i){const s=n.burns.get(t),r=e+(i==="wave"||i==="ring"?mm:180);n.burns.set(t,{start:s?.start??e,next:s?.next??e+30,end:Math.max(r,s?.end??0),strongUntil:i==="wave"?r:s?.strongUntil??0}),t.burningUntil=Math.max(t.burningUntil??0,r/60)}function Zf(n,t,e){t.ring||e<t.ultimate||n.energy<30||!Xe(n,e)||(Rr(n,30),t.ring=!0)}function Ca(n,t,e,i){t.ring&&(t.ring=!1,t.ultimate=ui(n,e,420),!(!i||!Xe(n,e))&&(t.pose={type:"wave",start:e},t.waves.push({center:{...n.position},radius:_c,damage:Xn(n.hero,20)*1.4,hit:new Set})))}function Jy(n,t,e,i,s){const{tick:r,entities:o}=n.state;let a,c=1/0;const l={x:i.x-e.x,z:i.z-e.z};for(const d of o.values()){if(d.kind==="player"||!ie(d)?.hp)continue;const f={x:e.x-d.position.x,z:e.z-d.position.z},p=ou(f,l,d.radius+.12);p<=1&&p<c&&(a=d,c=p)}if(!a)return!1;const u={...a.position},h=qa.radius;t.zones.push({type:"arrow",center:u,radius:h,start:r,end:r+19}),Ts(n,"arrow",u,.12,s*qa.direct,0,a,e);for(const d of o.values())d===a||d.kind==="player"||!ie(d)?.hp||In({shape:"circle",center:u,radius:h},d)&&Ts(n,"arrow",u,h,s*qa.splash,0,d,u);return!0}function Qy(n,t,e){const{state:i}=n,s=i.tick,r=i.bounds??ce,o=Qt(i);for(const a of t.rains){const c=s-a.start;(c===Es||c===Es+Mc)&&Ts(n,"rain",a.center,Xa,a.damage)}if(t.rains.length&&(t.rains=t.rains.filter(a=>s-a.start<=Es+Mc+24)),t.ring||t.waves.length){for(const a of i.entities.values())if(!(a===o||!ie(a)?.hp)){t.ring&&Math.hypot(a.position.x-o.position.x,a.position.z-o.position.z)<=_c+a.radius&&gm(t,a,s,"ring");for(const c of t.waves){if(c.hit.has(a))continue;const l=Math.hypot(a.position.x-c.center.x,a.position.z-c.center.z),u=c.radius===_c?0:c.radius-.65;l+a.radius>=u&&l-a.radius<=c.radius&&(c.hit.add(a),Ts(n,"wave",a.position,.1,c.damage,0,a,c.center))}}t.waves=t.waves.filter(a=>{a.radius+=24*e;const c=Math.hypot(r.halfWidth+Math.abs(a.center.x),r.halfDepth+Math.abs(a.center.z));return a.radius<=c+1})}t.sparks=t.sparks.filter(a=>{const c=a.position,l=(a.type==="arrow"?qa.speed:Xy)*e,u={x:c.x+Math.sin(a.angle)*l,z:c.z+Math.cos(a.angle)*l},h=vn(c,u,.12,en(i)),d=a.position=qn(c,u,h?.fraction??1),f=(p=!1)=>t.zones.push({type:"bolt",center:d,radius:1.42,start:s,end:s+26,blocked:p});if(a.type==="arrow"){if(Jy(n,t,c,d,a.damage))return!1}else for(const p of i.entities.values())if(!(p.kind==="player"||!ie(p)?.hp||!In({shape:"capsule",from:c,to:d,radius:.18},p)))return f(),Ts(n,"bolt",p.position,.2,a.damage,0,p,c),!1;return h&&(Lc(h.obstacle)&&Dc(i,h.obstacle),f(!0)),!h&&s<a.end&&Math.abs(d.x)<r.halfWidth&&Math.abs(d.z)<r.halfDepth});for(const[a,c]of t.burns){const l=ie(a);if(s>c.end||!l?.hp||i.entities.get(a.id)!==a){t.burns.delete(a);continue}if(s>=c.next){c.next+=30;const u=s>c.strongUntil-mm&&s<=c.strongUntil,h=(2+Math.min(12,l.maxHp*.012))*(u?1.75:1);Ts(n,"burn",a.position,.1,h,0,a)}}}const jy={command(n,t){const e=Qt(t.state),i=e?.caster;if(!e||!i)return;const s=t.state.tick;if(n.type==="secondary"&&Ra(t,"secondary",n.aim),n.type==="primary")if(n.phase==="pressed")Xe(e,s)&&(i.pressed=s);else{const r=i.pressed;if(i.pressed=null,r===null)return;if(n.phase!=="released"){Ca(e,i,s,!1);return}n.gesture==="tap"&&!i.ring?Ra(t,"tap",n.aim,r):e.hero?.form==="fire"?(Zf(e,i,s),Ca(e,i,s,!0)):s-r>=ns.ice&&Ra(t,"hold",n.aim)}},event(n,{state:t}){const e=Qt(t),i=e?.caster;if(!e||!i||(n.type==="dash-started"&&n.entityId===e.id&&(i.dashSpent=!1,i.dashUntil=0),n.type==="dash-ended"&&n.entityId===e.id&&!i.dashSpent&&(i.dashUntil=t.tick+15),(n.type==="input-cancelled"||n.type==="dash-started"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy"&&e.damageTakenMultiplier===1)&&(i.pressed=null,Ca(e,i,t.tick,!1)),n.type!=="hit"||n.sourceId!==e.id||n.damage<=0||e.hero?.form!=="fire"))return;const s=n.attackId.split(":")[0];if(s!=="bolt"&&s!=="rain"&&s!=="wave"&&s!=="arrow")return;const r=t.entities.get(n.targetId);if(!r)return;const{tick:o}=t,a=s==="wave"||s==="arrow"&&!i.hits.some(c=>c.strong&&c.start===o);i.hits.push({center:{...r.position},radius:r.radius,strong:a,start:o,end:o+(a?27:17),angle:Math.atan2(r.position.x-e.position.x,r.position.z-e.position.z)}),s!=="arrow"&&(gm(i,r,t.tick,s),e.energy=Math.min(e.maxEnergy,e.energy+3))},step(n,t){const{state:e}=t,i=Qt(e),s=i?.caster;if(!i||!s)return;e.frost&&e.tick>=e.frost.end&&delete e.frost,e.frost&&(e.frost.slow=.3+.6*(e.tick-e.frost.start)/599);const r=i.hero?.form==="ice";!r&&s.pressed!==null&&e.tick-s.pressed>=Yy&&Zf(i,s,e.tick),s.pressed!==null&&e.tick-s.pressed>=(r?ns.ice:ns.fire)&&(s.pressed=null,r?Ra(t,"hold",e.aim):Ca(i,s,e.tick,!0)),s.zones=s.zones.filter(o=>o.end>e.tick),s.hits=s.hits.filter(o=>o.end>e.tick),r?Ky(t,i,s):Qy(t,s,n)}};function tS(n,t){const e=n.caster,i=n.hero?.form==="ice",s=i?ns.ice:ns.fire,r=o=>((o-t.tick)/60).toFixed(1);return e.pressed!==null?e.ring?"Vòng lửa · Thả để quét · "+r(e.pressed+ns.fire)+" s":e.ultimate>t.tick?"Hồi chiêu · "+r(e.ultimate)+" s":n.energy<(i?1:30)?"Thiếu Mana":(i?"Băng vực ":"Vòng lửa ")+Math.floor((t.tick-e.pressed)*100/s)+"%":t.frost?"Cuồng nộ "+r(t.frost.end)+" s · +"+t.frost.bonus+" DMG":e.dashUntil>t.tick?i?"Chạm trái · Đập đất":"Chạm trái · Tên lửa":(e.secondary>t.tick?"Phải "+r(e.secondary)+" s":"Phải sẵn sàng")+(e.ultimate>t.tick?" · Giữ "+r(e.ultimate)+" s":" · Giữ sẵn sàng")}const eS=`
  attribute vec3 anchor, tail;
  attribute vec4 params;
  varying vec2 p, ground;
  varying vec4 effect;
  varying float reach;
  void main() {
    effect = params;
    reach = 1.;
    float size = params.x;
    vec2 q = position.xy;
    #ifdef ON_FLOOR
      p = q * (size + 1.65);
      vec3 at = anchor + vec3(p.x, 0., p.y);
      ground = at.xz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);
    #else
      if (params.y > 7.5) {
        // Burning circles an enemy, so its near side passes in front of the body.
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(anchor + size*vec3(p.x,0.,p.y),1.);
        return;
      }
      vec4 at = modelViewMatrix * vec4(anchor, 1.);
      vec2 trail = (modelViewMatrix * vec4(tail, 0.)).xy;
      float span = length(trail);
      vec2 along = span > 0.0001 ? trail / span : vec2(0., 1.);
      p = q;
      // Projectiles have their head at zero, with extra space above it for the trail.
      bool flying = params.y < 2.5;
      float stretch = min(abs(params.y-1.) < .5 ? 4.6 : 3., span/size);
      if (flying) p.y += .5 * stretch * (q.y + 1.);
      reach = 1. + stretch;
      at.xy += size * along.yx * vec2(1.,-1.) * q.x;
      if (flying) at.xy += along * p.y * size;
      else at.xy += along * q.y * size + trail * (.5 + .5 * q.y);
      // Hit strokes stay readable over the enemy they belong to.
      if (params.y > 5.5) at.z += 1.8;
      gl_Position = projectionMatrix * at;
    #endif
  }`,xm=`
  varying vec2 p;
  varying vec4 effect;
  uniform float time;
  float hash(vec2 v) {
    vec3 q = fract(v.xyx * vec3(.1031,.1030,.0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 v) {
    vec2 i = floor(v), f = fract(v);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }
  float billow(vec2 v) {
    return noise(v)*.57 + noise(v*2.13+4.)*.29 + noise(v*4.7-8.)*.14;
  }
  float band(float x, float w) { return 1.-smoothstep(0.,w,abs(x)); }
  vec3 heat(float h) {
    vec3 c = mix(vec3(.73,.065,.012),vec3(1.,.345,.018),smoothstep(0.,.43,h));
    c = mix(c,vec3(1.,.82,.12),smoothstep(.38,.77,h));
    return mix(c,vec3(1.,1.,.85),smoothstep(.72,1.,h));
  }
`,nS=xm+`
  varying vec2 ground;
  uniform vec2 bounds;
  void main() {
    if (any(greaterThan(abs(ground),bounds))) discard;
    float radius=effect.x, kind=effect.y, age=effect.z;
    float r=length(p), d=r-radius;
    if (d > 1.6) discard;
    float a=atan(p.y,p.x+.00001);
    if (kind > 1.5) {
      // A rotating eight-point seal primes both volleys. The spokes flare on contact.
      float theta=a+time*.58;
      float petal=abs(sin(theta*4.));
      float lines=band(d,.095)+.68*band(d+.27,.068)
        +band(d+.4+.36*petal,.078)*(.55+.42*cos(theta*8.));
      float stars=band(petal*.76+abs(d+.16)-.31,.08);
      float rune=band(d+1.12+.58*abs(sin(4.*(a-time*.4))),.097);
      float sigil=max(lines,max(stars,.75*rune));
      float before=smoothstep(-1.,0.,age);
      float impact=age<0.?0.:1.-age;
      float n=billow(p*2.6+vec2(.2,time*1.2));
      float crack=band(sin(a*6.+noise(p*2.)*3.2+r*1.8),.16);
      float lava=impact*(crack*.85+band(r-3.6*sqrt(1.-impact)+.5*n,.56)) * (1.-smoothstep(2.6,3.3,r));
      float h=max(sigil*(.64+.33*before),lava);
      float light=band(d,.73)*.48 + band(r,3.5)*(.24+.5*impact);
      float fade=effect.w;
      gl_FragColor=vec4(heat(h+.22*impact),fade*min(1.,light+h*1.3));
      return;
    }
    if (kind < .5) {
      // One fine seal close to the feet. The detached flame can grow without obscuring it.
      float theta = a + time*.33;
      float sector = mod(theta + .523599, 1.047198) - .523599;
      vec2 cell = r * vec2(cos(sector), sin(sector));
      float node = length(cell - vec2(1.06, 0.));
      float width = clamp(fwidth(r), .022, .095);
      float rings = min(abs(r-1.31), abs(r-.62));
      float triangle = abs(r*cos(mod(theta,2.094395)-1.047198)-.53);
      float etch = min(rings, min(abs(r-1.06), triangle));
      etch = min(max(etch, .17-node), abs(node-.14));
      float marks = max(abs(r-1.2)-.038, abs(sin(sector*18.))*.36);
      etch = min(etch, marks);
      float seal = (1.-smoothstep(.008, .027+width, etch))*.76;
      seal = max(seal,band(node,.085));
      float aura = .19*band(etch,.15);
      vec3 ink = mix(vec3(1.,.19,.015),vec3(1.,.65,.07),seal*.74);
      if (d < -.63) {
        gl_FragColor = vec4(ink, seal+aura);
        return;
      }

      // Swept, pointed tongues along the same narrow band, with a saffron core.
      float spin = a - time*1.28;
      float u = fract(spin*5./6.283185);
      float crest = sin(u*3.141593);
      float edge = d + .056*sin(6.*spin+time*2.) + .02*sin(14.*spin-time*3.);
      float w = .136+.075*sin(5.*spin)+.038*cos(9.*spin-time*2.)-.058*age;
      float tongue = abs(edge - .49*u*u + .072*sin(6.283185*u)) - .103*crest;
      float v = fract(u+.56);
      float flick = abs(edge + .36*v*v - .057*sin(6.283185*v)) - .093*sin(v*3.141593);
      float sdf = min(abs(edge)-w,min(tongue,flick));
      float fill = 1.-smoothstep(-.022,.033,sdf);
      float core = 1.-smoothstep(-.012,.033,abs(edge+.025)-.44*w+.013);
      vec3 flame = mix(vec3(1.,.24,.008),vec3(1.,.81,.105),core);
      float glow = .33*band(max(0.,sdf),.29);
      float alpha = max(fill,glow);
      gl_FragColor = vec4(mix(ink,flame,smoothstep(.0,.25,alpha)),max(alpha,seal+aura));
      return;
    }

    // Radial tongues share the expanding wavefront. Alternate longer flames with short sparks.
    float span = min(4.2, radius*.51);
    if (d < -span-.4 || d > .46) discard;
    float angle = a / 6.283185 + .5;
    float count = 36.;
    float id = floor(angle*count);
    float seed = hash(vec2(id, 4.3));
    float depth = (radius-r) / span;
    float u = fract(angle*count) - .5;
    float extent = .5 + .35*mod(id,2.) + .15*seed;
    float x = (depth - (1.-extent)) / extent;
    float along = clamp(x,0.,1.);
    float bend = (.12*sin(8.*along+id+time*6.)+.065*sin(14.*along+id))*sin(3.14159*along);
    float w = (.31+.08*seed)*pow(max(0.,sin(3.14159*along)),.61)*(.61+.56*along);
    float side = abs(u+bend);
    float cut = max(side-w, max(-x,x-1.));
    float aa = clamp(fwidth(u)*.68,.009,.068);
    float outer = 1.-smoothstep(-aa,aa,cut);
    float inner = (1.-smoothstep(-aa,aa,side-w*.5))*smoothstep(.15,.55,x);
    float fleck = length(vec2((u+.39-.03*sin(x*10.))*14.,(depth-.72)*6.));
    float opacity = max(outer, (1.-smoothstep(.53,1.,fleck))*step(.46,seed));
    vec3 flame = mix(vec3(1.,.22,.008),vec3(1.,.79,.08),inner);
    gl_FragColor=vec4(flame,max(opacity,.18*band(cut,.15)));
  }`,iS=`
  varying float reach;
  vec4 paint(float d, float core, float glow) {
    float aa=clamp(fwidth(d),.006,.05);
    float fill=1.-smoothstep(-aa,aa,d);
    vec3 c=mix(vec3(.90,.07,.02),vec3(1.,.31,.02),smoothstep(.015,.05,-d));
    c=mix(c,vec3(1.,.71,.05),smoothstep(-aa,aa,core));
    c=mix(c,vec3(1.,.95,.58),smoothstep(.055,.11,core));
    float halo=glow*exp(-9.*max(d,0.));
    return vec4(mix(vec3(1.,.33,.03),c,fill),max(fill,halo));
  }
  vec4 over(vec4 top, vec4 under) {
    float a=top.a+under.a*(1.-top.a);
    return vec4((top.rgb*top.a+under.rgb*under.a*(1.-top.a))/max(a,.001),a);
  }
  // An arc from a rounded, lumpy head to a pointed tail. x is the distance, y the amber core.
  vec2 lick(vec2 q, float radius, float start, float len, float thick, float seed) {
    float v=mod(start-atan(q.y,q.x+.00001),6.283185)/len;
    float n=noise(vec2(v*5.+seed,seed*3.));
    float w=thick*pow(max(0.,sin(3.1416*pow(min(v,1.),.62))),.75)*(.62+.8*n)-.014;
    float off=length(q)-radius-thick*.7*(n-.5);
    float jag=noise(vec2(v*13.+seed,off*16.+seed));
    return vec2(abs(off)-w, w*.62-abs(off+.12*thick)-.075*jag*thick*6.);
  }
  vec2 join(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

  vec4 shot() {
    float y=p.y, ax=abs(p.x);
    float k=clamp((y+.3)/(reach+.1),0.,1.);
    // A swept spearhead with its shaft buried in the flame.
    float head=max((ax-.42*(y+.96)/.92)*.9,(y+.44-1.15*ax)*.66);
    head=min(head,max(ax-.06,abs(y)-.5));
    vec4 tip=paint(head,-head,0.);
    tip.rgb=mix(vec3(1.,.72,.06),vec3(1.,.98,.72),smoothstep(.02,.12,-head));
    // The flame wraps the shoulders, then pinches into one waving tail.
    float x=p.x-.17*smoothstep(.2,1.4,y)*sin(y*3.1-time*15.);
    float rim=1.+.2*sin(y*6.5-time*23.+sign(x)*1.4);
    float w=.5*smoothstep(-.4,.05,y)*(1.-smoothstep(.12,.52,k))*rim+.11*smoothstep(0.,.3,y)*(1.-k);
    float body=abs(x)-w+.05*smoothstep(.45,1.,k);
    // Curls peel off both shoulders. Red shows between them.
    float n=noise(vec2(x*3.,y*2.4-time*15.));
    float swirl=sin(y*4.6-time*19.+abs(x)*8.+n*2.4)-.3-.9*k;
    vec4 flame=paint(body,min(-body-.07,swirl*.13),.4*smoothstep(-.7,.1,y)*(1.-smoothstep(.6,1.,k)));
    flame.rgb=mix(flame.rgb*vec3(1.,.72,.8),flame.rgb,smoothstep(.0,.02,min(-body-.07,swirl*.13)));
    return over(tip,flame);
  }

  // The Dash arrow: a white leaf blade, a pressure wave and two flames coiled round its path.
  vec4 lance() {
    float y=p.y, ax=abs(p.x);
    float k=clamp((y+.2)/(reach+.2),0.,1.);
    float leaf=ax-.215*pow(max(0.,sin(3.1416*pow(clamp((y+.99)/1.08,0.,1.),.8))),.85)+.004;
    vec4 blade=paint(leaf,-leaf,.6*smoothstep(-1.,-.8,y)*(1.-smoothstep(-.1,.5,y)));
    blade.rgb=mix(vec3(1.,.77,.12),vec3(1.,1.,.94),smoothstep(.012,.05,-leaf));
    // Two swept barbs give the blade the silhouette of an arrow.
    float barb=max(abs(y+.52-1.15*ax-.35*ax*ax)-.17*(1.-ax/.66),ax-.66)*.7;
    vec4 wave=paint(barb,-barb-.012,0.);
    vec4 back=vec4(0.), front=vec4(0.);
    for (int i=0;i<2;i++) {
      float turn=y*2.75-time*21.+float(i)*3.1416;
      float a=.4*smoothstep(-.35,.45,y)*(1.-.5*k);
      float w=.25*smoothstep(-.5,.12,y)*pow(1.-k,.72)*(.82+.4*noise(vec2(y*3.4-time*14.,float(i)*7.)))-.012;
      float slope=a*2.75*cos(turn);
      float d=(abs(p.x-a*sin(turn))-w)/sqrt(1.+slope*slope*.7);
      float jag=.12*noise(vec2(p.x*7.,y*3.-time*16.));
      float glow=.42*smoothstep(-.7,.1,y)*(1.-smoothstep(.5,.95,k));
      // Each flame dims as it passes behind the other.
      float core=-d-jag-mix(.13,.015+.03*k,smoothstep(-.7,.6,cos(turn)));
      if (cos(turn) > 0.) front=over(front,paint(d,core,glow));
      else back=over(back,paint(d,core,glow));
    }
    return over(blade,over(wave,over(front,back)));
  }

  vec4 slash(float life, float seed) {
    vec2 q=vec2(p.x,p.y+.2);
    float grow=smoothstep(-.12,.3,life), melt=smoothstep(.36,1.,life);
    float len=3.9*grow*(1.-.72*melt);
    vec2 f=lick(q,.56+.1*life,3.4-3.*melt,len+.05,.2*(1.-.62*melt),seed);
    // One ragged horn splits off the outside of the crescent.
    f=join(f,lick(q-vec2(.13,.1),.6+.16*life,1.9-1.4*melt,1.25*grow*(1.-.5*melt)+.05,.12*(1.-melt),seed+3.));
    return paint(f.x,f.y,.4*(1.-life)*(1.-smoothstep(.72,.98,length(p))));
  }

  vec4 bloom(float life, float seed) {
    float open=1.-pow(1.-life,3.), melt=smoothstep(.3,1.,life);
    vec2 q=p*vec2(1.,.92);
    vec2 f=vec2(9.,-9.);
    for (int i=0;i<4;i++) {
      float n=float(i);
      float turn=n*1.72+seed-life*1.5-melt*.9;
      float len=(i==0?2.5:i==1?1.9:1.25)*(1.-.66*melt)*smoothstep(-.1,.16,life);
      f=join(f,lick(q,mix(.2,.62+.07*mod(n,2.),open),turn,len+.05,(i<2?.17:.11)*(1.-.68*melt),seed+n*2.3));
    }
    // Shards leave between the arcs.
    for (int i=0;i<7;i++) {
      float n=float(i), a=n*2.4+seed;
      vec2 dir=vec2(cos(a),sin(a));
      float r=mix(.25,.72+.2*fract(n*.618),open);
      vec2 v=vec2(dot(q,dir)-r,dot(q,vec2(-dir.y,dir.x)));
      float d=(abs(v.y)/.3+abs(v.x)-.12*(1.-melt))*.45;
      f=join(f,vec2(d,-d-.02));
    }
    vec4 ink=paint(f.x,f.y,.5*(1.-life)*(1.-smoothstep(.72,.98,length(p))));
    float flash=(1.-smoothstep(.0,.3,life))*exp(-5.5*length(p));
    return over(ink,vec4(1.,.9,.5,flash));
  }

  // Overlapping puffs chase each other round the enemy. Their tails flick outwards.
  vec4 blaze(float flare, float seed) {
    float a=atan(p.y,p.x+.00001), r=length(p);
    vec2 f=vec2(9.,-9.);
    float spin=a*.795775+time*1.1+seed;
    for (int i=0;i<2;i++) {
      float cell=floor(spin)-float(i);
      float v=(fract(spin)+float(i))/1.75;
      if (v > 1.) continue;
      float id=hash(vec2(mod(cell,5.)+2.,3.));
      float puff=.86+.3*id+.3*flare;
      float w=.19*puff*pow(1.-v,1.15)*sqrt(min(1.,v*7.))*(1.+.3*sin(v*17.+id*6.))-.008;
      float off=r-.53-.08*id-.32*v*v;
      float d=abs(off)-w;
      float jag=noise(vec2(v*8.+id*9.,off*15.-time*2.));
      f=join(f,vec2(d,w*.42-abs(off+.05)-.07*jag+.03*flare));
    }
    // Two thin inner curls keep the middle open.
    f=join(f,lick(p,.36,-time*4.+seed,1.5,.055,seed));
    f=join(f,lick(p,.38,-time*4.+seed+3.1,1.2,.05,seed+5.));
    vec4 ink=paint(f.x,f.y,.18+.3*flare);
    ink.a*=1.-smoothstep(.93,1.,r);
    return ink;
  }
`,sS=xm+iS+`
  void main() {
    float kind=effect.y, life=effect.z, seed=effect.w;
    float t=time+seed;
    if (kind > 5.5 || kind < 1.5) {
      vec4 c=kind > 7.5 ? blaze(life,seed) : kind > 6.5 ? bloom(life,seed) : kind > 5.5 ? slash(life,seed) :
        kind > .5 ? lance() : shot();
      if (c.a < .01) discard;
      gl_FragColor=c;
      return;
    }
    if (kind > 4.5) {
      // Flecks use the same projected geometry as bolts, without sampling noise.
      float w=band(length(p),1.);
      gl_FragColor=vec4(heat(.36+w*.42),w*life);
      return;
    }
    if (kind > 3.5) {
      // Broad, uneven impact, with a short flash, a ragged expanding rim and a smoky finish.
      float r=length(p);
      float n=billow(p*4.3+seed+vec2(0.,-life*2.));
      float dist=r+.48*(.5-n);
      float front=.12+.56*sqrt(life);
      float ring=band(dist-front,.26);
      float h=(1.-smoothstep(front-.26,front+.14,dist))*(1.25-life*1.42+n*.55);
      h+=ring*(.36+.58*n)*(1.-life);
      float opacity=(1.-smoothstep(front,front+.2,dist))*(1.-life*life);
      vec3 color=mix(heat(h),vec3(.21,.13,.16),smoothstep(.47,.94,life+.3*(.5-n)));
      gl_FragColor=vec4(color,opacity*band(max(r-.72,0.),.28));
      return;
    }
    if (kind > 2.5) {
      // Wisps curl upwards. The shader keeps a soft ember glow just outside the flame.
      float y=p.y*.5+.5;
      vec2 q=vec2(p.x*2.3, y*3.6-t*4.);
      float curl=noise(q*.74+seed)-.5;
      float x=p.x+.47*y*sin(y*5.-t*6.)+curl*y*.93;
      float n=billow(q+vec2(curl*1.8,0.));
      float v=1.-abs(x)*1.36-y*1.04+(n-.5)*1.4;
      float base=smoothstep(.0,.19,y);
      float alpha=(smoothstep(-.1,.29,v)+.42*band(x,.9)*(1.-y))*base;
      gl_FragColor=vec4(heat(v+.11),life*min(1.,alpha)*band(max(abs(p.x)-.65,0.),.35)*(1.-smoothstep(.74,1.,y)));
      return;
    }
    // Arrow rain keeps its thin, falling streaks.
    float y=max(p.y,0.);
    float n=billow(vec2(p.x*3.2+seed,p.y*2.-t*9.));
    float x=abs(p.x+.12*y*(n-.5)+.044*y*sin(5.*y-11.*t));
    float taper=1.-smoothstep(.0,4.,y);
    float streak=(taper-x*4.8+(n-.5)*.69)*smoothstep(-.16,.1,p.y);
    float tip=clamp((p.y+.67)*1.16,0.,1.);
    float point=(1.-smoothstep(.39*tip,.39*tip+.095,abs(p.x)))*step(-.67,p.y)
        *(1.-smoothstep(-.17,.04,p.y-abs(p.x)*.92));
    float h=max(streak*.68,max(point,band(x,.12)*taper*step(-.33,p.y)));
    float aura=band(length(vec2(p.x,min(p.y,0.))),1.) * taper;
    float alpha=min(1.,smoothstep(.03,.3,h)+.54*aura)*smoothstep(-.87,-.56,p.y);
    gl_FragColor=vec4(heat(h),alpha*(1.-smoothstep(3.25,4.,y))*life);
  }`,rS=2*Math.PI,Cl={mantle:0,wave:1,seal:2},oS={shot:0,lance:1,arrow:2,wisp:3,burst:4,ember:5,slash:6,bloom:7,blaze:8};function Kf(n,t,e){const i=new qh;i.setAttribute("position",new Xt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),i.setIndex([0,1,2,0,2,3]);function s(d,f){const p=new wr(new Float32Array(e*f),f);return i.setAttribute(d,p.setUsage(wo)),p}const r=s("anchor",3),o=s("tail",3),a=s("params",4),c={time:{value:0},bounds:{value:new Nt}},l=new Mn({defines:t?{ON_FLOOR:1}:{},uniforms:c,vertexShader:eS,fragmentShader:t?nS:sS,transparent:!0,depthWrite:!1,side:fe,forceSinglePass:!0}),u=new Rt(i,l);u.frustumCulled=!1,u.renderOrder=t?1:2,n.add(u);let h=0;return{add(d,f,p,x,m,g,M,y=0,_=0,T=0){h>=e||(r.setXYZ(h,f,p,x),a.setXYZW(h,m,d,g,M),o.setXYZ(h,y,_,T),h++)},finish(d){const f=d.bounds??ce;if(c.time.value=d.timeSeconds,c.bounds.value.set(f.halfWidth,f.halfDepth),u.visible=h>0,i.instanceCount=h,h)for(const p of[r,o,a])p.clearUpdateRanges(),p.addUpdateRange(0,h*p.itemSize),p.needsUpdate=!0;h=0},dispose(){n.remove(u),i.dispose(),l.dispose()}}}function aS(n){const t=Kf(n,!0,96),e=Kf(n,!1,1800),{shot:i,lance:s,arrow:r,wisp:o,burst:a,ember:c,slash:l,bloom:u,blaze:h}=oS;function d(p,x,m,g,M){const y=1-g;for(let _=0;_<M;_++){const T=_*2.4,w=m*(.44+.56*(_*.618%1))*(1-y*y),v=Math.sin(T),b=Math.cos(T),C=x+Math.sin(g*2.85)*(.42+_%5*.23);e.add(c,p.x+v*w,C,p.z+b*w,.075,y,_,v*y*.5,y*.23,b*y*.5)}}function f(p,x){const m=p.caster,g=x.timeSeconds,M=x.bounds??ce,y=(_,T)=>Math.abs(_)>M.halfWidth||Math.abs(T)>M.halfDepth;for(const _ of m.sparks){const{x:T,z:w}=_.position,v=Math.sin(_.angle),b=Math.cos(_.angle),C=_.type==="arrow",E=Math.min(C?6.4:4,Math.hypot(T-_.origin.x,w-_.origin.z));e.add(C?s:i,T,.93,w,C?1.36:1.04,1,_.end,-v*E,.08,-b*E);for(let S=0;S<(C?16:7);S++){const A=(S*.618+3*g)%1,R=Math.cos(S*3.72)*A*.6;e.add(c,T-v*A*E+b*R,1+Math.sin(S)*A*.42,w-b*A*E-v*R,.066,1-A,S,-v*.37,.045,-b*.37)}}for(const _ of m.zones){const T=(x.tick-_.start)/(_.end-_.start);_.type!=="slam"&&_.blocked&&e.add(a,_.center.x,.9+T*.6,_.center.z,_.radius,T,_.start),d(_.center,.7,_.type==="arrow"?2.3:1.4,T,_.type==="arrow"?22:10)}for(const _ of m.rains){const{x:T,z:w}=_.center,v=x.tick-_.start,b=v<Es+Mc/2?0:1,C=v-Es-b*Mc,E=Math.max(0,C/24);t.add(Cl.seal,T,.064,w,Xa,C/Es,b?Math.min(1,2-2*E):1);for(let S=0;S<19;S++){const A=S*2.4+b*1.1,R=Xa*Math.sqrt(S/20),I=T+Math.sin(A)*R,L=w+Math.cos(A)*R;if(!y(I,L))if(C<0){const z=-C*(.27+.022*(S%7));e.add(r,I-z*.31,z+.16,L+z*.1,.55,Math.min(1,(C+Es+1)/6),A,-1.02,3.3+.4*Math.sin(A),.33)}else{const z=1-E;e.add(a,I,.28+E*.52,L,.83+.23*Math.sin(S),E,S),e.add(o,I,.34,L,.48,z,S,Math.sin(A)*.27,z*(1.15+.48*Math.sin(S)),Math.cos(A)*.27)}}C>=0&&d(_.center,.18,Xa*1.14,E,34)}if(m.ring&&m.pressed!==null){const _=Math.min(1,(x.tick-m.pressed)/ns.fire),T=1.64+(_c-1.64)*_;t.add(Cl.mantle,p.position.x,.075,p.position.z,T,_,1)}for(const _ of m.waves)t.add(Cl.wave,_.center.x,.075,_.center.z,_.radius,0,1);for(const[_,T]of m.burns){const w=x.tick<T.strongUntil,v=w?1.16:1,b=Math.min(1,Math.max(0,(x.tick-T.start-5)/12))**.5,C=Math.max(0,1-(x.tick-T.next+30)/12)+(w?.25:0);e.add(h,_.position.x,.42,_.position.z,(_.radius+.52)*v/.6*b,Math.min(1,C),_.radius);for(let E=0;E<6;E++){const S=E*rS/6+g*1.7,A=_.position.x+Math.sin(S)*_.radius,R=_.position.z+Math.cos(S)*_.radius,I=(E*.618+g*1.85)%1;e.add(c,A,.54+I*1.26,R,.058,1-I,E,.05,.14)}}for(const _ of m.hits){const{x:T,z:w}=_.center,v=(x.tick-_.start)/(_.end-_.start);e.add(_.strong?u:l,T,.95,w,_.strong?1.5+_.radius:.95+_.radius*.8,v,_.start%7,Math.sin(_.angle)*.01,0,Math.cos(_.angle)*.01)}t.finish(x),e.finish(x)}return{update:f,dispose(){t.dispose(),e.dispose()}}}const vm=2*Math.PI,Zr=new $t(1520782),Pa=new $t(15859711),cS=[2390730,5950201,10545919,2202597,2709922,5685503].map(n=>new $t(n));function Hc(n){const t=[],e=[];function i(r,o,a,c,l=c,u=c){t.push(r.x,r.y,r.z,o.x,o.y,o.z,a.x,a.y,a.z),e.push(c.r,c.g,c.b,l.r,l.g,l.b,u.r,u.g,u.b)}for(const{x:r,z:o,height:a,radius:c,leanX:l,leanZ:u,roll:h}of n){let d=function(m,g,M){const y=h+m*vm/6;return new V(r+l*g+c*M*Math.cos(y),g*a,o+u*g+c*M*Math.sin(y))};const f=d(1,1,.26),p=d(0,0,0),x=Array.from({length:6},(m,g)=>[d(g,0,.61),d(g,.26+.14*Math.sin(h+g*2.6),.93),d(g,.66+.12*Math.cos(h+g*1.12),1)]);for(let m=0;m<x.length;m++){const[g,M,y]=x[m],[_,T,w]=x[(m+1)%6],v=cS[m],b=v.clone().lerp(Zr,.53),C=v.clone().lerp(Pa,.46);i(p,g,_,Zr),i(g,M,_,Zr,v,Zr),i(_,M,T,Zr,b,b),i(M,y,T,b,v,v);const E=y.clone().lerp(w,.105);i(E,w,T,v,m%2?C:v,b),i(E,f,w,m%2?v:C,Pa,C),i(y,f,E,Pa),i(y,E,T,Pa,C,v)}}const s=new ue;return s.setAttribute("position",new Xt(t,3)),s.setAttribute("color",new Xt(e,3)),s}function Jf(n){const t=[];n||t.push({x:0,z:0,height:4.28,radius:.77,leanX:.18,leanZ:.73,roll:.35});const e=n?12:7;for(let i=0;i<e;i++){const s=i*vm/e,r=Math.sin(s),o=Math.cos(s),a=i%2===0,c=n?2.12:.42,l=n?.84:a?.64:.89;t.push({x:r*c,z:o*c,leanX:r*l,leanZ:o*l,height:(a?2.45:1.29)+.33*Math.sin(i*1.7),radius:a?.4:.32,roll:i*2.4})}return Hc(t)}function lS(n){const t=[];for(let e=-1;e<=1;e++){const i=Math.sin(n*8.7+e*5.12),s=Math.abs(e);t.push({x:e*.34,z:.12*i,height:(2.62-s*1.42)*(1+i*.3),radius:.42-s*.18,leanX:e*.27+.12*i,leanZ:.84+.22*i,roll:e*2.3+n*.97})}return Hc(t)}const As=32;function uS(){const n=[],t=[];for(let i=0;i<=As;i++){const s=i/As;for(const o of[-1,1]){const a=1+o*.075*Math.sin(s*Math.PI);n.push(a*Math.sin(s*3.88),s*1.78,a*Math.cos(s*3.88))}const r=2*i;i&&t.push(r-2,r-1,r,r-1,r+1,r)}const e=new ue;return e.setAttribute("position",new Xt(n,3)),e.setIndex(t),e}function hS(){const n=[],t=[],e=[];for(let s=0;s<=As;s++){const r=s/As,o=-2.4+r*7.6,a=Math.sin(r*Math.PI);for(let c=0;c<5;c++){const l=.86-.76*r+(c-2)*.127*a;n.push(Math.cos(o)*l,r*.58+Math.sin(o)*l*.44,Math.sin(o)*l),t.push(.46+c*.12,.93,1,[0,.26,.7,.37,0][c]*a);const u=s*5+c;s&&c&&e.push(u-6,u-5,u,u,u-1,u-6)}}const i=new ue;return i.setAttribute("position",new Xt(n,3)),i.setAttribute("color",new Xt(t,4)),i.setIndex(e),i}function dS(n){const t=new Ot({vertexColors:!0,side:fe}),e=Hc([{x:0,z:0,height:1,radius:.38,leanX:.18,leanZ:-.22,roll:.34}]),i=Jf(!1),s=Jf(!0),r=[0,1,2,3].map(lS),o=hS(),a=new Ot({vertexColors:!0,side:fe,transparent:!0,depthWrite:!1});a.forceSinglePass=!0;const c=new _e(.97,1,72),l=new Ln(1),u=new Ot({color:15073279,side:fe}),h=new Ot({color:3399167,side:fe,transparent:!0,opacity:.53,depthWrite:!1}),d=new Ot({color:8645887,side:fe,transparent:!0,opacity:.38,depthWrite:!1}),f=new Dt,p=new Dt,x=nh("ice",As,Mr("right",0),Mr("right",1),vc+pm,1.05,.52),m=new Rt(x,a);m.name="Galacier hook",f.add(m);const g=uS();for(const v of[0,Math.PI]){const b=new Rt(g,d);b.rotation.y=v,p.add(b)}n.add(f,p);const M=[];let y=0;function _(v,b,C,E,S,A,R,I=R,L=R){if(y===M.length){const F=new Rt(b,C);M.push(F),n.add(F)}const z=M[y++];return z.name=v,z.visible=!0,z.geometry=b,z.material=C,z.position.set(E,S,A),z.scale.set(R,I,L),z.rotation.set(0,0,0),z}function T(v,b,C,E,S=0){const{x:A,z:R}=v,I=Math.min(1,(C+.04)*5),L=Math.min(I,(1-C)*2.4),z=E?0:1.27;_(E?"Frost awakening":"Dash spire",E?s:i,t,A+z*Math.sin(S),0,R+z*Math.cos(S),.7+.3*I,L,.7+.3*I).rotation.y=S;for(let F=0;F<9;F++){const H=F*Math.PI*2/9,q=b*(.78+.21*Math.cos(4*F))*I;_("Frost fissure",l,F%2?u:h,A+Math.sin(H)*q*.5,.083,R+Math.cos(H)*q*.5,.095*L,.033,q*.5).rotation.y=H}C<.76&&(_("Frost pulse",c,h,A,.08,R,b*Math.min(1,.21+C*2)).rotation.x=-Math.PI/2);for(let F=0;F<10;F++){const H=F*2.4,q=b*(.36+.75*(1-(1-C)**3)),Z=Math.sin(C*Math.PI),k=Math.sin(H)*q,O=Math.cos(H)*q,B=(.26+.11*(F%4))*L;_("Ice debris",e,t,A+k,.08+Z*(1.14+.48*(F%5)),R+O,B,1.27*B,B).rotation.set(C*6+F,H,.67,"YXZ"),F%3||(_("Frost gust",o,a,A+k*.81,.16+Z*.6,R+O*.81,1.16*L).rotation.y=H-C*2)}}function w(v,b){y=0;const{hook:C,ridges:E,zones:S}=v.caster,{x:A,z:R}=v.position,{tick:I,timeSeconds:L,frost:z}=b;if(f.visible=!!C,C){const F=I-C.start+1,H=Math.min(1,F/C.ticks),q=Math.ceil(As*H),Z=Math.floor(As*Math.max(0,(F-C.ticks)/7));x.setDrawRange(qf*Z,qf*(q-Z)),f.position.set(A,.81,R),f.rotation.y=C.facing,f.scale.x=C.type==="right"?1:-1;for(let k=0;k<11;k++){const O=k/11,B=(F-O*C.ticks)/(C.ticks+7-O*C.ticks);if(B<=0||B>=1)continue;const G=C.facing+Mr(C.type,O),$=vc+.27+.42*Math.cos(k*2.4)+B*(.7+.3*Math.sin(k)),K=A+$*Math.sin(G),nt=R+$*Math.cos(G),J=.88+O*.54+Math.sin(B*Math.PI)*(.14+.22*(k%4)),tt=(.31+.13*(k%3))*Math.sin(Math.PI*B)**.6;_("Hook splinter",e,t,K,J,nt,tt,1.28*tt,tt).rotation.set(.52+B*.5,G,f.scale.x*(1.08+B*.94),"YXZ"),z&&k%4===0&&_("Frozen breath",o,a,K,J*.85,nt,3.52*tt).rotation.set(.12,G+B*2,.14,"YXZ")}}for(const F of S)F.type==="slam"&&T(F.center,F.radius,(I-F.start)/(F.end-F.start),!1,F.facing);if(p.visible=!!z,z){const F=I-z.start;F<33&&T(v.position,2.55,F/33,!0),p.position.set(A,0,R),p.rotation.y=L*3.7;for(let H=0;H<8;H++){const q=(H/8+L*.73)%1,Z=2.4*H+p.rotation.y,k=.06*Math.sin(Math.PI*q);_("Frost mote",l,u,A+Math.sin(Z),q*2.35,R+Math.cos(Z),k,3*k,k).rotation.set(.63,Z,-.37)}}for(const F of E){const H=F.to.x-F.from.x,q=F.to.z-F.from.z,Z=Math.atan2(H,q),k=F.scale;for(let O=0;O<F.ticks;O++){const B=I-F.start-O;if(B<0||B>=Wa)continue;const G=(O+.68)/F.ticks,$=F.from.x+H*G,K=F.from.z+q*G,nt=Math.min(1,(B+1)/4,(Wa-B)/14);_("Ice ridge",r[O%4],t,$,.02,K,k,k*nt,1).rotation.y=Z;const J=Math.sin(Math.PI*B/Wa),tt=(O%2?-1:1)*(.42+.6*J)*k,ft=J*(1.36+.35*(O%4))*k,ot=.36*J*k;_("Ridge splinter",e,t,$+tt*Math.cos(Z),ft,K-tt*Math.sin(Z),ot,1.6*ot,ot).rotation.set(B*.21,Z,O,"YXZ"),k>1&&O%2===0&&(_("Ridge gust",o,a,$,.25+J,K,1.9*J).rotation.y=Z+B*.13)}}for(let F=y;F<M.length;F++)M[F].visible=!1}return{update:w,dispose(){for(const v of[t,e,i,s,...r,o,a,c,l,u,h,d,x,g])v.dispose()}}}function Qf(n=!1){const t=new Mn({defines:n?{AWAKENED:1}:{},transparent:!0,depthWrite:!1,uniforms:{charge:{value:0}},vertexShader:`
      varying vec2 point;
      void main() {
        point = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,fragmentShader:`
      varying vec2 point;
      uniform float charge;
      void main() {
        float r = length(point);
        float a = atan(point.y,point.x+.00001);
        float sector = mod(a+.523599,1.047198)-.523599;
        vec2 s = r * vec2(cos(sector),abs(sin(sector)));
        #ifdef AWAKENED
        float trunk=max(s.y,s.x-.83);
        float branches=min(abs(s.x-s.y-.41),abs(s.x-s.y-.62));
        float twig=max(branches,s.y-.135);
        float pointEdge=abs(abs(s.x-.84)*.77+s.y-.09);
        float edge=min(trunk,min(twig,pointEdge));
        float aa=clamp(fwidth(r),.008,.035);
        float line=1.-smoothstep(.009,.015+aa,edge);
        float ice=max(0.,1.-r);
        gl_FragColor=vec4(mix(vec3(.12,.53,.93),vec3(.84,1.,1.),line),
          charge*(line+.5*ice+.23*(1.-smoothstep(.01,.08,edge))));
        #else
        float outer = abs(s.x-.49)*.51 + s.y - .201;
        float inset = abs(s.x-.62)*.56 + s.y - .105;
        float spine = max(s.y,abs(s.x-.33)-.18);
        float gem = abs(s.x-.49)*.8 + abs(s.y-.2) - .053;
        float border = min(min(abs(outer),abs(inset)),min(spine,abs(gem)));
        float aa = clamp(fwidth(r),.008,.035);
        float line = 1.-smoothstep(.006,.014+aa,border);
        float fill = step(outer,0.)*step(0.,inset);
        float progress = step(fract(.25-a/6.283185),charge);
        float rim = 1.-smoothstep(.009,.019+aa,abs(r-.942));
        float light = max(line,rim*progress);
        float glow = .45*(1.-smoothstep(.01,.11,border));
        float opacity = max(max(rim*.34,light),max(.39*fill,glow));
        vec3 tint = mix(vec3(.045,.39,.95),vec3(.45,.96,1.),light);
        tint += vec3(.42,.08,.04)*max(progress*rim,charge*line);
        gl_FragColor = vec4(tint,opacity*min(1.,charge*13.));
        #endif
      }`}),e=new Rt(new kn(2,2),t);return e.name=n?"Frost domain":"Galacier seal",e.rotation.x=-Math.PI/2,e.position.y=.085,e}function fS(n){const t=new Dt,e=new Dt;t.add(e);const i=new V(0,1,0);function s(p){e.rotation.y=-p.facing,e.position.set(-p.position.x,0,-p.position.z).applyAxisAngle(i,-p.facing)}if(!n){const p=aS(e);return{root:t,update(x,m){s(x),p.update(x,m)},dispose:p.dispose}}const r=dS(e),o=new kn(ce.halfWidth*2,ce.halfDepth*2),a=new Ot({color:7527935,transparent:!0,opacity:.22,depthWrite:!1}),c=new Rt(o,a);c.rotation.x=-Math.PI/2,c.position.y=.042;const l=new ue().setFromPoints(Array.from({length:390},(p,x)=>new V(Math.sin(x*85.7)*12.7,x%83*.04,Math.cos(x*47.6)*9.6))),u=new Y1(l,new zp({color:13959167,size:.085,transparent:!0,opacity:.78}));e.add(c,u);const h=Qf(),d=Qf(!0);e.add(h,d);function f(p,x){const m=p.caster;s(p),r.update(p,x);const g=x.timeSeconds;if(c.visible=u.visible=d.visible=!!x.frost,x.frost){const y=x.tick-x.frost.start,_=Math.min(1,(x.frost.end-x.tick)/22);d.position.set(p.position.x,.073,p.position.z),d.scale.setScalar(2.35+.3*Math.min(1,y/18)),d.material.uniforms.charge.value=(.48+.52*Math.max(0,1-y/60))*_;const T=x.bounds??ce;c.scale.set(T.halfWidth/ce.halfWidth,T.halfDepth/ce.halfDepth,1),u.scale.set(c.scale.x,1,c.scale.y),a.opacity=.12+x.frost.slow*.17,u.position.y=-(g%2)*.75}const M=m.pressed===null?0:Math.min(1,(x.tick-m.pressed)/ns.ice);h.visible=M>0&&x.tick>=m.ultimate&&p.energy>=1,h.visible&&(h.position.set(p.position.x,.085,p.position.z),h.scale.setScalar(1.55+.73*M),h.material.uniforms.charge.value=M)}return{root:t,update:f,dispose(){r.dispose();for(const p of[d.geometry,d.material,h.geometry,h.material,o,a,u.material,l])p.dispose()}}}function pS(){const n=Yh("wind");for(let t=0;t<3;t++)n.add(36,.94,(e,i,s)=>{const r=(t+e*1.78)/3.78,o=t*6.28+e*9.5,c=(s===21||s===26?.52:1)*Math.sin(e*Math.PI)**.63*(.24+.52*r),l=.12+r*1.55-(1-i)*c*.52;return[Math.sin(o)*l+.44*r,3.95*r+(i-.5)*c,Math.cos(o)*l]}),n.add(13,.79,(e,i)=>{const s=e*2.8+2.094*t,r=.31+.48*e+i*.14*Math.sin(e*Math.PI);return[Math.sin(s)*r,.03+e*.18,Math.cos(s)*r]});return n.finish()}function mS(n,t){const e=pS(),i=[];return{update(s,r,o){const a=s?.tornadoes??[];for(let c=i.length;c<a.length;c++){const l=new Rt(e,t);l.name="Aero tornado",n.add(l),i.push(l)}for(const[c,l]of i.entries()){const u=a[c];if(l.visible=!!u&&!!r,!l.visible||!r)continue;const h=u.position.x-r.position.x,d=u.position.z-r.position.z,f=Math.cos(r.facing),p=Math.sin(r.facing),x=o-u.start;l.position.set(h*f-d*p,.04,h*p+d*f),l.rotation.y=x*.23-r.facing,l.scale.setScalar(Math.min(1,(x+2)/7,(u.end-o)/9))}},dispose(){e.dispose()}}}const pr={x:.62,y:.18},Mm=[{angle:.44,length:.59,reach:1.68},{angle:.99,length:.48,reach:1.49},{angle:1.61,length:.41,reach:1.23},{angle:2.08,length:.36,reach:.99}],Pl=1192763,Il=10084301,Ll=3699571,Dl=531750,gS=6290368;function xS(){const n=[],t=[];function e(o,a,c,l){const u=new $t(l);n.push(...o,...a,...c);for(let h=0;h<3;h++)t.push(u.r,u.g,u.b)}function i(o,a,c,l,u){const h=Math.sin(c),d=Math.cos(c),f=(p,x,m)=>[o+p*l*h+x*u*d,a+p*l*d-x*u*h,m*u];for(const p of[1,-1]){const x=f(0,-.65,0),m=f(0,.65,0),g=f(0,0,p*.7),M=f(.59,-1,0),y=f(.74,.77,0),_=f(.59,0,p*.93),T=f(1,0,0);e(x,g,M,Ll),e(g,_,M,Pl),e(m,g,y,Dl),e(g,y,_,Ll),e(M,_,T,Il),e(y,_,T,Pl),e(g,f(.48,.08,p*.9),_,gS),e(M,f(.56,-.76,p*.28),f(.05,-.65,0),Il)}}function s(o,a,c){const l=[[1,0],[.96,.28],[.83,.48],[.71,.51],[.64,.45],[.51,.52],[.29,.66],[0,.72]],u=[Dl,Ll,Il,Pl,363653,1360538,13303794];for(const h of[1,-1]){const d=(f,p)=>{const x=f*Math.PI/6,[m,g]=l[p];return[o+c*m*Math.cos(x),a+c*m*Math.sin(x),c*g*h]};for(let f=0;f<12;f++)for(let p=0;p<u.length;p++){const x=p===2&&f%3===0?Dl:u[p];e(d(f,p),d(f+1,p),d(f,p+1),x),p<u.length-1&&e(d(f,p+1),d(f+1,p),d(f+1,p+1),x)}}}i(-.14,0,1.84,.59,.13),i(.14,-.12,1.04,.66,.122),i(.05,.015,1.31,.6,.055);for(let o=0;o<3;o++)i(.1+o*.135,-.03+o*.028,2.71,.32+o*.017,.076);for(const{angle:o,length:a}of Mm)i(pr.x,pr.y,o,a,.098);s(.192,-.085,.12),s(pr.x,pr.y,.2);const r=new ue;return r.setAttribute("position",new Xt(n,3)),r.setAttribute("color",new Xt(t,3)),r}const Zh=`
  uniform float time;
  varying vec4 band;   // along, across, strand, how much this part faces the camera
  varying vec3 look;   // length in metres, opacity, seed
`,vS=Zh+`
  attribute vec4 place;  // x, y, z, yaw
  attribute vec4 shape;  // length, girth, opacity, seed
  void main() {
    float t=position.x, u=position.y, strand=position.z;
    vec3 p;
    float facing=1.;
    if (strand > 2.5) {
      p=vec3(u*.78, .05, .3-1.42*t)*(.6+.4*shape.y);
    } else {
      float turn=strand*2.0944+shape.w+t*shape.x*2.15-time*9.;
      float swell=smoothstep(0.,.34,t)*(1.-.5*t);
      float r=shape.y*(.05+(strand>1.5?.3:.47)*swell);
      float width=shape.y*(strand>1.5?.34:.84)*pow(max(0.,sin(3.1416*min(1.,.04+t*.96))),.55);
      float drift=shape.y*.2*t*sin(t*6.-time*8.+shape.w);
      p=vec3(drift+r*cos(turn), r*sin(turn), -.12-t*shape.x+u*width*.5);
      facing=sin(turn)*.5+.5;
    }
    float c=cos(place.w), s=sin(place.w);
    p=vec3(p.x*c+p.z*s, p.y, p.z*c-p.x*s)+place.xyz;
    band=vec4(t,u,strand,facing);
    look=vec3(shape.x,shape.z,shape.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,MS=Zh+`
  attribute vec4 place;  // x, y, z, yaw
  attribute vec4 shape;  // span, start radius, end radius, rise
  attribute vec4 style;  // width, opacity, how far its tip has travelled, seed
  void main() {
    float t=position.x, u=position.y;
    // Travel 0 to 1.6 slides a short stroke along the arc. It stays pointed at both ends.
    float end=min(1.,style.z), start=style.z > 2. ? 0. : max(0.,style.z-.6);
    float s=mix(start,end,t);
    float a=place.w+shape.x*(s-.5);
    float width=style.x*(end-start)/(style.z > 2. ? 1. : .6)*pow(max(0.,sin(3.1416*pow(t,1.5))),.8);
    float r=mix(shape.y,shape.z,s)+u*width*.42;
    vec3 p=place.xyz+vec3(sin(a)*r, shape.w*s*s+u*width*.3, cos(a)*r);
    band=vec4(1.-t,u,style.w,.5+.5*u);
    look=vec3(abs(shape.x)*max(shape.y,shape.z)*(end-start),style.y,style.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,_m=Zh+`
  float hash(vec2 v) { return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 v) {
    vec2 i=floor(v), f=fract(v);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }
  // Long fibres run with the stroke. They tear its edges and open gaps towards the tail.
  vec4 fibre(float wear, float glow) {
    float s=band.x*look.x;
    float broad=noise(vec2(band.y*2.3+look.z*5.+band.z*7., s*1.25+time*4.));
    float fine=noise(vec2(band.y*8.+band.z*3., s*.85+time*5.+look.z));
    float cut=1.-abs(band.y)+(broad-.5)*.95+(fine-.5)*.42-.13-wear;
    float body=smoothstep(0.,.13,cut);
    vec3 tint=mix(vec3(.03,.46,.40),vec3(.16,.80,.58),band.w);
    tint=mix(tint,vec3(.47,.97,.74),smoothstep(.42,.72,broad+.2*band.w));
    tint=mix(tint,vec3(.93,1.,.93),max(glow,smoothstep(.66,.84,fine)*band.w*.85));
    return vec4(tint,body*mix(.55,.96,band.w));
  }
`,_S=_m+`
  void main() {
    if (band.z > 2.5) {
      // A diving swift: a slim body and two swept wings, with a soft bloom behind them.
      float x=abs(band.y), y=band.x;
      float lead=.13+.62*x+.34*x*x;
      float back=lead+.31*(1.-x)*(.72+.28*sin(x*19.));
      float wing=min(min(y-lead,back-y),.98-x);
      float body=min(.15*min(1.,y*4.6)-x-.13*max(0.,y-.3),y-.01);
      float shape=max(wing,body);
      float edge=clamp(fwidth(shape),.006,.05);
      float solid=smoothstep(-edge,edge,shape);
      float bloom=exp(-7.*length(vec2(x*.8,(y-.34)*1.25)));
      vec3 tint=mix(vec3(.38,.98,.70),vec3(.95,1.,.93),smoothstep(.01,.07,shape));
      gl_FragColor=vec4(tint,look.y*max(solid,.62*bloom));
      return;
    }
    float t=band.x;
    vec4 c=fibre(.86*smoothstep(.42,1.,t),.9*(1.-smoothstep(.0,.3,t)));
    // The thin strand carries a yellow-green glint through the teal.
    if (band.z > 1.5) c.rgb=mix(c.rgb,vec3(.82,1.,.42),.6*smoothstep(.12,.4,t));
    gl_FragColor=vec4(c.rgb,c.a*look.y*(1.-.45*t));
  }`,yS=_m+`
  void main() {
    vec4 c=fibre(.5*smoothstep(.45,1.,band.x),.8*band.w*(1.-smoothstep(.1,.55,band.x)));
    gl_FragColor=vec4(c.rgb,c.a*look.y);
  }`;function jf(n,t,e,i,s,r,o){const c=[-1,-.5,0,.5,1],l=[],u=[];for(let g=0;g<e;g++)for(let M=0;M<=44;M++)for(const[y,_]of c.entries()){const T=l.length/3;l.push(M/44,_,g);const w=T-c.length;M&&y&&u.push(w-1,w,T,T,T-1,w-1)}const h=new qh;h.setAttribute("position",new Xt(l,3)),h.setIndex(u);const d=s.map(g=>{const M=new wr(new Float32Array(i*4),4);return h.setAttribute(g,M.setUsage(wo)),M}),f={time:{value:0}},p=new Mn({uniforms:f,vertexShader:r,fragmentShader:o,transparent:!0,depthWrite:!1,side:fe,forceSinglePass:!0}),x=new Rt(h,p);x.name=t,x.frustumCulled=!1,x.visible=!1,x.renderOrder=2,n.add(x);let m=0;return{add(...g){m>=i||(d.forEach((M,y)=>M.set(g.slice(y*4,y*4+4),m*4)),m++)},finish(g){if(f.time.value=g,x.visible=m>0,h.instanceCount=m,m)for(const M of d)M.clearUpdateRanges(),M.addUpdateRange(0,m*4),M.needsUpdate=!0;m=0},dispose(){x.removeFromParent(),h.dispose(),p.dispose()}}}function SS(n){const t=jf(n,"Aero trail",4,16,["place","shape"],vS,_S),e=jf(n,"Aero current",1,24,["place","shape","style"],MS,yS);return{trail(i,s,r,o,a,c,l,u){t.add(i,s,r,o,a,c,l,u)},stroke(i,s,r){e.add(i.x,i.y,i.z,i.yaw,s.span,s.from,s.to,s.rise,r.width,r.opacity,r.travel,r.seed)},finish(i){t.finish(i),e.finish(i)},dispose(){t.dispose(),e.dispose()}}}const bS=10,ym=40,$a=10;function wS(){return{tornadoes:[],flap:-1/0,bufferedDash:null,feathers:[],pressed:null,nextShot:0,serial:0}}const cs=8,Ya=.15,Sm={out:24,back:26},ES=120/cs,Gc=n=>cs-n.feathers.length,Kh=(n,t)=>Math.min(Gc(n),1+Math.floor((t-(n.pressed??t))*Ge.stepSeconds/.25));function t0(n,t,e,i){const s=n.wing,{tick:r}=t.state;if(s.pressed===null)return;const o=i?Math.min(1,Gc(s)):Kh(s,r);if(s.pressed=null,!o||!Xe(n,r)||i&&r<s.nextShot)return;const a=n.position,c=e&&(e.x!==a.x||e.z!==a.z)?Math.atan2(e.x-a.x,e.z-a.z):n.facing,l=Xn(n.hero,ES,i);for(let u=0;u<o;u++)s.feathers.push({id:"quill-"+ ++s.serial,position:{...a},phase:"out",legStart:r,angle:c+(u-(o-1)/2)*Ya,damage:l});s.nextShot=r+Math.ceil(13/(i?n.hero.haste:1))}function Nl(n,t){t.dispatch({type:"attack-ended",attackId:n.id+"-"+n.phase})}function ih(n,t){const e=n.dash.lastStartTick;return!!n.wing&&!n.wing.bufferedDash&&n.wing.flap<e&&t>=e&&t<=e+27}function e0(n,t,e){const i=n.wing,s=e.x-n.position.x,r=e.z-n.position.z,o=s||r?Math.atan2(s,r):n.facing;i.bufferedDash=null,i.flap=t,i.tornadoes.push({id:"tornado:"+ ++i.serial,start:t,end:t+ym+$a,position:n.position,angle:o,carried:new Map})}function TS(n,t){const e=t.wing,{state:i}=n,s=en(i);for(const r of e.tornadoes){const o=r.position;if(i.tick<r.end-$a){const a=oe(o,r.angle,bS/ym),c=Pn(o,_o(a,i),.15,s);r.position=c,(c.x!==a.x||c.z!==a.z)&&(r.end=i.tick+1+$a),n.dispatch({type:"attack",attack:{id:r.id,sourceId:t.id,delivery:"tornado",damage:0,impact:"heavy",area:{shape:"capsule",from:o,to:c,radius:1.25},lift:.6,stunSeconds:.6}}),i.tick+1===r.end-$a&&n.dispatch({type:"attack-ended",attackId:r.id})}for(const[a,{start:c,phase:l}]of r.carried){const u=i.tick-c;if(u>30||!ie(a)?.hp||i.entities.get(a.id)!==a){r.carried.delete(a);continue}const h=oe(r.position,r.angle+l+u*.27,.53),d=qn(a.position,_o(h,i,a.radius),.36);a.position=Pn(a.position,d,a.radius,s)}}e.tornadoes=e.tornadoes.filter(r=>r.end>i.tick)}const AS={command(n,t){const{state:e}=t,i=Qt(e),s=i?.wing;if(!(!i||!s)){if(n.type==="dash"&&i.dash.lastStartTick===e.tick&&(s.pressed=null,s.bufferedDash=null),n.type==="secondary")for(const r of s.feathers)r.phase!=="back"&&(r.phase==="out"&&Nl(r,t),r.id="recall-"+s.serial,r.phase="back",r.legStart=e.tick);if(n.type==="primary"){if(n.phase==="pressed")(ih(i,e.tick)||Gc(s)&&Xe(i,e.tick))&&(s.pressed??=e.tick);else if(n.phase==="cancelled")s.pressed=null;else if(n.phase==="released")if(n.gesture==="tap"&&s.pressed!==null&&ih(i,s.pressed)){s.pressed=null;const r=n.aim??oe(i.position,i.facing,10);Xe(i,e.tick)?e0(i,e.tick,r):s.bufferedDash=r}else t0(i,t,n.aim,n.gesture==="tap")}}},event(n,{state:t}){const e=Qt(t),i=e?.wing;if(!(!e||!i)&&((n.type==="input-cancelled"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy")&&(i.pressed=null,i.bufferedDash=null),n.type==="hit"&&n.sourceId===e.id&&n.stunSeconds>0)){const s=t.entities.get(n.targetId);if(s&&s.kind!=="egg"&&s.kind!=="boss"){const r=i.tornadoes.find(o=>o.id===n.attackId);r&&r.carried.set(s,{start:t.tick,phase:r.carried.size*2.4})}}},step(n,t){const{state:e}=t,i=Qt(e),s=i?.wing;if(!i||!s||(s.bufferedDash&&Xe(i,e.tick)&&e0(i,e.tick,s.bufferedDash),s.tornadoes.length&&TS(t,i),s.pressed!==null&&(e.tick-s.pressed)*Ge.stepSeconds>=2&&t0(i,t,e.aim,!1),!s.feathers.length))return;const r=e.bounds??ce,o=en(e);for(let a=s.feathers.length-1;a>=0;a--){const c=s.feathers[a];if(c.phase==="waiting")continue;const l=c.position,u=c.phase==="back",h=i.position.x-l.x,d=i.position.z-l.z;u&&(c.angle=Math.atan2(h,d));const f=Sm[c.phase]*n,p=Math.sin(c.angle)*f,x=Math.cos(c.angle)*f,m={x:l.x+p,z:l.z+x},g=(y,_,T)=>Math.abs(_)<1e-9?1/0:(Math.sign(_)*T-y)/_,M=u?Math.hypot(h,d)/f:Math.min(g(l.x,p,r.halfWidth),g(l.z,x,r.halfDepth),vn(l,m,.08,o)?.fraction??1/0);c.position=qn(l,m,Math.max(0,Math.min(1,M))),t.dispatch({type:"attack",attack:{id:c.id+"-"+c.phase,sourceId:i.id,impact:"light",delivery:"feather",area:{shape:"capsule",from:l,to:c.position,radius:.13},damage:u?0:c.damage,...u&&{lift:.24,stunSeconds:.24}}}),M<=1&&(u?(s.feathers.splice(a,1),s.feathers.some(y=>y.id===c.id)||Nl(c,t)):(Nl(c,t),c.phase="waiting"))}}};function RS(){const t=[-1,-.83,-.17,-.02,.06,.22,.87,1],e=[485235,1360538,1423509,15400946,16777215,11534306,6290368,1362606].map(c=>new $t(c)),i=[],s=[],r=new Xt(new Float32Array(33*t.length*3),3);r.setUsage(wo);for(let c=0;c<=32;c++)e.forEach((l,u)=>{i.push(l.r,l.g,l.b);const h=c*t.length+u,d=h-t.length;c&&u&&s.push(d-1,d,h,h,h-1,d-1)});const o=new ue;o.setAttribute("position",r),o.setAttribute("color",new Xt(i,3)),o.setIndex(s);function a(c,l){for(let u=0;u<=32;u++){const h=u/32,d=Math.sin(c-h*2.4),f=h*h*(.05+.13*d)*l,p=Math.sin(Math.PI*h)*(.01+.018*l*d),x=.145*Math.min(h*4,(1-h)*1.34),m=u===11||u===18?.57:1;for(let g=0;g<t.length;g++){const M=t[g],y=x*M*(M<0?m:1),_=1.14*h+x*Math.abs(M)*(M<0?.85:.33);r.setXYZ(u*t.length+g,y+p,_,f+x*(.29-Math.abs(M)*.29))}}r.needsUpdate=!0}return{geometry:o,flex:a}}const n0=4.3,CS=14,PS=18;function bm(){const n=new Dt,t=new Ot({vertexColors:!0,side:fe}),e=new Ot({vertexColors:!0,side:fe,transparent:!0,depthWrite:!1});e.forceSinglePass=!0;const i=mS(n,e),s=xS(),r=[1,-1].map(p=>{const x=new Rt(s,t);return x.name="Aero frame",x.position.set(p*.19,1.42,-.235),x.scale.x=p,n.add(x),x}),o=new V,a=new ki,c=new ks,l=SS(n),u=Array.from({length:cs},()=>{const{geometry:p,flex:x}=RS(),m=new Rt(p,t);return m.name="Aero feather",m.frustumCulled=!1,n.add(m),{blade:m,flex:x,landed:null}});let h=null;function d(p,x,m){const g=Math.min(1,m/12);for(let M=0;M<9;M++){const y=Math.floor(M/3),_=(p*1.15+y/3)%1*1.6;l.stroke({x:0,y:.12,z:0,yaw:(M+y/3)*Math.PI*2/3-3.5*(_-.8)+p*6},{span:3.5,from:2.7,to:.62,rise:1.25},{width:.36+.03*x,opacity:g*.92,travel:_,seed:M})}if(!(x<cs))for(const M of[0,1])l.stroke({x:0,y:1.05,z:0,yaw:M*Math.PI+p*9},{span:2.6,from:1.02,to:1.12,rise:.2},{width:.36,opacity:.9,travel:3,seed:M+9})}function f(p,x,m,g,M){const y=(1-M)**.8,_=(p.count-1)*Ya+.9,T=1+3.1*(1-(1-M)**2);for(const[w,v]of[1,.72].entries())l.stroke({x,y:.72-w*.2,z:m,yaw:g},{span:_,from:T*v,to:T*v,rise:0},{width:.95*(1-.5*M),opacity:y*(1-w*.3),travel:3,seed:w});for(let w=0;w<5;w++){const v=.7+2.1*M;l.stroke({x,y:.3+.2*(w%3),z:m,yaw:g+Math.PI+(w-2)*.72},{span:1.5,from:v,to:v+.75,rise:.4},{width:.5,opacity:y*.85,travel:.4+M*.9,seed:w+4})}}return{root:n,update(p,x,m,g=0){i.update(x,m,g);const M=Math.min(1,(g-(x?.flap??-1/0))/20),y=Math.sin(M*Math.PI)*Math.cos(M*Math.PI*1.6),_=x?.pressed!=null?Kh(x,g):0,T=Math.cos(m?.facing??0),w=Math.sin(m?.facing??0),v=(E,S)=>{const A=E-m.position.x,R=S-m.position.z;return{x:A*T-R*w,z:A*w+R*T}},b=x?.feathers.at(-1);if(x&&m&&b&&b.phase!=="back"&&b.legStart!==h?.tick){const E=x.feathers.filter(S=>S.legStart===b.legStart);E.length>1&&(h={tick:b.legStart,x:m.position.x,z:m.position.z,angle:(E[0].angle+b.angle)/2,count:E.length})}if(h&&m){const E=(g-h.tick)/PS,{x:S,z:A}=v(h.x,h.z);E>=0&&E<1&&f(h,S,A,h.angle-m.facing,E)}_&&x&&d(p,_,g-x.pressed);const C=m&&(m.movement.x||m.movement.z);for(const E of r){const S=E.scale.x,A=Math.sin(p*3.8);E.rotation.set(-.18-(C?.21:0),S*(.28+.14*A+1.36*y),S*(.09*A+.48*y),"YXZ")}for(const[E,S]of u.entries()){const{blade:A,flex:R}=S,I=x?.feathers[E],L=E%2?-1:1,z=Math.floor(E/2),F=p*3.8-z*.56;if(I&&m){const O=v(I.position.x,I.position.z);if(A.position.set(O.x,I.phase==="waiting"?.38:.84,O.z),A.rotation.set(Math.PI/2,I.angle-m.facing,0,"YXZ"),A.scale.set(I.phase==="waiting"?1.32:1.89,I.phase==="waiting"?.66:1.34,1),A.translateY(-A.scale.y*.88),R(0,0),I.phase!=="waiting"){S.landed={feather:I,tick:g};const B=I.phase==="back",G=(g-I.legStart+1)*Sm[I.phase]*Ge.stepSeconds,$=!B&&x.feathers.some(nt=>nt!==I&&nt.legStart===I.legStart),K=B?.62:$?Math.min(.92,.36+G*Ya*.62):1.08;l.trail(O.x,.88,O.z,I.angle-m.facing,Math.min(B?2.7:n0,.35+G),K,B?.72:1,E*2.4)}else if(S.landed?.feather===I){const B=(g-S.landed.tick)/CS;B<1&&l.trail(O.x,.88-.4*B,O.z,I.angle-m.facing,n0*(1-B)**2+.2,.9+.5*B,(1-B)*.8,E*2.4)}continue}const H=r[E%2],q=Mm[z],Z=q.length*.53;A.position.set(L*(pr.x+Math.sin(q.angle)*Z),pr.y+Math.cos(q.angle)*Z,0).applyQuaternion(H.quaternion).add(H.position),A.rotation.set(0,0,-L*q.angle),A.quaternion.premultiply(H.quaternion),A.scale.set(L*(1.09-.08*z),(q.reach-Z)/1.14,1);const k=E-(x?.feathers.length??0);if(x&&k>=0&&k<_){const O=(k-(_-1)/2)*Ya,B=Math.min(1,Math.max(0,(g-x.pressed-15*k)/9)),G=Math.sin(B*Math.PI),$=B*B*(3-2*B);o.set(1.7*Math.sin(O),1.45,1.7*Math.cos(O)),A.position.lerp(o,$),A.position.x+=L*G*.9,A.position.y+=G*.65,c.setFromEuler(a.set(Math.PI/2,O,0,"YXZ")),A.quaternion.slerp(c,$),A.scale.lerp(o.set(L*1.12,1.36,1),$),R(F,1-$);const K=1.7+1.18;l.trail(K*Math.sin(O),1.47,K*Math.cos(O),O,1.15+.12*_,.34,$*.8,E*2.4)}else R(F,1)}l.finish(p)},dispose(){i.dispose(),s.dispose();for(const{blade:p}of u)p.geometry.dispose();t.dispose(),e.dispose(),l.dispose()}}}const wm="varkha",i0="Varkha, Mẫu Chúa Khe Nứt",ur=1650,yc=.5,s0=["charge","fissures","quake"],Xi={range:8,wait:1.5,lock:.85,cooldown:7,radius:.52,speed:32},IS={x:0,z:-5.2},Ia=1.28,Sc=1.45,Kr=2.35,kl=10.5,LS=.65,Jr=1.02,Qr=1.58,r0={1:{count:5,interval:.55,radius:1.56},2:{count:7,interval:.5,radius:1.72}},sh=[{x:-5.2,z:-2.7},{x:5.2,z:-2.7},{x:0,z:4.3}],DS=100,NS=5,kS=.5,Ul=2,US=.32,be=1e-8,zS={x:0,z:1};function Bo(n){const t=n.entities.get(wm);return t?.kind==="boss"?t:void 0}function FS(n){return n.pose}function zl(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=Math.hypot(i,s);return r>be?{x:i/r,z:s/r}:e}function ir(n,t,e){return{x:n.x+t.x*e,z:n.z+t.z*e}}function OS(n,t,e){const i=ce.halfWidth-Sc,s=ce.halfDepth-Sc,r=(o,a,c)=>Math.abs(a)<be?1/0:((a>0?c:-c)-o)/a;return Math.max(0,Math.min(e,r(n.x,t.x,i),r(n.z,t.z,s)))}function BS(n){const t=ce.halfWidth-Sc,e=ce.halfDepth-Sc;return{x:Math.max(-t,Math.min(t,n.x)),z:Math.max(-e,Math.min(e,n.z))}}function o0(n){return n===2?.46:.54}function a0(n,t,e){if(n.shape!=="annulus")return In(n,{position:t,radius:e});const i=Math.hypot(t.x-n.center.x,t.z-n.center.z);return i+e+be>=n.innerRadius&&i-e-be<=n.radius}function HS(n,t){let e,i="fighting",s=null,r=0,o=0,a=0,c=0,l=0,u=Ul,h=0;const d=new Map,f=new Map;function p(S,A,R,I={}){const L=e.pose;e.pose={...L,...I,stage:S,stageStartedAt:L.stage===S?L.stageStartedAt:A,stageEndsAt:R,interruptible:S==="windup"&&s?.attack==="charge",guarded:S==="breaking"||S==="locked"||S==="striking"||S==="windup"&&s?.attack!=="charge"}}function x(){s=null,f.clear(),e.telegraphs=[],e.pose={...e.pose,attack:null,attackStartedAt:null,exposedCore:!1,moving:!1}}function m(S,A){i=S,x(),p(S==="victory"?"defeated":"approach",A,A)}function g(S){e.facing=Math.atan2(S.x,S.z),e.pose={...e.pose,direction:S}}function M(S){const A=e.position,R=e.pose.direction,I=S+Xi.lock,L=Math.min(...["x","z"].map(F=>{const H=F==="x"?ce.halfWidth:ce.halfDepth,q=R[F];return Math.abs(q)<be?1/0:(Math.sign(q)*H-A[F])/q})),z=I+L/Xi.speed;s={id:"web-"+ ++o,attack:"web",start:S,impact:I,activeEnd:z,end:z+.45,origin:A,direction:R,destination:ir(A,R,L),strikes:[],nextFissureAt:S},p("locked",S,I,{attack:"web",attackStartedAt:S,moving:!1}),a=0}function y(S,A){const R=e.pose.phase===2,L=A+(S==="charge"?R?.69:.79:S==="quake"?R?.84:1.03:R?.74:.83),z=r0[e.pose.phase],F=L+(S==="charge"?R?.27:.34:S==="quake"?Jr+.11+Qr*(R?2:1):(z.count-1)*z.interval+.15),H=F+(S==="quake"?R?1.62:1.93:R?.63:.86);s={attack:S,start:A,impact:L,activeEnd:F,end:H,id:`varkha-${++o}`,origin:e.position,direction:e.pose.direction,destination:null,strikes:[],nextFissureAt:A},p("windup",A,S==="charge"?L-o0(e.pose.phase):L,{attack:S,attackStartedAt:A,moving:!1})}function _(S,A,R,I,L,z="heavy"){if(A.shape==="annulus"&&!a0(A,I.position,I.radius))return;const F=A.shape==="annulus"?{shape:"circle",center:A.center,radius:A.radius}:A;Cn({id:S,sourceId:e.id,targetId:I.id,area:F,damage:R,impact:z},I,f,L)}function T(S,A,R){const I=e.pose.phase===2,L=S.impact-o0(e.pose.phase);if(!S.destination){S.direction=zl(S.origin,A.position,S.direction),g(S.direction);const z=Math.hypot(A.position.x-S.origin.x,A.position.z-S.origin.z),F=OS(S.origin,S.direction,Math.max(4.2,Math.min(12,z+2.2))),H=ir(S.origin,S.direction,F);if(R+be>=L&&(S.destination=H,I)){const q=S.activeEnd+.95;S.strikes.push({id:`${S.id}-echo`,area:{shape:"circle",center:H,radius:2.6},damage:17,shownAt:S.activeEnd,impactAt:q,endsAt:q+.1}),S.end=q+.64}if(!S.destination)return[{id:S.id,area:{shape:"capsule",from:S.origin,to:H,radius:Ia},attack:S.attack,state:"interruptible",startsAt:S.start,endsAt:L,resolvesAt:S.impact}]}return R<S.impact-be?(p("locked",R,S.impact),[{id:S.id,area:{shape:"capsule",from:S.origin,to:S.destination,radius:Ia},attack:S.attack,state:"warning",startsAt:L,endsAt:S.impact,resolvesAt:S.impact}]):[]}function w(S,A,R){const I=e.pose.phase===2,L=S.strikes.length,{count:z,interval:F,radius:H}=r0[e.pose.phase];if(R+be>=S.nextFissureAt&&L<z){const q=S.impact+L*F,Z=A.position;S.strikes.push({id:`${S.id}-${L}`,area:{shape:"circle",center:Z,radius:H},shownAt:R,impactAt:q,endsAt:q+.11,damage:I?16:14}),g(zl(e.position,Z,S.direction)),S.nextFissureAt=S.start+(L+1)*F}R>=S.impact-be&&R<S.activeEnd+be&&p("striking",R,S.activeEnd)}function v(S,A){if(A>=S.activeEnd-be)return[];const R=Math.max(0,Math.floor((A-S.impact+Qr-Jr-.11+be)/Qr)),I=S.impact+R*Qr,L=R?I-Qr+Jr+.11:S.start,z=S.id+"-wave-"+R;if(A<I-be)return[{id:z+"-sweep",area:{shape:"annulus",center:S.origin,innerRadius:Kr,radius:kl},attack:S.attack,state:"warning",startsAt:L,endsAt:I,resolvesAt:I},{id:z,area:{shape:"circle",center:S.origin,radius:Kr},attack:S.attack,state:"warning",startsAt:L,endsAt:I,resolvesAt:I}];p("striking",A,S.activeEnd);const F=A-I,H=Kr+Math.max(0,(F-.11)/Jr)*(kl-Kr);return[{id:z,area:F<.11?{shape:"circle",center:S.origin,radius:Kr}:{shape:"annulus",center:S.origin,innerRadius:H,radius:Math.min(kl,H+LS)},attack:S.attack,state:"active",startsAt:I,endsAt:I+Jr+.11,resolvesAt:I}]}function b(S,A,R,I){const L=I.state.timeSeconds;let z=[];if(S.attack==="web"){const H=L>=S.impact-be;if(H&&e.pose.stage==="locked"&&(c=L+Xi.cooldown,p("striking",L,S.activeEnd)),L<=S.activeEnd+R&&!S.webContact){const q=Math.max(0,L-S.impact),Z={shape:"capsule",radius:Xi.radius,from:H?ir(S.origin,S.direction,Math.max(0,q-R)*Xi.speed):S.origin,to:H?ir(S.origin,S.direction,q*Xi.speed):S.destination};z.push({id:S.id,attack:"web",area:Z,state:H?"active":"warning",startsAt:S.start,endsAt:H?S.activeEnd:S.impact,resolvesAt:S.impact}),H&&a0(Z,A.position,A.radius)&&(S.webContact=!0,A.damageTakenMultiplier!==0&&(A.webbedUntilTick=I.state.tick+bh.ticks))}}else if(S.attack==="charge")if(z=T(S,A,L),S.destination&&L>=S.impact-be&&L<=S.activeEnd+R+be&&(L<=S.activeEnd+be||e.position!==S.destination)){p("striking",L,S.activeEnd);const H=e.position,q=Math.hypot(S.destination.x-S.origin.x,S.destination.z-S.origin.z),Z=Math.max(0,Math.min(1,(L-S.impact)/(S.activeEnd-S.impact)));e.position=Z===1?S.destination:ir(S.origin,S.direction,Z*q);const k={shape:"capsule",from:H,to:e.position,radius:Ia};_(S.id,k,e.pose.phase===2?25:22,A,I),z.push({id:S.id,area:k,attack:S.attack,state:"active",startsAt:S.impact,endsAt:S.activeEnd,resolvesAt:S.impact}),Z<1&&z.push({id:`${S.id}-path`,area:{shape:"capsule",from:e.position,to:S.destination,radius:Ia},attack:S.attack,state:"warning",startsAt:S.impact,endsAt:S.activeEnd,resolvesAt:S.activeEnd})}else S.destination&&L>=S.activeEnd&&(e.position=S.destination,f.delete(S.id));else S.attack==="fissures"?w(S,A,L):(z=v(S,L),z[0]?.state==="active"&&_(z[0].id,z[0].area,e.pose.phase===2?24:21,A,I));for(const H of S.strikes){if(L+be<H.shownAt)continue;if(L>=H.endsAt-be){f.delete(H.id);continue}const q=L>=H.impactAt-be;q&&_(H.id,H.area,H.damage,A,I,S.attack==="fissures"?"light":"heavy"),z.push({id:H.id,area:H.area,attack:S.attack,state:q?"active":"warning",startsAt:H.shownAt,endsAt:q?H.endsAt:H.impactAt,resolvesAt:H.impactAt})}if(e.telegraphs=z,L<S.activeEnd-be)return;const F=S.attack==="charge"&&S.strikes[0];F&&L>=F.impactAt-be&&L<F.endsAt-be?p("striking",L,F.endsAt):p("recovery",L,F&&L<F.impactAt?F.impactAt:S.end,{exposedCore:S.attack==="quake"}),!(L<S.end-be)&&(x(),l=L+(e.pose.phase===2?.43:.62),p("approach",L,l))}function C(S){const A=S.timeSeconds;e.pose.stage!=="breaking"||A+be<l||(sh.forEach((R,I)=>{const L=S.entities.get("egg-"+I);L&&(S.entities.delete(L.id),t?.(S,L.position,I))}),p("approach",A,A))}return{simulation:{reset({state:S}){i="fighting",s=null,r=o=0,a=c=0,l=.95,u=Ul,h=S.timeSeconds,d.clear(),f.clear();const A=n(S);A&&ai(A,rs),e={id:wm,kind:"boss",position:IS,facing:0,radius:1.15,telegraphs:[],pose:{phase:1,stage:"approach",attack:null,direction:zS,stageStartedAt:0,stageEndsAt:l,attackStartedAt:null,hurtUntil:0,electrifiedUntil:0,moving:!1,interruptible:!1,guarded:!1,exposedCore:!1},get damageTakenMultiplier(){return this.pose.exposedCore?1.5:this.pose.interruptible||this.pose.stage==="staggered"||this.pose.stage==="breaking"?.9:this.pose.phase===1?.55:.65}},ai(e,ur),S.entities.set(e.id,e)},command(S,A){if(S.type==="attack-ended"){d.delete(S.attackId);return}if(i!=="fighting"||S.type!=="attack")return;const{attack:R}=S,{state:I}=A,L=I.timeSeconds;C(I);const z=R.id.startsWith("test-clear-");if(e.pose.stage==="breaking"){for(const ot of I.entities.values())ot.kind!=="egg"||R.targetId&&ot.id!==R.targetId||(Cn(R,ot,d,A),ie(ot)?.hp===0&&I.entities.delete(ot.id));if(!z)return}if(R.targetId&&R.targetId!==e.id)return;const F=I.frost,H=F&&I.tick<F.end?F.slow*Ge.stepSeconds:0,Z=!(e.pose.interruptible&&L<e.pose.stageEndsAt+H-be)&&(R.stunSeconds??0)>0?{...R,stunSeconds:0}:R,k=R.delivery==="thrown-hammer",O=Math.min(Ul,u+(L-h)/US),B=k&&!e.pose.exposedCore?kS:1,G=k&&O<1-be?0:B,$=ie(e),K=G*(e.damageTakenMultiplier??1),nt=e.pose.phase===1&&!z&&K>0?Math.min(Z.damage,($.hp-$.maxHp*yc)/K):Z.damage,J=Cn({...Z,damage:nt},e,d,A,G);if(!J)return;k&&J.damage>0&&(u=Math.max(0,O-1),h=L);const tt=ie(e);if(tt.hp===0){m("victory",L);return}J.damage>0&&(e.pose={...e.pose,hurtUntil:L+.18});const ft=tt.maxHp*yc;e.pose.phase===1&&tt.hp<=ft+be?(tt.hp=Math.min(tt.hp,ft),x(),r=0,l=L+NS,sh.forEach((ot,D)=>{const j=Math.hypot(ot.x-e.position.x,ot.z-e.position.z)<2.5?{x:ot.x,z:ot.z+(ot.z<0?4:-4)}:ot,Y={id:"egg-"+D,kind:"egg",position:j,radius:.72,facing:0};ai(Y,DS),I.entities.set(Y.id,Y)}),p("breaking",L,l,{phase:2})):J.stunSeconds>0&&(x(),l=L+Math.max(.68,Math.min(1,J.stunSeconds)),p("staggered",L,l))},step(S,A){if(i!=="fighting")return;const{state:R}=A,I=R.timeSeconds,L=n(R);if(!L)return;if(ie(L)?.hp===0){m("defeat",I);return}const z=e.electrifiedUntil??0;if(e.pose.electrifiedUntil!==z&&(e.pose={...e.pose,electrifiedUntil:z}),C(R),e.pose.stage==="breaking"){a=0;return}const F=Math.hypot(L.position.x-e.position.x,L.position.z-e.position.z);a=e.webEnabled&&F>Xi.range?a+S:0;const H=S*(R.frost?.slow??0);if(H&&(S-=H,l+=H,s)){const tt=e.pose;e.pose={...tt,stageStartedAt:tt.stageStartedAt+H,stageEndsAt:tt.stageEndsAt+H},s.start+=H,s.impact+=H,s.end+=H,s.activeEnd+=H,s.nextFissureAt+=H;for(const ft of s.strikes)ft.shownAt+=H,ft.impactAt+=H,ft.endsAt+=H}if(s){b(s,L,S,A),ie(L)?.hp===0&&m("defeat",I);return}if(e.pose.stage==="staggered"&&I<l-be)return;const q=s0[r%s0.length],Z=zl(e.position,L.position,e.pose.direction),k=q==="fissures"?4.25:q==="charge"?4:2.35,O=I>=l-be,B=2.05;if(g(Z),a>=Xi.wait-be&&I>=c-be){M(I),s&&b(s,L,S,A);return}if(O&&(F<=k||I>=l+B)){r+=1,y(q,I),s&&b(s,L,S,A);return}const G=I<(e.slowUntil??0),$=(e.pose.phase===2?5.2:4.5)*(G?.73:1),K=Math.min($*S,Math.max(0,F-k+.04)),nt=BS(ir(e.position,Z,K)),J=Math.hypot(nt.x-e.position.x,nt.z-e.position.z)>be;e.position=nt,p("approach",I,Math.max(l,I),{moving:J})}},result:()=>i}}const Nr=16763442,GS={"lightning-strike":56,"electric-current":28,"electric-perimeter":128,"lightning-landing":160,"lightning-flight":52};function kr(n,t){const e=GS[t],i=new qh;i.setAttribute("position",new Xt([0,-1,0,1,-1,0,1,1,0,0,1,0],3)),i.setIndex([0,1,2,0,2,3]);const s=new wr(new Float32Array(e*4),4).setUsage(wo),r=new wr(new Float32Array(e*3),3).setUsage(wo);i.setAttribute("startWidth",s),i.setAttribute("endpoint",r);const o=new Mn({transparent:!0,depthWrite:!1,uniforms:{power:{value:1}},vertexShader:`
      attribute vec4 startWidth;
      attribute vec3 endpoint;
      varying vec3 line;
      void main() {
        vec3 a = (modelViewMatrix * vec4(startWidth.xyz,1.)).xyz;
        vec3 b = (modelViewMatrix * vec4(endpoint,1.)).xyz;
        float span = length(b.xy - a.xy);
        vec2 dir = span > 0.0001 ? (b.xy - a.xy) / span : vec2(1.,0.);
        float width = startWidth.w;
        float along = mix(-width, span+width, position.x);
        vec2 xy = a.xy + dir*along + vec2(-dir.y,dir.x)*position.y*width;
        line = vec3(along/width, position.y, span/width);
        gl_Position = projectionMatrix * vec4(xy,mix(a.z,b.z,position.x),1.);
      }`,fragmentShader:`
      uniform float power;
      varying vec3 line;
      void main() {
        float u=clamp(line.x/max(line.z,.01),0.,1.);
        float d=abs(line.y) + abs(line.x-clamp(line.x,0.,line.z))*.86;
        float w=mix(.68,.35,u);
        float aa=clamp(fwidth(d)*.52,.025,.25);
        float core=1.-smoothstep(.13-aa,.13+aa,abs(line.y+.09)+d*.19);
        float arc=1.-smoothstep(w-aa,w+aa,d);
        vec3 ink=mix(vec3(.98,.49,.04),vec3(1.,.81,.17),step(-.12,line.y));
        ink=mix(ink,vec3(1.,.99,.81),core);
        gl_FragColor=vec4(ink,power*max(arc,.24*(1.-smoothstep(.2,1.,d))));
      }`}),a=new Rt(i,o);a.name=t,a.frustumCulled=!1,a.visible=!1,n.add(a);let c=0;function l(w,v,b){s.setXYZW(c,w.x,w.y,w.z,b),r.setXYZ(c++,v.x,v.y,v.z)}const u=new V,h=new V;function d(w,v,b,C,E,S){u.copy(w);for(let A=1;A<=b;A++){const R=A/b;if(h.lerpVectors(w,v,R),A<b){const I=S*7.43+A*19.73;h.x+=Math.sin(I*2.7)*E,h.y+=Math.cos(I*3.19)*E*.62,h.z+=Math.cos(I*5.13)*E}l(u,h,C*(1-.34*R)),u.copy(h)}}function f(w=1){a.visible=w>0&&c>0,o.uniforms.power.value=w,i.instanceCount=c,c=0,s.needsUpdate=r.needsUpdate=!0}const p=new V,x=new V,m=new V;function g(w,v,b,C){const E=b?0:Math.floor(w*11),S=b?2.8:C?7.6:6.2,A=(C?.49:.39)*(1-v*.64);p.set(0,0,0);for(let R=1;R<=5;R++){const I=E+R*2.38;x.set(.61*Math.sin(I),S*R/5,.4*Math.cos(I)),d(p,x,1,A*(.8+.1*R),0,I),(R===2||R===4)&&(m.set(x.x+(R===2?1:-1)*.84,x.y-S*.23,x.z+.54),d(x,m,3,A*.42,.25,I+2)),p.copy(x)}p.set(0,0,0);for(let R=0;R<7;R++){const I=E+R*6.28/7;x.set(Math.sin(I)*.82,.1+R%3*.24,Math.cos(I)*.82),d(p,x,1,A*.42,0,I)}f((b?.58:1)*Math.min(1,(1-v)*2))}function M(w,v){const b=Math.floor(w*15);for(let C=0;C<4;C++){const E=w*3+C*Math.PI/2,S=.21+C%2*.52;p.set(Math.sin(E)*v,S*v,Math.cos(E)*v),x.set(Math.sin(E+1.34)*v,(S+.92)*v,Math.cos(E+1.34)*v),d(p,x,7,.129,.21*v,b+C)}f(.94)}function y(w,v,b){const C=Math.floor(w*14),E=32;p.set(0,.09,v);for(let S=1;S<=E;S++){const A=2*Math.PI*S/E,R=v+(S===E?0:.19*Math.sin(S*2.47+C));x.set(Math.sin(A)*R,.09,Math.cos(A)*R),l(p,x,.195),S%4===0&&(m.copy(x).multiplyScalar(.52+.26*Math.sin(S*4.7+C)),m.y=.18+.2*(S%3),d(x,m,3,.127,.25,S+C)),p.copy(x)}f(b)}function _(w,v,b,C){const E=C?0:Math.floor(w*18);for(let S=0;S<11;S++){const A=S*2.4,R=Math.sin(A),I=Math.cos(A),L=v*(.52+S%3*.22);p.set(R*.24,.1,I*.24),x.set(R*L,.13,I*L),d(p,x,3,.18,.22,E+S);const z=(S%2?1.36:2.65)*(C?.45:1-b*.58);m.set(x.x+R*.42,z,x.z+I*.42),d(x,m,3,S%2?.16:.28,.32,E-S)}f((C?.6:1)*(1-b))}function T(w,v,b){const C=Math.floor(w*24);p.set(0,.88,v),x.set(0,.81,-b),d(p,x,6,.64,.29,C);for(const E of[-1,1])x.set(E*.55,.8,-b*.85),d(p,x,5,.19,.28,C+E),x.set(E*.46,.88,v-.82),d(p,x,4,.22,.07,C+E);f()}return{root:a,strike:g,current:M,field:y,erupt:_,flight:T,dispose(){i.dispose(),o.dispose()}}}function VS(n,t,e){if(!(n.damage>0))return n.stunSeconds>0?"stun":void 0;if(t.kind==="player")return"hurt";if(e?.id===n.attackId){if(e.kind===3)return"cleave";if(e.kind==="dash-strike")return"dash-strike"}const i=`${n.sourceId}-special-`,s=`-impact-${n.targetId}`;if(n.attackId.startsWith(i)){if(n.attackId.endsWith(s+"-tick-1")||n.attackId.endsWith(s+"-tick-2"))return"electric";if(n.attackId.endsWith(s))return"special"}return"tap"}function WS(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;if(!r)return n;const o=Math.min(1,Math.max(0,((e.x-n.x)*i+(e.z-n.z)*s)/r));return{x:n.x+i*o,z:n.z+s*o}}function qS(n,t,e){const{position:i,radius:s}=n,r=t?.area,o=r?.shape==="capsule"?WS(r.from,r.to,i):r?.center??e,a=o?i.x-o.x:0,c=o?i.z-o.z:0,l=Math.hypot(a,c),u=l>.001?Math.atan2(a,c):e?Math.atan2(i.x-e.x,i.z-e.z):0;if(r?.shape==="circle"&&r.radius===0)return{...r.center,yaw:u};const h=Math.min(s,l);return{x:i.x-Math.sin(u)*h,z:i.z-Math.cos(u)*h,yaw:u}}const c0={ice:{color:4319999,seconds:.27,reach:1.24,height:.72,sparks:8,dust:0,bolts:0,rings:0},rupture:{color:16737751,seconds:.34,reach:1.14,height:1.58,sparks:7,dust:4,bolts:3,rings:1},quake:{color:16756035,seconds:.44,reach:2.12,height:1.24,sparks:8,dust:5,bolts:4,rings:2},rush:{color:16741966,seconds:.22,reach:.85,height:.64,sparks:4,dust:3,bolts:0,rings:0},shatter:{color:9764853,seconds:.54,reach:2.31,height:2.36,sparks:8,dust:5,bolts:4,rings:2},tap:{color:16760196,seconds:.18,reach:.63,height:.32,sparks:4,dust:0,bolts:0,rings:0},cleave:{color:16752481,seconds:.32,reach:1.68,height:1.19,sparks:8,dust:5,bolts:2,rings:1},"dash-strike":{color:14723327,seconds:.35,reach:1.57,height:.62,sparks:6,dust:3,bolts:2,rings:2},special:{color:7993599,seconds:.29,reach:1.12,height:.72,sparks:5,dust:1,bolts:3,rings:0},landing:{color:Nr,seconds:.42,reach:2.02,height:.61,sparks:7,dust:5,bolts:4,rings:2},electric:{color:6616575,seconds:.22,reach:.84,height:.32,sparks:0,dust:0,bolts:3,rings:0},stun:{color:16769638,seconds:.23,reach:.54,height:.22,sparks:0,dust:0,bolts:0,rings:1},hurt:{color:16740459,seconds:.25,reach:.95,height:.47,sparks:5,dust:0,bolts:0,rings:0}},XS=16,l0=.4,Qe=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):void 0,Ho=7527140,Em=new WeakMap,rh=new WeakMap;function Jh(n){return Em.get(n)===!0}function Tm(n,t){const e=rh.get(n);if(!(!e||t-e.start>=l0))return{damage:e.damage,fade:1-(t-e.start)/l0}}function $S(){const n=new Un,t=new Ju;for(let e=0;e<24;e++){const i=e*Math.PI/12,s=e%3?.38:e%2?.74:1,r=e%3?.29:.5,o=Math.sin(i),a=Math.cos(i);e===0?(n.moveTo(0,s),t.moveTo(0,r)):(n.lineTo(o*s,a*s),t.lineTo(-o*r,a*r))}return n.closePath(),t.closePath(),n.holes.push(t),new Oi(n)}function YS(){const n=new Un;return n.moveTo(0,0),n.lineTo(.39,.14),n.lineTo(.31,.02),n.lineTo(.76,.1),n.lineTo(.51,-.07),n.lineTo(1,-.09),n.lineTo(.44,-.15),n.lineTo(.57,0),n.lineTo(.21,-.066),n.lineTo(.27,.05),n.closePath(),new Oi(n)}function jr(n=16777215){return new Ot({color:n,transparent:!0,depthWrite:!1,side:fe})}function ZS(n){const t=new Dt;t.name="combat-impacts";const e=new Ln(1),i=new _e(.89,1,16,1,.13,1.36),s=YS(),r=$S(),o=Array.from({length:XS},()=>{const M=new Dt,y=jr(),_=jr(),T=jr(14136984),w=jr(),v=Array.from({length:8},(I,L)=>{const z=new Rt(e,L%3===0?_:y);return z.name="Impact shard",z}),b=Array.from({length:5},()=>new Rt(e,T)),C=Array.from({length:4},()=>new Rt(s,y)),E=Array.from({length:8},(I,L)=>{const z=new Rt(i,w);return z.rotation.set(-Math.PI/2,0,L*Math.PI/2+(L>=4?.22:0),"YXZ"),z}),S=new Rt(e,_),A=jr(8649471);A.depthTest=!1;const R=new Rt(r,A);return R.renderOrder=2,R.name="Ice fracture",R.rotation.x=-Math.PI/2,R.position.y=.48,M.add(...v,...b,...C,...E,S,R),M.visible=!1,t.add(M),{group:M,tint:y,light:_,dustInk:T,waveInk:w,shards:v,dust:b,bolts:C,rings:E,flash:S,crack:R,start:-1/0,kind:"tap",strength:1,bolt:void 0,target:void 0,elemental:!1}});let a=0,c="",l=-1/0,u=!1,h;const d=new WeakSet;function f(M,y,_,T,w,v=1,b,C){const E=o[a];a=(a+1)%o.length,E.kind=M,E.group.name=M,E.strength=v,E.start=w,E.group.position.set(y.x,T,y.z),E.group.rotation.y=_,E.target=b,b?E.bolt??=kr(E.group,"lightning-strike"):E.bolt&&(E.bolt.root.visible=!1),E.elemental=!!C||!!b||M==="ice";const S=b?Nr:C??c0[M].color;E.tint.color.setHex(S),E.waveInk.color.setHex(S),E.light.color.setHex(16774107).lerp(E.tint.color,.26)}function p(M){M&&rh.delete(M),h=void 0,a=0,c="",l=-1/0,u=!1;for(const y of o)y.start=-1/0,y.target=void 0,y.bolt&&(y.bolt.root.visible=!1),y.group.visible=!1}const x={reset(){p()},command(M){h=M.type==="attack"?M.attack:void 0},step(){h=void 0},event(M,{state:y}){if(M.type!=="hit")return;const _=y.entities.get(M.targetId);if(!_)return;const T=y.entities.get(M.sourceId),w=T?.kind==="player"?T.melee:void 0,v=VS(M,_,w);if(Em.set(_,!!v&&v!=="electric"&&v!=="stun"),!v)return;const b=h?.id===M.attackId&&h.sourceId===M.sourceId?h:void 0,C=y.entities.get(M.attackId)?.position??T?.position,E=qS(_,b,C),S=v==="stun"?.08:v==="electric"?.65:_.kind==="target"?.94:_.kind==="boss"?1.18:.62;if(T?.kind==="player"&&T.hero?.form==="ice"&&M.damage>0&&/^(left|right|ridge|slam):/.test(M.attackId)){const F=M.damage<20?.68:M.damage<50?1:1.36;f("ice",_.position,E.yaw,S,y.timeSeconds,F);return}const A=T?.kind==="player"?T.hero?.form:void 0;if(A==="fire"&&/^(bolt|arrow|rain|wave|burn):/.test(M.attackId))return;const R=M.damage<=0?void 0:A==="grass"?11921208:A==="wind"?6680510:void 0,I=v==="electric"||v==="stun"?1:.63+.37*Math.min(1,M.damage/20),z=T?.kind==="player"&&(T.hero?.form??"storm")==="storm"&&M.damage>0&&v!=="electric"&&v!=="hurt"&&!M.attackId.startsWith("test-clear-");f(v,z?_.position:E,E.yaw,S,y.timeSeconds,I,z?_:void 0,R),v==="hurt"&&rh.set(_,{start:y.timeSeconds,damage:M.damage})}};function m(M,y){const _=Bo(M);if(!_)return;const T=M.timeSeconds,w=_.pose.phase===2?1.15:1;_.pose.stage==="breaking"&&!u&&(f("shatter",_.position,_.facing,1.1,T),u=!0);for(const v of _.telegraphs)v.state==="active"&&(v.area.shape==="capsule"?!y&&T-l>=.075&&(f("rush",v.area.from,_.facing,.12,T,w),l=T):c!==v.id&&v.area.shape==="circle"&&(c=v.id,f(v.attack==="fissures"?"rupture":"quake",v.area.center,0,.05,T,w)))}function g(M){const{entities:y,timeSeconds:_}=M,T=n();m(M,T);for(const w of y.values()){if(w.kind!=="special-landing"||d.has(w))continue;const v=w;d.add(v),f("landing",v.position,v.facing,0,v.createdAt)}for(const w of o){const{group:v,kind:b,start:C,strength:E,tint:S,light:A,dustInk:R,waveInk:I,flash:L,rings:z,shards:F,bolts:H,dust:q}=w,Z=c0[b],k=(_-C)/Z.seconds;if(v.visible=k>=0&&k<1,!v.visible){w.target=void 0,w.bolt&&(w.bolt.root.visible=!1);continue}if(w.target&&w.bolt){const{x:tt,z:ft}=w.target.position;v.position.set(tt,v.position.y,ft),w.bolt.strike(_,k,T,b!=="tap")}const O=1-k,B=b==="rupture"||b==="shatter"||b==="quake",G=T?.24:1-O**3,$=Z.reach*E,K=v.position.y;S.opacity=.92*O,A.opacity=.95*O,R.opacity=.34*O**1.5,I.opacity=(b==="landing"?.56:.79)*O;const nt=b==="ice";w.crack.visible=nt,w.crack.material.opacity=O*(E<1?.7:1),nt&&(w.crack.scale.setScalar($*(.62+.62*G)),A.color.setHex(15400959)),L.visible=b!=="landing"&&b!=="stun"&&b!=="electric",L.scale.set(.21,b==="cleave"?.57:B?.78:.28,.18).multiplyScalar(E*(.46+.54*O)),L.rotation.z=b==="cleave"?-.26:.34,nt&&L.scale.multiplyScalar(1.55);for(const[tt,ft]of z.entries()){ft.visible=tt<Z.rings*4;const ot=(.36+G*$)*(tt<4?1:.68);ft.position.set(0,.07-K+tt*.001,0),ft.scale.set(ot*(b==="cleave"?.61:1),ot,1)}w.elemental&&!nt&&(L.scale.multiplyScalar(1.45),A.color.setHex(16774617));const J=w.elemental&&!nt?7:!nt||E>1?Z.sparks:E<1?3:5;for(const[tt,ft]of F.entries()){if(ft.visible=tt<(T?Math.min(3,J):J),!ft.visible)continue;const ot=b==="cleave"?(tt-3.5)*.37:tt*2.4,D=$*G*(.45+tt%3*.23),it=Z.height*Math.sin(B&&!T?k*Math.PI:G*Math.PI*.86)*(.57+tt%4*.12);if(ft.position.set(Math.sin(ot)*D,it-G*K*.3,Math.cos(ot)*D),ft.rotation.set(.75,ot,-.52+tt%3*.44,"YXZ"),w.elemental&&!nt){const j=tt*2*Math.PI/J,Y=(.63+.2*(tt%3))*E*O,W=Y*.53+.32*G;ft.position.set(Math.sin(j)*W,.14*Math.cos(j*2),Math.cos(j)*W),ft.rotation.set(-.24*Math.cos(j*2),j,0,"YXZ"),ft.scale.set(.13*Y,.13*Y,.58*Y);continue}if(nt){ft.rotation.x=1.12,ft.scale.set(.11,.36,.09).multiplyScalar(E*(.48+.52*O));continue}ft.scale.set(B?.115:.057,(B?.42:b==="cleave"?.34:.23)*E,B?.105:.049).multiplyScalar(.4+O*.6)}for(const[tt,ft]of q.entries()){if(ft.visible=!T&&tt<Z.dust,!ft.visible)continue;const ot=tt*2.4+.6,D=$*(.25+.49*G)*(.67+tt%3*.17);ft.position.set(Math.sin(ot)*D,.11+Math.sin(G*Math.PI)*.18-K,Math.cos(ot)*D),ft.rotation.y=ot+k,ft.scale.set(.32,.16,.27).multiplyScalar(.43+G*.75)}for(const[tt,ft]of H.entries()){if(ft.visible=!w.target&&b!=="landing"&&tt<Z.bolts,!ft.visible)continue;const ot=b==="cleave"?-Math.PI/2+(tt===0?-.46:.55):tt*(Math.PI*2/Z.bolts)+.56,D=b==="quake"||b==="landing"||b==="dash-strike"||b==="cleave",it=b==="landing"?.44+G*.21:0;ft.rotation.set(D?-Math.PI/2:0,ot,D?0:(tt-1)*.97,"YXZ"),ft.position.set(Math.cos(ot)*it,D?.1-K:.19,-Math.sin(ot)*it);const j=$*(.57+.43*G)*(.82+tt%2*.18);ft.scale.set(j,j*(b==="landing"?1.45:1),1)}}}return{root:t,observer:x,update:g,clear:p}}function oh(n){const t=new Un;t.moveTo(...n[0]);for(const e of n.slice(1))t.lineTo(...e);return t.closePath(),t}const u0=[[-.46,.161],[-.416,.204],[-.275,.18],[-.17,.18],[-.09,.206],[0,.252],[.09,.206],[.17,.18],[.275,.18],[.416,.204],[.46,.161]],Fl=[...u0,...u0.slice().reverse().map(([n,t])=>[n,-t])];function Ms(n,t,e){return new Ir(oh(n),{depth:t,bevelThickness:e,bevelSize:e,bevelSegments:1,curveSegments:1}).translate(0,0,-t/2)}function h0(n){const t=[];function e(i,...s){for(let r=1;r<s.length;r++){const[o,a]=s[r-1],[c,l]=s[r],u=n*i*.5/Math.hypot(c-o,l-a),h=(l-a)*u,d=(o-c)*u;t.push(oh([[o+h,a+d],[c+h,l+d],[c-h,l-d],[o-h,a-d]]))}}t.push(oh([[.017,.128],[-.074,-.012],[-.012,-.012],[-.046,-.126],[.074,.022],[.012,.022],[.071,.128]]));for(const i of[-1,1])e(.012,[0,.188],[i*.128,.058],[i*.128,-.058],[0,-.188]),e(.014,[i*.129,.018],[i*.194,.081],[i*.33,.081],[i*.379,.131]),e(.012,[i*.196,.08],[i*.196,-.059],[i*.251,-.111],[i*.288,-.075]),e(.012,[i*.197,-.014],[i*.322,-.014],[i*.379,-.071]),e(.011,[i*.283,.124],[i*.283,.043],[i*.321,.005]),e(.01,[i*.324,.083],[i*.324,.05]),e(.01,[i*.352,.077],[i*.38,.049],[i*.352,.021],[i*.324,.049],[i*.352,.077]),e(.01,[i*.224,.133],[i*.224,.052]),e(.01,[i*.251,.124],[i*.251,.067]),e(.012,[i*.285,-.015],[i*.285,-.08],[i*.325,-.12]),e(.012,[i*.152,-.124],[i*.152,-.074],[i*.179,-.101]);return new Oi(t)}function KS(n,t){const e=new Jt({color:3161684,metalness:.51,roughness:.48}),i=new Jt({color:1450807,metalness:.35,roughness:.76}),s=new Jt({color:9610413,metalness:.47,roughness:.37}),r=new Jt({color:14985303,metalness:.34,roughness:.53}),o=new Jt({color:7944484,roughness:.93}),a=new Jt({color:3218981,roughness:.87}),c=new Ot({color:Nr,side:fe}),l=new Ot({color:16752651,opacity:.18,side:fe,transparent:!0,depthWrite:!1,blending:ec});l.forceSinglePass=!0,t(n,Ms(Fl,.367,.033),[0,0,0],e);const u=h0(1.16),h=h0(2.9);for(const p of[-1,1]){const x=[[-.2,-.151],[-.133,-.211],[.133,-.211],[.2,-.151],[.2,.151],[.133,.211],[-.133,.211],[-.2,.151]];t(n,Ms(x,.057,.02),[.494*p,0,0],s).rotation.y=Math.PI/2,t(n,Ms(x,.015,.008),[.547*p,0,0],e).rotation.y=Math.PI/2;const m=t(n,p===1?u:u.clone(),[0,0,p*.246],c);m.name="Ấn sấm",m.castShadow=!1,t(n,p===1?h:h.clone(),[0,0,p*.248],l).castShadow=!1;const g=t(n,Ms(x,.039,.008),[.365*p,0,0],r);g.rotation.y=Math.PI/2,g.scale.set(1.08,1.085,1);const M=t(n,Ms([[0,.082],[.037,0],[0,-.082],[-.037,0]],.48,.003),[.365*p,0,0],c);M.rotation.x=Math.PI/2,M.castShadow=!1}t(n,Ms(Fl,.43,.012),[0,0,0],r).scale.set(.979,.954,1),t(n,Ms(Fl,.457,.012),[0,0,0],i).scale.set(.941,.863,1),t(n,new Ce(.076,.069,.84,12),[0,-.647,0],o);const d=[];for(let p=0;p<=80;p++){const x=p*Math.PI/8,m=.076-.006*p/80;d.push(new V(m*Math.cos(x),-.34-p*.008,m*Math.sin(x)))}t(n,new Io(new pc(d),96,.014,5),[0,0,0],a);for(const[p,x]of[[-.283,1],[-1.028,-1]])t(n,new Ce(.106,.106,.098,12),[0,p,0],e),t(n,new Ce(.11,.11,.026,12),[0,p-x*.037,0],r),t(n,new Ce(.114,.114,.024,12),[0,p+x*.043,0],s);const f=new pc([new V(-.036,-1.06,0),new V(-.075,-1.176,.016),new V(-.035,-1.248,.03),new V(.054,-1.207,.01),new V(.034,-1.06,0)]);t(n,new Io(f,24,.018,6),[0,0,0],a)}function d0(){const n=[],t=[],e=[];function i(r,o,a){for(let c=1;c<r.length;c++){const l=n.length/3,u=new $t(a[(c-1)%a.length]);for(const h of[r[c-1],r[c],o[c],o[c-1]])n.push(...h),t.push(u.r,u.g,u.b);e.push(l,l+1,l+2,l,l+2,l+3)}}function s(){const r=new ue;return r.setAttribute("position",new Xt(n,3)),r.setAttribute("color",new Xt(t,3)),r.setIndex(e),r.computeVertexNormals(),r}return{join:i,finish:s}}function JS(){const n=d0(),t=d0(),e=[3738650,6689574,4262682],i=[16760129,16748058,15169302],s=[16332823,13048088,14952729,11080733,9180192];for(const r of[-1,1]){const o=[[0,.142,.239],[r*.115,.085,.227],[r*.19,-.018,.204],[r*.223,-.13,.152],[r*.162,-.19,.115],[0,-.214,.115]],a=o.map(([y,_,T])=>[y*.79,_*.84,T-.109]),c=o.map(([y,_,T])=>[y*1.07,_+.02,T-.014]),l=[[0,.323,.018],[r*.145,.23,.07],[r*.21,.126,.067],[r*.246,-.076,.01],[r*.215,-.206,0],[0,-.225,0]],u=[[0,.25,-.164],[r*.128,.198,-.152],[r*.183,.102,-.155],[r*.22,-.087,-.165],[r*.162,-.18,-.155],[0,-.22,-.16]];n.join(a,o,e),n.join(o,c,i),n.join(c,l,s),n.join(l,u,[12391191,16529175,10884131]),n.join(u,u.map(([,y])=>[0,y,-.253]),s);const h=[[0,.055,-.184],[r*.16,.063,-.138],[r*.221,.066,-.066],[r*.246,.054,.035],[r*.228,.032,.139],[r*.158,.016,.198],[r*.115,.012,.207]],d=[[0,-.07,-.26],[r*.21,-.078,-.258],[r*.336,-.093,-.218],[r*.465,-.12,-.109],[r*.507,-.11,.023],[r*.401,-.119,.207],[r*.284,-.137,.222]],f=d.map(([y,_,T])=>[y*1.02,_-.025,T]);t.join(h,d,s),t.join(d,f,i);const p=[[0,-.57,-.365],[r*.199,-.55,-.29],[r*.348,-.57,-.372],[r*.415,-.55,-.21],[r*.482,-.59,-.13],[r*.366,-.56,.024],[r*.325,-.55,.119]],x=[[0,-1.324,-.55],[r*.278,-1.247,-.454],[r*.478,-1.353,-.47],[r*.631,-1.274,-.308],[r*.717,-1.35,-.14],[r*.589,-1.237,.086],[r*.512,-1.338,.169]],m=x.map(([y,_,T])=>[y*.986,_+.038,T]),g=[7934237,11080989,13508635,7802916,11276315,7541283];t.join(f,p,g),t.join(p,m,g),t.join(m,x,i);const M=[f[6],p[6],m[6],x[6]];t.join(M,M.map(([y,_,T])=>[y-r*.022,_,T+.008]),i)}return{hood:n.finish(),cape:t.finish(),fabric:new Jt({vertexColors:!0,side:fe,flatShading:!0,roughness:.92})}}function sr(n,t,e){const i=[],s=[],r=[],o=t.length,a=t.map(l=>new $t(l));for(const l of n)for(let u=0;u<o;u++){const h=(u-.5)*Math.PI*2/o,d=h+Math.PI*2/o;for(const[f,[p,x,m,g]]of l.entries()){const M=i.length/3,y=a[u].clone().multiplyScalar(e?.[f]??1);for(const _ of[h,d])i.push(x+Math.sin(_)*g,p,m+Math.cos(_)*g),s.push(y.r,y.g,y.b);f&&r.push(M-2,M-1,M,M-1,M+1,M)}}const c=new ue;return c.setAttribute("position",new Xt(i,3)),c.setAttribute("color",new Xt(s,3)),c.setIndex(r),c.computeVertexNormals(),c}function QS(n){const t=new Dt;t.name="FireStaff",t.scale.setScalar(.9);const e=new Jt({vertexColors:!0,flatShading:!0,roughness:.94}),i=new Ot({vertexColors:!0}),s=[[[-1.1,0,0,0],[-1.04,.014,0,.044],[-.83,-.022,0,.053],[-.55,.018,-.01,.068],[-.33,-.013,0,.053],[0,0,0,.059],[.26,.01,0,.067],[.47,-.025,0,.078],[.64,.015,0,.104],[.8,-.015,0,.067],[.87,0,0,0]],[[.22,0,0,0],[.36,.03,0,.047],[.45,.108,.01,.029],[.55,.129,.022,0]],[[.33,0,0,0],[.45,-.055,0,.053],[.58,-.145,-.02,.035],[.69,-.163,0,0]]],r=[];for(const g of[-1,1]){const M=[[.41,-g*.055,.03,0],[.58,-g*.033,.055,.05],[.7,g*.052,.04,.082],[.83,g*.155,.02,.061],[.98,g*.201,.01,.045],[1.11,g*.163,.02,.026],[1.195,g*.172,.03,0]];s.push(M,[[.68,g*.05,0,0],[.77,g*.146,-.01,.043],[.8,g*.224,0,.028],[.88,g*.279,.01,0]]),r.push(M.map(([y,_,T,w])=>[y,_,T+w*.95,w*.185]))}n(t,sr(s,[3680042,5452850,2104098,3613738,1643803,4993839,2168604,2432548]),[0,0,0],e),n(t,sr(r,[16741651,16725522,14428170,16732946]),[0,0,0],i);const o=n(t,sr([[[-.185,0,0,0],[-.079,0,0,.107],[.065,0,0,.107],[.19,0,0,0]]],[16729856,11732758,8455191,16755729,14818064,16742153,16651537,16750086],[.38,1.45,.76,1.7]),[0,1.016,.079],i);o.name="Hỏa tinh";const a=n(t,o.geometry.clone(),[0,0,0],new Ot({color:4523545,side:xn}));a.scale.setScalar(1.115),a.castShadow=!1,o.add(a);const c=n(t,sr([[[-.042,0,0,0],[0,0,0,.013],[.042,0,0,0]],[[-.009,0,0,0],[0,0,0,.027],[.009,0,0,0]]],[16774826,16776150,16764759,16776945]),[-.032,.042,.103],i);c.castShadow=!1,o.add(c);const l=[16772424,16755720,16722181,16741381,16758794,16734214,16721158,16750344],u=n(t,sr([[[0,0,0,0],[.12,0,0,.152],[.28,-.022,0,.166],[.42,.046,0,.119],[.53,.016,0,.076],[.62,-.05,0,.041],[.72,.004,0,0]]],l,[.8,1,1.35,1,.9,.75,.72]),[0,.825,-.184],i),h=[-1,1].map(g=>n(t,sr([[[0,0,0,0],[.12,.13*g,0,.098],[.28,.174*g,0,.081],[.4,.113*g,0,.045],[.49,.141*g,0,0]],[[.1,.122*g,0,0],[.21,.218*g,0,.056],[.3,.25*g,0,.027],[.365,.232*g,0,0]],[[.48,.184*g,0,0],[.54,.203*g,0,.025],[.615,.189*g,0,0]]],l),[0,.806,-.087],i));for(const g of[u,...h])g.castShadow=!1;const d=new _e(0,.58,24,10),f=d.getAttribute("position"),p=new Xt(new Float32Array(f.count*3),3);for(let g=0;g<f.count;g++){const M=Math.hypot(f.getX(g),f.getY(g))/d.parameters.outerRadius,y=(1-M*M)**4;p.setXYZ(g,y,.17*y,.008*y)}d.setAttribute("color",p);const x=new Ot({vertexColors:!0,transparent:!0,blending:ec,depthWrite:!1,side:fe});x.forceSinglePass=!0;const m=n(t,d,[0,1.09,-.21],x);return m.castShadow=!1,{root:t,update(g,M){const y=M?1.17:1;x.opacity=(M?.68:.39)+.06*Math.sin(g*8),o.position.y=1.016+.014*Math.sin(g*3),o.rotation.y=.2*Math.sin(g*2),u.rotation.z=.072*Math.sin(g*5.5),u.scale.y=y*(.96+.05*Math.sin(g*8));for(let _=0;_<h.length;_++){const T=h[_];T.scale.y=y*(.91+.11*Math.sin(g*7+_*3)),T.rotation.z=.06*Math.cos(g*6+_)}}}}const f0=new V(0,1,0),jS=new V(0,-1,0);function Am(){const n=new Set,t=[];function e(o,a,c,l){t.push(a),n.add(l);const u=new Rt(a,l);return u.position.set(...c),u.castShadow=!0,o.add(u),u}function i(o,a,c,l){return e(o,new Fe(...a),c,l)}function s(o,[a,c,l],u,h){const d=a/2,f=c/2,p=Math.min(d,f)*.42,x=new Un;x.moveTo(-d+p,-f),x.lineTo(d-p,-f),x.lineTo(d,-f+p),x.lineTo(d,f-p),x.lineTo(d-p,f),x.lineTo(-d+p,f),x.lineTo(-d,f-p),x.lineTo(-d,-f+p),x.closePath();const m=new Ir(x,{depth:l,bevelSize:.025,bevelThickness:.025,bevelSegments:1,steps:1});return m.translate(0,0,-l/2),e(o,m,u,h)}function r(){for(const o of t)o.dispose();for(const o of n)o.dispose()}return{box:i,plate:s,part:e,dispose:r}}function t3(){const n=new Dt,{part:t,dispose:e}=Am();return KS(n,t),{root:n,dispose:e,users:0}}let p0;function Qh(){const n=p0??=t3();n.users++;let t=!1;return{root:n.root.clone(),dispose(){t||(t=!0,n.users--,n.users===0&&(p0=void 0,n.dispose()))}}}function Rm(n){const t=new Dt,e=new Dt,i=Qh();t.add(e,i.root);const{part:s,plate:r,box:o,dispose:a}=Am(),c=Y=>new Jt({color:Y,flatShading:!0,roughness:.76}),l=c(1583164),u=c(3294044),h=c(727337),d=c(13994324),f=c(1381926),p=c(3158089),x=c(16023592),m=c(16764505),g=c(10234663),M=new Ot({color:16774069});x.emissive.setHex(16729139),x.emissiveIntensity=0;const y=[l,u,h,d,f,p,x,m,g,M],_=y.map(Y=>Y.color.getHex()),T={grass:[2131028,16768112,1330487,15007645],earth:[8804410,15767102,5387297,16772488],storm:[16750630,16768087,11746337,16776364],wind:[1490592,10092507,615262,13303794],fire:[15807528,16754208,8850984,16769625],ice:[2718445,9236479,2241953,14745599]},w=[4623056,9690875,3565982,13039359,8706303,11862015,13236991,16777215,4500719,16777215];let v="";function b(Y,W){const dt=W?"rage":Y??"base";if(dt===v)return;v=dt;const rt=Y==="earth"?[3548721,6244416,2301222,9398348,4862504,7819321]:_;y.forEach((at,Mt)=>{const Tt=Y&&Mt>=6?T[Y][Mt-6]:rt[Mt];at.color.setHex(W?w[Mt]:Tt)})}function C(Y,W,dt){const et=new ue,rt=[],at=[],Mt=[[-.62,1],[.62,1],[1,.4],[1,-.45],[.6,-1],[-.6,-1],[-1,-.45],[-1,.4]];for(const[Ct,X,Kt,lt=0]of dt){const Pt=rt.length/3;Mt.forEach(([yt,mt],ut)=>{rt.push(X*yt,Ct,lt+Kt*mt);const ht=Pt+ut,N=Pt+(ut+1)%8;Pt&&at.push(ht-8,N-8,ht,N-8,N,ht)})}const Tt=rt.length/3-8;for(let Ct=1;Ct<7;Ct++)at.push(0,Ct+1,Ct,Tt,Tt+Ct,Tt+Ct+1);return et.setAttribute("position",new Xt(rt,3)),et.setIndex(at),et.computeVertexNormals(),s(Y,et,[0,0,0],W)}function E(Y,W,...dt){const et=new ue;et.setAttribute("position",new Xt(dt.flat(),3));const rt=[];for(let at=1;at<dt.length-1;at++)rt.push(0,at,at+1,0,at+1,at);return et.setIndex(rt),et.computeVertexNormals(),s(Y,et,[0,0,0],W)}C(e,l,[[-.015,.207,.137],[.2,.204,.139],[.52,.352,.212],[.655,.313,.158],[.71,.12,.105]]),C(e,x,[[.368,.275,.18],[.525,.362,.227],[.632,.321,.186],[.67,.18,.144]]);for(const Y of[-1,1]){E(e,m,[0,.365,.21],[.339*Y,.59,.156],[.265*Y,.473,.203],[0,.278,.193]),E(e,g,[0,.395,.224],[.271*Y,.614,.174],[0,.657,.182]);for(let W=0;W<3;W++){const dt=.135+W*.07,et=.15+W*.019;E(e,u,[0,dt,et],[.197*Y,dt+.06,et-.022],[.207*Y,dt+.115,et-.01],[0,dt+.05,et+.014])}}E(e,M,[0,.604,.239],[-.061,.521,.244],[0,.427,.243],[.061,.521,.244]),C(e,h,[[.021,.214,.159],[.103,.212,.153]]),o(e,[.143,.074,.037],[0,.066,.163],m),C(e,d,[[.61,.106,.112],[.82,.098,.099]]),C(e,g,[[.624,.211,.174],[.682,.246,.174],[.749,.157,.142]]);const S=new Dt;e.add(S),S.position.set(0,.655,-.15);for(const Y of[-1,1]){const W=[Y*.354,.044,-.02],dt=[Y*.235,-.926,-.374],et=[Y*.497,-1.1,-.237];E(S,g,[0,0,-.06],W,dt,[0,-.885,-.452]),E(S,x,W,[Y*.464,-.64,-.12],et,dt),E(S,m,W,[Y*.41,-.595,-.17],dt)}const A=new Dt;e.add(A),A.position.set(0,.892,.035),A.rotation.x=-.14,C(A,d,[[-.17,.067,.086,.047],[-.095,.129,.124,.024],[.088,.155,.142],[.181,.123,.115]]);const R=new Dt;A.add(R),C(R,f,[[.055,.158,.136,-.026],[.147,.18,.167,-.01],[.23,.134,.129,-.044]]);for(const Y of[-1,1])E(A,h,[0,.03,.166],[Y*.158,.077,.095],[Y*.13,-.018,.125],[0,-.054,.165]),E(A,M,[Y*.017,0,.168],[Y*.118,.029,.14],[Y*.083,-.012,.15],[Y*.035,-.017,.165]),E(R,f,[Y*.152,.123,.105],[Y*.174,.087,-.097],[Y*.134,-.086,.028]),E(A,m,[Y*.095,.034,.146],[Y*.183,.12,-.038],[Y*.161,.042,.019]);E(A,d,[-.027,-.056,.149],[0,.01,.163],[.026,-.054,.15],[0,-.064,.181]),o(A,[.074,.009,.01],[0,-.102,.149],h);const I=JS(),L=s(A,I.hood,[0,0,0],I.fabric),z=s(e,I.cape,[0,.705,0],I.fabric);for(let Y=-2;Y<=2;Y++){const W=s(R,new zs(.098,.246-.027*Math.abs(Y),5),[Y*.067,.192-.012*Math.abs(Y),.066-.017*Math.abs(Y)],Y%2?f:p);W.rotation.set(-.47,0,-.57+Y*.06),W.scale.z=1.37}const F=[-1,1].map(Y=>{const W=new Dt;return t.add(W),W.position.set(Y*.127,.704,0),W.rotation.z=Y*.152,C(W,l,[[-.434,.069,.079],[-.213,.106,.099],[.01,.112,.12]]),C(W,h,[[-.705,.091,.166,.062],[-.621,.085,.103],[-.437,.101,.102],[-.346,.078,.08]]),E(W,x,[-.084,-.414,.105],[0,-.314,.119],[.084,-.414,.105],[0,-.602,.105]),E(W,m,[-.067,-.412,.109],[0,-.366,.126],[.067,-.412,.109]),W}),H=new Jt({color:3188205,emissive:543124,roughness:.18,flatShading:!0}),q=new Jt({color:11008767,emissive:2656677,roughness:.24,flatShading:!0}),Z=new Ot({color:14811135}),k=Hc([{x:0,z:0,height:1,radius:1,leanX:0,leanZ:0,roll:.14}]),O=new Ot({vertexColors:!0}),B=[-1,1].map(Y=>{const W=new Dt,dt=new Dt;t.add(W,dt),C(W,l,[[-1,.08,.094],[-.41,.133,.13],[.09,.097,.108]]),C(W,x,[[-.4,.134,.136],[-.025,.153,.157],[.21,.107,.11]]);const et=s(t,new hs(.092,6,5),[0,0,0],l);C(dt,u,[[-1,.066,.078],[-.28,.117,.117],[0,.078,.084]]),C(dt,m,[[-.91,.081,.093],[-.75,.093,.102]]),r(dt,[.14,.245,.137],[0,-1,.014],h);const rt=new Dt;t.add(rt),r(rt,[.42,.36,.38],[0,0,0],H);for(let at=0;at<4;at++){const Mt=(at-1.5)*.105,Tt=.07-.18*Math.abs(Mt);r(rt,[.066,.18,.13],[Mt,Tt,.176],q),o(rt,[.074,.038,.08],[Mt,Tt+.11,.227],Z)}r(rt,[.15,.13,.21],[-Y*.184,-.068,.123],q).rotation.z=Y*.48;for(let at=0;at<7;at++){const Mt=2*Math.PI*at/7,Tt=.37+.25*(.5+Math.sin(at*4.6)*.5),Ct=s(rt,k,[.19*Math.sin(Mt),.19*Math.cos(Mt),-.09],O);Ct.quaternion.setFromUnitVectors(f0,new V(Math.sin(Mt)*.43,Math.cos(Mt)*.43,-1).normalize()),Ct.scale.set(.11,Tt,.11)}return{side:Y,sleeve:W,bracer:dt,joint:et,glove:rt}}),G=r(i.root,[.158,.151,.16],[0,-.78,.014],h);G.rotation.y=.14;for(const Y of[-.84,-.79,-.74])o(i.root,[.141,.036,.043],[0,Y,.112],u);const $=ky(s),K=Uy(s,F,A);e.add($.leaves,K.body),t.add($.whip,...K.fists);const nt=QS(s),J=nt.root;t.add(J);const tt=new V,ft=new V,ot=new V,D=new V,it=new V;function j(Y,W,dt){it.subVectors(dt,W);const et=it.length();Y.position.copy(W),Y.quaternion.setFromUnitVectors(jS,it.normalize()),Y.scale.y=et}return{root:t,vineGrip:$.whip,setHurt(Y){x.emissiveIntensity=Y*.78},pose(Y,W,dt,et,rt,at,Mt=0,Tt,Ct,X=0,Kt=!1,lt=!1,Pt,yt,mt=!1){b(Tt,lt);const ut=Tt==="fire";L.visible=z.visible=ut;const ht=Tt==="earth",N=Tt==="grass";$.leaves.visible=$.whip.visible=N,$.cape.rotation.x=Math.abs(rt)*.32+et,$.jade.emissiveIntensity=yt?.sap===5?2.6+.55*Math.sin(X*.14):.64,K.body.visible=K.crown.visible=ht,K.core.color.setHex(mt?16776413:16767594);for(const Ht of K.boots)Ht.visible=ht;R.visible=!ut&&!ht,S.visible=Tt!=="wind"&&!ut&&!ht&&!N,t.scale.setScalar(ht?1.25:1);const P=yt?.pose,st=P?.move,xt=P?Math.min(1,(X-P.start+1)/P.duration):0,pt=Math.sin(xt*Math.PI),bt=st==="storm",Lt=st==="reverse"||st==="spin"?-1:1,St=bt?.6+.42*Math.cos(xt*24*Math.PI):Lt*(1.68-3.36*xt),wt=st==="thorn"||st==="roots",Ut=st==="slam",Wt=st==="quake"&&yt?.quake,Q=st==="rush",Et=Wt?(X-Wt.start)/(P.duration/3)-Wt.index:0,It=Math.max(0,(Et-.17)/.83),kt=4*It*(1-It),Ft=Wt?1-Math.min(1,Et/.17):0;t.position.y=Wt?kt*[1.12,1.58,2.38][Wt.index]:0,(Wt||Q)&&(et+=Q?.16:.25*Ft,rt=Q?.46*Math.sin(xt*4*Math.PI):0,dt+=Q?.68:.49*Ft-.18*kt),z.rotation.x=Math.abs(rt)*.29+et*.8,z.scale.y=1-et*.75,S.rotation.x=.12+Math.abs(rt)*.4+et*.6,e.position.set(0,.68-et,et*1.2),e.rotation.set(dt,W,0,"YXZ"),N&&P&&(e.rotation.y+=bt?St*.38:wt?-pt*.55:St*pt*.62);const Bt=Ut?Math.sin(Math.PI*Math.max(0,xt-.26)/.74):0;ht&&Ut&&(e.rotation.x+=Bt*.72-pt*.18),st==="punch"&&(e.rotation.y-=.47*pt),st==="ram"&&(e.rotation.x+=pt*.4),J.visible=Tt==="fire",J.visible&&nt.update(X*Ge.stepSeconds,Kt);const ee=Ct?Math.min(1,(X-Ct.start)/21):1,At=Math.sin(ee*Math.PI),se=Pt?Math.min(1,(X-Pt.start+1)/Pt.ticks):0,Zt=Pt?Math.min(1,Math.max(0,(Pt.start+Pt.ticks+5-X)/6)):0;Pt&&(e.rotation.y+=Mr(Pt.type,se)*Zt*.48);const zt=Ct?.type==="slam";zt&&(e.rotation.x+=.55*At),i.root.visible=at,at&&(i.root.position.copy(Y),ft.copy(Y).sub(n??tt.set(.29,1.13-et,.045+e.position.z)).normalize(),i.root.quaternion.setFromUnitVectors(f0,ft));for(const[Ht,ge]of F.entries())ge.position.x=(Ht?1:-1)*(ht?.186:.127),ge.position.y=.69-et*.65+Math.max(0,rt*(Ht===0?1:-1))*.11,ge.rotation.x=(Ht===0?rt:-rt)*.54-et*1.15-.7*kt,ge.rotation.z=(Ht?1:-1)*(.17*kt+.13*Ft);for(const{side:Ht,sleeve:ge,bracer:je,joint:Dn,glove:_n}of B){tt.set(Ht*.357,.55,.015).applyQuaternion(e.quaternion).add(e.position),Ht>0&&at?D.copy(Y).addScaledVector(ft,-.78):D.set(Ht*.437,.042,.144+Ht*rt*.16).applyQuaternion(e.quaternion).add(e.position);const $n=K.fists[Ht<0?0:1];if($n.visible=ht,ht){const Oe=st==="punch"&&Ht>0?Math.sin(Math.PI*Math.sqrt(xt)):0;if(D.set(Ht*(.572-.38*Oe),.805+Oe*.29,.29+Oe*1.36+rt*Ht*.12),st==="clap"){const nn=Math.sin(Math.PI*xt)**4;D.set(Ht*(.57+.88*pt-1.23*nn),.8+pt*.24,.29+nn*.66)}else if(Ut){const nn=Math.sin(Math.min(1,xt/.54)*Math.PI);D.set(Ht*(.57-.36*Math.min(1,pt*2.6)),.81+nn*1.28-Bt*.53,.29+pt*.35+Bt*.35)}else st==="ram"&&D.set(Ht*.48,.86,.3+.62*pt);Wt&&D.set(Ht*(.61+.32*kt),.68+1.21*kt-.3*Ft,.38),Q&&D.set(Ht*.39,1.01,.92),Kt&&D.set(Ht*.53,1.56,.43),$n.position.copy(D),$n.rotation.set(-.26+Oe*.3+Bt,-Ht*.17,-Ht*.24),$n.scale.setScalar(Kt?1.42:1+(Ut?.48:.15)*pt+.24*Oe)}if(N&&Ht>0){const Oe=st==="roots"?Math.min(1,xt*6,(1-xt)*1.45):bt?Math.min(1,xt*36,(1-xt)*36):pt;D.set(.51,.84+.045*rt,.26),Kt&&D.set(.52,1.19,.39),P&&D.lerp(it.set(wt?.15:Math.sin(St)*.72,bt?1.05+Math.sin(xt*Math.PI*12)*.22:1.04,wt?1.05:Math.cos(St)*.72),Oe),$.whip.position.copy(D),$.whip.visible=st!=="roots";const nn=bt?4.12:wt?P.radius-1.26:2.7;$.lash(X/60,wt?0:St,Oe,nn,bt?-1.15:wt?0:Lt*.88)}if(_n.visible=Tt==="ice",_n.visible){const Oe=Ct?.type==="ridge"?At:0;D.set(Ht*.49,Kt?1.6:1.004+Oe*.49-(zt?At*.73:0),.375+Oe*.28+(zt?At*.29:0));const nn=Pt?.type===(Ht<0?"left":"right"),de=nn?Mr(Pt.type,se):0;nn&&D.lerp(it.set(Math.sin(de)*.85,.94+.49*se,Math.cos(de)*.94),Zt),_n.position.copy(D),_n.rotation.set(zt?At:-.2,de*Zt+Ht*.12,Ht*.24),_n.scale.setScalar((lt?1.19:1)+(nn?.14*Zt:0))}else if(J.visible&&Ht>0){D.set(.56,1.06+(Kt?.32:0),.23+At*.21);const Oe=Ct?.type==="arrow"&&ee<1;Oe&&(D.z+=.44*At),J.rotation.set(Oe?1.38*Math.sin(Math.PI*Math.sqrt(ee)):At*.7,0,-.15),J.rotateY(-.32)}Mt&&Ht>0&&D.lerp(it.set(.02,1.19,.55),Mt),Mt&&Ht>0&&at&&i.root.position.copy(D).addScaledVector(ft,.78),J.visible&&Ht>0&&J.position.copy(D),ot.copy(tt).lerp(D,.52).add(it.set(Ht*.13,-.11,-.13)),Dn.position.copy(ot),j(ge,tt,ot),j(je,ot,D)}},dispose(){i.dispose(),a()}}}const Cm=Nr;function e3(){const n=new Dt,t=new Dt,e=new Dt;n.add(t,e);const i=new Ot({color:Cm,transparent:!0,opacity:.78,depthWrite:!1}),s=new Rt(new Fe(.045,.009,1),i),r=new Dt;t.add(s,r);for(const c of[Re.landingCore,Re.landingOuter]){const l=new Rt(new _e(c-.045,c,48),i);l.rotation.x=-Math.PI/2,l.position.y=.062,r.add(l)}const o=kr(e,"lightning-flight"),a=Qh();return e.add(a.root),{root:n,update(c,l){const u=c.specialFlight;if(e.visible=!!u&&l.tick<u.landingTick,u&&e.visible){const p=Math.hypot(u.destination.x-c.position.x,u.destination.z-c.position.z),x=Math.min(p,1.2),m=Math.min(4.7,Math.hypot(u.origin.x-c.position.x,u.origin.z-c.position.z));o.flight(Qe?.matches?0:l.timeSeconds,x,m),a.root.position.set(0,.85,x),a.root.rotation.x=-Math.PI/2+l.timeSeconds*19}const h=c.primaryHeld?wh(c,l.aim,en(l),l.bounds).trajectory:null;if(t.visible=h!==null,!h)return;const{distance:d,facing:f}=h;t.rotation.y=f-c.facing,s.position.set(0,.062,d/2),s.scale.z=d,r.position.z=d},dispose(){s.geometry.dispose(),o.dispose();for(const c of r.children)c instanceof Rt&&c.geometry.dispose();i.dispose(),a.dispose()}}}function n3(n){const t=n,e=new Dt,i=kr(e,"lightning-landing");i.root.position.y=.12;const s=new _e(Re.landingCore,t.radius,64),r=new Ui(Re.landingCore,48),o=new _e(t.radius-.08,t.radius,64),a=new Ot({color:16760341,transparent:!0,depthWrite:!1}),c=new Ot({color:16774780,transparent:!0,depthWrite:!1}),l=new Ot({color:Cm,transparent:!0,depthWrite:!1}),u=[new Rt(s,a),new Rt(r,c),new Rt(o,l)];for(const[h,d]of u.entries())d.rotation.x=-Math.PI/2,d.position.y=.042+h*.003,e.add(d);return{root:e,update(h,{timeSeconds:d}){const f=Math.max(0,1-(d-t.createdAt)/Re.landingFlashSeconds);i.erupt(d,t.radius,1-f,Qe?.matches??!1),a.opacity=f*.31,c.opacity=f*.68,l.opacity=f},dispose(){i.dispose();for(const h of[s,r,o])h.dispose();for(const h of[a,c,l])h.dispose()}}}const bc=[.88,1.14,.37,0,0,0],i3=[.29,.28,.89,.04,.49,.26],s3=[.74,.88,-.69,.16,.44,.16],m0={1:[-1.06,1.29,.04,-.63,-.08,.03],2:[1.35,1.2,-.31,.85,-.13,.07],3:[.12,2.46,-.5,.09,-.28,.04],"dash-strike":[.09,2.24,.24,0,-.13,.03]};function r3(n){return n*n*(3-2*n)}function so(n,t,e){const i=r3(e);return[n[0]+(t[0]-n[0])*i,n[1]+(t[1]-n[1])*i,n[2]+(t[2]-n[2])*i,n[3]+(t[3]-n[3])*i,n[4]+(t[4]-n[4])*i,n[5]+(t[5]-n[5])*i]}function o3(n,t){const{area:e,impactTick:i,lastSampleTick:s,durationTicks:r}=n.profile;let o,a;if(e.shape==="circle")o=[e.center.x,.32,e.center.z,.05,.42,.25],a=[e.center.x,.32,e.center.z,0,.36,.22];else if(n.kind===3)o=[e.from.x,.62,e.from.z,.03,.18,.08],a=[e.to.x,.4,e.to.z,.08,.56,.19];else{const l=n.kind===1?1:-1;o=[e.from.x,.92,e.from.z,-l*.52,.13,.04],a=[e.to.x,.79,e.to.z,l*.64,.27,.1]}const c=Math.floor(i*.57);return t<=c?so(bc,m0[n.kind],t/c):t<i?so(m0[n.kind],o,(t-c)/(i-c)):t<=s?so(o,a,(t-i)/(s-i)):so(a,bc,(t-s)/(r-1-s))}function a3(n){const t=new Un;if(n.shape==="circle")t.absarc(n.center.x,-n.center.z,n.radius,0,2*Math.PI,!1);else{const e=Math.atan2(n.from.z-n.to.z,n.to.x-n.from.x);t.absarc(n.from.x,-n.from.z,n.radius,e+Math.PI/2,e+3*Math.PI/2,!1),t.absarc(n.to.x,-n.to.z,n.radius,e-Math.PI/2,e+Math.PI/2,!1)}return{fill:new Oi(t,24),border:new ue().setFromPoints(t.getPoints(24))}}function c3(n){const t=new Dt,e=new Dt,i=Rm(),s=n.wing?bm():void 0;s&&t.add(s.root);const r=n.fighter?Wy(n.fighter.nature,i.vineGrip):void 0;r&&t.add(r.root);const o=n.caster?fS(n.hero?.form==="ice"):void 0;o&&t.add(o.root);const a=new Dt,c=e3();t.add(e,a,c.root),e.add(i.root);const l=new Ot({color:16770734}),u=new Ot({color:6422490,transparent:!0,opacity:.72,depthWrite:!1}),h=new Ot({color:16765828,transparent:!0,depthWrite:!1}),d=new Ot({transparent:!0,depthWrite:!1}),f=new Bh({transparent:!0,depthWrite:!1}),p=[];function x(R,I,L,z){const F=new _e(I-L,I,48);p.push(F);const H=new Rt(F,z);return H.rotation.x=-Math.PI/2,H.position.y=.023,R.add(H),H}x(e,.57,.035,l);const m=new Un;m.moveTo(-.14,-.53),m.lineTo(.14,-.53),m.lineTo(0,-.78);const g=new Oi(m);p.push(g);const M=new Rt(g,l);M.rotation.x=-Math.PI/2,M.position.y=.025,e.add(M);const y=x(e,.78,.058,h),_=x(t,.83,.082,u);for(const R of[-.33,0,.33]){const I=R===0?1.85:1.16,L=new Fe(R===0?.11:.075,.02,I);p.push(L);const z=new Rt(L,u);z.position.set(R,.036,-.42-I/2),a.add(z)}const T=new Dt;e.add(T);const w=new Map,v=new ue,b=new ue,C=new Rt(v,d),E=new $1(b,f);for(const R of[C,E])R.rotation.x=-Math.PI/2,R.position.y=.033,T.add(R);E.position.y+=.003;const S=n.hero?.form==="storm"?kr(T,"lightning-landing"):void 0,A=new V;return{root:t,update(R,I){const L=n.damageTakenMultiplier===0,z=!!n.specialFlight&&I.tick<n.specialFlight.landingTick;e.visible=!z;const F=I.tick<n.staggerUntilTick,H=Qe?.matches??!1;i.setHurt(Tm(n,I.timeSeconds)?.fade??0),o?.update(n,I),c.update(n,I),_.visible=L,a.visible=L&&!H;const q=Math.atan2(n.dash.direction.x,n.dash.direction.z)-n.facing;a.rotation.y=q;const Z=!n.fighter&&!n.caster&&!s&&n.hammerState==="held";if(s){const nt=H?0:I.timeSeconds;e.position.y=.29+.08*Math.sin(nt*3.8),s.update(nt,n.wing,n,I.tick)}y.visible=s?n.wing?.pressed!=null:Z&&n.primaryPressedTick!==null,h.opacity=n.primaryHeld?.94:.46;const k=Z?n.melee:null;e.rotation.y=k?k.facing-n.facing:L?q:0,T.visible=k!==null,S&&(S.root.visible=!1);let O=L||z?s3:bc;const B=n.movement.x!==0||n.movement.z!==0,G=L||z?.85:B&&!k&&!F?Math.sin(I.timeSeconds*(n.primaryHeld?8:14)):0;if(Z&&!z&&!L&&!k&&!H)for(const nt of I.entities.values()){if(nt.kind!=="special-landing")continue;const J=I.timeSeconds-nt.createdAt;J<.24&&(O=so(i3,bc,Math.max(0,(J-.08)/.16)))}if(n.primaryHeld){const nt=I.timeSeconds*17;O=[.26+Math.cos(nt)*.91,1.82,Math.sin(nt)*.91,.06,.04,.08]}else F&&(O=[.72,.86,-.25,-.16,-.22,.19]);if(k){const{area:nt,impactTick:J,lastSampleTick:tt,durationTicks:ft}=k.profile;let ot=w.get(nt);ot||(ot=a3(nt),w.set(nt,ot));const D=I.tick-k.startTick;O=o3(k,D),S&&k.kind==="dash-strike"&&nt.shape==="circle"&&D>=J&&(S.root.position.set(nt.center.x,.065,nt.center.z),S.erupt(I.timeSeconds,nt.radius,(D-J)/(ft-J),H));const it=D>=J&&D<=tt,j=(ft-D)/(ft-tt);C.geometry=ot.fill,E.geometry=ot.border;const Y=Nr;d.color.setHex(Y),f.color.setHex(Y),d.opacity=it?.22:D<J?.08:.15*j,f.opacity=it?.86:D<J?.48:.68*j+.1}A.set(O[0],O[1]+(H||k||L||z?0:G*.036),O[2]);const $=n.caster?.hook,K=n.fighter;if(K?.storm){const{start:nt,facing:J}=K.storm;e.rotation.y=J-n.facing+(I.tick-nt)*Math.PI/15}else K?.pose&&!L&&(e.rotation.y=K.pose.facing-n.facing);$&&!L&&(e.rotation.y=$.facing-n.facing),i.pose(A,O[3],O[4],O[5],H||s?0:G,Z&&!z,0,n.hero?.form,n.caster?.pose,I.tick,n.caster?.pressed!=null||K?.nature&&K.pressed!=null&&I.tick-K.pressed>=10,!!I.frost,$,K,n.armor===0),r?.update(n,I)},dispose(){r?.dispose(),o?.dispose(),s?.dispose(),i.dispose(),c.dispose(),S?.dispose();for(const R of p)R.dispose();for(const{fill:R,border:I}of w.values())R.dispose(),I.dispose();v.dispose(),b.dispose();for(const R of[l,u,h,d,f])R.dispose()}}}const g0=20,l3=Math.round(.25/Ge.stepSeconds),u3={1:{area:{shape:"capsule",from:{x:-.85,z:.8},to:{x:.4,z:1.28},radius:.43},damage:g0,impact:"light",impactTick:4,lastSampleTick:8,durationTicks:13},2:{area:{shape:"capsule",from:{x:1.03,z:.75},to:{x:-.6,z:1.42},radius:.49},damage:25,impact:"light",impactTick:5,lastSampleTick:10,durationTicks:16},3:{area:{shape:"capsule",from:{x:0,z:.52},to:{x:0,z:2.12},radius:.55},damage:35,impact:"heavy",impactTick:9,lastSampleTick:17,durationTicks:22},"dash-strike":{area:{shape:"circle",center:{x:0,z:.92},radius:1.4},damage:g0,impact:"heavy",stunSeconds:.5,impactTick:4,lastSampleTick:10,durationTicks:17}},ws=new WeakMap;let h3=0;function Pm(n,t,e){const i=n.dash.endTick??t.dashEndedTick;return!t.dashStrikeSpent&&i!==null&&e>=i&&e<i+l3}function Vc(n){return!!ws.get(n)?.active}function d3(n,t,e=n.tick){const i=ws.get(n);return!!i&&!i.active&&Xe(t,e)&&Pm(t,i,e)}function x0(n,t,e,i,s=!1){const r=s?"dash-strike":t.nextHit,o=e?e.x-n.position.x:0,a=e?e.z-n.position.z:0,c=o!==0||a!==0?Math.atan2(o,a):n.facing,l=u3[r],u=n.hero?.haste??1,h=n.hero?{...l,damage:Xn(n.hero,l.damage,!0),impactTick:Math.ceil(l.impactTick/u),lastSampleTick:Math.ceil(l.lastSampleTick/u),durationTicks:Math.ceil(l.durationTicks/u)}:l;t.active={id:`keneji-melee-${++h3}`,kind:r,facing:c,startTick:i,profile:h},r===3&&(n.dash.blocked=!0),r==="dash-strike"&&(t.dashStrikeSpent=!0),t.nextHit=r===1?2:r===2?3:1}function Ol(n,t,e){const i=t.active;i&&(t.active=null,i.kind===3&&(n.dash.blocked=!1),e.dispatch({type:"attack-ended",attackId:i.id}))}function f3(n,t,e){const{area:i,damage:s,impact:r,stunSeconds:o}=t.profile,{x:a,z:c}=n.position,l=Math.sin(t.facing),u=Math.cos(t.facing),h=f=>({x:a+f.x*u+f.z*l,z:c-f.x*l+f.z*u}),d=i.shape==="circle"?{...i,center:h(i.center)}:{...i,from:h(i.from),to:h(i.to)};e.dispatch({type:"attack",attack:{id:t.id,sourceId:n.id,area:d,damage:s,impact:r,stunSeconds:o}})}const xo={simulation:{reset({state:n}){ws.set(n,{active:null,nextHit:1,press:null,bufferedAim:null,dashEndedTick:null,dashStrikeSpent:!1})},command(n,{state:t}){if(n.type==="attack-ended"){const o=ws.get(t);o?.manaStrikeId===n.attackId&&delete o.manaStrikeId}if(n.type!=="primary")return;const e=Qt(t),i=ws.get(t);if(!e||e.hero&&e.hero.form!=="storm"||!i)return;if(n.phase==="pressed"){Xe(e,t.tick)&&(i.press??={tick:t.tick,aim:n.aim});return}const s=i.press;if(i.press=null,!s||n.phase!=="released"||n.gesture!=="tap"||!Xe(e,t.tick))return;const r=n.aim??s.aim;if(i.active){i.bufferedAim??={aim:r};return}x0(e,i,r,t.tick,Pm(e,i,s.tick))},step(n,t){const{state:e}=t,i=Qt(e),s=ws.get(e);if(!i||!s||i.damageTakenMultiplier!==1)return;if(i.hammerState!=="held"){s.press=null,i.melee=null;return}const r=s.active;if(i.melee=r,!r)return;const o=e.tick-r.startTick;if(o>=r.profile.impactTick&&o<=r.profile.lastSampleTick&&(i.hero?.form==="storm"&&r.kind!=="dash-strike"&&(s.manaStrikeId=r.id),f3(i,r,t)),o+1<r.profile.durationTicks)return;Ol(i,s,t);const a=s.bufferedAim;s.bufferedAim=null,a&&x0(i,s,a.aim,e.tick)},event(n,t){const{state:e}=t,i=Qt(e),s=ws.get(e);if(!(!i||!s)){if(n.type==="hit"&&n.sourceId===i.id&&n.attackId===s.manaStrikeId&&n.damage>0){i.energy=Math.min(i.maxEnergy,i.energy+3);return}if(n.type==="input-cancelled"){s.press=null,s.bufferedAim=null;return}if(n.type==="hit"&&n.targetId===i.id&&n.impact==="heavy"&&i.damageTakenMultiplier===1){s.press=null,s.bufferedAim=null,s.dashEndedTick=null,Ol(i,s,t),i.melee=null;return}n.type!=="dash-started"&&n.type!=="dash-ended"||n.entityId===i.id&&(n.type==="dash-started"?(s.press=null,s.bufferedAim=null,s.dashEndedTick=null,s.dashStrikeSpent=!1,Ol(i,s,t),i.melee=null):s.dashEndedTick=e.tick)}}}},Im="keneji",Do={x:0,z:0},p3=5,m3=18,{stepSeconds:Fs}=Ge,g3=Math.round(.2/Fs),Za=Math.round(1.5/Fs),x3=Math.round(.5/Fs),Lm=Math.ceil(yo/Fs),v3=Math.ceil(.32/Fs);function Qt(n){return n.entities.get(Im)}function Dm(n,t){const{endTick:e}=n.dash;return e!==null&&t<e}function Ur(n,t){return n.specialFlight!==null&&t<=n.specialFlight.landingTick}function Xe(n,t){return n.hammerState==="held"&&!Dm(n,t)&&!Ur(n,t)&&t>=n.staggerUntilTick}function ui(n,t,e){return n.training?0:t+e}function Rr(n,t){n.energy=n.training?n.maxEnergy:n.energy-t}function Nm(n,t){const e=Qt(n);!e||e.energyRoomId===t||(e.energyRoomId=t,e.energy=e.maxEnergy,e.nextThrowTick=0)}function v0(n,t){const{dash:e}=n;t.capacity===3&&e.readyTicks.length<3&&e.readyTicks.push(0);const i=t.minIntervalSeconds;i!==void 0&&Number.isFinite(i)&&i>=0&&(e.intervalTicks=Math.min(e.intervalTicks,Math.ceil(i/Fs)))}function M3(n){return{id:Im,kind:"player",position:ce.spawn,radius:.45,facing:0,movement:Do,walkStrength:1,primaryPressedTick:null,primaryHeld:!1,energy:Re.maxEnergy,maxEnergy:Re.maxEnergy,nextThrowTick:0,hammerBonus:0,energyRoomId:"training",specialFlight:null,staggerUntilTick:0,melee:null,dash:{direction:Do,endTick:null,lastStartTick:-1/0,intervalTicks:x3,readyTicks:[0,0],blocked:!1},get damageTakenMultiplier(){return Dm(this,n.tick)?0:this.hero?.form==="ice"&&this.caster?.pressed!=null&&n.tick-this.caster.pressed>=Lm&&this.energy>0?.5:Ur(this,n.tick)?.3:1},get hammerState(){return cu(n)?.phase??"held"}}}function _3({x:n,z:t}){const e=Math.hypot(n,t);return e>0?{x:n/e,z:t/e}:Do}function km(n,t){if(!t)return;const e=t.x-n.position.x,i=t.z-n.position.z;(e!==0||i!==0)&&(n.facing=Math.atan2(e,i))}function ro(n){n.primaryPressedTick=null,n.primaryHeld=!1}function Um(n,t){n.dash.endTick===null||t.state.tick<n.dash.endTick||(n.dash.endTick=null,t.emit({type:"dash-ended",entityId:n.id}))}function y3(n,t){const{tick:e,aim:i}=t.state,{dash:s}=n;if(n.fighter?.rush||n.fighter?.quake||s.blocked||n.damageTakenMultiplier!==1&&n.damageTakenMultiplier!==.5||e<n.staggerUntilTick||e-s.lastStartTick<s.intervalTicks)return!1;const r=s.readyTicks.findIndex(o=>o<=e);return r===-1?!1:(Um(n,t),km(n,i),s.direction=n.movement.x!==0||n.movement.z!==0?n.movement:{x:Math.sin(n.facing),z:Math.cos(n.facing)},s.lastStartTick=e,s.endTick=e+g3,s.readyTicks[r]=ui(n,e,Za),ro(n),t.emit({type:"dash-started",entityId:n.id}),!0)}function S3(n,t,e){if(!Xe(n,e.tick)||Vc(e))return;const{trajectory:i}=wh(n,t,en(e),e.bounds);if(!i)return;const{destination:s,distance:r,facing:o}=i,a=Math.ceil(r/(Re.speed*Fs));n.specialFlight={origin:n.position,id:`${n.id}-special-${e.tick}`,destination:s,landingTick:e.tick+a-1,facing:o,sampledPosition:n.position,targets:new Map},Rr(n,Re.cost)}function b3(n,t,e,i=ce){const s=n.specialFlight;if(s){if(e===s.landingTick)n.position=s.destination;else{const p=s.destination.x-n.position.x,x=s.destination.z-n.position.z,m=Math.hypot(p,x),g=Re.speed*t;n.position=g>=m?s.destination:{x:n.position.x+p*g/m,z:n.position.z+x*g/m}}n.facing=s.facing;return}if(e<n.staggerUntilTick)return;const r=n.damageTakenMultiplier===0,o=r?n.dash.direction:n.movement;if(o===Do)return;const a=r?m3:n.primaryHeld?Re.windupSpeed:p3*(n.hero?.spd??100)/100,c=!r&&e<=(n.webbedUntilTick??-1),l=n.fighter?.quake,u=l?l.index===2?.5:0:1,h=a*t*u*(r?1:n.walkStrength)*(c?bh.speedMultiplier:1),d=i.halfWidth-n.radius,f=i.halfDepth-n.radius;n.position={x:Math.max(-d,Math.min(d,n.position.x+o.x*h)),z:Math.max(-f,Math.min(f,n.position.z+o.z*h))}}function jh(){let n;return{mountInput(t){return n=Sg(t),n},simulation:{reset({state:t}){const e=M3(t);t.entities.set(e.id,e)},command(t,e){const i=Qt(e.state);if(i)switch(t.type){case"move":i.movement=_3(t.direction),i.walkStrength=Math.max(0,Math.min(1,t.strength??1));break;case"dash":y3(i,e)&&(!i.fighter||i.fighter.pressed!==null)&&n?.cancelPrimary();break;case"primary":if(i.wing||i.caster||i.fighter)break;t.phase!=="pressed"?(t.phase==="released"&&t.gesture==="hold"&&i.primaryPressedTick!==null&&S3(i,t.aim,e.state),ro(i)):Xe(i,e.state.tick)?i.primaryPressedTick??=e.state.tick:n?.cancelPrimary();break}},step(t,e){const i=Qt(e.state);if(!i)return;Um(i,e);const{state:s}=e;Ur(i,s.tick)||(i.specialFlight=null),i.hammerState!=="held"||i.specialFlight?(ro(i),n?.cancelPrimary()):i.primaryPressedTick!==null&&(i.primaryHeld=s.tick-i.primaryPressedTick>=Lm&&!Vc(s));const r=i.fighter?.rush;if(r&&s.tick>=i.staggerUntilTick){const{halfWidth:o,halfDepth:a}=s.bounds??ce,c=i.position,l=Math.sin(r.facing),u=Math.cos(r.facing),h=(f,p,x)=>p===0?1/0:(x-i.radius-Math.sign(p)*f)/Math.abs(p),d=Math.max(0,Math.min(r.speed,h(c.x,l,o),h(c.z,u,a)));i.position=Pn(c,{x:c.x+l*d,z:c.z+u*d},i.radius,en(s)),i.facing=r.facing;return}b3(i,t,s.tick,s.bounds),!i.specialFlight&&s.tick>=i.staggerUntilTick&&km(i,s.aim)},event(t,{state:e}){const i=Qt(e);t.type==="input-cancelled"?(n?.cancel(),i&&(i.movement=Do,ro(i))):i&&t.type==="hit"&&t.targetId===i.id&&t.impact==="heavy"&&i.damageTakenMultiplier===1&&(i.staggerUntilTick=e.tick+v3,ro(i),n?.cancelPrimary())}},views:{player:t=>c3(t)}}}const Bl=jh(),Ue={reach:3.25,halfWidth:1.365,clapCenter:1.75,slamRadius:3.9,rushDistance:5,rushTicks:24,rushRadius:.78,rushCooldown:300,rushDamage:.6,rushStun:.75,holdTicks:Math.ceil(yo*60),stompTicks:24,stompPower:[.7,.9,1.4],quakeRadii:[3.9,6.5,9.1]},Te={vineRange:10,vineStun:1.5,vineVisualTicks:34,range:8,thrust:7,waveTicks:20,arcRadius:2.2,halfAngle:Math.PI/3,chargeTicks:120,stormRadius:5,stormTicks:180,pulseTicks:15,mana:30};function zm(n,t){const e=1.3+(n.radius-1.3)*(t-n.start)/n.duration;return oe(n.center,n.facing,e-Te.arcRadius)}function w3(n){return{nature:n==="grass",pressed:null,bufferedDash:null,dashSpent:!1,combo:0,comboEnd:0,next:0,secondary:0,ultimate:0,sap:0,hadArmor:n==="earth",decay:0,serial:0,rewarded:new Set,storm:null,ramAngle:0,pulls:new Map,vine:null,marks:new Map,effects:[],waves:[],pose:null,rush:null,quake:null}}function si(n,t,e,i,s,r,o=22){const a={move:t,center:e,facing:i,radius:s,start:r,duration:o};return n.effects.push(a),a}function Wc(n,t){const{x:e,z:i}=n.position;return t&&(t.x!==e||t.z!==i)?Math.atan2(t.x-e,t.z-i):n.facing}function Rs(n,t,e,i,s){const r=Qt(n.state),o=r.fighter,a=t+":"+ ++o.serial;for(const c of s?[s]:n.state.entities.values()){if(yh(c)&&Lc(c)){const h=e.shape==="circle"?e.center:e.from,d=e.shape==="circle"?e.center:e.to;Cs(h,d,e.radius,c)!==void 0&&Dc(n.state,c);continue}if(c===r||!ie(c)?.hp||!In(e,c)||t==="punch"&&e.shape==="capsule"&&(c.position.x-e.from.x)*(e.to.x-e.from.x)+(c.position.z-e.from.z)*(e.to.z-e.from.z)<0)continue;const l=o.marks.get(c),u=!o.nature&&l&&l.end>n.state.tick?l.count:0;n.dispatch({type:"attack",attack:{id:a,sourceId:r.id,targetId:c.id,area:e,damage:i*(1+.08*u),origin:e.shape==="circle"?e.center:e.from,impact:t==="slam"||t==="quake"||t==="ram"?"heavy":"light",stunSeconds:t==="roots"&&vo(c)?Te.vineStun:t==="rush"&&vo(c)?Ue.rushStun:t==="crash"?.75:0,...t==="roots"&&{delivery:"vine"}}})}n.dispatch({type:"attack-ended",attackId:a})}const Fm=["cut","reverse","lash","spin"],Om=["punch","clap","slam"];function td(n,t){return!!n.fighter&&!n.fighter.rush&&!n.fighter.quake&&!n.fighter.storm&&!n.fighter.dashSpent&&t>=n.dash.lastStartTick&&t<=n.dash.lastStartTick+27}function M0(n,t,e,i){const s=t.fighter,{tick:r}=n.state;if(!Xe(t,r)||!i&&r<s.next)return;const o=s.nature?Fm:Om,a=r<s.comboEnd?s.combo:0,c=i?s.nature?"thorn":"ram":o[a],l=i?s.nature?1.4:1.5:(s.nature?[1,1,1.2,1.5]:[1,1.1,1.6])[a],u=Math.min(2.5,t.hero.haste*(1+s.sap*.05)),h=Math.ceil(22/u);s.next=r+h,s.comboEnd=s.next+48,s.combo=i?0:(a+1)%o.length,i&&(s.dashSpent=!0);const d=Wc(t,e),f=t.position;c==="ram"&&(s.ramAngle=d);const p=Xn(t.hero,20,!0)*l;if(s.nature&&!i){const y={move:c,center:f,facing:d,radius:Te.range,start:r,duration:Te.waveTicks};s.pose={...y,duration:Math.min(24,h)},s.waves.push({...y,id:c+":"+ ++s.serial,damage:p,hit:new Set});return}const x=c==="slam",m=s.nature?Te.thrust:x?Ue.slamRadius:Ue.reach,g=c==="thorn"?.62:Ue.halfWidth;s.pose=si(s,c,f,d,m,r,Math.min(24,h));const M=x?{shape:"circle",center:f,radius:m}:c==="clap"?{shape:"circle",center:oe(f,d,Ue.clapCenter),radius:m-Ue.clapCenter}:{shape:"capsule",from:f,to:oe(f,d,m-g),radius:g};Rs(n,c,M,p)}function vo(n){return(n.kind==="target"||n.kind==="charger"||n.kind==="shooter"||n.kind==="rift")&&!sp(n)&&!!ie(n)?.hp}function E3(n,t,e){if(!e)return;let i,s=1/0;const r=en(n.state);for(const o of n.state.entities.values()){if(o===t||!ie(o)?.hp||o.kind==="obstacle")continue;const{x:a,z:c}=o.position,l=Math.hypot(a-e.x,c-e.z);l>=s||l>o.radius+.85||Math.hypot(a-t.position.x,c-t.position.z)>Te.vineRange||vn(t.position,o.position,.05,r)||(i=o,s=l)}return i}function T3(n,t,e){const i=t.fighter,{state:s}=n,r=s.tick;if(!Xe(t,r))return;const o=Xn(t.hero,20);if(r<i.secondary||i.nature&&t.energy<15)return;const a=Wc(t,e);if(i.nature){const c=E3(n,t,e),l=e?Math.min(Te.vineRange,Math.hypot(e.x-t.position.x,e.z-t.position.z)):Te.vineRange,u=c?.position??Pn(t.position,_o(oe(t.position,a,l),s),.05,en(s));i.vine={start:r,tip:u,target:c},Rr(t,15),i.secondary=ui(t,r,240),i.pose={move:"roots",center:t.position,facing:a,radius:1,start:r,duration:Te.vineVisualTicks},c&&Rs(n,"roots",{shape:"circle",center:c.position,radius:.6},o*.8,c)}else i.secondary=ui(t,r,Ue.rushCooldown),i.bufferedDash=null,i.pressed=null,i.dashSpent=!0,i.rush={move:"rush",start:r,center:t.position,previous:t.position,facing:a,damage:o*Ue.rushDamage,duration:Ue.rushTicks,radius:Ue.rushRadius,hit:new Set,speed:Ue.rushDistance/Ue.rushTicks},i.ramAngle=a,i.pose=i.rush}function _0(n,t,e,i){const s=t.fighter,{tick:r}=n.state;if(!Xe(t,r)||r<s.ultimate)return;const o=Wc(t,e),a=Xn(t.hero,20);if(s.nature){if(t.energy<Te.mana)return;Rr(t,Te.mana),s.ultimate=ui(t,r,360);const c=s.sap===5;c&&(s.sap=0);const l=Math.min(1,i/Te.chargeTicks);s.bufferedDash=null,s.storm={move:"storm",center:t.position,facing:o,radius:Te.stormRadius,start:r,duration:Te.stormTicks,empowered:c,damage:a*(.4+.35*l+(c?.25:0))},s.pose=s.storm}else{s.ultimate=ui(t,r,480);const c=t.armor??0,l=Math.min(c,30);t.armor=c-l,s.bufferedDash=null,s.dashSpent=!0,s.quake={start:r,index:0,damage:a+l*.5},s.pose={move:"quake",center:t.position,facing:o,radius:0,start:r,duration:Ue.stompTicks*3},l&&!t.armor&&si(s,"shatter",t.position,0,1.6,r)}}function A3(n,t,e){const{tick:i,entities:s}=n.state;for(const r of t.waves){const o=zm(r,i),a=Math.sin(r.facing),c=Math.cos(r.facing);for(const l of s.values()){const u=yh(l)&&Lc(l);if(l.kind==="player"||r.hit.has(l)||!u&&!ie(l)?.hp)continue;const h=l.position.x-o.x,d=l.position.z-o.z,f=Math.atan2(h*c-d*a,h*a+d*c),p=Te.halfAngle,x=oe(o,r.facing+Math.max(-p,Math.min(p,f)),Te.arcRadius),m={shape:"circle",center:x,radius:.2};if(u){Cs(x,x,m.radius,l)!==void 0&&Dc(n.state,l);continue}In(m,l)&&(r.hit.add(l),n.dispatch({type:"attack",attack:{id:r.id,sourceId:e,targetId:l.id,area:m,origin:r.center,damage:r.damage,impact:"light"}}))}i===r.start+r.duration&&n.dispatch({type:"attack-ended",attackId:r.id})}t.waves=t.waves.filter(r=>i<r.start+r.duration)}function R3(n,t,e,i){const s=t.fighter,{tick:r,timeSeconds:o}=n.state,a=i.split(":")[0];if((a==="roots"||a==="punch"||a==="clap")&&vo(e)){const u=Math.hypot(e.position.x-t.position.x,e.position.z-t.position.z),h=t.radius+e.radius+.14,d=a==="clap"?oe(t.position,s.pose?.facing??t.facing,Math.max(h,Ue.clapCenter)):qn(t.position,e.position,Math.min(1,h/Math.max(u,.01)));s.pulls.set(e,{start:r,duration:a==="roots"?24:10,destination:d})}const c=Fm.some(u=>u===a)||Om.some(u=>u===a);if(!s.nature&&(c||a==="ram"||a==="rush"||a==="quake"||a==="crash")){const u=a==="slam"||a==="ram"||a==="quake";si(s,"stone-hit",e.position,Wc(t,e.position),u?1.1:.8,r,12)}if(c&&!s.rewarded.has(i))if(s.rewarded.add(i),s.nature){s.sap=Math.min(5,s.sap+1),s.decay=r+240,t.energy=Math.min(t.maxEnergy,t.energy+2);const u=ie(t);s.sap===5&&(u.hp=Math.min(u.maxHp,u.hp+2))}else t.armor<t.hero.armor&&(t.armor=Math.min(t.hero.armor,t.armor+3),si(s,"guard",t.position,t.facing,.91,r,17));const l=s.marks.get(e);if(s.nature)(a==="roots"||a==="thorn")&&s.marks.set(e,{count:1,end:r+300}),a==="roots"&&vo(e)&&(e.rootedUntil=o+Te.vineStun),c&&l&&r<l.end&&(s.marks.delete(e),si(s,"seed",e.position,0,2,r),Rs(n,"seed",{shape:"circle",center:e.position,radius:2},Xn(t.hero,12)));else if(a==="rush")s.pulls.delete(e),vo(e)&&Ed(n.state,e,s.ramAngle);else if(a==="slam"||a==="ram"){const u=l&&r<l.end?l.count:0;s.marks.set(e,{count:Math.min(3,u+1),end:r+300}),a==="ram"&&s.pulls.delete(e),a==="ram"&&Ed(n.state,e,s.ramAngle)&&(si(s,"crash",e.position,0,1.4,r),Rs(n,"crash",{shape:"circle",center:e.position,radius:.3},Xn(t.hero,10),e))}}const C3={command(n,t){const e=Qt(t.state),i=e?.fighter;if(!e||!i)return;const s=t.state.tick;if(n.type==="attack-ended"&&i.rewarded.delete(n.attackId),i.quake||i.rush||i.storm&&s<i.storm.start+i.storm.duration||(n.type==="secondary"&&T3(t,e,n.aim),n.type==="dash"&&e.dash.lastStartTick===s&&(i.dashSpent=!1,i.bufferedDash=null,i.pressed=null),n.type!=="primary"))return;if(n.phase==="pressed"){s>=e.staggerUntilTick&&(i.pressed??=s);return}const r=i.pressed;if(i.pressed=null,r===null||n.phase!=="released")return;const o=td(e,r);n.gesture==="hold"?_0(t,e,n.aim,s-r):o&&s<(e.dash.endTick??0)?i.bufferedDash=n.aim??oe(e.position,e.facing,10):M0(t,e,n.aim,o)},event(n,t){const e=Qt(t.state),i=e?.fighter;if(!e||!i||((n.type==="input-cancelled"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy")&&(i.pressed=null,i.bufferedDash=null),n.type!=="hit")||(n.targetId===e.id&&e.armor===0&&i.hadArmor&&(si(i,"shatter",e.position,0,1.6,t.state.tick),i.hadArmor=!1),n.sourceId!==e.id||n.damage<=0))return;const s=t.state.entities.get(n.targetId);s&&R3(t,e,s,n.attackId)},step(n,t){const{state:e}=t,{tick:i}=e,s=Qt(e),r=s?.fighter;if(!s||!r)return;if(r.hadArmor=!!s.armor,r.bufferedDash&&Xe(s,i)&&(M0(t,s,r.bufferedDash,!0),r.bufferedDash=null),r.pressed!==null&&i-r.pressed>=(r.nature?Te.chargeTicks:Ue.holdTicks)&&(_0(t,s,e.aim,i-r.pressed),r.pressed=null),r.storm){const a=r.storm,c=i-a.start;c>=a.duration?r.storm=null:(a.center=s.position,c%Te.pulseTicks===0&&Rs(t,"storm",{shape:"circle",center:s.position,radius:a.radius},a.damage))}r.vine&&i-r.vine.start>=Te.vineVisualTicks&&(r.vine=null);for(const[a,c]of r.pulls){const l=c.duration+1-(i-c.start);if(l<=0||e.entities.get(a.id)!==a||!ie(a)?.hp){r.pulls.delete(a);continue}if(r.nature&&i<c.start+4)continue;const u=qn(a.position,_o(c.destination,e,a.radius),1/l);a.position=Pn(a.position,u,a.radius,en(e))}r.sap&&i>=r.decay&&(r.sap--,r.decay+=60);for(const[a,c]of r.marks)(i>=c.end||!ie(a)?.hp||e.entities.get(a.id)!==a)&&r.marks.delete(a);if(r.rush){const a=r.rush,c={shape:"capsule",from:a.previous,to:s.position,radius:a.radius},l=en(e);for(const d of e.entities.values())d===s||a.hit.has(d)||!ie(d)?.hp||!In(c,d)||(d.position.x-a.center.x)*Math.sin(a.facing)+(d.position.z-a.center.z)*Math.cos(a.facing)<0||vn(s.position,d.position,.01,l)||(a.hit.add(d),Rs(t,"rush",c,a.damage,d));(i-a.start)%2===0&&Math.hypot(s.position.x-a.previous.x,s.position.z-a.previous.z)>.001&&si(r,"rubble",a.previous,a.facing,.36,i,32),a.previous=s.position;const u=(i-a.start+1)*a.speed;(Math.hypot(s.position.x-a.center.x,s.position.z-a.center.z)+1e-6<u||i-a.start+1>=a.duration)&&(si(r,"crash",s.position,a.facing,1.2,i,14),r.pose=r.rush=null)}const o=r.quake;if(o&&i-o.start>=(o.index+1)*Ue.stompTicks){const a=Ue.quakeRadii[o.index],c=o.damage*Ue.stompPower[o.index];Rs(t,"quake",{shape:"circle",center:s.position,radius:a},c),si(r,"quake",s.position,0,a,i,o.index===2?34:23),++o.index===Ue.quakeRadii.length&&(r.quake=null)}r.waves.length&&A3(t,r,s.id),r.pose&&i>=r.pose.start+r.pose.duration&&(r.pose=null),r.effects=r.effects.filter(a=>i<a.start+a.duration)}};function P3(n,t){const e=n.fighter,i=o=>o>t?((o-t)/60).toFixed(1)+"s":"✓",s=e.nature?"Nhựa "+e.sap+"/5":"Giáp "+Math.ceil(n.armor);if(e.rush)return"Húc thẳng";if(e.quake)return e.quake.index===2?"Giậm 3/3 · Di chuyển chậm":"Giậm tại chỗ · "+(e.quake.index+1)+"/3";if(e.storm)return"Bão kiếm"+(e.storm.empowered?" cường hóa":"")+" · "+i(e.storm.start+e.storm.duration);if(td(n,t))return e.nature?"Trái · Đâm gieo hạt":"Trái · Cột đá";if(e.pressed!==null&&t>=e.pressed+10)return t<e.ultimate?"Hồi chiêu "+i(e.ultimate):e.nature&&n.energy<Te.mana?"Cần 30 Mana":e.nature?"Bão kiếm "+Math.floor(100*(t-e.pressed)/Te.chargeTicks)+"%":"Chuẩn bị giậm";const r=(e.nature?"Phải ":"Húc ")+i(e.secondary);return s+" · "+r+" · Giữ "+i(e.ultimate)}const Bi={1:{name:"Trạm tiền tiêu",scene:"Phố vỡ",role:"normal",layout:"outpost",exit:"next",tip:"Né ngang cú húc. Vòng sau xe để áp sát Gai Nhãn."},2:{name:"Khu phong tỏa",scene:"Phố vỡ",role:"normal",layout:"lanes",exit:"next",tip:"Giữ rào cam để chắn đạn hoặc đánh vỡ một đoạn rào để tạt sườn Khiên Thép."},3:{name:"Đường vành đai",scene:"Phố vỡ",role:"normal",layout:"sinkhole",exit:"next",tip:"Mìn nổ luân phiên ở hai lối tắt. Đi đường vòng hoặc vượt trước lúc nổ."},4:{name:"Sân ga",scene:"Ga phủ tơ",role:"normal",layout:"platform",exit:"next",tip:"Đèn chạy dọc ray trước khi phóng điện. Băng qua bên kia để hạ Gai Nhãn."},5:{name:"Phòng điều độ",scene:"Ga phủ tơ",role:"normal",layout:"signals",exit:"next",tip:"Tơ chặn Húc Giáp và làm chậm bạn 25%. Dash qua hoặc phá một ổ vàng ở đầu dây."},6:{name:"Chốt Khe Nứt",scene:"Ga phủ tơ",role:"elite",layout:"junction",exit:"supply",tip:"Dụ Hộ Vệ ra khỏi toa tàu. Né vành gai rồi phản công khi nó hồi sức."},7:{name:"Giao lộ Khe Nứt",scene:"Ga phủ tơ",role:"mini",layout:"varkha",exit:"next",tip:"Ở xa trên 8 m sẽ bị ngắm bắn tơ. Né ngang vạch xanh nhạt và phá ba trứng trong 5 giây ngủ đông."},8:{name:"Bờ tổ",scene:"Vườn ươm",role:"normal",layout:1,exit:"next",tip:"Dụ Húc Giáp lao qua rào, áp sát Gai Nhãn."},9:{name:"Ruộng nhựa",scene:"Vườn ươm",role:"normal",layout:4,exit:"next",tip:"Di chuyển ra khỏi bãi nổ của Bào Tử."},10:{name:"Cầu rễ",scene:"Vườn ươm",role:"normal",layout:3,exit:"next",tip:"Tránh cú lao bằng bước ngang, giữ Dash để thoát góc."},11:{name:"Kho nhựa cứng",scene:"Bãi tiếp vận",role:"normal",layout:"warehouse",exit:"next",tip:"Lượn quanh kiện hàng. Liềm Gác chém hai lần cùng hướng, lách qua hông để tránh cả hai."},12:{name:"Trạm kéo",scene:"Bãi tiếp vận",role:"normal",layout:4,exit:"next",tip:"Né qua hông Liềm Tốc rồi tập trung hạ quái tầm xa."},13:{name:"Cổng thang nâng",scene:"Bãi tiếp vận",role:"elite",layout:5,exit:"next",tip:"Hộ Vệ giữ cổng. Né vành gai rồi phản công vào lúc nó hồi sức."},14:{name:"Đỉnh tháp neo",scene:"Thang nâng chiến hạm",role:"boss",layout:"summit",exit:"end",tip:"Né điểm đáp, vòng qua càng gập. Khi hai càng khép, né ngang rồi phản công trong 3,6 giây."}},ls=Object.keys(Bi).map(Number),Bm=ls.filter(n=>Bi[n].exit!=="end");function Hm(n){if(!n.floorZero)return 5;const t=n.testStart??1;return Bm.filter(e=>e>=t).length}function zi(n){return n.floorZero?Bi[n.room]:void 0}function is(n){return n.floorZero?Bi[n.room].layout==="varkha":n.room===6}function No(n){return n.floorZero?Bi[n.room].exit==="supply":n.room===5}function ed(n){return n.floorZero?ls.length:n.route===void 0?2:6}function I3(){const n=new Zu;n.background=new $t(661791);const t=new Fc(-2,2,2,-2,.1,30);t.position.set(0,3.4,8),t.lookAt(0,1,0);const e=new Lo(16770237,3.1);e.position.set(-3,5,4);const i=new Lo(6619114,4);i.position.set(2,4,-3);const s=new Dt,r=Rm(new V(.56,.997,.465)),o=bm();s.add(r.root,o.root),n.add(s,e,i,new Wh(14680063,6387865,1.6));const a=new Ot({color:6879693,side:fe}),c=new Ot({color:2646379,side:fe}),l=(x,m,g=a)=>{const M=new Rt(new _e(x-m,x,96),g);return M.rotation.x=Math.PI/2,n.add(M),M},u=l(.116,.034);s.add(u),u.position.set(.12,1.23,.62),u.rotation.x=-.58;const h=l(.92,.012),d=l(1.01,.042,c),f=l(.91,.025),p=new V(.863,1.704,.572);return(x,m,g,M)=>{const{clientWidth:y,clientHeight:_}=x.domElement,T=1.76*Math.max(1,1.64*_/y);t.top=T,t.bottom=-T,t.right=T*y/_,t.left=-t.right,t.updateProjectionMatrix();const w=m?Math.min(1,g/.78):0,v=w*w*(3-2*w);a.color.setHex(m==="grass"?12255074:m==="earth"?16753213:m==="storm"?16767096:m==="ice"?6802687:m==="fire"?16741174:6879693),i.color.copy(a.color),s.position.x=h.position.x=d.position.x=f.position.x=-t.right*.48;const b=m==="wind"?0:m==="storm"?.14:.4;s.rotation.y=.4+(b-.4)*v+.1*Math.sin(M*1.5)+v*Math.PI*2,s.position.y=(m==="wind"?v*.21:0)+Math.sin(M*3.1)*.025,o.root.visible=m==="wind",s.scale.setScalar(1-(m==="wind"?.34:m==="earth"?.18:.08)*v),o.root.scale.set(v,v*.76,v),o.root.position.y=.26,o.update(M);const C=Math.min(1,g*3)*(1-v);u.visible=C>.8,r.pose(p,-.16,.06,0,0,m==="storm"&&w>.44,C,w>.44?m:void 0,void 0,M/Ge.stepSeconds),f.visible=!!m&&w<1,f.position.y=w*2.6,f.scale.setScalar(.8+.48*Math.sin(Math.PI*w)),x.render(n,t)}}function L3(n,t){return Array.from({length:n},(e,i)=>`<g transform="rotate(${360*i/n} 32 32)">${t}</g>`).join("")}function D3(n){return n+`<g transform="translate(64 0) scale(-1 1)">${n}</g>`}const N3={fire:`<path fill-rule="evenodd" d="M30 2C35 13 50 15 46 33Q52 29 51 23C66 44 48 58 34 60
    C47 53 50 42 40 32Q40 38 36 40C40 29 30 27 31 18C27 26 17 28 19 39Q15 37 14 33
    C10 45 16 55 26 59C0 52 4 28 19 19Q16 26 20 28C20 17 32 14 30 2Z"/>
    <path d="M30 58C9 49 28 38 29 31Q36 38 32 46Q38 44 40 39C44 49 38 55 33 58
    Q36 52 31 49Q28 52 30 58Z"/>`,wind:`<path fill-rule="evenodd" d="M3 20C2 4 55 -3 61 12C66 27 6 37 3 20Z
    M12 18C14 25 54 17 52 13C49 6 11 12 12 18Z"/>
    <path d="M9 28C25 35 55 23 58 19C55 34 20 43 9 28Z
    M16 38C29 42 46 35 51 31C47 43 25 50 16 38Z
    M23 47Q32 50 43 44C41 54 26 53 24 62C21 55 28 53 30 52Q25 51 23 47Z"/>`,storm:`<path d="M33 3H48L35 25L55 21L18 62L28 34L10 38Z"/>
    <path d="M3 31L22 11L9 29ZM61 31L40 53L54 33Z" opacity=".8"/>`,ice:L3(6,`<path d="M32 2L36 10L32 14L28 10Z"/>
    <path d="M22 12L32 18L42 12L40 18L34 22L32 28L30 22L24 18Z"/>`)+'<path fill-rule="evenodd" d="M32 22L41 27L41 37L32 42L23 37L23 27ZM32 27L28 30V34L32 37L36 34V30Z"/>',grass:D3(`<path d="M3 21Q29 23 29 45L12 29L27 48Q6 48 3 21Z"/>
    <path d="M10 47Q24 51 29 51L31 56Q19 56 10 47Z"/>`)+'<path d="M32 2Q51 21 35 32L32 13L29 32Q13 21 32 2ZM32 36L35 53L32 62L29 53Z"/>',earth:`<path fill-rule="evenodd" d="M32 3L60 34L32 61L4 34ZM32 11L11 34L32 54L53 34Z"/>
    <path d="M15 34L32 16L49 34L40 29L34 34L29 25L24 33ZM18 38L29 31L33 38L40 33L46 37L32 50Z"/>`};function nd(n){return`<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${N3[n]}</svg>`}const qc=["fire","wind","grass","ice","earth","storm"];function Hl(n,t){return Array.from({length:n},(e,i)=>`<g transform="rotate(${i*360/n})">${t(i)}</g>`).join("")}function k3(){return`<h2>Nguyên tố</h2><dl class="element-list">${qc.map(n=>`<dt data-form-icon="${n}">${nd(n)}${gn[n].name}</dt>
      <dd>${gn[n].weapon}</dd>`).join("")}</dl><p>Rê chuột lên huy hiệu để xem chỉ số. Bạn có thể đổi hệ trước khi nhấn Sẵn sàng.</p>`}function U3(n,t){const e=gn[n].name,i=t*2*Math.PI/qc.length;return`<button type="button" class="sector" data-form="${n}"
      style="left:${50+36*Math.sin(i)}%;top:${50-36*Math.cos(i)}%"
      aria-label="${e}" aria-pressed="false">
      <span class="crest">${nd(n)}</span>
    </button>`}function z3(){return`<div class="dial" role="group" aria-label="Chọn nguyên tố">
    <svg class="bezel" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="197" opacity=".28"/><circle r="190" opacity=".38" stroke-dasharray="1 4"/>
      <circle r="178" opacity=".34"/>
      ${Hl(120,n=>`<path d="M0 -177V${n%5?-174:-168}" stroke-width="${n%5?1:2}" opacity="${n%5?.35:.76}"/>`)}
      <circle r="154" stroke-width="2" opacity=".54"/>
      <circle r="144" stroke-width="11" stroke="#0a1220"/>
      <circle r="144" stroke-width="6" opacity=".43"/>
      <circle r="144" stroke-width="1.5" stroke="#ffdda4"/>
      <circle r="134" stroke-dasharray="1 3" stroke-width="2" opacity=".7"/>
      <circle r="112" opacity=".27"/>
      ${Hl(6,()=>`<g transform="rotate(30)">
        <path d="M-5 -195L0 -200L5 -195L0 -190Z" fill="#152531"/>
        <path d="M0 -190V-161M-9 -144L0 -153L9 -144L0 -135Z" stroke-width="1.2" fill="#222330"/>
        <path d="M0 -149L4 -144L0 -139L-4 -144Z" fill="#ffe9ab" stroke="none"/>
        <path d="M-23 -116Q0 -108 23 -116M0 -130V-115" opacity=".55"/>
        <circle r="2" cy="-104" fill="currentColor"/>
      </g>`)}
    </svg>
    <div class="dial-heart" aria-hidden="true">
      <svg class="compass" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
        <circle r="84" opacity=".45"/><circle r="74" stroke-dasharray="1 6"/>
        ${Hl(12,n=>`<path d="M0 -${n%3?60:90}L8 -38L0 -28L-8 -38Z" opacity="${n%3?.36:.8}"/>`)}
        <path d="M0 -32L22 0L0 32L-22 0Z" stroke-width="2"/>
        <path d="M0 -21L13 0L0 21L-13 0Z" fill="currentColor"/>
      </svg>
      <div class="insignia"></div>
    </div>
    ${qc.map(U3).join("")}
  </div>`}function F3(n,t,e=!1,i=!1){const s=I3(),r=document.createElement("section");r.className="attune",r.setAttribute("aria-label","Đồng hồ nguyên tố");const o=document.createElement("section");o.className="preview-stats",document.querySelector(".panel").prepend(o),r.innerHTML=`
    <header><small>KENEJI &nbsp; / &nbsp; ${e?"PHÒNG TẬP":i?"04 C":"03 A"}</small><h2>Chọn nguyên tố</h2></header>
    ${z3()}
    <div class="form-copy"><strong></strong><span></span></div>
    <p role="status"></p>
    <button type="button" id="ready-form" disabled>Sẵn sàng</button>`,n.append(r);const a=r.querySelector("p"),c=r.querySelector(".dial"),l=r.querySelector(".insignia"),u=r.querySelector(".form-copy strong"),h=r.querySelector(".form-copy span"),d=[...r.querySelectorAll(".sector")],f=r.querySelector("#ready-form");let p,x=performance.now();const m=window.matchMedia("(prefers-reduced-motion: reduce)");function g(){p||(u.textContent="Keneji",h.textContent="Chưa chọn nguyên tố",o.innerHTML=k3())}function M(_){const T=gn[_],w=np(_);o.innerHTML=`<h2>${T.name} · ${T.weapon}</h2>
      <dl>${Object.keys(mr).filter(v=>Nc(_,v)).map(v=>`
        <dt>${mr[v][0]}</dt><dd>${w[v].toLocaleString("vi-VN")+mr[v][4]}</dd>`).join("")}</dl>
      <p>${_==="grass"?"Trói và kéo một quái thường. Quất kiếm khí để kích nổ hạt. Tích 5 Nhựa Sống để hồi HP khi đánh trúng và cường hóa bão kiếm.":_==="earth"?"Kéo, ép, đập để hồi Giáp. Đòn thứ ba gây Rạn Nứt. Húc đẩy và làm choáng. Đổi Giáp lấy ba cú giậm, cú cuối mạnh nhất và có thể di chuyển chậm.":_==="wind"?"Bắn xuyên quái, thu lông để hất nhẹ. Lướt rồi chạm trái để gọi lốc cuốn địch.":_==="storm"?"Quật búa hồi 3 Mana mỗi địch trúng đòn. Ném búa và lao theo sét.":_==="ice"?"Móc bằng găng băng, dựng dãy băng. Giữ trái 3 giây để vào cuồng nộ.":"Gọi hai đợt mưa tên. Giữ vòng lửa tối đa 4 giây, thả để quét toàn sân."}</p>`,u.textContent=T.name+" · "+T.role,h.textContent=T.hp+" HP   /   "+(w.armor?w.armor+" Giáp":T.mana?T.mana+" Mana":`${cs} lông vũ`)+"   /   "+T.dmg+"% DMG"}for(const[_,T]of d.entries()){const w=qc[_];T.onmouseenter=T.onfocus=()=>{a.textContent=p?"":"Chọn một hệ để biến thân",p||M(w)},T.onmouseleave=T.onblur=g,T.onclick=()=>{w!==p&&(x=performance.now()),p=w,M(w),c.dataset.active=w,l.innerHTML=nd(w)+"<strong>"+gn[w].name+"</strong>";for(const v of d)v.hasAttribute("aria-pressed")&&v.setAttribute("aria-pressed",String(v===T));f.disabled=!1,f.textContent="Sẵn sàng · "+gn[w].name,a.textContent=""}}f.onclick=()=>{!p||r.hidden||(r.hidden=!0,o.hidden=!0,t(p))};function y(){p=void 0,x=performance.now(),r.hidden=!1,o.hidden=!1,delete c.dataset.active,l.replaceChildren();for(const _ of d)_.hasAttribute("aria-pressed")&&_.setAttribute("aria-pressed","false");f.disabled=!0,f.textContent="Sẵn sàng",a.textContent="Chọn một hệ để biến thân",g()}return y(),{open:y,get active(){return!r.hidden},draw(_){const T=performance.now()/1e3,w=T-x/1e3;s(_,p,m.matches?1:w,m.matches?0:T)}}}function O3(n,t,e){const i=document.querySelector(".panel"),s=document.createElement("details");s.className="test-stats",s.open=!0,s.innerHTML=`<summary>Bảng test <span></span></summary><div class="stat-list"></div>
    <button type="button" id="clear-room">Dọn quái <span>9 999 DMG</span></button><p></p>`,i.prepend(s);const r=s.querySelector("button");t?r.onclick=t:r.remove();const o=s.querySelector("div"),a=Object.keys(mr).map(_=>{const[T,w,v,b,C]=mr[_],E=document.createElement("label");E.innerHTML=`<span>${T}</span><output></output><input id="stat-${_}" type="range" aria-label="${T}"
      min="${w}" max="${v}" step="${b}">`;const S=E.querySelector("input");return S.oninput=()=>n(_,S.valueAsNumber),S.addEventListener("pointerup",()=>{M?.phase==="fighting"&&!y&&document.getElementById("arena")?.focus({preventScroll:!0})}),o.append(E),{key:_,max:v,row:E,input:S,unit:C,output:E.querySelector("output")}});if(e){const _=document.createElement("div");_.className="room-picker",_.innerHTML=`<label for="test-room">Vào thử · Giữ HP và chỉ số</label>
      <select id="test-room"></select><button type="button" id="jump-room">Vào thử</button>`;const T=_.querySelector("select");for(const w of ls){const v=Bi[w],b=w<=7||w===14||v.layout==="warehouse",C=v.layout==="varkha"?"Varkha":v.role==="boss"?"Kharvex":v.name;T.add(new Option((b?"★ ":"")+String(w).padStart(2,"0")+" · "+C,String(w)))}T.value="1",_.querySelector("button").onclick=()=>e(ls[T.selectedIndex]),o.before(_)}const c=i.querySelector(".actions");s.after(c);const l=[...i.querySelectorAll(".controls dd")],u=l.map(_=>_.textContent);u[2]="Quật búa · +3 Mana mỗi địch";const h=["Kiếm khí ×4 · Xuyên địch 8 m","Bão kiếm · 5 m · 3 giây · 30 Mana","Roi trói · 10 m · 15 Mana","Lướt + trái · Đâm 7 m, gieo hạt"],d=["Kéo, ép 3,25 m · Đập 3,9 m · +3 Giáp","Giậm 3 nhịp · Tối đa 30 Giáp","Húc 5 m · Choáng 0,75 giây","Lướt + trái · Cột đá 3,25 m đẩy lùi"],f=["Bắn một lông","Bắn quạt · Tối đa 2 giây","Thu tất cả lông","Lướt + trái · Lốc xoáy 10 m"],p=["Móc trái, phải luân phiên","Băng vực · Giữ 3 giây","Dãy băng · 13 m · Rộng ×1,5 khi cuồng nộ","Lướt + chạm trái để đập đất"],x=["Cầu lửa · Đốt và hồi Mana","Quét sân · Đốt 2 giây · 30 Mana","Mưa tên ×2 · 15 Mana","Lướt né"],m=s.querySelector("p"),g=i.querySelector(t?"#run-tip":"#training-tip");t||(s.open=!1);let M,y=!1;return(_,T)=>{if(M===_&&T===y)return;M=_,y=T;const w=_.hero;if(s.hidden=!w,c.toggleAttribute("hidden",!w),g.hidden=!w,i.querySelector(".controls").hidden=!w,i.querySelector("#controls-heading").hidden=!w,!w)return;for(let b=2;b<=5;b++)l[b].textContent=w.form==="storm"?u[b]:{wind:f,ice:p,fire:x,grass:h,earth:d}[w.form][b-2];s.querySelector("summary span").textContent=gn[w.form].name;const v=s.querySelector("#jump-room");v&&(v.disabled=_.phase==="defeat"),r.disabled=T||_.phase!=="fighting";for(const{key:b,max:C,input:E,row:S,output:A,unit:R}of a)S.hidden=!Nc(w.form,b),E.disabled=_.phase!=="fighting"&&_.phase!=="intro",E.max=String(Math.max(C,w[b])),E.value=String(w[b]),A.value=String(w[b]).replace(".",",")+R;m.textContent=t?_.collected?.length?"Đã nhận · "+_.collected.map(b=>Sh[b][1]).join(" · "):"Chỉnh trực tiếp trong lượt. Nhấn R để chọn lại hệ.":"Chỉnh chỉ số cho hệ đang tập. Đổi hệ sẽ đặt lại chỉ số."}}const B3=25,Gm=35;function ah({dashCapacity:n}){return n===3?"hammer":"thunder"}const id=[{name:"Bước sấm",benefit:"+1 lượt Dash (3 lượt)",hammerBonus:0,interval:.5},{name:"Búa sấm I",benefit:"Ném 32 · Thu 16 sát thương",hammerBonus:4,interval:.5},{name:"Búa sấm II",benefit:"Ném 34 · Thu 17 · Nhịp Dash 0,35 s",hammerBonus:6,interval:.35},{name:"Búa sấm III",benefit:"Ném 36 · Thu 18 sát thương",hammerBonus:8,interval:.35}];function _r(n,t=!1){const e=ls[ls.indexOf(n)+1];if(!e||!t&&n>=6)throw new Error("Đã tới phòng cuối");return e}function H3(n,t){return Object.freeze({room:1,...t===void 0?{}:{route:t,maxEnergy:Re.maxEnergy,thunderRank:0,combatTicks:0,kills:0},phase:"intro",reward:null,hp:rs,maxHp:rs,dashCapacity:2,choiceId:n})}function G3(n="2a",t=Math.random){const e=n==="4a"||n==="4b"||n==="4c",i=n==="3a"||e;let s;const r=()=>n!=="2a"?Math.floor(t()*8):void 0;function o(l){const u=H3(l,r());return e?Object.freeze({...u,floorZero:!0}):u}let a=o(1);function c(){const l=e?Bm:ls.slice(0,5),u=gg(t,void 0,l.length);return{...u,offer:(h,d)=>u.offer(h,l.indexOf(d)+1)}}return{status(){return a},transform(l){if(!i||a.hero||a.phase!=="intro"||!Object.hasOwn(gn,l))return!1;const u=np(l);return s=c(),a=Object.freeze({...a,hero:u,hp:u.hp,maxHp:u.hp,maxEnergy:u.mana,collected:[]}),!0},jumpToRoom(l,u=a.hp,h=a.resources){return!e||!a.hero||!ls.includes(l)||a.phase==="defeat"||!Number.isFinite(u)||u<=0||u>a.maxHp?!1:(a=Object.freeze({...a,room:l,testStart:l,hp:u,resources:h,phase:"intro",offers:void 0,choiceId:a.choiceId+1,combatTicks:0,kills:0,recoveredHp:void 0}),!0)},edit(l,u,h){if(!a.hero||!["intro","fighting"].includes(a.phase)||!Number.isFinite(h)||h<=0)return;const d=ip(a.hero,l,u),f=Math.min(d.hp,Math.max(Math.min(1,h),h+d.hp-a.maxHp));return a=Object.freeze({...a,hero:d,hp:f,maxHp:d.hp,maxEnergy:d.mana}),a},chooseGate(l,u){const{offers:h,hero:d,room:f}=a;if(a.phase!=="choice"||a.choiceId!==u||!d||!h||l!==0&&l!==1)return!1;const p=h[l],x=mg(d,p),m=a.hp+(x.hp-d.hp),g=No(a),M=g&&!a.usedSupply?Math.min(x.hp-m,Math.round(x.hp*.3)):0;return a=Object.freeze({...a,hero:x,usedSupply:a.usedSupply||g,collected:[...a.collected,p],offers:void 0,maxHp:x.hp,maxEnergy:x.mana,dashCapacity:x.dash,hp:m+M,recoveredHp:M,phase:g?"rest":"intro",room:g?f:_r(f,e)}),!0},begin(){return i&&!a.hero||a.phase!=="intro"?!1:(a=Object.freeze({...a,phase:"fighting"}),!0)},finish(l,u,h={ticks:0,kills:0},d){if(a.phase!=="fighting"||l!=="cleared"&&l!=="defeat"||!Number.isFinite(u)||u<0||u>a.maxHp)return!1;if(n!=="2a"){if(![h.ticks,h.kills].every(y=>Number.isSafeInteger(y)&&y>=0))return!1;a=Object.freeze({...a,combatTicks:a.combatTicks+h.ticks,kills:a.kills+h.kills})}const f=l==="cleared"&&u>0;if(f&&n==="2b"&&No(a)){const y=Math.min(a.maxHp-u,Math.round(a.maxHp*.3));return a=Object.freeze({...a,phase:"rest",hp:u+y,recoveredHp:y}),!0}const x=(e?Bi[a.room].exit==="end":a.room===ed(a))?"victory":"choice",m=f?x:"defeat",g=a.choiceId+(m==="choice"&&a.room>1?1:0),M=m==="choice"&&a.hero?s.offer(a.hero,a.room):void 0;return a=Object.freeze({...a,phase:m,hp:u,choiceId:g,...e&&{resources:d},...M&&{offers:M}}),!0},choose(l,u){if(i||a.phase!=="choice"||u!==a.choiceId||l!=="vitality"&&l!==ah(a)&&!(n==="2b"&&l==="mana"))return!1;const h=l==="vitality"?B3:0,d=(a.thunderRank??0)+(l===ah(a)?1:0),f=(a.maxEnergy??Re.maxEnergy)+(l==="mana"?Gm:0);return a=Object.freeze({...a,...n==="2b"?{thunderRank:d,maxEnergy:f}:{},room:_r(a.room),phase:"intro",reward:l,hp:a.hp+h,maxHp:a.maxHp+h,dashCapacity:l==="thunder"?3:a.dashCapacity}),!0},depart(){return a.phase!=="rest"?!1:(a=Object.freeze({...a,room:_r(a.room,e),phase:"intro"}),!0)},reset(){s=void 0,a=o(a.choiceId+1)}}}const Xc=3.6,V3=6*Xc,W3=2*Xc,q3=4*Xc,y0=3.1,X3=Xc/.35,ko=.13,$3=6,Y3=.2,Z3=2.4,K3=.6,Vm=.2,J3=.69,Q3=1e-9,j3=[0,.55,-.55,1.1,-1.1,1.55,-1.55],tb=1.2,Wm=60,S0=.59;function ch(n){return[...n.entities.values()].filter(t=>t.kind==="shooter")}function Gl(n){return!!n&&(ie(n)?.hp??0)>0}function Go(n,t,e,i){const s=en(n).filter(o=>!o.breakable||o.surface==="shutter"),r=vn(t,e,i,s);return{fraction:r?.fraction??1/0,obstacle:r?.obstacle}}function qm(n,t,e=ce){const{halfWidth:i,halfDepth:s}=e,r=t.x===0?1/0:(Math.sign(t.x)*i-n.x)/t.x,o=t.z===0?1/0:(Math.sign(t.z)*s-n.z)/t.z;return Math.max(0,Math.min(r,o))}function Cr(n,t,e){return{x:n.x+t.x*e,z:n.z+t.z*e}}function ts(n,t){return Math.hypot(n.x-t.x,n.z-t.z)}function oo(n,t){return Math.atan2(t.x-n.x,t.z-n.z)}function $c(n){return{x:Math.sin(n),z:Math.cos(n)}}function Vo(n,t,e,i=0){const s={kind:"shooter",id:t,position:e,facing:i,radius:.66,stunUntil:0,flashUntil:0,phase:"ready",phaseEndsAt:n.timeSeconds+.5,aimStartedAt:0,aimLength:0,shotsFired:0,lastShotAt:-1/0,stride:0,lastSeen:null,retreatStartedAt:null,flank:null};return ai(s,Wm),n.entities.set(t,s),s}function La(n,t,e,i,s){if(i.timeSeconds<(n.rootedUntil??0))return!1;const r=i.timeSeconds<(n.slowUntil??0)?y0*.55:y0,o=(i.bounds??ce).halfWidth-n.radius,a=(i.bounds??ce).halfDepth-n.radius;for(const c of j3){const l=Cr(n.position,$c(t+c),r*e),u={x:Math.max(-o,Math.min(o,l.x)),z:Math.max(-a,Math.min(a,l.z))},h=ts(n.position,u);if(!(h<.001)&&!(s&&ts(s,u)<ts(s,n.position)+h*.2)&&!vn(n.position,u,n.radius,en(i)))return n.stride+=h,n.position=u,!0}return!1}function lh(n,t){const e=$c(n.facing),i=qm(n.position,e,t.bounds),s=Cr(n.position,e,i),r=Go(t,n.position,s,ko);n.aimLength=i*Math.min(1,r.fraction)}function eb(n,t,e,i){if(t.targetId!==void 0&&t.targetId!==n.id)return;const s=Cn(t,n,e,i);if(!s)return;const r=i.state.timeSeconds;if(n.flashUntil=r+.16,ie(n)?.hp===0){i.state.entities.delete(n.id);return}s.stunSeconds>0&&(n.stunUntil=Math.max(n.stunUntil,r+s.stunSeconds),(n.phase==="aiming"||n.phase==="locked"||n.phase==="volley")&&(n.phase="ready",n.phaseEndsAt=n.stunUntil))}function nb(n,t,e,i){const s=ts(n.position,t.position);if(s>V3){n.lastSeen&&ts(n.position,n.lastSeen)>.15&&(n.facing=oo(n.position,n.lastSeen),La(n,n.facing,e,i));return}const r=Go(i,n.position,t.position,ko).obstacle;if(r){if(!n.lastSeen)return;if(n.flank?.obstacleId!==r.id||ts(n.position,n.flank.destination)<.1){const o=$c(oo(n.position,r.position)+Math.PI/2),a=(r.halfExtents?Math.hypot(r.halfExtents.x,r.halfExtents.z):r.radius)+n.radius+.45,c=Cr(r.position,o,a),l=Cr(r.position,o,-a);n.flank={obstacleId:r.id,destination:ts(c,n.lastSeen)<ts(l,n.lastSeen)?c:l}}n.facing=oo(n.position,n.flank.destination),La(n,n.facing,e,i);return}if(n.flank=null,n.lastSeen=t.position,n.facing=oo(n.position,t.position),s>q3){La(n,n.facing,e,i);return}s<W3&&(n.retreatStartedAt??=i.timeSeconds,i.timeSeconds-n.retreatStartedAt<tb&&La(n,n.facing+Math.PI,e,i,t.position))||(n.retreatStartedAt=null,n.phase="aiming",n.aimStartedAt=i.timeSeconds,n.phaseEndsAt=i.timeSeconds+K3-Vm,n.shotsFired=0,lh(n,i))}function ib(n,t,e,i,s){const r=i.timeSeconds,o=i.frost?.slow??0;n.phaseEndsAt>=r-e&&n.stunUntil<=r&&(n.phaseEndsAt+=o*e),e*=1-o;const a=r+Q3>=n.phaseEndsAt;if(n.phase==="locked"||n.phase==="volley"){if(lh(n,i),!a)return;s(n),n.lastShotAt=r,n.shotsFired+=1,n.phase=n.shotsFired===3?"recovery":"volley",n.phaseEndsAt=n.phase==="recovery"?r+Z3:n.phaseEndsAt+Y3;return}if(!(r<n.stunUntil)){if(n.phase==="aiming"){if(Go(i,n.position,t.position,ko).obstacle){n.phase="ready",n.phaseEndsAt=r;return}n.lastSeen=t.position,n.facing=oo(n.position,t.position),lh(n,i),a&&(n.phase="locked",n.phaseEndsAt+=Vm);return}a&&(n.phase="ready",nb(n,t,e,i))}}function sb(n,t,e,i,s,r){const o=X3*i,a=n.position,c=Cr(a,n.direction,o),{state:l}=r,u=qm(a,n.direction,l.bounds)/o,h=Math.min(u,Go(l,a,c,n.radius).fraction),d={x:a.x+t.position.x-e.x,z:a.z+t.position.z-e.z};Cn({id:n.id,sourceId:n.sourceId,damage:$3,impact:"light",area:{shape:"capsule",from:d,to:qn(d,c,Math.min(1,h)),radius:n.radius}},t,s,r)||h<=1?(l.entities.delete(n.id),s.delete(n.id)):(n.position=c,n.distanceTravelled+=o)}function sd(n){const t=new Map,e=new Map;let i,s=0;return{reset({state:r}){t.clear(),e.clear(),i=n(r)?.position,s=0},command(r,o){if(r.type==="attack-ended")t.delete(r.attackId);else if(r.type==="attack")for(const a of ch(o.state))eb(a,r.attack,t,o)},step(r,o){const{state:a}=o,c=n(a),l=Gl(c),u=[...a.entities.values()].filter(d=>d.kind==="projectile"&&"distanceTravelled"in d);for(const d of u)l&&Gl(n(a))?sb(d,c,i??c.position,r,e,o):(a.entities.delete(d.id),e.delete(d.id));i=c?.position;const h=ch(a);if(!l||!Gl(n(a))){for(const d of h)d.phase="ready";return}for(const d of h)ib(d,c,r,a,()=>{const f=$c(d.facing),p=Cr(d.position,f,J3);if(Go(a,d.position,p,ko).obstacle)return;const x={id:`${d.id}-shot-${++s}`,kind:"projectile",sourceId:d.id,position:p,radius:ko,direction:f,facing:d.facing,distanceTravelled:0};a.entities.set(x.id,x)})}}}function b0(n){return n.type==="attack"||n.type==="attack-ended"}function rb(n,t){let e=[],i=[];const s={entities:new Map,paused:t,aim:null,tick:0,timeSeconds:0},r={state:s,dispatch(l){(!s.paused||b0(l))&&e.push(l)},emit(l){l.type==="hit"?o(l):i.push(l)}};function o(l){for(const u of n)u.event?.(l,r)}function a(){const l=i;i=[];for(const u of l)o(u)}function c(){s.aim=null,o({type:"input-cancelled"})}return{state:r.state,dispatch(l){s.paused||r.dispatch(l)},setAim(l){s.paused||(s.aim=l)},setPaused(l){s.paused!==l&&(s.paused=l,l&&(e=e.filter(b0),c()))},discardPending(){e=[],i=[]},reset(){c(),e=[],i=[],s.entities.clear(),delete r.state.frost,s.tick=0,s.timeSeconds=0;for(const l of n)l.reset?.(r);a()},step(){if(s.paused)return;const l=Ge.stepSeconds;s.tick+=1,s.timeSeconds=s.tick*l;const u=e;e=[];for(const h of u)for(const d of n)d.command?.(h,r);for(const h of n)h.step?.(l,r);a()}}}function ob(n,t){let e,i=0;function s(r){if(n.state.paused)e=void 0,i=0;else{if(e!==void 0){const o=(r-e)/1e3;i+=Math.min(o,Ge.maxFrameSeconds)}for(e=r;i>=Ge.stepSeconds;)n.step(),i-=Ge.stepSeconds}t(),requestAnimationFrame(s)}return requestAnimationFrame(s),{resetClock(){e=void 0,i=0}}}function rd(n,t,e,i,s=1.56,r=16737880){function o(l,u,h,d,f){const p=new Np(new Fh({color:u,depthTest:!1,depthWrite:!1}));return p.name=t+" health "+l,p.renderOrder=f,p.position.y=e,p.center.y=.5-i/d,p.scale.set(h,d,1),n.add(p),p}const a=o("track",1710114,s+.12,.24,10),c=o("fill",r,s,.14,11);return{update(l){a.visible=c.visible=l>0,c.visible&&(c.scale.x=s*l,c.center.x=.5/l)},dispose(){a.material.dispose(),c.material.dispose()}}}function od(){const n=new Dt,t=new Dt;n.add(t);const e=new hs(1,18,12),i=new Fe(1,1,1),s=new zs(1,1,5),r=new Jt({color:3433578,metalness:.5,roughness:.37}),o=new Jt({color:7907492,metalness:.48,roughness:.4}),a=new Jt({color:2108215,metalness:.25,roughness:.58}),c=new Jt({color:16764258,emissive:16217888,emissiveIntensity:.45}),l=new Jt({color:3284005,roughness:.25}),u=new Jt({color:15308359,emissive:16344611,emissiveIntensity:.26}),h=new Ot({color:16757571,transparent:!0,opacity:.8,depthWrite:!1}),d=new Ot({color:16736294,transparent:!0,opacity:.33,depthWrite:!1}),f=new Ot({color:Ho,transparent:!0,opacity:.74,depthWrite:!1}),p=new Ot({color:16770427}),x=[r,o,a,c,l,u,h,d,f,p],m=new _e(.75,.84,8),g=new Rt(m,f);g.position.y=.049,g.rotation.x=-Math.PI/2;const M=new Dt;M.position.y=1.25;for(let I=0;I<3;I+=1){const L=I*Math.PI*2/3,z=new Rt(i,p);z.position.set(Math.cos(L)*.47,0,Math.sin(L)*.47),z.rotation.z=Math.PI/4,z.scale.setScalar(.13),M.add(z)}n.add(g,M);const y=rd(n,"Shooter",.85,1.22);function _(I,L,z,F,H,q,Z,k){const O=new Rt(e,L);return O.position.set(z,F,H),O.scale.set(q,Z,k),O.castShadow=!0,I.add(O),O}_(t,a,0,.42,-.12,.36,.22,.86);for(let I=0;I<4;I+=1){const L=.42-I*.05,z=.12-I*.27;_(t,o,0,.54,z,L+.016,.16,.22),_(t,r,0,.6,z,L,.19,.21)}_(t,a,0,.55,.46,.31,.21,.31),_(t,o,0,.64,.58,.27,.18,.2);const T=_(t,c,0,.79,.58,.41,.32,.34),w=_(t,l,0,1.03,.78,.155,.08,.18);w.rotation.x=.69;for(const I of[-1,1])_(t,r,I*.235,.47,.68,.07,.075,.24);const v=[-1,1].map(I=>{const L=new Dt;return L.position.set(I*.28,.56,.09),t.add(L),_(L,o,0,0,-.38,.146,.06,.58),_(L,r,0,.031,-.35,.11,.068,.46),{joint:L,side:I}}),b=[];function C(I,L,z,F,H){const q=F.clone().sub(z),Z=_(I,L,0,0,0,H,q.length()/2+.023,H);Z.position.copy(z).addScaledVector(q,.5),Z.quaternion.setFromUnitVectors(new V(0,1,0),q.normalize())}for(let I=0;I<3;I+=1)for(const L of[-1,1]){const z=new Dt;z.position.set(L*(.29-I*.035),.38,.25-I*.37);const F=new V(L*.31,.11,.17*(1-I)),H=new V(L*.53,-.35,.28*(1-I)-.09);C(z,r,new V,F,.047),C(z,a,F,H,.033),_(z,o,F.x,F.y,F.z,.054,.054,.054),t.add(z),b.push({joint:z,side:L,row:I})}const E=[-.23,0,.23].map((I,L)=>{const z=new Dt;z.position.set(I,.68,-.3-(1-Math.abs(L-1))*.33);const F=new Rt(s,u);return F.position.y=.45,F.scale.set(.13,.94,.14),F.castShadow=!0,z.add(F),t.add(z),z}),S=new Dt,A=new Rt(i,d);A.renderOrder=1,S.add(A);const R=Array.from({length:32},()=>{const I=new Rt(i,h);return I.renderOrder=2,S.add(I),I});return n.add(S),{root:n,update(I,{timeSeconds:L}){const z=I,F=ie(z),H=F&&F.maxHp>0?Math.min(1,F.hp/F.maxHp):0;y.update(H);const q=z.phase==="aiming",Z=z.phase==="locked"||z.phase==="volley",k=q?(L-z.aimStartedAt)/(z.phaseEndsAt-z.aimStartedAt):Number(Z),O=Math.max(0,1-(L-z.lastShotAt)/.14),B=L<z.stunUntil,G=L<z.flashUntil&&Jh(z),$=Qe?.matches??!1;g.visible=(z.electrifiedUntil??0)>L,M.visible=B,M.rotation.y=$?0:L*6,t.position.y=-.05*k+($?0:.025*Math.sin(L*5)),t.position.z=-.14*O,t.rotation.x=.12*O+(B&&!$?.16*Math.sin(L*32):0),r.emissive.setHex(G?10966568:0),r.emissiveIntensity=G?.85:0,c.emissiveIntensity=.46+k*1.5+O*1.1,T.scale.y=.32+.035*k,w.scale.x=.16-.115*k,w.position.y=1.03+.035*k;for(const{joint:J,side:tt}of v)J.rotation.y=-tt*(.16+.93*k),J.rotation.x=.1+k*.36;for(const{joint:J,side:tt,row:ft}of b){const ot=$?Math.PI/2:z.stride*8+(ft+(tt>0?1:0))*Math.PI;J.rotation.y=tt*(($?0:Math.sin(ot)*.23)+k*.16),J.rotation.z=tt*(Math.max(0,Math.cos(ot))*.12-O*.13)}for(const[J,tt]of E.entries()){const ft=J>=z.shotsFired?k:0;tt.rotation.x=-.89+ft*2.04,tt.rotation.z=(1-J)*(.95-ft*.84)}if(u.emissiveIntensity=.23+k*.75,S.visible=q||Z,!S.visible)return;const K=.78,nt=Math.max(0,z.aimLength-K);A.visible=Z&&nt>0,A.position.set(0,.031,K+nt/2),A.scale.set(.25,.005,nt),h.color.setHex(Z?16740419:16762475),h.opacity=Z?.96:.38+.48*k;for(const[J,tt]of R.entries()){const ft=K+J*.69,ot=Math.min(Z?.59:.34,z.aimLength-ft);tt.visible=ot>0,tt.visible&&(tt.scale.set(Z?.079:.045,.008,ot),tt.position.set(0,.047,ft+ot/2))}},dispose(){e.dispose(),i.dispose(),s.dispose(),m.dispose(),y.dispose();for(const I of x)I.dispose()}}}function ad(){const n=new Dt,t=new hs(1,12,8),e=new Ot({color:16774067}),i=new Ot({color:16736298,transparent:!0,opacity:.77,depthWrite:!1}),s=new Ot({color:16751174,transparent:!0,opacity:.58,depthWrite:!1}),r=new Rt(t,e);r.position.y=S0,r.scale.set(.115,.11,.25);const o=new Rt(t,i);o.position.copy(r.position),o.scale.set(.21,.16,.31);const a=new Rt(t,s);return a.renderOrder=1,o.renderOrder=2,r.renderOrder=3,n.add(a,o,r),{root:n,update(c,{timeSeconds:l}){const h=Math.min(.92,c.distanceTravelled);a.visible=h>0,a.position.set(0,S0,-h/2),a.scale.set(.105,.083,h/2),r.scale.x=.115+.025*Math.sin(l*38)},dispose(){t.dispose(),e.dispose(),i.dispose(),s.dispose()}}}function ab(n){const t=new Dt,e=n.breakable?[new Jt({color:9261105,roughness:.9}),new Jt({color:16297030,roughness:.8}),new Jt({color:4208432,metalness:.35,roughness:.65})]:[new Jt({color:8030864,roughness:.96}),new Jt({color:11911870,roughness:.83}),new Jt({color:4345171,metalness:.22,roughness:.75})];function i(r,o,a,c,l,u,h){const d=new Rt(new Fe(r,o,a),e[h]);return d.position.set(c,l,u),d.castShadow=d.receiveShadow=!0,t.add(d),d}const s=n.halfExtents;if(s)if(n.surface==="car"||n.surface==="train"){const r=n.surface==="train",o=s.x*2,a=s.z*2;e[0].color.setHex(r?3438725:11356971),e[1].color.setHex(r?12432528:14789209),e[2].color.setHex(1517621),i(o,.48,a,0,.53,0,0),i(o,.11,a+.03,0,.8,0,1);const c=r?o-.4:o*.62;i(c,.59,a-.16,-.13,1.11,0,2),i(c-.16,.13,a-.13,-.13,1.46,0,r?1:0).rotation.z=.024;for(const l of[-1,1]){i(.18,.2,a,l*(s.x-.1),.35,0,2),i(.09,.12,.36,s.x,.66,l*.69,1);for(const u of[-1,1])i(.71,.57,.28,u*o*.31,.32,l*(s.z-.1),2);for(let u=-1;u<=1;u++)i(.12,.61,.09,u*c*.41,1.1,l*(s.z-.1),0);if(r){i(1,.12,1.48,l*1.78,1.57,0,2);for(let u=0;u<4;u++)i(.77,.06,.08,l*1.78,1.65,u*.3-.45,0);i(.41,.22,a,l*3,1.52,0,0).rotation.z=l*.36}}}else if(n.surface==="pit"){e[0].color.setHex(1054754),e[1].color.setHex(4277577),e[2].color.setHex(7432024),i(s.x*2,.04,s.z*2,0,.025,0,0);for(const r of[-1,1]){for(let o=-4;o<=4;o++){const a=Math.sin(47*o+r);i(1.23,.19,.43,o*1.1,.09,r*(s.z-.2),o%3?1:2).rotation.set(.3,a*.23,a*.18)}i(.35,.15,s.z*2,r*4.82,.075,0,1)}}else if(n.surface==="nest"){e[0].color.setHex(2379867),e[1].color.setHex(16760141),e[1].emissive.setHex(11489799),i(1.4,.28,1.4,0,.14,0,2),i(.65,1.36,.65,0,.87,0,0),i(.85,.85,.85,0,1.44,0,1).rotation.set(.68,.35,.76);for(const r of[-1,1])i(.15,1.5,1.23,r*.5,1,0,0).rotation.z=-r*.28,i(1.3,.12,1.26,0,.55,0,1).rotation.z=r*.31}else if(n.surface==="silk"){e[1].emissive.setHex(5470082);for(const r of[-1,1]){i(10,.056,.085,0,.85+.34*r,0,1);for(let o=-2;o<=2;o++)i(2.13,.045,.05,o*2,.85,r*.03,1).rotation.z=r*.32}}else if(n.surface==="cargo"){e[0].color.setHex(6572076),e[1].color.setHex(15180876),e[2].color.setHex(2504247);const r=s.x*2,o=s.z*2;i(r,1.28,o,0,.64,0,0),i(r,.14,o,0,1.32,0,2);for(const a of[-1,1])i(.19,1.5,o+.04,a*(s.x-.31),.75,0,2),i(.09,.07,o,a*(s.x-.31),1.53,0,1),i(r,.16,.16,0,1.45,a*(s.z-.1),1);for(let a=-1;a<=1;a++)i(.55,.1,1.7,a*.73,1.42,0,1)}else if(n.surface==="shutter"){const r=2*s.x;i(r,1.04,s.z*2,0,.52,0,0),i(r,.12,s.z*2,0,1.1,0,1);for(const o of[-1,1]){i(.16,1.23,s.z*2,o*(s.x-.12),.615,0,2);for(let a=-1;a<=1;a++)i(.22,.93,.045,a*.77,.54,o*s.z,1).rotation.z=-.5}}else if(n.breakable){const r=s.x*2,o=s.z*2;for(const a of[-s.x+.12,0,s.x-.12])i(.24,.13,o,a,.065,0,2),i(.17,1.05,o*.68,a,.55,0,0);i(r,.18,o*.5,0,.37,.05,0),i(r,.2,o*.5,0,.83,-.04,1);for(const a of[-s.x*.55,s.x*.55])i(.12,.83,o*.2,a,.56,.08,0).rotation.z=-.66}else{const r=s.x*2,o=s.z*2;i(r,.24,o,0,.12,0,2),i(r*.98,1.26,o*.91,0,.87,0,0),i(r,.18,o,0,1.54,0,1);for(const a of[-.38,0,.38])i(r*.055,1.26,o,r*a,.86,0,2)}else{const r=new Rt(new Ce(n.radius,n.radius,1.2,14),e[0]);r.position.y=.6,r.castShadow=r.receiveShadow=!0,t.add(r)}return{root:t,dispose(){t.traverse(r=>{r instanceof Rt&&r.geometry.dispose()});for(const r of e)r.dispose()}}}function Yc(n){let t,e;const i=typeof n=="function"?n:()=>n;return{restore(s){for(const r of i())s.entities.has(r.id)||s.entities.set(r.id,{...r});e=Qt(s)?.position},simulation:{reset({state:s}){const r=i().filter(Lc);t=r.length?r:void 0;for(const o of i())s.entities.set(o.id,{...o});e=Qt(s)?.position},command(s,{state:r}){if(s.type!=="attack"||!t)return;const{area:o,damage:a,sourceId:c,targetId:l,id:u}=s.attack;if(c!==Qt(r)?.id||a<=0||l||u.startsWith("test-clear-"))return;const h=o.shape==="circle"?o.center:o.from,d=o.shape==="circle"?o.center:o.to;for(const f of t)Cs(h,d,o.radius,f)!==void 0&&Dc(r,f)},step(s,{state:r}){const o=Qt(r);if(o){if(!o.specialFlight&&e&&e!==o.position){const a=e,c=o.position,l=en(r),u=Pn(a,c,o.radius,l);if(u!==c){const h=Pn(u,{x:c.x,z:u.z},o.radius,l),d=Pn(u,{x:u.x,z:c.z},o.radius,l);o.position=Math.abs(h.x-u.x)>Math.abs(d.z-u.z)?h:d}}if(!o.specialFlight&&o.damageTakenMultiplier!==0&&t)for(const a of i())a.surface!=="silk"||!r.entities.has(a.id)||Cs(o.position,o.position,o.radius,a)!==void 0&&(o.webbedUntilTick=r.tick+bh.ticks);e=o.position}}},views:{obstacle:s=>ab(s)}}}const cb=new V(0,1,0);function lb(n,t){const e=new Dt,i=new Dt,s=new Dt,r=new Dt;i.add(s),e.add(i,r);const o=new Jt({color:4209993,metalness:.48,roughness:.45,flatShading:!0}),a=new Jt({color:8675927,metalness:.55,roughness:.46,flatShading:!0}),c=new Jt({color:2369073,roughness:.74}),l=new Jt({color:16156733,emissive:15092754,emissiveIntensity:.8}),u=new Ot({color:16769404}),h=new Ot({color:16754226,opacity:.36,transparent:!0,depthWrite:!1,side:fe}),d=new Ot({color:16764772,opacity:.8,transparent:!0,depthWrite:!1,side:fe}),f=new Ot({color:Ho,transparent:!0,opacity:.74,depthWrite:!1}),p=[o,a,c,l,u,h,d,f];function x(H,q,Z,k,O,B){const G=new Rt(q,Z);return G.position.set(k,O,B),G.castShadow=G.receiveShadow=Z instanceof Jt,H.add(G),G}x(i,new ni(1,0),o,0,.82,-.35).scale.set(.84,.58,1.03),x(i,new ni(1,0),c,0,.69,.38).scale.set(.67,.41,.7);const M=x(s,new Ce(.015,.26,1.33,6),u,0,1.07,1.35);M.rotation.x=.94;const y=Array.from({length:8},()=>x(e,new ni(.12),a,0,0,0)),_=[];for(const H of[-1,1]){for(let O=0;O<3;O+=1){const B=x(i,new ni(1,0),O===0?a:o,H*(.47-O*.06),1.19-O*.08,.31-O*.49);B.scale.set(.55-O*.065,.28,.55),B.rotation.z=H*-.28,x(i,new Fe(.3,.04,.09),a,B.position.x,B.position.y+.25,B.position.z).rotation.z=-.28*H}const q=new Dt;q.position.set(H*.4,.53,.73),s.add(q),_.push(q);const Z=x(q,new ni(1,0),a,0,.1,.39);x(q,new Ce(.012,.137,.83,6),u,H*.14,.25,.89).rotation.set(1.23,0,H*.23),Z.scale.set(.33,.31,.67),x(q,new hs(.12,8,6),l,H*.23,.26,.54)}const T=[-1,1].flatMap(H=>[0,1,2].map(q=>{const Z=x(e,new Ce(.13,.2,1,5),o,0,0,0),k=x(e,new Ce(.065,.13,1,5),a,0,0,0);return{side:H,row:q,upper:Z,lower:k}})),w=new V,v=new V,b=new V,C=new V;function E(H,q,Z){C.subVectors(Z,q),H.scale.y=C.length(),H.quaternion.setFromUnitVectors(cb,C.normalize()),H.position.copy(q).lerp(Z,.5)}const S=new Un;S.moveTo(-n.radius*.45,0),S.lineTo(-n.radius,-t),S.lineTo(n.radius,-t),S.lineTo(n.radius*.45,0);const A=x(e,new Oi(S),h,0,.052,0);A.rotation.x=-Math.PI/2;const R=x(e,new Fe(n.radius*2,.008,.095),d,0,.052,t),I=[-1,1].map(H=>{const q=x(e,new Fe(.075,.008,t),d,H*n.radius*.725,.053,t/2);return q.rotation.y=Math.atan2(H*n.radius*.55,t),q}),L=x(e,new _e(n.radius,n.radius+.14,36,1,Math.PI,Math.PI),d,0,.052,0);L.rotation.x=-Math.PI/2;for(let H=0;H<3;H+=1){const q=H*Math.PI*2/3;x(r,new Fe(.12,.12,.12),u,Math.sin(q)*.62,1.64,Math.cos(q)*.62).rotation.set(.36,.48,.75)}const z=x(e,new _e(n.radius+.09,n.radius+.18,8),f,0,.049,0);z.rotation.x=-Math.PI/2;const F=rd(e,"Charger",1.07,1.83,1.83,15437637);return{root:e,update(H,q){const Z=H,{kind:k,began:O}=Z.phase,B=q.timeSeconds,G=B-O,$=k==="windup",K=k==="locked",nt=$||K,J=k==="charging",tt=k==="defeated",ft=k==="approach",ot=Qe?.matches??!1;A.visible=R.visible=nt;for(const j of I)j.visible=nt;L.visible=J,h.color.setHex(K?16733744:16756289),h.opacity=K?.58:ot?.4:.27+.14*Math.sin(G*15)**2,d.color.setHex(K||J?16739138:16763492),r.visible=k==="stunned",r.rotation.y=ot?0:G*5.2,z.visible=!tt&&(Z.electrifiedUntil??0)>B;const D=ie(Z),it=D?D.hp/D.maxHp:1;F.update(tt?0:it),i.position.y=tt?-.42:nt?-.13:ft&&!ot?Math.sin(B*13)*.055:0,i.rotation.x=tt?.21:nt?.17:J?.12:k==="recovering"?-.14:0,i.rotation.z=k==="stunned"&&!ot?Math.sin(G*25)*.13*Math.exp(-G*2):0,s.rotation.x=$&&!ot?.095*Math.sin(G*23):0;for(const[j,Y]of _.entries()){const W=j===0?-1:1;Y.rotation.y=W*(nt||J?-.23:.19)}o.emissive.setHex(Z.flashUntil>B?12939079:0),y.forEach((j,Y)=>{if(j.visible=!ot&&(J||$),!j.visible)return;const W=(G*4+Y*.127)%1;j.position.set((Y%2?1:-1)*(.97+.67*W),.1+.38*Math.sin(W*Math.PI),J?-1-1.8*W:.9-W),j.scale.setScalar(1-W)}),l.emissiveIntensity=tt?.04:K||J?2.8:.85;for(const{row:j,side:Y,upper:W,lower:dt}of T){const et=B*(J?27:12)+j*Math.PI+(Y<0?Math.PI:0),rt=!ot&&(ft||J),at=rt?Math.sin(et)*(J?.52:.29):0,Mt=rt?Math.max(0,Math.cos(et))*.19:0,Tt=!ot&&$&&j===0?Math.sin(G*26)*.21:0,Ct=.56-j*.54,X=j===1?1.36:1.16;w.set(Y*.53,.64+i.position.y,Ct),v.set(Y*(tt?.86:1.02),tt?.18:.49+Mt,Ct+at*.48),b.set(Y*(tt?1.46:X),.085+Mt,Ct+(1-j)*.29+at+Tt),E(W,w,v),E(dt,v,b)}},dispose(){F.dispose(),e.traverse(H=>{H instanceof Rt&&H.geometry.dispose()});for(const H of p)H.dispose()}}}const Xm=3.6,ub=5*Xm,uh=3*Xm,hb=3.3,w0=22,db=.45,fb=.35,pb=.9,mb=1.2,gb=120,xb=20,vb=.6,Mb=.89,ri=1e-8,$m={id:"charger-1",position:{x:0,z:-5.5}},_b=[{id:"charger-barrier",kind:"obstacle",position:{x:0,z:1.9},facing:0,radius:1.67,halfExtents:{x:1.65,z:.26},breakable:!0},{id:"charger-wall",kind:"obstacle",position:{x:0,z:5.2},facing:0,radius:2.83,halfExtents:{x:2.8,z:.4},breakable:!1}],yb=Yc(_b);function wc(n,t=$m.id){const e=n.entities.get(t);return e?.kind==="charger"?e:void 0}function Uo(n,t){return Math.hypot(t.x-n.x,t.z-n.z)}function hh(n,t){Uo(n.position,t)>ri&&(n.facing=Math.atan2(t.x-n.position.x,t.z-n.position.z))}function Sb(n,t,e){return Math.abs(n.x)<=e.halfWidth-t&&Math.abs(n.z)<=e.halfDepth-t}function bb(n,t,e,i){const s=n.position,r=vn(s,t,n.radius,e);if(!r)return t;const{obstacle:o}=r,a=o.halfExtents??{x:o.radius,z:o.radius},c=n.radius+.24;let l,u=1/0;for(const h of[-1,1])for(const d of[-1,1]){const f={x:o.position.x+h*(a.x+c),z:o.position.z+d*(a.z+c)},p=Uo(s,f);if(p<.08||!Sb(f,n.radius,i)||vn(s,f,n.radius,e))continue;const x=Cs(f,t,n.radius,o)!==void 0,m=p+Uo(f,t)+(x?2*Math.min(a.x,a.z):0);m<u&&(l=f,u=m)}return l??t}function Ym(n,t,e,i,s=ce){const r=bb(n,t,e,s);hh(n,r);const o=Uo(n.position,r);if(o<=ri)return;const a=qn(n.position,r,Math.min(1,i/o));n.position=Pn(n.position,a,n.radius,e)}function zo(n,t,e,i){n.phase={kind:t,began:e,until:e+i}}function E0(n,t,e,i){const s=n.phase;if(s.kind!=="charging")return;const{state:r}=i,o=n.position,a=Math.sin(n.facing),c=Math.cos(n.facing),l=r.bounds??ce,u=l.halfWidth-n.radius,h=l.halfDepth-n.radius,d=Math.abs(a)>ri?(Math.sign(a)*u-o.x)/a:1/0,f=Math.abs(c)>ri?(Math.sign(c)*h-o.z)/c:1/0,p=Math.min(s.remaining,e),x=Math.max(0,Math.min(p,d,f)),m={x:o.x+a*x,z:o.z+c*x},g=Fo(r),M=vn(o,m,n.radius,g.filter(y=>!y.breakable));for(const y of g){if(!y.breakable)continue;const _=Cs(o,m,n.radius,y);_!==void 0&&(!M||_<M.fraction)&&r.entities.delete(y.id)}n.position=M?Pn(o,m,n.radius,[M.obstacle]):m,Cn({id:s.attackId,sourceId:n.id,damage:xb,impact:"heavy",area:{shape:"capsule",from:o,to:n.position,radius:n.radius}},t,s.hits,i),s.remaining-=x,M?zo(n,"stunned",r.timeSeconds,mb):(s.remaining<=ri||x+ri<p)&&zo(n,"recovering",r.timeSeconds,pb)}function wb(n,t,e,i){const s=n.phase,r=i.state.frost?.slow??0;"until"in s&&s.kind!=="stunned"&&(s.until+=r*e),e*=1-r;const o=i.state.timeSeconds,a=(n.rootedUntil??0)>o?0:(n.slowUntil??0)>o?vb:1;switch(s.kind){case"idle":if(o+ri<s.until)return;break;case"defeated":return;case"charging":E0(n,t,w0*a*e,i);return;case"recovering":case"stunned":o+ri>=s.until&&(n.phase={kind:"approach",began:o});return;case"locked":o+ri>=s.until&&(n.phase={kind:"charging",began:o,remaining:uh,attackId:`${n.id}:charge:${i.state.tick}`,hits:new Map},E0(n,t,w0*a*e,i));return}const c=Uo(n.position,t.position),l=Fo(i.state),u=c<=ub&&!vn(n.position,t.position,0,l.filter(h=>!h.breakable));if(u&&(n.lastSeen=t.position),s.kind==="windup"){if(!u){n.phase={kind:"approach",began:o};return}hh(n,t.position),o+ri>=s.until&&zo(n,"locked",o,fb)}else u&&c<=uh?(hh(n,t.position),zo(n,"windup",o,db)):n.lastSeen&&(s.kind==="idle"&&(n.phase={kind:"approach",began:o}),Ym(n,n.lastSeen,l,hb*a*e,i.state.bounds))}function Wo(n,{id:t,position:e,facing:i=0,startDelaySeconds:s=0},r=null){const o=n.timeSeconds,a={id:t,kind:"charger",position:e,facing:i,radius:Mb,phase:{kind:"idle",began:o,until:o+s},lastSeen:r,flashUntil:0};return ai(a,gb),n.entities.set(t,a),a}function cd(n,{spawnOnReset:t=!0}={}){let e=[];const i=new Map;return{simulation:{reset({state:s}){i.clear(),e=typeof n=="function"?n():n;const r=Qt(s);if(r&&ai(r,rs),t)for(const o of e)Wo(s,o)},command(s,r){if(s.type==="attack-ended"){i.delete(s.attackId);return}const o=Qt(r.state);if(s.type!=="attack"||s.attack.sourceId!==o?.id)return;const a=r.state.timeSeconds;for(const{id:c}of e){const l=wc(r.state,c);if(!l||s.attack.targetId!==void 0&&s.attack.targetId!==c)continue;const u=l.phase,h=u.kind==="charging"&&s.attack.delivery!=="vine"&&s.attack.delivery!=="tornado"?{...s.attack,stunSeconds:0}:s.attack,d=Cn(h,l,i,r);if(d){if(l.flashUntil=a+.16,ie(l)?.hp===0)l.phase={kind:"defeated",began:a};else if(d.stunSeconds>0){const f=Math.max(a+d.stunSeconds,u.kind==="stunned"?u.until:0);zo(l,"stunned",a,f-a)}}}},step(s,r){const o=Qt(r.state);if(!(!o||ie(o)?.hp===0))for(const{id:a}of e){const c=wc(r.state,a);c&&wb(c,o,s,r)}}},views:{charger:s=>lb(s,uh)}}}const Eb=cd([$m]),Zm="gai-nhan",Vl={x:1.12,z:.43},Tb=[{id:"shooter-cover",kind:"obstacle",position:{x:1.55,z:-3.1},facing:0,breakable:!1,halfExtents:Vl,radius:Math.hypot(Vl.x,Vl.z)}],Ab=Yc(Tb);function Rb(n,t=Zm){return ch(n).find(e=>e.id===t)}function ld(n){return[...n.entities.values()].some(t=>t.kind==="projectile"&&"distanceTravelled"in t)}const Wl=sd(Qt),Cb={simulation:{reset(n){const t=Qt(n.state);t&&ai(t,rs),Vo(n.state,Zm,{x:0,z:-8.5}),Wl.reset?.(n)},command:Wl.command,step:Wl.step},views:{shooter:od,projectile:ad}},Pb="arena-1b",rr={x:.7,z:.7},Ib=[{id:"arena-barrier",kind:"obstacle",position:{x:0,z:1.9},facing:0,radius:1.67,halfExtents:{x:1.65,z:.26},breakable:!0},{id:"arena-wall",kind:"obstacle",position:{x:0,z:5.2},facing:0,radius:2.83,halfExtents:{x:2.8,z:.4},breakable:!1},{id:"arena-pillar-left",kind:"obstacle",position:{x:-5,z:-1},facing:0,radius:Math.hypot(rr.x,rr.z),halfExtents:rr,breakable:!1},{id:"arena-pillar-right",kind:"obstacle",position:{x:5,z:-1},facing:0,radius:Math.hypot(rr.x,rr.z),halfExtents:rr,breakable:!1}],ql={x:0,z:0},hr=[{title:"Húc Giáp",brief:"Húc Giáp đứng phía trên, rào gỗ và tường bê tông ở sau lưng bạn, hai bên còn đường né. Dùng Dash Strike khi nó lấy đà, hoặc né ngang khi vệt chuyển đỏ để nó phá rào và đâm tường.",tip:"Vệt vàng còn xoay theo bạn. Khi vệt chuyển đỏ, né ngang để Húc Giáp phá rào rồi choáng ở tường bê tông.",playerStart:ql,chargers:[{id:"arena-charger-1",position:{x:0,z:-5.5}}],shooters:[]},{title:"Gai Nhãn",brief:"Gai Nhãn đứng lệch về góc trái, trụ bê tông bên trái có thể chặn đạn. Đi ngang khi vệt ngắm chuyển đỏ, đợi cả ba viên bay qua rồi áp sát trong 2,4 giây hồi thế.",tip:"Ba viên bay cùng một hướng. Đi ngang hoặc nấp sau trụ bê tông, rồi áp sát sau viên thứ ba.",playerStart:ql,chargers:[],shooters:[{id:"arena-shooter-2",position:{x:-9.5,z:-7},firstAimSeconds:.5}]},{title:"Húc Giáp và Gai Nhãn",brief:"Húc Giáp phía trước, Gai Nhãn ở góc chéo bên phải. Phát bắn đầu đến khoảng 0,5 giây sau cú húc đầu. Giữ một lượt Dash cho cú húc, đi ngang tránh loạt đạn, hoặc lao theo búa qua nhóm quái.",tip:"Giữ một lượt Dash cho cú húc. Dụ Húc Giáp vào tường hoặc trụ, rồi ném búa về phía Gai Nhãn.",playerStart:ql,chargers:[{id:"arena-charger-3",position:{x:0,z:-5.5}}],shooters:[{id:"arena-shooter-3",position:{x:9.5,z:-7.5},firstAimSeconds:.7}]}],Lb=new Set(["charger","shooter","projectile","hammer","electric-field","special-landing"]);function Db(n){const t=Number(n);return Number.isInteger(t)&&t>=1&&t<=hr.length?t-1:0}function Nb(n=0){const t=Yc(Ib),e=cd(hr.flatMap(f=>f.chargers),{spawnOnReset:!1}),i=sd(Qt),s={simulation:i,views:{shooter:od,projectile:ad}};let r,o=n,a="intro",c=[],l={hp:0,energy:0};function u(f,p){const{state:x}=f;for(const _ of[...x.entities.values()])Lb.has(_.kind)&&x.entities.delete(_.id);const m=Qt(x),g=ie(m);if(!m||!g)return;const M=hr[p];m.position=M.playerStart,m.facing=Math.PI,m.specialFlight=null,m.staggerUntilTick=0,m.primaryPressedTick=null,m.primaryHeld=!1,m.electrifiedUntil=0,m.slowUntil=0;const{dash:y}=m;m.nextThrowTick=0,y.endTick=null,y.lastStartTick=-1/0,y.blocked=!1,y.readyTicks=y.readyTicks.map(()=>0),t.restore(x),xo.simulation?.reset?.(f),e.simulation?.reset?.(f),i.reset?.(f),c=[];for(const _ of M.chargers)c.push(Wo(x,_,M.playerStart));for(const{id:_,position:T,firstAimSeconds:w}of M.shooters){const v=Math.atan2(M.playerStart.x-T.x,M.playerStart.z-T.z),b=Vo(x,_,T,v);b.phaseEndsAt=x.timeSeconds+w,b.lastSeen=M.playerStart,c.push(b)}o=p,a="intro",l={hp:g.hp,energy:m.energy}}function h(f){return c.every(p=>(ie(p)?.hp??0)===0)&&!ld(f)}return{modules:{obstacles:t,chargers:e,shooters:s,waves:{simulation:{reset(f){r=f,Nm(f.state,Pb),u(f,n)},step(f,{state:p}){if(a!=="fighting")return;const x=Qt(p);if(!x)return;if(ie(x)?.hp===0){a="defeat";return}x.dash.endTick===null&&!Ur(x,p.tick)&&!Vc(p)&&h(p)&&(a=o===hr.length-1?"victory":"cleared")}}}},status(){return{wave:o+1,waveCount:hr.length,phase:a,spec:hr[o],enemies:c,startEnergy:l.energy,startHp:l.hp}},begin(){a==="intro"&&(a="fighting")},advance(){a==="cleared"&&r&&u(r,o+1)},replay(){if(!r||a==="intro")return;const f=Qt(r.state),p=ie(f);!f||!p||(p.hp=l.hp,f.energy=l.energy,u(r,o))}}}function kb(n){const t=n,e=new Dt,i=Qh(),s=Yh("storm");for(const o of[-1,1])s.add(14,.93,(a,c)=>{const l=Math.sin(Math.PI*a);return[o*(.16+l*.24+l*c*.165),1.12-a*.28,-a*(o>0?3.1:2.25)]});const r=new Rt(s.finish(),new Ot({vertexColors:!0,side:fe,transparent:!0,depthWrite:!1}));return r.name="Mijonia trail",e.add(i.root,r),{root:e,update(o,{timeSeconds:a}){const c=t.phase==="grounded",l=a-t.phaseStartedAt;r.visible=!c&&!Qe?.matches,r.scale.z=Math.min(1,l*9),i.root.position.y=c?.29:1.12,i.root.rotation.x=c?-Math.PI/2:-Math.PI/2+l*16},dispose(){r.geometry.dispose(),r.material.dispose(),i.dispose()}}}function Ub(n){const t=n,e=new Dt,i=kr(e,"electric-perimeter"),s=new Ui(t.radius,64),r=new _e(t.radius-.08,t.radius,64),o=new _e(t.radius-.08,t.radius,64),a=new Ot({color:16758272,transparent:!0,depthWrite:!1}),c=new Ot({color:Nr,transparent:!0,depthWrite:!1}),l=new Ot({color:16772983,transparent:!0,depthWrite:!1}),u=new Rt(o,l),h=[new Rt(s,a),new Rt(r,c),u];for(const[d,f]of h.entries())f.rotation.x=-Math.PI/2,f.position.y=.014+d*.003,e.add(f);return{root:e,update(d,{timeSeconds:f}){const p=f-t.createdAt,x=Math.min(1,(t.expiresAt-f)/.45),m=Qe?.matches??!1,g=m?.62:p*2%1;i.field(m?0:p,t.radius,x),a.opacity=.17*x,c.opacity=.33*x,l.opacity=.32*(1-g)*x,u.scale.set(.2+g*.8,.2+g*.8,1)},dispose(){i.dispose();for(const d of[s,r,o])d.dispose();for(const d of[a,c,l])d.dispose()}}}const zb=Math.round(1/Ge.stepSeconds),Fb=8,Ob=17,Bb=15,Hb=28,Gb=14,T0=.34,Vb=2.2,Wb=Math.round(3/Ge.stepSeconds),qb=.35,Xb=new Set(["target","charger","shooter","boss","rift"]);function $b(n,t,{state:e}){const i=e.bounds??ce,s=Math.max(-i.halfWidth,Math.min(i.halfWidth,t.x))-n.position.x,r=Math.max(-i.halfDepth,Math.min(i.halfDepth,t.z))-n.position.z,o=Math.hypot(s,r);if(!Number.isFinite(o)||o<.001)return;const a=Math.min(1,Fb/o),c=en(e).filter(h=>!h.breakable),l={x:n.position.x+s*a,z:n.position.z+r*a},u={id:rp,kind:"hammer",position:n.position,facing:Math.atan2(s,r),radius:T0,throwId:`mjolnir-${e.tick}`,landingPoint:Pn(n.position,l,T0,c),phase:"outbound",phaseStartedAt:e.timeSeconds};e.entities.set(u.id,u)}function Km(n,t,e){n.phase=t,n.phaseStartedAt=e}function Yb(n,t){const e={id:`${n.throwId}-field`,kind:"electric-field",position:n.position,radius:Vb,facing:0,createdAt:t.timeSeconds,expiresAt:(t.tick+Wb)*Ge.stepSeconds,contacts:new Map};return t.entities.set(e.id,e),e}function Zb(n,t,e,i){if(n.phase==="grounded")return!1;const s=n.phase==="outbound",r=s?n.landingPoint:t.position,o=n.position,a=r.x-o.x,c=r.z-o.z,l=Math.hypot(a,c),u=(s?Ob:Bb)*e,h=l<=u,d=`${n.throwId}-${n.phase}`;if(l>0){const f=h?r:{x:o.x+a/l*u,z:o.z+c/l*u};n.position=f,n.facing=Math.atan2(a,c),i.dispatch({type:"attack",attack:{id:d,sourceId:t.id,area:{shape:"capsule",from:o,to:f,radius:n.radius},damage:Xn(t.hero,s?Hb+t.hammerBonus:Gb+t.hammerBonus/2),impact:"light",delivery:"thrown-hammer"}})}return h?(i.dispatch({type:"attack-ended",attackId:d}),s?(Km(n,"grounded",i.state.timeSeconds),!0):(t.nextThrowTick=ui(t,i.state.tick,zb),i.state.entities.delete(n.id),!1)):!1}function Kb(n,t,e,i){const{state:s}=i,r={shape:"circle",center:n.position,radius:n.radius},o=Math.min((s.tick+1)*e,n.expiresAt);for(const a of s.entities.values()){if(!Xb.has(a.kind))continue;const c=n.contacts.get(a.id);if(c==="exited")continue;const l=ie(a);if(!l||l.hp<=0||!In(r,a)){c==="inside"&&n.contacts.set(a.id,"exited");continue}if(a.slowUntil=Math.max(a.slowUntil??0,o),c==="inside")continue;n.contacts.set(a.id,"inside");const h=wc(s,a.id)?.phase.kind==="charging"||a.kind==="rift"&&a.strike?.armored||a.kind==="boss"&&!Bo(s)?.pose.interruptible?0:qb,d=`${n.id}-${a.id}`;i.dispatch({type:"attack",attack:{id:d,sourceId:t.id,targetId:a.id,area:{shape:"circle",center:a.position,radius:0},damage:0,impact:"light",stunSeconds:h}}),i.dispatch({type:"attack-ended",attackId:d})}}const Ka={simulation:{command(n,t){if(n.type!=="secondary")return;const{state:e}=t,i=Qt(e);if(!i||i.hero&&i.hero.form!=="storm")return;const s=cu(e);s?.phase==="grounded"?Km(s,"returning",e.timeSeconds):!s&&e.tick>=i.nextThrowTick&&n.aim&&!Vc(e)&&i.primaryPressedTick===null&&!Ur(i,e.tick)&&e.tick>=i.staggerUntilTick&&$b(i,n.aim,t)},step(n,t){const{state:e}=t;let i=bg(e);i&&e.timeSeconds>=i.expiresAt&&(e.entities.delete(i.id),i=void 0);const s=Qt(e);if(!s)return;const r=cu(e);r&&Zb(r,s,n,t)&&!i&&(i=Yb(r,e)),i&&Kb(i,s,n,t)}},views:{hammer:kb,"electric-field":Ub}},Jb=5600,ud="kharvex",hd={hunt:["Áp sát",0],pounce:["Vồ mồi",.9],first:["Song liềm I",.6],second:["Song liềm II",.55],side:["Đảo sườn",.35],hook:["Móc sườn",.6],chop:["Bổ dọc",.85],recover:["Hở sườn",1.4],stuck:["Kẹt càng",3.6]};function Ec(n){return n.entities.get(ud)}function Qb(n){return n<=35?3:n<=70?2:1}function jb(n){const t={x:0,z:-8},e={kind:"boss",id:ud,position:t,start:t,end:t,radius:1.08,facing:0,stage:"hunt",phase:1,elapsed:0,side:1};return ai(e,Jb),n.entities.set(e.id,e),e}function Jm(n){return Math.min(1,n.elapsed/(hd[n.stage][1]||1))}const dr=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function Xl(n,t,e){return{x:n.x+Math.sin(t)*e,z:n.z+Math.cos(t)*e}}function $l(n,t){const{halfWidth:e,halfDepth:i}=es;return{x:Math.max(t-e,Math.min(e-t,n.x)),z:Math.max(t-i,Math.min(i-t,n.z))}}function tw(n,t){const e=n.area;if(!e)return!1;if(e.shape==="lane"&&e.landing)return dr(n.end,t.position)<=e.width/2+t.radius;const i=t.position.x-n.start.x,s=t.position.z-n.start.z,r=n.facing+(e.shape==="arc"?e.angle:0),o=Math.abs(i*Math.cos(r)-s*Math.sin(r)),a=s*Math.cos(r)+i*Math.sin(r);if(e.shape==="lane")return Math.hypot(Math.max(0,o-e.width/2),Math.max(0,-a,a-e.length))<=t.radius;const c=Math.max(0,Math.atan2(o,a)-e.spread),l=Math.hypot(o,a),u=Math.max(0,Math.min(e.length,l*Math.cos(c)));return Math.hypot(l*Math.sin(c),l*Math.cos(c)-u)<=t.radius}function ew(n){const t=new Map;let e=[],i=0,s=-1;function r(l,u){l.stage=u,l.elapsed=0,l.area=void 0,l.start=l.end=l.position}function o(l,u,h){const d=e.shift(),f=u.position,p=dr(l.position,f),x=Math.atan2(f.x-l.position.x,f.z-l.position.z);if(!d||(d==="first"||d==="second"||d==="hook"||d==="chop")&&p>(d==="chop"?4:d==="hook"?3.6:3)+u.radius)return e=[],r(l,"recover");if(r(l,d),d==="side"){const m=Math.sin(x-l.facing);l.side=Math.abs(m)>.05?Math.sign(m):-s;const g=Xl(l.position,l.facing+l.side*Math.PI/2,3);if(dr(g,$l(g,l.radius))>1e-6||vn(l.position,g,l.radius,en(h)))return e.shift(),o(l,u,h);l.end=g;return}d!=="second"&&(l.facing=x),d==="pounce"?(l.end=$l(Xl(l.position,x,Math.max(0,p-1.1)),l.radius),dr(l.start,l.end)>1e-6&&(l.facing=Math.atan2(l.end.x-l.start.x,l.end.z-l.start.z)),l.area={shape:"lane",length:dr(l.start,l.end),width:2.6,landing:!0}):d==="chop"?l.area={shape:"lane",length:4,width:1.8,landing:!1}:(l.side=d==="hook"||d==="second"?-l.side:s,l.area=d==="hook"?{shape:"arc",angle:0,spread:.43,length:3.6}:{shape:"arc",angle:.52*l.side,spread:.92,length:3})}function a(l,u,h,d){const f=ie(l);l.phase=Qb(100*f.hp/f.maxHp);const p=dr(l.position,u.position),x=Math.atan2(u.position.x-l.position.x,u.position.z-l.position.z),m=Math.sin(x-l.facing);if(l.facing=x,p>(l.phase===2?2.85:9)){const g=d.timeSeconds<(l.slowUntil??0)?.73:1;l.position=$l(Xl(l.position,x,h*8.4*g),l.radius);return}s=Math.abs(m)>.12?Math.sign(m):-s,e=["first","second"],(l.phase===3||l.phase===1&&p>3)&&e.unshift("pounce"),l.phase>=2&&e.push("side","hook"),l.phase===3&&e.push("first","second"),l.phase>1||i>=2?e.push("chop"):i++,o(l,u,d)}function c(l,u,h){if(!l.area||(l.impact={area:l.area,facing:l.facing,start:l.start,age:0},!tw(l,u)))return;const d=l.stage==="chop";Cn({id:"kharvex-"+h.state.tick,sourceId:l.id,targetId:u.id,area:{shape:"circle",center:l.start,radius:l.area.length+1.3},damage:d?20:8,impact:d?"heavy":"light"},u,new Map,h)}return{reset(){e=[],i=0,s=-1,t.clear()},command(l,u){if(l.type==="attack-ended"&&t.delete(l.attackId),l.type!=="attack")return;const h=Ec(u.state);!h||l.attack.targetId&&l.attack.targetId!==h.id||Cn({...l.attack,stunSeconds:0},h,t,u)},step(l,u){const{state:h}=u,d=Ec(h);if(!d||!ie(d)?.hp)return;const f=n(h);if(!f)return;const p=l*(1-(h.frost?.slow??0));if(d.impact&&(d.impact.age+=p,d.impact.age>=.19&&(d.impact=void 0)),d.stage==="hunt")return a(d,f,p,h);d.elapsed+=p;const x=Jm(d);if((d.stage==="side"||d.stage==="pounce")&&(d.position=qn(d.start,d.end,d.stage==="side"?x:Math.max(0,5*x-4))),!(x<1-1e-8)){if(d.stage==="recover"||d.stage==="stuck")return r(d,"hunt");if(c(d,f,u),d.stage==="chop")return i=0,r(d,"stuck");o(d,f,h)}}}}const nw=new V(0,1,0);function Gn(n,t=0,e=0,i=0){const s=new Dt;return n.add(s),s.position.set(t,e,i),s}function iw(){const n=new Dt;n.name="Kharvex · Đao Dực";const t=Gn(n),e=new Jt({color:1384500,metalness:.3}),i=new Jt({color:1541244,flatShading:!0}),s=new Jt({color:4577466,flatShading:!0}),r=new Jt({color:16360774,flatShading:!0}),o=(C,E=1)=>new Ot({color:C,transparent:E<1,opacity:E,side:fe,depthWrite:E===1}),a=o(16775855),c=o(16747060),l=new Ln,u=new zs(1,1,5),h=new Ce(.67,1,1,6);function d(C,E,S,A=0,R=0,I=0){const L=new Rt(E,S);return L.position.set(A,R,I),L.castShadow=S instanceof Jt,C.add(L),L}function f(C,E,S,A){const R=d(C,l,E,...S);return R.scale.set(...A),R}function p(C,E,S,A,R,I=!1){const L=new V(...A).sub(new V(...S)),z=d(C,I?u:h,E);return z.position.set(...S).addScaledVector(L,.5),z.scale.set(R,L.length(),R),z.quaternion.setFromUnitVectors(nw,L.normalize()),z}f(t,e,[0,1.43,-.1],[1.08,.88,1.44]);for(let C=0;C<4;C++)f(t,C===3?r:i,[0,1.6-C*.19,-.6-C*.49],[.96-.14*C,.69-.08*C,.95]),f(t,s,[0,2.19-C*.26,-.62-C*.49],[.19,.17,.49]);f(t,i,[0,1.97,.2],[1.19,.93,.98]);const x=Gn(t,0,2.6,.65);f(x,e,[0,0,.14],[.91,.58,.83]),f(x,s,[0,.29,.1],[.98,.42,.86]),f(x,r,[0,.58,.12],[.23,.28,.82]),p(x,i,[0,.05,.52],[0,-.34,1.17],.36,!0);function m(C,E){const S=new Un;return C.forEach(([A,R],I)=>I?S.lineTo(A,R):S.moveTo(A,R)),new Ir(S,{depth:E,bevelThickness:.026,bevelSize:.026,bevelSegments:1})}const g=m([[0,0],[.3,.4],[.37,1.14],[.07,1.81],[-.68,2.32],[-.22,1.59],[-.16,1.1],[-.34,1.24],[-.19,.66],[-.3,.76]],.18),M=m([[.04,.1],[.24,.48],[.29,1.12],[.03,1.74],[-.54,2.19],[-.13,1.6],[.01,1.05]],.02),y=[-1,1].map(C=>{const E=Gn(t);E.scale.x=C;const S=Gn(x);S.scale.x=C,f(S,c,[.57,.13,.46],[.42,.27,.32]),f(S,a,[.53,.19,.64],[.28,.16,.2]).rotation.z=.46,p(S,e,[.25,.36,.13],[.92,1.02,-.83],.07),p(S,r,[.92,1.02,-.83],[1.38,1.4,-1.51],.105,!0),p(S,r,[.41,-.19,.58],[.2,-.46,1.1],.14,!0);const A=[-1,0,1].map(q=>{const Z=Gn(E,.37,1.03,q*.63),k=[1.07,.24,q*.52];return p(Z,e,[0,0,0],k,.18),f(Z,i,k,[.32,.35,.45]),p(Z,s,k,[1.45,.61,q*.81],.16,!0),p(Z,e,k,[1.61,-1.04,q*.95],.2,!0),Z}),R=Gn(E,.59,2.11,-.36),I=o(15173682,.74);for(const q of[0,1]){const Z=Gn(R);Z.rotation.y=-.28*q;const k=[.46,.58,-3.65+q*.86];f(Z,I,[.22,.33,k[2]/2],[.56,.11,-k[2]/2]).rotation.x=.16,p(Z,r,[0,0,0],k,.071),p(Z,e,[.68,.33,-1.32],k,.067,!0);for(let O=1;O<4;O++)p(Z,r,[.12*O,.13*O,k[2]*O/5],[.53,.15*O,k[2]*(O+1)/5],.032,!0)}const L=Gn(E,.92,2.05,.19);f(L,e,[0,0,0],[.65,.68,.65]),f(L,c,[.05,.25,.05],[.47,.54,.46]),p(L,i,[.21,.09,0],[1.16,.81,-.92],.39,!0);const z=Gn(L);p(z,i,[0,0,0],[1.08,-.51,.88],.39),f(z,r,[1.08,-.51,.88],[.34,.39,.39]);const F=Gn(z,1.08,-.51,.88),H=o(8256227);d(F,g,e,0,0,-.09);for(const q of[-.133,.109])d(F,M,H,0,0,q);return{sign:C,legs:A,wing:R,arm:z,blade:F,hot:H,amber:I}}),_=new Ui(1,48),T=d(n,_,o(264720,.55),0,.046,0);T.rotation.x=-Math.PI/2,T.scale.set(1.64,1.28,1);function w(C){const E=Gn(n),S=o(C?16764781:16727333,.3),A=o(C?16775882:16751687,.96),R=d(E,new _e(.93,1,48),A,0,.014,0);R.rotation.x=-Math.PI/2;const I=o(16729124,.44),L=d(E,_,I);L.rotation.x=-Math.PI/2;const z=(k,O)=>{const B=new ue,G=new Xt(new Float32Array(198),3);B.setAttribute("position",G);const $=[];for(let nt=0;nt<64;nt+=2)$.push(nt,nt+1,nt+2,nt+2,nt+1,nt+3);B.setIndex($);const K=d(E,B,k,0,O?.013:0,0);return K.frustumCulled=!1,(nt,J)=>{for(let tt=0;tt<=32;tt++){const ft=tt/16-1,ot=nt.length*J,D=O?Math.max(0,ot-.095):0;if(nt.shape==="arc"){const it=nt.angle+ft*nt.spread;G.setXYZ(tt*2,Math.sin(it)*D,0,Math.cos(it)*D),G.setXYZ(tt*2+1,Math.sin(it)*ot,0,Math.cos(it)*ot)}else G.setXYZ(tt*2,ft*nt.width/2,0,D),G.setXYZ(tt*2+1,ft*nt.width/2,0,ot)}G.needsUpdate=!0}},F=z(S,!1),H=z(A,!0),q=z(A,!0),Z=[-1,1].map(()=>d(E,h,A));return(k,O,B,G=k.start,$=k.facing)=>{if(E.visible=!!B,!B)return;const K=G.x-k.position.x,nt=G.z-k.position.z;E.position.set(K*Math.cos(k.facing)-nt*Math.sin(k.facing),C?.14:.084,nt*Math.cos(k.facing)+K*Math.sin(k.facing)),E.rotation.y=$-k.facing;const J=B.shape==="lane"&&B.landing;R.visible=L.visible=J,J&&(I.opacity=C?O*.55:.36+.27*O,R.position.z=L.position.z=B.length,R.scale.setScalar(B.width/2),L.scale.setScalar(B.width/2)),S.opacity=C?.57*O:J?.08:.26+.19*O,A.opacity=C?O:.95,C||A.color.setHex(O>.78?16774335:16746818),F(B,1),H(B,1),q(B,O),Z.forEach((tt,ft)=>{const ot=ft*2-1,D=B.shape==="arc"?B.angle+ot*B.spread:0;tt.rotation.set(Math.PI/2,D,0,"YXZ"),tt.scale.set(.042,B.length,.042),tt.position.set(B.shape==="lane"?B.width*ot/2:Math.sin(D)*B.length/2,.02,Math.cos(D)*B.length/2)})}}const v=w(!1),b=w(!0);return{root:n,update(C,E){const S=C,A=Jm(S),R=Qe?.matches,I=S.stage,L=I==="pounce",z=I==="side",F=I==="chop",H=I==="stuck",q=I==="first"||I==="second"||I==="hook",Z=H||I==="recover",k=R?0:Math.sin(E.timeSeconds*4),O=z?.58*Math.sin(A*Math.PI):L&&A>.8?Math.sin((A-.8)*5*Math.PI):0;t.position.y=O+.035*k,t.rotation.x=H?.34:L?.25*Math.min(1,A*2):F?-.13:0,x.rotation.x=L?.42*A:Z?.22:-.09,c.color.setHex(Z?10616810:S.phase===3?16727840:16749863);for(const{sign:B,arm:G,blade:$,wing:K,hot:nt,legs:J,amber:tt}of y){const ft=F||q&&B===S.side,ot=ft?Math.max(0,(A-.79)/.21)**2:0,D=z&&S.side===B;tt.color.setHex(D?16772476:15173682),K.rotation.y=D?-1.37:Z?-.2:-.49-.09*S.phase-k*.056,K.rotation.x=D?.24:-.26,nt.color.setHex(ft?A>.78?16777150:16742709:H?5611160:9371631),G.rotation.y=F?-.98:H?-1.06:ft?.18:-.17,G.rotation.x=ft?-.45-.28*A:H?.22:.18,$.rotation.x=ft?.5-.36*A:H?2.47:L?2.1:1.41,G.rotation.x+=ot*1.04,ft&&!F&&(G.rotation.y-=1.3*ot),$.rotation.x+=ot*1.64,$.rotation.z=F?.27:ft?-.39:.22,J.forEach((it,j)=>{it.rotation.z=L?.2*A:0,it.rotation.y=I==="hunt"&&!R?.27*Math.sin(E.timeSeconds*20+j*3+B):0})}v(S,A,S.area),b(S,1-(S.impact?.age??0)/.19,S.impact?.area,S.impact?.start,S.impact?.facing)},dispose(){const C=new Set;n.traverse(E=>{E instanceof Rt&&(C.add(E.geometry),C.add(E.material))}),C.forEach(E=>E.dispose())}}}function sw(n){const t=n,e=new Dt,i=new Dt,s=new Dt;e.add(i,s);const r=t.species==="warden",o=t.species==="spore",a=t.species==="shield",c=t.species==="miner",l=t.species==="scythe";l&&i.scale.setScalar(1.21);const u=l?2644308:a?4290189:c?13328411:r?1664646:o?7681708:12071473,h=new Jt({color:u,roughness:.45,metalness:.3}),d=new Jt({color:3155769}),f=new Ot({color:a?6680575:o?11272084:16767869}),p=new hs(1,8,5),x=new zs(1,1,5);function m(B,G,$,K,nt,J,tt=1,ft=1,ot=1){const D=new Rt(G,$);return D.position.set(K,nt,J),D.scale.set(tt,ft,ot),D.castShadow=B===i,B.add(D),D}m(i,p,d,0,.42,0,.34,.25,.65),m(i,p,h,0,.57,-.12,.4,.25,.52),m(i,p,f,0,.55,.48,.23,.08,.12);const g=t.species==="reaper",M=[],y=[],_=[],T=a?new Dt:null,w=a?new Jt({color:11785184,metalness:.55,roughness:.28}):null;if(T&&w){i.add(T);const B=new Fe(1,1,1);m(i,p,h,0,.77,-.13,.57,.48,.56);for(const $ of[-1,0,1]){const K=new Dt;K.position.set($*.49,0,-Math.abs($)*.18),K.rotation.y=$*.72,T.add(K),$&&(M.push({slab:K,side:$}),m(i,p,w,$*.4,.85,-.21,.23,.23,.59)),m(K,B,w,0,0,0,.56,$?.96:1.28,.18),m(K,B,h,0,0,.095,.46,$?.85:1.14,.06),m(K,B,f,0,.34,.14,.52,.08,.04)}m(T,new Ln(.21),f,0,0,.15,1,1.4,.7);const G=new _e(1.01,1.07,24,1,-5*Math.PI/6,2*Math.PI/3);m(i,G,f,0,.06,0).rotation.x=-Math.PI/2}const v=c?new Dt:null;if(v){s.add(v);for(const $ of[-1,1]){const K=m(i,p,h,$*.56,.74,-.32,.36,.4,.38);m(K,p,f,0,.78,0,.63,.28,.63),y.push(K)}const B=new Ce(1,1,1,8),G=new Dt;G.position.set(0,.96,-.05),G.rotation.x=.5,i.add(G),m(G,B,h,0,0,0,.42,.8,.42),m(G,B,d,0,.4,0,.47,.18,.47),m(G,B,f,0,.5,0,.31,.03,.31),m(G,B,d,0,.52,0,.24,.03,.24),m(v,B,d,0,0,0,.37,.23,.37),m(v,B,h,0,.12,0,.29,.1,.29),m(v,p,f,0,.19,0,.16,.16,.16)}const b=o?new Dt:null;if(b){i.add(b),m(b,p,d,0,.98,0,1.01,.24,1.01),m(b,p,h,0,1.14,0,1.08,.41,1.08),m(i,p,h,0,.82,0,.73,.74,.73);for(let B=0;B<7;B++){const G=B*Math.PI*2/7;m(b,p,f,Math.sin(G)*.71,1.42,Math.cos(G)*.71,.18,.2,.18)}m(i,x,f,0,1.54,0,.3,.58,.3)}if(r){i.scale.setScalar(1.85);for(let B=0;B<3;B++){const G=.26+B*.16,$=m(i,new _e(G-.058,G,12),f,0,1.22-B*.07,-.08);$.rotation.x=-Math.PI/2,_.push($)}for(const B of[-1,1]){const G=m(i,p,h,B*.44,.69,.13,.32,.47,.59);G.rotation.z=B*.4,m(i,x,f,B*.52,1.18,.18,.17,.66,.21).rotation.z=-B*.39}for(let B=-1;B<=1;B++)m(i,x,f,B*.2,.98,-.26,.09,.42,.12).rotation.x=-.63}const C=[],E=[];for(const B of[-1,1]){for(const $ of[-.35,0,.35]){const K=new Dt;K.name="Khớp chân",K.position.set(B*.24,.37,$),i.add(K);const nt=m(K,p,h,B*.17,.058,0,.23,.1,.11);nt.rotation.z=B*.37;const J=m(K,x,d,B*.43,-.12,0,.093,.55,.096);J.rotation.z=B*3.54,g&&(K.scale.set(1.53,1.3,1.4),K.position.y+=.12),C.push({hip:K,side:B,offset:($===0?Math.PI:0)+(B>0?Math.PI:0)})}if(o||a||c)continue;const G=m(i,x,f,B*.47,.45,.54,.12,.94,.18);G.rotation.set(1.14,0,B*.36),l&&(G.scale.set(.2,B===1?1.65:1.35,.23),G.position.y=.72,m(G,x,f,-B*.39,.32,.18,.52,.46,.42).rotation.z=B*.95),E.push(G)}const S=new Dt;s.add(S);const A=new Ot({color:c?16719904:o?12272639:16746549,transparent:!0,opacity:.25,depthWrite:!1,side:fe}),R=new Ot({color:c?16734529:o?16431871:16764263,side:fe}),I=new _e(.94,1,48),L=m(S,new Ui(1,48),A,0,.038,0);L.rotation.x=-Math.PI/2;const z=new Dt;if(S.add(z),r){const B=gr.inner/gr.outer;m(z,new _e(B,1,48),A,0,.038,0).rotation.x=-Math.PI/2,m(z,new _e(B,B+.025,48),R,0,.05,0).rotation.x=-Math.PI/2}m(S,I,R,0,.05,0).rotation.x=-Math.PI/2;const F=m(S,I,R,0,.055,0);F.rotation.x=-Math.PI/2;const H=m(s,I,new Ot({color:7527140}),0,.05,0);H.rotation.x=-Math.PI/2,H.scale.setScalar(t.radius+.15);const q=r?3:o?2:c||a?1.75:1.2,Z=m(s,new Ln(.14),f,0,q+.28,0),k=rd(e,t.species,q*.5,r?2.03:o||l?1.49:1.18,r?2.43:1.36),O=ie(t);return{root:e,update(B,G){const $=G.timeSeconds,{strike:K,position:nt}=t;s.rotation.y=-t.facing;const J=O.hp/O.maxHp;k.update(J),h.emissive.setHex($<t.flashUntil?16758901:0),H.visible=(t.electrifiedUntil??0)>$,Z.visible=t.phase==="stunned";const tt=!Qe?.matches&&t.phase==="approach"&&$>=t.until,ft=$*(r?8:o?6:16);i.position.y=tt?Math.sin(ft*2)*.022:0;for(const{hip:D,side:it,offset:j}of C){const Y=ft+j;D.rotation.y=it*(K?.18:tt?Math.sin(Y)*.45:0),D.rotation.z=tt?it*Math.max(0,Math.cos(Y))*.32:0}r&&(i.rotation.x=K?-.18:t.phase==="recovery"?.24:0);for(const[D,it]of E.entries()){const j=K&&(!l||K.slash===D+1);it.rotation.x=j?.42:1.14,l&&(it.rotation.y=(D?1:-1)*(j?.83:-.28))}if(r){const D=t.phase==="recovery";f.color.setHex(D?7012351:K?.armored?16732488:16767869),h.color.setHex(D?1490628:1664646),R.color.setHex(K?.armored?16725294:16764263),A.color.setHex(K?.armored?16720928:16746549)}const ot=K?1-Math.min(1,Math.max(0,t.until-$)/K.windup):0;b&&b.scale.set(1+ot*.36,1+ot*.16,1+ot*.36),g&&(i.scale.y=K?.79-ot*.25:1);for(const{slab:D,side:it}of M)D.rotation.y=it*(t.guarding?.73:.2),D.position.x=it*(t.guarding?.49:.72);if(y.forEach((D,it)=>{const j=K?Math.sin(Math.min(1,ot*3)*Math.PI):0;D.position.x=(it?1:-1)*(.56+j*.34),D.position.y=.74+j*.43}),_.forEach((D,it)=>{const j=Math.max(0,Math.min(1,ot*3-it));D.scale.setScalar(1+j*.58),D.position.y=1.22-it*.07+j*.22}),T&&w&&(w.emissive.setHex($<(t.blockUntil??0)?6417407:0),T.rotation.x=t.guarding?0:1.35,T.position.set(0,t.guarding?.76:.22,K?.53:.71),f.color.setHex(t.guarding?6680575:4344665)),S.visible=!!K,v){v.visible=!!K;const D=t.blast;if(D&&$-D.start<.24){const it=($-D.start)/.24;S.visible=!0,S.position.set(D.center.x-nt.x,0,D.center.z-nt.z),S.scale.setScalar(D.radius),F.scale.setScalar(it),A.color.setHex(16763721),A.opacity=.8*(1-it)}}if(K){S.position.set(K.center.x-nt.x,0,K.center.z-nt.z),S.scale.setScalar(K.radius),L.visible=!K.innerRadius,z.visible=!!K.innerRadius;const D=(K.innerRadius??0)/K.radius,it=Math.max(0,(t.until-$)/K.windup);if(F.scale.setScalar(D+(1-D)*it),v){const j=Math.min(1,(1-it)*3);v.position.set(S.position.x*j,.18+(1-j)*(1.22+8*j),S.position.z*j),A.color.setHex(16719904),A.opacity=.21+(1-it)*.24,f.color.setHex(it<.25?16726048:16767869)}}},dispose(){k.dispose();const B=new Set,G=new Set;e.traverse($=>{$ instanceof Rt&&(B.add($.geometry),G.add($.material))});for(const $ of B)$.dispose();for(const $ of G)$.dispose()}}}const Tc={warden:{name:"Hộ Vệ Khe Nứt",hp:480,radius:1.1,speed:3.8,reach:12},spore:{name:"Bào Tử",hp:70,radius:.74,speed:2.4,reach:12},scythe:{name:"Liềm Gác",hp:85,radius:.62,speed:4.7,reach:2.2},reaper:{name:"Liềm Tốc",hp:45,radius:.48,speed:6.2,reach:1.5},shield:{name:"Khiên Thép",hp:90,radius:.76,speed:3.1,reach:1.9},miner:{name:"Phóng Mìn",hp:60,radius:.68,speed:2.45,reach:14}};function dd(n,t){const{radius:e,hp:i}=Tc[t.species],s={id:t.id,species:t.species,kind:"rift",position:t.position,facing:Math.atan2(-t.position.x,-t.position.z),radius:e,phase:"approach",until:n.timeSeconds+t.delay,flashUntil:0,get guarding(){return this.species==="shield"&&(this.phase==="approach"||this.phase==="windup")},get damageTakenMultiplier(){return this.species==="warden"&&this.phase==="recovery"?1.5:1}};return ai(s,i),n.entities.set(s.id,s),s}function rw(n,t,e){if(!n.guarding||t.delivery==="tornado"||t.delivery==="vine")return!1;const{id:i,area:s}=t;if(i.startsWith("test-clear-")||i.startsWith("burn:")||i.includes("-tick-")||i.startsWith("rain:"))return!1;const r=s.shape==="capsule"&&(t.delivery==="thrown-hammer"||t.delivery==="feather"),o=t.origin??e.position,a=r?s.from.x-s.to.x:o.x-n.position.x,c=r?s.from.z-s.to.z:o.z-n.position.z;return Math.sin(n.facing)*a+Math.cos(n.facing)*c>.5*Math.hypot(a,c)}function dh(n,t=ce){const{halfWidth:e,halfDepth:i}=t,{position:s,movement:r}=n;return{x:Math.max(-e,Math.min(e,s.x+r.x*1.5)),z:Math.max(-i,Math.min(i,s.z+r.z*1.5))}}function ow(n,t,e,i=ce){const{x:s,z:r}=n.position;if(n.facing=Math.atan2(t.position.x-s,t.position.z-r),n.species==="scythe")return{center:{x:s+Math.sin(n.facing)*1.46,z:r+Math.cos(n.facing)*1.46},slash:1,radius:1.27,damage:8,windup:.7,recovery:1.4,warning:"Liềm Gác · Vòng qua hông"};if(n.species==="warden"){if(n.lastAttack&&n.lastAttack!=="stomp"&&e<=2.8)return n.lastAttack="stomp",{center:n.position,radius:3.4,damage:24,windup:.8,recovery:1.65,armored:!0,warning:"Dậm giáp · Né vòng đỏ"};if(n.lastAttack&&n.lastAttack!=="ring"&&e>2.8&&e<=gr.outer)return n.lastAttack="ring",{center:n.position,innerRadius:gr.inner,radius:gr.outer,damage:19,windup:.95,recovery:1.25,armored:!0,warning:"Vành gai · Vào tâm hoặc ra xa"};const o=ie(n),a=o.hp<=o.maxHp/2,c=n.lastAttack?dh(t,i):{...t.position};return n.lastAttack="mark",{center:c,radius:2.55,damage:16,windup:.9,recovery:1.1,followUp:a,warning:a?"Dấu kép · Có thể ngắt":"Hộ Vệ đánh dấu · Có thể ngắt"}}return n.species==="spore"?{center:{...t.position},radius:2.25,damage:13,windup:1,recovery:1.9,warning:"Bào Tử · Rời vòng tím"}:n.species==="miner"?{center:dh(t,i),radius:2.1,damage:14,windup:1.5,recovery:2.2,warning:"Phóng Mìn · Rời vòng đỏ"}:n.species==="shield"?{center:{x:s+Math.sin(n.facing)*1.1,z:r+Math.cos(n.facing)*1.1},radius:1.18,damage:12,windup:.8,recovery:1.6,warning:"Khiên Thép · Né rồi phản công"}:{center:{x:s+Math.sin(n.facing)*.8,z:r+Math.cos(n.facing)*.8},radius:1.05,damage:9,windup:.45,recovery:1.1,warning:"Liềm Tốc sắp chém"}}function aw(n,t,e,i){const{state:s}=i,r=s.timeSeconds,o=s.frost?.slow??0,a=n.species==="scythe"||n.species==="reaper"||n.species==="shield";if((n.phase==="windup"||n.phase==="recovery")&&(n.until+=o*e),e*=1-o,r+1e-8<n.until)return;const c=Fo(s),{strike:l}=n;if(l){const f=a&&vn(n.position,t.position,0,c),p=l.innerRadius!==void 0&&Math.hypot(t.position.x-l.center.x,t.position.z-l.center.z)+t.radius<l.innerRadius;if(!f&&!p&&Cn({id:n.id+"-strike-"+s.tick,sourceId:n.id,area:{shape:"circle",center:l.center,radius:l.radius},impact:l.armored?"heavy":"light",damage:l.damage},t,new Map,i),l.slash===1){n.strike={...l,slash:2,windup:.55,warning:"Liềm Gác · Chém ngược"},n.until=r+n.strike.windup;return}if(l.followUp){n.strike={center:dh(t,s.bounds),radius:1.95,damage:12,windup:.7,recovery:1.25,warning:"Dấu kép · Né lần hai"},n.until=r+n.strike.windup;return}n.species==="miner"&&(n.blast={center:l.center,radius:l.radius,start:r}),n.strike=void 0,n.phase="recovery",n.until=r+l.recovery;return}n.phase="approach";const u=Math.hypot(t.position.x-n.position.x,t.position.z-n.position.z),d=n.lastAttack==="mark"&&r-n.until<1.1?gr.outer:Tc[n.species].reach;if(u>d||a&&vn(n.position,t.position,0,c)){if((n.rootedUntil??0)>r)return;const f=Tc[n.species].speed*((n.slowUntil??0)>r?.5:1);Ym(n,t.position,c,f*e,s.bounds);return}n.phase="windup",n.strike=ow(n,t,u,s.bounds),n.until=r+n.strike.windup}function cw(){const n=new Map;return{views:{rift:sw},simulation:{reset(){n.clear()},command(t,e){if(t.type==="attack-ended"&&n.delete(t.attackId),t.type!=="attack")return;const i=Qt(e.state);if(!i||t.attack.sourceId!==i.id)return;const{attack:s}=t,r=e.state.timeSeconds;for(const o of e.state.entities.values()){if(o.kind!=="rift"||s.targetId&&s.targetId!==o.id)continue;const a=o,c=a.strike?.armored?{...s,stunSeconds:0}:s;if(rw(a,s,i)){n.get(s.id)?.has(a.id)||(Cn(c,a,n,e,0),n.get(s.id)?.has(a.id)&&(a.blockUntil=r+.15));continue}const l=Cn(c,a,n,e);if(l){if(l.damage>0&&(a.flashUntil=r+.13),ie(a)?.hp===0)e.state.entities.delete(a.id);else if(l.stunSeconds>0){const u=a.phase==="stunned"?a.until:0;a.phase="stunned",a.until=Math.max(u,r+l.stunSeconds),a.strike=void 0}}}},step(t,e){const i=Qt(e.state);if(i)for(const s of e.state.entities.values())s.kind==="rift"&&aw(s,i,t,e)}}}}function Qm(n,t=!1){const e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},o={},a=n[0].morphTargetsRelative,c=new ue;c.morphTargetsRelative=a;let l=0;for(let u=0;u<n.length;++u){const h=n[u];let d=0,f=0;if(e!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in h.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(h.attributes[p]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in h.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(h.morphAttributes[p].length!==n[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(h.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=h.index.count;else if(h.attributes.position!==void 0)p=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,u),l+=p}}if(e){let u=0;const h=[];for(let d=0;d<n.length;++d){const f=n[d].index;for(let p=0;p<f.count;++p)h.push(f.getX(p)+u);u+=n[d].attributes.position.count}c.setIndex(h)}for(const u in r){const h=A0(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,h)}for(const u in o){const h=o[u][0].length;if(h!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let d=0;d<h;++d){const f=[];for(let x=0;x<o[u].length;++x)f.push(o[u][x][d]);const p=A0(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(p)}}}return c}function A0(n){let t,e,i,s=-1,r=0;for(let l=0;l<n.length;++l){const u=n[l];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const h=u.isInterleavedBufferAttribute?Rn:u.gpuType;if(s===-1&&(s=h),s!==h)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}const o=new t(r),a=new li(o,e,i);let c=0;for(let l=0;l<n.length;++l){const u=n[l];if(u.isInterleavedBufferAttribute){const h=c/e;for(let d=0,f=u.count;d<f;d++)for(let p=0;p<e;p++){const x=u.getComponent(d,p);a.setComponent(d+h,p,x)}}else o.set(u.array,c);c+=u.count*e}return s!==void 0&&(a.gpuType=s),a}const lw=new Float64Array(1);new Int32Array(lw.buffer);const Si=[-1,1],uw=[1.09,.03,-1.37],Da=new V(0,1,0),to=[0,0,0],hw=new $t(16732971),dw=new $t(16724589),R0=new $t(5832675),fw=new $t(Ho),pw=new $t(16740423);function Yl(n,t,e){const i=[],s=n.map(([l,u])=>[mn.lerp(l,t[0],.16),e*.24,mn.lerp(u,t[2],.16)]),r=n.map(([l,u])=>[l,0,u]),o=[t[0],-e*.32,t[2]],a=(l,u,h)=>i.push(...l,...u,...h);for(let l=0;l<n.length;l+=1){const u=(l+1)%n.length;a(t,s[l],s[u]),a(s[l],r[l],r[u]),a(s[l],r[u],s[u]),a(o,r[u],r[l])}const c=new ue;return c.setAttribute("position",new Xt(i,3)),c.computeVertexNormals(),c}function bi(n){return mn.smoothstep(n,0,1)}function mw(){const n=new Dt;n.name="Varkha";const t=new Dt;t.name="Thân Varkha",n.add(t);const e=new Set,i=[];function s(mt){return e.add(mt),mt}function r(mt,ut=.17,ht=0){const N=new Jt({color:mt,metalness:ut,roughness:.66,emissive:ht});return i.push(N),N}const o=r(3416363),a=r(6571594,.22),c=r(10582883,.27),l=r(7614530,.13),u=r(15054710,.31),h=r(13982261,.05,16730409),d=r(16749136,.05,16729372),f=r(14629207,.12,16724589),p=r(16767916,.04,16733518),x=s(new as(1,0)),m=s(new as(1,1)),g=s(new Ln(1)),M=s(new Ce(.54,1,1,6)),y=s(Yl([[-.72,.5],[0,.72],[.72,.5],[.89,-.05],[.44,-.64],[0,-.94],[-.44,-.64],[-.89,-.05]],[0,.43,.06],.43)),_=s(Yl([[-.31,.83],[.25,.58],[.62,.2],[.54,-.46],[.25,-.84],[-.12,-.98],[-.25,-.57],[-.11,-.15],[-.37,.08],[-.27,.34],[-.38,.49]],[.04,.32,.05],.41)),T=[[[0,-.26],[.24,-.24],[.58,.06],[.32,.32],[-.14,.13]],[[.32,.32],[.58,.06],[.65,.61],[.3,.87],[.08,.54]],[[.3,.87],[.65,.61],[.44,1.04],[-.03,1.36],[.02,.99]],[[.02,.99],[-.03,1.36],[-.55,1.43],[-.3,1.17]]],w=[[.23,.14,.01],[.38,.13,.49],[.26,.1,.99],[-.26,.04,1.25]],v=T.map((mt,ut)=>s(Yl([...mt].reverse(),w[ut],.2)));function b(mt,ut,ht,N,P,st=0){const xt=new Rt(ut,ht);return xt.position.set(...N),xt.scale.set(...P),xt.rotation.y=st,mt.add(xt),xt}function C(mt,ut,ht,N,P,st=N){const xt=new V(...ut),bt=new V(...ht).sub(xt);b(mt,M,P,[xt.x+bt.x/2,xt.y+bt.y/2,xt.z+bt.z/2],[N,bt.length(),st]).quaternion.setFromUnitVectors(Da,bt.normalize())}function E(mt){const ut=new Map;for(const ht of[...mt.children]){if(!(ht instanceof Rt)||Array.isArray(ht.material))continue;ht.updateMatrix();const N=ht.geometry,P=N.index?N.toNonIndexed():N.clone();P.deleteAttribute("uv"),P.applyMatrix4(ht.matrix);const st=ut.get(ht.material)??[];st.push(P),ut.set(ht.material,st),mt.remove(ht)}for(const[ht,N]of ut){const P=new Rt(s(Qm(N)),ht);P.castShadow=ht!==h&&ht!==d,P.receiveShadow=!0,mt.add(P);for(const st of N)st.dispose()}}b(t,m,o,[0,1.29,-.07],[.82,.56,1.19]);const S=new Dt;t.add(S),b(S,m,l,[0,1.32,-.66],[.7,.59,.73]);for(const[mt,ut]of[-.49,-.86,-1.16].entries()){const ht=.94-mt*.16;b(S,y,mt%2?c:a,[0,1.58-mt*.13,ut],[ht,.94,.59]),b(S,y,h,[0,1.51-mt*.13,ut-.14],[ht*.95,.63,.54])}for(const mt of Si)for(let ut=0;ut<3;ut+=1){const ht=.47-ut*.51;b(t,x,l,[mt*.64,1.2,ht],[.24,.23,.23]),C(t,[mt*.65,1.36,ht],[mt*.54,1.79,ht-.08],.08,c)}E(S),E(t);const A=new Dt;A.position.set(0,1.48,.61),t.add(A),b(A,x,o,[0,-.1,.31],[.47,.31,.55]),b(A,y,c,[0,.14,.29],[.53,.65,.52]),b(A,g,h,[0,.39,.34],[.072,.053,.21]);for(const mt of Si){C(A,[mt*.4,.24,.07],[mt*.61,.69,-.14],.14,c,.11),C(A,[mt*.32,-.12,.52],[mt*.24,-.24,.89],.1,u,.077);for(let ut=0;ut<3;ut+=1)b(A,g,d,[mt*(.21+ut*.092),.18-ut*.043,.63-ut*.085],[.091-ut*.013,.069,.099])}E(A);const R=new Dt;R.position.set(0,1.85,.13),t.add(R),b(R,m,o,[0,-.09,0],[.58,.34,.59]);for(const mt of Si)for(let ut=0;ut<3;ut+=1){const ht=.37-ut*.34;C(R,[mt*.5,-.18,ht],[mt*.39,.14,ht-.09],.066,l),b(R,g,h,[mt*.39,.12,ht-.09],[.065,.09,.12])}E(R);const I=new Dt;I.name="Lõi Varkha",R.add(I),b(I,m,f,[0,.08,0],[.36,.47,.48]),b(I,g,p,[0,.3,.02],[.13,.34,.29]);for(const mt of Si)C(I,[mt*.08,.25,.43],[mt*.22,.4,.14],.067,l),C(I,[mt*.22,.4,.14],[mt*.23,.34,-.22],.058,l);E(I);const L=Si.map(mt=>{const ut=new Dt;ut.scale.x=mt,t.add(ut),b(ut,_,a,to,[.91,.94,.82]),b(ut,y,c,[.22,.19,-.09],[.28,.37,.75],-.17),C(ut,[.39,.2,-.37],[.55,.6,-.86],.15,c,.1);const ht=[[-.15,.14,.5],[-.07,.23,.24],[-.19,.2,.04],[.06,.34,-.1],[-.08,.22,-.37],[-.02,.14,-.64]];for(let N=1;N<ht.length;N+=1)C(ut,ht[N-1],ht[N],.023,h);return E(ut),ut}),z=Si.map(mt=>{const ut=new Dt;ut.position.set(mt*.56,1.39,.56),t.add(ut);const ht=[mt*.83,.16,.06];C(ut,to,ht,.19,o),b(ut,y,c,[mt*.39,.1,.06],[.23,.44,.44],mt*1.38),b(ut,x,h,ht,[.19,.14,.19]),E(ut);const N=new Dt;N.position.set(...ht),ut.add(N),C(N,to,[mt*.2,-.16,.56],.2,a),b(N,y,l,[mt*.12,.01,.32],[.26,.42,.39],mt*.35),E(N);const P=new Dt;P.position.set(mt*.17,-.19,.6),P.scale.x=mt,N.add(P);for(const xt of v)b(P,xt,u,to,[1,1,1]);const st=[[.05,.07,-.14],[.25,.134,.11],[.39,.127,.45],[.27,.103,.93],[-.04,.065,1.2],[-.34,.028,1.38]];for(let xt=1;xt<st.length;xt+=1)C(P,st[xt-1],st[xt],.046,l);return E(P),{arm:ut,forearm:N,hook:P}}),F=new Ot({color:Ho,transparent:!0,opacity:.74,depthWrite:!1}),H=new Ot({color:16770427});i.push(F,H);const q=new Rt(s(new _e(1.42,1.54,12)),F);q.rotation.x=-Math.PI/2,q.position.y=.05;const Z=new Dt;Z.position.y=2.75;const k=s(new Fe(1,1,1));for(let mt=0;mt<4;mt+=1){const ut=mt*Math.PI/2,ht=new Rt(k,H);ht.position.set(Math.cos(ut)*.62,0,Math.sin(ut)*.62),ht.rotation.z=Math.PI/4,ht.scale.setScalar(.17),Z.add(ht)}n.add(q,Z);const O=Si.flatMap(mt=>[0,1,2].map(ut=>({shard:b(n,x,ut===1?h:a,to,[.16,.09,.16]),side:mt,index:ut}))),B=Si.flatMap(mt=>[0,1,2].map(ut=>({side:mt,index:ut,tripod:(ut+ +(mt>0))%2,hip:new V(mt*.62,1.32,.54-ut*.57),foot:new V,start:new V,target:new V})));function G(mt,ut){const ht=new hc(mt,ut,B.length);return ht.frustumCulled=!1,ht.castShadow=ht.receiveShadow=!0,n.add(ht),ht}const $=G(M,a),K=G(M,o),nt=G(x,c),J=G(M,u),tt=[$,K,nt,J],ft=new $e,ot=new V,D=new V,it=new V,j=new V,Y=new V,W=new V,dt=new V,et=new V;let rt=0,at=-1,Mt=0,Tt=-1,Ct=0,X=0;function Kt(mt,ut,ht,N,P){Y.subVectors(N,ht),ft.position.copy(ht).lerp(N,.5),ft.scale.set(P,Y.length(),P),ft.quaternion.setFromUnitVectors(Da,Y.normalize()),ft.updateMatrix(),mt.setMatrixAt(ut,ft.matrix)}function lt(mt,ut,ht,N){const P=ht.stage==="defeated"?.23:0;mt.set(ut.side*(ut.index===1?1.72+P:1.52+P),.075,uw[ut.index]+N),mt.applyAxisAngle(Da,n.rotation.y).add(n.position)}function Pt(mt,ut,ht){const N=n.rotation.y,P=ut-at;if(at<0||P>.2||et.distanceToSquared(n.position)>3.24){for(const pt of B)lt(pt.foot,pt,mt,0);et.copy(n.position),rt=N,Mt=0,Tt=-1}Mt+=et.distanceTo(n.position)+Math.abs(Math.sin((N-rt)/2));const st=mt.stage==="approach"&&mt.moving||ht;if(Tt>=0&&ut>=Tt+Ct){for(const pt of B)pt.tripod===X&&pt.foot.copy(pt.target);Tt=-1}if(Tt<0&&Mt>.22){X=1-X,Tt=ut,Ct=ht?.077:.135,Mt=0;for(const pt of B)pt.tripod===X&&(pt.start.copy(pt.foot),lt(pt.target,pt,mt,st?ht?.87:.45:0))}const xt=Tt<0?0:mn.clamp((ut-Tt)/Ct,0,1);t.updateMatrix();for(const[pt,bt]of B.entries()){lt(D,bt,mt,0);const Lt=ht?.95:.67;bt.foot.distanceToSquared(D)>Lt*Lt&&(bt.tripod!==X||Tt<0)&&bt.foot.lerp(D,mn.clamp(P*24,0,1)),D.copy(bt.foot),Tt>=0&&bt.tripod===X&&(D.lerpVectors(bt.start,bt.target,bi(xt)),D.y+=Math.sin(xt*Math.PI)*(ht?.24:.18)),D.sub(n.position).applyAxisAngle(Da,-N),ot.copy(bt.hip).applyMatrix4(t.matrix),dt.subVectors(D,ot).normalize(),W.set(bt.side*.69,.72,(1-bt.index)*.18),W.addScaledVector(dt,-W.dot(dt)).normalize(),it.copy(ot).lerp(D,.52).addScaledVector(W,ht?.31:.46),j.copy(D),j.x+=bt.side*.16,j.z+=(1-bt.index)*.19+.09,j.y-=.044,Kt($,pt,ot,it,.18),Kt(K,pt,it,D,.132),Kt(J,pt,D,j,.085),ft.position.copy(it),ft.scale.set(.184,.163,.195),ft.updateMatrix(),nt.setMatrixAt(pt,ft.matrix)}for(const pt of tt)pt.instanceMatrix.needsUpdate=!0;et.copy(n.position),rt=N,at=ut}function yt(mt,ut){const ht=FS(mt),N=Qe?.matches??!1,P=Math.max(0,ut-ht.stageStartedAt),st=ht.stageEndsAt-ut,xt=bi(P/Math.max(.016,ht.stageEndsAt-ht.stageStartedAt)),pt=ht.stage==="breaking",bt=ht.stage==="defeated",Lt=ht.stage==="staggered",St=ht.stage==="windup"||ht.stage==="locked",wt=ht.stage==="striking",Ut=ht.stage==="recovery",Wt=ht.attack==="charge",Q=ht.attack==="quake",Et=ht.phase===2,It=Wt&&wt&&mt.telegraphs.some(de=>de.state==="active"&&de.area.shape==="capsule"),kt=Wt&&!It&&(wt||Ut&&mt.telegraphs.some(de=>de.area.shape==="circle")),Ft=N?.5:.5+.5*Math.sin(ut*(Et?11:5)),Bt=Lt&&!N?(1-xt)*Math.sin(P*22):0,ee=pt?bi((P-.13)/.43):Number(Et),At=Number(bt);let se=0,Zt=0,zt=0,Ht=0,ge=0,je=-1;if(Wt){const de=ht.stage==="windup"?xt*.65:ht.stage==="locked"?.65+.35*xt:0;if(se=-.26*de,Zt=.14*de,Ht=-.34*de,zt=.52*de,It)Zt=.3,se=-.32,zt=.44,Ht=-.37;else if(kt){const ke=wt?1-xt:bi(1-st/.28);se=-.23*ke,Ht=.25*ke}else Ut&&(se=-.31*(1-xt),Zt=.22*(1-xt))}else if(Q){const de=wt?1-bi(P/.33):0,ke=St?xt:0;se=.27*ke-.31*de-(ht.exposedCore?.28:0),Zt=-.36*ke+.38*de+(ht.exposedCore?.13:0),zt=1.12*ke-.26*de,Ht=.36*ke+(ht.exposedCore?.33:0),ge=de}else if(ht.attack==="fissures"){for(const de of mt.telegraphs){if(de.attack!=="fissures")continue;const ke=de.resolvesAt-ut,un=de.state==="active"?1-bi(-ke/.15):.48*bi(1-ke/.32);un<=ge||(ge=un,je=Number(de.id.slice(de.id.lastIndexOf("-")+1)),zt=de.state==="active"?-.2*un:.69*un)}Zt=.22*ge,se=-.14*ge,Ht=.19*ge}const Dn=ht.attack==="web"&&St?xt:0;S.scale.set(1+Dn*.22,1-Dn*.12,1-Dn*.36),S.position.y=Dn*.26,Dn&&(se=Dn*.24,Ht=Dn*.52),t.position.y=se-At*.74-(pt?Math.sin(xt*Math.PI)*.29:0)-Math.abs(Bt)*.16+(bt||N?0:Math.sin(ut*(ht.moving?15:4))*.033),t.rotation.set(Zt-At*.16,0,Bt*.14+At*.26+(pt&&!N?Math.sin(P*32)*(1-xt)*.15:0)),A.rotation.x=-zt*.36+ge*.19+At*.22;const _n=.02+ee*.4+(ht.exposedCore?.27*(1-bi((.26-st)/.26)):0),$n=pt?Math.sin(ee*Math.PI)*.22:0;I.visible=!bt,I.rotation.y=N?0:Math.sin(ut*2.7)*.26,I.scale.setScalar(.58+ee*(.43+Ft*.07)+(ht.exposedCore?.27:0)),I.position.y=ee*.15+(ht.exposedCore?.13:0);const Oe=ht.exposedCore?R0:Et?dw:hw;f.emissive.copy(Oe),p.emissive.copy(Oe),f.emissiveIntensity=.27+ee*(.17+Ft*.28)+(ht.exposedCore?.24:0),p.emissiveIntensity=.83+ee*Ft*.42+(ht.exposedCore?.52:0);const nn=ut<ht.electrifiedUntil;q.visible=nn&&!bt,Z.visible=Lt||pt,Z.rotation.y=N?0:ut*5,h.emissive.copy(nn?fw:Oe),h.emissiveIntensity=bt?.07:.74+Ft*.28+ee*.55+ge*.29,a.emissive.copy(pw),a.emissiveIntensity=ut<ht.hurtUntil&&Jh(mt)?.41*mn.clamp((ht.hurtUntil-ut)/.14,0,1):0,d.emissive.copy(ht.interruptible?R0:Oe),d.emissiveIntensity=bt?.01:1.41+Number(ht.interruptible||ht.guarded)*.47;for(const[de,ke]of Si.entries()){const un=L[de];un.position.set(ke*(.31+_n*.76+$n),1.91+$n*.8,.24-ee*.16),un.rotation.set(-_n*.16,-ke*_n*.45,-ke*(_n+$n));const{arm:sn,forearm:Os,hook:qo}=z[de],gi=je<0||je%2===de?1:.22;sn.rotation.set(-zt*gi+At*.32,ke*(Ht*gi-.11),ke*(.05-zt*gi*.25)),Os.rotation.y=ke*(-.15-ge*gi*.45+At*.27),qo.rotation.x=.11+zt*gi*-.23+ge*gi*.2}for(const{shard:de,side:ke,index:un}of O){const sn=(P-.24-un*.043)/.54;de.visible=pt&&sn>=0&&sn<1,de.visible&&(de.position.set(ke*(.49+sn*(.62+un*.17)),1.95+sn*(1-sn)*2.8-sn*1.8,.37-un*.36-sn*.25),de.rotation.set(sn*7,ke*sn*5,un+sn*4),de.scale.setScalar(.18*(1-bi((sn-.7)/.3))))}Pt(ht,ut,It)}return{root:n,update(mt,ut){yt(mt,ut.timeSeconds)},dispose(){for(const mt of tt)mt.dispose();for(const mt of e)mt.dispose();for(const mt of i)mt.dispose()}}}function gw(){const n=mw(),t=new Dt,e=new Rt(new as(2.16,2),new Ot({color:6942463,transparent:!0,opacity:.22,depthWrite:!1})),i=new Rt(new as(2.18,1),new Ot({color:9630719,wireframe:!0,transparent:!0,opacity:.55})),s=new Rt(new Vh(2.14,.04,6,48),new Ot({color:12779519}));return s.rotation.x=Math.PI/2,t.add(e,i,s),t.position.y=1.05,n.root.add(t),{root:n.root,update(r,o){n.update?.(r,o),t.visible=r.pose.stage==="breaking",t.visible&&(t.rotation.y=o.timeSeconds*.62,t.scale.setScalar(1+Math.sin(o.timeSeconds*6)*.025),s.position.y=.6*Math.sin(o.timeSeconds*3))},dispose(){for(const r of[e,i,s])r.geometry.dispose(),r.material.dispose();n.dispose?.()}}}function xw(){const n=new Dt,t=new Rt(new hs(.67,14,12),new Jt({color:6760019,emissive:15678088,emissiveIntensity:.3,flatShading:!0}));t.position.y=.82,t.scale.y=1.35;const e=new Rt(new _e(.8,.88,32),new Ot({color:16759638,side:fe}));e.rotation.x=-Math.PI/2,e.position.y=.05;const i=new Rt(new as(.72,1),new Ot({color:16759940,wireframe:!0}));t.add(i);const s=new Rt(new Fe(1.5,.12,.12),new Ot({color:2035997}));s.position.y=2.05;const r=new Rt(new Fe(1.5,.135,.135),new Ot({color:16745880}));return s.add(r),n.add(t,s,e),{root:n,update(o,a){const c=ie(o);r.scale.x=c.hp/c.maxHp,r.position.x=(r.scale.x-1)*.75,t.material.emissiveIntensity=.4+.3*Math.sin(a.timeSeconds*9),t.rotation.z=.06*Math.sin(a.timeSeconds*12)},dispose(){for(const o of[t,e,i,s,r])o.geometry.dispose(),o.material.dispose()}}}const C0=`
  varying vec2 worldXZ;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldXZ = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,P0=`
  varying vec2 worldXZ;
  uniform vec2 arenaLimit;
  uniform vec2 from;
  uniform vec2 to;
  uniform float radius;
  uniform float innerRadius;
  uniform vec3 tint;
  uniform float progress;
  uniform bool isActive;
  uniform bool interruptible;
  uniform bool sweep;
  uniform bool behindModel;
  uniform int motif;

  void main() {
    if (any(greaterThan(abs(worldXZ), arenaLimit))) discard;
    vec2 line = to - from;
    float lengthSquared = dot(line, line);
    vec2 local = worldXZ - from;
    float projection = clamp(dot(local, line) / max(lengthSquared, 0.00001), 0.0, 1.0);
    float dist = length(local - line * projection);
    float edge = max(dist - radius, innerRadius - dist);
    if (innerRadius <= 0.0) edge = dist - radius;
    float antialias = max(fwidth(edge), 0.01);
    float coverage = 1.0 - smoothstep(-antialias, antialias, edge);
    if (coverage < 0.01) discard;

    float rim = smoothstep(-0.125, -0.055, edge);
    float detail = 0.0;
    if (motif == 0 && lengthSquared > 0.001) {
      // Chevrons orient along the locked centerline.
      vec2 dir = line * inversesqrt(lengthSquared);
      float across = dot(local, vec2(-dir.y, dir.x));
      float along = dot(local, dir);
      float notch = abs(fract((along + abs(across) * 0.65) / 1.15) - 0.5);
      detail = (1.0 - smoothstep(0.045, 0.10, notch)) * step(abs(across), radius * 0.68);
      detail *= step(0.0, along) * step(along * along, lengthSquared);
    } else if (motif == 3) {
      vec2 dir = line * inversesqrt(max(lengthSquared, 0.00001));
      float crossLine = dot(local, vec2(-dir.y, dir.x));
      float weave = 0.36 * sin(dot(local, dir) * 4.6);
      detail = isActive ? 1.0 : 1.0 - smoothstep(0.032, 0.084, abs(abs(crossLine) - abs(weave)));
    } else if (motif == 1) {
      // A shrinking interior ring gives each floor marker its own deadline.
      float fuse = dist - mix(radius * 0.87, radius * 0.18, progress);
      detail = 1.0 - smoothstep(0.035, 0.09, abs(fuse));
      detail = max(detail, (1.0 - smoothstep(0.03, 0.075, min(abs(local.x), abs(local.y)))) *
        (1.0 - step(radius * 0.25, dist)));
    } else if (sweep) {
      // Spokes identify the full future sweep while leaving the center impact distinct.
      float angle = atan(local.y, local.x);
      detail = step(0.79, cos(angle * 20.0)) * 0.55;
    } else if (motif == 2 && innerRadius <= 0.0) {
      detail = 1.0 - smoothstep(0.05, 0.13, abs(dist - mix(radius * 0.88, radius * 0.15, progress)));
    }

    if (interruptible) rim *= mix(0.39, 1.0, step(0.0, sin((worldXZ.x + worldXZ.y) * 9.0)));
    float fill = sweep ? 0.12 : 0.22 + progress * 0.22;
    float opacity = isActive ? 0.82 : max(fill, max(rim * 0.94, detail * 0.72));
    if (behindModel) opacity = max(rim * 0.68, detail * 0.28);
    vec3 color = mix(tint, vec3(1.0, 0.92, 0.79), isActive ? 0.69 : max(rim, detail) * 0.26);
    gl_FragColor = vec4(color, opacity * coverage);
    #include <colorspace_fragment>
  }
`,Zl={web:new $t(10155775),charge:new $t(16730437),fissures:new $t(16337607),quake:new $t(16758087),interruptible:new $t(6747615),echo:new $t(16741942)},I0={web:3,charge:0,fissures:1,quake:2};function vw(){const n=new Dt;n.name="Vùng báo Varkha";const t=new kn(1,1);t.rotateX(-Math.PI/2);const e=[];function i(){const s=new Mn({vertexShader:C0,fragmentShader:P0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{arenaLimit:{value:new Nt(ce.halfWidth,ce.halfDepth)},from:{value:new Nt},to:{value:new Nt},radius:{value:0},innerRadius:{value:0},tint:{value:new $t},progress:{value:0},isActive:{value:!1},interruptible:{value:!1},sweep:{value:!1},motif:{value:0},behindModel:{value:!1}}}),r=new Rt(t,new Mn({vertexShader:C0,fragmentShader:P0,transparent:!0,depthWrite:!1,depthFunc:nc,uniforms:{...s.uniforms,behindModel:{value:!0}}})),o=new Rt(t,s);return o.name="Mặt vùng báo",r.name="Viền vùng báo bị che",n.add(o,r),{floor:o,outline:r}}return{root:n,update(s,r){for(;e.length<s.length;)e.push(i());for(const[o,{floor:a,outline:c}]of e.entries()){const l=s[o];if(a.visible=c.visible=!!l,!l)continue;const{area:u}=l,h=u.shape==="capsule"?u.from:u.center,d=u.shape==="capsule"?u.to:u.center,f=l.state==="active",p=l.state==="interruptible",x=l.attack==="charge"&&u.shape==="circle",m=!f&&u.shape==="annulus",g=a.material.uniforms;g.from.value.set(h.x,h.z),g.to.value.set(d.x,d.z),g.radius.value=u.radius,g.innerRadius.value=u.shape==="annulus"?u.innerRadius:0,g.tint.value.copy(p?Zl.interruptible:x?Zl.echo:Zl[l.attack]),g.progress.value=Math.max(0,Math.min(1,(r-l.startsAt)/Math.max(.001,l.resolvesAt-l.startsAt))),g.isActive.value=f,g.interruptible.value=p,g.sweep.value=m,g.motif.value=x?I0.fissures:I0[l.attack],a.renderOrder=f?6:m?4:5,c.renderOrder=a.renderOrder+3;const M=2*(u.radius+.075);a.position.set((h.x+d.x)/2,.059,(h.z+d.z)/2),a.scale.set(Math.abs(d.x-h.x)+M,1,Math.abs(d.z-h.z)+M),c.position.copy(a.position),c.scale.copy(a.scale)}}}}const fh=sh.map((n,t)=>({id:"hatch-"+t,position:n}));function Mw(n=Math.random){const{simulation:t,result:e}=HS(Qt,(r,o,a)=>{const c=fh[a].id,l=Math.floor(n()*4);l===0?Wo(r,{id:c,position:o},Qt(r)?.position):l===1?Vo(r,c,o):dd(r,{id:c,species:l===2?"reaper":"spore",position:o,delay:.35})}),i=vw();return{module:{simulation:t,views:{boss:gw,egg:xw}},result:e,telegraphs:i.root,sync(r){i.update(Bo(r)?.telegraphs??[],r.timeSeconds)}}}function _w(n){const t=new Dt,e=new Fe,i=new Ot,s=new Ot({transparent:!0,depthWrite:!1}),r=new Rt(e,s);r.scale.set(n.radius*2,.02,20),r.position.y=.046,t.add(r);const o=new Ui(n.radius,24);for(const c of[-1,1]){const l=new Rt(o,s);l.rotation.x=-Math.PI/2,l.position.set(0,.05,c*10),t.add(l)}const a=Array.from({length:20},(c,l)=>{const u=new Rt(e,i);return u.position.set(0,.08,l-9.5),t.add(u),u});return{root:t,update(){t.visible=n.warning>0,s.color.setHex(n.active?6417919:16728606),s.opacity=n.active?.78:.22+.35*n.warning,i.color.setHex(n.active?15400959:16759892),a.forEach((c,l)=>{c.visible=l<n.warning*a.length,c.scale.set(n.active?.1:1.55,n.active?.32:.06,n.active?1.3:.13),c.rotation.y=n.active?l%2?.56:-.56:0})},dispose(){e.dispose(),i.dispose(),s.dispose(),o.dispose()}}}function yw(n){const t=n;if(t.style==="rail")return _w(t);const e=new Dt,i=new Rt(new Ui(t.radius,12),new Ot({color:2105898,transparent:!0,opacity:.84})),s=new Rt(new _e(t.radius-.09,t.radius,12),new Ot({color:10778461})),r=new Rt(new Ui(t.radius,40),new Ot({color:16724001,transparent:!0,opacity:.65,depthWrite:!1}));for(const[u,h]of[i,s,r].entries())h.rotation.x=-Math.PI/2,h.position.y=.035+u*.009,e.add(h);const o=new Dt,a=t.style==="mine",c=a?new Ce(.32,.53,1,8):new zs(.2,1,4),l=new Ot;for(let u=0;u<(a?1:10);u++){const h=new Rt(c,l),d=u*2*Math.PI/9;h.position.set(u?Math.sin(d)*.95:0,.5,u?Math.cos(d)*.95:0),o.add(h)}return e.add(o),{root:e,update(){r.visible=t.warning>0,r.scale.setScalar(Math.min(1,t.warning)),s.material.color.setHex(t.active?16772481:t.warning?16728875:10778461),l.color.setHex(t.active?16759912:t.warning?16740417:8944761),o.scale.y=t.active?1.46:a?.38:.14},dispose(){for(const u of[i,s,r])u.geometry.dispose(),u.material.dispose();c.dispose(),l.dispose()}}}function Sw(n,t){const e=t==="platform";(e?[{x:-4,z:0},{x:4,z:0}]:[{x:0,z:-4.3},{x:0,z:2.2}]).forEach((s,r)=>{const o={id:t+"-"+r,kind:"trap",position:s,radius:e?.9:1.55,style:e?"rail":"mine",facing:0,offset:r*120,warning:0,active:!1};n.entities.set(o.id,o)})}function fd({style:n,position:t,radius:e}){const{x:i}=t;return n==="rail"?{shape:"capsule",from:{x:i,z:-10},to:{x:i,z:10},radius:e}:{shape:"circle",center:t,radius:e}}function bw(n,t){const e=[[-4,-3.8],[4,-4.6],[-2.5,1.1],[4,5.6]],i=t===6?0:2+Math.floor((t-1)/2);for(let s=0;s<i;s++){const[r,o]=e[s],a={id:"spikes-"+s,kind:"trap",position:{x:r,z:o},radius:1.55,facing:0,offset:s*48,warning:0,active:!1};n.entities.set(a.id,a)}}function ww(n){const t=new Map;return{views:{trap:yw},simulation:{reset(){t.clear()},step(e,i){const{state:s}=i,r=Qt(s);if(r)for(const o of s.entities.values()){if(o.kind!=="trap")continue;const a=o,c=(s.tick+a.offset)%240;if(a.warning=Math.min(1,Math.max(0,(c-153)/60)),a.active=c>=213,!a.active){t.delete(a.id);continue}n()!==0&&Cn({id:a.id,sourceId:a.id,damage:12,impact:"light",area:fd(a)},r,t,i)}}}}}const ph=3,mh=Math.round(.8/Ge.stepSeconds);function Ew(n,t){const e=n.chargers.map(o=>({...o,kind:"charger",delay:o.startDelaySeconds??0})),i=n.shooters.map(o=>({...o,kind:"shooter",delay:o.firstAimSeconds})),s=(n.rift??[]).map(o=>({...o,kind:o.species})),r=[...e.slice(0,1),...i.slice(0,1),...s,...e.slice(1),...i.slice(1)];return Array.from({length:t},(o,a)=>{const c=r[a%r.length];return a<r.length?c:{...c,id:"reserve-"+a,delay:.8}})}function L0(n,t,e,i){const{id:s,kind:r}=t,o=Qt(n).position,a=Math.atan2(o.x-e.x,o.z-e.z);if(r==="charger")return Wo(n,{id:s,position:e,facing:a,startDelaySeconds:i},o);if(r==="shooter"){const l=Vo(n,s,e,a);return l.phaseEndsAt=n.timeSeconds+i,l.lastSeen=o,l}const c=dd(n,{id:s,position:e,species:r,delay:i});return c.facing=a,c}function jm(n,t,e,i,s){if(vn(t,t,1,e))return!1;for(const r of n.entities.values()){if(r===s)continue;if(r.kind==="trap"&&In(fd(r),{position:t,radius:1}))return!1;if(r.kind!=="summon"&&!ie(r)?.hp)continue;const o=r.kind==="player"?i:r.radius+1.4;if(Math.hypot(r.position.x-t.x,r.position.z-t.z)<o)return!1}return!0}function Kl(n,t,e){const{halfWidth:i,halfDepth:s}=es,r=[];for(let o=2-i;o<=i-2;o+=3)for(let a=2-s;a<=s-2;a+=3){const c={x:o,z:a};jm(n,c,t,5)&&r.push(c)}return r[Math.floor(e()*r.length)]}function Tw(n,t,e,i){const s=10+Math.floor(i()*6),r=3+Math.floor(i()*3),o=Ew(t,s),a=o.filter(d=>d.kind==="charger"),c=new Map;let l=0,u=!1;const h=t.chargers.length+t.shooters.length+(t.rift?.length??0);for(;l<r;){const d=o[l],f=l<h?d.position:Kl(n,t.obstacles,i);e.push(L0(n,d,f,d.delay)),l++}return{chargers:a,info:()=>({total:s,opening:r,summoning:c.size}),reserves:()=>u?0:s-e.length,cancel(){u=!0;for(const d of c.keys())n.entities.delete(d.id);c.clear()},step(d){if(u)return;const f=Math.min(s,r+Math.floor(d/ph)*ph);if(l>=f&&!c.size)return;if(l<f)for(const x of e)x.kind==="charger"&&!ie(x)?.hp&&n.entities.delete(x.id);else if(![...c.keys()].some(x=>n.tick>=x.readyAt))return;const p=Fo(n);for(;l<f;){const x=Kl(n,p,i);if(!x)break;const m=o[l++],g={id:"summon-"+m.id,kind:"summon",position:x,facing:0,radius:1,readyAt:n.tick+mh};c.set(g,m),n.entities.set(g.id,g)}for(const[x,m]of c)if(!(n.tick<x.readyAt)){if(!jm(n,x.position,p,2,x)){const g=Kl(n,p,i);g&&(x.position=g),x.readyAt=n.tick+mh;continue}c.delete(x),n.entities.delete(x.id),e.push(L0(n,m,x.position,.55))}}}}function Aw(n){const t=n,e=new Dt,i=new Ot({color:11371007,transparent:!0,depthWrite:!1}),s=new Ot({color:16114431}),r=new _e(.9,1,14,1,0,Math.PI*.55),o=new _e(.82,.9,6),a=new Rt(o,s);a.rotation.x=-Math.PI/2,a.position.y=.09,e.add(a);for(let c=0;c<3;c++){const l=new Rt(r,i);l.rotation.set(-Math.PI/2,0,c*Math.PI*2/3),l.position.y=.08,e.add(l)}return{root:e,update(c,l){const u=1-(t.readyAt-l.tick)/mh;i.opacity=.54+.46*u,a.scale.setScalar(1-u*.82),Qe?.matches||(e.rotation.y=u*Math.PI)},dispose(){r.dispose(),o.dispose(),s.dispose(),i.dispose()}}}const Pr={x:1.65,z:.26},Zc={x:2.8,z:.4},oi={x:.7,z:.7};function Le(n,t,e,i=!1){return{id:n,kind:"obstacle",position:t,halfExtents:e,breakable:i,facing:0,radius:Math.hypot(e.x,e.z)}}const Rw={obstacles:[Le("run-outpost-barrier",{x:0,z:1.9},Pr,!0),Le("run-outpost-wall",{x:0,z:5.2},Zc),Le("run-outpost-pillar",{x:5,z:-.8},oi)],chargers:[{id:"run-outpost-charger",position:{x:0,z:-5.5},startDelaySeconds:.25}],shooters:[{id:"run-outpost-shooter",position:{x:8.5,z:-7},firstAimSeconds:.85}]},D0={obstacles:[Le("run-vitality-barrier",{x:-2.6,z:2.3},Pr,!0),Le("run-vitality-wall",{x:-4.6,z:5.1},Zc),Le("run-vitality-pillar",{x:4.8,z:1.9},oi)],chargers:[{id:"run-vitality-charger-left",position:{x:-3,z:-6},startDelaySeconds:.65},{id:"run-vitality-charger-right",position:{x:7,z:-2.5},startDelaySeconds:1.8}],shooters:[{id:"run-vitality-shooter",position:{x:-9,z:-7.5},firstAimSeconds:2.65}]},N0={obstacles:[Le("run-thunder-barrier",{x:4,z:2},Pr,!0),Le("run-thunder-wall",{x:4.8,z:4.7},Zc),Le("run-thunder-pillar",{x:-3.8,z:-.8},oi)],chargers:[{id:"run-thunder-charger",position:{x:3.6,z:-6.2},startDelaySeconds:.55}],shooters:[{id:"run-thunder-shooter-left",position:{x:-8.5,z:-5.5},firstAimSeconds:1.25},{id:"run-thunder-shooter-right",position:{x:9.3,z:-3.8},firstAimSeconds:2.7}]},Cw=[[Le("tram-left",{x:-5,z:1},oi),Le("tram-right",{x:5,z:1},oi),Le("tram-rail",{x:0,z:5},Pr,!0)],[Le("ring-west",{x:-6,z:4},Zc),Le("ring-east",{x:5,z:2},Pr,!0),Le("ring-north",{x:0,z:-4},oi),Le("ring-south",{x:1,z:6},oi)]],Pw=[Le("rift-west",{x:-7,z:1},oi),Le("rift-east",{x:7,z:1},oi),Le("rift-south",{x:0,z:6},Pr,!0)];function pd(n,t=0){const e=(t&4)===0;return n===3===e?0:1}function Ac(n,t){return n===1?"Trạm tiền tiêu":n===2?"Khu phong tỏa":n===6?"Giao lộ Khe Nứt":n===5?"Chốt Khe Nứt":n!==3&&n!==4?Bi[n].name:pd(n,t)===0?"Ga đổ nát":"Đường vành đai"}function Kc(n,t,e){if(n===6)return{obstacles:[],chargers:[],shooters:[]};if(n===1)return Rw;const i=t==="thunder"||t==="hammer";if(n===2)return e===void 0||(e&1)===0?i?N0:D0:i?D0:N0;const s=(e??0)&2?-1:1;if(n===5){const d=i?{id:"escort",species:"spore",position:{x:8*s,z:-7},delay:2}:{id:"escort",species:"reaper",position:{x:-8*s,z:-7},delay:.6};return{obstacles:Pw,chargers:[],shooters:[],rift:[{id:"warden",species:"warden",position:{x:0,z:-6},delay:.5},d]}}const r={x:-9*s,z:-7},o={x:9*s,z:-7},a=[{id:"run-lead",position:r,startDelaySeconds:.4}],c=[{id:"run-rear",position:o,firstAimSeconds:1.45}],l={x:-8*s,z:7};if(i?c.push({id:"run-support",position:l,firstAimSeconds:2.5}):a.push({id:"run-wing",position:l,startDelaySeconds:1.65}),n!==3&&n!==4)throw new Error("Cần cấu hình tầng cho phòng "+n);const u=Cw[pd(n,e)],h=[{id:"sickle-west",species:"reaper",position:{x:-3,z:-8},delay:.2},{id:"sickle-east",species:"reaper",position:{x:3,z:-8},delay:1.2}];return n>=4&&h.push({id:"spore",species:"spore",position:{x:9*s,z:7},delay:1.3}),{obstacles:u,chargers:a,shooters:c,rift:h}}function k0(n,t,e){const i=Kc(n,t,e);if(n===6)return i;const s=[...i.rift??[]];function r(o,a,c,l){s.push({id:"district-"+s.length,species:o,position:{x:a,z:c},delay:l})}return(n===1||n===2||n===4)&&r("shield",-12,-3,1.4),(n===2||n===3)&&r("miner",12,4,2.1),n===5&&(r("shield",11,-3,1.7),r("miner",-12,4,2.2),r("reaper",-13,-8,2.8),r("reaper",13,-8,3.4),r("spore",11,8,4),r("reaper",-9,9,4.6)),{...i,rift:s}}function Iw(n){const t=[];if(n)for(const e of[-5,5])for(const i of[-3.8,3.8])t.push({...Le("cargo-"+e+"-"+i,{x:e,z:i},{x:1.75,z:1.35}),surface:"cargo"});else for(let e=-2;e<=2;e++)t.push({...Le("shutter-"+e,{x:e*3,z:-2.8},{x:1.49,z:.26},!0),surface:"shutter"});return{obstacles:t,chargers:[],shooters:[{id:"sentry",position:{x:0,z:-8.5},firstAimSeconds:1.4}],rift:[{id:"guard",species:"shield",position:{x:-9.5,z:-5.5},delay:1.3},{id:"scythe",species:"scythe",position:{x:9.5,z:1},delay:.5},{id:"flank",species:"reaper",position:{x:-10,z:5},delay:2.8}]}}function gh(n){const t=zi(n);if(!t)return(n.hero?k0:Kc)(n.room,n.reward,n.route);switch(t.layout){case"outpost":return{obstacles:[{...Le("evac",{x:-5,z:-3},{x:2.45,z:1}),surface:"car"}],chargers:[{id:"ram",position:{x:2,z:-8},startDelaySeconds:.55}],shooters:[{id:"eye",position:{x:-8,z:-8},firstAimSeconds:1.45}],rift:[{id:"guard",species:"shield",position:{x:11,z:4},delay:2.1}]};case"sinkhole":return{obstacles:[-7.6,-1.7,5.5].map((e,i)=>({...Le("pit-"+i,{x:0,z:e},{x:5,z:[1.5,.85,1.9][i]}),surface:"pit"})),chargers:[{id:"ram",position:{x:11,z:1},startDelaySeconds:.9}],shooters:[{id:"eye",position:{x:-10,z:-6},firstAimSeconds:1.5}],rift:[{id:"hunter",species:"reaper",position:{x:-9,z:3},delay:.6},{id:"mine",species:"miner",position:{x:12,z:-8},delay:2.3},{id:"spore",species:"spore",position:{x:5,z:10},delay:3.2}]};case"platform":return{obstacles:[],chargers:[],shooters:[-1,1].map(e=>({id:"eye-"+e,position:{x:e*11,z:e*6},firstAimSeconds:2+e*.75})),rift:[{id:"hunter",species:"reaper",position:{x:0,z:-9},delay:.6},{id:"guard",species:"shield",position:{x:-9,z:1},delay:1.9},{id:"scythe",species:"scythe",position:{x:8,z:-3},delay:2.5},{id:"spore",species:"spore",position:{x:0,z:10},delay:3}]};case"signals":{const e=[];for(const i of[-4.5,4.5]){const s="silk-"+i;e.push({...Le(s,{x:0,z:i},{x:5,z:.15}),surface:"silk"});for(const r of[-5.5,5.5])e.push({...Le(s+"-"+r,{x:r,z:i},oi),surface:"nest",webId:s})}return{obstacles:e,chargers:[-1,1].map(i=>({id:"ram-"+i,position:{x:2*i,z:10*i},startDelaySeconds:1.45+i*.85})),shooters:[{id:"eye",position:{x:12,z:-6},firstAimSeconds:1.5}],rift:[{id:"guard",species:"shield",position:{x:10,z:1},delay:1.2},{id:"mine",species:"miner",position:{x:-12,z:7},delay:2.8},{id:"hunter",species:"reaper",position:{x:-10,z:-1},delay:2},{id:"spore",species:"spore",position:{x:-7,z:-9},delay:3.6}]}}case"junction":return{obstacles:[-1,1].map(e=>({...Le("carriage-"+e,{x:7*e,z:3.8*e},{x:3.7,z:1.15}),surface:"train"})),shooters:[{id:"eye",position:{x:-12,z:6},firstAimSeconds:2}],chargers:[{id:"ram",position:{x:12,z:-5},startDelaySeconds:1.65}],rift:[{id:"warden",species:"warden",position:{x:0,z:-7},delay:.75},{id:"hunter",species:"reaper",position:{x:-10,z:0},delay:2.5},{id:"mine",species:"miner",position:{x:-3,z:10},delay:3.2}]};case"summit":case"varkha":return{chargers:[],shooters:[],obstacles:[]};case"lanes":case"warehouse":return Iw(t.layout==="warehouse");default:return k0(t.layout,null,(n.route??0)&3)}}function xh(n){const t=new Map([["Húc Giáp",n.chargers.length],["Gai Nhãn",n.shooters.length]]);for(const e of n.rift??[]){const{name:i}=Tc[e.species];t.set(i,(t.get(i)??0)+1)}return[...t].filter(([,e])=>e).map(([e,i])=>i+" "+e).join(" · ")}const Jl=Math.round(1/Ge.stepSeconds),Ql=2,Lw=5e-4;function Ja(n){return n.kind==="player"?void 0:ie(n)}function U0(n,t,e,{state:i}){const s={...t,radius:e};for(const r of i.entities.values()){const o=Ja(r);!o||o.hp<=0||n.targets.get(r)==="core"||(In(t,r)?n.targets.set(r,"core"):In(s,r)&&n.targets.set(r,"edge"))}}function z0(n,t,e,i,s,r=!1){n.dispatch({type:"attack",attack:{id:t,sourceId:e,targetId:i.id,area:{shape:"circle",center:i.position,radius:0},damage:s,impact:r?"heavy":"light",stunSeconds:r?1:void 0}}),n.dispatch({type:"attack-ended",attackId:t})}function Qa(){const n=new Map,t=new Map;return{simulation:{reset(){n.clear(),t.clear()},command(e){e.type==="attack-ended"&&n.delete(e.attackId)},step(e,i){const{state:s}=i;for(const c of s.entities.values())c.kind==="special-landing"&&s.timeSeconds-c.createdAt>=Re.landingFlashSeconds&&s.entities.delete(c.id);const r=Qt(s);if(!r)return;for(const[c,l]of t){const{target:u}=l,h=Ja(u);s.entities.get(u.id)!==u||!h||h.hp<=0?(u.electrifiedUntil=0,t.delete(c)):s.tick+1>=l.nextTick&&(z0(i,`${c}-tick-${Ql-l.ticksLeft+1}`,r.id,u,l.damage),l.nextTick+=Jl,l.ticksLeft-=1,l.ticksLeft||t.delete(c))}const o=r.specialFlight;if(!o||(U0(o,{shape:"capsule",from:o.sampledPosition,to:r.position,radius:Re.pathCore},Re.pathOuter,i),o.sampledPosition=r.position,s.tick!==o.landingTick))return;U0(o,{shape:"circle",center:r.position,radius:Re.landingCore},Re.landingOuter,i);for(const[c,l]of o.targets){if(s.entities.get(c.id)!==c||(Ja(c)?.hp??0)<=0)continue;const u=`${o.id}-impact-${c.id}`;n.set(u,c);const h=l==="core";z0(i,u,r.id,c,Xn(r.hero,Re.damage)*(h?1:.5),h)}const a={id:`${o.id}-landing`,kind:"special-landing",position:r.position,radius:Re.landingOuter,facing:r.facing,createdAt:s.timeSeconds};s.entities.set(a.id,a)},event(e,{state:i}){if(e.type!=="hit")return;const s=n.get(e.attackId);if(!s||s.id!==e.targetId||i.entities.get(s.id)!==s)return;n.delete(e.attackId);const r=Ja(s);!r||r.hp<=0||(t.set(e.attackId,{target:s,damage:r.maxHp*Lw,nextTick:i.tick+Jl,ticksLeft:Ql}),s.electrifiedUntil=(i.tick+Ql*Jl)*Ge.stepSeconds)}},views:{"special-landing":n3}}}function Dw(n){const t=new Dt,e=new Dt;t.add(e);const i=new Jt({color:4413798,roughness:.64}),s=new Jt({color:10507069,roughness:.64}),r=new Ot({color:16756352}),o=new Ot({color:12045265}),a=new Ot({transparent:!0,depthWrite:!1}),c=new Ot({color:16770427}),l=new Rt(new Ce(.46,.52,.18,8),i);l.position.y=.09,l.castShadow=!0,t.add(l);const u=new Rt(new Ce(.14,.24,1.05,8),i);u.position.y=.64,u.castShadow=!0,e.add(u);const h=new Rt(new Ce(.41,.52,.68,8),s);h.position.y=1.32,h.castShadow=!0,e.add(h);const d=new Rt(new Ce(.49,.51,.12,8),r);d.position.y=1.16,e.add(d);const f=new Rt(new _e(.245,.341,32),o);f.rotation.x=-Math.PI/2,f.position.y=1.664,e.add(f);const p=new Rt(new Ce(.125,.125,.025,16),r);p.position.y=1.666,e.add(p);const x=new Rt(new _e(n.radius-.065,n.radius,32),o);x.rotation.x=-Math.PI/2,x.position.y=.027,t.add(x);const m=new Rt(new _e(.82,1,32),a);m.rotation.x=-Math.PI/2,m.position.y=.04,t.add(m);const g=new Dt,M=new Ln(.115);for(let S=0;S<3;S+=1){const A=S*2*Math.PI/3,R=new Rt(M,c);R.position.set(.56*Math.cos(A),0,.56*Math.sin(A)),g.add(R)}g.position.y=1.96,t.add(g);const y=new Ot({color:Ho,transparent:!0,opacity:.74,depthWrite:!1}),_=new Rt(new _e(n.radius+.09,n.radius+.18,8),y);_.rotation.x=-Math.PI/2,_.position.y=.049,t.add(_);const T=document.createElement("canvas");T.width=128,T.height=20;const w=T.getContext("2d"),v=new Op(T);v.colorSpace=yn;const b=new Fh({map:v,depthWrite:!1}),C=new Np(b);C.scale.set(1.5,.235,1),t.add(C);let E=-1;return{root:t,update(S,A){if(!yr(S)){t.visible=!1;return}t.visible=!0;const{hp:R,maxHp:I,stunUntil:L,interruptUntil:z,flash:F}=S.practice,H=A.timeSeconds,q=R===0,Z=!q&&L>H,k=!q&&z>H,O=Qe?.matches??!1,B=Jh(S)?Math.max(0,((F?.until??0)-H)/ep):0,G=F?.impact==="heavy",$=.5+.5*Math.sin(H*5);e.scale.y=q?.22:1,e.rotation.x=Z?.15:O?0:(G?.24:.09)*B,s.color.setHex(B>0?G?16749142:16769202:10507069),r.color.setHex(q?5465448:Z?16770427:k?16547922:16756352),d.scale.setScalar(q||Z||k||O?1:1+.06*$),o.color.setHex(q?7177612:Z?16770427:12045265),m.visible=B>0&&!O,m.scale.setScalar(.68+(G?.62:.34)*(1-B)),a.color.setHex(G?16749142:16773590),a.opacity=B,g.visible=Z,g.rotation.y=O?0:H*6,_.visible=!q&&(S.electrifiedUntil??0)>H,C.position.y=q?.68:2.32,R!==E&&(w.fillStyle="#91aab1",w.fillRect(0,0,128,20),w.fillStyle="#17242d",w.fillRect(2,2,124,16),w.fillStyle="#a1e8c3",w.fillRect(2,2,124*R/I,16),v.needsUpdate=!0,E=R)},dispose(){t.traverse(S=>{S instanceof Rt&&S.geometry!==M&&S.geometry.dispose()}),M.dispose();for(const S of[i,s,r,o,a,c,b,y])S.dispose();v.dispose()}}}const Nw=[{x:-.95,z:-3.4},{x:.95,z:-3.4},{x:4.8,z:-4.5}],F0=100,kw=2,Uw=.32;function zw(n,t){const e=n.stunSeconds??0;if(!Number.isFinite(n.area.radius)||n.area.radius<0||!Number.isFinite(n.damage)||n.damage<0||!Number.isFinite(e)||e<0||t.state.entities.get(n.sourceId)?.kind!=="player")return;const i=t.state.timeSeconds;for(const s of t.state.entities.values()){if(n.targetId!==void 0&&s.id!==n.targetId||!yr(s))continue;const r=s.practice,o=s.damageTakenMultiplier??1;if(o<=0||r.hp===0||r.hitAttackIds.has(n.id)||!In(n.area,s))continue;r.hitAttackIds.add(n.id);const a=i>=r.stunUntil&&i>=r.interruptUntil;n.impact==="heavy"&&a&&(r.interruptUntil=i+Uw),e>0&&(r.stunUntil=Math.max(r.stunUntil,i+e)),r.flash={impact:n.impact,until:i+ep};const c=Math.min(r.hp,n.damage*o);r.hp-=c,n.lift&&e>0&&r.hp>0&&(s.launch={start:i,duration:n.lift}),t.emit({type:"hit",attackId:n.id,sourceId:n.sourceId,targetId:s.id,damage:c,impact:n.impact,stunSeconds:e}),r.hp===0&&(r.respawnAt=i+kw,t.emit({type:"entity-defeated",entityId:s.id}))}}const Fw={simulation:{reset({state:n}){for(const[t,e]of Nw.entries()){const i={id:`practice-target-${t+1}`,kind:"target",position:e,radius:.62,facing:0,practice:{spawn:e,maxHp:F0,hp:F0,hitAttackIds:new Set,stunUntil:0,interruptUntil:0,respawnAt:0,flash:null}};n.entities.set(i.id,i)}},command(n,t){if(n.type==="attack"&&zw(n.attack,t),n.type==="attack-ended")for(const e of t.state.entities.values())yr(e)&&e.practice.hitAttackIds.delete(n.attackId)},step(n,{state:t}){for(const e of t.entities.values()){if(!yr(e))continue;const i=e.practice;i.hp>0||t.timeSeconds<i.respawnAt||(e.position=i.spawn,delete e.rootedUntil,delete e.burningUntil,delete e.launch,i.hp=i.maxHp,i.stunUntil=0,i.interruptUntil=0,i.respawnAt=0,i.flash=null)}}},views:{target:Dw}};function O0(n){const t=Qt(n),e=t.fighter??t.caster,i=(s=0)=>Math.max(0,s-n.tick);return{sap:t.fighter?.sap??0,decay:i(t.fighter?.decay),dash:t.dash.readyTicks.map(i),secondary:i(e?.secondary),ultimate:i(e?.ultimate),hammer:i(t.nextThrowTick)}}function tg(n,t,e){const{room:i,hero:s,hp:r,maxHp:o,maxEnergy:a,dashCapacity:c,thunderRank:l}=t,u=Qt(n);if(ai(u,o).hp=r,u.facing=Math.PI,u.training=e,a!==void 0&&(u.maxEnergy=a),Nm(n,e?"practice":`run-room-${i}`),s){u.hero=s,(s.form==="grass"||s.form==="earth")&&(u.fighter=w3(s.form)),s.form==="earth"&&(u.armor=s.armor),s.form==="wind"&&(u.wing=wS()),(s.form==="ice"||s.form==="fire")&&(u.caster=$y()),v0(u,{capacity:s.dash===3?3:void 0,minIntervalSeconds:e||s.chain?0:.5});const h=t.resources;if(h){u.fighter&&(u.fighter.hadArmor=!!u.armor,u.fighter.sap=h.sap,u.fighter.decay=h.decay),u.dash.readyTicks=u.dash.readyTicks.map((f,p)=>h.dash[p]??0),u.nextThrowTick=h.hammer;const d=u.fighter??u.caster;d&&(d.secondary=h.secondary,d.ultimate=h.ultimate)}}else if(c===3){const h=id[(l??1)-1];u.hammerBonus=h.hammerBonus,v0(u,{capacity:3,minIntervalSeconds:h.interval})}return u}function eg(){return[xo,Ka,{simulation:C3},{simulation:AS},{simulation:jy},Qa()]}function Ow(n){const t={simulation:{reset({state:e}){e.bounds=ce,tg(e,n(),!0)}}};return[jh(),t,...eg(),Fw]}function Bw(n,t){const e=Qt(n);if(!e?.hero||n.paused)return;for(const s of n.entities.values())s.kind==="projectile"&&"distanceTravelled"in s&&n.entities.delete(s.id);const i="test-clear-"+n.tick;t({type:"attack",attack:{id:i,sourceId:e.id,impact:"heavy",area:{shape:"circle",center:{x:0,z:0},radius:50},damage:9999}}),t({type:"attack-ended",attackId:i})}function B0(n,t){return Math.atan2(t.x-n.x,t.z-n.z)}function Hw(n,t=Math.random,e=Math.random){let i=0,s="fighting",r=Kc(1,null),o=[],a,c=!1,l=!1;const u=Mw(t),h=u.module.simulation,d={views:{...u.module.views,boss:y=>y.id===ud?iw():u.module.views.boss(y)},simulation:{reset(y){if(!l)return;h.reset?.(y);const _=Bo(y.state);_.webEnabled=c,o.push(_)},command(y,_){l&&h.command?.(y,_)},step(y,_){if(l){h.step?.(y,_);for(const{id:T}of fh){const w=_.state.entities.get(T);w&&!o.includes(w)&&o.push(w)}}}}},f={views:{summon:Aw},simulation:{command(y){y.type==="attack"&&y.attack.id.startsWith("test-clear-")&&a?.cancel()},reset({state:y}){const _=n(),{room:T,phase:w,hero:v}=_;c=!!_.floorZero;const b=zi(_)?.layout??T;l=is(_)&&w!=="rest",y.bounds=v&&!l?es:ce,r=w==="rest"?{obstacles:[],chargers:[],shooters:[]}:gh(_),v&&!l&&w!=="rest"&&typeof b=="number"&&bw(y,b),w!=="rest"&&(b==="sinkhole"||b==="platform")&&Sw(y,b),s="fighting",i=0,o=[];const C=tg(y,_,!1);if(a=void 0,b==="summit"&&w!=="rest"){o.push(jb(y));return}if(v&&w!=="rest"&&zi(_)?.role==="normal"){a=Tw(y,r,o,e);return}for(const E of r.rift??[])o.push(dd(y,E));for(const E of r.chargers)o.push(Wo(y,{...E,facing:B0(E.position,C.position)},C.position));for(const{id:E,position:S,firstAimSeconds:A}of r.shooters){const R=Vo(y,E,S,B0(S,C.position));R.phaseEndsAt=y.timeSeconds+A,R.lastSeen=C.position,o.push(R)}}}};function p(y){const _=y.simulation;return _?{...y,simulation:{..._,command(T,w){s==="fighting"&&_.command?.(T,w)},step(T,w){s==="fighting"&&_.step?.(T,w)}}}:y}function x(){let y=0;for(const _ of o)(ie(_)?.hp??0)>0&&y++;return y}function m(){return x()+(a?.reserves()??0)}const g={simulation:{step(y,{state:_}){if(s==="fighting"){if(i=_.tick,ie(Qt(_))?.hp===0){s="defeat",a?.cancel();return}if(a?.step(o.length-x()),l&&u.result()==="victory"||m()===0&&!ld(_)){if(!l||c)for(const T of o)_.entities.delete(T.id);for(const T of _.entities.values())(T.kind==="trap"||c&&["obstacle","projectile","egg"].includes(T.kind))&&_.entities.delete(T.id);s="cleared"}}}}},M=[jh(),f,Yc(()=>r.obstacles),...eg(),cw(),cd(()=>l?fh:a?.chargers??r.chargers,{spawnOnReset:!1}),{simulation:sd(Qt),views:{shooter:od,projectile:ad}},ww(m),d,{simulation:ew(Qt)}].map(p);return{boss:u,modules:[...M,g],result:()=>s,remaining:m,waveInfo:()=>a?.info(),stats:()=>({ticks:i,kills:o.length-x()})}}const Gw={web:"Bắn tơ · Né ngang",charge:"Húc lưỡi hái",fissures:"Nứt liên tiếp",quake:"Bổ chấn động"};function _s(n,t){n.textContent!==t&&(n.textContent=t)}function Vw(n){return n.exposedCore?"Lộ lõi · Áp sát phản công":n.interruptible?"Lấy đà · Có thể ngắt":n.stage==="breaking"?"Ngủ đông":n.stage==="staggered"?"Đã ngắt đòn":n.stage==="defeated"?"Đã hạ gục":n.attack?Gw[n.attack]+(n.guarded?" · Giáp chống choáng":""):"Áp sát"}function Ww(n){const t=document.createElement("section");t.className="boss-hud",t.setAttribute("aria-labelledby","boss-hud-name"),t.innerHTML=`
    <div class="boss-hud-heading">
      <h2 id="boss-hud-name">${i0}</h2>
      <output class="boss-hud-phase">Pha 1 · Giáp nguyên</output>
    </div>
    <div class="boss-hud-track" style="--boss-threshold:${(1-yc)*100}%">
      <progress aria-label="Máu Varkha" aria-description="Ngủ đông 5 giây ở mốc 50 phần trăm" max="${ur}" value="${ur}"></progress>
      <span aria-hidden="true" class="boss-hud-threshold"></span>
    </div>
    <div class="boss-hud-detail">
      <output class="boss-hud-health">Varkha ${ur}/${ur} HP</output>
      <output class="boss-hud-action">Áp sát</output>
    </div>`,n.before(t);const e=t.querySelector(".boss-hud-phase"),i=t.querySelector(".boss-hud-health"),s=t.querySelector(".boss-hud-action"),r=t.querySelector(".boss-hud-track progress"),o=t.querySelector("h2"),a=t.querySelector(".boss-hud-track"),c=document.createElement("span");return c.className="boss-hud-threshold",c.style.left="35%",c.hidden=!0,a.append(c),{element:t,update(l){const u=Ec(l);if(t.hasAttribute("data-duel")!==!!u&&(t.toggleAttribute("data-duel",!!u),c.hidden=!u,_s(o,u?"Kharvex · Đao Dực":i0),a.style.setProperty("--boss-threshold",u?"70%":(1-yc)*100+"%"),r.setAttribute("aria-label",u?"Máu Kharvex":"Máu Varkha"),r.setAttribute("aria-description",u?"Đổi chuỗi ở 70% và 35%":"Ngủ đông 5 giây ở mốc 50 phần trăm"),r.max=u?ie(u).maxHp:ur),u){const{hp:M,maxHp:y}=ie(u),[_]=hd[u.stage],T=u.stage==="stuck"||u.stage==="recover";t.toggleAttribute("data-opening",T),t.dataset.phase!==String(u.phase)&&(t.dataset.phase=String(u.phase)),_s(e,"Pha "+u.phase+"/3"),_s(s,T?_+" · Phản công":_),_s(i,"Kharvex "+Math.ceil(M)+"/"+y+" HP"),r.value!==M&&(r.value=M);return}const h=Bo(l),d=ie(h);if(!h||!d)return;const{pose:f}=h,p=String(f.phase);t.dataset.phase!==p&&(t.dataset.phase=p),t.toggleAttribute("data-opening",f.exposedCore||f.interruptible);const x=f.stage==="breaking";_s(e,x?"Ngủ đông · Miễn sát thương":f.phase===1?"Pha 1 · Giáp nguyên":"Pha 2 · Giáp vỡ");const m=x?[...l.entities.values()].filter(M=>M.kind==="egg").length:0,g=((Qt(l)?.webbedUntilTick??-1)-l.tick)/60;_s(s,g>0?"Dính tơ · −25% tốc chạy · "+g.toFixed(1)+" s":x?"Trứng "+m+"/3 · "+Math.max(0,f.stageEndsAt-l.timeSeconds).toFixed(1)+" s":f.interruptible&&(Qt(l)?.fighter||Qt(l)?.wing||Qt(l)?.hero?.form==="fire")?"Lấy đà · Né ngang":Vw(f)),_s(i,`Varkha ${Math.ceil(d.hp)}/${d.maxHp} HP`),r.value!==d.hp&&(r.value=d.hp)}}}function H0(n){return n.key==="Enter"||n.key===" "||["Enter","NumpadEnter","Space"].includes(n.code)}function qw(n,{canPlay:t,resume:e,canvas:i}){let s=null,r=null;function o(){s=r=null}let a=!1;window.addEventListener("mousedown",c=>{c.button===0&&(c.detail<=1?a=c.detail===1&&c.target instanceof Node&&e.contains(c.target):a&&c.target===i&&(c.preventDefault(),c.stopPropagation()))},{capture:!0});for(const[c,l]of n)c.addEventListener("keydown",u=>{H0(u)&&(u.preventDefault(),!u.repeat&&!u.altKey&&!u.ctrlKey&&!u.metaKey&&!u.isComposing&&t()&&(s={button:c,code:u.code||u.key}))}),c.addEventListener("keyup",u=>{H0(u)&&(u.preventDefault(),!(s?.button!==c||s.code!==(u.code||u.key))&&(s=null,!u.altKey&&!u.ctrlKey&&!u.metaKey&&!u.isComposing&&t()&&l()))}),c.addEventListener("blur",()=>{s?.button===c&&(s=null)}),c.addEventListener("pointerdown",u=>{r=u.button===0&&u.isPrimary&&t()?{button:c,id:u.pointerId,released:!1}:null}),c.addEventListener("pointerup",u=>{r?.button===c&&u.pointerId===r.id&&u.button===0&&(r.released=!0)}),c.addEventListener("click",u=>{const h=r;r=null,t()&&(u.detail===0||u.detail===1&&h?.button===c&&h.released)&&l()});return window.addEventListener("pointercancel",o),window.addEventListener("blur",o),document.addEventListener("visibilitychange",o),o}const vh={vitality:{name:"Sinh lực",effect:"+25 HP hiện tại và tối đa",enemies:"2 Húc Giáp · 1 Gai Nhãn"},thunder:{name:"Bước sấm",effect:"3 lượt Dash · HP giữ nguyên khi vào phòng",enemies:"1 Húc Giáp · 2 Gai Nhãn"}};function Xw(n,t){const e=(n.combatTicks??0)+(n.phase==="fighting"?t:0),i=Math.floor(e*Ge.stepSeconds);return[Math.floor(i/60),i%60].map(s=>String(s).padStart(2,"0")).join(":")}function fr(n){const{room:t,route:e}=n,i=zi(n)?.name??Ac(t,e);return`Phòng ${t}/${ed(n)} · ${i}`}function ao(n){const{hero:t,collected:e,reward:i,route:s,thunderRank:r=0,maxHp:o,maxEnergy:a=Re.maxEnergy}=n;if(t)return gn[t.form].name+" · "+(e?.length?Sh[e[e.length-1]][1]+" ("+e.length+(n.testStart?" đã nhận":"/"+Hm(n))+")":gn[t.form].weapon);if(!i)return"Chưa chọn";if(s===void 0&&(i==="vitality"||i==="thunder"))return`${vh[i].name} · ${vh[i].effect}`;const c=[];if(o>rs&&c.push(`+${o-rs} HP`),a>Re.maxEnergy&&c.push(`+${a-Re.maxEnergy} Mana`),r){const{hammerBonus:l,interval:u}=id[r-1];c.push("3 Dash"),l&&c.push(`Búa +${l}/+${l/2}`),u<.5&&c.push("Dash cách 0,35 s")}return c.join(" · ")}function $w(n,t){switch(n){case"intro":return"Sẵn sàng";case"fighting":return t?"Tạm dừng":"Đang đấu";case"rest":return"Đang nghỉ";case"choice":return"Chọn cổng";case"victory":return"Chiến thắng";case"defeat":return"Thất bại"}}function Yw(n,t){const{room:e,phase:i,reward:s,hp:r,maxHp:o}=n,{route:a}=n;if(i==="rest"){const c=n.maxEnergy??Re.maxEnergy;return{title:"Trạm tiếp tế",detail:`${n.recoveredHp?`Hồi ${Math.round(n.recoveredHp*10)/10} HP`:r===o?"Máu đã đầy":"Đã dùng tiếp tế"} · ${Math.ceil(r)}/${o} HP · ${n.hero?.form==="earth"?`${n.hero.armor}/${n.hero.armor} Giáp`:n.hero?.form==="wind"?`${cs}/${cs} lông vũ`:c+"/"+c+" năng lượng"}
Thưởng · ${ao(n)}`,primary:"Đến Giao lộ Khe Nứt"}}if(i==="intro"){if(a!==void 0){const c=zi(n);if(c){const d=c.role==="mini"?"Mini boss · Varkha":c.role==="boss"?"Boss cuối · Kharvex, Đao Dực":c.role==="elite"?"Tinh anh":typeof c.layout=="number"?"Bố cục tạm":c.layout==="warehouse"?"Phòng mẫu":"Phòng chiến đấu",f=t?`${t.total} quái · Mở đầu ${t.opening} · Tiếp viện sau mỗi ${ph} quái bị hạ.
`:c.role==="boss"||is(n)?"":xh(gh(n))+". ";return{title:fr(n),detail:`${c.scene} · ${d}
${f}${c.tip}`,primary:is(n)?"Bắt đầu trận Varkha":c.role==="boss"?"Bắt đầu trận Kharvex":`Bắt đầu phòng ${e}`}}if(is(n))return{title:fr(n),detail:"Varkha · Né húc, rời bãi nổ và tránh các đợt sóng. Khi Varkha còn 50% HP, phá ba trứng trong 5 giây trước khi chúng nở.",primary:"Bắt đầu trận Varkha"};const l=n.hero?.form==="wind",u=n.hero?.form==="grass"||n.hero?.form==="earth",h=[n.hero?"Né bẫy gai đỏ. Vòng ra sau Khiên Thép hoặc chờ nó húc hụt.":"Dụ Húc Giáp đâm tường rồi áp sát Gai Nhãn.",n.hero?"Rời tâm mìn trước khi nổ hoặc hạ Phóng Mìn để hủy đòn.":"Né ngang khi vệt ngắm chuyển đỏ.",u?"Lướt ngang tránh vòng chém rồi phản công bằng Dash-Strike.":l?"Thu lông để hất nhẹ Liềm Tốc khi nó áp sát.":n.hero?.form==="fire"?"Giữ khoảng cách và duy trì hiệu ứng đốt lên Liềm Tốc.":"Liềm Tốc chém trong vòng cam. Dash Strike ngắt được đòn.","Rời vòng tím của Bào Tử trước khi nó phát nổ.",u||l||n.hero?.form==="fire"?"Né dấu cam và dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu.":"Ngắt dấu cam, né dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu."][e-1];return{title:fr(n),detail:`${xh(gh(n))}. ${h}`,primary:`Bắt đầu phòng ${e}`}}return{title:fr(n),detail:s==="vitality"||s==="thunder"?`${vh[s].enemies}. ${ao(n)}.`:"1 Húc Giáp · 1 Gai Nhãn. Dùng tường cứng để né đạn và chặn cú húc.",primary:`Bắt đầu phòng ${e}`}}if(a!==void 0){const c=zi(n),l=i==="victory"?c?"Đã hạ Kharvex trên Đỉnh tháp neo":"Đã hạ Varkha":"Dừng ở "+(c?.name??Ac(e,a));return{title:i==="victory"?n.testStart?"Hoàn thành lượt test":c?"Hoàn thành Demo 4C":n.hero?"Hoàn thành Demo 3A":"Hoàn thành Hành trình 2B":"Keneji đã gục",detail:`${l} · ${Math.ceil(r)}/${o} HP
Thưởng · ${ao(n)}`,primary:"Chơi lại từ đầu"}}return{title:i==="victory"?"Hoàn thành Hành trình 2A":"Keneji đã gục",detail:`${fr(n)} · ${Math.ceil(r)}/${o} HP. Thưởng · ${ao(n)}.`,primary:"Chơi lại từ đầu"}}function Zw(n,t=!1,e=!1){const i=e?"Demo 4C · Tầng 0":t?"Demo 3A":"Hành trình 2A";document.title="Keneji · "+i,document.querySelector("#arena-mode").textContent=i;const s=document.querySelector("#run-tip h3"),r=document.querySelector("#run-tip p"),o=t?"Chọn cổng bằng chuột hoặc phím <kbd>1</kbd> / <kbd>2</kbd>. Nhấn <kbd>R</kbd> để chọn lại hệ.":r.innerHTML;let a=0;document.querySelector("#training-tip").hidden=!0,document.querySelector("#run-tip").hidden=!1,document.querySelector("#reset-label").textContent="Lượt mới",n.dataset.mode="run",n.setAttribute("aria-label",i+" 3D"),n.querySelector(".run-hud").hidden=!1;const c=n.querySelector("#run-time"),l=n.querySelector("#run-summary"),u=l.querySelector("#summary-rooms"),h=l.querySelector("#summary-kills"),d=l.querySelector("#summary-time");c.hidden=!t,n.toggleAttribute("data-journey",t);const f=n.querySelector("#run-room"),p=n.querySelector("#run-reward"),x=n.querySelector("#run-progress");return{update(m,g,M,y){const _=(m.testStart?"Test · ":"")+(m.phase==="rest"?"Trạm tiếp tế":fr(m)),T=`Thưởng · ${ao(m)}`,v=(m.phase==="victory"||m.phase==="choice"||m.phase==="rest"?m.room:m.room-1)-((m.testStart??1)-1),b=ed(m)-((m.testStart??1)-1);if(t){if(m.room!==a){a=m.room;const A=zi(m);s.textContent=A?.scene??(is(m)?"Hạ Varkha":No(m)?"Mở trạm tiếp tế":"Nâng cấp sau mỗi phòng"),A?r.textContent=A.tip:is(m)?r.textContent="Né liên tiếp 2–3 sóng vàng. Khi Varkha ngủ đông, phá 3 trứng trong 5 giây.":No(m)?r.textContent="Hạ cả Hộ Vệ và quái đi cùng. Trạm hồi tối đa 30% máu trước trận Varkha.":r.innerHTML=o}const E=Xw(m,M);c.textContent!==E&&(c.textContent=E);const S=m.phase==="rest"||m.phase==="victory"||m.phase==="defeat";S&&(u.textContent=v+"/"+b,h.textContent=String(m.kills),d.textContent=E),l.hidden===S&&(l.hidden=!S)}const C=m.phase==="fighting"?y&&g?`Đã hạ ${y.total-g}/${y.total}${y.summoning?" · Đang gọi "+y.summoning:""}`:g?`Còn ${g} quái`:"Chờ đạn tan":`Đã dọn ${v}/${b} phòng`;f.textContent!==_&&(f.textContent=_),p.textContent!==T&&(p.textContent=T),x.textContent!==C&&(x.textContent=C)}}}function ng(){let n=129733;return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}function Kw(n,t){const e=document.createElement("canvas");e.width=1024,e.height=768;const i=e.getContext("2d"),s=ng();i.setTransform(e.width/n,0,0,e.height/t,0,0),i.fillStyle="#434d4c",i.fillRect(0,0,n,t);for(let o=0;o<90;o+=1)i.fillStyle=o%3===0?"#77817c1a":"#141d2322",i.fillRect(s()*n,s()*t,.45+s()*5,.09+s()*2.4);for(let o=0;o<18e3;o+=1)i.fillStyle=o%2===0?"#1c262b44":"#9ea19528",i.fillRect(s()*n,s()*t,.016+s()*.075,.016+s()*.055);i.lineWidth=.032,i.strokeStyle="#293538";for(const o of[4,10,16]){i.beginPath(),i.moveTo(0,o),i.lineTo(n,o);for(let a=5+o%3;a<n;a+=6)i.moveTo(a,o-6),i.lineTo(a,o);i.stroke()}for(let o=0;o<34;o+=1){let a=s()*n,c=s()*t;if(!(a>5&&a<n-5&&c>4&&c<t-4)){i.beginPath(),i.moveTo(a,c);for(let l=0;l<6;l+=1)a+=(s()-.5)*.8,c+=(s()-.5)*.95,i.lineTo(a,c);i.stroke()}}i.strokeStyle="#a19b7977",i.lineWidth=.07,i.strokeRect(.28,.28,n-.56,t-.56),i.fillStyle="#b9b39b58";for(const o of[n*.32,n*.68])for(const a of[1.48,t-1.48])i.fillRect(o-.48,a,.96,.066),i.fillRect(o-.33,a+.14,.66,.044);for(let o=0;o<1200;o+=1)i.fillStyle="#47504d48",i.fillRect(s()*n,s()*t,.07,.028);const r=new Op(e);return r.colorSpace=yn,r.anisotropy=4,r}function Jw(n,t=!1){const{halfWidth:e,halfDepth:i,spawn:s}=t?es:ce,r=e*2,o=i*2,a=new Dt;n.add(a),n.fog=new Uc(1054746,37,72);const c=new Jt({map:Kw(r,o),roughness:.98}),l=new Jt({color:2634035,roughness:1}),u=new Jt({color:7831931,roughness:.94}),h=new Jt({color:6712933,roughness:.94}),d=new Jt({color:9276535,roughness:.98}),f=new Jt({color:6770759,roughness:1}),p=new Jt({color:3954007,metalness:.34,roughness:.72}),x=new Jt({color:10055758,roughness:.9}),m=new Ot({color:9671801}),g=new Ot({color:11702621});function M(E,S,A,R=!1){const I=new Rt(new Fe(...E),A);return I.position.set(...S),I.castShadow=R,I.receiveShadow=!0,a.add(I),I}const y=new Rt(new kn(130,130),l);y.rotation.x=-Math.PI/2,y.position.y=-.31,y.receiveShadow=!0,a.add(y),M([r+.68,.16,o+.68],[0,-.18,0],u),M([r,.16,o],[0,-.085,0],h);const _=new Rt(new kn(r,o),c);_.rotation.x=-Math.PI/2,_.receiveShadow=!0,a.add(_);const T=new Rt(new _e(.96,1.005,64),m);T.rotation.x=-Math.PI/2,T.position.set(s.x,.007,s.z),a.add(T);for(const E of[-1,1]){for(const S of[-e+1.05,e-1.05]){const A=E*(i-.74);for(let R=0;R<4;R+=1){const I=M([.084,.006,.64],[S+(R-1.5)*.2,.009,A],g);I.rotation.y=-Math.PI/4}}for(const S of[-10.8,-5.4,0,5.4,10.8])M([1.65,.012,.075],[S,-.297,E*(i+2.1)],m);for(const S of[-6.9,0,6.9])M([.075,.012,1.52],[E*(e+2.05),-.297,S],m)}const w=ng();function v(E,S){for(let A=0;A<10;A+=1){const R=.11+w()*.37;M([.16+w()*.65,R,.15+w()*.75],[E+(w()-.5)*2.8,-.28+R/2,S+(w()-.5)*1.7],A%4===0?f:h,!0).rotation.set((w()-.5)*.65,w()*Math.PI,.22)}}function b(E,S,A){const R=S<0?1:-1,I=S+R*.85;M([4.5,.19,2.2],[E,-.24,S],u),M([4.1,.34,1.9],[E,.03,S],f,!0);for(const[z,F]of[-1.75,-.42,1.73].entries()){const H=A*[1,.72,.46][z];M([.38,H,1.8],[E+F,H/2-.16,S],h,!0),M([.43,H*.74,.16],[E+F,H*.37-.12,I+R*.12],d,!0);const q=M([.05,.47,.05],[E+F+.09,H+.034,S+.1],x,!0);q.rotation.z=(z-1)*.22}M([1.74,.22,1.94],[E-1.05,A*.58,S],h,!0);const L=M([2.24,.24,1.48],[E+.78,.43,S],d,!0);L.rotation.z=-.3*R;for(const z of[-1.27,-1,-.73])M([.067,A*.52,.052],[E+z,A*.28,I],p,!0);v(E+.53,S+R*1.52)}t||(b(-8.7,-i-4.25,3.75),b(2.2,-i-4.3,2.76),b(10.2,i+4.8,2.45)),v(-8.3,i+2.45),v(2.7,i+2.55),v(10.3,-i-2.55);for(const E of[-1,1]){const S=E*(e+1.05);for(const A of[-5.4,3.8]){M([.72,.47,2.1],[S,-.04,A],h,!0),M([.63,.13,1.84],[S,.26,A],d,!0);for(const R of[-.65,0,.65])M([.035,.085,.25],[S-E*.37,.09,A+R],g);v(E*(e+3.2),A+1.7)}}const C=new Lo(16769732,2.5);C.position.set(-10,22,-12),C.castShadow=!0,C.shadow.mapSize.set(2048,2048),C.shadow.camera.left=-23,C.shadow.camera.right=23,C.shadow.camera.top=23,C.shadow.camera.bottom=-23,C.shadow.camera.far=57,C.shadow.normalBias=.026,n.add(C,new Wh(10602449,7435111,1.48))}function Qw(){const n=new Dt;n.renderOrder=100;const t=new Ot({color:11272180,transparent:!0,depthTest:!1,depthWrite:!1,fog:!1}),e=new Rt(new _e(.32,.376,40),t);e.rotation.x=-Math.PI/2,n.add(e);const i=new Rt(new kn(.09,.09),t);i.rotation.set(-Math.PI/2,0,Math.PI/4),n.add(i);for(let s=0;s<4;s+=1){const r=s*Math.PI/2,o=new Rt(new kn(.045,.19),t);o.rotation.set(-Math.PI/2,0,r),o.position.set(Math.sin(r)*.43,0,Math.cos(r)*.43),n.add(o)}return n}function G0(n,t,e){return t>e?(t+e)/2:mn.clamp(n,t,e)}function jw(n){const t=new Fc(-1,1,1,-1,.1,120),e={...au},i=new Ti(new V(0,1,0),0),s=new tm,r=new Nt,o=new V;let a=1,c=ce;const l=new V,u=new V,h={zoom:1,x:0,y:0};function d(){const x=mn.degToRad(e.azimuth),{halfWidth:m,halfDepth:g}=c,M=Math.abs(Math.cos(x)),y=Math.abs(Math.sin(x)),_=m*M+g*y+1.55,T=(m*y+g*M)*Math.sin(mn.degToRad(e.elevation))+1.5;return{spanX:_,spanY:T,halfSpan:Math.max(_/a,T)*(100/e.zoom)}}function f(){const x=d().halfSpan/h.zoom,m=.57;t.left=h.x-x*a,t.right=h.x+x*a,t.top=h.y+x+m,t.bottom=h.y-x+m,t.updateProjectionMatrix()}function p(){const x=mn.degToRad(e.azimuth),m=mn.degToRad(e.elevation),g=42,M=g*Math.cos(m);t.position.set(M*Math.sin(x),g*Math.sin(m),M*Math.cos(x)),t.lookAt(0,0,0),t.updateMatrixWorld(),f()}return p(),{camera:t,setBounds(x=ce){c=x,p()},resize(x,m){a=x/m,p()},configure(x){Object.assign(e,x),p()},follow(x,m=0,g=1){const M={zoom:1,x:0,y:0};if(x){const{spanX:y,spanY:_,halfSpan:T}=d(),w=T/tc.zoom,v=w*a,b=w*m;l.setFromMatrixColumn(t.matrixWorld,0),u.setFromMatrixColumn(t.matrixWorld,1),M.zoom=tc.zoom,M.x=G0(l.x*x.x+l.z*x.z,v-y,y-v),M.y=G0(u.x*x.x+u.z*x.z-b,w-_-2*b,_-w)}if(!(M.zoom===h.zoom&&M.x===h.x&&M.y===h.y)){for(const y of["zoom","x","y"]){const _=M[y]-h[y];h[y]=g>=1||Math.abs(_)<.001?M[y]:h[y]+_*g}f()}},screenToWorldDirection(x,m){const g=mn.degToRad(e.azimuth),M=Math.sin(g),y=Math.cos(g);return{x:x*y+m*M,z:-x*M+m*y}},projectPointer(x,m){const g=n.getBoundingClientRect();if(!g.width||!g.height||(r.set((x-g.left)/g.width*2-1,1-(m-g.top)/g.height*2),Math.abs(r.x)>1||Math.abs(r.y)>1)||(s.setFromCamera(r,t),!s.ray.intersectPlane(i,o)))return null;const{x:M,z:y}=o;return Math.abs(M)>c.halfWidth||Math.abs(y)>c.halfDepth?null:{x:M,z:y}}}}const Rc={preparing:1,locked:2,active:3},tE={windup:{text:"Húc Giáp đang lấy đà",phase:"preparing"},locked:{text:"Húc Giáp đã khóa hướng",phase:"locked"},charging:{text:"Húc Giáp đang húc",phase:"active"}},eE={aiming:{text:"Gai Nhãn đang ngắm",phase:"preparing"},locked:{text:"Gai Nhãn đã khóa hướng",phase:"locked"},volley:{text:"Gai Nhãn đang bắn",phase:"active"}},V0={web:{interruptible:"Varkha giăng tơ",warning:"Tơ đã khóa hướng · Né ngang",active:"Tơ đang bay"},charge:{interruptible:"Varkha lấy đà húc · Có thể ngắt",warning:"Varkha đã khóa hướng húc",active:"Varkha đang húc"},fissures:{interruptible:"Varkha sắp xé nứt",warning:"Vết nứt sắp bùng",active:"Vết nứt đang bùng"},quake:{interruptible:"Varkha giơ lưỡi hái",warning:"Varkha sắp bổ chấn động",active:"Sóng chấn động đang lan"}},W0={interruptible:"preparing",warning:"locked",active:"active"};function nE(n){let t;for(const r of n.telegraphs){const o=W0[r.state];if(t&&Rc[o]<=Rc[t.phase])continue;t={text:r.attack==="charge"&&r.id.endsWith("-echo")?o==="active"?"Vòng nổ trễ đang nổ":"Vòng nổ trễ sắp nổ":V0[r.attack][r.state],phase:o}}const{stage:e,attack:i,interruptible:s}=n.pose;if(!t&&i&&i!=="fissures"&&(e==="windup"||e==="locked"||e==="striking")){const r=e==="striking"?"active":s?"interruptible":"warning";t={text:V0[i][r],phase:W0[r]}}return t}function iE(n,t){let e=t;!e&&(Qt(n)?.webbedUntilTick??-1)>=n.tick&&(e={text:"Dính tơ · Chậm 25% · Vẫn Dash được",phase:"preparing"});for(const i of n.entities.values()){let s;if(i.kind==="charger"){const r=i.phase.kind;(r==="windup"||r==="locked"||r==="charging")&&(s=tE[r])}else if(i.kind==="shooter"){const{phase:r}=i;(r==="aiming"||r==="locked"||r==="volley")&&(s=eE[r])}else if(i.kind==="trap"&&i.warning){const r=Qt(n),o=i;r&&In(fd(o),r)&&(s={text:o.style==="rail"?"Rời ray điện!":o.style==="mine"?"Rời bãi mìn!":"Rời bẫy gai!",phase:"locked"})}else if(i.kind==="rift"){const{strike:r}=i;r&&(s={text:r.warning,phase:r.armored?"locked":"preparing"})}else if(i.kind==="boss"){const r=Ec(n);r?r.area&&(s={text:hd[r.stage][0]+(r.stage==="pounce"?" · Rời điểm đáp":r.stage==="chop"?" · Né ngang":" · Né qua hông"),phase:"locked"}):s=nE(i)}s&&(!e||Rc[s.phase]>Rc[e.phase])&&(e=s)}return e}const sE=new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2});function rE(n){const t=n.querySelector("#hp-bar"),e=n.querySelector("#hp-readout"),i=n.querySelector(".hud-health"),s=n.querySelector("#hurt-readout"),r=n.querySelector("#combat-warning");return{update(o,a,c){const l=ie(o),u=l?.maxHp??rs,h=l?.hp??u;t.max!==u&&(t.max=u),t.value!==h&&(t.value=h);const d=`${Math.ceil(h)}/${u} HP`;e.value!==d&&(e.value=d);const f=Tm(o,a.timeSeconds),p=f?.damage?`−${sE.format(f.damage)} HP`:"";s.value!==p&&(s.value=p),i.toggleAttribute("data-hurt",!!f);const x=iE(a,c),m=o.training?o.wing?"Chuột phải để thu lông":o.armor!==void 0?"Đánh trúng để hồi Giáp":"Mana đầy sau mỗi chiêu":x?.text??"Chưa có đòn báo trước",g=o.wing||o.fighter||o.hero?.form==="fire"?m.replace("Có thể ngắt","Né ngay"):m;r.value!==g&&(r.value=g);const M=x?.phase??"";r.dataset.phase!==M&&(r.dataset.phase=M)}}}function Cc(n,t,e,i){return n>e?i<0?(n-e)/-i:1/0:t<-e?i>0?(-e-t)/i:1/0:0}function q0(n,t,e){const i=n.elements;i[1]*=t,i[5]*=t,i[9]*=t,i[13]=e+(i[13]-e)*t}const qe={asphalt:4609115,crossroad:4016720,shoulder:5726566,repair:3425097,erosion:6318699,dust:7828582,paint:9867642,curb:10392174,fissure:2569273},jl=[[-3.22,.36],[-2.01,.86],[-2.29,2.08],[-1.32,1.72],[-1.44,3.14],[-.51,2.9],[-.76,4.52],[.23,3.63],[.65,4.02],[1.01,2.87],[1.49,3],[1.3,2.16],[2.38,2.54],[2.05,1.19],[3.07,.97],[2.54,.57],[1.58,.2],[.39,.04],[-1.56,.07]],oE=`
  varying vec2 local;
  uniform float time;
  void main() {
    vec2 v = (local - vec2(0.0, 1.5)) * vec2(0.36, 0.42);
    float radius = length(v);
    float breath = 0.5 + 0.5 * sin(time * 1.3);
    float warp = sin(local.x * 2.8 + sin(local.y * 3.0 - time) * 0.55);
    float current = abs(sin(local.x * 5.0 - local.y * 3.3 + warp * 1.3 - time * 1.22));
    float striations = pow(current, 19.0) * smoothstep(0.28, 0.94, radius);
    float horizon = pow(max(0.0, 1.0 - abs(local.y - 0.56) * 2.2), 5.0);
    float dark = 1.0 - smoothstep(0.12, 0.82, radius);
    vec3 color = mix(vec3(0.025, 0.25, 0.27), vec3(0.003, 0.011, 0.022), dark);
    color += vec3(0.037, 0.46, 0.39) * striations * (0.61 + breath * 0.15);
    color += vec3(0.13, 0.42, 0.32) * horizon;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;function aE(n,t,e){const i=[],s=[],r=new $t;function o(f,p,x,m=1){r.setHex(x).multiplyScalar(m);for(let g=1;g<f.length-1;g+=1)for(const[M,y]of[f[0],f[g],f[g+1]])i.push(M,p,y),s.push(r.r,r.g,r.b)}function a(f,p,x,m,g,M,y=1){o([[f-x/2,p-m/2],[f-x/2,p+m/2],[f+x/2,p+m/2],[f+x/2,p-m/2]],g,M,y)}function c([f,p],[x,m],g,M,y,_=1){const T=Math.hypot(x-f,m-p),w=(m-p)*g/T/2,v=(f-x)*g/T/2;o([[f-w,p-v],[x-w,m-v],[x+w,m+v],[f+w,p+v]],M,y,_)}const l=n*2,u=t*2;a(0,0,l,u,0,qe.asphalt),a(0,0,10.5,u,.001,qe.crossroad),a(0,0,l,7.2,.002,qe.crossroad),a(0,0,10.5,7.2,.003,qe.asphalt,1.19);for(const f of[-1,1]){for(const p of[-1,1]){for(const[x,m]of[4.94,6.52,8.17].entries()){const g=f*(9.35-x*.2);a(g,p*m,6.1-x*.28,1.45,.004,qe.shoulder,.88+x*.038);for(const M of[7.1,9.35,11.58])a(f*M,p*m,.041,1.45,.005,qe.fissure,1.37)}for(let x=0;x<8;x+=1){const m=-4.36+x*1.24,g=-2.44+x*.7;a(m,p*4.58+(e()-.5)*.13,.58,1.28-e()*.32,.008,qe.paint,.7+e()*.21),a(f*6.34,g,1.26-e()*.34,.31,.008,qe.paint,.7+e()*.2)}}for(const p of[-.13,.13]){for(const x of[6.49,8.42,9.4])a(p,f*x,.066,x>9?.55:1.27,.009,qe.curb,.74);for(const x of[8.56,10.46,12.34])a(f*x,p,1.2,.064,.009,qe.curb,.74)}}for(let f=0;f<67;f+=1){const p=(e()-.5)*(l-3),x=(e()-.5)*(u-3.7),m=.18+e()*1.36,g=.1+e()*.72;o([[p-m,x],[p-.4*m,x+g],[p+m,x+g*.57],[p+m*.62,x-g*.5],[p-m*.77,x-g]],.006,f%3?qe.repair:qe.erosion,.97+e()*.21)}for(let f=0;f<1450;f+=1){const p=(e()-.5)*(l-.21),x=(e()-.5)*(u-.21);a(p,x,.024+e()*.13,.017+e()*.058,.011,f%3?qe.repair:qe.dust,.82+e()*.35)}for(const[f,p,x,m]of[[-3.2,-t,1.04,.62],[-1.8,-t,-.72,.71],[-4.7,-t,-.95,.33],[n,-6.78,-1,.51],[-n,5.56,.71,-.45],[7.44,t,-.91,-.45]]){let g=[f,p];for(let M=0;M<7;M+=1){const y=[g[0]+x+(e()-.5)*1.02,g[1]+m+(e()-.5)*.72],_=.17-M*.019;c(g,y,_,.015,qe.fissure),c([g[0]+.052,g[1]],[y[0]+.049,y[1]],_*.24,.016,qe.erosion);const T=[g[0]-m*(.61+e()),g[1]+x*(.41+e()*.65)];c(g,T,_*.4,.016,qe.fissure),g=y}}for(const f of[-1,1])a(0,f*(t-.055),l,.11,.023,qe.curb,.87),a(f*(n-.055),0,.11,u-.22,.023,qe.curb,.87);const h=new ue;h.setAttribute("position",new Xt(i,3)),h.setAttribute("color",new Xt(s,3)),h.computeVertexNormals();const d=new Rt(h,new Jt({vertexColors:!0,roughness:.98}));return d.receiveShadow=!0,d}function cE(){const n=[];for(const e of[-1,1])for(const i of[-1,1]){const s=(r,o)=>{const a=r*Math.PI/12,c=o*(.95+.1*Math.cos(r*5));return[e*(ce.halfWidth+.4-c*Math.cos(a)),.1+1.35*(1-o/4),i*(ce.halfDepth+.4-c*Math.sin(a))]};for(let r=0;r<=6;r++)if(n.push(...s(r,0),...s(r,4)),!!r)for(let o=1;o<=4;o++){const a=s(r-1,o),c=s(r,o),l=a.map((u,h)=>(u+c[h])*.5-(h===1?.09:0));n.push(...a,...l,...l,...c)}}const t=new ue;return t.setAttribute("position",new Xt(n,3)),new X1(t,new Bh({color:11986142,transparent:!0,opacity:.46,depthWrite:!1}))}function lE(n,t=2048,e=!1){const i=e?cE():void 0;i&&n.add(i);const{halfWidth:s,halfDepth:r}=ce,o=new Dt;o.name="Giao lộ Khe Nứt",n.add(o);const a=new $t(1647915);n.background=a,n.fog=new Uc(a,39,78);let c=49271;function l(){return c=Math.imul(c,1664525)+1013904223>>>0,c/4294967296}const u=new Rt(new kn(170,170),new Ot({color:2699570}));u.rotation.x=-Math.PI/2,u.position.y=-.25,o.add(u,aE(s,r,l));const h=new Fe(1,1,1),d=new as(1,0),f=new Jt({color:6710627,roughness:.94}),p=new Jt({color:4278089,roughness:.89}),x=new Jt({color:3491408,roughness:.6,metalness:.32}),m=new Jt({color:7561297,roughness:.78,metalness:.16}),g=new Jt({color:3299164,roughness:.38,metalness:.24,emissive:1783868}),M=new Jt({color:4755331,roughness:.58,metalness:.22,emissive:3455645,emissiveIntensity:.82,side:fe}),y=new Jt({color:3508865,emissive:2207894,emissiveIntensity:.55,roughness:.82}),_=new $e,T=new V(0,1,0),w=[],v=[];function b(rt,at,Mt,Tt,Ct=[0,0,0]){const X=new Rt(h,Tt);return X.position.set(...at),X.scale.set(...Mt),X.rotation.set(...Ct),X.receiveShadow=!0,rt.add(X),X}function C(rt,at,Mt,Tt,Ct){const X=new V(...at),Kt=new V(...Mt).sub(X),lt=X.addScaledVector(Kt,.5),Pt=b(rt,[lt.x,lt.y,lt.z],[Tt,Kt.length(),Tt],Ct);return Pt.quaternion.setFromUnitVectors(T,Kt.normalize()),Pt}function E(rt,at,Mt){const Tt=new Dt;return Tt.name=rt,Tt.position.set(at,-.25,Mt),o.add(Tt),v.push(Tt),Tt}function S(rt,at,Mt,Tt,Ct){for(let X=0;X<Ct;X+=1){const Kt=.07+l()*.28;w.push({position:[rt+(l()-.5)*Mt,-.25+Kt*.52,at+(l()-.5)*Tt],scale:[.13+l()*.46,Kt,.16+l()*.53],rotation:[l()*.63,l()*Math.PI,l()*.37],tint:new $t(X%4===0?9600103:6713461).multiplyScalar(.58+l()*.37)})}}const A=E("Lối vào nhà ga",-8.45,-r-1.93);b(A,[0,.19,0],[5.52,.38,2.01],f);for(const[rt,at]of[-2.31,-.98,1.22,2.46].entries()){const Mt=[2.78,2.58,1.82,.95][rt];b(A,[at,Mt/2+.37,-.17],[.46,Mt,.94],f,[0,0,(rt-1)*.083]),b(A,[at+.067,Mt/2+.4,.34],[.39,Mt*.96,.16],p),C(A,[at,Mt+.32,.11],[at+.32,Mt+.79-rt*.07,.17],.054,m)}b(A,[-1.66,3.11,-.14],[2.2,.25,1.62],f,[0,0,-.09]),C(A,[-2.58,2.83,.78],[1.43,1.88,.6],.1,x),b(A,[-1.53,1.66,.39],[.64,1.56,.06],g,[0,0,-.12]),b(A,[.29,1.11,.47],[.69,.82,.05],g,[.12,.07,.3]),b(A,[.92,.43,.49],[1.87,.26,.91],p,[.1,-.27,-.19]),S(-8.4,-r-1.46,6.7,1.8,25);const R=E("Mặt tiền đổ nát",6.31,-r-2.83);b(R,[0,.41,0],[5.84,.82,1.46],p);for(const[rt,at]of[-2.47,-1.28,.11,1.58,2.58].entries()){const Mt=[2.43,3.83,3.25,2.46,1.39][rt];b(R,[at,Mt/2+.34,0],[.45,Mt,1.22],f,[0,0,.04-rt*.027]);for(const Tt of[-.18,.13])C(R,[at+Tt,Mt+.28,.13],[at+Tt+.19,Mt+.9,.34],.048,m)}b(R,[-.67,3.52,0],[2.31,.27,1.48],f,[0,0,-.15]),b(R,[.31,1.84,0],[4.51,.27,1.43],f,[0,0,-.07]),b(R,[-1.89,.73,.61],[1.41,.32,1.04],p,[.13,-.32,.2]),S(6.4,-r-1.66,6.3,2.1,24);const I=E("Xe bỏ lại",s+1.36,-5.75),L=new Dt;L.position.y=.03,L.rotation.set(.07,-.31,.18),I.add(L),b(L,[0,.38,0],[1.43,.45,2.82],m,[0,0,.08]),b(L,[.02,.82,.25],[1.19,.21,1.22],x,[-.14,0,-.06]),b(L,[.03,.65,-.37],[1.09,.39,.19],g,[-.49,0,0]),b(L,[.16,.55,-1.06],[1.18,.13,.8],m,[.28,.09,.12]);const z=new Ce(.28,.28,.21,9);z.rotateZ(Math.PI/2);for(const rt of[-1,1]){for(const at of[-.82,.87]){const Mt=new Rt(z,p);Mt.position.set(rt*.71,.25,at),L.add(Mt)}b(L,[rt*.46,.47,-1.38],[.27,.13,.07],f)}for(const rt of[-1,1]){const at=rt*(s+1.33),Mt=E(rt<0?"Đèn giao thông phía tây":"Đèn giao thông phía đông",at,rt*4.85);b(Mt,[0,.16,0],[.66,.32,.68],f),C(Mt,[0,.26,0],[rt*.63,2.16,.28],.097,x),C(Mt,[rt*.63,2.16,.28],[rt*.95,2.21,1.69],.073,m);const Tt=b(Mt,[rt*.94,1.96,1.51],[.3,.54,.38],p,[.13,.1,rt*.17]);for(const Ct of[-.14,0,.14]){const X=new Rt(d,g);Tt.add(X),X.scale.set(.32,.097,.13),X.position.set(-rt*.5,Ct*1.8,0)}for(const Ct of[-7.75,-3.15,2.63,7.47])b(o,[at-rt*.4,-.09,Ct],[.77,.32,2.44],f,[0,rt*.11,0]),S(at+rt*.6,Ct,1.94,2.77,10)}for(const rt of[-10.5,-5.3,5.9,10.7])b(o,[rt,-.14,r+.53],[2.86,.23,.74],f,[0,rt*.018,0]),S(rt,r+1.62,3.9,2.73,12);const F=new Ln(1),H=new hc(F,new Jt({roughness:.97}),w.length);F.computeBoundingBox();const q=w.map((rt,at)=>(_.position.set(...rt.position),_.scale.set(...rt.scale),_.rotation.set(...rt.rotation),_.updateMatrix(),H.setMatrixAt(at,_.matrix),H.setColorAt(at,rt.tint),{original:_.matrix.clone(),bounds:F.boundingBox.clone().applyMatrix4(_.matrix),scale:1}));H.receiveShadow=!0,o.add(H);const Z=E("Cổng Khe Nứt",-1.65,-r-1.39);Z.rotation.y=-.18;const k=[.03,1.46],O=([rt,at])=>.165*rt+Math.sin(at*2.1+rt*.47)*.27,B=[],G=[];for(const[rt,at]of jl.entries()){const Mt=jl[(rt+1)%jl.length],Tt=(X,Kt)=>[k[0]+(X[0]-k[0])*1.075,k[1]+(X[1]-k[1])*1.082,Kt+O(X)],Ct=(rt%3-1)*.115;if(B.push(...k,-.3,...Mt,O(Mt),...at,O(at)),G.push(...at,O(at),...Mt,O(Mt),...Tt(at,Ct),...Mt,O(Mt),...Tt(Mt,Ct-.06),...Tt(at,Ct)),rt%2===0){const X=new Rt(d,p);X.position.set(at[0]*1.073,at[1]*1.045,O(at)-.24),X.scale.set(.51,.14+l()*.32,.29),X.rotation.set(rt*.78,rt*.17,rt*1.81),Z.add(X)}}function $(rt){const at=new ue;return at.setAttribute("position",new Xt(rt,3)),at.computeVertexNormals(),at}const K=new Mn({uniforms:{time:{value:0}},side:fe,vertexShader:`
      varying vec2 local;
      void main() {
        local = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:oE});Z.add(new Rt($(B),K),new Rt($(G),M)),b(Z,[.04,.13,0],[5.38,.26,1.58],p,[.05,.04,0]);const nt=new hc(d,y,24);o.updateMatrixWorld(!0);const J=v.map(rt=>({ruin:rt,bounds:rt.children.map(at=>new pi().setFromObject(at))})),tt=Array.from({length:nt.count},()=>{const rt=(l()-.5)*7.7,at=l(),Mt=(l()-.5)*2,Tt=l()*Math.PI*2,Ct=.022+l()*.061,X=new pi(new V(rt-.35-Ct,.25-Ct,Mt-Ct),new V(rt+.35+Ct,4.74+Ct,Mt+Ct)).applyMatrix4(Z.matrixWorld);return{x:rt,y:at,z:Mt,angle:Tt,scale:Ct,bounds:X,heightScale:1}});Z.add(nt),nt.frustumCulled=!1;const ft=new V;let ot=NaN,D=NaN,it=0,j=0;function Y({min:rt,max:at},Mt){if(at.y<=0)return 1;const Ct=Math.max(Cc(rt.x,at.x,s,ot),Cc(rt.z,at.z,r,D))*.99-.004;if(at.y<=Ct)return 1;const X=((rt.x+at.x)*it+(rt.z+at.z)*j)/2,Kt=(s+(at.x-rt.x)/2)*Math.abs(it)+(r+(at.z-rt.z)/2)*Math.abs(j),lt=mn.smoothstep(Math.abs(X)-Kt,0,.3);return mn.lerp((Ct-Mt)/(at.y-Mt),1,lt)}function W(rt){rt.getWorldDirection(ft);const at=ft.x/-ft.y,Mt=ft.z/-ft.y;if(at===ot&&Mt===D)return;ot=at,D=Mt;const Tt=Math.hypot(at,Mt)||1;it=-Mt/Tt,j=at/Tt;for(const{ruin:X,bounds:Kt}of J){let lt=1;for(const Pt of Kt)lt=Math.min(lt,Y(Pt,X.position.y));X.scale.y=lt}let Ct=!1;for(let X=0;X<q.length;X++){const Kt=q[X],lt=Y(Kt.bounds,-.25);lt!==Kt.scale&&(Kt.scale=lt,_.matrix.copy(Kt.original),q0(_.matrix,lt,-.25),H.setMatrixAt(X,_.matrix),Ct=!0)}Ct&&(H.instanceMatrix.needsUpdate=!0);for(const X of tt)X.heightScale=Math.min(1,Y(X.bounds,Z.position.y)/Z.scale.y)}const dt=new Lo(16766382,2.38);dt.position.set(-8,23,7),dt.castShadow=!0,dt.shadow.mapSize.set(t,t),dt.shadow.camera.left=dt.shadow.camera.bottom=-20,dt.shadow.camera.right=dt.shadow.camera.top=20,dt.shadow.camera.far=48,dt.shadow.normalBias=.022;const et=new Lo(7593162,1.22);return et.position.set(-5,6,-15),n.add(dt,et,new Wh(12373477,7759701,1.08)),{update(rt,at){i&&(i.scale.y=1+Math.sin(rt*2)*.09),W(at),K.uniforms.time.value=rt;for(let Mt=0;Mt<tt.length;Mt++){const Tt=tt[Mt],Ct=(Tt.y+rt*.14)%1,X=Math.sin(Ct*Math.PI);_.position.set(Tt.x+Math.sin(Tt.angle+Ct*6)*.35,.25+Ct*4.49,Tt.z),_.rotation.set(Ct*6,Tt.angle,-Ct*5),_.scale.setScalar(Tt.scale*X),_.updateMatrix(),q0(_.matrix,Tt.heightScale,0),nt.setMatrixAt(Mt,_.matrix)}nt.instanceMatrix.needsUpdate=!0,M.emissiveIntensity=.73+Math.sin(rt*1.3)*.1}}}const uE=3292738,Je=5334121,or=1586752,$i=9735551,tn=14325840,Qn=3909795;function hE(n){const t=new Fe,e=new Jt({roughness:.84}),i=new $e,s=[],r=[],o=new Dt;o.name="Khu sơ tán",n.add(o);function a(k,O,B,G,$,K,nt,J=0,tt=0){i.position.set(k,O,B),i.scale.set(G,$,K),i.rotation.set(0,J,tt),i.updateMatrix(),r.push({matrix:i.matrix.clone(),color:new $t(nt)})}function c(k,O=0,B=0,G=0,$=!1){const K=new hc(t,e,r.length);K.name=k,r.forEach(({matrix:tt,color:ft},ot)=>{K.setMatrixAt(ot,tt),K.setColorAt(ot,ft)}),r.length=0,K.receiveShadow=!0,K.castShadow=$;const nt=es.halfWidth/ce.halfWidth,J=es.halfDepth/ce.halfDepth;return K.position.set(O*nt,$?-.3:0,B*J),$||K.scale.set(nt,1,J),K.rotation.y=G,o.add(K),$&&s.push({mesh:K,bounds:new pi().setFromObject(K)}),K}function l(k,O,B,G){a(0,.53,0,3.8,.65,1.68,G),a(-.22,1,0,2.2,.47,1.44,or),a(-.27,1.27,0,2.14,.12,1.48,G,0,-.04),a(1.45,1.04,0,1.05,.1,1.54,G,0,-.37);for(const $ of[-1,1]){a(-.22,1,$*.73,.11,.5,.05,Je),a(1.91,.59,$*.56,.05,.16,.35,16764788);for(const K of[-1.21,1.21])a(K,.33,$*.82,.59,.59,.2,2303532,0,.26),a(K,.33,$*.93,.32,.32,.05,Je)}c("Xe sơ tán",k,O,B,!0)}l(-5,12.6,.19,11425078),l(15.6,-1,1.41,6326408),l(-15.9,-2.2,1.9,11830087);for(const[k,O,B]of[[-8,-14,.08],[8,14,Math.PI],[17,7,-1.54],[-17,7,1.57]]){for(let G=0;G<5;G++){const $=G*1.26-2.5,K=[2.4,4.3,4.1,2.6,1.2][G];if(a($,K/2,0,.26,K,1.85,$i),a($,K,.44,.07,1.1,.08,Je,0,.13),G===4)break;a($+.64,.49,0,1.12,.96,1.7,7688001),a($+.64,1.82,0,1.36,.18,2,Je,0,(G-1)*.16),G===1&&a(0,3.48,0,3.8,.29,2.26,$i,0,-.08)}c("Dãy nhà vỡ",k,O,B,!0)}for(const k of[-1,1])for(let O=0;O<5;O++){const B=3.9-O*.77;a(k*(1.25+O*.5),B/2,-.18*O,.37,B,.64,2639439,0,k*.28),a(k*(1.23+O*.5),B*.8,.16-.18*O,.12,B*.38,.1,7534299,0,k*.28)}const u=c("Mảnh cổng vỡ",2.3,-12.4,-.16,!0),h=s.map(({mesh:k})=>k).filter(k=>k!==u),d=[];for(const k of[-1,1]){for(const O of[-6,6]){for(const B of[-1,1])a(0,1.57,3.6*B,.36,3.14,.43,Je),a(0,2.94,3.6*B,3.27,.24,.35,or),a(.86*k,2.56,3.6*B,.2,1.3,.22,Je,0,-.82*k);a(0,3.28,0,3.7,.32,10,2442581),a(-k*1.78,3.42,0,.18,.25,10,Qn),a(-k*1.63,2.82,0,.24,.64,4,or);for(let B=-2;B<=2;B++)a(-k*1.77,2.8,B*.68,.08,.18,.44,tn);for(let B=-5;B<=5;B++)a(0,3.5,B*.92,3.38,.08,.2,Je);d.push(c("Mái ga",15.6*k,O,0,!0))}for(const O of[-4,4]){for(const B of[-1,1])a(B*1.52,1.9,0,.35,3.8,.56,Je),a(B*1.52,.68,0,.69,1.36,.81,or);a(0,3.72,0,3.8,.46,.7,2642009),a(0,3.73,-k*.38,2.8,.14,.1,tn),a(0,.36,0,2.36,.24,2.57,or);for(const B of[-1,1])a(B*.63,.52,0,.12,.13,2.57,Je);d.push(c("Cổng đường ray",O*ce.halfWidth/es.halfWidth,11.42*k,0,!0))}}function f(k,O,B,G,$,K=0){a(k,.011,O,B,.003,G,$,K)}for(let k=0;k<14;k++){const O=k*1.34-8.7;f(-7,O,.1,.86,8881781),f(7,O,.1,.86,8881781)}for(let k=0;k<8;k++)f(k*.7-2.5,-7,.39,1.65,7963260);const p=c("Lối sơ tán");for(const k of[-1,1]){for(let O=0;O<11;O++)f(k*9,O*1.52-7.6,1.7,.22,10060380,k*.52);f(k*7.9,0,.07,17,$i)}const x=c("Vùng cách ly");for(const k of[-1,1]){const O=k*6.3;for(let B=-10;B<=10;B++)f(O,B*.91,2.54,.16,3752772);for(const B of[-.85,.85])a(O+B,.016,0,.105,.004,19,7437432)}const m=c("Đường ray");for(const k of[-4,4])for(let O=-5;O<=5;O++)f(O*2.3,k,1.2,.12,9603956);for(const k of[-.14,.14])f(0,k,24.8,.065,10323550);const g=c("Đường vành đai");for(const k of[-1,1]){for(let O=0;O<16;O++){const B=k*(9.4-O*.34),G=-9+O*.68;f(B,G,.28,1.18,uE,k*(O%2?-.86:.13)),a(B,.016,G,.07,.003,.75,Qn,k*(O%2?-.86:.13))}f(k*8.4,5,2.7,.13,tn)}const M=c("Dấu nứt");for(const k of[-1,1])f(6*k,0,2.9,.76,Qn),f(6*k,0,.76,2.9,Qn);const y=c("Trạm tiếp tế");for(const k of[-6.9,2.2]){for(const O of[-1,1]){f(0,k+3.45*O,28,.1,9208929);for(let B=0;B<3;B++)f(O*(9.6+B*1.2),k,.27,2.5,13277785,O*.41)}for(let O=-7;O<=7;O+=2)f(O,k,1.1,.11,11581354)}for(const k of[-1,1]){f(0,-2.8+k*.53,15,.12,tn);for(let O=-6;O<=6;O+=3)f(O,-2.8+k*.85,.09,.56,tn)}const _=c("Hai làn phong tỏa");_.scale.setScalar(1);for(const k of[-1,1])for(const O of[-1,1]){const B=k*5,G=O*3.8;for(const $ of[-1,1])f(B,G+$*1.83,4.6,.12,tn),f(B+$*2.26,G,.12,3.6,tn),f(k*11+$*1.6,O*6,.1,10,Je);for(let $=0;$<7;$++)f(k*11,O*(2+$*1.3),2.4,.16,6648427,k*O*.4);f(k*2.1,O*6,.11,10,Qn)}const T=c("Kho nhựa cứng");T.scale.setScalar(1);function w(k){const O=c(k);return O.scale.setScalar(1),O}function v(k,O,B,G=48){for(let $=0;$<G;$++){const K=$*Math.PI*2/G;a(Math.sin(K)*k,.021,Math.cos(K)*k,k*6.22/G,.004,O,B,K)}}function b(){for(let k=-5;k<=5;k++)for(let O=-4;O<=4;O++)a(k*3,.006,O*2.8,2.97,.004,2.77,(k+O)%2?3623507:3557200);for(const k of[-1,1])for(const O of[-1,1]){for(let B=0;B<=4;B++){const G=.2+B*.29;a(k*(16.6-2.4*Math.cos(G)),.02,O*(12.6-2.4*Math.sin(G)),4.8,.01,.048,8556697,-G*k*O)}for(let B=1;B<4;B++)a(k*(16.6-B*.51),.018,O*(12.6-B*.51),B*1.36,.01,.055,7571346,k*O*.785)}}for(const k of[-1,1]){f(k*6.3,0,.16,25,$i),f(k*6.65,0,.09,25,tn);for(let O=-5;O<=5;O++)f(k*12,O*2.24,6.5,.09,8619123)}for(let k=-6;k<=6;k++)f(k*.84,6,.49,2.27,10856085);for(let k=-4;k<=1;k++)f(0,k*2.34,.14,1.3,tn);a(-10,.14,-2,4.2,.17,.17,Je,.4),a(-11.8,.31,-1.25,1.5,.21,1.1,2129008,.4,.14);for(const k of[-1,1])a(-11.8,.48,-1.25+k*.13,.58,.06,.09,$i,.4+k*.57);const C=w("Trạm tiền tiêu");v(11.6,.15,$i),v(11.3,.07,tn),v(9.9,.14,8947825,24);for(const k of[-4.3,2.2])for(const O of[-1,1]){for(let B=0;B<5;B++)f(O*(5.5+B*.47),k,.18,2.4,tn,O*.32);f(O*3,k,2.3,.11,$i)}const E=w("Hố sụt");b();for(const k of[-1,1]){const O=k*4;f(O,0,2.2,21.6,1451825);for(let B=-13;B<=13;B++)a(O,.015,B*.79,1.91,.005,.28,4806235);for(const B of[-1,1]){a(O+B*.63,.023,0,.125,.005,21.5,10333880),f(O+B*1.42,0,.13,21.5,tn);for(let G=-10;G<=10;G++)f(O+B*1.74,G,.19,.55,13411674)}for(const B of[-7,0,7])for(let G=-2;G<=2;G++)f(k*7,B+G*.35,1.25,.18,$i)}const S=w("Sân ga");b();for(const k of[-1,1]){for(const O of[-4.5,4.5]){f(11*k,O,10.5,.18,4294281),f(11*k,O+.36,10.5,.08,7114121);for(let B=0;B<4;B++)f(k*(7+B*.47),O,.18,1.34,tn,.45*k)}f(5.5*k,0,.13,22,5865853)}v(3.3,.12,Qn,12);const A=w("Phòng điều độ");b();for(const k of[-1,1]){for(const O of[-1,1])f(9.6*k,k*3.8+O*.75,13.1,.16,Je);for(let O=0;O<11;O++)f((4+O)*k,3.8*k,.16,2.18,7239538)}v(10.9,.32,8874053),v(10.5,.08,tn),v(8.8,.16,6385780,20),v(4,.17,9468246,12);const R=w("Chốt Khe Nứt");b(),v(5.6,.17,Qn),v(6,.08,8307881);for(const k of[-1,1]){const O=8.4*k;f(O,0,3.1,.84,6675629),a(O,.016,0,.84,.004,3.1,6675629);for(let B=-3;B<=3;B++)f(12*k,B*.64,2.2,.18,Qn,.4*k)}const I=w("Trạm y tế sân ga"),L=[];for(const k of[-1,1])for(const O of[-1,1]){for(const B of[-1,1]){a(B*1.1,2.8,0,.68,5.6,2,or),a(B*1.1,3,-O,.15,4.5,.1,16758858);for(let G=0;G<4;G++)a(B*1.1,1+G,0,.85,.28,2.12,Je)}a(0,5.6,0,3.6,.56,2.6,Je),a(0,5.94,0,2.9,.12,2.3,tn),a(0,3.4,0,.52,6.8,.52,Qn),L.push(c("Cáp nâng",10.2*k,12*O,0,!0))}for(let k=-5;k<=5;k++)a(3*k,.006,0,2.96,.005,25.4,k%2?2505028:2702920);for(const k of[-1,1]){f(16.65*k,0,.14,25.5,tn),f(0,12.72*k,33.4,.14,tn);for(let O=-12;O<=12;O++)f(15.99*k,O*.94,.74,.29,11371082,-.53*k),f(O*1.24,12.17*k,.55,.15,Je);for(const O of[-1,1])f(12.6*O,k*6.8,.18,9.4,Je),f(13.1*O,k*6.8,.06,9.4,Qn)}v(10.7,.26,Je,32),v(10.23,.09,12095827,32),v(7.9,.12,Je,16),v(3,.14,8677703,8);for(const k of[-1,1])for(let O=-1;O<=1;O++)f(.65*k,O*.82,1.55,.2,9929820,-.56*k);const z=w("Thang nâng chiến hạm"),F={summit:z,outpost:C,lanes:_,sinkhole:E,platform:S,signals:A,junction:R},H=[p,x,m,g,M,y,_,T],q=new Set([...H,...Object.values(F),I]),Z=new V;return{update(k,O){const{room:B,route:G,phase:$}=k,K=zi(k)?.layout,nt=K==="warehouse"?7:K==="summit"?0:typeof K=="number"?K-1:B===3||B===4?2+pd(B,G):B-1,J=$==="rest"?k.floorZero?I:y:K&&K in F?F[K]:H[nt];for(const D of q)D.visible=D===J;const tt=k.floorZero&&($==="rest"||zi(k)?.scene==="Ga phủ tơ");for(const D of L)D.visible=J===z;for(const D of h)D.visible=!tt&&J!==z;for(const D of d)D.visible=!!tt;u.visible=J!==z&&!tt&&(B>=3||$==="rest"),O.getWorldDirection(Z);const{halfWidth:ft,halfDepth:ot}=es;for(const{mesh:D,bounds:{min:it,max:j}}of s){const W=Math.max(Cc(it.x,j.x,ft,Z.x),Cc(it.z,j.z,ot,Z.z))*-Z.y;D.scale.y=Math.min(1,(W+.28)/(j.y+.3))}}}}function dE(n){const t=new Dt,e=new Map;return{root:t,sync(i){for(const[s,{entity:r,view:o,charge:a}]of e)i.entities.get(s)!==r&&(t.remove(o.root),a?.dispose(),o.dispose?.(),e.delete(s));for(const s of i.entities.values()){let r=e.get(s.id);if(!r){const o=n[s.kind]?.(s);if(!o)continue;r={entity:s,view:o},e.set(s.id,r),t.add(o.root)}if(r.view.root.position.set(s.position.x,0,s.position.z),r.view.root.rotation.y=s.facing,r.view.update?.(s,i),(s.electrifiedUntil??0)>i.timeSeconds?(r.charge??=kr(r.view.root,"electric-current"),r.charge.current(Qe?.matches?0:i.timeSeconds,Math.max(.81,s.radius+.2))):r.charge&&(r.charge.root.visible=!1),s.launch){const o=(i.timeSeconds-s.launch.start)/s.launch.duration;o>=0&&o<1&&(r.view.root.position.y+=4*o*(1-o)*s.launch.duration*1.8)}}}}}const fE=[[-.14,-.43],[.14,-.43],[.14,-.14],[.43,-.14],[.43,.14],[.14,.14],[.14,.43],[-.14,.43],[-.14,.14],[-.43,.14],[-.43,-.14],[-.14,-.14]],pE=[[-.05,.51],[.4,.51],[.12,.11],[.39,.11],[-.28,-.55],[-.12,-.09],[-.4,-.09]],mE=[[0,.56],[.34,0],[.34,-.22],[.2,-.41],[0,-.49],[-.2,-.41],[-.34,-.22],[-.34,0]],gE=[[-.5,.41],[.5,.41],[.5,.02],[.09,.02],[.09,-.52],[-.09,-.52],[-.09,.02],[-.5,.02]];function ig(n){const t=new Un;for(const[e,[i,s]]of n.entries())e===0?t.moveTo(i,s):t.lineTo(i,s);return t.closePath(),t}function ss(n,t,e,i){const s=new Rt(t,e);return s.position.set(...i),n.add(s),s}function pn(n,t,e,i){return ss(n,new Fe(...t),i,e)}function Yi(n,t,e,i,s,r=.04){return ss(n,new Ir(ig(t),{depth:e,bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelSegments:1}),s,i)}function X0(n,t,e,i,s=24){const r=new pc(t.map(([o,a,c])=>new V(o,a,c)));return ss(n,new Io(r,s,e,5,!1),i,[0,0,0])}function Mh(n,t,e,i,s,r=48,o=0,a=Math.PI*2){const c=ss(n,new _e(e-i,e,r,1,o,a),s,t);return c.rotation.x=-Math.PI/2,c}function xE(n,t){const e=n==="vitality";return new Mn({side:fe,transparent:!0,depthWrite:!1,uniforms:{elapsed:{value:0},glow:{value:0},angled:{value:e?0:1},tint:{value:new $t(t)},shadow:{value:new $t(e?1060401:n==="mana"?597328:2692900)}},vertexShader:`
      varying vec2 portal;
      void main() {
        portal = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      varying vec2 portal;
      uniform float elapsed, glow, angled;
      uniform vec3 tint, shadow;
      void main() {
        vec2 p = portal * vec2(1.0, 0.80);
        float roundBand = length(p + vec2(0.09 * sin(7.0 * p.y + elapsed), 0.0));
        float splitBand = abs(p.x + 0.24 * p.y + 0.08 * sin(9.0 * p.y - elapsed));
        float wave = sin(mix(roundBand * 26.0, splitBand * 44.0 - p.y * 6.0, angled) - elapsed * 1.25);
        float strands = smoothstep(0.71, 1.0, wave) * (0.17 + 0.16 * glow);
        float rim = smoothstep(0.48, 0.97, mix(length(p), abs(p.x) + abs(p.y) * 0.87, angled));
        float flecks = smoothstep(0.85, 1.0, sin(p.x * 49.0 + p.y * 17.0) * cos(p.y * 41.0));
        gl_FragColor = vec4(shadow + tint * (0.06 + strands + 0.28 * rim + flecks * 0.10), 0.91);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function vE(n,t=!1){const e=n==="vitality",i=new Dt,s=n==="mana";i.name=e?"Sinh lực":s?"Mana":n==="hammer"?"Búa sấm":"Bước sấm",i.position.set(e?-4.5:s?6:4.5,.012,-4);const r=new Dt;r.position.y=.24,i.add(r);const o=e?6550985:s?5819135:16758107,a=new Jt({color:e?2512472:s?2112625:4666959,roughness:.53,metalness:.36}),c=new Jt({color:e?7906971:s?6853829:10056823,roughness:.61,metalness:.26}),l=new Jt({color:2634808,roughness:.89}),u=new Jt({color:o,emissive:o,emissiveIntensity:.75,roughness:.46}),h=new Ot({color:e?14483442:s?14809087:16773304}),d=new Ot({color:e?2463106:s?3311310:11033399}),f=e?12:4,p=ss(i,new Ce(1.45,1.67,.2,f),l,[0,.1,0]),x=ss(i,new Ce(1.35,1.44,.09,f),a,[0,.23,0]);e||(p.rotation.y=x.rotation.y=Math.PI/4),Mh(i,[0,.012,0],1.84,.035,d,f);for(const v of[0,1,2,3])Mh(i,[0,.015,0],1.75,.09,u,10,v*Math.PI/2+.13,.22);const m=xE(n,o),g=e?new Un().absellipse(0,0,1.03,1.23,0,Math.PI*2,!1,0):ig([[.24,1.37],[1.07,.25],[.63,-.77],[-.15,-1.2],[-1.03,-.3],[-.88,.58]]),M=ss(r,new Oi(g,24),m,[0,1.48,0]);if(e){for(const v of[-1,1]){X0(r,[[v*.46,.12,0],[v*1.19,.83,-.09],[v*1.3,1.68,0],[v*.92,2.54,.11],[v*.1,2.93+v*.08,.16]],.21,a),X0(r,[[v*.68,.32,.19],[v*1.19,1.19,.24],[v*1.11,2.07,.24],[v*.48,2.71,.28]],.035,u);for(const[b,[C,E]]of[[1,.56],[1.28,1.3],[1.23,2.05],[.72,2.71]].entries()){const S=pn(r,[.51,.22,.64],[C*v,E,-.02],b%2?c:a);S.rotation.z=v*[.52,.1,-.41,-.84][b],pn(r,[.13,.12,.035],[C*v,E,.33],u)}}Yi(r,[[-.4,2.87],[.08,3.38],[.39,2.99],[.07,2.64]],.48,[0,0,-.37],[c,a])}else{Yi(r,[[-1.16,.13],[-1.54,1.01],[-1.3,2.21],[-.78,2.7],[-.94,1.79],[-.96,1.25],[-.36,.35],[-.13,.13]],.61,[0,0,-.34],[c,a]),Yi(r,[[.09,.17],[.69,.61],[1.24,1.68],[.21,2.89],[.45,3.5],[1.73,1.64],[1.3,.64],[.85,.15]],.55,[0,0,-.32],[a,c]),Yi(r,[[-.2,2.57],[.01,3.11],[.17,2.79],[.1,2.42]],.26,[0,0,-.16],[c,a]),Yi(r,[[-1.16,.44],[-1.37,1.27],[-1.18,1.92],[-1.25,1.25],[-1.09,.65]],.025,[0,0,.29],u,.008),Yi(r,[[.46,3.23],[1.53,1.64],[1.22,.98],[1.38,1.63],[.42,3.07]],.03,[0,0,.25],u,.01);for(const[v,b]of[[-1.03,.52],[-1.17,2.11],[.69,.53],[1.32,1.42]]){const C=pn(r,[.31,.13,.4],[v,b,.17],c);C.rotation.z=-.57}}const y=n==="thunder"||n==="hammer"?Yi(r,gE,.15,[0,1.49,.1],[h,u],.025):null,T=Yi(r,t?[[0,.49],[.36,0],[0,-.49],[-.36,0]]:e?fE:s?mE:pE,.15,[0,1.49,.1],[h,u],.025);y&&(y.visible=n==="hammer"),T.visible=n!=="hammer";const w=new V(0,e?3.5:3.63,0);return{root:i,field:M,showHammer(v){y&&(y.visible=v,T.visible=!v,i.name=v?"Búa sấm":"Bước sấm")},orient(v){r.rotation.set(0,Math.atan2(v.x,v.z)-.23,0),r.rotateX(-mn.clamp(Math.atan2(v.y,Math.hypot(v.x,v.z))*.32,.12,.43))},projectAnchor(v){return r.localToWorld(v.copy(w))},update(v,b,C){m.uniforms.elapsed.value=C?0:v,m.uniforms.glow.value=b?1:0,u.emissiveIntensity=b?1.65:.75,T.position.y=1.49+(C?0:Math.sin(v*1.6)*.08),y&&(y.position.y=T.position.y)}}}function $0(n){const t=new Dt;t.name=n===1?"Trạm tiền tiêu":"Khu phong tỏa";const e=n===2,i=new Ot({color:e?11042393:6916736}),s=new Ot({color:4214089}),r=new Ot({color:e?3420728:2899264}),o=new Jt({color:e?6638660:5070939,roughness:.89});for(const c of[-1,1]){const l=c*9.1;if(e){const u=pn(t,[1.65,.014,.62],[l,.015,1.62],r);u.rotation.y=c*.18;for(const h of[-.54,-.12,.3])pn(t,[.12,.006,.44],[l+h,.025,1.64],i).rotation.y=-.5}else{pn(t,[.07,.008,1.53],[l,.014,2.22],i),pn(t,[.57,.016,.84],[l,.013,3.12],r);for(const u of[-.22,0,.22])pn(t,[.45,.006,.079],[l,.023,3.12+u],o)}for(const u of[-1,1]){const h=c*10.6,d=u*8.65;if(e){pn(t,[4,.012,.67],[h,.014,d],r);for(let f=-4;f<=4;f+=1){const p=pn(t,[.14,.005,.61],[h+f*.39,.024,d],i);p.rotation.y=-.54}for(const f of[-.42,.42])pn(t,[3.9,.009,.035],[h,.019,d+f],o);pn(t,[.69,.01,.15],[h+c*.74,.03,d+u*.19],s).rotation.y=-.2}else{pn(t,[3.3,.018,.56],[h,.014,d],o);for(let f=-4;f<=4;f+=1)pn(t,[.055,.006,.39],[h+f*.31,.027,d],r);for(const f of[-.64,0,.73])pn(t,[.46,.006,.095],[h+f,.016,d-u*.65],i);Mh(t,[c*12.16,.013,u*6.75],.46,.065,i,12,.4,4.48)}}}const a=new Map;for(const c of t.children){c.updateMatrix();const l=a.get(c.material)??[];l.push(c.geometry.applyMatrix4(c.matrix)),a.set(c.material,l)}t.clear();for(const[c,l]of a){ss(t,Qm(l),c,[0,0,0]);for(const u of l)u.dispose()}return t}const Y0=[{reward:"vitality",key:"1",name:"Sinh lực",benefit:"+25 HP hiện tại và +25 HP tối đa",danger:"2 Húc Giáp · 1 Gai Nhãn"},{reward:"thunder",key:"2",name:"Bước sấm",benefit:"+1 lượt Dash (3 lượt) · HP giữ nguyên",danger:"1 Húc Giáp · 2 Gai Nhãn"},{reward:"mana",key:"3",name:"Mana",benefit:`+${Gm} năng lượng tối đa`,danger:""}],ME=7;function Z0(n,t){return n.reward===t?.reward&&n.surface===t.surface}function _E(n,t){if(!(n instanceof Rt))return!1;const e=Array.isArray(n.material)?n.material[t]:n.material;if(!e?.visible||!e.depthWrite||e.transparent)return!1;for(let i=n;i;i=i.parent)if(!i.visible)return!1;return!0}function yE({viewport:n,onChoose:t,journey:e=!1,randomized:i=!1}){const s=e?Y0:Y0.slice(0,2),r=n.ownerDocument,o=r.defaultView,a=new AbortController,c={signal:a.signal},l=new Dt;l.name="Cổng Hành trình";const u=[$0(1),$0(2)],h=s.map(D=>({...D,reward:D.reward,...vE(D.reward,i)}));e&&(h[0].root.position.x=-6,h[1].root.position.set(0,.012,-7.1),h[2].root.position.x=6);const d=h.map(D=>D.field);u[1].visible=!1;for(const D of h)D.root.visible=!1;l.add(...u,...h.map(D=>D.root));const f=r.createElement("div");f.className=i?"run-gates random-gates":"run-gates",f.hidden=!0,f.innerHTML=`
    <section class="run-gates-panel" aria-label="Chọn cổng đến Khu phong tỏa">
      <h2 tabindex="-1">Chọn cổng đến Khu phong tỏa</h2>
      <div class="run-gates-cards">
        ${s.map(({reward:D,name:it,key:j,benefit:Y,danger:W})=>`
          <button class="run-gates-card" type="button" aria-keyshortcuts="${j}" data-reward="${D}" disabled>
            <span class="run-gates-glyph" aria-hidden="true"></span>
            <span class="run-gates-reward">${it}</span>
            <kbd aria-hidden="true">${j}</kbd>
            <span class="run-gates-benefit">${Y}</span>
            <span class="run-gates-threat">Nguy hiểm · ${W}</span>
          </button>`).join("")}
      </div>
      <p>Nạp đầy 70 năng lượng · Búa về tay · Hồi đủ Dash</p>
    </section>
    ${s.map(({reward:D,key:it})=>`
      <div class="run-gates-beacon" data-reward="${D}" aria-hidden="true" hidden>
        <span class="run-gates-glyph"></span><span>${it}</span>
      </div>`).join("")}`;const p=f.querySelector("h2"),x=[...f.querySelectorAll(".run-gates-card")],m=[...f.querySelectorAll(".run-gates-beacon")];n.append(f);const g=s.map(()=>new V),M=new V,y=new Nt,_=new tm,T=new we,w=new we;let v,b=null,C=0,E=!1,S=!1,A=null,R=null,I=null,L=null,z=null;function F(D){if(D.offers&&D.hero){const dt="Chọn một nâng cấp · "+(D.testStart?D.room-D.testStart+1:(D.collected?.length??0)+1)+"/"+Hm(D),et=p.parentElement;p.textContent=dt,et.setAttribute("aria-label",dt),et.querySelector("p").textContent="Tiếp theo · "+(No(D)?"Trạm tiếp tế":D.floorZero?Bi[_r(D.room,!0)].name:Ac(_r(D.room),D.route));for(const[rt,at]of D.offers.entries()){const Mt=x[rt],[Tt,Ct,X]=Sh[at];Mt.dataset.upgrade=at,Mt.dataset.rarity=Tt,Mt.querySelector(".run-gates-reward").textContent=Ct,Mt.querySelector(".run-gates-benefit").textContent=at==="cr"?"+"+Math.min(3,75-D.hero.cr)+"% CR":at==="haste"&&D.hero.haste>2.25?"Tốc độ đánh lên 2,5":X,Mt.querySelector(".run-gates-threat").textContent=Tt}return}const it=_r(D.room),j="Chọn cổng đến "+Ac(it,D.route);p.textContent=j;const Y=p.parentElement;Y.setAttribute("aria-label",j),Y.classList.add("journey-panel"),h[1].reward=ah(D),h[1].showHammer(h[1].reward==="hammer"),Y.querySelector("p").textContent="Nạp đầy năng lượng · Búa về tay · Hồi đủ Dash";for(const[W,dt]of h.entries()){const et=x[W];et.dataset.reward=m[W].dataset.reward=dt.reward;const rt=W===1?id[D.thunderRank??0]:dt,at=xh(Kc(it,dt.reward,D.route));et.querySelector(".run-gates-reward").textContent=rt.name,et.querySelector(".run-gates-benefit").textContent=rt.benefit,et.querySelector(".run-gates-threat").textContent=at}}function H(){const D=A?.reward??L??z;for(const[it,j]of h.entries()){const Y=!f.hidden&&j.reward===D;x[it].toggleAttribute("data-highlight",Y),m[it].toggleAttribute("data-highlight",Y),j.update(v?.timeSeconds??0,Y,v?.reducedMotion??!0)}}function q(D){f.hidden=!D;for(const it of x)it.disabled=!D;for(const it of h)it.root.visible=D}function Z(){A=z=null,k()}function k(){R=L=null,I=null,f.removeAttribute("data-over-aperture"),H()}function O(D){return b!==null&&!E&&!f.hidden&&n.isConnected&&!r.hidden&&r.hasFocus()&&D.timeStamp>C&&!D.defaultPrevented}function B(D){if(f.hidden)return!1;const it=O(D)&&!D.altKey&&!D.ctrlKey&&!D.metaKey&&!D.isComposing,{key:j,code:Y}=D;return(j==="Enter"||j===" "||Y==="Enter"||Y==="NumpadEnter"||Y==="Space")&&$(D.target)&&D.preventDefault(),it}function G(D){if(b===null||E)return;const it=b;E=!0,q(!1),Z(),t(D,it,h.findIndex(j=>j.reward===D))}function $(D){return D instanceof o.Element?h.find((it,j)=>x[j].contains(D))?.reward??null:null}function K(D,it,j){if(!v||!(D instanceof o.HTMLCanvasElement)||D.parentElement!==n)return null;const Y=D.getBoundingClientRect();if(!Y.width||!Y.height||(y.set((it-Y.left)/Y.width*2-1,1-(j-Y.top)/Y.height*2),Math.abs(y.x)>1||Math.abs(y.y)>1))return null;_.setFromCamera(y,v.camera),_.far=1/0;const W=_.intersectObjects(d,!1)[0];if(!W)return null;if(l.parent){_.far=W.distance;const dt=l.parent.children.filter(et=>et!==l);if(_.intersectObjects(dt,!0).some(({object:et,face:rt})=>_E(et,rt?.materialIndex??0)))return null}return h.find(dt=>dt.field===W.object)?.reward??null}function nt(D,it,j){const Y=$(D);if(Y)return{reward:Y,surface:"card"};const W=K(D,it,j);return W&&{reward:W,surface:"gate"}}function J(D){return nt(D.target,D.clientX,D.clientY)}function tt(D){f.toggleAttribute("data-over-aperture",D?.surface==="gate");const it=D?.reward??null;return L===it?!1:(L=it,!0)}function ft(D,it){return Math.hypot(D.clientX-it.x,D.clientY-it.y)>ME}o.addEventListener("pointerdown",D=>{if(R=null,!O(D)||b===null||D.button!==0||!D.isPrimary)return;const it=J(D);it&&(R={...it,id:D.pointerId,choiceId:b,x:D.clientX,y:D.clientY,releasedAt:null})},c),o.addEventListener("pointermove",D=>{if(f.hidden)return;R?.id===D.pointerId&&ft(D,R)&&(R=null);const it=O(D);I=it?{x:D.clientX,y:D.clientY}:null,tt(it?J(D):null)&&H()},c),o.addEventListener("pointerup",D=>{if(!(!R||R.id!==D.pointerId)){if(!O(D)||D.button!==0||ft(D,R)||!Z0(R,J(D))){R=null;return}R.releasedAt=D.timeStamp}},c),o.addEventListener("pointercancel",k,c),n.addEventListener("pointerleave",D=>{(D.pointerType!=="touch"||R?.releasedAt==null)&&k()},c),n.addEventListener("click",D=>{if(!O(D)||D.button!==0)return;const it=R;if(R=null,D.detail===0){const j=$(D.target);j&&G(j);return}it&&it.choiceId===b&&it.releasedAt!==null&&D.timeStamp>=it.releasedAt&&Z0(it,J(D))&&G(it.reward)},c),o.addEventListener("keydown",D=>{if(!B(D))return;const it=D.key==="Enter"||D.key===" "?$(D.target):null,j=D.target instanceof o.Element&&D.target.closest('input:not([type="range"]), textarea, select, [contenteditable]:not([contenteditable="false"])'),Y=it??(j?null:h.find(({key:W})=>W===D.key)?.reward);Y&&(D.preventDefault(),!(D.repeat||A)&&(A={key:D.key,code:D.code||D.key,reward:Y},H()))},c),o.addEventListener("keyup",D=>{const it=B(D);if(A?.code!==(D.code||D.key))return;const{reward:j,key:Y}=A;A=null,H(),it&&((Y==="Enter"||Y===" ")&&$(D.target)!==j||(D.preventDefault(),G(j)))},c),f.addEventListener("focusin",D=>{z=$(D.target),H()},c),f.addEventListener("focusout",D=>{(A?.key==="Enter"||A?.key===" ")&&(A=null),z=$(D.relatedTarget),H()},c),o.addEventListener("blur",Z,c),r.addEventListener("visibilitychange",Z,c);function ot(D){const{clientWidth:it,clientHeight:j}=n;for(const[Y,W]of h.entries()){const dt=W.projectAnchor(g[Y]).project(D),et=it>0&&j>0&&Math.abs(dt.x)<.98&&Math.abs(dt.y)<.98&&Math.abs(dt.z)<=1;m[Y].hidden=!et,dt.x=(dt.x+1)*it/2,dt.y=(1-dt.y)*j/2}for(let Y=0;Y<g.length;Y++)if(!m[Y].hidden)for(let W=0;W<Y;W++){if(m[W].hidden)continue;const dt=g[W],et=g[Y];Math.abs(dt.y-et.y)<31&&Math.abs(dt.x-et.x)<44&&(et.y=dt.y+32)}for(const[Y,W]of g.entries())m[Y].hidden||(m[Y].style.transform=`translate(${Math.round(W.x)}px, ${Math.round(W.y)}px)`)}return{root:l,update(D){if(S||(v=D,u[0].visible=!D.snapshot?.floorZero&&D.room%2===1,u[1].visible=!D.snapshot?.floorZero&&D.room%2===0,b!==D.choiceId&&(b=D.choiceId,E=!1,C=o.performance.now(),b!==null&&D.snapshot?.route!==void 0&&F(D.snapshot),q(b!==null),Z(),b!==null&&r.hasFocus()&&!r.hidden&&p.focus({preventScroll:!0})),b===null||E))return;const{camera:it}=D;it.updateWorldMatrix(!0,!1);const j=!T.equals(it.matrixWorld)||!w.equals(it.projectionMatrix);j&&(R=null,T.copy(it.matrixWorld),w.copy(it.projectionMatrix)),it.getWorldDirection(M).negate();for(const Y of h)Y.orient(M);if(l.updateWorldMatrix(!0,!0),ot(it),j&&I){const{x:Y,y:W}=I;tt(nt(r.elementFromPoint(Y,W),Y,W))}H()},dispose(){if(S)return;S=!0,a.abort(),f.remove(),l.removeFromParent();const D=new Set;l.traverse(it=>{if(it instanceof Rt){it.geometry.dispose();for(const j of Array.isArray(it.material)?it.material:[it.material])D.add(j)}});for(const it of D)it.dispose();l.clear()}}}const Vn=document.querySelector("#arena"),wi=document.querySelector("#viewport"),Ei=document.querySelector("#status"),Zi=document.querySelector("#pause-overlay"),Na=document.querySelector("#overlay-title"),ys=document.querySelector("#overlay-detail"),En=document.querySelector("#resume"),tu=document.querySelector("#field-pause"),ar=document.querySelector("#field-replay"),Ki=document.querySelector("#pause"),eu=document.querySelector("#reset"),nu=document.querySelector("#pause-label"),K0=document.querySelector("#camera-reset"),SE=document.querySelector("#camera-sliders"),bE=document.querySelector("#aim-readout"),wE=document.querySelector("#dash-readout"),EE=document.querySelector("#dash-slots"),J0=document.querySelector("#strike-readout"),TE=document.querySelector("#energy-readout"),co=document.querySelector("#energy-bar"),sg=document.querySelector("#ground-size"),AE=document.querySelector("#charger-readout"),RE=document.querySelector("#shooter-readout"),CE=document.querySelector("#arena-readout"),Q0=document.querySelector("#arena-tip-text"),ka=document.querySelector("#replay-wave"),iu=document.querySelector("#restart-room"),_h=new URLSearchParams(window.location.search),su=_h.get("encounter"),hi=su==="run2b"||su==="boss"?"run3a":su,Pc=hi==="charger",Mo=hi==="shooter",md=hi==="arena",bs=hi==="run4c"||hi==="run4b"||hi==="run4a",jn=bs||hi==="run3a",Tn=!jn&&!md&&!Pc&&!Mo&&hi!=="run",ja=jn||Tn,j0=hi==="run"||ja,rg={idle:"Chưa phát hiện",approach:"Áp sát",windup:"Đang lấy đà",locked:"Đã khóa hướng",charging:"Đang húc",recovering:"Hồi thế",stunned:"Bị choáng",defeated:"Đã hạ gục"},og={ready:"Dò vị trí",aiming:"Đang ngắm",locked:"Đã khóa hướng",volley:"Đang bắn loạt ba viên",recovery:"Hồi thế"};Tn?(document.querySelector("#reset-label").textContent="Đổi hệ",document.querySelector("#warning-heading").textContent="Phòng tập",document.querySelector(".stage").dataset.mode="run"):Pc?(document.title="Keneji · Húc Giáp",document.querySelector("#arena-mode").textContent="Húc Giáp · Trận thử 1B",document.querySelector("#training-tip").hidden=!0,document.querySelector("#charger-tip").hidden=!1):md?(document.title="Keneji · Võ đài 1B",document.querySelector("#arena-mode").textContent="Võ đài 1B · Ba đợt",document.querySelector(".stage").setAttribute("aria-label","Võ đài 1B 3D"),document.querySelector("#training-tip").hidden=!0,document.querySelector("#arena-tip").hidden=!1):Mo&&(document.title="Keneji · Gai Nhãn",document.querySelector("#arena-mode").textContent="Gai Nhãn · Trận thử 1B",document.querySelector(".stage").setAttribute("aria-label","Trận thử Gai Nhãn 3D"),document.querySelector("#training-tip").hidden=!0,document.querySelector("#shooter-tip").hidden=!1);sg.textContent=`Mặt sân ${ce.halfWidth*2} × ${ce.halfDepth*2} m`;co.max=Re.maxEnergy;const PE=[...document.querySelectorAll("[data-mode]")],IE=PE.find(n=>n.dataset.mode===(Tn?"training":jn?"run4c":hi));IE?.setAttribute("aria-current","page");const LE={1:"1 · Quét ngang",2:"2 · Quét ngược",3:"3 · Bổ thẳng","dash-strike":"Dash Strike · Đập choáng"},DE={"no-energy":`Cần ${Re.cost} năng lượng để lao`,"no-aim":"Rê chuột lên sân để chọn điểm đáp",blocked:"Vật cản chặn đường lao · Đổi hướng",ready:"Thả trái để lao"},NE={outbound:"Búa đang bay đi",grounded:"Bấm phải để thu búa",returning:"Búa đang bay về"},kE={intro:"Búa trong tay",choice:"Chọn cổng để tiếp tục",rest:"Đã nạp đầy năng lượng",victory:"Lượt đã kết thúc",defeat:"Lượt đã kết thúc"},cr=[];function tp(n){return`${(Math.ceil(n*Ge.stepSeconds*10)/10).toFixed(1).replace(".",",")} s`}function Ji(n,t){n.value!==t&&(n.value=t)}function UE(n,t){const e=ie(n),i=`${Math.ceil(e?.hp??0)}/${e?.maxHp??0} HP`;if(n.kind==="charger")return`Húc Giáp ${i} · ${rg[n.phase.kind]}`;if(!e||e.hp===0)return`Gai Nhãn ${i} · Đã hạ gục`;const s=n,r=t<s.stunUntil&&s.phase!=="volley";return`Gai Nhãn ${i} · ${r?"Bị choáng":og[s.phase]}`}function zE(n,t){const{dash:e}=n;for(;cr.length>e.readyTicks.length;)cr.pop()?.slot.remove();for(;cr.length<e.readyTicks.length;){const o=document.createElement("div");o.className="dash-slot";const a=document.createElement("span");a.textContent=`Lượt ${cr.length+1}`;const c=document.createElement("output");c.setAttribute("aria-live","off");const l=document.createElement("progress");l.setAttribute("aria-label",a.textContent),l.max=Za,o.append(a,c,l),EE.append(o),cr.push({slot:o,value:c,bar:l})}let i=0;for(const[o,a]of e.readyTicks.entries()){const c=Math.max(0,a-t),{slot:l,value:u,bar:h}=cr[o];c||(i+=1),l.toggleAttribute("data-ready",c===0),h.value!==Za-c&&(h.value=Za-c),Ji(u,c?tp(c):"Sẵn sàng")}const s=e.lastStartTick+e.intervalTicks-t,r=e.blocked?" · Khóa khi bổ":s>0?` · Chờ ${tp(s)}`:"";Ji(wE,`${i}/${e.readyTicks.length}${r}`)}function FE(){const n=j0?G3(bs?"4c":ja?"3a":"2a"):void 0,t=n&&!Tn?Zw(wi.closest(".stage"),jn,bs):void 0;let e;try{e=new Ny({canvas:Vn,antialias:!0})}catch(lt){console.error("Không thể khởi tạo WebGL 2.",lt),Ei.textContent="Sân không khả dụng",Ei.dataset.state="paused",Zi.hidden=!1,Na.textContent="Không thể mở sân 3D",ys.textContent="Hãy mở trang bằng trình duyệt hỗ trợ WebGL 2.",En.hidden=!0,Ki.disabled=eu.disabled=K0.disabled=!0;return}e.shadowMap.enabled=!0,e.shadowMap.type=uo,e.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));const i=new Zu;i.background=new $t(1054746),Jw(i,jn);const s=jn?hE(i):void 0,r=Qw();i.add(r);const o=jw(Vn),a=ZS(()=>Qe?.matches??!1),c=rE(document.querySelector(".combat-hud"));i.add(a.root);const l=md?Nb(Db(_h.get("wave"))):void 0,u=n&&Tn?Ow(n.status):void 0,h=n&&!Tn?Hw(n.status):void 0,d=n&&!Tn?yE({viewport:wi,randomized:jn,onChoose(lt,Pt,yt){(jn?n.chooseGate(yt,Pt):n.choose(lt,Pt))&&D()}}):void 0,f=jn?Ww(wi):void 0;jn&&(f.element.hidden=!0);let p;d&&i.add(d.root);const x=u??h?.modules??(l?[Bl,l.modules.obstacles,xo,Ka,Qa(),l.modules.chargers,l.modules.shooters,l.modules.waves]:Pc?[Bl,yb,xo,Ka,Qa(),Eb]:[Bl,Ab,xo,Ka,Qa(),Cb]),m=dE(Object.assign({},...x.map(({views:lt})=>lt)));i.add(m.root);const g=()=>!document.hidden&&document.hasFocus(),M=rb([a.observer,...x.flatMap(({simulation:lt})=>lt??[])],!0);M.reset();const{state:y}=M,_=wi.closest(".stage"),T=ja&&n?F3(wi,lt=>{n.transform(lt)&&(Tn&&n.begin(),D(),Tn&&ft())},Tn,bs):void 0,w=ja&&n?O3((lt,Pt)=>{const yt=Qt(y),mt=ie(yt);if(!yt||!mt)return;const ut=n.edit(lt,Pt,mt.hp);if(!ut?.hero)return;yt.armor!==void 0&&yt.hero&&(yt.armor=Math.max(0,yt.armor+ut.hero.armor-yt.hero.armor)),yt.hero=ut.hero,mt.hp=ut.hp,mt.maxHp=ut.maxHp;const ht=ut.hero.mana;yt.energy=Math.max(0,Math.min(ht,yt.energy+ht-yt.maxEnergy)),yt.maxEnergy=ht,H=!0,y.paused&&tt(),G()},Tn?void 0:()=>{n.status().phase==="fighting"&&(Bw(y,M.dispatch),Vn.focus({preventScroll:!0}))},bs?lt=>{const Pt=Qt(y);Pt&&n.jumpToRoom(lt,ie(Pt)?.hp,O0(y))&&D()}:void 0):void 0,v={...au};let b=null;const C=document.querySelector("#touch-pad"),E=matchMedia("(pointer: coarse) and (hover: none) and (max-width: 600px), (pointer: coarse) and (hover: none) and (max-height: 600px)"),S=matchMedia("(orientation: landscape)"),A=window.visualViewport,R=document.documentElement;let I=!1,L=!1,z=null,F=!0,H=!0,q=performance.now(),Z=null;function k(){const lt=!C.hidden&&!b,Pt=lt?z??xg(y,Qt(y)):b?o.projectPointer(b.x,b.y):null;M.setAim(!lt&&F?ce.spawn:Pt);const yt=y.aim,mt=(lt||b!==null)&&yt!==null;wi.toggleAttribute("data-aiming",mt),Ji(bE,yt?`X ${yt.x.toFixed(1)} · Z ${yt.z.toFixed(1)}`:"—"),r.visible=mt,mt&&r.position.set(yt.x,0,yt.z),H=!0}function O(){const lt=performance.now(),Pt=Math.min((lt-q)/1e3,.1);q=lt;const yt=Qt(y),mt=I&&yt&&(!n||n.status().phase==="fighting"),ut=y.paused||Qe?.matches;o.follow(mt?yt.position:null,L?0:tc.portraitInset,ut?1:1-Math.exp(-Pt/tc.easeSeconds))}function B(){const{width:lt,height:Pt}=wi.getBoundingClientRect();lt<1||Pt<1||(e.setSize(lt,Pt,!1),o.resize(lt,Pt),k())}function G(){if(T?.active){T.draw(e);return}if(y.paused&&!H&&n?.status().phase!=="choice")return;!C.hidden&&!b&&k();const lt=Qt(y);let Pt=i;if(n&&h){const mt=h.result();if(mt!=="fighting"&&n.status().phase==="fighting"){if(ot(),M.discardPending(),n.finish(mt,ie(lt).hp,h.stats(),bs?O0(y):void 0),n.status().phase==="rest"){D();return}tt(!0)}const ut=n.status();w?.(ut,y.paused),t?.update(ut,h.remaining(),y.tick,h.waveInfo());const ht=is(ut);if(f){const N=ut.floorZero&&ut.room===14&&ut.phase!=="victory";f.element.hidden=!(ht||N)||ut.phase==="choice",N&&f.update(y)}if(ht){if(!p){const N=new Zu;p={scene:N,arena:lE(N,_h.get("bong")==="nhe"?1024:2048,bs)},N.add(h.boss.telegraphs)}Pt=p.scene,h.boss.sync(y),f?.update(y)}}else if(l){const{wave:mt,waveCount:ut,phase:ht,spec:N,enemies:P}=l.status(),st=[`Đợt ${mt}/${ut}`];for(const xt of P)st.push(UE(xt,y.timeSeconds));Ji(CE,st.join(" · ")),Q0.textContent!==N.tip&&(Q0.textContent=N.tip),!y.paused&&ht!=="fighting"&&(M.setPaused(!0),Tt.resetClock(),tt(!0))}else if(Pc){const mt=wc(y),ut=ie(lt),ht=ie(mt);mt&&ut&&ht&&(Ji(AE,`Húc Giáp ${Math.ceil(ht.hp)}/${ht.maxHp} HP · ${rg[mt.phase.kind]}`),!Z&&(ut.hp===0||ht.hp===0)&&(Z=ut.hp===0?"Keneji đã gục":"Đã hạ Húc Giáp",M.setPaused(!0),tt()))}else if(Mo){const mt=Rb(y),ut=ie(lt),ht=ie(mt)??{hp:0,maxHp:Wm};if(ut){let N="Đã hạ gục";mt&&(N=y.timeSeconds<mt.stunUntil&&mt.phase!=="volley"?"Bị choáng":og[mt.phase]),Ji(RE,`Gai Nhãn ${Math.ceil(ht.hp)}/${ht.maxHp} HP · ${N}`);const P=ht.hp===0&&!ld(y);!Z&&(ut.hp===0||P)&&(Z=ut.hp===0?"Keneji đã gục":"Đã hạ Gai Nhãn",M.setPaused(!0),tt())}}if(lt){c.update(lt,y),zE(lt,y.tick);const mt=lt.wing?Gc(lt.wing):lt.armor??lt.energy,ut=lt.wing?cs:lt.armor!==void 0?lt.hero.armor:lt.maxEnergy;co.max!==(ut||1)&&(co.max=ut||1),Ji(TE,`${Math.ceil(mt)}/${ut}`),co.value!==mt&&(co.value=mt);const ht=y.tick+1,N=lt.primaryPressedTick!==null,P=lt.wing?ih(lt,ht):lt.fighter?td(lt,ht):d3(y,lt,ht),st=!y.paused&&!N&&P,xt=lt.hammerState,pt=lt.melee;let bt="Chạm trái để đánh";if(y.paused){const Lt=n?.status().phase;bt=Lt&&Lt!=="fighting"?kE[Lt]:"Tạm dừng"}else xt!=="held"?bt=NE[xt]:Ur(lt,y.tick)?bt="Đang lao theo búa":y.tick<lt.staggerUntilTick?bt="Khựng vì đòn nặng":Xe(lt,ht)?st?bt="Chạm trái để đập":pt?bt=LE[pt.kind]:lt.primaryHeld?bt=DE[wh(lt,y.aim,en(y),y.bounds).status]:N?bt="Đang nhấn chuột":y.tick<lt.nextThrowTick&&(bt="Ném lại sau "+(Math.ceil((lt.nextThrowTick-y.tick)*Ge.stepSeconds*10)/10).toFixed(1).replace(".",",")+" s"):bt="Đang lướt";if(lt.wing){const Lt=lt.wing;bt=y.paused?n?.status().phase==="choice"?"Chọn cổng":gn.wind.weapon:st?"Trái · Vỗ cánh gọi lốc":mt?Lt.pressed!==null?"Bắn quạt · "+Kh(Lt,y.tick)+" lông":"Trái bắn · Phải thu":"Bấm phải để thu lông"}lt.fighter&&(bt=P3(lt,y.tick)),lt.caster&&(bt=y.paused?gn[lt.hero.form].weapon:tS(lt,y)),J0.toggleAttribute("data-strike-ready",st),Ji(J0,bt)}if(O(),m.sync(y),a.update(y),n&&d){const{room:mt,reward:ut,phase:ht,choiceId:N}=n.status();is(n.status())||s?.update(n.status(),o.camera),d.root.parent!==Pt&&Pt.add(d.root),d.update({room:mt,reward:ut,snapshot:n.status(),choiceId:ht==="choice"?N:null,camera:o.camera,reducedMotion:Qe?.matches??!1,timeSeconds:performance.now()/1e3})}m.root.parent!==Pt&&Pt.add(m.root,r,a.root),(Pt===i?void 0:p?.arena)?.update(Qe?.matches?0:y.timeSeconds,o.camera),e.render(Pt,o.camera),H=!1}function $(){if(!l)return;const{wave:lt,waveCount:Pt,phase:yt,spec:mt,startEnergy:ut,startHp:ht}=l.status(),N=Qt(y),P=`${N?.energy??0}/${Re.maxEnergy}`,st=Math.ceil(ie(N)?.hp??0),xt=`Chơi lại đợt đưa Keneji về ${Math.ceil(ht)} HP và ${ut} năng lượng như lúc bắt đầu đợt.`;let pt=`Tạm dừng · Đợt ${lt}/${Pt}`,bt=`Chọn Tiếp tục để quay lại trận. ${xt}`,Lt="Tiếp tục",St=yt==="fighting";yt==="intro"?(pt=`Đợt ${lt}/${Pt} · ${mt.title}`,bt=`${mt.brief} Năng lượng ${P}, ${st} HP.`,Lt=`Bắt đầu đợt ${lt}`):yt==="cleared"?(pt=`Đã qua đợt ${lt}`,bt=`Năng lượng giữ nguyên ${P} và ${st} HP khi sang đợt ${lt+1}. Cả ba đợt là một phòng nên không nạp lại.`,Lt=`Sang đợt ${lt+1}`,St=!0):yt==="defeat"?(pt=`Keneji đã gục ở đợt ${lt}`,bt=`${xt} Chơi lại từ đầu là vào phòng lại với 70 năng lượng.`,Lt=`Chơi lại đợt ${lt}`):yt==="victory"&&(pt="Hoàn thành võ đài 1B",bt=`Keneji còn ${st} HP và ${P} năng lượng. Chơi lại đợt ${lt} để so sánh, hoặc chơi lại từ đầu.`,Lt="Chơi lại từ đầu",St=!0),Na.textContent=pt,ys.textContent=bt,En.textContent=Lt,En.hidden=!1,ka.hidden=!St,ka.textContent=`Chơi lại đợt ${lt}`,iu.hidden=yt==="victory"||yt==="intro"&&y.tick===0,Ei.textContent=yt==="intro"?"Sẵn sàng":yt==="fighting"?"Tạm dừng":pt,Ki.disabled=yt!=="fighting",nu.textContent=yt==="fighting"?"Tiếp tục":"Tạm dừng"}function K(){C.hidden=y.paused||!I,C.hidden&&(z=null),tu.hidden=!L||y.paused,ar.hidden=!0}function nt(){!L||!A||(R.style.setProperty("--game-width",`${A.width}px`),R.style.setProperty("--game-height",`${A.height}px`),R.style.setProperty("--game-left",`${A.offsetLeft}px`),R.style.setProperty("--game-top",`${A.offsetTop}px`))}function J(){const lt=E.matches,Pt=lt&&S.matches;if(!(lt===I&&Pt===L)){for(const yt of Kt)yt?.cancelTouch();b=z=null,F=!1,I=lt,L=Pt,R.toggleAttribute("data-touch-controls",I),R.toggleAttribute("data-phone-landscape",L),L&&window.scrollTo(0,0),nt(),tt()}}function tt(lt=!1){if(K(),n){const mt=n.status(),{phase:ut}=mt;if(T&&(_.toggleAttribute("data-selecting",T.active),w?.(mt,y.paused),document.getElementById("strike-heading").textContent=mt.hero?gn[mt.hero.form].weapon:"Thần binh",document.getElementById("energy-label").firstChild.textContent=mt.hero?.form==="wind"?"Lông vũ ":mt.hero?.form==="earth"?"Giáp ":"Mana ",T.active)){f&&(f.element.hidden=!0),Ei.textContent="Chọn hệ",Zi.hidden=!0;return}const ht=L&&y.paused&&ut==="fighting";if(Zi.hidden=ut==="choice"||ut==="fighting"&&!ht,Zi.dataset.phase=ut,!Zi.hidden){const N=ht?{title:"Sân đang tạm dừng",detail:"Chọn tiếp tục để quay lại sân.",primary:"Tiếp tục"}:Yw(mt,h?.waveInfo());Na.textContent=N.title,ys.textContent=N.detail,En.textContent=N.primary}ar.hidden=!ht,ar.textContent=Tn?"Đổi hệ":"Chơi lại từ đầu",Ei.textContent=Tn&&!y.paused?"Đang tập":$w(ut,y.paused),Ei.dataset.state=y.paused?"paused":"open",Ki.disabled=ut!=="fighting",nu.textContent=ut==="fighting"&&y.paused?"Tiếp tục":"Tạm dừng",k(),lt&&g()&&ut!=="choice"&&(Zi.hidden?y.paused?Ki:Vn:En).focus({preventScroll:!0});return}if(l&&y.paused){Zi.hidden=!1,Ei.dataset.state="paused",$(),k(),lt&&En.focus();return}ka.hidden=iu.hidden=!0;const Pt=y.paused&&y.tick===0;Ei.textContent=Z??(Pt?"Sẵn sàng":y.paused?"Tạm dừng":"Sân đang mở"),Ei.dataset.state=y.paused?"paused":"open",Zi.hidden=!y.paused;const yt=Mo?"Trận thử Gai Nhãn":"Trận thử Húc Giáp";Na.textContent=Z??(Pt?yt:"Sân đang tạm dừng"),Z?ys.textContent="Nhấn R hoặc chọn Đặt lại sân để chơi lại.":Pt&&Mo?ys.textContent="Né ngang khi vệt ngắm chuyển đỏ, nấp sau tường hoặc áp sát sau viên thứ ba.":Pt?ys.textContent="Né ngang khi vệt báo chuyển đỏ hoặc dùng Dash Strike lúc quái còn lấy đà.":ys.textContent="Chọn tiếp tục để quay lại sân.",En.hidden=Z!==null,En.textContent=Pt?"Bắt đầu":"Tiếp tục",ar.hidden=!L||!y.paused||Pt,Ki.disabled=Z!==null,l&&(Ki.disabled=!1),nu.textContent=y.paused?En.textContent:"Tạm dừng",k(),lt&&(y.paused?En:Vn).focus()}function ft(){g()&&(Ct?.(),M.setPaused(!1),Tt.resetClock(),tt(!0))}function ot(){Ct?.(),M.setPaused(!0),Tt.resetClock(),b=null,F=!1}function D(){ot(),M.reset();const lt=y.bounds??ce;o.setBounds(lt),sg.textContent=`Mặt sân ${lt.halfWidth*2} × ${lt.halfDepth*2} m`,tt(!0),G()}function it(){if(!n||!g())return;const{phase:lt}=n.status();lt==="intro"?n.begin()&&ft():lt==="fighting"&&y.paused&&L?ft():lt==="rest"?n.depart()&&D():(lt==="victory"||lt==="defeat")&&et()}function j(lt){if(!l)return;const{phase:Pt}=l.status();if(Pt==="fighting"){y.paused?ft():(M.setPaused(!0),b=null,F=!0,Tt.resetClock(),tt(!0));return}if(y.paused)if(Pt==="intro"){if(!g())return;l.begin(),ft()}else{if(lt)return;Pt==="cleared"?(M.discardPending(),l.advance(),a.clear(Qt(y)),tt(!0)):Pt==="defeat"?(M.discardPending(),l.replay(),a.clear(Qt(y)),tt(!0)):et()}}function Y(){!l||!y.paused||(M.discardPending(),l.replay(),a.clear(Qt(y)),tt(!0))}function W(){if(n){if(n.status().phase!=="fighting"||!g())return;y.paused?ft():(ot(),tt(!0));return}if(l){j(!0);return}Z||y.paused&&!g()||(M.setPaused(!y.paused),y.paused&&(b=null,F=!0),Tt.resetClock(),tt(!0))}function dt(){if(!y.paused){if(n){ot(),tt();return}M.setPaused(!0),Tt.resetClock(),b=null,F=!0,tt()}}function et(){if(n){if(!g())return;n.reset(),T&&(d?.update({room:1,reward:null,choiceId:null,camera:o.camera,reducedMotion:!0,timeSeconds:0}),T.open()),D();return}Z&&(Z=null,M.setPaused(!g())),M.setPaused(!0),M.reset(),Tt.resetClock(),b=null,F=!0,tt(!0),y.paused||Vn.focus()}function rt(lt){if(!y.paused){if(I&&lt.pointerType==="touch"){lt.type==="pointerdown"&&(lt.preventDefault(),b=null,z=o.projectPointer(lt.clientX,lt.clientY),k());return}b={x:lt.clientX,y:lt.clientY},z=null,F=!1,k()}}function at(){o.configure(v);for(const lt of Kt)lt?.refreshMovement();k()}const Mt=[];for(const lt of Object.keys(lo)){const{label:Pt,min:yt,max:mt,unit:ut}=lo[lt],ht=document.createElement("div");ht.className="slider";const N=document.createElement("label"),P=document.createElement("input"),st=document.createElement("output");P.id=`camera-${lt}`,P.type="range",P.min=String(yt),P.max=String(mt),N.htmlFor=P.id,N.textContent=Pt,st.htmlFor.add(P.id);const xt=()=>{P.value=String(v[lt]),st.value=`${v[lt]}${ut}`};xt(),Mt.push(xt),P.addEventListener("input",()=>{v[lt]=P.valueAsNumber,xt(),at()}),ht.append(N,st,P),SE.append(ht)}const Tt=ob(M,G);Qe?.addEventListener("change",()=>{H=!0}),Vn.addEventListener("pointermove",rt),Vn.addEventListener("pointerdown",rt),Vn.addEventListener("pointerleave",()=>{b=null,k()}),wi.addEventListener("contextmenu",lt=>lt.preventDefault()),window.addEventListener("blur",dt),document.addEventListener("visibilitychange",()=>{document.hidden&&dt()}),window.addEventListener("keydown",lt=>{lt.target instanceof HTMLSelectElement||lt.repeat||lt.altKey||lt.ctrlKey||lt.metaKey||(lt.code==="Escape"&&W(),lt.code==="KeyR"&&et())});const Ct=n?qw(new Map([[En,it],[Ki,W],[tu,W],[eu,et],[ar,et]]),{canPlay:g,resume:En,canvas:Vn}):void 0;n||(Ki.addEventListener("click",W),tu.addEventListener("click",W),En.addEventListener("click",()=>{l?j(!1):W()}),eu.addEventListener("click",et),ar.addEventListener("click",et)),ka.addEventListener("click",Y),iu.addEventListener("click",et),K0.addEventListener("click",()=>{Object.assign(v,au);for(const lt of Mt)lt();at()}),new ResizeObserver(B).observe(wi);const Kt=x.map(lt=>lt.mountInput?.({canvas:Vn,touch:{pad:C,aim(Pt=!1){return b=null,k(),Pt&&(z=null),y.aim}},dispatch:M.dispatch,getAim:Pt=>Pt?o.projectPointer(Pt.clientX,Pt.clientY):y.aim,isPaused:()=>y.paused,canPressPrimary:()=>{const Pt=Qt(y);return!!Pt&&(Xe(Pt,y.tick+1)||(!!Pt.fighter||!!Pt.wing)&&Pt.dash.endTick!==null)},screenToWorldDirection:o.screenToWorldDirection}));Mg(_,()=>I),E.addEventListener("change",J),S.addEventListener("change",J),A?.addEventListener("resize",nt),A?.addEventListener("scroll",nt),J(),tt(j0),B(),G()}document.querySelector(".shell").hidden=!1;FE();document.getElementById("startup").remove();
