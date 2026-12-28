(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Mp=.22;function Cr(n){return n.kind==="target"&&"practice"in n}const yu=new WeakMap,Pg=1e-9,us=100;function di(n,t){if(Cr(n))return n.practice;const e=yu.get(n);if(e)return e;const i={hp:t,maxHp:t};return yu.set(n,i),i}function ne(n){if(n)return Cr(n)?n.practice:yu.get(n)}function Ig(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;if(r===0)return n;const o=(e.x-n.x)*i+(e.z-n.z)*s,a=Math.max(0,Math.min(1,o/r));return{x:n.x+i*a,z:n.z+s*a}}function Un(n,t){const e=n.shape==="circle"?n.center:Ig(n.from,n.to,t.position),i=t.position.x-e.x,s=t.position.z-e.z,r=n.radius+t.radius+Pg;return i*i+s*s<=r*r}function Dn(n,t,e,i,s=1){const r=i.state.entities.get(n.sourceId),o=r?.kind==="player",a=t.kind==="player";if(t.id===n.sourceId||o===a||o&&ne(r)?.hp===0)return;const c=ne(t),l=t.damageTakenMultiplier??1,u=l*s,h=n.stunSeconds??0,d=[n.area.radius,n.damage,l,s,u,h];if(!c||c.hp<=0||d.some(M=>!Number.isFinite(M)||M<0))return;let f=e.get(n.id);if(f?.has(t.id)||!Un(n.area,t)||(f||(f=new Set,e.set(n.id,f)),f.add(t.id),u===0))return;let p=n.damage*u;const x=t.armor??0;if(x>0){p*=.85;const M=Math.min(x,p);t.armor=x-M,p-=M}const m=Math.min(c.hp,p);c.hp-=m,n.lift&&h>0&&c.hp>0&&t.kind!=="egg"&&t.kind!=="boss"&&(t.launch={start:i.state.timeSeconds,duration:n.lift});const g={type:"hit",attackId:n.id,sourceId:n.sourceId,targetId:t.id,damage:m,impact:x>0&&(r?.kind==="rift"||r?.kind==="charger"||r?.kind==="shooter")?"light":n.impact,stunSeconds:h};return i.emit(g),c.hp===0&&i.emit({type:"entity-defeated",entityId:t.id}),g}function $c(n){return n.surface==="shutter"||n.surface==="nest"}function Yc(n,t){n.entities.delete(t.id),t.webId&&n.entities.delete(t.webId)}const Lg=1e-4;function Uh(n){return n.kind==="obstacle"}function sn(n){return Ko(n).filter(t=>t.surface!=="silk")}function Ko(n){return[...n.entities.values()].filter(Uh)}function Jn(n,t,e){return{x:n.x+(t.x-n.x)*e,z:n.z+(t.z-n.z)*e}}function Su(n,t,e){const i=n.x**2+n.z**2-e**2;if(i<=0)return 0;const s=t.x**2+t.z**2,r=n.x*t.x+n.z*t.z,o=r**2-s*i;return s===0||r>=0||o<0?1/0:(-r-Math.sqrt(o))/s}function Hd(n,t,e,i){let s=0,r=1;for(const[o,a,c]of[[n.x,t.x,e],[n.z,t.z,i]]){if(a===0){if(Math.abs(o)>c)return 1/0;continue}const l=(-c-o)/a,u=(c-o)/a;if(s=Math.max(s,Math.min(l,u)),r=Math.min(r,Math.max(l,u)),s>r)return 1/0}return s}function Us(n,t,e,i){const s={x:n.x-i.position.x,z:n.z-i.position.z},r={x:t.x-n.x,z:t.z-n.z},o=i.halfExtents,a=o?s.x-Math.max(-o.x,Math.min(o.x,s.x)):s.x,c=o?s.z-Math.max(-o.z,Math.min(o.z,s.z)):s.z,l=(o?e:e+i.radius)**2,u=a**2+c**2-l,h=8*Number.EPSILON*Math.max(1,l);if(Math.abs(u)<=h&&a*r.x+c*r.z>0)return;let d;if(o){if(d=Math.min(Hd(s,r,o.x+e,o.z),Hd(s,r,o.x,o.z+e)),e>0)for(const f of[-o.x,o.x])for(const p of[-o.z,o.z])d=Math.min(d,Su({x:s.x-f,z:s.z-p},r,e))}else d=Su(s,r,e+i.radius);return d<=1?d:void 0}function yn(n,t,e,i){let s;for(const r of i){const o=Us(n,t,e,r);o!==void 0&&(!s||o<s.fraction)&&(s={obstacle:r,fraction:o})}return s}function Nn(n,t,e,i){const s=yn(n,t,e,i);if(!s)return t;const r=Math.hypot(t.x-n.x,t.z-n.z);return r>0?Jn(n,t,Math.max(0,s.fraction-Lg/r)):n}const Mn={grass:{name:"Nature",weapon:"Sylvaris",role:"Đấu sĩ roi gai",hp:90,mana:75,dmg:85,cr:5,cd:1.5,spd:125,haste:1.25},earth:{name:"Earth",weapon:"Titanheart",role:"Người đá tiên phong",hp:175,mana:0,dmg:125,cr:2,cd:1.5,spd:70,haste:.8},wind:{name:"Aero",weapon:"Skyreaver",role:"Xạ thủ cơ động",hp:75,mana:0,dmg:75,cr:4,cd:1.5,spd:150,haste:1.2},storm:{name:"Thunder",weapon:"Mijonia",role:"Đấu sĩ toàn diện",hp:100,mana:75,dmg:100,cr:2,cd:1.5,spd:100,haste:1},ice:{name:"Galacier",weapon:"Frostmaul",role:"Đấu sĩ đỡ đòn",hp:150,mana:75,dmg:150,cr:2,cd:1.5,spd:75,haste:.75},fire:{name:"Pyro",weapon:"Ignivar",role:"Pháp sư hiệu ứng",hp:75,mana:75,dmg:75,cr:2,cd:1.5,spd:100,haste:1}},br={hp:["HP tối đa",1,500,1,""],armor:["Giáp tối đa",0,350,1,""],mana:["Mana tối đa",0,350,1,""],dmg:["DMG",5,500,1,"%"],cr:["CR",0,75,1,"%"],cd:["CD",1,5,.05,"×"],spd:["SPD",10,300,1,"%"],haste:["A.SPD",.25,2.5,.05,"×"]};function _p(n){return{...Mn[n],armor:n==="earth"?50:0,form:n,dash:2,chain:!1}}function Zc(n,t){return t==="armor"?n==="earth":t==="mana"?Mn[n].mana>0:!0}function yp(n,t,e){if(!Number.isFinite(e)||!Zc(n.form,t))return n;const[,i,s,r]=br[t],o=Number((Math.round(e/r)*r).toFixed(2));return{...n,[t]:Math.max(i,Math.min(t==="cr"||t==="haste"?s:1/0,o))}}function Qn(n,t,e=!1,i=Math.random){return n?t*n.dmg/100*(e&&i()*100<n.cr?n.cd:1):t}const zh={dash:["Rare","Bước chớp","+1 lượt Dash · Tối đa 3"],chain:["Rare","Liên ảnh","Bỏ khoảng chờ giữa hai Dash"],hp:["Uncommon","Sinh lực","+25 HP hiện tại và tối đa"],armor:["Uncommon","Địa tầng","+15 Giáp tối đa"],mana:["Uncommon","Nguồn phép","+35 Mana tối đa"],dmg:["Common","Sức mạnh","+10% DMG"],cr:["Common","Chính xác","+3% CR"],cd:["Common","Đòn hiểm","+0,25 hệ số chí mạng"],spd:["Common","Nhanh nhẹn","+25% tốc độ di chuyển"],haste:["Common","Tốc kích","+0,25 tốc độ đánh thường"]},kg={hp:25,armor:15,mana:35,dmg:10,cr:3,cd:.25,spd:25,haste:.25};function Dg(n,t){return t==="dash"?{...n,dash:3}:t==="chain"?{...n,chain:!0}:yp(n,t,n[t]+kg[t])}function Ng(n=Math.random,t,e=5){const i=1+Math.floor(n()*e),s={hp:0,armor:0,mana:0};let r;function o(a){return a.splice(Math.floor(n()*a.length),1)[0]}return{rareShown:()=>r,offer(a,c){const l=["dmg","cd","spd"];a.cr<75&&l.push("cr"),a.haste<2.5&&l.push("haste"),s.hp<3&&l.push("hp");for(const h of["mana","armor"])Zc(a.form,h)&&s[h]<3&&l.push(h);const u=[];if(c===i&&!r){const h=[];a.dash<3&&t!=="dash"&&h.push("dash"),!a.chain&&t!=="chain"&&h.push("chain"),h.length&&(r=o(h),u.push(r))}for(;u.length<2;)u.push(o(l));for(const h of u)(h==="hp"||h==="mana"||h==="armor")&&s[h]++;return n()<.5?u:u.reverse()}}}const Ue={stepSeconds:1/60,maxFrameSeconds:.1},Fh={speedMultiplier:.75,ticks:Math.round(1.5/Ue.stepSeconds)},wr={inner:2.4,outer:5.6},ae={halfWidth:13,halfDepth:10,spawn:{x:0,z:0}},os={...ae,halfWidth:17,halfDepth:13},_o={azimuth:{label:"Xoay",min:-180,max:180,initial:22,unit:"°"},elevation:{label:"Độ nghiêng",min:30,max:78,initial:55,unit:"°"},zoom:{label:"Thu phóng",min:75,max:150,initial:100,unit:"%"}},mc={zoom:1.5,portraitInset:.3,easeSeconds:.14},bu={azimuth:_o.azimuth.initial,elevation:_o.elevation.initial,zoom:_o.zoom.initial};function oe(n,t,e){return{x:n.x+Math.sin(t)*e,z:n.z+Math.cos(t)*e}}function Po(n,t,e=0){const{halfWidth:i,halfDepth:s}=t.bounds??ae;return{x:Math.max(e-i,Math.min(i-e,n.x)),z:Math.max(e-s,Math.min(s-e,n.z))}}function Sp(n){return n.kind==="boss"||n.kind==="rift"&&n.species==="warden"}function Gd(n,t,e){if(Sp(t)||t.kind==="egg")return!1;const i=t.position,s=oe(i,e,3),r=Po(s,n,t.radius);return t.position=Nn(i,r,t.radius,sn(n)),t.position!==r||s.x!==r.x||s.z!==r.z}function Ug(n,t){if(!t)return null;let e=null,i=1/0;for(const s of n.entities.values()){if(s.kind==="player"||!ne(s)?.hp)continue;const r=s.position.x-t.position.x,o=s.position.z-t.position.z,a=r*r+o*o;a<i&&(i=a,e=s.position)}return e}function zg(n,t,e){const i=Math.hypot(n,t),s=Math.min(1,i/e),r=Math.max(0,(s-.12)/.88),o=r?s/i:0;return{right:n*o,down:t*o,strength:r}}function Fg(n,t){let e=!1;const i=c=>c instanceof Node&&n.contains(c);function s(c){e=t()&&Array.from(c.touches).some(l=>i(l.target))}function r(c){s(c),e&&c.touches.length>1&&c.cancelable&&c.preventDefault()}function o(c){t()&&(e||i(c.target))&&c.cancelable&&c.preventDefault()}const a={capture:!0,passive:!1};window.addEventListener("touchstart",r,a),window.addEventListener("touchmove",r,a),window.addEventListener("touchend",s,{capture:!0,passive:!0}),window.addEventListener("touchcancel",s,{capture:!0,passive:!0}),window.addEventListener("gesturestart",o,a),window.addEventListener("gesturechange",o,a)}function Og(n,t){const{pad:e,aim:i}=n.touch,s=e.querySelector('[data-pad="move"] span'),r=new Map;function o(c,l){const{left:u,top:h,width:d,height:f}=c.getBoundingClientRect(),p=d*.27,x=zg(l.clientX-u-d/2,l.clientY-h-f/2,p);s.style.transform=`translate(${x.right*p}px, ${x.down*p}px)`,t.move(x)}function a(c,l){const u=r.get(c);u===void 0||l&&u!==l.pointerId||(r.delete(c),delete c.dataset.down,c.hasPointerCapture(u)&&c.releasePointerCapture(u),c.dataset.pad==="move"?(s.style.transform="",t.move(null)):c.dataset.pad==="primary"&&t.release(l?.timeStamp??0,l?.type!=="pointerup"))}for(const c of e.querySelectorAll("button"))c.addEventListener("pointerdown",l=>{if(!(l.button!==0||e.hidden||n.isPaused())&&(l.preventDefault(),!r.has(c)))switch(c.setPointerCapture(l.pointerId),r.set(c,l.pointerId),c.dataset.down="",c.dataset.pad){case"move":o(c,l);break;case"primary":t.press(l.timeStamp);break;case"secondary":n.dispatch({type:"secondary",aim:i(!0)});break;case"dash":n.dispatch({type:"dash"});break}}),c.addEventListener("pointermove",l=>{c.dataset.pad==="move"&&r.get(c)===l.pointerId&&o(c,l)}),c.addEventListener("pointerup",l=>a(c,l)),c.addEventListener("pointercancel",l=>a(c,l)),c.addEventListener("lostpointercapture",l=>a(c,l));return()=>{for(const c of r.keys())a(c)}}const Io=.18,Bg=new Set(["KeyW","KeyA","KeyS","KeyD"]);function Hg(n){const{canvas:t,dispatch:e,getAim:i,isPaused:s,canPressPrimary:r,screenToWorldDirection:o}=n,a=new Set;let c=null,l=!1,u=null;function h(){if(u){e({type:"move",direction:o(u.right,u.down),strength:u.strength});return}const p=Number(a.has("KeyD"))-Number(a.has("KeyA")),x=Number(a.has("KeyS"))-Number(a.has("KeyW"));e({type:"move",direction:o(p,x)})}function d(){c=null,l=!1}const f=Og(n,{move(p){u=p,h()},press(p){c!==null||!r()||(c=p,l=!0,e({type:"primary",phase:"pressed",aim:n.touch.aim()}))},release(p,x){if(!l||c===null)return;const m=(p-c)/1e3>=Io?"hold":"tap";d(),!s()&&e(x?{type:"primary",phase:"cancelled",aim:null}:{type:"primary",phase:"released",gesture:m,aim:n.touch.aim(!0)})}});return window.addEventListener("keydown",p=>{if(!(s()||p.altKey||p.ctrlKey||p.metaKey)&&!(p.target instanceof HTMLSelectElement)){if(Bg.has(p.code)){if(p.repeat)return;a.add(p.code),h()}else if(p.code==="Space"){if(p.target instanceof HTMLElement&&p.target.closest("button, input, a, summary"))return;p.preventDefault(),p.repeat||e({type:"dash"})}}}),window.addEventListener("keyup",p=>{a.delete(p.code)&&h()}),t.addEventListener("mousedown",p=>{if(s())return;const x=i(p);p.button===0&&c===null&&r()?(c=p.timeStamp,e({type:"primary",phase:"pressed",aim:x})):p.button===2&&e({type:"secondary",aim:x})}),window.addEventListener("mouseup",p=>{if(p.button!==0||c===null||l)return;const x=(p.timeStamp-c)/1e3>=Io?"hold":"tap";if(d(),!s()){const m=p.target===t?i(x==="tap"?p:void 0):null;e({type:"primary",phase:"released",aim:m,gesture:x})}}),window.addEventListener("pointercancel",p=>{p.pointerType!=="mouse"||c===null||l||(d(),e({type:"primary",phase:"cancelled",aim:null}))}),{refreshMovement:h,cancelPrimary:d,cancelTouch:f,cancel(){a.clear(),d(),f()}}}const bp="mjolnir";function wu(n){const t=n.entities.get(bp);return t?.kind==="hammer"?t:void 0}function Gg(n){for(const t of n.entities.values())if(t.kind==="electric-field")return t}const Eu=.001,Ae={maxEnergy:70,cost:35,range:8,speed:22,windupSpeed:2,damage:40,pathCore:.4,pathOuter:1.25,landingCore:.95,landingOuter:2.05,landingFlashSeconds:.42};function wp({position:n,radius:t},e,i=ae){const s=i.halfWidth-t,r=i.halfDepth-t,o=Math.max(-s,Math.min(s,e.x))-n.x,a=Math.max(-r,Math.min(r,e.z))-n.z;return{x:o,z:a,distance:Math.hypot(o,a)}}function Vg(n,t,e,i=ae){const{position:s,radius:r}=n,{x:o,z:a,distance:c}=wp(n,t,i);if(!Number.isFinite(c)||c<Eu)return null;const l=Math.min(1,Ae.range/c),u={x:s.x+o*l,z:s.z+a*l},h=Nn(s,u,r,e),d=Math.hypot(h.x-s.x,h.z-s.z);return d<Eu?null:{destination:h,distance:d,facing:Math.atan2(o,a)}}function Oh(n,t,e,i=ae){if(n.energy<Ae.cost)return{status:"no-energy",trajectory:null};if(!t||!(wp(n,t,i).distance>=Eu))return{status:"no-aim",trajectory:null};const s=Vg(n,t,e,i);return s?{status:"ready",trajectory:s}:{status:"blocked",trajectory:null}}const Bh="188",Wg=0,Vd=1,qg=2,yo=1,Xg=2,ho=3,zs=0,_n=1,de=2,Er=0,So=1,Lo=2,Wd=3,qd=4,$g=5,xr=100,Yg=101,Zg=102,Kg=103,Jg=104,Qg=200,jg=201,t1=202,e1=203,Ep=204,Tp=205,n1=206,i1=207,s1=208,r1=209,o1=210,a1=211,c1=212,l1=213,u1=214,Tu=0,Au=1,Ru=2,ko=3,Cu=4,Pu=5,gc=6,Iu=7,Ap=0,h1=1,d1=2,zi=0,Rp=1,Cp=2,Pp=3,Ip=4,Lp=5,kp=6,Dp=7,Np=300,hs=301,Fs=302,Ka=303,Ja=304,Lu=1e3,Di=1001,ku=1002,He=1003,dl=1004,Xd=1005,En=1006,f1=1007,Pr=1008,Ln=1009,Up=1010,zp=1011,Do=1012,Hh=1013,xi=1014,kn=1015,vi=1016,Gh=1017,Vh=1018,Ir=1020,Fp=35902,Op=35899,Bp=1021,Hp=1022,ci=1023,Oi=1026,Li=1027,Wh=1028,qh=1029,Os=1030,Xh=1031,$h=1033,Qa=33776,ja=33777,tc=33778,ec=33779,Du=35840,Nu=35841,Uu=35842,zu=35843,Fu=36196,Ou=37492,Bu=37496,Hu=37488,Gu=37489,xc=37490,Vu=37491,Wu=37808,qu=37809,Xu=37810,$u=37811,Yu=37812,Zu=37813,Ku=37814,Ju=37815,Qu=37816,ju=37817,th=37818,eh=37819,nh=37820,ih=37821,sh=36492,rh=36494,oh=36495,ah=36283,ch=36284,vc=36285,lh=36286,p1=3200,uh=0,m1=1,is="",wn="srgb",Mc="srgb-linear",_c="linear",Re="srgb",fl=7680,g1=519,x1=512,v1=513,M1=514,Gp=515,_1=516,y1=517,Vp=518,Wp=519,qp=35044,No=35048,$d="300 es",Zn=2e3,Uo=2001;function S1(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function yc(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function b1(){const n=yc("canvas");return n.style.display="block",n}const Yd={};function Sc(...n){const t="THREE."+n.shift();console.log(t,...n)}function Xp(n){const t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ce(...n){n=Xp(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function ye(...n){n=Xp(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Ni(...n){const t=n.join(" ");t in Yd||(Yd[t]=!0,ce(...n))}function w1(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const E1={[Tu]:Tu,[Ru]:gc,[Cu]:Cu,[ko]:Pu,[Au]:Au,[gc]:Ru,[Iu]:Iu,[Pu]:ko};class Hs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Zd=1234567;const bo=Math.PI/180,zo=180/Math.PI;function Vi(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]+"-"+ln[t&255]+ln[t>>8&255]+"-"+ln[t>>16&15|64]+ln[t>>24&255]+"-"+ln[e&63|128]+ln[e>>8&255]+"-"+ln[e>>16&255]+ln[e>>24&255]+ln[i&255]+ln[i>>8&255]+ln[i>>16&255]+ln[i>>24&255]).toLowerCase()}function me(n,t,e){return Math.max(t,Math.min(e,n))}function Yh(n,t){return(n%t+t)%t}function T1(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function A1(n,t,e){return n!==t?(e-n)/(t-n):0}function wo(n,t,e){return(1-e)*n+e*t}function R1(n,t,e,i){return wo(n,t,1-Math.exp(-e*i))}function C1(n,t=1){return t-Math.abs(Yh(n,t*2)-t)}function P1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function I1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function L1(n,t){return n+Math.floor(Math.random()*(t-n+1))}function k1(n,t){return n+Math.random()*(t-n)}function D1(n){return n*(.5-Math.random())}function N1(n){n!==void 0&&(Zd=n);let t=Zd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function U1(n){return n*bo}function z1(n){return n*zo}function F1(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function O1(n){return Math.pow(2,Math.ceil(Math.log2(n)))}function bc(n){return Math.pow(2,Math.floor(Math.log2(n)))}function B1(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),u=o((t+i)/2),h=r((t-i)/2),d=o((t-i)/2),f=r((i-t)/2),p=o((i-t)/2);switch(s){case"XYX":n.set(a*u,c*h,c*d,a*l);break;case"YZY":n.set(c*d,a*u,c*h,a*l);break;case"ZXZ":n.set(c*h,c*d,a*u,a*l);break;case"XZX":n.set(a*u,c*p,c*f,a*l);break;case"YXY":n.set(c*f,a*u,c*p,a*l);break;case"ZYZ":n.set(c*p,c*f,a*u,a*l);break;default:ce("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Kc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Zh(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;const e=Kc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function Kh(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;const e=Kc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}const vn={DEG2RAD:bo,RAD2DEG:zo,generateUUID:Vi,clamp:me,euclideanModulo:Yh,mapLinear:T1,inverseLerp:A1,lerp:wo,damp:R1,pingpong:C1,smoothstep:P1,smootherstep:I1,randInt:L1,randFloat:k1,randFloatSpread:D1,seededRandom:N1,degToRad:U1,radToDeg:z1,isPowerOfTwo:F1,ceilPowerOfTwo:O1,floorPowerOfTwo:bc,setQuaternionFromProperEuler:B1,normalize:Kh,denormalize:Zh},kd=class kd{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};kd.prototype.isVector2=!0;let Lt=kd;class Gs{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],u=i[s+2],h=i[s+3],d=r[o+0],f=r[o+1],p=r[o+2],x=r[o+3];if(h!==x||c!==d||l!==f||u!==p){let m=c*d+l*f+u*p+h*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){const M=Math.acos(m),_=Math.sin(M);g=Math.sin(g*M)/_,a=Math.sin(a*M)/_,c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a}else{c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a;const M=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=M,l*=M,u*=M,h*=M}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],u=i[s+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+u*h+c*f-l*d,t[e+1]=c*p+u*d+l*h-a*f,t[e+2]=l*p+u*f+a*d-c*h,t[e+3]=u*p-a*h-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),u=a(s/2),h=a(r/2),d=c(i/2),f=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"YZX":this._x=d*u*h+l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h-d*f*p;break;case"XZY":this._x=d*u*h-l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h+d*f*p;break;default:ce("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],d=i+a+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(i>a&&i>h){const f=2*Math.sqrt(1+i-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-i-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+u)/f}else{const f=2*Math.sqrt(1+h-i-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(me(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=i*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-i*l,this._z=r*u+o*l+i*c-s*a,this._w=o*u-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){const l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Dd=class Dd{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Kd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Kd.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),u=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+c*l+o*h-a*u,this.y=i+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return pl.copy(this).projectOnVector(t),this.sub(pl)}reflect(t){return this.sub(pl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Dd.prototype.isVector3=!0;let B=Dd;const pl=new B,Kd=new Gs,Nd=class Nd{constructor(t,e,i,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=i,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],u=i[4],h=i[7],d=i[2],f=i[5],p=i[8],x=s[0],m=s[3],g=s[6],M=s[1],_=s[4],y=s[7],w=s[2],b=s[5],v=s[8];return r[0]=o*x+a*M+c*w,r[3]=o*m+a*_+c*b,r[6]=o*g+a*y+c*v,r[1]=l*x+u*M+h*w,r[4]=l*m+u*_+h*b,r[7]=l*g+u*y+h*v,r[2]=d*x+f*M+p*w,r[5]=d*m+f*_+p*b,r[8]=d*g+f*y+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-i*r*u+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,d=a*c-u*r,f=l*r-o*c,p=e*h+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=h*x,t[1]=(s*l-u*i)*x,t[2]=(a*i-s*o)*x,t[3]=d*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=f*x,t[7]=(i*c-l*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Ni("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ml.makeScale(t,e)),this}rotate(t){return Ni("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ml.makeRotation(-t)),this}translate(t,e){return Ni("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ml.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Nd.prototype.isMatrix3=!0;let he=Nd;const ml=new he,Jd=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qd=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function H1(){const n={enabled:!0,workingColorSpace:Mc,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Re&&(s.r=Fi(s.r),s.g=Fi(s.g),s.b=Fi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Re&&(s.r=Tr(s.r),s.g=Tr(s.g),s.b=Tr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===is?_c:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Mc]:{primaries:t,whitePoint:i,transfer:_c,toXYZ:Jd,fromXYZ:Qd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:wn},outputColorSpaceConfig:{drawingBufferColorSpace:wn}},[wn]:{primaries:t,whitePoint:i,transfer:Re,toXYZ:Jd,fromXYZ:Qd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:wn}}}),n}const Me=H1();function Fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Tr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let $s;class G1{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{$s===void 0&&($s=yc("canvas")),$s.width=t.width,$s.height=t.height;const s=$s.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=$s}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=yc("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Fi(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Fi(e[i]/255)*255):e[i]=Fi(e[i]);return{data:e,width:t.width,height:t.height}}else return ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let V1=0;class Jh{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:V1++}),this.uuid=Vi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(gl(s[o].image)):r.push(gl(s[o]))}else r=gl(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function gl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?G1.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ce("Texture: Unable to serialize Texture."),{})}let W1=0;const xl=new B;class hn extends Hs{constructor(t=hn.DEFAULT_IMAGE,e=hn.DEFAULT_MAPPING,i=Di,s=Di,r=En,o=Pr,a=ci,c=Ln,l=hn.DEFAULT_ANISOTROPY,u=is){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:W1++}),this.uuid=Vi(),this.name="",this.source=new Jh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Lt(0,0),this.repeat=new Lt(1,1),this.center=new Lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xl).x}get height(){return this.source.getSize(xl).y}get depth(){return this.source.getSize(xl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){ce(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ce(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Np)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Lu:t.x=t.x-Math.floor(t.x);break;case Di:t.x=t.x<0?0:1;break;case ku:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Lu:t.y=t.y-Math.floor(t.y);break;case Di:t.y=t.y<0?0:1;break;case ku:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=Np;hn.DEFAULT_ANISOTROPY=1;const Ud=class Ud{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=me(t.w,-1,1);this.w=2*Math.acos(e);const i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],u=c[4],h=c[8],d=c[1],f=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const _=(l+1)/2,y=(f+1)/2,w=(g+1)/2,b=(u+d)/4,v=(h+x)/4,S=(p+m)/4;return _>y&&_>w?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=b/i,r=v/i):y>w?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=b/s,r=S/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=v/r,s=S/r),this.set(i,s,r,e),this}let M=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(M)<.001&&(M=1),this.x=(m-p)/M,this.y=(h-x)/M,this.z=(d-u)/M,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this.w=me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this.w=me(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ud.prototype.isVector4=!0;let ke=Ud;class q1 extends Hs{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:En,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ke(0,0,t,e),this.scissorTest=!1,this.viewport=new ke(0,0,t,e),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new hn({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:En,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){const a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=t,c.height=e,c.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Jh(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class fi extends q1{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class $p extends hn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class X1 extends hn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const Xc=class Xc{constructor(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m)}set(t,e,i,s,r,o,a,c,l,u,h,d,f,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Xc().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,s=1/Ys.setFromMatrixColumn(t,0).length(),r=1/Ys.setFromMatrixColumn(t,1).length(),o=1/Ys.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=f+p*l,e[5]=d-x*l,e[9]=-a*c,e[2]=x-d*l,e[6]=p+f*l,e[10]=o*c}else if(t.order==="YXZ"){const d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d+x*a,e[4]=p*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=x+d*a,e[10]=o*c}else if(t.order==="ZXY"){const d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d-x*a,e[4]=-o*h,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=x-d*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=p*l-f,e[8]=d*l+x,e[1]=c*h,e[5]=x*l+d,e[9]=f*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){const d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=d*h+x,e[5]=o*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=a*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose($1,t,Y1)}lookAt(t,e,i){const s=this.elements;return Tn.subVectors(t,e),Tn.lengthSq()===0&&(Tn.z=1),Tn.normalize(),$i.crossVectors(i,Tn),$i.lengthSq()===0&&(Math.abs(i.z)===1?Tn.x+=1e-4:Tn.z+=1e-4,Tn.normalize(),$i.crossVectors(i,Tn)),$i.normalize(),aa.crossVectors(Tn,$i),s[0]=$i.x,s[4]=aa.x,s[8]=Tn.x,s[1]=$i.y,s[5]=aa.y,s[9]=Tn.y,s[2]=$i.z,s[6]=aa.z,s[10]=Tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],u=i[1],h=i[5],d=i[9],f=i[13],p=i[2],x=i[6],m=i[10],g=i[14],M=i[3],_=i[7],y=i[11],w=i[15],b=s[0],v=s[4],S=s[8],A=s[12],T=s[1],R=s[5],I=s[9],E=s[13],P=s[2],U=s[6],z=s[10],L=s[14],q=s[3],G=s[7],W=s[11],D=s[15];return r[0]=o*b+a*T+c*P+l*q,r[4]=o*v+a*R+c*U+l*G,r[8]=o*S+a*I+c*z+l*W,r[12]=o*A+a*E+c*L+l*D,r[1]=u*b+h*T+d*P+f*q,r[5]=u*v+h*R+d*U+f*G,r[9]=u*S+h*I+d*z+f*W,r[13]=u*A+h*E+d*L+f*D,r[2]=p*b+x*T+m*P+g*q,r[6]=p*v+x*R+m*U+g*G,r[10]=p*S+x*I+m*z+g*W,r[14]=p*A+x*E+m*L+g*D,r[3]=M*b+_*T+y*P+w*q,r[7]=M*v+_*R+y*U+w*G,r[11]=M*S+_*I+y*z+w*W,r[15]=M*A+_*E+y*L+w*D,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],m=t[11],g=t[15],M=c*f-l*d,_=a*f-l*h,y=a*d-c*h,w=o*f-l*u,b=o*d-c*u,v=o*h-a*u;return e*(x*M-m*_+g*y)-i*(p*M-m*w+g*b)+s*(p*_-x*w+g*v)-r*(p*y-x*b+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],u=t[10];return e*(o*u-a*l)-i*(r*u-a*c)+s*(r*l-o*c)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],m=t[14],g=t[15],M=e*a-i*o,_=e*c-s*o,y=e*l-r*o,w=i*c-s*a,b=i*l-r*a,v=s*l-r*c,S=u*x-h*p,A=u*m-d*p,T=u*g-f*p,R=h*m-d*x,I=h*g-f*x,E=d*g-f*m,P=M*E-_*I+y*R+w*T-b*A+v*S;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/P;return t[0]=(a*E-c*I+l*R)*U,t[1]=(s*I-i*E-r*R)*U,t[2]=(x*v-m*b+g*w)*U,t[3]=(d*b-h*v-f*w)*U,t[4]=(c*T-o*E-l*A)*U,t[5]=(e*E-s*T+r*A)*U,t[6]=(m*y-p*v-g*_)*U,t[7]=(u*v-d*y+f*_)*U,t[8]=(o*I-a*T+l*S)*U,t[9]=(i*T-e*I-r*S)*U,t[10]=(p*b-x*y+g*M)*U,t[11]=(h*y-u*b-f*M)*U,t[12]=(a*A-o*R-c*S)*U,t[13]=(e*R-i*A+s*S)*U,t[14]=(x*_-p*w-m*M)*U,t[15]=(u*w-h*_+d*M)*U,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+i,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,d=r*l,f=r*u,p=r*h,x=o*u,m=o*h,g=a*h,M=c*l,_=c*u,y=c*h,w=i.x,b=i.y,v=i.z;return s[0]=(1-(x+g))*w,s[1]=(f+y)*w,s[2]=(p-_)*w,s[3]=0,s[4]=(f-y)*b,s[5]=(1-(d+g))*b,s[6]=(m+M)*b,s[7]=0,s[8]=(p+_)*v,s[9]=(m-M)*v,s[10]=(1-(d+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=Ys.set(s[0],s[1],s[2]).length();const a=Ys.set(s[4],s[5],s[6]).length(),c=Ys.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Vn.copy(this);const l=1/o,u=1/a,h=1/c;return Vn.elements[0]*=l,Vn.elements[1]*=l,Vn.elements[2]*=l,Vn.elements[4]*=u,Vn.elements[5]*=u,Vn.elements[6]*=u,Vn.elements[8]*=h,Vn.elements[9]*=h,Vn.elements[10]*=h,e.setFromRotationMatrix(Vn),i.x=o,i.y=a,i.z=c,this}makePerspective(t,e,i,s,r,o,a=Zn,c=!1){const l=this.elements,u=2*r/(e-t),h=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s);let p,x;if(c)p=r/(o-r),x=o*r/(o-r);else if(a===Zn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Uo)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Zn,c=!1){const l=this.elements,u=2/(e-t),h=2/(i-s),d=-(e+t)/(e-t),f=-(i+s)/(i-s);let p,x;if(c)p=1/(o-r),x=o/(o-r);else if(a===Zn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Uo)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Xc.prototype.isMatrix4=!0;let Ee=Xc;const Ys=new B,Vn=new Ee,$1=new B(0,0,0),Y1=new B(1,1,1),$i=new B,aa=new B,Tn=new B,jd=new Ee,tf=new Gs;class Bi{constructor(t=0,e=0,i=0,s=Bi.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-me(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return jd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(jd,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return tf.setFromEuler(this),this.setFromQuaternion(tf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Bi.DEFAULT_ORDER="XYZ";class Qh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Z1=0;const ef=new B,Zs=new Gs,Si=new Ee,ca=new B,Yr=new B,K1=new B,J1=new Gs,nf=new B(1,0,0),sf=new B(0,1,0),rf=new B(0,0,1),of={type:"added"},Q1={type:"removed"},Ks={type:"childadded",child:null},vl={type:"childremoved",child:null};let Ml=!0,_l=!0;class qe extends Hs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Z1++}),this.uuid=Vi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=qe.DEFAULT_UP.clone();const t=new B,e=new Bi,i=new Gs,s=new B(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ee},normalMatrix:{value:new he}}),this.matrix=new Ee,this.matrixWorld=new Ee,this.matrixAutoUpdate=Ml,this.matrixWorldAutoUpdate=_l,this.matrixWorldNeedsUpdate=!1,this.layers=new Qh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Zs.setFromAxisAngle(t,e),this.quaternion.multiply(Zs),this}rotateOnWorldAxis(t,e){return Zs.setFromAxisAngle(t,e),this.quaternion.premultiply(Zs),this}rotateX(t){return this.rotateOnAxis(nf,t)}rotateY(t){return this.rotateOnAxis(sf,t)}rotateZ(t){return this.rotateOnAxis(rf,t)}translateOnAxis(t,e){return ef.copy(t).applyQuaternion(this.quaternion),this.position.add(ef.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(nf,t)}translateY(t){return this.translateOnAxis(sf,t)}translateZ(t){return this.translateOnAxis(rf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ca.copy(t):ca.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Yr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(Yr,ca,this.up):Si.lookAt(ca,Yr,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),Zs.setFromRotationMatrix(Si),this.quaternion.premultiply(Zs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ye("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(of),Ks.child=t,this.dispatchEvent(Ks),Ks.child=null):ye("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Q1),vl.child=t,this.dispatchEvent(vl),vl.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Si.multiply(t.parent.matrixWorld)),t.applyMatrix4(Si),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(of),Ks.child=t,this.dispatchEvent(Ks),Ks.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,t,K1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,J1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){const c=[];for(const l in a){const u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ml}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ml=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),_l}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),_l=t}}qe.DEFAULT_UP=new B(0,1,0);class Ft extends qe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const j1={type:"move"};class yl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ft,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ft,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ft,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;l.inputState.pinching&&d>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(j1)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ft;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Yp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},vs={h:0,s:0,l:0};function Sl(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Yt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=wn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Me.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Me.workingColorSpace){return this.r=t,this.g=e,this.b=i,Me.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Me.workingColorSpace){if(t=Yh(t,1),e=me(e,0,1),i=me(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=Sl(o,r,t+1/3),this.g=Sl(o,r,t),this.b=Sl(o,r,t-1/3)}return Me.colorSpaceToWorking(this,s),this}setStyle(t,e=wn){function i(r){r!==void 0&&parseFloat(r)<1&&ce("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ce("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ce("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=wn){const i=Yp[t.toLowerCase()];return i!==void 0?this.setHex(i,e):ce("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Fi(t.r),this.g=Fi(t.g),this.b=Fi(t.b),this}copyLinearToSRGB(t){return this.r=Tr(t.r),this.g=Tr(t.g),this.b=Tr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=wn){return Me.workingToColorSpace(un.copy(this),t),Math.round(me(un.r*255,0,255))*65536+Math.round(me(un.g*255,0,255))*256+Math.round(me(un.b*255,0,255))}getHexString(t=wn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Me.workingColorSpace){Me.workingToColorSpace(un.copy(this),e);const i=un.r,s=un.g,r=un.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const u=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=Me.workingColorSpace){return Me.workingToColorSpace(un.copy(this),e),t.r=un.r,t.g=un.g,t.b=un.b,t}getStyle(t=wn){Me.workingToColorSpace(un.copy(this),t);const e=un.r,i=un.g,s=un.b;return t!==wn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Wn),this.setHSL(Wn.h+t,Wn.s+e,Wn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Wn),t.getHSL(vs),Wn.s===0&&(Wn.h=vs.h),vs.s===0&&(vs.h=Wn.h);const i=wo(Wn.h,vs.h,e),s=wo(Wn.s,vs.s,e),r=wo(Wn.l,vs.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const un=new Yt;Yt.NAMES=Yp;class Jc{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new Yt(t),this.near=e,this.far=i}clone(){return new Jc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class hh extends qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bi,this.environmentIntensity=1,this.environmentRotation=new Bi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const qn=new B,bi=new B,bl=new B,wi=new B,Js=new B,Qs=new B,af=new B,wl=new B,El=new B,Tl=new B,Al=new ke,Rl=new ke,Cl=new ke;class ki{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),qn.subVectors(t,e),s.cross(qn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){qn.subVectors(s,e),bi.subVectors(i,e),bl.subVectors(t,e);const o=qn.dot(qn),a=qn.dot(bi),c=qn.dot(bl),l=bi.dot(bi),u=bi.dot(bl),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(l*c-a*u)*d,p=(o*u-a*c)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,wi)===null?!1:wi.x>=0&&wi.y>=0&&wi.x+wi.y<=1}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,wi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,wi.x),c.addScaledVector(o,wi.y),c.addScaledVector(a,wi.z),c)}static getInterpolatedAttribute(t,e,i,s,r,o){return Al.setScalar(0),Rl.setScalar(0),Cl.setScalar(0),Al.fromBufferAttribute(t,e),Rl.fromBufferAttribute(t,i),Cl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Al,r.x),o.addScaledVector(Rl,r.y),o.addScaledVector(Cl,r.z),o}static isFrontFacing(t,e,i,s){return qn.subVectors(i,e),bi.subVectors(t,e),qn.cross(bi).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),bi.subVectors(this.a,this.b),qn.cross(bi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ki.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ki.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return ki.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return ki.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ki.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;Js.subVectors(s,i),Qs.subVectors(r,i),wl.subVectors(t,i);const c=Js.dot(wl),l=Qs.dot(wl);if(c<=0&&l<=0)return e.copy(i);El.subVectors(t,s);const u=Js.dot(El),h=Qs.dot(El);if(u>=0&&h<=u)return e.copy(s);const d=c*h-u*l;if(d<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),e.copy(i).addScaledVector(Js,o);Tl.subVectors(t,r);const f=Js.dot(Tl),p=Qs.dot(Tl);if(p>=0&&f<=p)return e.copy(r);const x=f*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(i).addScaledVector(Qs,a);const m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return af.subVectors(r,s),a=(h-u)/(h-u+(f-p)),e.copy(s).addScaledVector(af,a);const g=1/(m+x+d);return o=x*g,a=d*g,e.copy(i).addScaledVector(Js,o).addScaledVector(Qs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Mi{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Xn):Xn.fromBufferAttribute(r,o),Xn.applyMatrix4(t.matrixWorld),this.expandByPoint(Xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),la.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),la.copy(i.boundingBox)),la.applyMatrix4(t.matrixWorld),this.union(la)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Xn),Xn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Zr),ua.subVectors(this.max,Zr),js.subVectors(t.a,Zr),tr.subVectors(t.b,Zr),er.subVectors(t.c,Zr),!Pl(tx,js,tr,er,ua)))return!1;Yi.subVectors(tr,js),Zi.subVectors(er,tr),Ms.subVectors(js,er);let e=[0,-Yi.z,Yi.y,0,-Zi.z,Zi.y,0,-Ms.z,Ms.y,Yi.z,0,-Yi.x,Zi.z,0,-Zi.x,Ms.z,0,-Ms.x,-Yi.y,Yi.x,0,-Zi.y,Zi.x,0,-Ms.y,Ms.x,0];return Pl(e,js,tr,er,ua)?(ha.crossVectors(Yi,Zi),e=[ha.x,ha.y,ha.z],Pl(e,js,tr,er,ua)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ei),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Ei=[new B,new B,new B,new B,new B,new B,new B,new B],Xn=new B,la=new Mi,js=new B,tr=new B,er=new B,Yi=new B,Zi=new B,Ms=new B,Zr=new B,ua=new B,ha=new B,_s=new B,tx=[1,0,0,0,1,0,0,0,1];function Pl(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){_s.fromArray(n,r);const a=s.x*Math.abs(_s.x)+s.y*Math.abs(_s.y)+s.z*Math.abs(_s.z),c=t.dot(_s),l=e.dot(_s),u=i.dot(_s);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}const Ve=new B,da=new Lt;let ex=0;class pi extends Hs{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ex++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=qp,this.updateRanges=[],this.gpuType=kn,this.version=0,this._normalizationScale=t!==void 0?Kc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)da.fromBufferAttribute(this,e),da.applyMatrix3(t),this.setXY(e,da.x,da.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Zh(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Kh(t,this.array)}}class Zp extends pi{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Kp extends pi{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Vt extends pi{constructor(t,e,i){super(new Float32Array(t),e,i)}}const nx=new Mi,Kr=new B,Il=new B;class Vs{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):nx.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Kr.subVectors(t,this.center);const e=Kr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Kr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Il.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Kr.copy(t.center).add(Il)),this.expandByPoint(Kr.copy(t.center).sub(Il))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let ix=0;const On=new Ee,Ll=new qe,nr=new B,An=new Mi,Jr=new Mi,ei=new B,fa=new B,pa=new B;class ue extends Hs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ix++}),this.uuid=Vi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(S1(t)?Kp:Zp)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new he().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,i){return On.makeTranslation(t,e,i),this.applyMatrix4(On),this}scale(t,e,i){return On.makeScale(t,e,i),this.applyMatrix4(On),this}lookAt(t){return Ll.lookAt(t),Ll.updateMatrix(),this.applyMatrix4(Ll.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(nr).negate(),this.translate(nr.x,nr.y,nr.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Vt(i,3))}else{const i=Math.min(t.length,e.count);for(let s=0;s<i;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Mi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];An.setFromBufferAttribute(r),this.morphTargetsRelative?(fa.addVectors(this.boundingBox.min,An.min),pa.addVectors(this.boundingBox.max,An.max),this.boundingBox.expandByPoint(fa),this.boundingBox.expandByPoint(pa)):(this.boundingBox.expandByPoint(An.min),this.boundingBox.expandByPoint(An.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){const i=this.boundingSphere.center;if(An.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Jr.setFromBufferAttribute(a),this.morphTargetsRelative?(fa.addVectors(An.min,Jr.min),pa.addVectors(An.max,Jr.max),An.expandByPoint(fa),An.expandByPoint(pa)):(An.expandByPoint(Jr.min),An.expandByPoint(Jr.max))}An.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)ei.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(ei));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)ei.fromBufferAttribute(a,l),c&&(nr.fromBufferAttribute(t,l),ei.add(nr)),s=Math.max(s,i.distanceToSquared(ei))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,s=e.normal,r=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new pi(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));const a=[],c=[],l=new Uint8Array(i.count);for(let A=0;A<i.count;A++)a[A]=new B,c[A]=new B;const u=new B,h=new B,d=new B,f=new Lt,p=new Lt,x=new Lt,m=new B,g=new B;function M(A,T,R){l[A]=l[T]=l[R]=1,u.fromBufferAttribute(i,A),h.fromBufferAttribute(i,T),d.fromBufferAttribute(i,R),f.fromBufferAttribute(r,A),p.fromBufferAttribute(r,T),x.fromBufferAttribute(r,R),h.sub(u),d.sub(u),p.sub(f),x.sub(f);const I=1/(p.x*x.y-x.x*p.y);isFinite(I)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(I),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(I),a[A].add(m),a[T].add(m),a[R].add(m),c[A].add(g),c[T].add(g),c[R].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let A=0,T=_.length;A<T;++A){const R=_[A],I=R.start,E=R.count;for(let P=I,U=Math.min(t.count,I+E);P<U;P+=3)M(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const y=new B,w=new B,b=new B,v=new B;function S(A){b.fromBufferAttribute(s,A),v.copy(b);const T=a[A];y.copy(T),y.sub(b.multiplyScalar(b.dot(T))).normalize(),y.lengthSq()===0&&(Math.abs(v.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(v,y).normalize()),w.crossVectors(v,T);const I=w.dot(c[A])<0?-1:1;o.setXYZW(A,y.x,y.y,y.z,I)}for(let A=0,T=i.count;A<T;++A)l[A]&&S(A);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new pi(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const s=new B,r=new B,o=new B,a=new B,c=new B,l=new B,u=new B,h=new B;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(i,p),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,m),a.add(u),c.add(u),l.add(u),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ei.fromBufferAttribute(t,e),ei.normalize(),t.setXYZ(e,ei.x,ei.y,ei.z)}toNonIndexed(){function t(a,c){const l=a.array,u=a.itemSize,h=a.normalized,d=new l.constructor(c.length*u);let f=0,p=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*u;for(let g=0;g<u;g++)d[p++]=l[f++]}return new pi(d,u,h)}if(this.index===null)return ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ue,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){const d=l[u],f=t(d,i);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){const f=l[h];u.push(f.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const s=t.attributes;for(const l in s){const u=s[l];this.setAttribute(l,u.clone(e))}const r=t.morphAttributes;for(const l in r){const u=[],h=r[l];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,u=o.length;l<u;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class sx{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=qp,this.updateRanges=[],this.version=0,this.uuid=Vi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=cf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=cf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function cf(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Vi()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}const mn=new B;class wc{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?Kc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)mn.fromBufferAttribute(this,e),mn.applyMatrix4(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)mn.fromBufferAttribute(this,e),mn.applyNormalMatrix(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)mn.fromBufferAttribute(this,e),mn.transformDirection(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Sc("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new pi(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new wc(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Sc("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Zh(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Kh(t,this.data.array)}}const kl=new B,rx=new B,ox=new he;class Ii{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=kl.subVectors(i,e).cross(rx.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const s=t.delta(kl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||ox.getNormalMatrix(t),s=this.coplanarPoint(kl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let ax=0;class ms extends Hs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ax++}),this.uuid=Vi(),this.name="",this.type="Material",this.blending=So,this.side=zs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ep,this.blendDst=Tp,this.blendEquation=xr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Yt(0,0,0),this.blendAlpha=0,this.depthFunc=ko,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=g1,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fl,this.stencilZFail=fl,this.stencilZPass=fl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){ce(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ce(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Yt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ii().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Lt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Lt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class jh extends ms{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Yt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ir;const Qr=new B,sr=new B,rr=new B,or=new Lt,jr=new Lt,Jp=new Ee,ma=new B,to=new B,ga=new B,lf=new Lt,Dl=new Lt,uf=new Lt;class Qp extends qe{constructor(t=new jh){if(super(),this.isSprite=!0,this.type="Sprite",ir===void 0){ir=new ue;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new sx(e,5);ir.setIndex([0,1,2,0,2,3]),ir.setAttribute("position",new wc(i,3,0,!1)),ir.setAttribute("uv",new wc(i,2,3,!1))}this.geometry=ir,this.material=t,this.center=new Lt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&ye('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),sr.setFromMatrixScale(this.matrixWorld),Jp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),rr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&sr.multiplyScalar(-rr.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const o=this.center;xa(ma.set(-.5,-.5,0),rr,o,sr,s,r),xa(to.set(.5,-.5,0),rr,o,sr,s,r),xa(ga.set(.5,.5,0),rr,o,sr,s,r),lf.set(0,0),Dl.set(1,0),uf.set(1,1);let a=t.ray.intersectTriangle(ma,to,ga,!1,Qr);if(a===null&&(xa(to.set(-.5,.5,0),rr,o,sr,s,r),Dl.set(0,1),a=t.ray.intersectTriangle(ma,ga,to,!1,Qr),a===null))return;const c=t.ray.origin.distanceTo(Qr);c<t.near||c>t.far||e.push({distance:c,point:Qr.clone(),uv:ki.getInterpolation(Qr,ma,to,ga,lf,Dl,uf,new Lt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}}function xa(n,t,e,i,s,r){or.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(jr.x=r*or.x-s*or.y,jr.y=s*or.x+r*or.y):jr.copy(or),n.copy(t),n.x+=jr.x,n.y+=jr.y,n.applyMatrix4(Jp)}const Ti=new B,Nl=new B,va=new B,Ma=new B;class Qc{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ti.copy(this.origin).addScaledVector(this.direction,e),Ti.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Nl.copy(t).add(e).multiplyScalar(.5),va.copy(e).sub(t).normalize(),Ma.copy(this.origin).sub(Nl);const r=t.distanceTo(e)*.5,o=-this.direction.dot(va),a=Ma.dot(this.direction),c=-Ma.dot(va),l=Ma.lengthSq(),u=Math.abs(1-o*o);let h,d,f,p;if(u>0)if(h=o*c-a,d=o*a-c,p=r*u,h>=0)if(d>=-p)if(d<=p){const x=1/u;h*=x,d*=x,f=h*(h+o*d+2*a)+d*(o*h+d+2*c)+l}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l):d<=p?(h=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Nl).addScaledVector(va,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ti.subVectors(t.center,this.origin);const i=Ti.dot(this.direction),s=Ti.dot(Ti)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(i=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(i=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-d.z)*h,c=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,c=(t.min.z-d.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Ti)!==null}intersectTriangle(t,e,i,s,r){const o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,h=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=i.x-o.x,M=i.y-o.y,_=i.z-o.z,y=Math.abs(c),w=Math.abs(l),b=Math.abs(u);let v,S,A,T,R,I,E,P,U,z,L,q;if(y>=w&&y>=b?(A=c,I=h,U=p,q=g,c>=0?(v=l,S=u,T=d,R=f,E=x,P=m,z=M,L=_):(v=u,S=l,T=f,R=d,E=m,P=x,z=_,L=M)):w>=b?(A=l,I=d,U=x,q=M,l>=0?(v=u,S=c,T=f,R=h,E=m,P=p,z=_,L=g):(v=c,S=u,T=h,R=f,E=p,P=m,z=g,L=_)):(A=u,I=f,U=m,q=_,u>=0?(v=c,S=l,T=h,R=d,E=p,P=x,z=g,L=M):(v=l,S=c,T=d,R=h,E=x,P=p,z=M,L=g)),A===0)return null;const G=v/A,W=S/A,D=1/A,O=T-G*I,$=R-W*I,Y=E-G*U,K=P-W*U,et=z-G*q,ct=L-W*q,j=et*K-ct*Y,ut=O*ct-$*et,pt=Y*$-K*O;if(s){if(j<0||ut<0||pt<0)return null}else if((j<0||ut<0||pt<0)&&(j>0||ut>0||pt>0))return null;const dt=j+ut+pt;if(dt===0)return null;const F=D*(j*I+ut*U+pt*q);return(dt>0?F<0:F>0)?null:this.at(F/dt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Dt extends ms{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Yt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bi,this.combine=Ap,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const hf=new Ee,ys=new Qc,_a=new Vs,df=new B,ya=new B,Sa=new B,ba=new B,ff=new B,pf=new B,mf=new B,wa=new Lt,Ea=new Lt,Ta=new Lt,Ul=new ke,Aa=new ke,gf=new B,Ra=new B;class Rt extends qe{constructor(t=new ue,e=new Dt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){const s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;i.fromBufferAttribute(r,e);const c=this.morphTargetInfluences;if(o&&c){Aa.setScalar(0);for(let l=0,u=o.length;l<u;l++){const h=c[l];h!==0&&(Ul.fromBufferAttribute(o[l],e),a?Aa.addScaledVector(Ul,h):Aa.addScaledVector(Ul.sub(i),h))}i.add(Aa)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),_a.copy(i.boundingSphere),_a.applyMatrix4(r),ys.copy(t.ray).recast(t.near),!(_a.containsPoint(ys.origin)===!1&&(ys.intersectSphere(_a,df)===null||ys.origin.distanceToSquared(df)>(t.far-t.near)**2))&&(hf.copy(r).invert(),ys.copy(t.ray).applyMatrix4(hf),!(i.boundingBox!==null&&ys.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ys)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),_=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,w=_;y<w;y+=3){const b=a.getX(y),v=a.getX(y+1),S=a.getX(y+2);s=Ca(this,g,t,i,l,u,h,b,v,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=a.getX(m),_=a.getX(m+1),y=a.getX(m+2);s=Ca(this,o,t,i,l,u,h,M,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),_=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,w=_;y<w;y+=3){const b=y,v=y+1,S=y+2;s=Ca(this,g,t,i,l,u,h,b,v,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=m,_=m+1,y=m+2;s=Ca(this,o,t,i,l,u,h,M,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function cx(n,t,e,i,s,r,o,a){let c;if(t.side===_n?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===zs,a),c===null)return null;Ra.copy(a),Ra.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Ra);return l<e.near||l>e.far?null:{distance:l,point:Ra.clone(),object:n}}function Ca(n,t,e,i,s,r,o,a,c,l){n.getVertexAttribute("position",a,ya),n.getVertexAttribute("position",c,Sa),n.getVertexAttribute("position",l,ba);const u=cx(n,t,e,i,ya,Sa,ba,gf);if(u){const h=new B;ki.getBarycoord(gf,ya,Sa,ba,h),s&&(n.getVertexAttribute("uv",a,wa),n.getVertexAttribute("uv",c,Ea),n.getVertexAttribute("uv",l,Ta),u.uv=new Lt().addScaledVector(wa,h.x).addScaledVector(Ea,h.y).addScaledVector(Ta,h.z)),r&&(n.getVertexAttribute("uv1",a,wa),n.getVertexAttribute("uv1",c,Ea),n.getVertexAttribute("uv1",l,Ta),u.uv1=new Lt().addScaledVector(wa,h.x).addScaledVector(Ea,h.y).addScaledVector(Ta,h.z)),o&&(n.getVertexAttribute("normal",a,ff),n.getVertexAttribute("normal",c,pf),n.getVertexAttribute("normal",l,mf),u.normal=new B().addScaledVector(ff,h.x).addScaledVector(pf,h.y).addScaledVector(mf,h.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new B,materialIndex:0};ki.getNormal(ya,Sa,ba,d.normal),u.face=d,u.barycoord=h}return u}class jp extends hn{constructor(t=null,e=1,i=1,s,r,o,a,c,l=He,u=He,h,d){super(null,o,a,c,l,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Lr extends pi{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ar=new Ee,xf=new Ee,Pa=[],vf=new Mi,lx=new Ee,eo=new Rt,no=new Vs;class Fo extends Rt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Lr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,lx)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Mi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ar),vf.copy(t.boundingBox).applyMatrix4(ar),this.boundingBox.union(vf)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Vs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ar),no.copy(t.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(no)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){const i=this.matrixWorld,s=this.count;if(eo.geometry=this.geometry,eo.material=this.material,eo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),no.copy(this.boundingSphere),no.applyMatrix4(i),t.ray.intersectsSphere(no)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ar),xf.multiplyMatrices(i,ar),eo.matrixWorld=xf,eo.raycast(t,Pa);for(let o=0,a=Pa.length;o<a;o++){const c=Pa[o];c.instanceId=r,c.object=this,e.push(c)}Pa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Lr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new jp(new Float32Array(s*this.count),s,this.count,Wh,kn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<i.length;l++)o+=i[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ss=new Vs,ux=new Lt(.5,.5),Ia=new B;class Oo{constructor(t=new Ii,e=new Ii,i=new Ii,s=new Ii,r=new Ii,o=new Ii){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Zn,i=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],x=r[9],m=r[10],g=r[11],M=r[12],_=r[13],y=r[14],w=r[15];if(s[0].setComponents(l-o,f-u,g-p,w-M).normalize(),s[1].setComponents(l+o,f+u,g+p,w+M).normalize(),s[2].setComponents(l+a,f+h,g+x,w+_).normalize(),s[3].setComponents(l-a,f-h,g-x,w-_).normalize(),i)s[4].setComponents(c,d,m,y).normalize(),s[5].setComponents(l-c,f-d,g-m,w-y).normalize();else if(s[4].setComponents(l-c,f-d,g-m,w-y).normalize(),e===Zn)s[5].setComponents(l+c,f+d,g+m,w+y).normalize();else if(e===Uo)s[5].setComponents(c,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(t){Ss.center.set(0,0,0);const e=ux.distanceTo(t.center);return Ss.radius=.7071067811865476+e,Ss.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(Ia.x=s.normal.x>0?t.max.x:t.min.x,Ia.y=s.normal.y>0?t.max.y:t.min.y,Ia.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ia)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Mf=new Ee;class td{constructor(){this.coordinateSystem=Zn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];Mf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Oo),i[s].setFromProjectionMatrix(Mf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Oo),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new td().copy(this)}}class ed extends ms{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Yt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Ec=new B,Tc=new B,_f=new Ee,io=new Qc,La=new Vs,zl=new B,yf=new B;class tm extends qe{constructor(t=new ue,e=new ed){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)Ec.fromBufferAttribute(e,s-1),Tc.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=Ec.distanceTo(Tc);t.setAttribute("lineDistance",new Vt(i,1))}else ce("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),La.copy(i.boundingSphere),La.applyMatrix4(s),La.radius+=r,t.ray.intersectsSphere(La)===!1)return;_f.copy(s).invert(),io.copy(t.ray).applyMatrix4(_f);const a=r/s.getMaxScaleOnAxis(),c=a*a,l=this.isLineSegments?2:1,u=i.index,d=i.attributes.position;if(u!==null){const f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){const g=u.getX(x),M=u.getX(x+1),_=ka(this,t,io,c,g,M,x);_&&e.push(_)}if(this.isLineLoop){const x=u.getX(p-1),m=u.getX(f),g=ka(this,t,io,c,x,m,p-1);g&&e.push(g)}}else{const f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){const g=ka(this,t,io,c,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){const x=ka(this,t,io,c,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function ka(n,t,e,i,s,r,o){const a=n.geometry.attributes.position;if(Ec.fromBufferAttribute(a,s),Tc.fromBufferAttribute(a,r),e.distanceSqToSegment(Ec,Tc,zl,yf)>i)return;zl.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(zl);if(!(l<t.near||l>t.far))return{distance:l,point:yf.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}const Sf=new B,bf=new B;class hx extends tm{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Sf.fromBufferAttribute(e,s),bf.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Sf.distanceTo(bf);t.setAttribute("lineDistance",new Vt(i,1))}else ce("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class dx extends tm{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class em extends ms{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Yt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const wf=new Ee,dh=new Qc,Da=new Vs,Na=new B;class fx extends qe{constructor(t=new ue,e=new em){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Da.copy(i.boundingSphere),Da.applyMatrix4(s),Da.radius+=r,t.ray.intersectsSphere(Da)===!1)return;wf.copy(s).invert(),dh.copy(t.ray).applyMatrix4(wf);const a=r/s.getMaxScaleOnAxis(),c=a*a,l=i.index,h=i.attributes.position;if(l!==null){const d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let p=d,x=f;p<x;p++){const m=l.getX(p);Na.fromBufferAttribute(h,m),Ef(Na,m,c,s,t,e,this)}}else{const d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=d,x=f;p<x;p++)Na.fromBufferAttribute(h,p),Ef(Na,p,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ef(n,t,e,i,s,r,o){const a=dh.distanceSqToPoint(n);if(a<e){const c=new B;dh.closestPointToPoint(n,c),c.applyMatrix4(i);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class nm extends hn{constructor(t=[],e=hs,i,s,r,o,a,c,l,u){super(t,e,i,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class im extends hn{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class kr extends hn{constructor(t,e,i=xi,s,r,o,a=He,c=He,l,u=Oi,h=1){if(u!==Oi&&u!==Li)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:h};super(d,s,r,o,a,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Jh(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class sm extends kr{constructor(t,e=xi,i=hs,s,r,o=He,a=He,c,l=Oi){const u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,i,s,r,o,a,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class rm extends hn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Ge extends ue{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],u=[],h=[];let d=0,f=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,s,o,2),p("x","z","y",1,-1,t,i,-e,s,o,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Vt(l,3)),this.setAttribute("normal",new Vt(u,3)),this.setAttribute("uv",new Vt(h,2));function p(x,m,g,M,_,y,w,b,v,S,A){const T=y/v,R=w/S,I=y/2,E=w/2,P=b/2,U=v+1,z=S+1;let L=0,q=0;const G=new B;for(let W=0;W<z;W++){const D=W*R-E;for(let O=0;O<U;O++){const $=O*T-I;G[x]=$*M,G[m]=D*_,G[g]=P,l.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[g]=b>0?1:-1,u.push(G.x,G.y,G.z),h.push(O/v),h.push(1-W/S),L+=1}}for(let W=0;W<S;W++)for(let D=0;D<v;D++){const O=d+D+U*W,$=d+D+U*(W+1),Y=d+(D+1)+U*(W+1),K=d+(D+1)+U*W;c.push(O,$,K),c.push($,Y,K),q+=6}a.addGroup(f,q,A),f+=q,d+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ge(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class Hi extends ue{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new B,u=new Lt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){const f=i+h/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[d]/t+1)/2,u.y=(o[d+1]/t+1)/2,c.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Vt(o,3)),this.setAttribute("normal",new Vt(a,3)),this.setAttribute("uv",new Vt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Hi(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class ze extends ue{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],d=[],f=[];let p=0;const x=[],m=i/2;let g=0;M(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(u),this.setAttribute("position",new Vt(h,3)),this.setAttribute("normal",new Vt(d,3)),this.setAttribute("uv",new Vt(f,2));function M(){const y=new B,w=new B;let b=0;const v=(e-t)/i;for(let S=0;S<=r;S++){const A=[],T=S/r,R=T*(e-t)+t;for(let I=0;I<=s;I++){const E=I/s,P=E*c+a,U=Math.sin(P),z=Math.cos(P);w.x=R*U,w.y=-T*i+m,w.z=R*z,h.push(w.x,w.y,w.z),y.set(U,v,z).normalize(),d.push(y.x,y.y,y.z),f.push(E,1-T),A.push(p++)}x.push(A)}for(let S=0;S<s;S++)for(let A=0;A<r;A++){const T=x[A][S],R=x[A+1][S],I=x[A+1][S+1],E=x[A][S+1];(t>0||A!==0)&&(u.push(T,R,E),b+=3),(e>0||A!==r-1)&&(u.push(R,I,E),b+=3)}l.addGroup(g,b,0),g+=b}function _(y){const w=p,b=new Lt,v=new B;let S=0;const A=y===!0?t:e,T=y===!0?1:-1;for(let I=1;I<=s;I++)h.push(0,m*T,0),d.push(0,T,0),f.push(.5,.5),p++;const R=p;for(let I=0;I<=s;I++){const P=I/s*c+a,U=Math.cos(P),z=Math.sin(P);v.x=A*z,v.y=m*T,v.z=A*U,h.push(v.x,v.y,v.z),d.push(0,T,0),b.x=U*.5+.5,b.y=z*.5*T+.5,f.push(b.x,b.y),p++}for(let I=0;I<s;I++){const E=w+I,P=R+I;y===!0?u.push(P,P+1,E):u.push(P+1,P,E),S+=3}l.addGroup(g,S,y===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Jo extends ze{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new Jo(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Qo extends ue{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};const r=[],o=[];a(s),l(i),u(),this.setAttribute("position",new Vt(r,3)),this.setAttribute("normal",new Vt(r.slice(),3)),this.setAttribute("uv",new Vt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const _=new B,y=new B,w=new B;for(let b=0;b<e.length;b+=3)f(e[b+0],_),f(e[b+1],y),f(e[b+2],w),c(_,y,w,M)}function c(M,_,y,w){const b=w+1,v=[];for(let S=0;S<=b;S++){v[S]=[];const A=M.clone().lerp(y,S/b),T=_.clone().lerp(y,S/b),R=b-S;for(let I=0;I<=R;I++)I===0&&S===b?v[S][I]=A:v[S][I]=A.clone().lerp(T,I/R)}for(let S=0;S<b;S++)for(let A=0;A<2*(b-S)-1;A++){const T=Math.floor(A/2);A%2===0?(d(v[S][T+1]),d(v[S+1][T]),d(v[S][T])):(d(v[S][T+1]),d(v[S+1][T+1]),d(v[S+1][T]))}}function l(M){const _=new B;for(let y=0;y<r.length;y+=3)_.x=r[y+0],_.y=r[y+1],_.z=r[y+2],_.normalize().multiplyScalar(M),r[y+0]=_.x,r[y+1]=_.y,r[y+2]=_.z}function u(){const M=new B;for(let _=0;_<r.length;_+=3){M.x=r[_+0],M.y=r[_+1],M.z=r[_+2];const y=m(M)/2/Math.PI+.5,w=g(M)/Math.PI+.5;o.push(y,1-w)}p(),h()}function h(){for(let M=0;M<o.length;M+=6){const _=o[M+0],y=o[M+2],w=o[M+4],b=Math.max(_,y,w),v=Math.min(_,y,w);b>.9&&v<.1&&(_<.2&&(o[M+0]+=1),y<.2&&(o[M+2]+=1),w<.2&&(o[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,_){const y=M*3;_.x=t[y+0],_.y=t[y+1],_.z=t[y+2]}function p(){const M=new B,_=new B,y=new B,w=new B,b=new Lt,v=new Lt,S=new Lt;for(let A=0,T=0;A<r.length;A+=9,T+=6){M.set(r[A+0],r[A+1],r[A+2]),_.set(r[A+3],r[A+4],r[A+5]),y.set(r[A+6],r[A+7],r[A+8]),b.set(o[T+0],o[T+1]),v.set(o[T+2],o[T+3]),S.set(o[T+4],o[T+5]),w.copy(M).add(_).add(y).divideScalar(3);const R=m(w);x(b,T+0,M,R),x(v,T+2,_,R),x(S,T+4,y,R)}}function x(M,_,y,w){w<0&&M.x===1&&(o[_]=M.x-1),y.x===0&&y.z===0&&(o[_]=w/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function g(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qo(t.vertices,t.indices,t.radius,t.detail)}}class Br extends Qo{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Br(t.radius,t.detail)}}class _i{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ce("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let s=0;const r=i.length;let o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const u=i[s],d=i[s+1]-u,f=(o-u)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new Lt:new B);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new B,s=[],r=[],o=[],a=new B,c=new Ee;for(let f=0;f<=t;f++){const p=f/t;s[f]=this.getTangentAt(p,new B)}r[0]=new B,o[0]=new B;let l=Number.MAX_VALUE;const u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=l&&(l=u,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),d<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(me(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(me(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class nd extends _i{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new Lt){const i=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*u-f*h+this.aX,l=d*h+f*u+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class px extends nd{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function id(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,h){let d=(o-r)/l-(a-r)/(l+u)+(a-o)/u,f=(a-o)/u-(c-o)/(u+h)+(c-a)/h;d*=u,f*=u,s(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return n+t*r+e*o+i*a}}}const Tf=new B,Af=new B,Fl=new id,Ol=new id,Bl=new id;class Ac extends _i{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new B){const i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(Af.subVectors(s[0],s[1]).add(s[0]),l=Af);const h=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Tf.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Tf),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),Fl.initNonuniformCatmullRom(l.x,h.x,d.x,u.x,p,x,m),Ol.initNonuniformCatmullRom(l.y,h.y,d.y,u.y,p,x,m),Bl.initNonuniformCatmullRom(l.z,h.z,d.z,u.z,p,x,m)}else this.curveType==="catmullrom"&&(Fl.initCatmullRom(l.x,h.x,d.x,u.x,this.tension),Ol.initCatmullRom(l.y,h.y,d.y,u.y,this.tension),Bl.initCatmullRom(l.z,h.z,d.z,u.z,this.tension));return i.set(Fl.calc(c),Ol.calc(c),Bl.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Rf(n,t,e,i,s){const r=(i-t)*.5,o=(s-e)*.5,a=n*n,c=n*a;return(2*e-2*i+r+o)*c+(-3*e+3*i-2*r-o)*a+r*n+e}function mx(n,t){const e=1-n;return e*e*t}function gx(n,t){return 2*(1-n)*n*t}function xx(n,t){return n*n*t}function Eo(n,t,e,i){return mx(n,t)+gx(n,e)+xx(n,i)}function vx(n,t){const e=1-n;return e*e*e*t}function Mx(n,t){const e=1-n;return 3*e*e*n*t}function _x(n,t){return 3*(1-n)*n*n*t}function yx(n,t){return n*n*n*t}function To(n,t,e,i,s){return vx(n,t)+Mx(n,e)+_x(n,i)+yx(n,s)}class om extends _i{constructor(t=new Lt,e=new Lt,i=new Lt,s=new Lt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new Lt){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(To(t,s.x,r.x,o.x,a.x),To(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Sx extends _i{constructor(t=new B,e=new B,i=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new B){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(To(t,s.x,r.x,o.x,a.x),To(t,s.y,r.y,o.y,a.y),To(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class am extends _i{constructor(t=new Lt,e=new Lt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Lt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Lt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bx extends _i{constructor(t=new B,e=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new B){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new B){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class cm extends _i{constructor(t=new Lt,e=new Lt,i=new Lt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Lt){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lm extends _i{constructor(t=new B,e=new B,i=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new B){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y),Eo(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class um extends _i{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Lt){const i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Rf(a,c.x,l.x,u.x,h.x),Rf(a,c.y,l.y,u.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new Lt().fromArray(s))}return this}}var Rc=Object.freeze({__proto__:null,ArcCurve:px,CatmullRomCurve3:Ac,CubicBezierCurve:om,CubicBezierCurve3:Sx,EllipseCurve:nd,LineCurve:am,LineCurve3:bx,QuadraticBezierCurve:cm,QuadraticBezierCurve3:lm,SplineCurve:um});class wx extends _i{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Rc[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const u=c[l];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new Rc[s.type]().fromJSON(s))}return this.cacheLengths=null,this}}class fh extends wx{constructor(t){super(),this.type="Path",this.currentPoint=new Lt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new am(this.currentPoint.clone(),new Lt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new cm(this.currentPoint.clone(),new Lt(t,e),new Lt(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,o){const a=new om(this.currentPoint.clone(),new Lt(t,e),new Lt(i,s),new Lt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new um(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,i,s,r,o),this}absarc(t,e,i,s,r,o){return this.absellipse(t,e,i,i,s,r,o),this}ellipse(t,e,i,s,r,o,a,c){const l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,i,s,r,o,a,c),this}absellipse(t,e,i,s,r,o,a,c){const l=new nd(t,e,i,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Bn extends fh{constructor(t){super(t),this.uuid=Vi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new fh().fromJSON(s))}return this}}function Ex(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=hm(n,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(i&&(r=Px(n,t,r,e)),n.length>80*e){a=n[0],c=n[1];let u=a,h=c;for(let d=e;d<s;d+=e){const f=n[d],p=n[d+1];f<a&&(a=f),p<c&&(c=p),f>u&&(u=f),p>h&&(h=p)}l=Math.max(u-a,h-c),l=l!==0?32767/l:0}return Bo(r,o,e,a,c,l,0),o}function hm(n,t,e,i,s){let r;if(s===Hx(n,t,e,i)>0)for(let o=t;o<e;o+=i)r=Cf(o/i|0,n[o],n[o+1],r);else for(let o=e-i;o>=t;o-=i)r=Cf(o/i|0,n[o],n[o+1],r);return r&&Dr(r,r.next)&&(Go(r),r=r.next),r}function Bs(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Dr(e,e.next)||Fe(e.prev,e,e.next)===0)){if(Go(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Bo(n,t,e,i,s,r,o){if(!n)return;!o&&r&&Nx(n,i,s,r);let a=n;for(;n.prev!==n.next;){const c=n.prev,l=n.next;if(r?Ax(n,i,s,r):Tx(n)){t.push(c.i,n.i,l.i),Go(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=Rx(Bs(n),t),Bo(n,t,e,i,s,r,2)):o===2&&Cx(n,t,e,i,s,r):Bo(Bs(n),t,e,i,s,r,1);break}}}function Tx(n){const t=n.prev,e=n,i=n.next;if(Fe(t,e,i)>=0)return!1;const s=t.x,r=e.x,o=i.x,a=t.y,c=e.y,l=i.y,u=Math.min(s,r,o),h=Math.min(a,c,l),d=Math.max(s,r,o),f=Math.max(a,c,l);let p=i.next;for(;p!==t;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&fo(s,a,r,c,o,l,p.x,p.y)&&Fe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Ax(n,t,e,i){const s=n.prev,r=n,o=n.next;if(Fe(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,u=s.y,h=r.y,d=o.y,f=Math.min(a,c,l),p=Math.min(u,h,d),x=Math.max(a,c,l),m=Math.max(u,h,d),g=ph(f,p,t,e,i),M=ph(x,m,t,e,i);let _=n.prevZ,y=n.nextZ;for(;_&&_.z>=g&&y&&y.z<=M;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==o&&fo(a,u,c,h,l,d,_.x,_.y)&&Fe(_.prev,_,_.next)>=0||(_=_.prevZ,y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&fo(a,u,c,h,l,d,y.x,y.y)&&Fe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;_&&_.z>=g;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==o&&fo(a,u,c,h,l,d,_.x,_.y)&&Fe(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&fo(a,u,c,h,l,d,y.x,y.y)&&Fe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Rx(n,t){let e=n;do{const i=e.prev,s=e.next.next;!Dr(i,s)&&fm(i,e,e.next,s)&&Ho(i,s)&&Ho(s,i)&&(t.push(i.i,e.i,s.i),Go(e),Go(e.next),e=n=s),e=e.next}while(e!==n);return Bs(e)}function Cx(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Fx(o,a)){let c=pm(o,a);o=Bs(o,o.next),c=Bs(c,c.next),Bo(o,t,e,i,s,r,0),Bo(c,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function Px(n,t,e,i){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*i,c=r<o-1?t[r+1]*i:n.length,l=hm(n,a,c,i,!1);l===l.next&&(l.steiner=!0),s.push(zx(l))}s.sort(Ix);for(let r=0;r<s.length;r++)e=Lx(s[r],e);return e}function Ix(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Lx(n,t){const e=kx(n,t);if(!e)return t;const i=pm(e,n);return Bs(i,i.next),Bs(e,e.next)}function kx(n,t){let e=t;const i=n.x,s=n.y;let r=-1/0,o;if(Dr(n,e))return e;do{if(Dr(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const h=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=i&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===i))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,c=o.x,l=o.y;let u=1/0;e=o;do{if(i>=e.x&&e.x>=c&&i!==e.x&&dm(s<l?i:r,s,c,l,s<l?r:i,s,e.x,e.y)){const h=Math.abs(s-e.y)/(i-e.x);Ho(e,n)&&(h<u||h===u&&(e.x>o.x||e.x===o.x&&Dx(o,e)))&&(o=e,u=h)}e=e.next}while(e!==a);return o}function Dx(n,t){return Fe(n.prev,n,t.prev)<0&&Fe(t.next,n,n.next)<0}function Nx(n,t,e,i){let s=n;do s.z===0&&(s.z=ph(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Ux(s)}function Ux(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let o=i,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,e*=2}while(t>1);return n}function ph(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function zx(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function dm(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function fo(n,t,e,i,s,r,o,a){return!(n===o&&t===a)&&dm(n,t,e,i,s,r,o,a)}function Fx(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Ox(n,t)&&(Ho(n,t)&&Ho(t,n)&&Bx(n,t)&&(Fe(n.prev,n,t.prev)||Fe(n,t.prev,t))||Dr(n,t)&&Fe(n.prev,n,n.next)>0&&Fe(t.prev,t,t.next)>0)}function Fe(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Dr(n,t){return n.x===t.x&&n.y===t.y}function fm(n,t,e,i){const s=za(Fe(n,t,e)),r=za(Fe(n,t,i)),o=za(Fe(e,i,n)),a=za(Fe(e,i,t));return!!(s!==r&&o!==a||s===0&&Ua(n,e,t)||r===0&&Ua(n,i,t)||o===0&&Ua(e,n,i)||a===0&&Ua(e,t,i))}function Ua(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function za(n){return n>0?1:n<0?-1:0}function Ox(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&fm(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Ho(n,t){return Fe(n.prev,n,n.next)<0?Fe(n,t,n.next)>=0&&Fe(n,n.prev,t)>=0:Fe(n,t,n.prev)<0||Fe(n,n.next,t)<0}function Bx(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function pm(n,t){const e=mh(n.i,n.x,n.y),i=mh(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Cf(n,t,e,i){const s=mh(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Go(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function mh(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Hx(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class Gx{static triangulate(t,e,i=2){return Ex(t,e,i)}}class Ui{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Ui.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];Pf(t),If(i,t);let o=t.length;e.forEach(Pf);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,If(i,e[c]);const a=Gx.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Pf(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function If(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class Hr extends ue{constructor(t=new Bn([new Lt(.5,.5),new Lt(-.5,.5),new Lt(-.5,-.5),new Lt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new Vt(s,3)),this.setAttribute("uv",new Vt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:Vx;let _,y=!1,w,b,v,S;if(g){_=g.getSpacedPoints(u),y=!0,d=!1;const rt=g.isCatmullRomCurve3?g.closed:!1;w=g.computeFrenetFrames(u,rt),b=new B,v=new B,S=new B}d||(m=0,f=0,p=0,x=0);const A=a.extractPoints(l);let T=A.shape;const R=A.holes;!Ui.isClockWise(T)&&(T=T.reverse());for(let rt=0,X=R.length;rt<X;rt++){const V=R[rt];Ui.isClockWise(V)&&(R[rt]=V.reverse())}function E(rt){const V=10000000000000001e-36;let at=rt[0];for(let J=1;J<=rt.length;J++){const tt=J%rt.length,ot=rt[tt],Mt=ot.x-at.x,Tt=ot.y-at.y,Ct=Mt*Mt+Tt*Tt,H=Math.max(Math.abs(ot.x),Math.abs(ot.y),Math.abs(at.x),Math.abs(at.y)),Kt=V*H*H;if(Ct<=Kt){rt.splice(tt,1),J--;continue}at=ot}}E(T),R.forEach(E);const P=R.length,U=T;for(let rt=0;rt<P;rt++){const X=R[rt];T=T.concat(X)}function z(rt,X,V){return X||ye("ExtrudeGeometry: vec does not exist"),rt.clone().addScaledVector(X,V)}const L=T.length;function q(rt,X,V){let at,J,tt;const ot=rt.x-X.x,Mt=rt.y-X.y,Tt=V.x-rt.x,Ct=V.y-rt.y,H=ot*ot+Mt*Mt,Kt=ot*Ct-Mt*Tt;if(Math.abs(Kt)>Number.EPSILON){const Wt=Math.sqrt(H),ht=Math.sqrt(Tt*Tt+Ct*Ct),_t=X.x-Mt/Wt,xt=X.y+ot/Wt,lt=V.x-Ct/ht,st=V.y+Tt/ht,k=((lt-_t)*Ct-(st-xt)*Tt)/(ot*Ct-Mt*Tt);at=_t+ot*k-rt.x,J=xt+Mt*k-rt.y;const C=at*at+J*J;if(C<=2)return new Lt(at,J);tt=Math.sqrt(C/2)}else{let Wt=!1;ot>Number.EPSILON?Tt>Number.EPSILON&&(Wt=!0):ot<-Number.EPSILON?Tt<-Number.EPSILON&&(Wt=!0):Math.sign(Mt)===Math.sign(Ct)&&(Wt=!0),Wt?(at=-Mt,J=ot,tt=Math.sqrt(H)):(at=ot,J=Mt,tt=Math.sqrt(H/2))}return new Lt(at/tt,J/tt)}const G=[];for(let rt=0,X=U.length,V=X-1,at=rt+1;rt<X;rt++,V++,at++)V===X&&(V=0),at===X&&(at=0),G[rt]=q(U[rt],U[V],U[at]);const W=[];let D,O=G.concat();for(let rt=0,X=P;rt<X;rt++){const V=R[rt];D=[];for(let at=0,J=V.length,tt=J-1,ot=at+1;at<J;at++,tt++,ot++)tt===J&&(tt=0),ot===J&&(ot=0),D[at]=q(V[at],V[tt],V[ot]);W.push(D),O=O.concat(D)}let $;if(m===0)$=Ui.triangulateShape(U,R);else{const rt=[],X=[];for(let V=0;V<m;V++){const at=V/m,J=f*Math.cos(at*Math.PI/2),tt=p*Math.sin(at*Math.PI/2)+x;for(let ot=0,Mt=U.length;ot<Mt;ot++){const Tt=z(U[ot],G[ot],tt);ut(Tt.x,Tt.y,-J),at===0&&rt.push(Tt)}for(let ot=0,Mt=P;ot<Mt;ot++){const Tt=R[ot];D=W[ot];const Ct=[];for(let H=0,Kt=Tt.length;H<Kt;H++){const Wt=z(Tt[H],D[H],tt);ut(Wt.x,Wt.y,-J),at===0&&Ct.push(Wt)}at===0&&X.push(Ct)}}$=Ui.triangulateShape(rt,X)}const Y=$.length,K=p+x;for(let rt=0;rt<L;rt++){const X=d?z(T[rt],O[rt],K):T[rt];y?(v.copy(w.normals[0]).multiplyScalar(X.x),b.copy(w.binormals[0]).multiplyScalar(X.y),S.copy(_[0]).add(v).add(b),ut(S.x,S.y,S.z)):ut(X.x,X.y,0)}for(let rt=1;rt<=u;rt++)for(let X=0;X<L;X++){const V=d?z(T[X],O[X],K):T[X];y?(v.copy(w.normals[rt]).multiplyScalar(V.x),b.copy(w.binormals[rt]).multiplyScalar(V.y),S.copy(_[rt]).add(v).add(b),ut(S.x,S.y,S.z)):ut(V.x,V.y,h/u*rt)}for(let rt=m-1;rt>=0;rt--){const X=rt/m,V=f*Math.cos(X*Math.PI/2),at=p*Math.sin(X*Math.PI/2)+x;for(let J=0,tt=U.length;J<tt;J++){const ot=z(U[J],G[J],at);ut(ot.x,ot.y,h+V)}for(let J=0,tt=R.length;J<tt;J++){const ot=R[J];D=W[J];for(let Mt=0,Tt=ot.length;Mt<Tt;Mt++){const Ct=z(ot[Mt],D[Mt],at);y?ut(Ct.x,Ct.y+_[u-1].y,_[u-1].x+V):ut(Ct.x,Ct.y,h+V)}}}et(),ct();function et(){const rt=s.length/3;if(d){let X=0,V=L*X;for(let at=0;at<Y;at++){const J=$[at];pt(J[2]+V,J[1]+V,J[0]+V)}X=u+m*2,V=L*X;for(let at=0;at<Y;at++){const J=$[at];pt(J[0]+V,J[1]+V,J[2]+V)}}else{for(let X=0;X<Y;X++){const V=$[X];pt(V[2],V[1],V[0])}for(let X=0;X<Y;X++){const V=$[X];pt(V[0]+L*u,V[1]+L*u,V[2]+L*u)}}i.addGroup(rt,s.length/3-rt,0)}function ct(){const rt=s.length/3;let X=0;j(U,X),X+=U.length;for(let V=0,at=R.length;V<at;V++){const J=R[V];j(J,X),X+=J.length}i.addGroup(rt,s.length/3-rt,1)}function j(rt,X){let V=rt.length;for(;--V>=0;){const at=V;let J=V-1;J<0&&(J=rt.length-1);for(let tt=0,ot=u+m*2;tt<ot;tt++){const Mt=L*tt,Tt=L*(tt+1),Ct=X+at+Mt,H=X+J+Mt,Kt=X+J+Tt,Wt=X+at+Tt;dt(Ct,H,Kt,Wt)}}}function ut(rt,X,V){c.push(rt),c.push(X),c.push(V)}function pt(rt,X,V){F(rt),F(X),F(V);const at=s.length/3,J=M.generateTopUV(i,s,at-3,at-2,at-1);nt(J[0]),nt(J[1]),nt(J[2])}function dt(rt,X,V,at){F(rt),F(X),F(at),F(X),F(V),F(at);const J=s.length/3,tt=M.generateSideWallUV(i,s,J-6,J-3,J-2,J-1);nt(tt[0]),nt(tt[1]),nt(tt[3]),nt(tt[1]),nt(tt[2]),nt(tt[3])}function F(rt){s.push(c[rt*3+0]),s.push(c[rt*3+1]),s.push(c[rt*3+2])}function nt(rt){r.push(rt.x),r.push(rt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return Wx(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Rc[s.type]().fromJSON(s)),new Hr(i,t.options)}}const Vx={generateTopUV:function(n,t,e,i,s){const r=t[e*3],o=t[e*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],u=t[s*3+1];return[new Lt(r,o),new Lt(a,c),new Lt(l,u)]},generateSideWallUV:function(n,t,e,i,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[i*3],u=t[i*3+1],h=t[i*3+2],d=t[s*3],f=t[s*3+1],p=t[s*3+2],x=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new Lt(o,1-c),new Lt(l,1-h),new Lt(d,1-p),new Lt(x,1-g)]:[new Lt(a,1-c),new Lt(u,1-h),new Lt(f,1-p),new Lt(m,1-g)]}};function Wx(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class ds extends Qo{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ds(t.radius,t.detail)}}class Hn extends Qo{constructor(t=1,e=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Hn(t.radius,t.detail)}}class zn extends ue{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,u=c+1,h=t/a,d=e/c,f=[],p=[],x=[],m=[];for(let g=0;g<u;g++){const M=g*d-o;for(let _=0;_<l;_++){const y=_*h-r;p.push(y,-M,0),x.push(0,0,1),m.push(_/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let M=0;M<a;M++){const _=M+l*g,y=M+l*(g+1),w=M+1+l*(g+1),b=M+1+l*g;f.push(_,y,b),f.push(y,w,b)}this.setIndex(f),this.setAttribute("position",new Vt(p,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zn(t.width,t.height,t.widthSegments,t.heightSegments)}}class be extends ue{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],u=[];let h=t;const d=(e-t)/s,f=new B,p=new Lt;for(let x=0;x<=s;x++){for(let m=0;m<=i;m++){const g=r+m/i*o;f.x=h*Math.cos(g),f.y=h*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,u.push(p.x,p.y)}h+=d}for(let x=0;x<s;x++){const m=x*(i+1);for(let g=0;g<i;g++){const M=g+m,_=M,y=M+i+1,w=M+i+2,b=M+1;a.push(_,y,b),a.push(y,w,b)}}this.setIndex(a),this.setAttribute("position",new Vt(c,3)),this.setAttribute("normal",new Vt(l,3)),this.setAttribute("uv",new Vt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new be(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Wi extends ue{constructor(t=new Bn([new Lt(0,.5),new Lt(-.5,-.5),new Lt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let u=0;u<t.length;u++)l(t[u]),this.addGroup(a,c,u),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new Vt(s,3)),this.setAttribute("normal",new Vt(r,3)),this.setAttribute("uv",new Vt(o,2));function l(u){const h=s.length/3,d=u.extractPoints(e);let f=d.shape;const p=d.holes;Ui.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const M=p[m];Ui.isClockWise(M)===!0&&(p[m]=M.reverse())}const x=Ui.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const M=p[m];f=f.concat(M)}for(let m=0,g=f.length;m<g;m++){const M=f[m];s.push(M.x,M.y,0),r.push(0,0,1),o.push(M.x,M.y)}for(let m=0,g=x.length;m<g;m++){const M=x[m],_=M[0]+h,y=M[1]+h,w=M[2]+h;i.push(_,y,w),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return qx(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];i.push(o)}return new Wi(i,t.curveSegments)}}function qx(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class jo extends ue{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const u=[],h=new B,d=new B,f=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const M=[],_=g/i,y=o+_*a,w=t*Math.cos(y),b=Math.sqrt(t*t-w*w);let v=0;g===0&&o===0?v=.5/e:g===i&&c===Math.PI&&(v=-.5/e);for(let S=0;S<=e;S++){const A=S/e,T=s+A*r;h.x=-b*Math.cos(T),h.y=w,h.z=b*Math.sin(T),p.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),m.push(A+v,1-_),M.push(l++)}u.push(M)}for(let g=0;g<i;g++)for(let M=0;M<e;M++){const _=u[g][M+1],y=u[g][M],w=u[g+1][M],b=u[g+1][M+1];(g!==0||o>0)&&f.push(_,y,b),(g!==i-1||c<Math.PI)&&f.push(y,w,b)}this.setIndex(f),this.setAttribute("position",new Vt(p,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class sd extends ue{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);const c=[],l=[],u=[],h=[],d=new B,f=new B,p=new B;for(let x=0;x<=i;x++){const m=o+x/i*a;for(let g=0;g<=s;g++){const M=g/s*r;f.x=(t+e*Math.cos(m))*Math.cos(M),f.y=(t+e*Math.cos(m))*Math.sin(M),f.z=e*Math.sin(m),l.push(f.x,f.y,f.z),d.x=t*Math.cos(M),d.y=t*Math.sin(M),p.subVectors(f,d).normalize(),u.push(p.x,p.y,p.z),h.push(g/s),h.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=s;m++){const g=(s+1)*x+m-1,M=(s+1)*(x-1)+m-1,_=(s+1)*(x-1)+m,y=(s+1)*x+m;c.push(g,M,y),c.push(M,_,y)}this.setIndex(c),this.setAttribute("position",new Vt(l,3)),this.setAttribute("normal",new Vt(u,3)),this.setAttribute("uv",new Vt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new sd(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Vo extends ue{constructor(t=new lm(new B(-1,-1,0),new B(-1,1,0),new B(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new B,c=new B,l=new Lt;let u=new B;const h=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Vt(h,3)),this.setAttribute("normal",new Vt(d,3)),this.setAttribute("uv",new Vt(f,2));function x(){for(let _=0;_<e;_++)m(_);m(r===!1?e:0),M(),g()}function m(_){u=t.getPointAt(_/e,u);const y=o.normals[_],w=o.binormals[_];for(let b=0;b<=s;b++){const v=b/s*Math.PI*2,S=Math.sin(v),A=-Math.cos(v);c.x=A*y.x+S*w.x,c.y=A*y.y+S*w.y,c.z=A*y.z+S*w.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=u.x+i*c.x,a.y=u.y+i*c.y,a.z=u.z+i*c.z,h.push(a.x,a.y,a.z)}}function g(){for(let _=1;_<=e;_++)for(let y=1;y<=s;y++){const w=(s+1)*(_-1)+(y-1),b=(s+1)*_+(y-1),v=(s+1)*_+y,S=(s+1)*(_-1)+y;p.push(w,b,S),p.push(b,v,S)}}function M(){for(let _=0;_<=e;_++)for(let y=0;y<=s;y++)l.x=_/e,l.y=y/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Vo(new Rc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function Nr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];if(Lf(s))s.isRenderTargetTexture?(ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Lf(s[0])){const r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function gn(n){const t={};for(let e=0;e<n.length;e++){const i=Nr(n[e]);for(const s in i)t[s]=i[s]}return t}function Lf(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Xx(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function mm(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Me.workingColorSpace}const $x={clone:Nr,merge:gn};var Yx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class dn extends ms{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yx,this.fragmentShader=Zx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Nr(t.uniforms),this.uniformsGroups=Xx(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new Yt().setHex(s.value);break;case"v2":this.uniforms[i].value=new Lt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new B().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ke().fromArray(s.value);break;case"m3":this.uniforms[i].value=new he().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Ee().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Kx extends dn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class ie extends ms{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Yt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Yt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=uh,this.normalScale=new Lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Jx extends ms{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=p1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Qx extends ms{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class gm extends qe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Yt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class rd extends gm{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Yt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Hl=new Ee,kf=new B,Df=new B;class jx{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Lt(512,512),this.mapType=Ln,this.map=null,this.mapPass=null,this.matrix=new Ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Oo,this._frameExtents=new Lt(1,1),this._viewportCount=1,this._viewports=[new ke(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;kf.setFromMatrixPosition(t.matrixWorld),e.position.copy(kf),Df.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Df),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){Hl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Hl,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Uo||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(Hl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Fa=new B,Oa=new Gs,ni=new B;class xm extends qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ee,this.projectionMatrix=new Ee,this.projectionMatrixInverse=new Ee,this.coordinateSystem=Zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Fa,Oa,ni),ni.x===1&&ni.y===1&&ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Fa,Oa,ni.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){const s=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Fa,Oa,ni),ni.x===1&&ni.y===1&&ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Fa,Oa,ni.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const Ki=new B,Nf=new Lt,Uf=new Lt;class oi extends xm{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=zo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(bo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return zo*2*Math.atan(Math.tan(bo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z),Ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z)}getViewSize(t,e){return this.getViewBounds(t,Nf,Uf),e.subVectors(Uf,Nf)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(bo*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class jc extends xm{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class tv extends jx{constructor(){super(new jc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Wo extends gm{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.target=new qe,this.shadow=new tv}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class od extends ue{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}const cr=-90,lr=1;class ad extends qe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new oi(cr,lr,t,e);s.layers=this.layers,this.add(s);const r=new oi(cr,lr,t,e);r.layers=this.layers,this.add(r);const o=new oi(cr,lr,t,e);o.layers=this.layers,this.add(o);const a=new oi(cr,lr,t,e);a.layers=this.layers,this.add(a);const c=new oi(cr,lr,t,e);c.layers=this.layers,this.add(c);const l=new oi(cr,lr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Zn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Uo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class ev extends oi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const zf=new Ee;class vm{constructor(t,e,i=0,s=1/0){this.ray=new Qc(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new Qh,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ye("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return zf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(zf),this}intersectObject(t,e=!0,i=[]){return gh(t,this,i,e),i.sort(Ff),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)gh(t[s],this,i,e);return i.sort(Ff),i}}function Ff(n,t){return n.distance-t.distance}function gh(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){const r=n.children;for(let o=0,a=r.length;o<a;o++)gh(r[o],t,e,!0)}}function Of(n,t,e,i){const s=nv(i);switch(e){case Bp:return n*t;case Wh:return n*t/s.components*s.byteLength;case qh:return n*t/s.components*s.byteLength;case Os:return n*t*2/s.components*s.byteLength;case Xh:return n*t*2/s.components*s.byteLength;case Hp:return n*t*3/s.components*s.byteLength;case ci:return n*t*4/s.components*s.byteLength;case $h:return n*t*4/s.components*s.byteLength;case Qa:case ja:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case tc:case ec:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Nu:case zu:return Math.max(n,16)*Math.max(t,8)/4;case Du:case Uu:return Math.max(n,8)*Math.max(t,8)/2;case Fu:case Ou:case Hu:case Gu:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Bu:case xc:case Vu:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Wu:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case qu:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Xu:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case $u:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Yu:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Zu:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Ku:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Ju:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Qu:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case ju:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case th:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case eh:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case nh:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ih:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case sh:case rh:case oh:return Math.ceil(n/4)*Math.ceil(t/4)*16;case ah:case ch:return Math.ceil(n/4)*Math.ceil(t/4)*8;case vc:case lh:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function nv(n){switch(n){case Ln:case Up:return{byteLength:1,components:1};case Do:case zp:case vi:return{byteLength:2,components:1};case Gh:case Vh:return{byteLength:2,components:4};case xi:case Hh:case kn:return{byteLength:4,components:1};case Fp:case Op:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Bh}}));typeof window<"u"&&(window.__THREE__?ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Bh);function Mm(){let n=null,t=!1,e=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function iv(n){const t=new WeakMap;function e(c,l){const u=c.array,h=c.usage,d=u.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,u,h),c.onUploadCallback();let p;if(u instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=n.HALF_FLOAT;else if(u instanceof Uint16Array)p=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=n.SHORT;else if(u instanceof Uint32Array)p=n.UNSIGNED_INT;else if(u instanceof Int32Array)p=n.INT;else if(u instanceof Int8Array)p=n.BYTE;else if(u instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:d}}function i(c,l,u){const h=l.array,d=l.updateRanges;if(n.bindBuffer(u,c),d.length===0)n.bufferSubData(u,0,h);else{d.sort(s);let f=0;for(let p=1;p<d.length;p++){const x=d[f],m=d[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++f,d[f]=m)}d.length=f+1;for(let p=0,x=d.length;p<x;p++){const m=d[p];n.bufferSubData(u,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const l=t.get(c);l&&(n.deleteBuffer(l.buffer),t.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const h=t.get(c);(!h||h.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const u=t.get(c);if(u===void 0)t.set(c,e(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,c,l),u.version=c.version}}return{get:r,remove:o,update:a}}var sv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,rv=`#ifdef USE_ALPHAHASH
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
#endif`,ov=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,av=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,uv=`#ifdef USE_AOMAP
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
#endif`,hv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,dv=`#ifdef USE_BATCHING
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
#endif`,fv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,pv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,mv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,xv=`#ifdef USE_IRIDESCENCE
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
#endif`,vv=`#ifdef USE_BUMPMAP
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
#endif`,Mv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,_v=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,yv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Sv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,bv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,wv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ev=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Tv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Av=`#define PI 3.141592653589793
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
} // validated`,Rv=`vec3 transformedNormal = objectNormal;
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
#endif`,Cv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Iv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Lv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Dv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Nv=`#ifdef USE_ENVMAP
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
#endif`,Uv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,zv=`#ifdef USE_ENVMAP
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
#endif`,Fv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ov=`#ifdef USE_ENVMAP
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
#endif`,Bv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Vv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wv=`#ifdef USE_GRADIENTMAP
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
}`,qv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Xv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,$v=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Yv=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Zv=`#ifdef USE_ANISOTROPY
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
#endif`,Kv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Jv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,t2=`PhysicalMaterial material;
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
#endif`,e2=`uniform sampler2D dfgLUT;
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
}`,n2=`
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
#endif`,i2=`#if defined( RE_IndirectDiffuse )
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
#endif`,s2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,r2=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,o2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,a2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,c2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,l2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,u2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,h2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,d2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,f2=`#if defined( USE_POINTS_UV )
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
#endif`,p2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,m2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,g2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,x2=`#if defined( USE_MORPHCOLORS )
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
#endif`,v2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,M2=`#ifdef USE_MORPHTARGETS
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
#endif`,_2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,y2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,S2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,b2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,w2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,T2=`#ifdef USE_NORMALMAP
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
#endif`,A2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,R2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,C2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,P2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,I2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,L2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,k2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,D2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,N2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,U2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,z2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,F2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,O2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,B2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,H2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,G2=`float getShadowMask() {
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
}`,V2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,W2=`#ifdef USE_SKINNING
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
#endif`,q2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,X2=`#ifdef USE_SKINNING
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
#endif`,$2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Y2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Z2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,K2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,J2=`#ifdef USE_TRANSMISSION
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
#endif`,Q2=`#ifdef USE_TRANSMISSION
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
#endif`,j2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,eM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,nM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const iM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sM=`uniform sampler2D t2D;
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
}`,rM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,oM=`uniform float backgroundBlurriness;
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
}`,aM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lM=`#include <common>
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
}`,uM=`#if DEPTH_PACKING == 3200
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
}`,hM=`#define DISTANCE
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
}`,dM=`#define DISTANCE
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
}`,fM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,pM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mM=`uniform float scale;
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
}`,gM=`uniform vec3 diffuse;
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
}`,xM=`#include <common>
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
}`,vM=`uniform vec3 diffuse;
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
}`,MM=`#define LAMBERT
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
}`,_M=`#define LAMBERT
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
}`,yM=`#define MATCAP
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
}`,SM=`#define MATCAP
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
}`,bM=`#define NORMAL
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
}`,wM=`#define NORMAL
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
}`,EM=`#define PHONG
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
}`,TM=`#define PHONG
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
}`,AM=`#define STANDARD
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
}`,RM=`#define STANDARD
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
}`,CM=`#define TOON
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
}`,PM=`#define TOON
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
}`,IM=`uniform float size;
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
}`,LM=`uniform vec3 diffuse;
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
}`,kM=`#include <common>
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
}`,DM=`uniform vec3 color;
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
}`,NM=`uniform float rotation;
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
}`,UM=`uniform vec3 diffuse;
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
}`,pe={alphahash_fragment:sv,alphahash_pars_fragment:rv,alphamap_fragment:ov,alphamap_pars_fragment:av,alphatest_fragment:cv,alphatest_pars_fragment:lv,aomap_fragment:uv,aomap_pars_fragment:hv,batching_pars_vertex:dv,batching_vertex:fv,begin_vertex:pv,beginnormal_vertex:mv,bsdfs:gv,iridescence_fragment:xv,bumpmap_pars_fragment:vv,clipping_planes_fragment:Mv,clipping_planes_pars_fragment:_v,clipping_planes_pars_vertex:yv,clipping_planes_vertex:Sv,color_fragment:bv,color_pars_fragment:wv,color_pars_vertex:Ev,color_vertex:Tv,common:Av,defaultnormal_vertex:Rv,displacementmap_pars_vertex:Cv,displacementmap_vertex:Pv,emissivemap_fragment:Iv,emissivemap_pars_fragment:Lv,colorspace_fragment:kv,colorspace_pars_fragment:Dv,envmap_fragment:Nv,envmap_common_pars_fragment:Uv,envmap_pars_fragment:zv,envmap_pars_vertex:Fv,envmap_physical_pars_fragment:Zv,envmap_vertex:Ov,fog_vertex:Bv,fog_pars_vertex:Hv,fog_fragment:Gv,fog_pars_fragment:Vv,gradientmap_pars_fragment:Wv,lightmap_pars_fragment:qv,lights_lambert_fragment:Xv,lights_lambert_pars_fragment:$v,lights_pars_begin:Yv,lights_toon_fragment:Kv,lights_toon_pars_fragment:Jv,lights_phong_fragment:Qv,lights_phong_pars_fragment:jv,lights_physical_fragment:t2,lights_physical_pars_fragment:e2,lights_fragment_begin:n2,lights_fragment_maps:i2,lights_fragment_end:s2,lightprobes_pars_fragment:r2,logdepthbuf_fragment:o2,logdepthbuf_pars_fragment:a2,logdepthbuf_pars_vertex:c2,logdepthbuf_vertex:l2,map_fragment:u2,map_pars_fragment:h2,map_particle_fragment:d2,map_particle_pars_fragment:f2,metalnessmap_fragment:p2,metalnessmap_pars_fragment:m2,morphinstance_vertex:g2,morphcolor_vertex:x2,morphnormal_vertex:v2,morphtarget_pars_vertex:M2,morphtarget_vertex:_2,normal_fragment_begin:y2,normal_fragment_maps:S2,normal_pars_fragment:b2,normal_pars_vertex:w2,normal_vertex:E2,normalmap_pars_fragment:T2,clearcoat_normal_fragment_begin:A2,clearcoat_normal_fragment_maps:R2,clearcoat_pars_fragment:C2,iridescence_pars_fragment:P2,opaque_fragment:I2,packing:L2,premultiplied_alpha_fragment:k2,project_vertex:D2,dithering_fragment:N2,dithering_pars_fragment:U2,roughnessmap_fragment:z2,roughnessmap_pars_fragment:F2,shadowmap_pars_fragment:O2,shadowmap_pars_vertex:B2,shadowmap_vertex:H2,shadowmask_pars_fragment:G2,skinbase_vertex:V2,skinning_pars_vertex:W2,skinning_vertex:q2,skinnormal_vertex:X2,specularmap_fragment:$2,specularmap_pars_fragment:Y2,tonemapping_fragment:Z2,tonemapping_pars_fragment:K2,transmission_fragment:J2,transmission_pars_fragment:Q2,uv_pars_fragment:j2,uv_pars_vertex:tM,uv_vertex:eM,worldpos_vertex:nM,background_vert:iM,background_frag:sM,backgroundCube_vert:rM,backgroundCube_frag:oM,cube_vert:aM,cube_frag:cM,depth_vert:lM,depth_frag:uM,distance_vert:hM,distance_frag:dM,equirect_vert:fM,equirect_frag:pM,linedashed_vert:mM,linedashed_frag:gM,meshbasic_vert:xM,meshbasic_frag:vM,meshlambert_vert:MM,meshlambert_frag:_M,meshmatcap_vert:yM,meshmatcap_frag:SM,meshnormal_vert:bM,meshnormal_frag:wM,meshphong_vert:EM,meshphong_frag:TM,meshphysical_vert:AM,meshphysical_frag:RM,meshtoon_vert:CM,meshtoon_frag:PM,points_vert:IM,points_frag:LM,shadow_vert:kM,shadow_frag:DM,sprite_vert:NM,sprite_frag:UM};class cd extends fi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new nm(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ge(5,5,5),r=new dn({name:"CubemapFromEquirect",uniforms:Nr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:_n,blending:Er});r.uniforms.tEquirect.value=e;const o=new Rt(s,r),a=e.minFilter;return e.minFilter===Pr&&(e.minFilter=En),new ad(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}class _m{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new ad(1,10,null),this._boxMesh=new Rt(new Ge(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===hs||t.mapping===Fs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Hf(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Hf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Cc(n,t,e){return new cd(n,{minFilter:Pr,generateMipmaps:t,type:vi,colorSpace:Mc,depthBuffer:e})}function Gr(n,t,e){return new dn({name:n,uniforms:t,vertexShader:pe.cube_vert,fragmentShader:e,side:_n,blending:Er,depthTest:!1,depthWrite:!1})}function Bf(n){return Gr(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Hf(n){return Gr(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const zM=256,Gf=256,FM=512;class OM{constructor(t){this._cubeMapGenerator=new _m(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){const s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(bc(6/r),16),zM),a=Math.min(2*o,Gf),c=2/a,l=2/o,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=Cc(o,!1,!1),i.texture.minFilter=En);const h=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=BM());const d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,s=t.mapping===hs||t.mapping===Fs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(bc(s),Gf),FM);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Cc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function BM(){return Gr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const Xt={common:{diffuse:{value:new Yt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Yt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Yt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Yt(16777215)},opacity:{value:1},center:{value:new Lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},ai={basic:{uniforms:gn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.fog]),vertexShader:pe.meshbasic_vert,fragmentShader:pe.meshbasic_frag},lambert:{uniforms:gn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Yt(0)},envMapIntensity:{value:1}}]),vertexShader:pe.meshlambert_vert,fragmentShader:pe.meshlambert_frag},phong:{uniforms:gn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Yt(0)},specular:{value:new Yt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pe.meshphong_vert,fragmentShader:pe.meshphong_frag},standard:{uniforms:gn([Xt.common,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.roughnessmap,Xt.metalnessmap,Xt.fog,Xt.lights,{emissive:{value:new Yt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag},toon:{uniforms:gn([Xt.common,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.gradientmap,Xt.fog,Xt.lights,{emissive:{value:new Yt(0)}}]),vertexShader:pe.meshtoon_vert,fragmentShader:pe.meshtoon_frag},matcap:{uniforms:gn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,{matcap:{value:null}}]),vertexShader:pe.meshmatcap_vert,fragmentShader:pe.meshmatcap_frag},points:{uniforms:gn([Xt.points,Xt.fog]),vertexShader:pe.points_vert,fragmentShader:pe.points_frag},dashed:{uniforms:gn([Xt.common,Xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pe.linedashed_vert,fragmentShader:pe.linedashed_frag},depth:{uniforms:gn([Xt.common,Xt.displacementmap]),vertexShader:pe.depth_vert,fragmentShader:pe.depth_frag},normal:{uniforms:gn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,{opacity:{value:1}}]),vertexShader:pe.meshnormal_vert,fragmentShader:pe.meshnormal_frag},sprite:{uniforms:gn([Xt.sprite,Xt.fog]),vertexShader:pe.sprite_vert,fragmentShader:pe.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pe.background_vert,fragmentShader:pe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:pe.backgroundCube_vert,fragmentShader:pe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pe.cube_vert,fragmentShader:pe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pe.equirect_vert,fragmentShader:pe.equirect_frag},distance:{uniforms:gn([Xt.common,Xt.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pe.distance_vert,fragmentShader:pe.distance_frag},shadow:{uniforms:gn([Xt.lights,Xt.fog,{color:{value:new Yt(0)},opacity:{value:1}}]),vertexShader:pe.shadow_vert,fragmentShader:pe.shadow_frag}};ai.physical={uniforms:gn([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Yt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Yt(0)},specularColor:{value:new Yt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag};const Ba={r:0,b:0,g:0},HM=new Ee,ym=new he;ym.set(-1,0,0,0,1,0,0,0,1);function GM(n,t,e,i,s,r){const o=new Yt(0);let a=s===!0?0:1,c,l,u=null,h=0,d=null,f=new WeakMap,p=null;function x(w){let b=w.isScene===!0?w.background:null;if(b&&b.isTexture){const v=b.mapping;(v===hs||v===Fs||v===Ka||v===Ja)&&w.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(w):b=t.get(b)}return b}function m(w){const b=w.background;let v=f.get(w);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},f.set(w,v));const S=w.backgroundBlurriness;if(v.texture!==b||v.version!==b.pmremVersion||v.blurriness!==S){const A=b.image;if(!(A&&(b.isCubeTexture===!0?A.length===6&&A.includes(void 0)===!1:A.height>0)))return null;p===null&&(p=new OM(n)),v.renderTarget=p.fromTexture(b,S,v.renderTarget),v.texture!==b&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),b.addEventListener("dispose",v.onTextureDispose),v.texture=b),v.version=b.pmremVersion,v.blurriness=S}return v.renderTarget.texture}function g(w){let b=!1;const v=x(w);v===null?_(o,a):v&&v.isColor&&(_(v,1),b=!0);const S=n.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(w,b){const v=x(b);v&&v.isCubeTexture?(l===void 0&&(l=new Rt(new Ge(1,1,1),new dn({name:"BackgroundCubeMaterial",uniforms:Nr(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,A,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(HM.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ym),l.material.toneMapped=Me.getTransfer(v.colorSpace)!==Re,(u!==v||h!==v.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,h=v.version,d=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Rt(new zn(2,2),new dn({name:"BackgroundMaterial",uniforms:Nr(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:zs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=Me.getTransfer(v.colorSpace)!==Re,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||h!==v.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,h=v.version,d=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function _(w,b){w.getRGB(Ba,mm(n)),e.buffers.color.setClear(Ba.r,Ba.g,Ba.b,b,r)}function y(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(w,b=1){o.set(w),a=b,_(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,_(o,a)},render:g,addToRenderList:M,dispose:y}}function VM(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,o=!1;function a(R,I,E,P,U){let z=!1;const L=h(R,P,E,I);r!==L&&(r=L,l(r.object)),z=f(R,P,E,U),z&&p(R,P,E,U),U!==null&&t.update(U,n.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,y(R,I,E,P),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function c(){return n.createVertexArray()}function l(R){return n.bindVertexArray(R)}function u(R){return n.deleteVertexArray(R)}function h(R,I,E,P){const U=P.wireframe===!0;let z=i[I.id];z===void 0&&(z={},i[I.id]=z);const L=R.isInstancedMesh===!0?R.id:0;let q=z[L];q===void 0&&(q={},z[L]=q);let G=q[E.id];G===void 0&&(G={},q[E.id]=G);let W=G[U];return W===void 0&&(W=d(c()),G[U]=W),W}function d(R){const I=[],E=[],P=[];for(let U=0;U<e;U++)I[U]=0,E[U]=0,P[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:E,attributeDivisors:P,object:R,attributes:{},index:null}}function f(R,I,E,P){const U=r.attributes,z=I.attributes;let L=0;const q=E.getAttributes();for(const G in q)if(q[G].location>=0){const D=U[G];let O=z[G];if(O===void 0&&(G==="instanceMatrix"&&R.instanceMatrix&&(O=R.instanceMatrix),G==="instanceColor"&&R.instanceColor&&(O=R.instanceColor)),D===void 0||D.attribute!==O||O&&D.data!==O.data)return!0;L++}return r.attributesNum!==L||r.index!==P}function p(R,I,E,P){const U={},z=I.attributes;let L=0;const q=E.getAttributes();for(const G in q)if(q[G].location>=0){let D=z[G];D===void 0&&(G==="instanceMatrix"&&R.instanceMatrix&&(D=R.instanceMatrix),G==="instanceColor"&&R.instanceColor&&(D=R.instanceColor));const O={};O.attribute=D,D&&D.data&&(O.data=D.data),U[G]=O,L++}r.attributes=U,r.attributesNum=L,r.index=P}function x(){const R=r.newAttributes;for(let I=0,E=R.length;I<E;I++)R[I]=0}function m(R){g(R,0)}function g(R,I){const E=r.newAttributes,P=r.enabledAttributes,U=r.attributeDivisors;E[R]=1,P[R]===0&&(n.enableVertexAttribArray(R),P[R]=1),U[R]!==I&&(n.vertexAttribDivisor(R,I),U[R]=I)}function M(){const R=r.newAttributes,I=r.enabledAttributes;for(let E=0,P=I.length;E<P;E++)I[E]!==R[E]&&(n.disableVertexAttribArray(E),I[E]=0)}function _(R,I,E,P,U,z,L){L===!0?n.vertexAttribIPointer(R,I,E,U,z):n.vertexAttribPointer(R,I,E,P,U,z)}function y(R,I,E,P){x();const U=P.attributes,z=E.getAttributes(),L=I.defaultAttributeValues;for(const q in z){const G=z[q];if(G.location>=0){let W=U[q];if(W===void 0&&(q==="instanceMatrix"&&R.instanceMatrix&&(W=R.instanceMatrix),q==="instanceColor"&&R.instanceColor&&(W=R.instanceColor)),W!==void 0){const D=W.normalized,O=W.itemSize,$=t.get(W);if($===void 0)continue;const Y=$.buffer,K=$.type,et=$.bytesPerElement,ct=K===n.INT||K===n.UNSIGNED_INT||W.gpuType===Hh;if(W.isInterleavedBufferAttribute){const j=W.data,ut=j.isInterleavedBuffer===!0?j.stride:j.itemSize,pt=W.offset;if(j.isInstancedInterleavedBuffer||j.isInstancedBufferAttribute){for(let dt=0;dt<G.locationSize;dt++)g(G.location+dt,j.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let dt=0;dt<G.locationSize;dt++)m(G.location+dt);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let dt=0;dt<G.locationSize;dt++)_(G.location+dt,O/G.locationSize,K,D,ut*et,(pt+O/G.locationSize*dt)*et,ct)}else{if(W.isInstancedBufferAttribute){for(let j=0;j<G.locationSize;j++)g(G.location+j,W.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let j=0;j<G.locationSize;j++)m(G.location+j);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let j=0;j<G.locationSize;j++)_(G.location+j,O/G.locationSize,K,D,O*et,O/G.locationSize*j*et,ct)}}else if(L!==void 0){const D=L[q];if(D!==void 0)switch(D.length){case 2:n.vertexAttrib2fv(G.location,D);break;case 3:n.vertexAttrib3fv(G.location,D);break;case 4:n.vertexAttrib4fv(G.location,D);break;default:n.vertexAttrib1fv(G.location,D)}}}}M()}function w(){A();for(const R in i){const I=i[R];for(const E in I){const P=I[E];for(const U in P){const z=P[U];for(const L in z)u(z[L].object),delete z[L];delete P[U]}}delete i[R]}}function b(R){if(i[R.id]===void 0)return;const I=i[R.id];for(const E in I){const P=I[E];for(const U in P){const z=P[U];for(const L in z)u(z[L].object),delete z[L];delete P[U]}}delete i[R.id]}function v(R){for(const I in i){const E=i[I];for(const P in E){const U=E[P];if(U[R.id]===void 0)continue;const z=U[R.id];for(const L in z)u(z[L].object),delete z[L];delete U[R.id]}}}function S(R){for(const I in i){const E=i[I],P=R.isInstancedMesh===!0?R.id:0,U=E[P];if(U!==void 0){for(const z in U){const L=U[z];for(const q in L)u(L[q].object),delete L[q];delete U[z]}delete E[P],Object.keys(E).length===0&&delete i[I]}}}function A(){T(),o=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:T,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:M}}function WM(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function o(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function a(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let d=0;for(let f=0;f<u;f++)d+=l[f];e.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function qM(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(v){return!(v!==ci&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(v){const S=v===vi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Ln&&v!==kn&&!S&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const u=c(l);u!==l&&(ce("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=n.getParameter(n.MAX_SAMPLES),b=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:M,maxVaryings:_,maxFragmentUniforms:y,maxSamples:w,samples:b}}function XM(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new Ii,a=new he,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||s;return s=d,i=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){const p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=n.get(h);if(!s||p===null||p.length===0||r&&!m)r?u(null):l();else{const M=r?0:i,_=M*4;let y=g.clippingState||null;c.value=y,y=u(p,d,_,f);for(let w=0;w!==_;++w)y[w]=e[w];g.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,f,p){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=c.value,p!==!0||m===null){const g=f+x*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<g)&&(m=new Float32Array(g));for(let _=0,y=f;_!==x;++_,y+=4)o.copy(h[_]).applyMatrix4(M,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}const Vf=256,$M=3,YM=20,Sm=256,bm=16,ZM=3,KM=new B,JM=new Yt;class Pc{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new _m(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){const{size:o=256,position:a=KM}=r,c=this._renderer;this._setSize(o);const l=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);const h=c.autoClear,d=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(JM));const m=new ad(i,s,u);return m.position.copy(a),m.update(c,t),c.autoClear=h,c.autoClearColor=d,c.autoClearDepth=f,c.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Vf,bc(t))}_fromTexture(t,e){t.mapping===hs||t.mapping===Fs?this._setSize(t.image.length===0?Vf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=Cc(t,!1,!1),i=Math.log2(t)-$M;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Cc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=QM(),this._integrationMaterial=jM());const e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/bm);for(let o=0;o<=i;o++){const a=Pc.lodToRoughness(o,i);if(o>i-ZM)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{const c=a>0?Math.log2(e)+.5*Math.log2(6/(Sm*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=t_());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}}function QM(){return Gr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Sm}u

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
	`)}function jM(){return Gr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:bm}},`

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
	`)}function t_(){return Gr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${YM}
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
	`)}function e_(n){let t=new WeakMap,e=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===Ka||f===Ja)if(t.has(d)){const p=t.get(d).texture;return a(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const x=new cd(p.height);return x.fromEquirectangularTexture(n,d),t.set(d,x),d.addEventListener("dispose",l),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===Ka||f===Ja,x=f===hs||f===Fs;if(p||x){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new Pc(n)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const M=d.image;return p&&M&&M.height>0||x&&M&&c(M)?(i===null&&(i=new Pc(n)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function a(d,f){return f===Ka?d.mapping=hs:f===Ja&&(d.mapping=Fs),d}function c(d){let f=0;const p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function l(d){const f=d.target;f.removeEventListener("dispose",l);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:h}}function n_(n){const t={};function e(i){if(t[i]!==void 0)return t[i];const s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const s=e(i);return s===null&&Ni("WebGLRenderer: "+i+" extension not supported."),s}}}function i_(n,t,e,i){const s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);const x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function u(p){const x=p.attributes;for(const m in x)t.update(x[m],n.ARRAY_BUFFER)}function h(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const M=x!==null?x.count:m.count-1,_=m.count>=65535?Kp:Zp,y=new _(Math.ceil(M/3)*6,1),w=y.array;if(x!==null){const v=x.array;g=x.version;for(let S=0,A=0;S<M;S+=3){const T=v[S+0],R=v[S+1],I=v[S+2];w[A++]=T,w[A++]=R,w[A++]=R,w[A++]=I,w[A++]=I,w[A++]=T}}else{g=m.version;for(let v=0,S=0;v<M;v+=3){const A=v+0,T=v+1,R=v+2;w[S++]=A,w[S++]=T,w[S++]=T,w[S++]=R,w[S++]=R,w[S++]=A}}y.version=g;const b=r.get(p);b&&t.remove(b),r.set(p,y)}function d(p){const x=r.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return r.get(p)}function f(){for(const p in s){const x=s[p].deref();x!==void 0&&c(x)}}return{get:l,update:u,getWireframeAttribute:d,dispose:f}}function s_(n,t,e){let i;function s(h){i=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function c(h,d){n.drawElements(i,d,r,h*o),e.update(d,i,1)}function l(h,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,h*o,f),e.update(d,i,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,i,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function r_(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:ye("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function o_(n,t,e){const i=new WeakMap,s=new ke;function r(o,a,c){const l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(a);if(d===void 0||d.count!==h){let T=function(){S.dispose(),i.delete(a),a.removeEventListener("dispose",T)};var f=T;d!==void 0&&d.texture.dispose();const p=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],M=a.morphAttributes.normal||[],_=a.morphAttributes.color||[];let y=0;p===!0&&(y=1),x===!0&&(y=2),m===!0&&(y=3);let w=a.attributes.position.count*y,b=1;w>t.maxTextureSize&&(b=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const v=new Float32Array(w*b*4*h),S=new $p(v,w,b,h);S.type=kn,S.needsUpdate=!0;const A=y*4;for(let R=0;R<h;R++){const I=g[R],E=M[R],P=_[R],U=w*b*4*R;for(let z=0;z<I.count;z++){const L=z*A;p===!0&&(s.fromBufferAttribute(I,z),v[U+L+0]=s.x,v[U+L+1]=s.y,v[U+L+2]=s.z,v[U+L+3]=0),x===!0&&(s.fromBufferAttribute(E,z),v[U+L+4]=s.x,v[U+L+5]=s.y,v[U+L+6]=s.z,v[U+L+7]=0),m===!0&&(s.fromBufferAttribute(P,z),v[U+L+8]=s.x,v[U+L+9]=s.y,v[U+L+10]=s.z,v[U+L+11]=P.itemSize===4?s.w:1)}}d={count:h,texture:S,size:new Lt(w,b)},i.set(a,d),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let m=0;m<l.length;m++)p+=l[m];const x=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",x),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function a_(n,t,e,i,s){let r=new WeakMap;function o(l){const u=s.render.frame,h=l.geometry,d=t.get(l,h);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function c(l){const u=l.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}const c_={[Rp]:"LINEAR_TONE_MAPPING",[Cp]:"REINHARD_TONE_MAPPING",[Pp]:"CINEON_TONE_MAPPING",[Ip]:"ACES_FILMIC_TONE_MAPPING",[kp]:"AGX_TONE_MAPPING",[Dp]:"NEUTRAL_TONE_MAPPING",[Lp]:"CUSTOM_TONE_MAPPING"};function l_(n,t,e,i,s,r){const o=new fi(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,c=null,l=null;const u=new ue;u.setAttribute("position",new Vt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Vt([0,2,0,0,2,0],2));const h=new Kx({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Rt(u,h),f=new jc(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,M=null,_=[],y=!1,w=performance.now();this.setSize=function(b,v){o.setSize(b,v),a!==null&&a.setSize(b,v),c!==null&&c.setSize(b,v);for(let S=0;S<_.length;S++){const A=_[S];A.setSize&&A.setSize(b,v)}},this.setEffects=function(b){_=b,y=_.length>0&&_[0].isRenderPass===!0;const v=o.width,S=o.height;_.length>0&&a===null&&(a=new fi(v,S,{type:vi,depthBuffer:!1,stencilBuffer:!1}),c=new fi(v,S,{type:vi,depthBuffer:!1,stencilBuffer:!1}));const A=s===!0&&_.some(T=>T.needsDepthTexture===!0);A!==(o.depthTexture!==null)&&(A===!0&&l===null&&(l=new kr(v,S),r===!0&&(l.format=Li,l.type=Ir)),o.dispose(),o.depthTexture=A?l:null,o.resolveDepthBuffer=A,o.storeMultisampledDepthBuffer=A);for(let T=0;T<_.length;T++){const R=_[T];R.setSize&&R.setSize(v,S),A&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(l)}},this.begin=function(b,v){if(m||b.toneMapping===zi&&_.length===0)return!1;if(M=v,v!==null){const S=v.width,A=v.height;(o.width!==S||o.height!==A)&&this.setSize(S,A)}return y===!1&&b.setRenderTarget(o),g=b.toneMapping,b.toneMapping=zi,!0},this.hasRenderPass=function(){return y},this.end=function(b){b.toneMapping=g,m=!0;const v=performance.now(),S=(v-w)/1e3;w=v;let A=o,T=a;for(let R=0;R<_.length;R++){const I=_[R];I.enabled!==!1&&(I.render(b,T,A,S),I.needsSwap!==!1&&(A=T,T=T===a?c:a))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,h.defines={},Me.getTransfer(p)===Re&&(h.defines.SRGB_TRANSFER="");const R=c_[x];R&&(h.defines[R]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=A.texture,b.setRenderTarget(M),b.render(d,f),M=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const wm=new hn,Em=new kr(1,1),Tm=new sm(1),Am=new $p,Rm=new X1,Cm=new nm,Wf=[],qf=[],Xf=new Float32Array(16),$f=new Float32Array(9),Yf=new Float32Array(4);function Vr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=Wf[s];if(r===void 0&&(r=new Float32Array(s),Wf[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Je(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Qe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function tl(n,t){let e=qf[t];e===void 0&&(e=new Int32Array(t),qf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function u_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function h_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Je(e,t))return;n.uniform2fv(this.addr,t),Qe(e,t)}}function d_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Je(e,t))return;n.uniform3fv(this.addr,t),Qe(e,t)}}function f_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Je(e,t))return;n.uniform4fv(this.addr,t),Qe(e,t)}}function p_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Je(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Qe(e,t)}else{if(Je(e,i))return;Yf.set(i),n.uniformMatrix2fv(this.addr,!1,Yf),Qe(e,i)}}function m_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Je(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Qe(e,t)}else{if(Je(e,i))return;$f.set(i),n.uniformMatrix3fv(this.addr,!1,$f),Qe(e,i)}}function g_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Je(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Qe(e,t)}else{if(Je(e,i))return;Xf.set(i),n.uniformMatrix4fv(this.addr,!1,Xf),Qe(e,i)}}function x_(n,t){const e=this.cache;t=Number(t),e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function v_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Je(e,t))return;n.uniform2iv(this.addr,t),Qe(e,t)}}function M_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Je(e,t))return;n.uniform3iv(this.addr,t),Qe(e,t)}}function __(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Je(e,t))return;n.uniform4iv(this.addr,t),Qe(e,t)}}function y_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function S_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Je(e,t))return;n.uniform2uiv(this.addr,t),Qe(e,t)}}function b_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Je(e,t))return;n.uniform3uiv(this.addr,t),Qe(e,t)}}function w_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Je(e,t))return;n.uniform4uiv(this.addr,t),Qe(e,t)}}function el(n){return n.version===0&&(n.compareFunction=Wp,n.needsUpdate=!0),n}function E_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=el(Em):r=wm,e.setTexture2D(t||r,s)}function T_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Rm,s)}function A_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=el(Tm):r=Cm,e.setTextureCube(t||r,s)}function R_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Am,s)}function C_(n){switch(n){case 5126:return u_;case 35664:return h_;case 35665:return d_;case 35666:return f_;case 35674:return p_;case 35675:return m_;case 35676:return g_;case 5124:case 35670:return x_;case 35667:case 35671:return v_;case 35668:case 35672:return M_;case 35669:case 35673:return __;case 5125:return y_;case 36294:return S_;case 36295:return b_;case 36296:return w_;case 35678:case 36198:case 36298:case 36306:case 35682:return E_;case 35679:case 36299:case 36307:return T_;case 35680:case 36300:case 36308:case 36293:return A_;case 36289:case 36303:case 36311:case 36292:return R_}}function P_(n,t){n.uniform1fv(this.addr,t)}function I_(n,t){const e=Vr(t,this.size,2);n.uniform2fv(this.addr,e)}function L_(n,t){const e=Vr(t,this.size,3);n.uniform3fv(this.addr,e)}function k_(n,t){const e=Vr(t,this.size,4);n.uniform4fv(this.addr,e)}function D_(n,t){const e=Vr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function N_(n,t){const e=Vr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function U_(n,t){const e=Vr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function z_(n,t){n.uniform1iv(this.addr,t)}function F_(n,t){n.uniform2iv(this.addr,t)}function O_(n,t){n.uniform3iv(this.addr,t)}function B_(n,t){n.uniform4iv(this.addr,t)}function H_(n,t){n.uniform1uiv(this.addr,t)}function G_(n,t){n.uniform2uiv(this.addr,t)}function V_(n,t){n.uniform3uiv(this.addr,t)}function W_(n,t){n.uniform4uiv(this.addr,t)}function q_(n,t,e){const i=this.cache,s=t.length,r=tl(e,s);Je(i,r)||(n.uniform1iv(this.addr,r),Qe(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=el(Em):o=wm;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function X_(n,t,e){const i=this.cache,s=t.length,r=tl(e,s);Je(i,r)||(n.uniform1iv(this.addr,r),Qe(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Rm,r[o])}function $_(n,t,e){const i=this.cache,s=t.length,r=tl(e,s);Je(i,r)||(n.uniform1iv(this.addr,r),Qe(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=el(Tm):o=Cm;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function Y_(n,t,e){const i=this.cache,s=t.length,r=tl(e,s);Je(i,r)||(n.uniform1iv(this.addr,r),Qe(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Am,r[o])}function Z_(n){switch(n){case 5126:return P_;case 35664:return I_;case 35665:return L_;case 35666:return k_;case 35674:return D_;case 35675:return N_;case 35676:return U_;case 5124:case 35670:return z_;case 35667:case 35671:return F_;case 35668:case 35672:return O_;case 35669:case 35673:return B_;case 5125:return H_;case 36294:return G_;case 36295:return V_;case 36296:return W_;case 35678:case 36198:case 36298:case 36306:case 35682:return q_;case 35679:case 36299:case 36307:return X_;case 35680:case 36300:case 36308:case 36293:return $_;case 36289:case 36303:case 36311:case 36292:return Y_}}class K_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=C_(e.type)}}class J_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Z_(e.type)}}class Q_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const Gl=/(\w+)(\])?(\[|\.)?/g;function Zf(n,t){n.seq.push(t),n.map[t.id]=t}function j_(n,t,e){const i=n.name,s=i.length;for(Gl.lastIndex=0;;){const r=Gl.exec(i),o=Gl.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Zf(e,l===void 0?new K_(a,n,t):new J_(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new Q_(a),Zf(e,h)),e=h}}}class nc{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);j_(a,c,this)}const s=[],r=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function Kf(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const ty=37297;let ey=0;function ny(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}const Jf=new he;function iy(n){Me._getMatrix(Jf,Me.workingColorSpace,n);const t=`mat3( ${Jf.elements.map(e=>e.toFixed(4))} )`;switch(Me.getTransfer(n)){case _c:return[t,"LinearTransferOETF"];case Re:return[t,"sRGBTransferOETF"];default:return ce("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Qf(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+ny(n.getShaderSource(t),a)}else return r}function sy(n,t){const e=iy(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const ry={[Rp]:"Linear",[Cp]:"Reinhard",[Pp]:"Cineon",[Ip]:"ACESFilmic",[kp]:"AgX",[Dp]:"Neutral",[Lp]:"Custom"};function oy(n,t){const e=ry[t];return e===void 0?(ce("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ha=new B;function ay(){Me.getLuminanceCoefficients(Ha);const n=Ha.x.toFixed(4),t=Ha.y.toFixed(4),e=Ha.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(po).join(`
`)}function ly(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function uy(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function po(n){return n!==""}function jf(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function t0(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const hy=/^[ \t]*#include +<([\w\d./]+)>/gm;function xh(n){return n.replace(hy,dy)}function dy(n,t){const e=pe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return xh(e)}const fy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function e0(n){return n.replace(fy,py)}function py(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function n0(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}const my={[yo]:"SHADOWMAP_TYPE_PCF",[ho]:"SHADOWMAP_TYPE_VSM"};function gy(n){return my[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const xy={[Fs]:"ENVMAP_MODE_REFRACTION"};function vy(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":xy[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const My={[Ap]:"ENVMAP_BLENDING_MULTIPLY",[h1]:"ENVMAP_BLENDING_MIX",[d1]:"ENVMAP_BLENDING_ADD"};function _y(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":My[n.combine]||"ENVMAP_BLENDING_NONE"}function yy(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=gy(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=vy(e),h=_y(e),d=cy(e),f=ly(r),p=s.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(po).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(po).join(`
`),m.length>0&&(m+=`
`)):(x=[n0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(po).join(`
`),m=[n0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==zi?"#define TONE_MAPPING":"",e.toneMapping!==zi?pe.tonemapping_pars_fragment:"",e.toneMapping!==zi?oy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",pe.colorspace_pars_fragment,sy("linearToOutputTexel",e.outputColorSpace),ay(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(po).join(`
`)),o=xh(o),o=jf(o,e),o=t0(o,e),a=xh(a),a=jf(a,e),a=t0(a,e),o=e0(o),a=e0(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===$d?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===$d?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=g+x+o,_=g+m+a,y=Kf(s,s.VERTEX_SHADER,M),w=Kf(s,s.FRAGMENT_SHADER,_);s.attachShader(p,y),s.attachShader(p,w),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(T){if(n.debug.checkShaderErrors){const R=s.getProgramInfoLog(p)||"",I=s.getShaderInfoLog(y)||"",E=s.getShaderInfoLog(w)||"",P=R.trim(),U=I.trim(),z=E.trim();let L=!0,q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(L=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,y,w);else{const G=Qf(s,y,"vertex"),W=Qf(s,w,"fragment");ye("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+P+`
`+G+`
`+W)}else P!==""?ce("WebGLProgram: Program Info Log:",P):(U===""||z==="")&&(q=!1);q&&(T.diagnostics={runnable:L,programLog:P,vertexShader:{log:U,prefix:x},fragmentShader:{log:z,prefix:m}})}s.deleteShader(y),s.deleteShader(w),v=new nc(s,p),S=uy(s,p)}let v;this.getUniforms=function(){return v===void 0&&b(this),v};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let A=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(p,ty)),A},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ey++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=w,this}let Sy=0;class by{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new wy(t),e.set(t,i)),i}}class wy{constructor(t){this.id=Sy++,this.code=t,this.usedTimes=0}}function Ey(n){return n===Os||n===xc||n===vc}function Ty(n,t,e,i,s,r){const o=new Qh,a=new by,c=new Set,l=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,S,A,T,R,I){const E=T.fog,P=R.geometry,U=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?T.environment:null,z=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,L=t.get(v.envMap||U,z),q=d[v.type];let G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&ce("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));const W=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,D=W!==void 0?W.length:0;let O=0;P.morphAttributes.position!==void 0&&(O=1),P.morphAttributes.normal!==void 0&&(O=2),P.morphAttributes.color!==void 0&&(O=3);let $,Y,K,et;if(q){const Ut=ai[q];$=Ut.vertexShader,Y=Ut.fragmentShader}else{$=v.vertexShader,Y=v.fragmentShader;const Ut=a.getVertexShaderStage(v),Bt=a.getFragmentShaderStage(v);a.update(v,Ut,Bt),K=Ut.id,et=Bt.id}const ct=n.getRenderTarget(),j=n.state.buffers.depth.getReversed(),ut=R.isInstancedMesh===!0,pt=R.isBatchedMesh===!0,dt=!!v.map,F=!!v.matcap,nt=!!L,rt=nt&&L.isPMREMTexture===!0,X=!!v.aoMap,V=!!v.lightMap,at=!!v.bumpMap&&v.wireframe===!1,J=!!v.normalMap,tt=!!v.displacementMap,ot=!!v.emissiveMap,Mt=!!v.metalnessMap,Tt=!!v.roughnessMap,Ct=v.anisotropy>0,H=v.clearcoat>0,Kt=v.diffuseRoughness>0,Wt=v.dispersion>0,ht=v.retroreflectivity>0,_t=v.iridescence>0,xt=v.sheen>0,lt=v.transmission>0,st=Ct&&!!v.anisotropyMap,k=H&&!!v.clearcoatMap,C=H&&!!v.clearcoatNormalMap,Q=H&&!!v.clearcoatRoughnessMap,mt=Kt&&!!v.diffuseRoughnessMap,ft=_t&&!!v.iridescenceMap,Et=_t&&!!v.iridescenceThicknessMap,Pt=xt&&!!v.sheenColorMap,yt=xt&&!!v.sheenRoughnessMap,bt=!!v.specularMap,Nt=!!v.specularColorMap,qt=!!v.specularIntensityMap,Z=lt&&!!v.transmissionMap,wt=lt&&!!v.thicknessMap,It=!!v.gradientMap,kt=!!v.alphaMap,zt=v.alphaTest>0,Ot=!!v.alphaHash,te=!!v.extensions;let At=zi;v.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(At=n.toneMapping);const se=rt?L.isCompressedCubeTexture?L.image[0].mipmaps:L.mipmaps:null,Zt={shaderID:q,shaderType:v.type,shaderName:v.name,vertexShader:$,fragmentShader:Y,defines:v.defines,customVertexShaderID:K,customFragmentShaderID:et,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:pt,batchingColor:pt&&R._colorsTexture!==null,instancing:ut,instancingColor:ut&&R.instanceColor!==null,instancingMorph:ut&&R.morphTexture!==null,outputColorSpace:ct===null?n.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:Me.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:dt,matcap:F,envMap:nt,envMapMode:nt&&L.mapping,envMapPMREM:rt,envMapMaxLod:rt?se.length-1:null,envMapSize:rt?se[0].width:null,aoMap:X,lightMap:V,bumpMap:at,normalMap:J,displacementMap:tt,emissiveMap:ot,normalMapObjectSpace:J&&v.normalMapType===m1,normalMapTangentSpace:J&&v.normalMapType===uh,packedNormalMap:J&&v.normalMapType===uh&&Ey(v.normalMap.format),metalnessMap:Mt,roughnessMap:Tt,anisotropy:Ct,anisotropyMap:st,clearcoat:H,clearcoatMap:k,clearcoatNormalMap:C,clearcoatRoughnessMap:Q,diffuseRoughness:Kt,diffuseRoughnessMap:mt,dispersion:Wt,retroreflection:ht,iridescence:_t,iridescenceMap:ft,iridescenceThicknessMap:Et,sheen:xt,sheenColorMap:Pt,sheenRoughnessMap:yt,specularMap:bt,specularColorMap:Nt,specularIntensityMap:qt,transmission:lt,transmissionMap:Z,thicknessMap:wt,gradientMap:It,opaque:v.transparent===!1&&v.blending===So&&v.alphaToCoverage===!1,alphaMap:kt,alphaTest:zt,alphaHash:Ot,combine:v.combine,mapUv:dt&&f(v.map.channel),aoMapUv:X&&f(v.aoMap.channel),lightMapUv:V&&f(v.lightMap.channel),bumpMapUv:at&&f(v.bumpMap.channel),normalMapUv:J&&f(v.normalMap.channel),displacementMapUv:tt&&f(v.displacementMap.channel),emissiveMapUv:ot&&f(v.emissiveMap.channel),metalnessMapUv:Mt&&f(v.metalnessMap.channel),roughnessMapUv:Tt&&f(v.roughnessMap.channel),anisotropyMapUv:st&&f(v.anisotropyMap.channel),clearcoatMapUv:k&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:C&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Q&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:mt&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:ft&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:Et&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:yt&&f(v.sheenRoughnessMap.channel),specularMapUv:bt&&f(v.specularMap.channel),specularColorMapUv:Nt&&f(v.specularColorMap.channel),specularIntensityMapUv:qt&&f(v.specularIntensityMap.channel),transmissionMapUv:Z&&f(v.transmissionMap.channel),thicknessMapUv:wt&&f(v.thicknessMap.channel),alphaMapUv:kt&&f(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(J||Ct),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!P.attributes.uv&&(dt||kt),fog:!!E,useFog:v.fog===!0,fogExp2:!!E&&E.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&J===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:j,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:D,morphTextureStride:O,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:I.filter(Ut=>Ut.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:At,decodeVideoTexture:dt&&v.map.isVideoTexture===!0&&Me.getTransfer(v.map.colorSpace)===Re,decodeVideoTextureEmissive:ot&&v.emissiveMap.isVideoTexture===!0&&Me.getTransfer(v.emissiveMap.colorSpace)===Re,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===de,flipSided:v.side===_n,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:te&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(te&&v.extensions.multiDraw===!0||pt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Zt.vertexUv1s=c.has(1),Zt.vertexUv2s=c.has(2),Zt.vertexUv3s=c.has(3),c.clear(),Zt}function x(v){const S=[];if(v.shaderID?S.push(v.shaderID):(S.push(v.customVertexShaderID),S.push(v.customFragmentShaderID)),v.defines!==void 0)for(const A in v.defines)S.push(A),S.push(v.defines[A]);return v.isRawShaderMaterial===!1&&(m(S,v),g(S,v)),S.push(v.customProgramCacheKey),S.join()}function m(v,S){v.push(S.precision),v.push(S.outputColorSpace),v.push(S.envMapMode),v.push(S.envMapPMREM),v.push(S.envMapMaxLod),v.push(S.envMapSize),v.push(S.mapUv),v.push(S.alphaMapUv),v.push(S.lightMapUv),v.push(S.aoMapUv),v.push(S.bumpMapUv),v.push(S.normalMapUv),v.push(S.displacementMapUv),v.push(S.emissiveMapUv),v.push(S.metalnessMapUv),v.push(S.roughnessMapUv),v.push(S.anisotropyMapUv),v.push(S.clearcoatMapUv),v.push(S.clearcoatNormalMapUv),v.push(S.clearcoatRoughnessMapUv),v.push(S.diffuseRoughnessMapUv),v.push(S.iridescenceMapUv),v.push(S.iridescenceThicknessMapUv),v.push(S.sheenColorMapUv),v.push(S.sheenRoughnessMapUv),v.push(S.specularMapUv),v.push(S.specularColorMapUv),v.push(S.specularIntensityMapUv),v.push(S.transmissionMapUv),v.push(S.thicknessMapUv),v.push(S.combine),v.push(S.fogExp2),v.push(S.sizeAttenuation),v.push(S.morphTargetsCount),v.push(S.numSunLights),v.push(S.numDirLights),v.push(S.numPointLights),v.push(S.numSpotLights),v.push(S.numSpotLightMaps),v.push(S.numHemiLights),v.push(S.numRectAreaLights),v.push(S.numSunLightShadows),v.push(S.numDirLightShadows),v.push(S.numPointLightShadows),v.push(S.numSpotLightShadows),v.push(S.numSpotLightShadowsWithMaps),v.push(S.numLightProbeGrids),v.push(S.shadowMapType),v.push(S.toneMapping),v.push(S.numClippingPlanes),v.push(S.numClipIntersection),v.push(S.depthPacking)}function g(v,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function M(v){const S=d[v.type];let A;if(S){const T=ai[S];A=$x.clone(T.uniforms)}else A=v.uniforms;return A}function _(v,S){let A=u.get(S);return A!==void 0?++A.usedTimes:(A=new yy(n,S,v,s),l.push(A),u.set(S,A)),A}function y(v){if(--v.usedTimes===0){const S=l.indexOf(v);l[S]=l[l.length-1],l.pop(),u.delete(v.cacheKey),v.destroy()}}function w(v){a.remove(v)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:M,acquireProgram:_,releaseProgram:y,releaseShaderCache:w,programs:l,dispose:b}}function Ay(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,c){n.get(o)[a]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Ry(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function i0(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function s0(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,x,m,g){let M=n[t];return M===void 0?(M={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},n[t]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=p,M.materialVariant=o(d),M.groupOrder=x,M.renderOrder=d.renderOrder,M.z=m,M.group=g),t++,M}function c(d,f,p,x,m,g,M){M.reversedDepth===!0&&(m=-m);const _=a(d,f,p,x,m,g);p.transmission>0?i.push(_):p.transparent===!0?s.push(_):e.push(_)}function l(d,f,p,x,m,g){const M=a(d,f,p,x,m,g);p.transmission>0?i.unshift(M):p.transparent===!0?s.unshift(M):e.unshift(M)}function u(d,f){e.length>1&&e.sort(d||Ry),i.length>1&&i.sort(f||i0),s.length>1&&s.sort(f||i0)}function h(){for(let d=t,f=n.length;d<f;d++){const p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:h,sort:u}}function Cy(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new s0,n.set(i,[o])):s>=r.length?(o=new s0,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Py(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new Yt};break;case"SpotLight":e={position:new B,direction:new B,color:new Yt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new Yt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new Yt,groundColor:new Yt};break;case"RectAreaLight":e={color:new Yt,position:new B,halfWidth:new B,halfHeight:new B};break}return n[t.id]=e,e}}}function Iy(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Ly=0;function ky(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Dy(n){const t=new Py,e=Iy(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new Ee,o=new Ee;function a(l){let u=0,h=0,d=0,f=0,p=0,x=0,m=0,g=0,M=0,_=0,y=0,w=0,b=0,v=0,S=0,A=0;l.sort(ky);for(let R=0,I=l.length;R<I;R++){const E=l[R],P=E.color,U=E.intensity,z=E.distance;let L=null;if(E.shadow&&E.shadow.map&&(E.shadow.map.texture.format===Os?L=E.shadow.map.texture:L=E.shadow.map.depthTexture||E.shadow.map.texture),E.isAmbientLight)u+=P.r*U,h+=P.g*U,d+=P.b*U;else if(E.isSunLight){const q=t.get(E);if(q.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){const G=E.shadow,W=e.get(E);W.shadowIntensity=G.intensity,W.shadowBias=G.bias,W.shadowNormalBias=G.normalBias,W.shadowRadius=G.radius,W.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[p]=W,i.sunShadowMap[p]=L;const D=G.getViewportCount();for(let O=0;O<D;O++)i.sunShadowMatrix[x+O]=G.getMatrix(O),i.sunShadowCascade[x+O]=G._cascadeData[O];x+=D,p++}i.sun[f]=q,f++}else if(E.isDirectionalLight){const q=t.get(E);if(q.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){const G=E.shadow,W=e.get(E);W.shadowIntensity=G.intensity,W.shadowBias=G.bias,W.shadowNormalBias=G.normalBias,W.shadowRadius=G.radius,W.shadowMapSize=G.mapSize,i.directionalShadow[m]=W,i.directionalShadowMap[m]=L,i.directionalShadowMatrix[m]=E.shadow.matrix,w++}i.directional[m]=q,m++}else if(E.isSpotLight){const q=t.get(E);q.position.setFromMatrixPosition(E.matrixWorld),q.color.copy(P).multiplyScalar(U),q.distance=z,q.coneCos=Math.cos(E.angle),q.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),q.decay=E.decay,i.spot[M]=q;const G=E.shadow;if(E.map&&(i.spotLightMap[S]=E.map,S++,G.updateMatrices(E),E.castShadow&&A++),i.spotLightMatrix[M]=G.matrix,E.castShadow){const W=e.get(E);W.shadowIntensity=G.intensity,W.shadowBias=G.bias,W.shadowNormalBias=G.normalBias,W.shadowRadius=G.radius,W.shadowMapSize=G.mapSize,i.spotShadow[M]=W,i.spotShadowMap[M]=L,v++}M++}else if(E.isRectAreaLight){const q=t.get(E);q.color.copy(P).multiplyScalar(U),q.halfWidth.set(E.width*.5,0,0),q.halfHeight.set(0,E.height*.5,0),i.rectArea[_]=q,_++}else if(E.isPointLight){const q=t.get(E);if(q.color.copy(E.color).multiplyScalar(E.intensity),q.distance=E.distance,q.decay=E.decay,E.castShadow){const G=E.shadow,W=e.get(E);W.shadowIntensity=G.intensity,W.shadowBias=G.bias,W.shadowNormalBias=G.normalBias,W.shadowRadius=G.radius,W.shadowMapSize=G.mapSize,W.shadowCameraNear=G.camera.near,W.shadowCameraFar=G.camera.far,i.pointShadow[g]=W,i.pointShadowMap[g]=L,i.pointShadowMatrix[g]=E.shadow.matrix,b++}i.point[g]=q,g++}else if(E.isHemisphereLight){const q=t.get(E);q.skyColor.copy(E.color).multiplyScalar(U),q.groundColor.copy(E.groundColor).multiplyScalar(U),i.hemi[y]=q,y++}}_>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Xt.LTC_FLOAT_1,i.rectAreaLTC2=Xt.LTC_FLOAT_2):(i.rectAreaLTC1=Xt.LTC_HALF_1,i.rectAreaLTC2=Xt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const T=i.hash;(T.sunLength!==f||T.directionalLength!==m||T.pointLength!==g||T.spotLength!==M||T.rectAreaLength!==_||T.hemiLength!==y||T.numSunShadows!==p||T.numDirectionalShadows!==w||T.numPointShadows!==b||T.numSpotShadows!==v||T.numSpotMaps!==S)&&(i.sun.length=f,i.directional.length=m,i.spot.length=M,i.rectArea.length=_,i.point.length=g,i.hemi.length=y,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+S-A,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=A,T.sunLength=f,T.directionalLength=m,T.pointLength=g,T.spotLength=M,T.rectAreaLength=_,T.hemiLength=y,T.numSunShadows=p,T.numDirectionalShadows=w,T.numPointShadows=b,T.numSpotShadows=v,T.numSpotMaps=S,i.version=Ly++)}function c(l,u){let h=0,d=0,f=0,p=0,x=0,m=0;const g=u.matrixWorldInverse;for(let M=0,_=l.length;M<_;M++){const y=l[M];if(y.isSunLight){const w=i.sun[h];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),h++}else if(y.isDirectionalLight){const w=i.directional[d];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),d++}else if(y.isSpotLight){const w=i.spot[p];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const w=i.rectArea[x];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),x++}else if(y.isPointLight){const w=i.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){const w=i.hemi[m];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:i}}function r0(n){const t=new Dy(n),e=[],i=[],s=[];function r(h){u.camera=h,e.length=0,i.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):e.push(h)}function a(h){i.push(h)}function c(){t.setup(e),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function l(h){t.setupView(e,h)}const u={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Ny(n){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new r0(n),t.set(s,[a])):r>=o.length?(a=new r0(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}const Uy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zy=`uniform sampler2D shadow_pass;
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
}`,Fy=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],Oy=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],o0=new Ee,so=new B,Vl=new B;function By(n,t,e){let i=new Oo;const s=new Lt,r=new Lt,o=new ke,a=new Jx,c=new Qx,l={},u=e.maxTextureSize,h={[zs]:_n,[_n]:zs,[de]:de},d=new dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Lt},radius:{value:4}},vertexShader:Uy,fragmentShader:zy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new ue;p.setAttribute("position",new pi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Rt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=yo;let g=this.type;this.render=function(b,v,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===Xg&&(ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=yo);const A=n.getRenderTarget(),T=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),I=n.state;I.setBlending(Er),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const E=g!==this.type;E&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(U=>U.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,U=b.length;P<U;P++){const z=b[P],L=z.shadow;if(L===void 0){ce("WebGLShadowMap:",z,"has no shadow.");continue}if(L.autoUpdate===!1&&L.needsUpdate===!1)continue;s.copy(L.mapSize);const q=L.getFrameExtents();s.multiply(q),r.copy(L.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/q.x),s.x=r.x*q.x,L.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/q.y),s.y=r.y*q.y,L.mapSize.y=r.y));const G=n.state.buffers.depth.getReversed();if(L.camera._reversedDepth=G,L.map===null||E===!0){if(L.map!==null&&(L.map.depthTexture!==null&&(L.map.depthTexture.dispose(),L.map.depthTexture=null),L.map.dispose()),this.type===ho){if(z.isPointLight){ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}L.map=new fi(s.x,s.y,{format:Os,type:vi,minFilter:En,magFilter:En,generateMipmaps:!1}),L.map.texture.name=z.name+".shadowMap",L.map.depthTexture=new kr(s.x,s.y,kn),L.map.depthTexture.name=z.name+".shadowMapDepth",L.map.depthTexture.format=Oi,L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=He,L.map.depthTexture.magFilter=He}else z.isPointLight?(L.map=new cd(s.x),L.map.depthTexture=new sm(s.x,xi)):(L.map=new fi(s.x,s.y),L.map.depthTexture=new kr(s.x,s.y,xi)),L.map.depthTexture.name=z.name+".shadowMap",L.map.depthTexture.format=Oi,this.type===yo?(L.map.depthTexture.compareFunction=G?Vp:Gp,L.map.depthTexture.minFilter=En,L.map.depthTexture.magFilter=En):(L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=He,L.map.depthTexture.magFilter=He);L.camera.updateProjectionMatrix()}L.map.isWebGLCubeRenderTarget!==!0&&(L.map.width!==s.x||L.map.height!==s.y)&&L.map.setSize(s.x,s.y);const W=L.map.isWebGLCubeRenderTarget?6:L.getViewportCount();z.isPointLight!==!0&&L.updateMatrices(z,S);const D=(L.camera.layers.mask&4294967294)!==0?L.camera.layers:S.layers;for(let O=0;O<W;O++){const $=L.getCamera(O);if(z.isPointLight){const Y=L.camera,K=L.matrix,et=z.distance||Y.far;et!==Y.far&&(Y.far=et,Y.updateProjectionMatrix()),so.setFromMatrixPosition(z.matrixWorld),Y.position.copy(so),Vl.copy(Y.position),Vl.add(Fy[O]),Y.up.copy(Oy[O]),Y.lookAt(Vl),Y.updateMatrixWorld(),K.makeTranslation(-so.x,-so.y,-so.z),o0.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),L._frustum.setFromProjectionMatrix(o0,Y.coordinateSystem,Y.reversedDepth)}if(L.map.isWebGLCubeRenderTarget)n.setRenderTarget(L.map,O),n.clear();else{O===0&&(n.setRenderTarget(L.map),n.clear());const Y=L.getViewport(O);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),I.viewport(o)}i=L.getFrustum(O),y(v,S,$,z,D,this.type)}L.isPointLightShadow!==!0&&this.type===ho&&M(L,S),L.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(A,T,R)};function M(b,v){const S=t.update(x);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new fi(s.x,s.y,{format:Os,type:vi}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(v,null,S,d,x,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(v,null,S,f,x,null)}function _(b,v,S,A){let T=null;const R=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(R!==void 0)T=R;else if(T=S.isPointLight===!0?c:a,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const I=T.uuid,E=v.uuid;let P=l[I];P===void 0&&(P={},l[I]=P);let U=P[E];U===void 0&&(U=T.clone(),P[E]=U,v.addEventListener("dispose",w)),T=U}if(T.visible=v.visible,T.wireframe=v.wireframe,A===ho?T.side=v.shadowSide!==null?v.shadowSide:v.side:T.side=v.shadowSide!==null?v.shadowSide:h[v.side],T.alphaMap=v.alphaMap,T.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,T.map=v.map,T.clipShadows=v.clipShadows,T.clippingPlanes=v.clippingPlanes,T.clipIntersection=v.clipIntersection,T.displacementMap=v.displacementMap,T.displacementScale=v.displacementScale,T.displacementBias=v.displacementBias,T.wireframeLinewidth=v.wireframeLinewidth,T.linewidth=v.linewidth,S.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const I=n.properties.get(T);I.light=S}return T}function y(b,v,S,A,T,R){if(b.visible===!1)return;if(b.layers.test(T)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&R===ho)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);const P=t.update(b),U=b.material;if(Array.isArray(U)){const z=P.groups;for(let L=0,q=z.length;L<q;L++){const G=z[L],W=U[G.materialIndex];if(W&&W.visible){const D=_(b,W,A,R);b.onBeforeShadow(n,b,v,S,P,D,G),n.renderBufferDirect(S,null,P,D,b,G),b.onAfterShadow(n,b,v,S,P,D,G)}}}else if(U.visible){const z=_(b,U,A,R);b.onBeforeShadow(n,b,v,S,P,z,null),n.renderBufferDirect(S,null,P,z,b,null),b.onAfterShadow(n,b,v,S,P,z,null)}}const E=b.children;for(let P=0,U=E.length;P<U;P++)y(E[P],v,S,A,T,R)}function w(b){b.target.removeEventListener("dispose",w);for(const S in l){const A=l[S],T=b.target.uuid;T in A&&(A[T].dispose(),delete A[T])}}}function Hy(n,t){function e(){let Z=!1;const wt=new ke;let It=null;const kt=new ke(0,0,0,0);return{setMask:function(zt){It!==zt&&!Z&&(n.colorMask(zt,zt,zt,zt),It=zt)},setLocked:function(zt){Z=zt},setClear:function(zt,Ot,te,At,se){se===!0&&(zt*=At,Ot*=At,te*=At),wt.set(zt,Ot,te,At),kt.equals(wt)===!1&&(n.clearColor(zt,Ot,te,At),kt.copy(wt))},reset:function(){Z=!1,It=null,kt.set(-1,0,0,0)}}}function i(){let Z=!1,wt=!1,It=null,kt=null,zt=null;return{setReversed:function(Ot){if(wt!==Ot){const te=t.get("EXT_clip_control");Ot?te.clipControlEXT(te.LOWER_LEFT_EXT,te.ZERO_TO_ONE_EXT):te.clipControlEXT(te.LOWER_LEFT_EXT,te.NEGATIVE_ONE_TO_ONE_EXT),wt=Ot;const At=zt;zt=null,this.setClear(At)}},getReversed:function(){return wt},setTest:function(Ot){Ot?j(n.DEPTH_TEST):ut(n.DEPTH_TEST)},setMask:function(Ot){It!==Ot&&!Z&&(n.depthMask(Ot),It=Ot)},setFunc:function(Ot){if(wt&&(Ot=E1[Ot]),kt!==Ot){switch(Ot){case Tu:n.depthFunc(n.NEVER);break;case Au:n.depthFunc(n.ALWAYS);break;case Ru:n.depthFunc(n.LESS);break;case ko:n.depthFunc(n.LEQUAL);break;case Cu:n.depthFunc(n.EQUAL);break;case Pu:n.depthFunc(n.GEQUAL);break;case gc:n.depthFunc(n.GREATER);break;case Iu:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}kt=Ot}},setLocked:function(Ot){Z=Ot},setClear:function(Ot){zt!==Ot&&(zt=Ot,wt&&(Ot=1-Ot),n.clearDepth(Ot))},reset:function(){Z=!1,It=null,kt=null,zt=null,wt=!1}}}function s(){let Z=!1,wt=null,It=null,kt=null,zt=null,Ot=null,te=null,At=null,se=null;return{setTest:function(Zt){Z||(Zt?j(n.STENCIL_TEST):ut(n.STENCIL_TEST))},setMask:function(Zt){wt!==Zt&&!Z&&(n.stencilMask(Zt),wt=Zt)},setFunc:function(Zt,Ut,Bt){(It!==Zt||kt!==Ut||zt!==Bt)&&(n.stencilFunc(Zt,Ut,Bt),It=Zt,kt=Ut,zt=Bt)},setOp:function(Zt,Ut,Bt){(Ot!==Zt||te!==Ut||At!==Bt)&&(n.stencilOp(Zt,Ut,Bt),Ot=Zt,te=Ut,At=Bt)},setLocked:function(Zt){Z=Zt},setClear:function(Zt){se!==Zt&&(n.clearStencil(Zt),se=Zt)},reset:function(){Z=!1,wt=null,It=null,kt=null,zt=null,Ot=null,te=null,At=null,se=null}}}const r=new e,o=new i,a=new s;let c={};const l=new WeakMap;let u={},h={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,_=null,y=null,w=null,b=null,v=null,S=new Yt(0,0,0),A=0,T=!1,R=null,I=null,E=null,P=null,U=null;const z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let L=!1,q=0;const G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(G)[1]),L=q>=1):G.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),L=q>=2);let W=null,D={};const O=n.getParameter(n.SCISSOR_BOX),$=n.getParameter(n.VIEWPORT),Y=new ke().fromArray(O),K=new ke().fromArray($);function et(Z,wt,It,kt){const zt=new Uint8Array(4),Ot=n.createTexture();n.bindTexture(Z,Ot),n.texParameteri(Z,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(Z,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let te=0;te<It;te++)Z===n.TEXTURE_3D||Z===n.TEXTURE_2D_ARRAY?n.texImage3D(wt,0,n.RGBA,1,1,kt,0,n.RGBA,n.UNSIGNED_BYTE,zt):n.texImage2D(wt+te,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,zt);return Ot}const ct={};ct[n.TEXTURE_2D]=et(n.TEXTURE_2D,n.TEXTURE_2D,1),ct[n.TEXTURE_CUBE_MAP]=et(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ct[n.TEXTURE_2D_ARRAY]=et(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ct[n.TEXTURE_3D]=et(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),j(n.DEPTH_TEST),o.setFunc(ko),J(!1),tt(Vd),j(n.CULL_FACE),V(Er);function j(Z){u[Z]!==!0&&(n.enable(Z),u[Z]=!0)}function ut(Z){u[Z]!==!1&&(n.disable(Z),u[Z]=!1)}function pt(Z,wt){return Z===n.FRAMEBUFFER?d[n.DRAW_FRAMEBUFFER]===wt&&d[n.READ_FRAMEBUFFER]===wt?!1:(n.bindFramebuffer(n.FRAMEBUFFER,wt),d[n.DRAW_FRAMEBUFFER]=wt,d[n.READ_FRAMEBUFFER]=wt,!0):d[Z]===wt?!1:(n.bindFramebuffer(Z,wt),d[Z]=wt,!0)}function dt(Z){return Z===n.FRAMEBUFFER&&(Z=n.DRAW_FRAMEBUFFER),d[Z]||null}function F(Z,wt){let It=p,kt=!1;if(Z){It=f.get(wt),It===void 0&&(It=[],f.set(wt,It));const zt=Z.textures;if(It.length!==zt.length||It[0]!==n.COLOR_ATTACHMENT0){for(let Ot=0,te=zt.length;Ot<te;Ot++)It[Ot]=n.COLOR_ATTACHMENT0+Ot;It.length=zt.length,kt=!0}}else It[0]!==n.BACK&&(It[0]=n.BACK,kt=!0);kt&&n.drawBuffers(It)}function nt(Z){return x!==Z?(n.useProgram(Z),x=Z,!0):!1}const rt={[xr]:n.FUNC_ADD,[Yg]:n.FUNC_SUBTRACT,[Zg]:n.FUNC_REVERSE_SUBTRACT};rt[Kg]=n.MIN,rt[Jg]=n.MAX;const X={[Qg]:n.ZERO,[jg]:n.ONE,[t1]:n.SRC_COLOR,[Ep]:n.SRC_ALPHA,[o1]:n.SRC_ALPHA_SATURATE,[s1]:n.DST_COLOR,[n1]:n.DST_ALPHA,[e1]:n.ONE_MINUS_SRC_COLOR,[Tp]:n.ONE_MINUS_SRC_ALPHA,[r1]:n.ONE_MINUS_DST_COLOR,[i1]:n.ONE_MINUS_DST_ALPHA,[a1]:n.CONSTANT_COLOR,[c1]:n.ONE_MINUS_CONSTANT_COLOR,[l1]:n.CONSTANT_ALPHA,[u1]:n.ONE_MINUS_CONSTANT_ALPHA};function V(Z,wt,It,kt,zt,Ot,te,At,se,Zt){if(Z===Er){m===!0&&(ut(n.BLEND),m=!1);return}if(m===!1&&(j(n.BLEND),m=!0),Z!==$g){if(Z!==g||Zt!==T){if((M!==xr||w!==xr)&&(n.blendEquation(n.FUNC_ADD),M=xr,w=xr),Zt)switch(Z){case So:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Lo:n.blendFunc(n.ONE,n.ONE);break;case Wd:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case qd:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ye("WebGLState: Invalid blending: ",Z);break}else switch(Z){case So:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Lo:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Wd:ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case qd:ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ye("WebGLState: Invalid blending: ",Z);break}_=null,y=null,b=null,v=null,S.set(0,0,0),A=0,g=Z,T=Zt}return}zt=zt||wt,Ot=Ot||It,te=te||kt,(wt!==M||zt!==w)&&(n.blendEquationSeparate(rt[wt],rt[zt]),M=wt,w=zt),(It!==_||kt!==y||Ot!==b||te!==v)&&(n.blendFuncSeparate(X[It],X[kt],X[Ot],X[te]),_=It,y=kt,b=Ot,v=te),(At.equals(S)===!1||se!==A)&&(n.blendColor(At.r,At.g,At.b,se),S.copy(At),A=se),g=Z,T=!1}function at(Z,wt){Z.side===de?ut(n.CULL_FACE):j(n.CULL_FACE);let It=Z.side===_n;wt&&(It=!It),J(It),Z.blending===So&&Z.transparent===!1?V(Er):V(Z.blending,Z.blendEquation,Z.blendSrc,Z.blendDst,Z.blendEquationAlpha,Z.blendSrcAlpha,Z.blendDstAlpha,Z.blendColor,Z.blendAlpha,Z.premultipliedAlpha),o.setFunc(Z.depthFunc),o.setTest(Z.depthTest),o.setMask(Z.depthWrite),r.setMask(Z.colorWrite);const kt=Z.stencilWrite;a.setTest(kt),kt&&(a.setMask(Z.stencilWriteMask),a.setFunc(Z.stencilFunc,Z.stencilRef,Z.stencilFuncMask),a.setOp(Z.stencilFail,Z.stencilZFail,Z.stencilZPass)),Mt(Z.polygonOffset,Z.polygonOffsetFactor,Z.polygonOffsetUnits),Z.alphaToCoverage===!0?j(n.SAMPLE_ALPHA_TO_COVERAGE):ut(n.SAMPLE_ALPHA_TO_COVERAGE)}function J(Z){R!==Z&&(Z?n.frontFace(n.CW):n.frontFace(n.CCW),R=Z)}function tt(Z){Z!==Wg?(j(n.CULL_FACE),Z!==I&&(Z===Vd?n.cullFace(n.BACK):Z===qg?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ut(n.CULL_FACE),I=Z}function ot(Z){Z!==E&&(L&&n.lineWidth(Z),E=Z)}function Mt(Z,wt,It){Z?(j(n.POLYGON_OFFSET_FILL),(P!==wt||U!==It)&&(P=wt,U=It,o.getReversed()&&(wt=-wt,It=-It),n.polygonOffset(wt,It))):ut(n.POLYGON_OFFSET_FILL)}function Tt(Z){Z?j(n.SCISSOR_TEST):ut(n.SCISSOR_TEST)}function Ct(Z){Z===void 0&&(Z=n.TEXTURE0+z-1),W!==Z&&(n.activeTexture(Z),W=Z)}function H(Z,wt,It){It===void 0&&(W===null?It=n.TEXTURE0+z-1:It=W);let kt=D[It];kt===void 0&&(kt={type:void 0,texture:void 0},D[It]=kt),(kt.type!==Z||kt.texture!==wt)&&(W!==It&&(n.activeTexture(It),W=It),n.bindTexture(Z,wt||ct[Z]),kt.type=Z,kt.texture=wt)}function Kt(){const Z=D[W];Z!==void 0&&Z.type!==void 0&&(n.bindTexture(Z.type,null),Z.type=void 0,Z.texture=void 0)}function Wt(){try{n.compressedTexImage2D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function ht(){try{n.compressedTexImage3D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function _t(){try{n.texSubImage2D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function xt(){try{n.texSubImage3D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function lt(){try{n.compressedTexSubImage2D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function st(){try{n.compressedTexSubImage3D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function k(){try{n.texStorage2D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function C(){try{n.texStorage3D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function Q(){try{n.texImage2D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function mt(){try{n.texImage3D(...arguments)}catch(Z){ye("WebGLState:",Z)}}function ft(Z){return h[Z]!==void 0?h[Z]:n.getParameter(Z)}function Et(Z,wt){h[Z]!==wt&&(n.pixelStorei(Z,wt),h[Z]=wt)}function Pt(Z){Y.equals(Z)===!1&&(n.scissor(Z.x,Z.y,Z.z,Z.w),Y.copy(Z))}function yt(Z){K.equals(Z)===!1&&(n.viewport(Z.x,Z.y,Z.z,Z.w),K.copy(Z))}function bt(Z,wt){let It=l.get(wt);It===void 0&&(It=new WeakMap,l.set(wt,It));let kt=It.get(Z);kt===void 0&&(kt=n.getUniformBlockIndex(wt,Z.name),n.uniformBlockBinding(wt,kt,kt),It.set(Z,kt))}function Nt(Z,wt,It){const zt=l.get(wt).get(Z);c[zt]!==It&&(n.bindBufferBase(n.UNIFORM_BUFFER,zt,It),c[zt]=It)}function qt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},h={},W=null,D={},d={},c={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,_=null,y=null,w=null,b=null,v=null,S=new Yt(0,0,0),A=0,T=!1,R=null,I=null,E=null,P=null,U=null,Y.set(0,0,n.canvas.width,n.canvas.height),K.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:j,disable:ut,bindFramebuffer:pt,getBoundFramebuffer:dt,drawBuffers:F,useProgram:nt,setBlending:V,setMaterial:at,setFlipSided:J,setCullFace:tt,setLineWidth:ot,setPolygonOffset:Mt,setScissorTest:Tt,activeTexture:Ct,bindTexture:H,unbindTexture:Kt,compressedTexImage2D:Wt,compressedTexImage3D:ht,texImage2D:Q,texImage3D:mt,pixelStorei:Et,getParameter:ft,updateUBOMapping:bt,uniformBlockBinding:Nt,texStorage2D:k,texStorage3D:C,texSubImage2D:_t,texSubImage3D:xt,compressedTexSubImage2D:lt,compressedTexSubImage3D:st,scissor:Pt,viewport:yt,reset:qt}}function Gy(n,t,e,i,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Lt,u=new WeakMap,h=new Set;let d;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(k=>p.delete(k));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(k,C){return m?new OffscreenCanvas(k,C):yc("canvas")}function M(k,C,Q){let mt=1;const ft=st(k);if((ft.width>Q||ft.height>Q)&&(mt=Q/Math.max(ft.width,ft.height)),mt<1)if(typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&k instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&k instanceof ImageBitmap||typeof VideoFrame<"u"&&k instanceof VideoFrame){const Et=Math.floor(mt*ft.width),Pt=Math.floor(mt*ft.height);d===void 0&&(d=g(Et,Pt));const yt=C?g(Et,Pt):d;return yt.width=Et,yt.height=Pt,yt.getContext("2d").drawImage(k,0,0,Et,Pt),ce("WebGLRenderer: Texture has been resized from ("+ft.width+"x"+ft.height+") to ("+Et+"x"+Pt+")."),yt}else return"data"in k&&ce("WebGLRenderer: Image in DataTexture is too big ("+ft.width+"x"+ft.height+")."),k;return k}function _(k){return k.type===kn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:k.generateMipmaps}function y(k){n.generateMipmap(k)}function w(k){return k.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:k.isWebGL3DRenderTarget?n.TEXTURE_3D:k.isWebGLArrayRenderTarget||k.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(k,C,Q,mt,ft,Et=!1){if(k!==null){if(n[k]!==void 0)return n[k];ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+k+"'")}let Pt;mt&&(Pt=t.get("EXT_texture_norm16"),Pt||ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let yt=C;if(C===n.RED&&(Q===n.FLOAT&&(yt=n.R32F),Q===n.HALF_FLOAT&&(yt=n.R16F),Q===n.UNSIGNED_BYTE&&(yt=n.R8),Q===n.UNSIGNED_SHORT&&Pt&&(yt=Pt.R16_EXT),Q===n.SHORT&&Pt&&(yt=Pt.R16_SNORM_EXT)),C===n.RED_INTEGER&&(Q===n.UNSIGNED_BYTE&&(yt=n.R8UI),Q===n.UNSIGNED_SHORT&&(yt=n.R16UI),Q===n.UNSIGNED_INT&&(yt=n.R32UI),Q===n.BYTE&&(yt=n.R8I),Q===n.SHORT&&(yt=n.R16I),Q===n.INT&&(yt=n.R32I)),C===n.RG&&(Q===n.FLOAT&&(yt=n.RG32F),Q===n.HALF_FLOAT&&(yt=n.RG16F),Q===n.UNSIGNED_BYTE&&(yt=n.RG8),Q===n.UNSIGNED_SHORT&&Pt&&(yt=Pt.RG16_EXT),Q===n.SHORT&&Pt&&(yt=Pt.RG16_SNORM_EXT)),C===n.RG_INTEGER&&(Q===n.UNSIGNED_BYTE&&(yt=n.RG8UI),Q===n.UNSIGNED_SHORT&&(yt=n.RG16UI),Q===n.UNSIGNED_INT&&(yt=n.RG32UI),Q===n.BYTE&&(yt=n.RG8I),Q===n.SHORT&&(yt=n.RG16I),Q===n.INT&&(yt=n.RG32I)),C===n.RGB_INTEGER&&(Q===n.UNSIGNED_BYTE&&(yt=n.RGB8UI),Q===n.UNSIGNED_SHORT&&(yt=n.RGB16UI),Q===n.UNSIGNED_INT&&(yt=n.RGB32UI),Q===n.BYTE&&(yt=n.RGB8I),Q===n.SHORT&&(yt=n.RGB16I),Q===n.INT&&(yt=n.RGB32I)),C===n.RGBA_INTEGER&&(Q===n.UNSIGNED_BYTE&&(yt=n.RGBA8UI),Q===n.UNSIGNED_SHORT&&(yt=n.RGBA16UI),Q===n.UNSIGNED_INT&&(yt=n.RGBA32UI),Q===n.BYTE&&(yt=n.RGBA8I),Q===n.SHORT&&(yt=n.RGBA16I),Q===n.INT&&(yt=n.RGBA32I)),C===n.RGB&&(Q===n.UNSIGNED_SHORT&&Pt&&(yt=Pt.RGB16_EXT),Q===n.SHORT&&Pt&&(yt=Pt.RGB16_SNORM_EXT),Q===n.UNSIGNED_INT_5_9_9_9_REV&&(yt=n.RGB9_E5),Q===n.UNSIGNED_INT_10F_11F_11F_REV&&(yt=n.R11F_G11F_B10F)),C===n.RGBA){const bt=Et?_c:Me.getTransfer(ft);Q===n.FLOAT&&(yt=n.RGBA32F),Q===n.HALF_FLOAT&&(yt=n.RGBA16F),Q===n.UNSIGNED_BYTE&&(yt=bt===Re?n.SRGB8_ALPHA8:n.RGBA8),Q===n.UNSIGNED_SHORT&&Pt&&(yt=Pt.RGBA16_EXT),Q===n.SHORT&&Pt&&(yt=Pt.RGBA16_SNORM_EXT),Q===n.UNSIGNED_SHORT_4_4_4_4&&(yt=n.RGBA4),Q===n.UNSIGNED_SHORT_5_5_5_1&&(yt=n.RGB5_A1)}return(yt===n.R16F||yt===n.R32F||yt===n.RG16F||yt===n.RG32F||yt===n.RGBA16F||yt===n.RGBA32F)&&t.get("EXT_color_buffer_float"),yt}function v(k,C){let Q;return k?C===null||C===xi||C===Ir?Q=n.DEPTH24_STENCIL8:C===kn?Q=n.DEPTH32F_STENCIL8:C===Do&&(Q=n.DEPTH24_STENCIL8,ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===xi||C===Ir?Q=n.DEPTH_COMPONENT24:C===kn?Q=n.DEPTH_COMPONENT32F:C===Do&&(Q=n.DEPTH_COMPONENT16),Q}function S(k,C){return _(k)===!0||k.isFramebufferTexture&&k.minFilter!==He&&k.minFilter!==En?Math.log2(Math.max(C.width,C.height))+1:k.mipmaps.length>0?k.mipmaps.length:k.isCompressedTexture&&Array.isArray(k.image)?C.mipmaps.length:1}function A(k){const C=new WeakRef(k);i.get(k).__ref=C,p.add(C),x.register(k,C,C)}function T(k){const C=i.get(k).__ref;C!==void 0&&(p.delete(C),x.unregister(C))}function R(k){E(k.target)}function I(k){P(k.target)}function E(k){k.removeEventListener("dispose",R),T(k),z(k),k.isVideoTexture&&u.delete(k),k.isHTMLTexture&&h.delete(k)}function P(k){k.removeEventListener("dispose",I),T(k),q(k)}function U(){for(const k of p){const C=k.deref();C!==void 0&&(C.isRenderTarget===!0?P(C):E(C))}p.clear(),h.clear()}function z(k){const C=i.get(k);if(C.__webglInit===void 0)return;const Q=k.source,mt=f.get(Q);if(mt){const ft=mt[C.__cacheKey];ft.usedTimes--,ft.usedTimes===0&&L(k),Object.keys(mt).length===0&&f.delete(Q)}i.remove(k)}function L(k){const C=i.get(k);n.deleteTexture(C.__webglTexture);const Q=k.source,mt=f.get(Q);delete mt[C.__cacheKey],o.memory.textures--}function q(k){const C=i.get(k);C.__depthDisposeCallback&&C.__depthDisposeCallback();const Q=k.depthTexture;if(Q&&Q.renderTarget===k&&E(Q),k.isWebGLCubeRenderTarget)for(let ft=0;ft<6;ft++){if(Array.isArray(C.__webglFramebuffer[ft]))for(let Et=0;Et<C.__webglFramebuffer[ft].length;Et++)n.deleteFramebuffer(C.__webglFramebuffer[ft][Et]);else n.deleteFramebuffer(C.__webglFramebuffer[ft]);C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer[ft])}else{if(Array.isArray(C.__webglFramebuffer))for(let ft=0;ft<C.__webglFramebuffer.length;ft++)n.deleteFramebuffer(C.__webglFramebuffer[ft]);else n.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&n.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let ft=0;ft<C.__webglColorRenderbuffer.length;ft++)C.__webglColorRenderbuffer[ft]&&n.deleteRenderbuffer(C.__webglColorRenderbuffer[ft]);C.__webglDepthRenderbuffer&&n.deleteRenderbuffer(C.__webglDepthRenderbuffer)}const mt=k.textures;for(let ft=0,Et=mt.length;ft<Et;ft++){const Pt=i.get(mt[ft]);Pt.__webglTexture&&(n.deleteTexture(Pt.__webglTexture),o.memory.textures--),i.remove(mt[ft])}i.remove(k)}let G=0;function W(){G=0}function D(){return G}function O(k){G=k}function $(){const k=G;return k>=s.maxTextures&&ce("WebGLTextures: Trying to use "+(k+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,k}function Y(k){const C=[];return C.push(k.wrapS),C.push(k.wrapT),C.push(k.wrapR||0),C.push(k.magFilter),C.push(k.minFilter),C.push(k.anisotropy),C.push(k.internalFormat),C.push(k.format),C.push(k.type),C.push(k.generateMipmaps),C.push(k.mipmapsAutoUpdate),C.push(k.premultiplyAlpha),C.push(k.flipY),C.push(k.unpackAlignment),C.push(k.colorSpace),C.join()}function K(k,C){const Q=i.get(k);if(k.isVideoTexture&&xt(k),k.isRenderTargetTexture===!1&&k.isExternalTexture!==!0&&k.version>0&&Q.__version!==k.version){const mt=k.image;if(mt===null)ce("WebGLRenderer: Texture marked for update but no image data found.");else if(mt.complete===!1)ce("WebGLRenderer: Texture marked for update but image is incomplete");else{V(Q,k,C);return}}else k.isExternalTexture&&(Q.__webglTexture=k.sourceTexture?k.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,Q.__webglTexture,n.TEXTURE0+C)}function et(k,C){const Q=i.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&Q.__version!==k.version){V(Q,k,C);return}else k.isExternalTexture&&(Q.__webglTexture=k.sourceTexture?k.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,Q.__webglTexture,n.TEXTURE0+C)}function ct(k,C){const Q=i.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&Q.__version!==k.version){V(Q,k,C);return}e.bindTexture(n.TEXTURE_3D,Q.__webglTexture,n.TEXTURE0+C)}function j(k,C){const Q=i.get(k);if(k.version>0&&Q.__version!==k.version){at(Q,k,C);return}e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture,n.TEXTURE0+C)}const ut={[Lu]:n.REPEAT,[Di]:n.CLAMP_TO_EDGE,[ku]:n.MIRRORED_REPEAT},pt={[He]:n.NEAREST,[dl]:n.NEAREST_MIPMAP_NEAREST,[Xd]:n.NEAREST_MIPMAP_LINEAR,[En]:n.LINEAR,[f1]:n.LINEAR_MIPMAP_NEAREST,[Pr]:n.LINEAR_MIPMAP_LINEAR},dt={[x1]:n.NEVER,[Wp]:n.ALWAYS,[v1]:n.LESS,[Gp]:n.LEQUAL,[M1]:n.EQUAL,[Vp]:n.GEQUAL,[_1]:n.GREATER,[y1]:n.NOTEQUAL};function F(k,C){let Q=C.magFilter,mt=C.minFilter;if(C.type===kn&&C.format!==Oi&&C.format!==Li&&t.has("OES_texture_float_linear")===!1&&((Q!==He||mt!==He&&mt!==dl)&&Ni("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),Q=He,mt=mt!==He&&mt!==En&&C.mipmaps.length>0?dl:He),n.texParameteri(k,n.TEXTURE_WRAP_S,ut[C.wrapS]),n.texParameteri(k,n.TEXTURE_WRAP_T,ut[C.wrapT]),(k===n.TEXTURE_3D||k===n.TEXTURE_2D_ARRAY)&&n.texParameteri(k,n.TEXTURE_WRAP_R,ut[C.wrapR]),n.texParameteri(k,n.TEXTURE_MAG_FILTER,pt[Q]),n.texParameteri(k,n.TEXTURE_MIN_FILTER,pt[mt]),C.compareFunction&&(n.texParameteri(k,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(k,n.TEXTURE_COMPARE_FUNC,dt[C.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===He||C.minFilter!==Xd&&C.minFilter!==Pr||C.type===kn&&t.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){const ft=t.get("EXT_texture_filter_anisotropic");n.texParameterf(k,ft.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function nt(k,C){let Q=!1;k.__webglInit===void 0&&(k.__webglInit=!0,C.addEventListener("dispose",R),A(C));const mt=C.source;let ft=f.get(mt);ft===void 0&&(ft={},f.set(mt,ft));const Et=Y(C);if(Et!==k.__cacheKey){ft[Et]===void 0&&(ft[Et]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,Q=!0),ft[Et].usedTimes++;const Pt=ft[k.__cacheKey];Pt!==void 0&&(ft[k.__cacheKey].usedTimes--,Pt.usedTimes===0&&L(C)),k.__cacheKey=Et,k.__webglTexture=ft[Et].texture}return Q}function rt(k,C,Q){return Math.floor(Math.floor(k/Q)/C)}function X(k,C,Q,mt){const Et=k.updateRanges;if(Et.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,C.width,C.height,Q,mt,C.data);else{Et.sort((qt,Z)=>qt.start-Z.start);let Pt=0;for(let qt=1;qt<Et.length;qt++){const Z=Et[Pt],wt=Et[qt],It=Z.start+Z.count,kt=rt(wt.start,C.width,4),zt=rt(Z.start,C.width,4);wt.start<=It+1&&kt===zt&&rt(wt.start+wt.count-1,C.width,4)===kt?Z.count=Math.max(Z.count,wt.start+wt.count-Z.start):(++Pt,Et[Pt]=wt)}Et.length=Pt+1;const yt=e.getParameter(n.UNPACK_ROW_LENGTH),bt=e.getParameter(n.UNPACK_SKIP_PIXELS),Nt=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,C.width);for(let qt=0,Z=Et.length;qt<Z;qt++){const wt=Et[qt],It=Math.floor(wt.start/4),kt=Math.ceil(wt.count/4),zt=It%C.width,Ot=Math.floor(It/C.width),te=kt,At=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,zt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Ot),e.texSubImage2D(n.TEXTURE_2D,0,zt,Ot,te,At,Q,mt,C.data)}k.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,yt),e.pixelStorei(n.UNPACK_SKIP_PIXELS,bt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Nt)}}function V(k,C,Q){let mt=n.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(mt=n.TEXTURE_2D_ARRAY),C.isData3DTexture&&(mt=n.TEXTURE_3D);const ft=nt(k,C),Et=C.source;e.bindTexture(mt,k.__webglTexture,n.TEXTURE0+Q);const Pt=i.get(Et);if(Et.version!==Pt.__version||ft===!0){if(e.activeTexture(n.TEXTURE0+Q),(typeof ImageBitmap<"u"&&C.image instanceof ImageBitmap)===!1){const At=Me.getPrimaries(Me.workingColorSpace),se=C.colorSpace===is?null:Me.getPrimaries(C.colorSpace),Zt=C.colorSpace===is||At===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Zt)}e.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment);let bt=M(C.image,!1,s.maxTextureSize);bt=lt(C,bt);const Nt=r.convert(C.format,C.colorSpace),qt=r.convert(C.type);let Z=b(C.internalFormat,Nt,qt,C.normalized,C.colorSpace,C.isVideoTexture);F(mt,C);let wt;const It=C.mipmaps,kt=C.isVideoTexture!==!0,zt=Pt.__version===void 0||ft===!0,Ot=Et.dataReady,te=S(C,bt);if(C.isDepthTexture)Z=v(C.format===Li,C.type),zt&&(kt?e.texStorage2D(n.TEXTURE_2D,1,Z,bt.width,bt.height):e.texImage2D(n.TEXTURE_2D,0,Z,bt.width,bt.height,0,Nt,qt,null));else if(C.isDataTexture)if(It.length>0){kt&&zt&&e.texStorage2D(n.TEXTURE_2D,te,Z,It[0].width,It[0].height);for(let At=0,se=It.length;At<se;At++)wt=It[At],kt?Ot&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,wt.width,wt.height,Nt,qt,wt.data):e.texImage2D(n.TEXTURE_2D,At,Z,wt.width,wt.height,0,Nt,qt,wt.data);C.generateMipmaps=!1}else kt?(zt&&e.texStorage2D(n.TEXTURE_2D,te,Z,bt.width,bt.height),Ot&&X(C,bt,Nt,qt)):e.texImage2D(n.TEXTURE_2D,0,Z,bt.width,bt.height,0,Nt,qt,bt.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){kt&&zt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,te,Z,It[0].width,It[0].height,bt.depth);for(let At=0,se=It.length;At<se;At++)if(wt=It[At],C.format!==ci)if(Nt!==null)if(kt){if(Ot)if(C.layerUpdates.size>0){const Zt=Of(wt.width,wt.height,C.format,C.type);for(const Ut of C.layerUpdates){const Bt=wt.data.subarray(Ut*Zt/wt.data.BYTES_PER_ELEMENT,(Ut+1)*Zt/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,Ut,wt.width,wt.height,1,Nt,Bt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,0,wt.width,wt.height,bt.depth,Nt,wt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,At,Z,wt.width,wt.height,bt.depth,0,wt.data,0,0);else ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?Ot&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,At,0,0,0,wt.width,wt.height,bt.depth,Nt,qt,wt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,At,Z,wt.width,wt.height,bt.depth,0,Nt,qt,wt.data);C.layerUpdates.size>0&&C.clearLayerUpdates()}else{kt&&zt&&e.texStorage2D(n.TEXTURE_2D,te,Z,It[0].width,It[0].height);for(let At=0,se=It.length;At<se;At++)wt=It[At],C.format!==ci?Nt!==null?kt?Ot&&e.compressedTexSubImage2D(n.TEXTURE_2D,At,0,0,wt.width,wt.height,Nt,wt.data):e.compressedTexImage2D(n.TEXTURE_2D,At,Z,wt.width,wt.height,0,wt.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?Ot&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,wt.width,wt.height,Nt,qt,wt.data):e.texImage2D(n.TEXTURE_2D,At,Z,wt.width,wt.height,0,Nt,qt,wt.data)}else if(C.isDataArrayTexture)if(kt){if(zt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,te,Z,bt.width,bt.height,bt.depth),Ot)if(C.layerUpdates.size>0){const At=Of(bt.width,bt.height,C.format,C.type);for(const se of C.layerUpdates){const Zt=bt.data.subarray(se*At/bt.data.BYTES_PER_ELEMENT,(se+1)*At/bt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,se,bt.width,bt.height,1,Nt,qt,Zt)}C.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,bt.width,bt.height,bt.depth,Nt,qt,bt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Z,bt.width,bt.height,bt.depth,0,Nt,qt,bt.data);else if(C.isData3DTexture)kt?(zt&&e.texStorage3D(n.TEXTURE_3D,te,Z,bt.width,bt.height,bt.depth),Ot&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,bt.width,bt.height,bt.depth,Nt,qt,bt.data)):e.texImage3D(n.TEXTURE_3D,0,Z,bt.width,bt.height,bt.depth,0,Nt,qt,bt.data);else if(C.isFramebufferTexture){if(zt)if(kt)e.texStorage2D(n.TEXTURE_2D,te,Z,bt.width,bt.height);else{let At=bt.width,se=bt.height;for(let Zt=0;Zt<te;Zt++)e.texImage2D(n.TEXTURE_2D,Zt,Z,At,se,0,Nt,qt,null),At>>=1,se>>=1}}else if(C.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const At=n.canvas;if(At.getAttribute("content")!=="drawable"&&At.setAttribute("content","drawable"),bt.hasAttribute("drawable")||bt.setAttribute("drawable",""),bt.parentNode!==At){At.appendChild(bt),h.add(C),At.onpaint=Bt=>{const ge=Bt.changedElements;for(const en of h)ge.includes(en.image)&&(en.needsUpdate=!0)},At.requestPaint();return}let se;try{se=At.getElementImageDefaultSize(bt)}catch(Bt){if(Bt.name!=="InvalidStateError")throw Bt;At.requestPaint();return}const Zt=Math.ceil(se.width),Ut=Math.ceil(se.height);if(Zt===0||Ut===0)return;(zt||k.__width!==Zt||k.__height!==Ut)&&(e.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Zt,Ut,0,n.RGBA,n.UNSIGNED_BYTE,null),k.__width=Zt,k.__height=Ut),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,bt,{width:Zt,height:Ut}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(It.length>0){if(kt&&zt){const At=st(It[0]);e.texStorage2D(n.TEXTURE_2D,te,Z,At.width,At.height)}for(let At=0,se=It.length;At<se;At++)wt=It[At],kt?Ot&&e.texSubImage2D(n.TEXTURE_2D,At,0,0,Nt,qt,wt):e.texImage2D(n.TEXTURE_2D,At,Z,Nt,qt,wt);C.generateMipmaps=!1}else if(kt){if(zt){const At=st(bt);e.texStorage2D(n.TEXTURE_2D,te,Z,At.width,At.height)}Ot&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,Nt,qt,bt)}else e.texImage2D(n.TEXTURE_2D,0,Z,Nt,qt,bt);_(C)&&C.mipmapsAutoUpdate===!0&&y(mt),Pt.__version=Et.version,C.onUpdate&&C.onUpdate(C)}k.__version=C.version}function at(k,C,Q){if(C.image.length!==6)return;const mt=nt(k,C),ft=C.source;e.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+Q);const Et=i.get(ft);if(ft.version!==Et.__version||mt===!0){e.activeTexture(n.TEXTURE0+Q);const Pt=Me.getPrimaries(Me.workingColorSpace),yt=C.colorSpace===is?null:Me.getPrimaries(C.colorSpace),bt=C.colorSpace===is||Pt===yt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Nt=C.isCompressedTexture||C.image[0].isCompressedTexture,qt=C.image[0]&&C.image[0].isDataTexture,Z=[];for(let Ut=0;Ut<6;Ut++)!Nt&&!qt?Z[Ut]=M(C.image[Ut],!0,s.maxCubemapSize):Z[Ut]=qt?C.image[Ut].image:C.image[Ut],Z[Ut]=lt(C,Z[Ut]);const wt=Z[0],It=r.convert(C.format,C.colorSpace),kt=r.convert(C.type);let zt=b(C.internalFormat,It,kt,C.normalized,C.colorSpace);const Ot=C.isVideoTexture!==!0,te=Et.__version===void 0||mt===!0,At=ft.dataReady;let se=S(C,wt);F(n.TEXTURE_CUBE_MAP,C);let Zt;if(C.isDepthTexture){if(zt=v(C.format===Li,C.type),te)if(Ot)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,zt,wt.width,wt.height);else for(let Ut=0;Ut<6;Ut++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,0,zt,wt.width,wt.height,0,It,kt,null)}else if(Nt){Ot&&te&&e.texStorage2D(n.TEXTURE_CUBE_MAP,se,zt,wt.width,wt.height);for(let Ut=0;Ut<6;Ut++){Zt=Z[Ut].mipmaps;for(let Bt=0;Bt<Zt.length;Bt++){const ge=Zt[Bt];C.format!==ci?It!==null?Ot?At&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt,0,0,ge.width,ge.height,It,ge.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt,zt,ge.width,ge.height,0,ge.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ot?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt,0,0,ge.width,ge.height,It,kt,ge.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt,zt,ge.width,ge.height,0,It,kt,ge.data)}}}else{if(Zt=C.mipmaps,Ot&&te){Zt.length>0&&se++;const Ut=st(Z[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,se,zt,Ut.width,Ut.height)}for(let Ut=0;Ut<6;Ut++)if(qt){Ot?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,0,0,0,Z[Ut].width,Z[Ut].height,It,kt,Z[Ut].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,0,zt,Z[Ut].width,Z[Ut].height,0,It,kt,Z[Ut].data);for(let Bt=0;Bt<Zt.length;Bt++){const en=Zt[Bt].image[Ut].image;Ot?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt+1,0,0,en.width,en.height,It,kt,en.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt+1,zt,en.width,en.height,0,It,kt,en.data)}}else{Ot?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,0,0,0,It,kt,Z[Ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,0,zt,It,kt,Z[Ut]);for(let Bt=0;Bt<Zt.length;Bt++){const ge=Zt[Bt];Ot?At&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt+1,0,0,It,kt,ge.image[Ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ut,Bt+1,zt,It,kt,ge.image[Ut])}}}_(C)&&C.mipmapsAutoUpdate===!0&&y(n.TEXTURE_CUBE_MAP),Et.__version=ft.version,C.onUpdate&&C.onUpdate(C)}k.__version=C.version}function J(k,C,Q,mt,ft,Et){const Pt=r.convert(Q.format,Q.colorSpace),yt=r.convert(Q.type),bt=b(Q.internalFormat,Pt,yt,Q.normalized,Q.colorSpace),Nt=i.get(C),qt=i.get(Q);if(qt.__renderTarget=C,!Nt.__hasExternalTextures){const Z=Math.max(1,C.width>>Et),wt=Math.max(1,C.height>>Et);ft===n.TEXTURE_3D||ft===n.TEXTURE_2D_ARRAY?e.texImage3D(ft,Et,bt,Z,wt,C.depth,0,Pt,yt,null):e.texImage2D(ft,Et,bt,Z,wt,0,Pt,yt,null)}e.bindFramebuffer(n.FRAMEBUFFER,k),_t(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,mt,ft,qt.__webglTexture,0,ht(C)):(ft===n.TEXTURE_2D||ft>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ft<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,mt,ft,qt.__webglTexture,Et),e.bindFramebuffer(n.FRAMEBUFFER,null)}function tt(k,C,Q){if(n.bindRenderbuffer(n.RENDERBUFFER,k),C.depthBuffer){const mt=C.depthTexture,ft=mt&&mt.isDepthTexture?mt.type:null,Et=v(C.stencilBuffer,ft),Pt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;_t(C)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ht(C),Et,C.width,C.height):Q?n.renderbufferStorageMultisample(n.RENDERBUFFER,ht(C),Et,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,Et,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Pt,n.RENDERBUFFER,k)}else{const mt=C.textures;for(let ft=0;ft<mt.length;ft++){const Et=mt[ft],Pt=r.convert(Et.format,Et.colorSpace),yt=r.convert(Et.type),bt=b(Et.internalFormat,Pt,yt,Et.normalized,Et.colorSpace);_t(C)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ht(C),bt,C.width,C.height):Q?n.renderbufferStorageMultisample(n.RENDERBUFFER,ht(C),bt,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,bt,C.width,C.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ot(k,C,Q){const mt=C.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,k),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const ft=i.get(C.depthTexture);ft.__renderTarget=C;const Et=mt?C.depthTexture.image[0]:C.depthTexture.image;(!ft.__webglTexture||Et.width!==C.width||Et.height!==C.height)&&(Et.width=C.width,Et.height=C.height,C.depthTexture.needsUpdate=!0),mt?j(C.depthTexture,0):K(C.depthTexture,0);const Pt=ft.__webglTexture,yt=ht(C),bt=mt?n.TEXTURE_CUBE_MAP_POSITIVE_X+Q:n.TEXTURE_2D,Nt=C.depthTexture.format===Li?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(C.depthTexture.format===Oi)_t(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Nt,bt,Pt,0,yt):n.framebufferTexture2D(n.FRAMEBUFFER,Nt,bt,Pt,0);else if(C.depthTexture.format===Li)_t(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Nt,bt,Pt,0,yt):n.framebufferTexture2D(n.FRAMEBUFFER,Nt,bt,Pt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mt(k){const C=i.get(k),Q=k.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==k.depthTexture){const mt=k.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),mt){const ft=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,mt.removeEventListener("dispose",ft)};mt.addEventListener("dispose",ft),C.__depthDisposeCallback=ft}C.__boundDepthTexture=mt}if(k.depthTexture&&!C.__autoAllocateDepthBuffer)if(Q)for(let mt=0;mt<6;mt++)ot(C.__webglFramebuffer[mt],k,mt);else k.texture.mipmaps.length>0?ot(C.__webglFramebuffer[0],k,0):ot(C.__webglFramebuffer,k,0);else if(Q){C.__webglDepthbuffer=[];for(let mt=0;mt<6;mt++)if(e.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[mt]),C.__webglDepthbuffer[mt]===void 0)C.__webglDepthbuffer[mt]=n.createRenderbuffer(),tt(C.__webglDepthbuffer[mt],k,!1);else{const ft=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Et=C.__webglDepthbuffer[mt];n.bindRenderbuffer(n.RENDERBUFFER,Et),n.framebufferRenderbuffer(n.FRAMEBUFFER,ft,n.RENDERBUFFER,Et)}}else if(k.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=n.createRenderbuffer(),tt(C.__webglDepthbuffer,k,!1);else{const ft=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Et=C.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Et),n.framebufferRenderbuffer(n.FRAMEBUFFER,ft,n.RENDERBUFFER,Et)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Tt(k,C,Q){const mt=i.get(k);C!==void 0&&J(mt.__webglFramebuffer,k,k.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),Q!==void 0&&Mt(k)}function Ct(k){const C=k.texture,Q=i.get(k),mt=i.get(C);k.addEventListener("dispose",I),A(k);const ft=k.textures,Et=k.isWebGLCubeRenderTarget===!0,Pt=ft.length>1;if(Pt||(mt.__webglTexture===void 0&&(mt.__webglTexture=n.createTexture()),mt.__version=C.version,o.memory.textures++),Et){Q.__webglFramebuffer=[];for(let yt=0;yt<6;yt++)if(C.mipmaps.length>0){Q.__webglFramebuffer[yt]=[];for(let bt=0;bt<C.mipmaps.length;bt++)Q.__webglFramebuffer[yt][bt]=n.createFramebuffer()}else Q.__webglFramebuffer[yt]=n.createFramebuffer()}else{if(C.mipmaps.length>0){Q.__webglFramebuffer=[];for(let yt=0;yt<C.mipmaps.length;yt++)Q.__webglFramebuffer[yt]=n.createFramebuffer()}else Q.__webglFramebuffer=n.createFramebuffer();if(Pt)for(let yt=0,bt=ft.length;yt<bt;yt++){const Nt=i.get(ft[yt]);Nt.__webglTexture===void 0&&(Nt.__webglTexture=n.createTexture(),o.memory.textures++)}if(k.samples>0&&_t(k)===!1){Q.__webglMultisampledFramebuffer=n.createFramebuffer(),Q.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,Q.__webglMultisampledFramebuffer);for(let yt=0;yt<ft.length;yt++){const bt=ft[yt];Q.__webglColorRenderbuffer[yt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,Q.__webglColorRenderbuffer[yt]);const Nt=r.convert(bt.format,bt.colorSpace),qt=r.convert(bt.type),Z=b(bt.internalFormat,Nt,qt,bt.normalized,bt.colorSpace,k.isXRRenderTarget===!0),wt=ht(k);n.renderbufferStorageMultisample(n.RENDERBUFFER,wt,Z,k.width,k.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,Q.__webglColorRenderbuffer[yt])}n.bindRenderbuffer(n.RENDERBUFFER,null),k.depthBuffer&&(Q.__webglDepthRenderbuffer=n.createRenderbuffer(),tt(Q.__webglDepthRenderbuffer,k,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Et){e.bindTexture(n.TEXTURE_CUBE_MAP,mt.__webglTexture),F(n.TEXTURE_CUBE_MAP,C);for(let yt=0;yt<6;yt++)if(C.mipmaps.length>0)for(let bt=0;bt<C.mipmaps.length;bt++)J(Q.__webglFramebuffer[yt][bt],k,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,bt);else J(Q.__webglFramebuffer[yt],k,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0);_(C)?y(n.TEXTURE_CUBE_MAP):C.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}else if(Pt){for(let yt=0,bt=ft.length;yt<bt;yt++){const Nt=ft[yt],qt=i.get(Nt);let Z=n.TEXTURE_2D;(k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(Z=k.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(Z,qt.__webglTexture),F(Z,Nt),J(Q.__webglFramebuffer,k,Nt,n.COLOR_ATTACHMENT0+yt,Z,0),_(Nt)&&y(Z)}e.unbindTexture()}else{let yt=n.TEXTURE_2D;if((k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(yt=k.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(yt,mt.__webglTexture),F(yt,C),C.mipmaps.length>0)for(let bt=0;bt<C.mipmaps.length;bt++)J(Q.__webglFramebuffer[bt],k,C,n.COLOR_ATTACHMENT0,yt,bt);else J(Q.__webglFramebuffer,k,C,n.COLOR_ATTACHMENT0,yt,0);_(C)?y(yt):C.mipmaps.length>0&&n.texParameteri(yt,n.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}k.depthBuffer&&Mt(k)}function H(k){const C=k.textures;for(let Q=0,mt=C.length;Q<mt;Q++){const ft=C[Q];if(_(ft)&&ft.mipmapsAutoUpdate===!0){const Et=w(k),Pt=i.get(ft).__webglTexture;e.bindTexture(Et,Pt),y(Et),e.unbindTexture()}}}const Kt=[];function Wt(k){if(k.samples>0){if(_t(k)===!1){const C=k.textures,Q=k.width,mt=k.height;let ft=n.COLOR_BUFFER_BIT;const Et=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Pt=i.get(k),yt=C.length>1;if(yt)for(let Nt=0;Nt<C.length;Nt++)e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Nt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Nt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),k.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let Nt=0;Nt<C.length;Nt++){if(k.resolveDepthBuffer&&(k.depthBuffer&&(ft|=n.DEPTH_BUFFER_BIT),k.stencilBuffer&&k.resolveStencilBuffer&&(ft|=n.STENCIL_BUFFER_BIT)),yt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Pt.__webglColorRenderbuffer[Nt]);const qt=i.get(C[Nt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,qt,0)}n.blitFramebuffer(0,0,Q,mt,0,0,Q,mt,ft,n.NEAREST),c===!0&&(Kt.length=0,Kt.push(n.COLOR_ATTACHMENT0+Nt),k.depthBuffer&&k.storeMultisampledDepthBuffer===!1&&Kt.push(Et),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Kt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),yt)for(let Nt=0;Nt<C.length;Nt++){e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Nt,n.RENDERBUFFER,Pt.__webglColorRenderbuffer[Nt]);const qt=i.get(C[Nt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Nt,n.TEXTURE_2D,qt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(k.depthBuffer&&k.storeMultisampledDepthBuffer===!1&&c){const C=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[C])}}}function ht(k){return Math.min(s.maxSamples,k.samples)}function _t(k){const C=i.get(k);return k.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function xt(k){const C=o.render.frame;u.get(k)!==C&&(u.set(k,C),k.update())}function lt(k,C){const Q=k.colorSpace,mt=k.format,ft=k.type;return k.isCompressedTexture===!0||k.isVideoTexture===!0||Q!==Mc&&Q!==is&&(Me.getTransfer(Q)===Re?(mt!==ci||ft!==Ln)&&ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ye("WebGLTextures: Unsupported texture color space:",Q)),C}function st(k){return typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement?(l.width=k.naturalWidth||k.width,l.height=k.naturalHeight||k.height):typeof VideoFrame<"u"&&k instanceof VideoFrame?(l.width=k.displayWidth,l.height=k.displayHeight):(l.width=k.width,l.height=k.height),l}this.allocateTextureUnit=$,this.resetTextureUnits=W,this.getTextureUnits=D,this.setTextureUnits=O,this.setTexture2D=K,this.setTexture2DArray=et,this.setTexture3D=ct,this.setTextureCube=j,this.rebindTextures=Tt,this.setupRenderTarget=Ct,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=Wt,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=J,this.useMultisampledRTT=_t,this.dispose=U}function Vy(n,t){function e(i,s=is){let r;const o=Me.getTransfer(s);if(i===Ln)return n.UNSIGNED_BYTE;if(i===Gh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Vh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Fp)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Op)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Up)return n.BYTE;if(i===zp)return n.SHORT;if(i===Do)return n.UNSIGNED_SHORT;if(i===Hh)return n.INT;if(i===xi)return n.UNSIGNED_INT;if(i===kn)return n.FLOAT;if(i===vi)return n.HALF_FLOAT;if(i===Bp)return n.ALPHA;if(i===Hp)return n.RGB;if(i===ci)return n.RGBA;if(i===Oi)return n.DEPTH_COMPONENT;if(i===Li)return n.DEPTH_STENCIL;if(i===Wh)return n.RED;if(i===qh)return n.RED_INTEGER;if(i===Os)return n.RG;if(i===Xh)return n.RG_INTEGER;if(i===$h)return n.RGBA_INTEGER;if(i===Qa||i===ja||i===tc||i===ec)if(o===Re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Qa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ja)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===tc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ec)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Qa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ja)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===tc)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ec)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Du||i===Nu||i===Uu||i===zu)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Du)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Nu)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Uu)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===zu)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Fu||i===Ou||i===Bu||i===Hu||i===Gu||i===xc||i===Vu)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Fu||i===Ou)return o===Re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Bu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Hu)return r.COMPRESSED_R11_EAC;if(i===Gu)return r.COMPRESSED_SIGNED_R11_EAC;if(i===xc)return r.COMPRESSED_RG11_EAC;if(i===Vu)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Wu||i===qu||i===Xu||i===$u||i===Yu||i===Zu||i===Ku||i===Ju||i===Qu||i===ju||i===th||i===eh||i===nh||i===ih)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Wu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===qu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Xu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$u)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Yu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Zu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ku)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ju)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Qu)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ju)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===th)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===eh)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===nh)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ih)return o===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===sh||i===rh||i===oh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===sh)return o===Re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===rh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===oh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ah||i===ch||i===vc||i===lh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===ah)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ch)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===vc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===lh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ir?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Wy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qy=`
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

}`;class Xy{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new rm(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new dn({vertexShader:Wy,fragmentShader:qy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Rt(new zn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class $y extends Hs{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new Xy,g={},M=e.getContextAttributes();let _=null,y=null;const w=[],b=[],v=new Lt;let S=null,A=null;const T=new oi;T.viewport=new ke;const R=new oi;R.viewport=new ke;const I=[T,R],E=new ev;let P=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let K=w[Y];return K===void 0&&(K=new yl,w[Y]=K),K.getTargetRaySpace()},this.getControllerGrip=function(Y){let K=w[Y];return K===void 0&&(K=new yl,w[Y]=K),K.getGripSpace()},this.getHand=function(Y){let K=w[Y];return K===void 0&&(K=new yl,w[Y]=K),K.getHandSpace()};function z(Y){const K=b.indexOf(Y.inputSource);if(K===-1)return;const et=w[K];et!==void 0&&(et.update(Y.inputSource,Y.frame,l||o),et.dispatchEvent({type:Y.type,data:Y.inputSource}))}function L(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",L),s.removeEventListener("inputsourceschange",q);for(let Y=0;Y<w.length;Y++){const K=b[Y];K!==null&&(b[Y]=null,w[Y].disconnect(K))}P=null,U=null,m.reset();for(const Y in g)delete g[Y];if(t.setRenderTarget(_),f=null,d=null,h=null,s=null,y=null,$.stop(),i.isPresenting=!1,t.setPixelRatio(S),t.setSize(v.width,v.height,!1),A!==null){const Y=A.camera;Y.fov=A.fov,Y.zoom=A.zoom,Y.updateProjectionMatrix(),A=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,i.isPresenting===!0&&ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(_=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",L),s.addEventListener("inputsourceschange",q),M.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let et=null,ct=null,j=null;M.depth&&(j=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,et=M.stencil?Li:Oi,ct=M.stencil?Ir:xi);const ut={colorFormat:e.RGBA8,depthFormat:j,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(ut),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new fi(d.textureWidth,d.textureHeight,{format:ci,type:Ln,depthTexture:new kr(d.textureWidth,d.textureHeight,ct,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const et={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,et),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new fi(f.framebufferWidth,f.framebufferHeight,{format:ci,type:Ln,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),$.setContext(s),$.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(Y){for(let K=0;K<Y.removed.length;K++){const et=Y.removed[K],ct=b.indexOf(et);ct>=0&&(b[ct]=null,w[ct].disconnect(et))}for(let K=0;K<Y.added.length;K++){const et=Y.added[K];let ct=b.indexOf(et);if(ct===-1){for(let ut=0;ut<w.length;ut++)if(ut>=b.length){b.push(et),ct=ut;break}else if(b[ut]===null){b[ut]=et,ct=ut;break}if(ct===-1)break}const j=w[ct];j&&j.connect(et)}}function G(Y,K){K===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(K.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let K=Y.near,et=Y.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(et=m.depthFar)),E.near=R.near=T.near=K,E.far=R.far=T.far=et,(P!==E.near||U!==E.far)&&(s.updateRenderState({depthNear:E.near,depthFar:E.far}),P=E.near,U=E.far),E.layers.mask=Y.layers.mask|6,T.layers.mask=E.layers.mask&-5,R.layers.mask=E.layers.mask&-3;const ct=Y.parent,j=E.cameras;G(E,ct);for(let ut=0;ut<j.length;ut++)G(j[ut],ct);E.projectionMatrix.copy(T.projectionMatrix),E.projectionMatrixInverse.copy(T.projectionMatrixInverse),A===null&&Y.isPerspectiveCamera&&(A={camera:Y,fov:Y.fov,zoom:Y.zoom}),W(Y,E,ct)};function W(Y,K,et){et===null?Y.matrix.copy(K.matrixWorld):(Y.matrix.copy(et.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(K.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(K.projectionMatrix),Y.projectionMatrixInverse.copy(K.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=zo*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return E},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(Y){c=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(E)},this.getCameraTexture=function(Y){return g[Y]};let D=null;function O(Y,K){if(u=K.getViewerPose(l||o),p=K,u!==null){const et=u.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let ct=!1;et.length!==E.cameras.length&&(E.cameras.length=0,ct=!0);for(let dt=0;dt<et.length;dt++){const F=et[dt];let nt=null;if(f!==null)nt=f.getViewport(F);else{const X=h.getViewSubImage(d,F);nt=X.viewport,dt===0&&(t.setRenderTargetTextures(y,X.colorTexture,X.depthStencilTexture),t.setRenderTarget(y))}let rt=I[dt];rt===void 0&&(rt=new oi,rt.layers.enable(dt),rt.viewport=new ke,I[dt]=rt),rt.matrix.fromArray(F.transform.matrix),rt.matrix.decompose(rt.position,rt.quaternion,rt.scale),rt.projectionMatrix.fromArray(F.projectionMatrix),rt.projectionMatrixInverse.copy(rt.projectionMatrix).invert(),rt.viewport.set(nt.x,nt.y,nt.width,nt.height),dt===0&&(E.matrix.copy(rt.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale)),ct===!0&&E.cameras.push(rt)}const j=s.enabledFeatures;if(j&&j.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const dt=h.getDepthInformation(et[0]);dt&&dt.isValid&&dt.texture&&m.init(dt,s.renderState)}if(j&&j.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let dt=0;dt<et.length;dt++){const F=et[dt].camera;if(F){let nt=g[F];nt||(nt=new rm,g[F]=nt);const rt=h.getCameraImage(F);nt.sourceTexture=rt}}}}for(let et=0;et<w.length;et++){const ct=b[et],j=w[et];ct!==null&&j!==void 0&&j.update(ct,K,l||o)}D&&D(Y,K),K.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:K}),p=null}const $=new Mm;$.setAnimationLoop(O),this.setAnimationLoop=function(Y){D=Y},this.dispose=function(){}}}const Yy=new Ee,Pm=new he;Pm.set(-1,0,0,0,1,0,0,0,1);function Zy(n,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,mm(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,M,_,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,M,_):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===_n&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===_n&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const M=t.get(g),_=M.envMap,y=M.envMapRotation;_&&(m.envMap.value=_,m.envMapRotation.value.setFromMatrix4(Yy.makeRotationFromEuler(y)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Pm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,M,_){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*M,m.scale.value=_*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,M){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===_n&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const M=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Ky(n,t,e,i){let s={},r={};function o(M,_){const y=_.program;i.uniformBlockBinding(M,y,s[M.id])}function a(M,_){let y=s[M.id];y===void 0&&(p(M),y=c(M),s[M.id]=y,M.addEventListener("dispose",m));const w=_.program;i.updateUBOMapping(M,w);const b=t.render.frame;r[M.id]!==b&&(l(M),r[M.id]=b)}function c(M){const _=n.createBuffer(),y=M.__size,w=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,_),n.bufferData(n.UNIFORM_BUFFER,y,w),n.bindBuffer(n.UNIFORM_BUFFER,null),_}function l(M){const _=s[M.id],y=M.uniforms,w=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let b=0,v=y.length;b<v;b++){const S=y[b];if(Array.isArray(S))for(let A=0,T=S.length;A<T;A++)u(S[A],b,A,w);else u(S,b,0,w)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(M,_,y,w){if(d(M,_,y,w)===!0){const b=M.__offset,v=M.value;if(Array.isArray(v)){let S=0;for(let A=0;A<v.length;A++){const T=v[A],R=x(T,!0);h(T,M.__data,S),S+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,b,M.__data)}}function h(M,_,y){typeof M=="number"||typeof M=="boolean"?_[y]=M:M.isMatrix3?(_[y]=M.elements[0],_[y+1]=M.elements[1],_[y+2]=M.elements[2],_[y+3]=0,_[y+4]=M.elements[3],_[y+5]=M.elements[4],_[y+6]=M.elements[5],_[y+7]=0,_[y+8]=M.elements[6],_[y+9]=M.elements[7],_[y+10]=M.elements[8],_[y+11]=0):ArrayBuffer.isView(M)?_.set(M.subarray(0,_.length-y),y):M.toArray(_,y)}function d(M,_,y,w){const b=M.value,v=_+"_"+y;if(Array.isArray(b)){w[v]===void 0&&(w[v]=[]);const S=w[v];let A=!1;for(let T=0;T<b.length;T++)f(b[T],S,T)===!0&&(A=!0);return A}return f(b,w,v)}function f(M,_,y){if(_[y]===void 0)return typeof M=="number"||typeof M=="boolean"?_[y]=M:ArrayBuffer.isView(M)?_[y]=M.slice():_[y]=M.clone(),!0;{const w=_[y];if(typeof M=="number"||typeof M=="boolean"){if(w!==M)return _[y]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(w.equals(M)===!1)return w.copy(M),!0}}return!1}function p(M){const _=M.uniforms;let y=0;const w=16;for(let v=0,S=_.length;v<S;v++){const A=Array.isArray(_[v])?_[v]:[_[v]];for(let T=0,R=A.length;T<R;T++){const I=A[T],E=Array.isArray(I.value)?I.value:[I.value],P=Array.isArray(_[v])||Array.isArray(I.value);let U=y;for(let L=0,q=E.length;L<q;L++){const G=E[L],W=x(G,P),D=y%w,O=D%W.boundary,$=D+O;y+=O,$!==0&&w-$<W.storage&&(y+=w-$),L===0&&(U=y),y+=W.storage}const z=I.type==="int"?Int32Array:I.type==="uint"?Uint32Array:Float32Array;I.__data=new z((y-U)/Float32Array.BYTES_PER_ELEMENT),I.__offset=U}}const b=y%w;return b>0&&(y+=w-b),M.__size=y,M.__cache={},this}function x(M,_){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=16,y.storage=48):M.isMatrix4?(y.boundary=16,y.storage=64):M.isTexture?ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(y.boundary=16,y.storage=M.byteLength):ce("WebGLRenderer: Unsupported uniform value type.",M),_===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(M){const _=M.target;_.removeEventListener("dispose",m),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function g(){for(const M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:o,update:a,dispose:g}}const Jy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ii=null;function Qy(){return ii===null&&(ii=new jp(Jy,16,16,Os,vi),ii.name="DFG_LUT",ii.minFilter=En,ii.magFilter=En,ii.wrapS=Di,ii.wrapT=Di,ii.generateMipmaps=!1,ii.needsUpdate=!0),ii}class jy{constructor(t={}){const{canvas:e=b1(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Ln}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;const x=f,m=new Set([$h,Xh,qh]),g=new Set([Ln,xi,Do,Ir,Gh,Vh]),M=new Uint32Array(4),_=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]};let w=null,b=null;const v=[],S=[];let A=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let R=!1,I=null,E=null,P=null,U=null;this._outputColorSpace=wn;let z=0,L=0,q=null,G=-1,W=null;const D=new ke,O=new ke;let $=null;const Y=new Yt(0);let K=0,et=e.width,ct=e.height,j=1,ut=null,pt=null;const dt=new ke(0,0,et,ct),F=new ke(0,0,et,ct);let nt=!1;const rt=new Oo,X=new td;let V=!1,at=!1;const J=new Ee,tt=new B,ot=new ke,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Tt=!1;function Ct(){return q===null?j:1}let H=i;function Kt(N,it){return e.getContext(N,it)}let Wt,ht,_t,xt,lt,st,k,C,Q,mt,ft,Et,Pt,yt,bt,Nt,qt,Z,wt,It,kt,zt,Ot;try{const N={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Bh}`),e.addEventListener("webglcontextlost",se,!1),e.addEventListener("webglcontextrestored",Zt,!1),e.addEventListener("webglcontextcreationerror",Ut,!1),H===null){const it="webgl2";if(H=Kt(it,N),H===null)throw Kt(it)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}te()}catch(N){throw e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Zt,!1),e.removeEventListener("webglcontextcreationerror",Ut,!1),ye("WebGLRenderer: "+N.message),N}function te(){Wt=new n_(H),Wt.init(),kt=new Vy(H,Wt),ht=new qM(H,Wt,t,kt),_t=new Hy(H,Wt),ht.reversedDepthBuffer&&d&&_t.buffers.depth.setReversed(!0),E=H.createFramebuffer(),P=H.createFramebuffer(),U=H.createFramebuffer(),xt=new r_(H),lt=new Ay,st=new Gy(H,Wt,_t,lt,ht,kt,xt),k=new e_(T),C=new iv(H),zt=new VM(H,C),Q=new i_(H,C,xt,zt),mt=new a_(H,Q,C,zt,xt),Z=new o_(H,ht,st),bt=new XM(lt),ft=new Ty(T,k,Wt,ht,zt,bt),Et=new Zy(T,lt),Pt=new Cy,yt=new Ny(Wt),qt=new GM(T,k,_t,mt,p,c),Nt=new By(T,mt,ht),Ot=new Ky(H,xt,ht,_t),wt=new WM(H,Wt,xt),It=new s_(H,Wt,xt),xt.programs=ft.programs,T.capabilities=ht,T.extensions=Wt,T.properties=lt,T.renderLists=Pt,T.shadowMap=Nt,T.state=_t,T.info=xt}x!==Ln&&(A=new l_(x,e.width,e.height,a,s,r));const At=new $y(T,H);this.xr=At,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){const N=Wt.get("WEBGL_lose_context");N&&N.loseContext()},this.forceContextRestore=function(){const N=Wt.get("WEBGL_lose_context");N&&N.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(N){N===void 0||N===j||(j=N,this.setSize(et,ct,!1))},this.getSize=function(N){return N.set(et,ct)},this.setSize=function(N,it,St=!0){if(At.isPresenting){ce("WebGLRenderer: Can't change size while VR device is presenting.");return}et=N,ct=it,e.width=Math.floor(N*j),e.height=Math.floor(it*j),St===!0&&(e.style.width=N+"px",e.style.height=it+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,N,it)},this.getDrawingBufferSize=function(N){return N.set(et*j,ct*j).floor()},this.setDrawingBufferSize=function(N,it,St){et=N,ct=it,j=St,e.width=Math.floor(N*St),e.height=Math.floor(it*St),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,N,it)},this.setEffects=function(N){if(x===Ln){ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(N){for(let it=0;it<N.length;it++)if(N[it].isOutputPass===!0){ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(N||[])},this.getCurrentViewport=function(N){return N.copy(D)},this.getViewport=function(N){return N.copy(dt)},this.setViewport=function(N,it,St,gt){N.isVector4?dt.set(N.x,N.y,N.z,N.w):dt.set(N,it,St,gt),_t.viewport(D.copy(dt).multiplyScalar(Ct()).round())},this.getScissor=function(N){return N.copy(F)},this.setScissor=function(N,it,St,gt){N.isVector4?F.set(N.x,N.y,N.z,N.w):F.set(N,it,St,gt),_t.scissor(O.copy(F).multiplyScalar(Ct()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(N){_t.setScissorTest(nt=N)},this.setOpaqueSort=function(N){ut=N},this.setTransparentSort=function(N){pt=N},this.getClearColor=function(N){return N.copy(qt.getClearColor())},this.setClearColor=function(){qt.setClearColor(...arguments)},this.getClearAlpha=function(){return qt.getClearAlpha()},this.setClearAlpha=function(){qt.setClearAlpha(...arguments)},this.clear=function(N=!0,it=!0,St=!0){let gt=0;if(N){let vt=!1;if(q!==null){const Ht=q.texture.format;vt=m.has(Ht)}if(vt){const Ht=q.texture.type,Qt=g.has(Ht),Gt=qt.getClearColor(),$t=qt.getClearAlpha(),re=Gt.r,le=Gt.g,ve=Gt.b;Qt?(M[0]=re,M[1]=le,M[2]=ve,M[3]=$t,H.clearBufferuiv(H.COLOR,0,M)):(_[0]=re,_[1]=le,_[2]=ve,_[3]=$t,H.clearBufferiv(H.COLOR,0,_))}else gt|=H.COLOR_BUFFER_BIT}it&&(gt|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),St&&(gt|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),gt!==0&&H.clear(gt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(N){N.setRenderer(this),I=N},this.dispose=function(){e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Zt,!1),e.removeEventListener("webglcontextcreationerror",Ut,!1),A!==null&&A.dispose(),qt.dispose(),Pt.dispose(),yt.dispose(),st.dispose(),lt.dispose(),k.dispose(),mt.dispose(),Q.dispose(),zt.dispose(),Ot.dispose(),ft.dispose(),At.dispose(),At.removeEventListener("sessionstart",Oe),At.removeEventListener("sessionend",rn),fe.stop()};function se(N){N.preventDefault(),Sc("WebGLRenderer: Context Lost."),R=!0}function Zt(){Sc("WebGLRenderer: Context Restored."),R=!1;const N=xt.autoReset,it=Nt.enabled,St=Nt.autoUpdate,gt=Nt.needsUpdate,vt=Nt.type;te(),xt.autoReset=N,Nt.enabled=it,Nt.autoUpdate=St,Nt.needsUpdate=gt,Nt.type=vt}function Ut(N){ye("WebGLRenderer: A WebGL context could not be created. Reason: ",N.statusMessage)}function Bt(N){const it=N.target;it.removeEventListener("dispose",Bt),ge(it)}function ge(N){en(N),lt.remove(N)}function en(N){const it=lt.get(N).programs;it!==void 0&&(it.forEach(function(St){ft.releaseProgram(St)}),(N.isShaderMaterial||N.isNodeMaterial)&&ft.releaseShaderCache(N))}this.renderBufferDirect=function(N,it,St,gt,vt,Ht){it===null&&(it=Mt);const Qt=vt.isMesh&&vt.matrixWorld.determinantAffine()<0,Gt=Ag(N,it,St,gt,vt);_t.setMaterial(gt,Qt);let $t=St.index,re=1;if(gt.wireframe===!0){if($t=Q.getWireframeAttribute(St),$t===void 0)return;re=2}const le=St.drawRange,ve=St.attributes.position;let ee=le.start*re,xe=(le.start+le.count)*re;Ht!==null&&(ee=Math.max(ee,Ht.start*re),xe=Math.min(xe,(Ht.start+Ht.count)*re)),$t!==null?(ee=Math.max(ee,0),xe=Math.min(xe,$t.count)):ve!=null&&(ee=Math.max(ee,0),xe=Math.min(xe,ve.count));const Be=xe-ee;if(Be<0||Be===1/0)return;zt.setup(vt,gt,Gt,St,$t);let Pe,Ce=wt;if($t!==null&&(Pe=C.get($t),Ce=It,Ce.setIndex(Pe)),vt.isMesh)gt.wireframe===!0?(_t.setLineWidth(gt.wireframeLinewidth*Ct()),Ce.setMode(H.LINES)):Ce.setMode(H.TRIANGLES);else if(vt.isLine){let an=gt.linewidth;an===void 0&&(an=1),_t.setLineWidth(an*Ct()),vt.isLineSegments?Ce.setMode(H.LINES):vt.isLineLoop?Ce.setMode(H.LINE_LOOP):Ce.setMode(H.LINE_STRIP)}else vt.isPoints?Ce.setMode(H.POINTS):vt.isSprite&&Ce.setMode(H.TRIANGLES);if(vt.isBatchedMesh)if(Wt.get("WEBGL_multi_draw"))Ce.renderMultiDraw(vt._multiDrawStarts,vt._multiDrawCounts,vt._multiDrawCount);else{const an=vt._multiDrawStarts,jt=vt._multiDrawCounts,pn=vt._multiDrawCount,Te=$t?C.get($t).bytesPerElement:1,gs=lt.get(gt).currentProgram.getUniforms();for(let cn=0;cn<pn;cn++)gs.setValue(H,"_gl_DrawID",cn),Ce.render(an[cn]/Te,jt[cn])}else if(vt.isInstancedMesh)Ce.renderInstances(ee,Be,vt.count);else if(St.isInstancedBufferGeometry){const an=St._maxInstanceCount!==void 0?St._maxInstanceCount:1/0,jt=Math.min(St.instanceCount,an);Ce.renderInstances(ee,Be,jt)}else Ce.render(ee,Be)};function Fn(N,it,St,gt){I!==null&&N.isNodeMaterial&&I.setObject(gt,N),V===!0&&bt.setState(N,St,!1),N.transparent===!0&&N.side===de&&N.forceSinglePass===!1?(N.side=_n,N.needsUpdate=!0,$r(N,it,gt),N.side=zs,N.needsUpdate=!0,$r(N,it,gt),N.side=de):$r(N,it,gt)}this.compile=function(N,it,St=null){St===null&&(St=N),I!==null&&I.renderStart(N,it,St),b=yt.get(St),b.init(it),S.push(b),St.traverseVisible(function(vt){vt.isLight&&vt.layers.test(it.layers)&&(b.pushLight(vt),vt.castShadow&&b.pushShadow(vt))}),N!==St&&N.traverseVisible(function(vt){vt.isLight&&vt.layers.test(it.layers)&&(b.pushLight(vt),vt.castShadow&&b.pushShadow(vt))}),b.setupLights(),I!==null&&I.updateLights(b.state.lightsArray),at=this.localClippingEnabled,V=bt.init(this.clippingPlanes,at),V===!0&&bt.setGlobalState(this.clippingPlanes,it),I!==null&&Nt.render(b.state.shadowsArray,St,it);const gt=new Set;return N.traverse(function(vt){if(!(vt.isMesh||vt.isPoints||vt.isLine||vt.isSprite))return;const Ht=vt.material;if(Ht)if(Array.isArray(Ht))for(let Qt=0;Qt<Ht.length;Qt++){const Gt=Ht[Qt];Fn(Gt,St,it,vt),gt.add(Gt)}else Fn(Ht,St,it,vt),gt.add(Ht)}),b=S.pop(),I!==null&&I.renderEnd(),gt},this.compileAsync=function(N,it,St=null){const gt=this.compile(N,it,St);return new Promise(vt=>{function Ht(){if(gt.forEach(function(Qt){const $t=lt.get(Qt).currentProgram;($t===void 0||$t.isReady())&&gt.delete(Qt)}),gt.size===0){vt(N);return}setTimeout(Ht,10)}Wt.get("KHR_parallel_shader_compile")!==null?Ht():setTimeout(Ht,10)})};let Sn=null;function jn(N){Sn&&Sn(N)}function Oe(){fe.stop()}function rn(){fe.start()}const fe=new Mm;fe.setAnimationLoop(jn),typeof self<"u"&&fe.setContext(self),this.setAnimationLoop=function(N){Sn=N,At.setAnimationLoop(N),N===null?fe.stop():fe.start()},At.addEventListener("sessionstart",Oe),At.addEventListener("sessionend",rn),this.render=function(N,it){if(it!==void 0&&it.isCamera!==!0){ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;I!==null&&I.renderStart(N,it);const St=At.enabled===!0&&At.isPresenting===!0,gt=A!==null&&(q===null||St)&&A.begin(T,q);if(N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),it.parent===null&&it.matrixWorldAutoUpdate===!0&&it.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(it),it=At.getCamera()),N.isScene===!0&&N.onBeforeRender(T,N,it,q),b=yt.get(N,S.length),b.init(it),b.state.textureUnits=st.getTextureUnits(),S.push(b),J.multiplyMatrices(it.projectionMatrix,it.matrixWorldInverse),it.isArrayCamera?X.setFromArrayCamera(it):rt.setFromProjectionMatrix(J,Zn,it.reversedDepth),at=this.localClippingEnabled,V=bt.init(this.clippingPlanes,at),w=Pt.get(N,v.length),w.init(),v.push(w),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){const Qt=T.xr.getDepthSensingMesh();Qt!==null&&De(Qt,it,-1/0,T.sortObjects)}De(N,it,0,T.sortObjects),w.finish(),I!==null&&I.updateLights(b.state.lightsArray),T.sortObjects===!0&&w.sort(ut,pt),Tt=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,Tt&&qt.addToRenderList(w,N),this.info.autoReset===!0&&this.info.reset(),V===!0&&bt.beginShadows();const vt=b.state.shadowsArray;if(Nt.render(vt,N,it),V===!0&&bt.endShadows(),(gt&&A.hasRenderPass())===!1){const Qt=w.opaque,Gt=w.transmissive;if(b.setupLights(),it.isArrayCamera){const $t=it.cameras;if(Gt.length>0)for(let re=0,le=$t.length;re<le;re++){const ve=$t[re];on(Qt,Gt,N,ve)}Tt&&qt.render(N);for(let re=0,le=$t.length;re<le;re++){const ve=$t[re];fn(w,N,ve,ve.viewport)}}else Gt.length>0&&on(Qt,Gt,N,it),Tt&&qt.render(N),fn(w,N,it)}q!==null&&L===0&&(st.updateMultisampleRenderTarget(q),st.updateRenderTargetMipmap(q)),gt&&A.end(T),N.isScene===!0&&N.onAfterRender(T,N,it),zt.resetDefaultState(),G=-1,W=null,S.pop(),S.length>0?(b=S[S.length-1],st.setTextureUnits(b.state.textureUnits),V===!0&&bt.setGlobalState(T.clippingPlanes,b.state.camera)):b=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,I!==null&&I.renderEnd()};function De(N,it,St,gt){if(N.visible===!1)return;if(N.layers.test(it.layers)){if(N.isGroup)St=N.renderOrder;else if(N.isLOD)N.autoUpdate===!0&&N.update(it);else if(N.isLight)b.pushLight(N),N.castShadow&&b.pushShadow(N);else if(N.isSprite){const Qt=it.isArrayCamera?X:rt;if(!N.frustumCulled||N.intersectsFrustum(Qt)){gt&&ot.setFromMatrixPosition(N.matrixWorld).applyMatrix4(J);const Gt=mt.update(N),$t=N.material;$t.visible&&w.push(N,Gt,$t,St,ot.z,null,it)}}else if(N.isMesh||N.isLine||N.isPoints){const Qt=it.isArrayCamera?X:rt;if(!N.frustumCulled||N.intersectsFrustum(Qt)){const Gt=mt.update(N),$t=N.material;if(gt&&(N.boundingSphere!==void 0?(N.boundingSphere===null&&N.computeBoundingSphere(),ot.copy(N.boundingSphere.center)):(Gt.boundingSphere===null&&Gt.computeBoundingSphere(),ot.copy(Gt.boundingSphere.center)),ot.applyMatrix4(N.matrixWorld).applyMatrix4(J)),Array.isArray($t)){const re=Gt.groups;for(let le=0,ve=re.length;le<ve;le++){const ee=re[le],xe=$t[ee.materialIndex];xe&&xe.visible&&w.push(N,Gt,xe,St,ot.z,ee,it)}}else $t.visible&&w.push(N,Gt,$t,St,ot.z,null,it)}}}const Ht=N.children;for(let Qt=0,Gt=Ht.length;Qt<Gt;Qt++)De(Ht[Qt],it,St,gt)}function fn(N,it,St,gt){const{opaque:vt,transmissive:Ht,transparent:Qt}=N;b.setupLightsView(St),V===!0&&bt.setGlobalState(T.clippingPlanes,St),gt&&_t.viewport(D.copy(gt)),vt.length>0&&Xs(vt,it,St),Ht.length>0&&Xs(Ht,it,St),Qt.length>0&&Xs(Qt,it,St),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function on(N,it,St,gt){if((St.isScene===!0?St.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[gt.id]===void 0){const ee=Wt.has("EXT_color_buffer_half_float")||Wt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[gt.id]=new fi(1,1,{generateMipmaps:!0,type:ee?vi:Ln,minFilter:Pr,samples:Math.max(4,ht.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Me.workingColorSpace})}const Ht=b.state.transmissionRenderTarget[gt.id],Qt=gt.viewport||D;Ht.setSize(Qt.z*T.transmissionResolutionScale,Qt.w*T.transmissionResolutionScale);const Gt=T.getRenderTarget(),$t=T.getActiveCubeFace(),re=T.getActiveMipmapLevel();T.setRenderTarget(Ht),T.getClearColor(Y),K=T.getClearAlpha(),K<1&&T.setClearColor(16777215,.5),T.clear(),Tt&&qt.render(St);const le=T.toneMapping;T.toneMapping=zi;const ve=gt.viewport;if(gt.viewport!==void 0&&(gt.viewport=void 0),b.setupLightsView(gt),V===!0&&bt.setGlobalState(T.clippingPlanes,gt),Xs(N,St,gt),st.updateMultisampleRenderTarget(Ht),st.updateRenderTargetMipmap(Ht),Wt.has("WEBGL_multisampled_render_to_texture")===!1){let ee=!1;for(let xe=0,Be=it.length;xe<Be;xe++){const Pe=it[xe],{object:Ce,geometry:an,material:jt,group:pn}=Pe;if(jt.side===de&&Ce.layers.test(gt.layers)){const Te=jt.side;jt.side=_n,jt.needsUpdate=!0,ra(Ce,St,gt,an,jt,pn),jt.side=Te,jt.needsUpdate=!0,ee=!0}}ee===!0&&(st.updateMultisampleRenderTarget(Ht),st.updateRenderTargetMipmap(Ht))}T.setRenderTarget(Gt,$t,re),T.setClearColor(Y,K),ve!==void 0&&(gt.viewport=ve),T.toneMapping=le}function Xs(N,it,St){const gt=it.isScene===!0?it.overrideMaterial:null;for(let vt=0,Ht=N.length;vt<Ht;vt++){const Qt=N[vt],{object:Gt,geometry:$t,group:re}=Qt;let le=Qt.material;le.allowOverride===!0&&gt!==null&&(le=gt),Gt.layers.test(St.layers)&&ra(Gt,it,St,$t,le,re)}}function ra(N,it,St,gt,vt,Ht){I!==null&&vt.isNodeMaterial&&I.setObject(N,vt),N.onBeforeRender(T,it,St,gt,vt,Ht),N.modelViewMatrix.multiplyMatrices(St.matrixWorldInverse,N.matrixWorld),N.normalMatrix.getNormalMatrix(N.modelViewMatrix),vt.onBeforeRender(T,it,St,gt,N,Ht),vt.transparent===!0&&vt.side===de&&vt.forceSinglePass===!1?(vt.side=_n,vt.needsUpdate=!0,T.renderBufferDirect(St,it,gt,vt,N,Ht),vt.side=zs,vt.needsUpdate=!0,T.renderBufferDirect(St,it,gt,vt,N,Ht),vt.side=de):T.renderBufferDirect(St,it,gt,vt,N,Ht),N.onAfterRender(T,it,St,gt,vt,Ht)}function yi(N){let it=0;for(const St of N)St.texture!==null&&it++;return it}function $r(N,it,St){it.isScene!==!0&&(it=Mt);const gt=lt.get(N),vt=b.state.lights,Ht=b.state.shadowsArray,Qt=vt.state.version,Gt=ft.getParameters(N,vt.state,Ht,it,St,b.state.lightProbeGridArray),$t=ft.getProgramCacheKey(Gt);let re=gt.programs;gt.environment=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?it.environment:null,gt.fog=it.fog;const le=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap;gt.envMap=k.get(N.envMap||gt.environment,le),gt.envMapRotation=gt.environment!==null&&N.envMap===null?it.environmentRotation:N.envMapRotation,re===void 0&&(N.addEventListener("dispose",Bt),re=new Map,gt.programs=re,gt.programVariants=new Map);let ve=re.get($t);if(ve!==void 0){if(gt.currentProgram===ve&&gt.lightsStateVersion===Qt)return Fd(N,Gt),ve}else Gt.uniforms=ft.getUniforms(N),I!==null&&N.isNodeMaterial&&I.build(N,St,Gt),N.onBeforeCompile(Gt,T),ve=ft.acquireProgram(Gt,$t),re.set($t,ve),gt.uniforms=Gt.uniforms;const ee=gt.uniforms;return(!N.isShaderMaterial&&!N.isRawShaderMaterial||N.clipping===!0)&&(ee.clippingPlanes=bt.uniform),Fd(N,Gt),gt.needsLights=Cg(N),gt.lightsStateVersion=Qt,gt.needsLights&&(ee.ambientLightColor.value=vt.state.ambient,ee.sunLights.value=vt.state.sun,ee.sunLightShadows.value=vt.state.sunShadow,ee.directionalLights.value=vt.state.directional,ee.directionalLightShadows.value=vt.state.directionalShadow,ee.spotLights.value=vt.state.spot,ee.spotLightShadows.value=vt.state.spotShadow,ee.rectAreaLights.value=vt.state.rectArea,ee.ltc_1.value=vt.state.rectAreaLTC1,ee.ltc_2.value=vt.state.rectAreaLTC2,ee.pointLights.value=vt.state.point,ee.pointLightShadows.value=vt.state.pointShadow,ee.hemisphereLights.value=vt.state.hemi,ee.sunShadowMatrix.value=vt.state.sunShadowMatrix,ee.sunShadowCascade.value=vt.state.sunShadowCascade,ee.directionalShadowMatrix.value=vt.state.directionalShadowMatrix,ee.spotLightMatrix.value=vt.state.spotLightMatrix,ee.spotLightMap.value=vt.state.spotLightMap,ee.pointShadowMatrix.value=vt.state.pointShadowMatrix),gt.numLightProbeGrids=yi(b.state.lightProbeGridArray),gt.currentProgram=ve,gt.uniformsList=null,ve}function Tg(N,it,St,gt,vt){const Ht=lt.get(N),Qt=Ht.currentProgram.id+","+gt+","+vt;let Gt=Ht.programVariants.get(Qt);return Gt===void 0?(Gt=$r(N,it,St),Ht.programVariants.set(Qt,Gt)):(Ht.currentProgram=Gt,Ht.uniformsList=null,Ht.outputColorSpace=gt,Ht.toneMapping=vt),Gt}function zd(N){if(N.uniformsList===null){const it=N.currentProgram.getUniforms();N.uniformsList=nc.seqWithValue(it.seq,N.uniforms)}return N.uniformsList}function Fd(N,it){const St=lt.get(N);St.outputColorSpace=it.outputColorSpace,St.batching=it.batching,St.batchingColor=it.batchingColor,St.instancing=it.instancing,St.instancingColor=it.instancingColor,St.instancingMorph=it.instancingMorph,St.skinning=it.skinning,St.morphTargets=it.morphTargets,St.morphNormals=it.morphNormals,St.morphColors=it.morphColors,St.morphTargetsCount=it.morphTargetsCount,St.numClippingPlanes=it.numClippingPlanes,St.numIntersection=it.numClipIntersection,St.vertexAlphas=it.vertexAlphas,St.vertexTangents=it.vertexTangents,St.toneMapping=it.toneMapping}function Ag(N,it,St,gt,vt){it.isScene!==!0&&(it=Mt),st.resetTextureUnits();const Ht=it.fog,Qt=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial?it.environment:null,Gt=q===null?T.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:Me.workingColorSpace,$t=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial&&!gt.envMap||gt.isMeshPhongMaterial&&!gt.envMap,re=k.get(gt.envMap||Qt,$t),le=gt.vertexColors===!0&&!!St.attributes.color&&St.attributes.color.itemSize===4,ve=!!St.attributes.tangent&&(!!gt.normalMap||gt.anisotropy>0),ee=!!St.morphAttributes.position,xe=!!St.morphAttributes.normal,Be=!!St.morphAttributes.color;let Pe=zi;gt.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(Pe=T.toneMapping);const Ce=St.morphAttributes.position||St.morphAttributes.normal||St.morphAttributes.color,an=Ce!==void 0?Ce.length:0,jt=lt.get(gt),pn=b.state.lights;if(V===!0&&(at===!0||N!==W)){const Le=N===W&&gt.id===G;bt.setState(gt,N,Le)}let Te=!1,gs=!1;gt.version===jt.__version?jt.needsLights&&jt.lightsStateVersion!==pn.state.version||vt.isBatchedMesh&&jt.batching===!1||!vt.isBatchedMesh&&jt.batching===!0||vt.isBatchedMesh&&jt.batchingColor===!0&&vt._colorsTexture===null||vt.isBatchedMesh&&jt.batchingColor===!1&&vt._colorsTexture!==null||vt.isInstancedMesh&&jt.instancing===!1||!vt.isInstancedMesh&&jt.instancing===!0||vt.isSkinnedMesh&&jt.skinning===!1||!vt.isSkinnedMesh&&jt.skinning===!0||vt.isInstancedMesh&&jt.instancingColor===!0&&vt.instanceColor===null||vt.isInstancedMesh&&jt.instancingColor===!1&&vt.instanceColor!==null||vt.isInstancedMesh&&jt.instancingMorph===!0&&vt.morphTexture===null||vt.isInstancedMesh&&jt.instancingMorph===!1&&vt.morphTexture!==null||jt.envMap!==re||gt.fog===!0&&jt.fog!==Ht||jt.numClippingPlanes!==void 0&&(jt.numClippingPlanes!==bt.numPlanes||jt.numIntersection!==bt.numIntersection)||jt.vertexAlphas!==le||jt.vertexTangents!==ve||jt.morphTargets!==ee||jt.morphNormals!==xe||jt.morphColors!==Be||jt.morphTargetsCount!==an||jt.numLightProbeGrids!==yi(b.state.lightProbeGridArray)?Te=!0:(jt.outputColorSpace!==Gt||jt.toneMapping!==Pe)&&(gs=!0):(Te=!0,jt.__version=gt.version);let cn=jt.currentProgram;(Te===!0||gs===!0)&&(cn=gs===!0?Tg(gt,it,vt,Gt,Pe):$r(gt,it,vt),I&&gt.isNodeMaterial&&I.onUpdateProgram(gt,cn,jt));let oa=!1,Xi=!1,xs=!1;const we=cn.getUniforms(),je=jt.uniforms;if(_t.useProgram(cn.program)&&(oa=!0,Xi=!0,xs=!0),gt.id!==G&&(G=gt.id,Xi=!0),oa||W!==N){_t.buffers.depth.getReversed()&&N.reversedDepth!==!0&&(N._reversedDepth=!0,N.updateProjectionMatrix()),we.setValue(H,"projectionMatrix",N.projectionMatrix),we.setValue(H,"viewMatrix",N.matrixWorldInverse);const Xe=we.map.cameraPosition;Xe!==void 0&&Xe.setValue(H,tt.setFromMatrixPosition(N.matrixWorld)),ht.logarithmicDepthBuffer&&we.setValue(H,"logDepthBufFC",2/(Math.log(N.far+1)/Math.LN2)),(gt.isMeshPhongMaterial||gt.isMeshToonMaterial||gt.isMeshLambertMaterial||gt.isMeshBasicMaterial||gt.isMeshStandardMaterial||gt.isShaderMaterial)&&we.setValue(H,"isOrthographic",N.isOrthographicCamera===!0),W!==N&&(W=N,Xi=!0,xs=!0)}if(jt.needsLights&&(pn.state.sunShadowMap.length>0&&we.setValue(H,"sunShadowMap",pn.state.sunShadowMap,st),pn.state.directionalShadowMap.length>0&&we.setValue(H,"directionalShadowMap",pn.state.directionalShadowMap,st),pn.state.spotShadowMap.length>0&&we.setValue(H,"spotShadowMap",pn.state.spotShadowMap,st),pn.state.pointShadowMap.length>0&&we.setValue(H,"pointShadowMap",pn.state.pointShadowMap,st)),vt.isSkinnedMesh){we.setOptional(H,vt,"bindMatrix"),we.setOptional(H,vt,"bindMatrixInverse");const Le=vt.skeleton;Le&&(Le.boneTexture===null&&Le.computeBoneTexture(),we.setValue(H,"boneTexture",Le.boneTexture,st))}vt.isBatchedMesh&&(we.setOptional(H,vt,"batchingTexture"),we.setValue(H,"batchingTexture",vt._matricesTexture,st),we.setOptional(H,vt,"batchingIdTexture"),we.setValue(H,"batchingIdTexture",vt._indirectTexture,st),we.setOptional(H,vt,"batchingColorTexture"),vt._colorsTexture!==null&&we.setValue(H,"batchingColorTexture",vt._colorsTexture,st));const Gn=St.morphAttributes;if((Gn.position!==void 0||Gn.normal!==void 0||Gn.color!==void 0)&&Z.update(vt,St,cn),(Xi||jt.receiveShadow!==vt.receiveShadow)&&(jt.receiveShadow=vt.receiveShadow,we.setValue(H,"receiveShadow",vt.receiveShadow)),(gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial)&&gt.envMap===null&&it.environment!==null&&(je.envMapIntensity.value=it.environmentIntensity),je.dfgLUT!==void 0&&(je.dfgLUT.value=Qy()),Xi){if(we.setValue(H,"toneMappingExposure",T.toneMappingExposure),jt.needsLights&&Rg(je,xs),Ht&&gt.fog===!0&&Et.refreshFogUniforms(je,Ht),Et.refreshMaterialUniforms(je,gt,j,ct,b.state.transmissionRenderTarget[N.id]),jt.needsLights&&jt.numLightProbeGrids>0){const Le=y;let Xe=0;for(const ti of b.state.lightProbeGridArray)ti.texture!==null&&(Le.textures[Xe]=ti.texture,Le.min[Xe]=ti.boundingBox.min,Le.max[Xe]=ti.boundingBox.max,Le.resolution[Xe]=ti.resolution,Le.intensity[Xe]=ti.intensity,Xe++);for(const ti in Le)Le[ti].length=Xe;je.probesSH.value=Le.textures,je.probesMin.value=Le.min,je.probesMax.value=Le.max,je.probesResolution.value=Le.resolution,je.probesIntensity.value=Le.intensity}nc.upload(H,zd(jt),je,st)}if(gt.isShaderMaterial&&gt.uniformsNeedUpdate===!0&&(nc.upload(H,zd(jt),je,st),gt.uniformsNeedUpdate=!1),gt.isSpriteMaterial&&we.setValue(H,"center",vt.center),we.setValue(H,"modelViewMatrix",vt.modelViewMatrix),we.setValue(H,"normalMatrix",vt.normalMatrix),we.setValue(H,"modelMatrix",vt.matrixWorld),gt.uniformsGroups!==void 0){const Le=gt.uniformsGroups;for(let Xe=0,ti=Le.length;Xe<ti;Xe++){const Bd=Le[Xe];Ot.update(Bd,cn),Ot.bind(Bd,cn)}}return cn}function Rg(N,it){N.ambientLightColor.needsUpdate=it,N.sunLights.needsUpdate=it,N.sunLightShadows.needsUpdate=it,N.directionalLights.needsUpdate=it,N.directionalLightShadows.needsUpdate=it,N.pointLights.needsUpdate=it,N.pointLightShadows.needsUpdate=it,N.spotLights.needsUpdate=it,N.spotLightShadows.needsUpdate=it,N.rectAreaLights.needsUpdate=it,N.hemisphereLights.needsUpdate=it}function Cg(N){return N.isMeshLambertMaterial||N.isMeshToonMaterial||N.isMeshPhongMaterial||N.isMeshStandardMaterial||N.isShadowMaterial||N.isShaderMaterial&&N.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return q},this.setRenderTargetTextures=function(N,it,St){const gt=lt.get(N);gt.__autoAllocateDepthBuffer=N.resolveDepthBuffer===!1,gt.__autoAllocateDepthBuffer===!1&&(gt.__useRenderToTexture=!1),lt.get(N.texture).__webglTexture=it,lt.get(N.depthTexture).__webglTexture=gt.__autoAllocateDepthBuffer?void 0:St,gt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(N,it){const St=lt.get(N);St.__webglFramebuffer=it,St.__useDefaultFramebuffer=it===void 0},this.setRenderTarget=function(N,it=0,St=0){q=N,z=it,L=St;let gt=null,vt=!1,Ht=!1;if(N){const Gt=lt.get(N);if(Gt.__useDefaultFramebuffer!==void 0){_t.bindFramebuffer(H.FRAMEBUFFER,Gt.__webglFramebuffer),D.copy(N.viewport),O.copy(N.scissor),$=N.scissorTest,_t.viewport(D),_t.scissor(O),_t.setScissorTest($),G=-1;return}else if(Gt.__webglFramebuffer===void 0)st.setupRenderTarget(N);else if(Gt.__hasExternalTextures)st.rebindTextures(N,lt.get(N.texture).__webglTexture,lt.get(N.depthTexture).__webglTexture);else if(N.depthBuffer){const le=N.depthTexture;if(Gt.__boundDepthTexture!==le){if(le!==null&&lt.has(le)&&(N.width!==le.image.width||N.height!==le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");st.setupDepthRenderbuffer(N)}}const $t=N.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(Ht=!0);const re=lt.get(N).__webglFramebuffer;N.isWebGLCubeRenderTarget?(Array.isArray(re[it])?gt=re[it][St]:gt=re[it],vt=!0):N.samples>0&&st.useMultisampledRTT(N)===!1?gt=lt.get(N).__webglMultisampledFramebuffer:Array.isArray(re)?gt=re[St]:gt=re,D.copy(N.viewport),O.copy(N.scissor),$=N.scissorTest}else D.copy(dt).multiplyScalar(j).round(),O.copy(F).multiplyScalar(j).round(),$=nt;if(St!==0&&(gt=E),_t.bindFramebuffer(H.FRAMEBUFFER,gt)&&_t.drawBuffers(N,gt),_t.viewport(D),_t.scissor(O),_t.setScissorTest($),vt){const Gt=lt.get(N.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+it,Gt.__webglTexture,St)}else if(Ht){const Gt=it;for(let $t=0;$t<N.textures.length;$t++){const re=lt.get(N.textures[$t]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+$t,re.__webglTexture,St,Gt)}}else if(N!==null&&St!==0){const Gt=lt.get(N.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Gt.__webglTexture,St)}G=-1};function Od(N){const it=lt.get(N);return(it.__readFormat!==N.format||it.__readType!==N.type)&&(it.__readFormat=N.format,it.__readType=N.type,it.__formatReadable=ht.textureFormatReadable(N.format),it.__typeReadable=ht.textureTypeReadable(N.type)),it}this.readRenderTargetPixels=function(N,it,St,gt,vt,Ht,Qt,Gt=0){if(!(N&&N.isWebGLRenderTarget)){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let $t=lt.get(N).__webglFramebuffer;if(N.isWebGLCubeRenderTarget&&Qt!==void 0&&($t=$t[Qt]),Array.isArray($t)&&($t=$t[0]),$t){const re=_t.getBoundFramebuffer(H.READ_FRAMEBUFFER);_t.bindFramebuffer(H.READ_FRAMEBUFFER,$t);try{const le=N.textures[Gt],ve=le.format,ee=le.type;N.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Gt);const xe=Od(le);if(xe.__formatReadable===!1){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(xe.__typeReadable===!1){ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}it>=0&&it<=N.width-gt&&St>=0&&St<=N.height-vt&&H.readPixels(it,St,gt,vt,kt.convert(ve),kt.convert(ee),Ht)}finally{_t.bindFramebuffer(H.READ_FRAMEBUFFER,re)}}},this.readRenderTargetPixelsAsync=async function(N,it,St,gt,vt,Ht,Qt,Gt=0){if(!(N&&N.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let $t=lt.get(N).__webglFramebuffer;if(N.isWebGLCubeRenderTarget&&Qt!==void 0&&($t=$t[Qt]),Array.isArray($t)&&($t=$t[0]),$t)if(it>=0&&it<=N.width-gt&&St>=0&&St<=N.height-vt){const re=_t.getBoundFramebuffer(H.READ_FRAMEBUFFER);_t.bindFramebuffer(H.READ_FRAMEBUFFER,$t);const le=N.textures[Gt],ve=le.format,ee=le.type;N.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Gt);const xe=Od(le);if(xe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(xe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Be=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Be),H.bufferData(H.PIXEL_PACK_BUFFER,Ht.byteLength,H.STREAM_READ),H.readPixels(it,St,gt,vt,kt.convert(ve),kt.convert(ee),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),_t.bindFramebuffer(H.READ_FRAMEBUFFER,re);const Pe=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await w1(H,Pe,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Be),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,Ht),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(Be),H.deleteSync(Pe),Ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(N,it=null,St=0){const gt=Math.pow(2,-St),vt=Math.floor(N.image.width*gt),Ht=Math.floor(N.image.height*gt),Qt=it!==null?it.x:0,Gt=it!==null?it.y:0;st.setTexture2D(N,0),_t.activeTexture(H.TEXTURE0),H.copyTexSubImage2D(H.TEXTURE_2D,St,0,0,Qt,Gt,vt,Ht),_t.unbindTexture()},this.copyTextureToTexture=function(N,it,St=null,gt=null,vt=0,Ht=0){let Qt,Gt,$t,re,le,ve,ee,xe,Be;const Pe=N.isCompressedTexture?N.mipmaps[Ht]:N.image;if(St!==null)Qt=St.max.x-St.min.x,Gt=St.max.y-St.min.y,$t=St.isBox3?St.max.z-St.min.z:1,re=St.min.x,le=St.min.y,ve=St.isBox3?St.min.z:0;else{const we=Math.pow(2,-vt);Qt=Math.floor(N.width*we),Gt=Math.floor(N.height*we),N.isDataArrayTexture?$t=Pe.depth:N.isData3DTexture?$t=Math.floor(Pe.depth*we):$t=1,re=0,le=0,ve=0}gt!==null?(ee=gt.x,xe=gt.y,Be=gt.z):(ee=0,xe=0,Be=0);const Ce=kt.convert(it.format),an=kt.convert(it.type);let jt;it.isData3DTexture?(st.setTexture3D(it,0),jt=H.TEXTURE_3D):it.isDataArrayTexture||it.isCompressedArrayTexture?(st.setTexture2DArray(it,0),jt=H.TEXTURE_2D_ARRAY):(st.setTexture2D(it,0),jt=H.TEXTURE_2D),_t.activeTexture(H.TEXTURE0),_t.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,it.flipY),_t.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,it.premultiplyAlpha),_t.pixelStorei(H.UNPACK_ALIGNMENT,it.unpackAlignment);const pn=_t.getParameter(H.UNPACK_ROW_LENGTH),Te=_t.getParameter(H.UNPACK_IMAGE_HEIGHT),gs=_t.getParameter(H.UNPACK_SKIP_PIXELS),cn=_t.getParameter(H.UNPACK_SKIP_ROWS),oa=_t.getParameter(H.UNPACK_SKIP_IMAGES);_t.pixelStorei(H.UNPACK_ROW_LENGTH,Pe.width),_t.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pe.height),_t.pixelStorei(H.UNPACK_SKIP_PIXELS,re),_t.pixelStorei(H.UNPACK_SKIP_ROWS,le),_t.pixelStorei(H.UNPACK_SKIP_IMAGES,ve);const Xi=N.isDataArrayTexture||N.isData3DTexture,xs=it.isDataArrayTexture||it.isData3DTexture;if(N.isDepthTexture){const we=lt.get(N),je=lt.get(it),Gn=lt.get(we.__renderTarget),Le=lt.get(je.__renderTarget);_t.bindFramebuffer(H.READ_FRAMEBUFFER,Gn.__webglFramebuffer),_t.bindFramebuffer(H.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Xe=0;Xe<$t;Xe++)Xi&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,lt.get(N).__webglTexture,vt,ve+Xe),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,lt.get(it).__webglTexture,Ht,Be+Xe)),H.blitFramebuffer(re,le,re+Qt,le+Gt,ee,xe,ee+Qt,xe+Gt,H.DEPTH_BUFFER_BIT,H.NEAREST);_t.bindFramebuffer(H.READ_FRAMEBUFFER,null),_t.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(vt!==0||N.isRenderTargetTexture||lt.has(N)){const we=lt.get(N),je=lt.get(it);_t.bindFramebuffer(H.READ_FRAMEBUFFER,P),_t.bindFramebuffer(H.DRAW_FRAMEBUFFER,U);for(let Gn=0;Gn<$t;Gn++)Xi?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,we.__webglTexture,vt,ve+Gn):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,we.__webglTexture,vt),xs?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,je.__webglTexture,Ht,Be+Gn):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,je.__webglTexture,Ht),vt!==0?H.blitFramebuffer(re,le,re+Qt,le+Gt,ee,xe,ee+Qt,xe+Gt,H.COLOR_BUFFER_BIT,H.NEAREST):xs?H.copyTexSubImage3D(jt,Ht,ee,xe,Be+Gn,re,le,Qt,Gt):H.copyTexSubImage2D(jt,Ht,ee,xe,re,le,Qt,Gt);_t.bindFramebuffer(H.READ_FRAMEBUFFER,null),_t.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else xs?N.isDataTexture||N.isData3DTexture?H.texSubImage3D(jt,Ht,ee,xe,Be,Qt,Gt,$t,Ce,an,Pe.data):it.isCompressedArrayTexture?H.compressedTexSubImage3D(jt,Ht,ee,xe,Be,Pe.width,Pe.height,$t,Ce,Pe.data):H.texSubImage3D(jt,Ht,ee,xe,Be,Qt,Gt,$t,Ce,an,Pe):N.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,Ht,ee,xe,Qt,Gt,Ce,an,Pe.data):N.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,Ht,ee,xe,Pe.width,Pe.height,Ce,Pe.data):H.texSubImage2D(H.TEXTURE_2D,Ht,ee,xe,Qt,Gt,Ce,an,Pe);_t.pixelStorei(H.UNPACK_ROW_LENGTH,pn),_t.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Te),_t.pixelStorei(H.UNPACK_SKIP_PIXELS,gs),_t.pixelStorei(H.UNPACK_SKIP_ROWS,cn),_t.pixelStorei(H.UNPACK_SKIP_IMAGES,oa),Ht===0&&it.generateMipmaps===!0&&it.mipmapsAutoUpdate===!0&&H.generateMipmap(jt),_t.unbindTexture()},this.initRenderTarget=function(N){lt.get(N).__webglFramebuffer===void 0&&st.setupRenderTarget(N)},this.initTexture=function(N){N.isCubeTexture?st.setTextureCube(N,0):N.isData3DTexture?st.setTexture3D(N,0):N.isDataArrayTexture||N.isCompressedArrayTexture?st.setTexture2DArray(N,0):st.setTexture2D(N,0),_t.unbindTexture()},this.resetState=function(){z=0,L=0,q=null,_t.reset(),zt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Me._getDrawingBufferColorSpace(t),e.unpackColorSpace=Me._getUnpackColorSpace()}}const ic=new B(0,1,0);function ss(n){return new ie({color:n,roughness:.84,flatShading:!0,side:de})}function Rs(n,t,e,i,s,r){const o=new B(...e),a=new B(...i).sub(o),c=o.addScaledVector(a,.5);n(t,new ze(s*.65,s,a.length(),5),c.toArray(),r).quaternion.setFromUnitVectors(ic,a.normalize())}function Im(){const n=new ue,t=[],e=[[0,0,0],[.19,.66,-.08],[.41,1,-.11],[.67,.78,.04],[1,0,.42]];for(let i=1;i<e.length;i++)for(const s of[-1,1]){const[r,o,a]=e[i-1],[c,l,u]=e[i],h=[a,r,o*.32],d=[u,c,l*.32],f=[a+s*o,r,0],p=[u+s*l,c,0];t.push(...h,...f,...d,...f,...p,...d)}return n.setAttribute("position",new Vt(t,3)),n.computeVertexNormals(),n}function tS(n){const t=new Ft,e=new Ft;t.name="Sylvaris";const i=ss(5778972),s=ss(16762459),r=ss(1274950),o=ss(8640810),a=new Dt({color:15269772,side:de}),c=ss(2408032);c.emissive.setHex(807458);const l=Im(),u=new Ft;t.add(u),Rs(n,u,[0,-.21,0],[0,.25,0],.06,i);for(const b of[-1,1]){const v=n(u,l,[0,.11,0],s);v.scale.set(.061,.34,.15),v.rotation.z=b*.61,n(u,new Hn(.084),[0,b*.2,0],a).scale.y=1.4}const h=new ze(.93,1,1,6),d=new ze(0,1,1,5),f=Array.from({length:28},(b,v)=>({segment:n(t,h,[0,0,0],v%4===0?r:c),barb:v%2?n(t,d,[0,0,0],v%4===1?a:o):null,leaf:v%4===3?n(t,l,[0,0,0],v%8===3?c:o):null})),p=new B,x=new B,m=new B,g=new B,M=new B;function _(b,v,S,A,T){u.rotation.set(S*Math.PI/2,v,-.26*(1-S),"YXZ"),p.set(0,.23,0).applyQuaternion(u.quaternion);for(const[R,I]of f.entries()){const E=(R+1)/f.length,P=E*4.85,U=Math.sin(b*3-5*E),z=v+T*E*E,L=.23+(A-.23)*E;x.set(.06+.47*(1-Math.cos(P))+E*U*.08,.22+.61*Math.sin(P)+E*.08,.28*Math.sin(E*5.5)-E*.37+U*E*.17),x.lerp(m.set(Math.sin(z)*L,.21*Math.sin(7*E-b*13)*E,Math.cos(z)*L),S);const q=.052-E*.026;if(m.subVectors(x,p),I.segment.position.lerpVectors(p,x,.5),I.segment.scale.set(q,m.length()+q*.5,q),m.normalize(),I.segment.quaternion.setFromUnitVectors(ic,m),I.barb){const G=R%4===1?-1:1;g.set(m.y,-m.x,0).lerp(M.set(Math.cos(z),.38,-Math.sin(z)),S).normalize().multiplyScalar(G).addScaledVector(m,-.52).normalize(),I.barb.position.copy(x).addScaledVector(g,.065),I.barb.scale.set(.049,.19,.049),I.barb.quaternion.setFromUnitVectors(ic,g),I.leaf&&(I.leaf.position.copy(x),I.leaf.scale.set(.085,R===f.length-1?.4:.26,.16),I.leaf.quaternion.setFromUnitVectors(ic,m.addScaledVector(g,-.85).normalize()),I.leaf.rotateY(.45*Math.sin(R+b)))}p.copy(x)}}const y=new Ft;e.add(y),y.position.set(0,.68,-.13);for(let b=-3;b<=3;b++){const v=n(y,l,[b*.088,0,-.05],b%2?r:c);v.scale.set(.167,1.02-Math.abs(b)*.13,.24),v.rotation.set(.41,0,Math.PI+b*.13)}const w=n(e,new Br(.225),[-.345,.59,0],i);w.scale.y=.72;for(let b=0;b<5;b++){const v=n(e,l,[-.27,.61,.15-.063*b],b%2?o:r);v.scale.set(.093,.38+b*.025,.15),v.rotation.set(-.18*b,0,1.84-.3*b)}return{whip:t,lash:_,leaves:e,cape:y,jade:c}}function eS(n,t,e){const i=new Ft,s=ss(4403769),r=ss(9461828),o=ss(13206087),a=new Dt({color:16746013}),c=new Dt({color:16772228}),l=new Br(1);function u(p,x,m,g,M=0){const _=n(p,l,x,g);return _.scale.set(...m),_.rotation.set(.18,.36+M,M),_}u(i,[0,.42,0],[.46,.36,.26],s),u(i,[0,.49,.228],[.18,.204,.074],a),n(i,new Hn(.12),[0,.5,.296],c).scale.y=1.26;const h=new Ft;e.add(h),u(h,[0,.136,-.026],[.197,.14,.194],r);const d=[],f=[-1,1].map((p,x)=>{const m=new Ft,g=new Ft;t[x].add(g),d.push(g),u(g,[0,-.19,0],[.16,.207,.15],s),u(g,[0,-.455,.025],[.15,.21,.16],r),u(g,[0,-.61,.07],[.154,.11,.204],s),u(h,[p*.133,-.045,.055],[.064,.094,.083],s),u(i,[p*.43,.575,0],[.286,.24,.295],r,p*.3),u(i,[p*.48,.663,0],[.25,.174,.249],o,p*.48),u(i,[p*.263,.49,.127],[.205,.165,.159],r,p*.22);for(let M=0;M<3;M++){const _=.13+M*.1;u(i,[p*(.13+.026*M),_,.11],[.138,.092,.098],M%2?r:s,p*.29)}Rs(n,i,[p*.12,.47,.285],[p*.27,.54,.282],.023,a),Rs(n,i,[p*.27,.54,.282],[p*.37,.51,.254],.015,a),Rs(n,i,[p*.46,.68,.238],[p*.51,.61,.254],.014,a),Rs(n,i,[p*.51,.61,.254],[p*.61,.65,.195],.019,a),Rs(n,g,[0,-.39,.167],[p*.053,-.47,.173],.012,a),Rs(n,g,[p*.053,-.47,.173],[-p*.002,-.51,.168],.012,a),u(m,[0,0,0],[.29,.297,.3],s),u(m,[0,.17,-.07],[.265,.17,.27],r,p*.3),u(m,[0,.11,.146],[.226,.064,.16],a);for(let M=0;M<4;M++)u(m,[(M-1.5)*.104,-.037,.203],[.08,.144,.117],M%2?o:r);return u(m,[-p*.2,-.048,.073],[.11,.15,.148],r,-p*.46),m});return{body:i,fists:f,boots:d,crown:h,core:c}}function nS(){const n=[],t=[];function e(c,l,u,h){const d=new Yt(h);n.push(...c,...l,...u);for(let f=0;f<3;f++)t.push(d.r,d.g,d.b)}const i=[],s=[],r=[],o=[7754570,4929331,3680811,6309175,9793107,5257520];for(let c=0;c<6;c++){const l=c*Math.PI/3,u=Math.cos(l),h=Math.sin(l);i.push([u,-.06,h]),s.push([u*.78,.52+u*.17,h*.85+.19]),r.push([u*.43+.12,.86+u*.14,h*.46+.33])}for(let c=0;c<6;c++){const l=(c+1)%6;e(i[c],i[l],s[l],3483690),e(i[c],s[l],s[c],o[c]),e(s[c],s[l],r[c],o[c]),e(r[c],s[l],r[l],c%2?8413776:11832687),e(r[c],r[l],[.12,.9,.33],c<3?14332554:12950128)}const a=new ue;return a.setAttribute("position",new Vt(n,3)),a.setAttribute("color",new Vt(t,3)),a}function iS(){const n=[],t=[],e=[],i=new Yt(14860177),s=new Yt(7885632);for(let o=0;o<=32;o++){const a=o/32,c=a*7.7,l=.56*(1-a),u=Math.sin(Math.PI*Math.sqrt(a))*.18;for(const d of[-1,1]){const f=l+d*u;n.push(f*Math.sin(c)+Math.min(0,a*6-1),.55-f*Math.cos(c),.65*a+d*u);const p=d>0?i:s;t.push(p.r,p.g,p.b,d>0?.78:.31)}const h=2*o;o&&e.push(h-2,h-1,h,h,h-1,h+1)}const r=new ue;return r.setAttribute("position",new Vt(n,3)),r.setAttribute("color",new Vt(t,4)),r.setIndex(e),r}function a0(n){const t=[],e=[],i=[],s=n?[[0,2826017,0],[.36,3746089,.84],[.66,6901830,.9],[.93,11569771,.68],[1,16768146,.9]]:[[0,14778409,0],[.48,16100939,.36],[.82,16767617,.96],[1,16774591,1]];for(let o=0;o<=32;o++){const a=o/32,c=(a-.5)*2.45,l=Math.sin(a*Math.PI)*(n?.46:.2);for(const[u,[h,d,f]]of s.entries()){const p=1-l*(1-h)*(1+.18*Math.sin(23*a+h));t.push(Math.sin(c)*p,l*h*h,Math.cos(c)*p);const x=new Yt(d);if(e.push(x.r,x.g,x.b,f*Math.min(1,l*20)),!o||!u)continue;const m=o*s.length+u,g=m-s.length;i.push(g-1,g,m,m,m-1,g-1)}}const r=new ue;return r.setAttribute("position",new Vt(t,3)),r.setAttribute("color",new Vt(e,4)),r.setIndex(i),r}const sS={ice:[1200279,2529253,7658239,15859711],grass:[3564566,7974681,13432134,16777154],wind:[419160,1488532,6419388,13565932],storm:[9781253,15239442,16762421,16775365]},c0=18;function ld(n){const t=[],e=[],i=[],s=sS[n].map(c=>new Yt(c)),r=[0,.43,.84,1];function o(c,l,u){for(let h=0;h<=c;h++){const d=h/c,f=Math.min(1,(1-d)*12,d*12);for(const[p,x]of r.entries()){const m=t.length/3;t.push(...u(d,x,h));const g=s[p];if(e.push(g.r,g.g,g.b,l*f*(p?1:.52)),!p||!h)continue;const M=m-r.length;i.push(M-1,M,m,m,m-1,M-1)}}}function a(){const c=new ue;return c.setAttribute("position",new Vt(t,3)),c.setAttribute("color",new Vt(e,4)),c.setIndex(i),c}return{add:o,finish:a}}function vh(n,t,e,i,s,r,o=0){const a=ld(n);return a.add(t,1,(c,l,u)=>{const h=e+(i-e)*c,d=u%7===3?.48:u%7===4?1.12:1,f=r*Math.sin(c*Math.PI)**.74*(1-l),p=s-f*d;return[p*Math.sin(h),c*o+f*.36,p*Math.cos(h)]}),a.finish()}const l0=Math.PI*2,rS=new B(1,0,0);function u0(n){const t=[],e=[],i=[],s=[1325079,2331181,9625384,16121754,13041475,5292064,1140011,404771].map(u=>new Yt(u)),r=64,o=s.length,a=n?2:1;function c(u,h,d,f){t.push(u,h,d),e.push(f.r,f.g,f.b)}for(let u=0;u<a;u++){let h=0;for(let d=0;d<=r;d++){const f=t.length/3,p=d/r,x=n?.94:1.76,m=l0*(u/a+p*x),g=n?1-p**4:Math.min(1,p*9,(1-p)*9),M=n?1-.46*p**3:.17*g,_=n?.18*g:.139,y=n?p*(u===1?2.12:2.56):0;for(let w=0;w<o;w++){const b=w*l0/o,v=M+_*Math.sin(b),S=s[n?(w+u)%o:[1,2,4,3,4,2,1,0][w]];if(n?c(Math.cos(m)*v,y+.17*Math.cos(b)*g,Math.sin(m)*v,S):c(p,Math.cos(m)*M+Math.sin(b)*_,Math.sin(m)*M+Math.cos(b)*_,S),!d)continue;const A=t.length/3-1,T=w===o-1?A+1-o:A+1;i.push(h+w,A,T,h+w,T,h+(w+1)%o)}if(h=f,d%(n?16:9)===6&&p<.89){let w=function(v,S,A,T){const R=Math.cos(m)*S-Math.sin(m)*A,I=Math.sin(m)*S+Math.cos(m)*A;n?c(R,y+v,I,s[T]):c(p+v*.12,R,I,s[T])};const b=t.length/3;w(0,M,0,1),w(.14,M+.16,.11,2),w(.46,M+.38,0,3),w(.14,M+.16,-.11,5),w(.16,M+.24,0,4);for(let v=0;v<4;v++)i.push(b+v,b+4,b+(v+1)%4)}}}const l=new ue;return l.setAttribute("position",new Vt(t,3)),l.setAttribute("color",new Vt(e,3)),l.setIndex(i),l}function oS(n,t){const e=new Dt({vertexColors:!0,side:de}),i=u0(!0),s=new Rt(u0(!1),e);s.name="Sylvaris tether",n.add(s);const r=[],o=new B;return{update(a,c){const l=a.vine;if(s.visible=!!l,l){const{target:h,tip:d,start:f}=l,p=c.tick-f,x=h?.position??d;n.worldToLocal(t.getWorldPosition(s.position)),o.set(x.x,.82,x.z).sub(s.position);const m=Math.min(1,(p+1)/5,(Se.vineVisualTicks-p)/8),g=Math.min(1,o.length()*.65+.25,m*2);s.scale.set(o.length()*m,g,g),s.quaternion.setFromUnitVectors(rS,o.normalize()),s.rotateX(p*.12)}let u=0;for(const h of c.entities.values()){const d=(h.rootedUntil??0)-c.timeSeconds;if(d<=0||!ne(h)?.hp)continue;if(u===r.length){const g=new Rt(i,e);g.name="Sylvaris bind",r.push(g),n.add(g)}const f=r[u++],p=Se.vineStun-d,x=Math.min(1,(p+.02)*7,d*7),m=(h.radius+.32)*(.78+.22*x);f.visible=!0,f.position.set(h.position.x,.06,h.position.z),f.scale.set(m,x*(.83+h.radius*.33),m),f.rotation.y=p*1.45+x*.97}for(let h=u;h<r.length;h++)r[h].visible=!1},dispose(){s.geometry.dispose(),i.dispose(),e.dispose()}}}const aS=new B(0,1,0);function cS(){const n=[],t=[],e=new Yt(16772522),i=new Yt(16759888),s=new Yt(3678749);function r(a,c,l,u,h){const d=Math.atan2(c.x-a.x,c.z-a.z)+Math.PI/2,f=oe(a,d,-l),p=oe(a,d,l),x=oe(c,d,l*.38);for(const m of[f,p,x,x,c,f])n.push(m.x,u,m.z),t.push(h.r,h.g,h.b,.96)}for(let a=0;a<9;a++){const c=a*.698+.19*Math.sin(7*a);let l=oe({x:0,z:0},c,.07);for(let u=1;u<=6;u++){const h=oe({x:0,z:0},c+Math.sin(a*4+u*3.85)*.13,.07+u*(.136+.018*Math.cos(a))),d=.024-.0026*u;r(l,h,d*2,0,s),r(l,h,d,.004,(a+u)%3?i:e),(u===3||u===5)&&r(l,oe(l,c+Math.sin(a+u)*1.47,.19),d*.75,.005,e),l=h}}const o=new ue;return o.setAttribute("position",new Vt(n,3)),o.setAttribute("color",new Vt(t,4)),o}function lS(n,t){const e=new Ft,i=n?oS(e,t):void 0,s=(K,et=1)=>new Dt({color:K,side:de,transparent:!0,depthWrite:!1,opacity:et}),r=cS(),o=vh("grass",28,-Se.halfAngle,Se.halfAngle,1,.31),a=new Dt({vertexColors:!0,transparent:!0,side:de,depthWrite:!1}),c=n?[]:Array.from({length:12},(K,et)=>{const ct=a.clone();return ct.opacity=(et+1)/12,ct}),l=K=>c[Math.max(0,Math.ceil(K*12)-1)],u=s(11593272,.95),h=s(n?15269781:16772254),d=s(n?10213171:16759380,.68),f=s(n?9552165:15774836,.23),p=new ie({color:n?5949496:9197121,flatShading:!0,side:de,emissive:n?1527051:3281683}),x=new ie({color:n?3175221:4602183,flatShading:!0}),m=new ie({color:15049812,flatShading:!0,emissive:6497539}),g=new ze(.91,1.08,1,6),M=new Dt({vertexColors:!0,side:de}),_=iS(),y=nS(),w=a0(!1),b=a0(!0),v=s(13082748,.32),S=new Br(1),A=n?Im():S,T=new Hn(1),R=new be(.96,1,64),I=new be(.77,1,64),E=vh("grass",21,-.81,.81,1,.185),P=[];let U=0;function z(K,et,ct,j,ut,pt=ut,dt=ut){if(U===P.length){const nt=new Rt(K,et);e.add(nt),P.push(nt)}const F=P[U++];return F.visible=!0,F.geometry=K,F.material=et,F.position.set(ct.x,j,ct.z),F.scale.set(ut,pt,dt),F.rotation.set(0,0,0),F}function L(K,et,ct,j,ut=!1){z(ut?I:R,j,K,ct,et).rotation.x=-Math.PI/2}function q(K,et,ct,j,ut){if(ct<.02)return;const pt=z(g,x,K,ct*.29,j,ct*.76,j);pt.rotation.set(ut,et,0,"YXZ");const dt=oe(K,et,ct*.36*Math.sin(ut));z(g,d,dt,ct*.66,j,ct*.13,j).rotation.copy(pt.rotation);const F=oe(K,et,ct*.55*Math.sin(ut));z(g,p,F,ct*.84,j*.98,ct*.32,j*.98).rotation.copy(pt.rotation),z(g,m,F,ct,j*.87,.055,j*.88).rotation.copy(pt.rotation)}function G(K,et,ct,j,ut,pt,dt=!1,F=a){z(dt?w:b,F,K,ct,j,pt,ut).rotation.y=et}function W(K,et,ct,j){z(y,M,K,0,j,ct,j*.78).rotation.y=et}function D(K,et){const{center:ct,facing:j,radius:ut,start:pt}=K,dt=Math.min(1,et*5,(1-et)*2.25),F=Math.floor(pt/2)%2?1:-1,nt=ut*(.87+.17*Math.cos(pt*2))*dt,rt=j+F*Math.PI/2,X=oe(ct,rt,.29);W(X,rt+.64,nt*2.5,nt),W(oe(ct,rt,-.26),rt+3.5,nt*1.32,nt*.84),z(T,d,ct,.07,.085*dt,.042,.45*dt).rotation.y=j;const V=oe(X,rt,.08+et*(.61+.3*Math.cos(pt)));z(S,v,V,.13+et*.32,.46*dt,.35*dt,.61*dt).rotation.y=j,pt%4<2&&(z(_,a,V,.09,dt*.84,dt,dt*.94).rotation.y=rt-Math.PI/2),z(S,p,V,.17+Math.sin(et*Math.PI)*.74,nt*.37).rotation.set(et*6,pt,et*4)}function O(K,et){const{center:ct,facing:j,radius:ut}=K,pt=ut*(1-et*et);z(T,h,ct,.98,pt*.45,pt*.8).rotation.y=j;for(let dt=0;dt<7;dt++){const F=j+dt*2*Math.PI/7,nt=pt*(dt%2?.66:.98),rt=oe(ct,F,ut*(.32+et*.74));z(T,dt%2?d:h,rt,1.01+et*Math.cos(dt),.12*nt,.16*nt,.74*nt).rotation.set(-.48*Math.cos(dt),F,0,"YXZ")}}function $(K,et){const{center:ct,radius:j,move:ut}=K,pt=ut==="quake",dt=j*Math.min(1,.17+et*2.72),F=Math.min(1,(1-et)*2.6),nt=Math.sin(Math.PI*Math.sqrt(et)),rt=pt?9+Math.round(j*1.8):10,X=l(Math.min(1,(1-et)**2*2.2));z(r,X,ct,.067,dt,1,dt).rotation.y=j*1.78,et<.7&&L(ct,j,.065,f),et<.36&&L(ct,dt,.09,h);for(let V=0;V<3&&et<.81;V++){const at=V*Math.PI*2/3+j+et*.68,J=l((.81-et)*.89);G(ct,at,.095,dt,dt,nt*1.28,!1,J),G(ct,at-et,.12,dt*.86,dt*.86,nt*.84,!0,J)}for(let V=0;V<rt;V++){const at=(V+.19*Math.sin(V*4))*2*Math.PI/rt+j*.42,J=.78+Math.cos(V*7.7)*.22,tt=Math.min(j*.16,.72)*J,ot=oe(ct,at,dt-tt*.68),Mt=nt*J*(pt?.85+j*.22:j*.32);W(ot,at+.48*Math.cos(V*3.7),Mt,tt*F);const Tt=oe(ot,at+1.28,tt*.94);z(S,v,Tt,.09+Mt*.22,tt*1.52*F,Mt*.59,tt*F).rotation.y=at,V%3===0&&(z(_,X,Tt,.08,tt*1.92,Mt*.92,tt*1.82).rotation.y=at-1.19),V%2===0&&(W(oe(ot,at-.92,-.52*tt),at-.49,Mt*.59,tt*.77*F),z(T,h,oe(ot,at,-tt),Mt*.54,.062*F,Mt*.78,.09*F).rotation.set(.53,at,0,"YXZ"));const Ct=oe(ct,at+.12,dt*(.72+.42*et));z(S,V%3?p:h,Ct,.2+Mt*1.56,.14*F,.22*F).rotation.set(V+et*7,at,et*9)}}function Y(K,et,ct){const{center:j,facing:ut,move:pt,radius:dt}=K,F=et/K.duration,nt=Math.sin(Math.PI*F);if(pt==="rubble")return D(K,F);if(pt==="stone-hit")return O(K,F);if(pt==="guard"){for(const X of[-1,1]){const V=dt*(.92+.22*nt);G(ct,ut+X*Math.PI/2+F*2,.12+F*1.6,V,V,nt*1.65,!0)}return}if(pt==="slam"||pt==="quake"||pt==="crash"){$(K,F);return}if(pt==="clap"){const X=oe(j,ut,Ne.clapCenter),V=dt-Ne.clapCenter;for(const at of[-1,1]){const J=ut+at*Math.PI/2,tt=oe(X,J,.33+V*1.15*(1-Math.min(1,F*2)));q(tt,J,1.45*nt,.42*nt,-.23);const ot=oe(tt,J,(1-F)*.76);G(ot,J+Math.PI,.48,nt*V,nt,nt*1.6),G(ot,J+Math.PI,1.1,nt*V,.92*nt,nt,!0),z(_,a,ot,.12,nt,nt,nt).rotation.y=J+Math.PI/2}if(F>.36){z(T,h,X,.91,.25*nt,1.35*nt,.22*nt).rotation.y=ut;for(let at=0;at<8;at++){const J=at*Math.PI/4;z(T,at%2?d:h,oe(X,J,V*1.65*(F-.27)),.94+.38*Math.cos(at),.072*nt,.08*nt,.7*nt).rotation.y=J}}return}if(pt==="ram"||pt==="punch"){const X=pt==="ram";if(!X){const V=dt*(.52+.48*Math.sin(Math.PI*Math.sqrt(F))),at=ut+.64-1.52*F;G(j,at,.64,1.64*nt,V,nt),G(j,at-.13,.84,1.54*nt,V*.98,nt,!0),G(j,ut,.08,1.15*nt,V*.71,.58)}for(let V=0;V<5;V++){const at=Math.max(0,Math.min(1,(F-V*.075)/.7)),J=Math.sin(at*Math.PI),tt=oe(j,ut,dt*(X?(V+1)/5:1-V*.17));if(X){q(tt,ut,J*(1.12+V*.26),.5*J,.42);const ot=oe(tt,ut+Math.PI/2,V%2?.52:-.52);W(ot,ut,J*(1+V*.21),.44*J),G(tt,ut,.11,J*1.39,J*.83,J*1.18),z(_,a,ot,.08,J,1.28*J,J).rotation.y=ut-Math.PI/2}for(const ot of[-1,1]){const Mt=ut+ot*(X?.8:-.78),Tt=oe(tt,ut+ot*Math.PI/2,Ne.halfWidth*(X?.6:.42)*J);z(T,V%2?d:h,Tt,.12+J*.52,.1*J,.16*J,.72*J).rotation.y=Mt,z(S,p,Tt,J*(.95+V*.13),.14*J).rotation.set(F*6,V,Mt)}}return}if(pt==="thorn"){const X=oe(j,ut,dt/2),V=Math.min(1,(1-F)*2.4);z(T,u,X,.88,.29*V,.15*V,dt/2).rotation.y=ut;const at=oe(j,ut,dt);for(let J=0;J<7;J++){const tt=ut+(J-3)*.81,ot=oe(at,tt,F*1.25);z(A,J%2?u:h,ot,.85+nt*(J%3)*.44,.12*V,.52*V,.2*V).rotation.set(.78+F,tt,J+F*4,"YXZ")}z(T,h,X,.94,.15*V,.12*V,dt/2).rotation.y=ut;for(let J=1;J<=6;J++){const tt=J%2?1:-1,ot=oe(j,ut,dt*J/7),Mt=oe(ot,ut+tt*Math.PI/2,.22*V);z(A,J%2?u:h,Mt,.96,.23*V,.59*V,.18*V).rotation.set(Math.PI/2,ut+tt*.65,0,"YXZ")}for(const J of[-1,1]){const tt=oe(X,ut+Math.PI/2,J*(.18+F*.56));z(T,d,tt,.81,.048*V,.05*V,dt*.46).rotation.y=ut+J*.064;for(let ot=0;ot<6;ot++){const Mt=oe(j,ut,dt*((ot*.16+F*.3)%1)),Tt=oe(Mt,ut+Math.PI/2,J*(.28+nt*(.54+.44*Math.sin(ot*4)))),Ct=Math.sqrt(1-F);z(A,ot%3===1?u:ot%3?p:h,Tt,.92+Math.cos(5*ot)*nt*.86,.18*Ct,.65*Ct,.3*Ct).rotation.set(1.22+.5*Math.sin(ot*2),ut+J*(.44+.7*F),J*(ot+F*7),"YXZ")}}return}const rt=dt*Math.min(1,.12+2.3*F);F<.76&&L(j,rt,.062,d),L(j,rt*(.8+F*.2),.052,f,!0);for(let X=0;X<18;X++){const V=X*Math.PI/9,at=oe(j,V,rt*(.87+.1*Math.sin(7*X))),J=nt;z(A,X%3?d:h,at,.13+(.72+Math.cos(X)*.45)*nt,.084*J,.22*J).rotation.set(X+5*F,V,F*6)}}return{root:e,update(K,et){U=0;const ct=K.fighter,{position:j,facing:ut}=K,{tick:pt,timeSeconds:dt}=et;if(e.rotation.y=-ut,e.position.set(-j.x,0,-j.z).applyAxisAngle(aS,-ut),i?.update(ct,et),ct.rush){const V=ct.rush.facing,at=oe(j,V,.18);G(at,V,.36,1.14,1.15,1.53),G(at,V,.89,1.08,1.12,.74,!0);for(const J of[-1,1]){const tt=oe(j,V+Math.PI/2,J*.76);G(tt,V+J*.84,.1,.83,.56,1.3)}}if(ct.quake){const V=(pt-ct.quake.start)/Ne.stompTicks-ct.quake.index,at=Ne.quakeRadii[ct.quake.index];L(j,.74,.07,x,!0);const J=at*(1-V*.83);for(let tt=0;tt<3;tt++)G(j,V*2.6+tt*2.094,.074,J,J,.38,!0);V>.65&&L(j,at,.075,f)}for(const V of ct.effects)Y(V,pt-V.start,j);for(const V of ct.waves){const at=(pt-V.start)/V.duration,J=eg(V,pt),tt=V.move==="reverse"||V.move==="spin"?-1:1,ot=Se.arcRadius,Mt=tt*(V.move==="lash"?.42:.23);z(o,a,J,.89,ot).rotation.set(0,V.facing,Mt,"YXZ");for(let Tt=0;Tt<12;Tt++){const Ct=(at*1.8+Tt*.618)%1,H=(Tt/11-.5)*1.96,Kt=oe(J,V.facing+H,ot-Ct*.82),Wt=1-Ct;z(A,Tt%3?p:h,Kt,.85+Mt*Math.sin(H)*ot+Ct*.42,.15*Wt,.49*Wt,.19*Wt).rotation.set(1.23,V.facing+H,6*Ct+Tt,"YXZ")}}if(ct.storm){const{start:V,duration:at,radius:J,empowered:tt,facing:ot}=ct.storm,Mt=pt-V,Tt=ot+Mt*Math.PI/15,Ct=Math.min(1,(Mt+1)/5,(at-Mt)/8),H=1-Mt%Se.pulseTicks/Se.pulseTicks;L(j,J,.065,f);for(let Kt=0;Kt<3;Kt++){const Wt=Tt+Kt*Math.PI*2/3,ht=J*(.94+.06*H),_t=.14*Math.sin(Wt)*Ct;z(E,a,j,.81,ht,Ct,ht).rotation.set(0,Wt,_t,"YXZ"),tt&&z(E,a,j,.65,ht*.74,Ct,ht*.74).rotation.set(0,Wt-.51,-_t,"YXZ")}for(let Kt=0;Kt<24;Kt++){const Wt=(Mt/50+Kt*.618)%1,ht=Tt*(Kt%2?.71:.48)+Kt*2.4,_t=J*(.36+.59*Wt+.07*Math.cos(3*ht)),xt=oe(j,ht,_t),lt=Math.sin(Wt*Math.PI)*Ct;z(A,Kt%4===0?h:Kt%4===1?d:p,xt,.12+Wt*2.14,.17*lt,.62*lt,.28*lt).rotation.set(1.09,ht+1.34,Wt*6+Kt,"YXZ")}}for(const[V,at]of ct.marks){const J=V.position,tt=1.1+V.radius*1.4+Math.sin(dt*5)*.09;for(let ot=0;ot<at.count;ot++){const Mt=oe(J,1.57,(ot-(at.count-1)/2)*.24);z(T,h,Mt,tt,.104,.216).rotation.y=dt*3,z(T,d,Mt,tt,.151,.29).rotation.y=dt*3}}const F=ct.pressed===null?0:pt-ct.pressed,nt=n&&F>=10&&pt>=ct.ultimate&&K.energy>=30,rt=nt?Math.min(1,F/Se.chargeTicks):0;nt&&L(j,.83+rt*.63,.086,d);const X=nt?15:ct.sap===5?9:0;for(let V=0;V<X;V++){const at=dt*4.5+V*2.4,J=(dt*1.6+V/X)%1,tt=oe(j,at,.7+(1-J)*(nt?1.4:.34));z(A,V%3?p:h,tt,.15+J*1.7,.085,.24).rotation.set(at,at,J*6)}if(K.dash.endTick!==null||n&&Math.hypot(K.movement.x,K.movement.z)){const V=K.dash.endTick!==null?K.dash.direction:K.movement;for(let at=0;at<7;at++){const J=(dt*3+at/7)%1,tt=oe(j,Math.atan2(V.x,V.z),-J*(K.dash.endTick?3.3:1.4)),ot=(n?.08:.19)*(1-J);z(A,p,{x:tt.x+.28*Math.sin(at),z:tt.z},.12+J*.41,ot,ot*2.6).rotation.z=at+J*4}}!n&&K.armor===0&&L(j,.68+Math.sin(dt*7)*.073,.09,d);for(let V=U;V<P.length;V++)P[V].visible=!1},dispose(){i?.dispose();for(const K of new Set([o,r,a,...c,u,S,A,T,y,_,w,b,M,v,R,I,g,m,E,h,d,f,p,x]))K.dispose()}}}const uS=.82,sc=36,Ic=1.68,Lm=1.14;function Ar(n,t){return(n==="left"?-1:1)*(1.06-1.92*t)}function h0(n,t,e){const i=t.facing+Ar(t.type,e);return{x:n.x+Ic*Math.sin(i),z:n.z+Ic*Math.cos(i)}}const hS=21,rc={speed:60,radius:2,direct:1.5,splash:.6};function dS(){return{pressed:null,next:0,secondary:0,ultimate:0,dashUntil:0,dashSpent:!1,ring:!1,rains:[],waves:[],ridges:[],get wave(){return this.waves.at(-1)??null},get ridge(){return this.ridges.at(-1)??null},hook:null,left:!0,serial:0,pose:null,zones:[],hits:[],sparks:[],burns:new Map}}const as={ice:180,fire:240},km=Math.ceil(Io*60),Ur={rain:15,ring:30},oc=3.15,Ls=24,Lc=48,kc=2.95;function ks(n,t,e,i,s,r=0,o,a){const c=Jt(n.state),l=t+":"+ ++c.caster.serial;n.dispatch({type:"attack",attack:{id:l,sourceId:c.id,targetId:o?.id,origin:a,area:{shape:"circle",center:e,radius:i},impact:r?"heavy":"light",stunSeconds:r,lift:r,damage:s}}),n.dispatch({type:"attack-ended",attackId:l})}function fS(n,t,e,i=ae){const{x:s,z:r}=n.position,o=t?t.x-s:Math.sin(n.facing)*2,a=t?t.z-r:Math.cos(n.facing)*2,c=Math.min(1,e/(Math.hypot(o,a)||1));return{x:Math.max(-i.halfWidth,Math.min(i.halfWidth,s+o*c)),z:Math.max(-i.halfDepth,Math.min(i.halfDepth,r+a*c))}}function Ga(n,t,e,i=n.state.tick){const{state:s}=n,{tick:r,frost:o}=s,a=Jt(s),c=a.caster;if(!Ke(a,r))return;const l=a.hero,u=l.form==="ice",h=fS(a,e,u?13:48,s.bounds),d=o&&r<o.end?o:void 0,f=Qn(l,20)+(d?.bonus??0);if(t==="hold"){if(r<c.ultimate)return;if(u){if(!a.energy||o&&!a.training)return;const w=a.energy;zr(a,w),s.frost={start:r,end:r+600,bonus:w/2,slow:.3},c.ultimate=mi(a,r,600),c.next=r,c.pose={type:"slam",start:r}}return}if(t==="secondary"){if(r<c.secondary||c.pressed!==null)return;if(u){c.secondary=mi(a,r,180);const w=a.position,b=Math.hypot(h.x-w.x,h.z-w.z);c.pose={type:"ridge",start:r},c.ridges.push({id:"ridge:"+ ++c.serial,start:r,from:w,to:h,ticks:Math.max(1,Math.ceil(b/.85)),scale:d?1.5:1,damage:d?f:f*.45})}else a.energy>=Ur.rain&&(zr(a,Ur.rain),c.secondary=mi(a,r,240),c.rains.push({center:h,start:r,damage:f*.65}),c.pose={type:"rain",start:r});return}const p=a.dash.endTick,x=!c.dashSpent&&(i<c.dashUntil||p!==null&&i===p);if(!x&&r<c.next)return;c.next=r+Math.ceil((u?22:19)/(l.haste*(d?2:1)));const m=x&&!u,g=f*(!m&&Math.random()*100<l.cr?l.cd:1),M=h.x-a.position.x,_=h.z-a.position.z,y=M||_?Math.atan2(M,_):a.facing;if(x&&(c.dashSpent=!0,c.dashUntil=0),x&&u)c.pose={type:"slam",start:r},c.zones.push({type:"slam",center:a.position,facing:y,radius:2.4,start:r,end:r+31}),ks(n,"slam",a.position,2.4,g*1.25,.55);else if(u){const w=c.left?"left":"right";c.pose={type:w,start:r},c.hook={type:w,id:w+":"+ ++c.serial,start:r,damage:g,ticks:Math.min(8,c.next-r),facing:y},c.left=!c.left}else{const w=m?"arrow":"bolt";c.pose={type:w,start:r},c.sparks.push({type:w,origin:a.position,position:a.position,angle:y,damage:m?f:g*.65,end:r+130})}}function pS(n,t,e){const i=n.state.tick;function s(o,a,c,l,u=0,h){n.dispatch({type:"attack",attack:{id:o.id,sourceId:t.id,origin:h,area:{shape:"capsule",from:a,to:c,radius:l},impact:u?"heavy":"light",damage:o.damage,stunSeconds:u,lift:u}}),i-o.start+1===o.ticks&&n.dispatch({type:"attack-ended",attackId:o.id})}const r=e.hook;if(r){const o=i-r.start;o<r.ticks?s(r,h0(t.position,r,o/r.ticks),h0(t.position,r,(o+1)/r.ticks),Lm):o>=r.ticks+6&&(e.hook=null)}for(const o of e.ridges){const a=i-o.start;a<o.ticks&&s(o,Jn(o.from,o.to,a/o.ticks),Jn(o.from,o.to,(a+1)/o.ticks),uS*o.scale,.55,o.from)}e.ridges.length&&(e.ridges=e.ridges.filter(o=>i-o.start<o.ticks+sc))}const Dm=120;function Nm(n,t,e,i){const s=n.burns.get(t),r=e+(i==="wave"||i==="ring"?Dm:180);n.burns.set(t,{start:s?.start??e,next:s?.next??e+30,end:Math.max(r,s?.end??0),strongUntil:i==="wave"?r:s?.strongUntil??0}),t.burningUntil=Math.max(t.burningUntil??0,r/60)}function d0(n,t,e){t.ring||e<t.ultimate||n.energy<Ur.ring||!Ke(n,e)||(zr(n,Ur.ring),t.ring=!0)}function Va(n,t,e,i){t.ring&&(t.ring=!1,t.ultimate=mi(n,e,420),!(!i||!Ke(n,e))&&(t.pose={type:"wave",start:e},t.waves.push({center:{...n.position},radius:kc,damage:Qn(n.hero,20)*1.4,hit:new Set})))}function mS(n,t,e,i,s){const{tick:r,entities:o}=n.state;let a,c=1/0;const l={x:i.x-e.x,z:i.z-e.z};for(const d of o.values()){if(d.kind==="player"||!ne(d)?.hp)continue;const f={x:e.x-d.position.x,z:e.z-d.position.z},p=Su(f,l,d.radius+.12);p<=1&&p<c&&(a=d,c=p)}if(!a)return!1;const u={...a.position},h=rc.radius;t.zones.push({type:"arrow",center:u,radius:h,start:r,end:r+19}),ks(n,"arrow",u,.12,s*rc.direct,0,a,e);for(const d of o.values())d===a||d.kind==="player"||!ne(d)?.hp||Un({shape:"circle",center:u,radius:h},d)&&ks(n,"arrow",u,h,s*rc.splash,0,d,u);return!0}function gS(n,t,e){const{state:i}=n,s=i.tick,r=i.bounds??ae,o=Jt(i);for(const a of t.rains){const c=s-a.start;(c===Ls||c===Ls+Lc)&&ks(n,"rain",a.center,oc,a.damage)}if(t.rains.length&&(t.rains=t.rains.filter(a=>s-a.start<=Ls+Lc+24)),t.ring||t.waves.length){for(const a of i.entities.values())if(!(a===o||!ne(a)?.hp)){t.ring&&Math.hypot(a.position.x-o.position.x,a.position.z-o.position.z)<=kc+a.radius&&Nm(t,a,s,"ring");for(const c of t.waves){if(c.hit.has(a))continue;const l=Math.hypot(a.position.x-c.center.x,a.position.z-c.center.z),u=c.radius===kc?0:c.radius-.65;l+a.radius>=u&&l-a.radius<=c.radius&&(c.hit.add(a),ks(n,"wave",a.position,.1,c.damage,0,a,c.center))}}t.waves=t.waves.filter(a=>{a.radius+=24*e;const c=Math.hypot(r.halfWidth+Math.abs(a.center.x),r.halfDepth+Math.abs(a.center.z));return a.radius<=c+1})}t.sparks=t.sparks.filter(a=>{const c=a.position,l=(a.type==="arrow"?rc.speed:hS)*e,u={x:c.x+Math.sin(a.angle)*l,z:c.z+Math.cos(a.angle)*l},h=yn(c,u,.12,sn(i)),d=a.position=Jn(c,u,h?.fraction??1),f=(p=!1)=>t.zones.push({type:"bolt",center:d,radius:1.42,start:s,end:s+26,blocked:p});if(a.type==="arrow"){if(mS(n,t,c,d,a.damage))return!1}else for(const p of i.entities.values())if(!(p.kind==="player"||!ne(p)?.hp||!Un({shape:"capsule",from:c,to:d,radius:.18},p)))return f(),ks(n,"bolt",p.position,.2,a.damage,0,p,c),!1;return h&&($c(h.obstacle)&&Yc(i,h.obstacle),f(!0)),!h&&s<a.end&&Math.abs(d.x)<r.halfWidth&&Math.abs(d.z)<r.halfDepth});for(const[a,c]of t.burns){const l=ne(a);if(s>c.end||!l?.hp||i.entities.get(a.id)!==a){t.burns.delete(a);continue}if(s>=c.next){c.next+=30;const u=s>c.strongUntil-Dm&&s<=c.strongUntil,h=(2+Math.min(12,l.maxHp*.012))*(u?1.75:1);ks(n,"burn",a.position,.1,h,0,a)}}}const xS={command(n,t){const e=Jt(t.state),i=e?.caster;if(!e||!i)return;const s=t.state.tick;if(n.type==="secondary"&&Ga(t,"secondary",n.aim),n.type==="primary")if(n.phase==="pressed")Ke(e,s)&&(i.pressed=s);else{const r=i.pressed;if(i.pressed=null,r===null)return;if(n.phase!=="released"){Va(e,i,s,!1);return}n.gesture==="tap"&&!i.ring?Ga(t,"tap",n.aim,r):e.hero?.form==="fire"?(d0(e,i,s),Va(e,i,s,!0)):s-r>=as.ice&&Ga(t,"hold",n.aim)}},event(n,{state:t}){const e=Jt(t),i=e?.caster;if(!e||!i||(n.type==="dash-started"&&n.entityId===e.id&&(i.dashSpent=!1,i.dashUntil=0),n.type==="dash-ended"&&n.entityId===e.id&&!i.dashSpent&&(i.dashUntil=t.tick+15),(n.type==="input-cancelled"||n.type==="dash-started"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy"&&e.damageTakenMultiplier===1)&&(i.pressed=null,Va(e,i,t.tick,!1)),n.type!=="hit"||n.sourceId!==e.id||n.damage<=0||e.hero?.form!=="fire"))return;const s=n.attackId.split(":")[0];if(s!=="bolt"&&s!=="rain"&&s!=="wave"&&s!=="arrow")return;const r=t.entities.get(n.targetId);if(!r)return;const{tick:o}=t,a=s==="wave"||s==="arrow"&&!i.hits.some(c=>c.strong&&c.start===o);i.hits.push({center:{...r.position},radius:r.radius,strong:a,start:o,end:o+(a?27:17),angle:Math.atan2(r.position.x-e.position.x,r.position.z-e.position.z)}),s!=="arrow"&&(Nm(i,r,t.tick,s),e.energy=Math.min(e.maxEnergy,e.energy+3))},step(n,t){const{state:e}=t,i=Jt(e),s=i?.caster;if(!i||!s)return;e.frost&&e.tick>=e.frost.end&&delete e.frost,e.frost&&(e.frost.slow=.3+.6*(e.tick-e.frost.start)/599);const r=i.hero?.form==="ice";!r&&s.pressed!==null&&e.tick-s.pressed>=km&&d0(i,s,e.tick),s.pressed!==null&&e.tick-s.pressed>=(r?as.ice:as.fire)&&(s.pressed=null,r?Ga(t,"hold",e.aim):Va(i,s,e.tick,!0)),s.zones=s.zones.filter(o=>o.end>e.tick),s.hits=s.hits.filter(o=>o.end>e.tick),r?pS(t,i,s):gS(t,s,n)}};function vS(n,t){const e=n.caster,i=n.hero?.form==="ice",s=i?as.ice:as.fire,r=o=>((o-t.tick)/60).toFixed(1);return e.pressed!==null?e.ring?"Vòng lửa · Thả để quét · "+r(e.pressed+as.fire)+" s":e.ultimate>t.tick?"Hồi chiêu · "+r(e.ultimate)+" s":n.energy<(i?1:30)?"Thiếu Mana":(i?"Băng vực ":"Vòng lửa ")+Math.floor((t.tick-e.pressed)*100/s)+"%":t.frost?"Cuồng nộ "+r(t.frost.end)+" s · +"+t.frost.bonus+" DMG":e.dashUntil>t.tick?i?"Chạm trái · Đập đất":"Chạm trái · Tên lửa":(e.secondary>t.tick?"Phải "+r(e.secondary)+" s":"Phải sẵn sàng")+(e.ultimate>t.tick?" · Giữ "+r(e.ultimate)+" s":" · Giữ sẵn sàng")}const MS=`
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
  }`,Um=`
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
`,_S=Um+`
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
  }`,yS=`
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
`,SS=Um+yS+`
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
  }`,bS=2*Math.PI,Wl={mantle:0,wave:1,seal:2},wS={shot:0,lance:1,arrow:2,wisp:3,burst:4,ember:5,slash:6,bloom:7,blaze:8};function f0(n,t,e){const i=new od;i.setAttribute("position",new Vt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),i.setIndex([0,1,2,0,2,3]);function s(d,f){const p=new Lr(new Float32Array(e*f),f);return i.setAttribute(d,p.setUsage(No)),p}const r=s("anchor",3),o=s("tail",3),a=s("params",4),c={time:{value:0},bounds:{value:new Lt}},l=new dn({defines:t?{ON_FLOOR:1}:{},uniforms:c,vertexShader:MS,fragmentShader:t?_S:SS,transparent:!0,depthWrite:!1,side:de,forceSinglePass:!0}),u=new Rt(i,l);u.frustumCulled=!1,u.renderOrder=t?1:2,n.add(u);let h=0;return{add(d,f,p,x,m,g,M,_=0,y=0,w=0){h>=e||(r.setXYZ(h,f,p,x),a.setXYZW(h,m,d,g,M),o.setXYZ(h,_,y,w),h++)},finish(d){const f=d.bounds??ae;if(c.time.value=d.timeSeconds,c.bounds.value.set(f.halfWidth,f.halfDepth),u.visible=h>0,i.instanceCount=h,h)for(const p of[r,o,a])p.clearUpdateRanges(),p.addUpdateRange(0,h*p.itemSize),p.needsUpdate=!0;h=0},dispose(){n.remove(u),i.dispose(),l.dispose()}}}function ES(n){const t=f0(n,!0,96),e=f0(n,!1,1800),{shot:i,lance:s,arrow:r,wisp:o,burst:a,ember:c,slash:l,bloom:u,blaze:h}=wS;function d(p,x,m,g,M){const _=1-g;for(let y=0;y<M;y++){const w=y*2.4,b=m*(.44+.56*(y*.618%1))*(1-_*_),v=Math.sin(w),S=Math.cos(w),A=x+Math.sin(g*2.85)*(.42+y%5*.23);e.add(c,p.x+v*b,A,p.z+S*b,.075,_,y,v*_*.5,_*.23,S*_*.5)}}function f(p,x){const m=p.caster,g=x.timeSeconds,M=x.bounds??ae,_=(y,w)=>Math.abs(y)>M.halfWidth||Math.abs(w)>M.halfDepth;for(const y of m.sparks){const{x:w,z:b}=y.position,v=Math.sin(y.angle),S=Math.cos(y.angle),A=y.type==="arrow",T=Math.min(A?6.4:4,Math.hypot(w-y.origin.x,b-y.origin.z));e.add(A?s:i,w,.93,b,A?1.36:1.04,1,y.end,-v*T,.08,-S*T);for(let R=0;R<(A?16:7);R++){const I=(R*.618+3*g)%1,E=Math.cos(R*3.72)*I*.6;e.add(c,w-v*I*T+S*E,1+Math.sin(R)*I*.42,b-S*I*T-v*E,.066,1-I,R,-v*.37,.045,-S*.37)}}for(const y of m.zones){const w=(x.tick-y.start)/(y.end-y.start);y.type!=="slam"&&y.blocked&&e.add(a,y.center.x,.9+w*.6,y.center.z,y.radius,w,y.start),d(y.center,.7,y.type==="arrow"?2.3:1.4,w,y.type==="arrow"?22:10)}for(const y of m.rains){const{x:w,z:b}=y.center,v=x.tick-y.start,S=v<Ls+Lc/2?0:1,A=v-Ls-S*Lc,T=Math.max(0,A/24);t.add(Wl.seal,w,.064,b,oc,A/Ls,S?Math.min(1,2-2*T):1);for(let R=0;R<19;R++){const I=R*2.4+S*1.1,E=oc*Math.sqrt(R/20),P=w+Math.sin(I)*E,U=b+Math.cos(I)*E;if(!_(P,U))if(A<0){const z=-A*(.27+.022*(R%7));e.add(r,P-z*.31,z+.16,U+z*.1,.55,Math.min(1,(A+Ls+1)/6),I,-1.02,3.3+.4*Math.sin(I),.33)}else{const z=1-T;e.add(a,P,.28+T*.52,U,.83+.23*Math.sin(R),T,R),e.add(o,P,.34,U,.48,z,R,Math.sin(I)*.27,z*(1.15+.48*Math.sin(R)),Math.cos(I)*.27)}}A>=0&&d(y.center,.18,oc*1.14,T,34)}if(m.ring&&m.pressed!==null){const y=Math.min(1,(x.tick-m.pressed)/as.fire),w=1.64+(kc-1.64)*y;t.add(Wl.mantle,p.position.x,.075,p.position.z,w,y,1)}for(const y of m.waves)t.add(Wl.wave,y.center.x,.075,y.center.z,y.radius,0,1);for(const[y,w]of m.burns){const b=x.tick<w.strongUntil,v=b?1.16:1,S=Math.min(1,Math.max(0,(x.tick-w.start-5)/12))**.5,A=Math.max(0,1-(x.tick-w.next+30)/12)+(b?.25:0);e.add(h,y.position.x,.42,y.position.z,(y.radius+.52)*v/.6*S,Math.min(1,A),y.radius);for(let T=0;T<6;T++){const R=T*bS/6+g*1.7,I=y.position.x+Math.sin(R)*y.radius,E=y.position.z+Math.cos(R)*y.radius,P=(T*.618+g*1.85)%1;e.add(c,I,.54+P*1.26,E,.058,1-P,T,.05,.14)}}for(const y of m.hits){const{x:w,z:b}=y.center,v=(x.tick-y.start)/(y.end-y.start);e.add(y.strong?u:l,w,.95,b,y.strong?1.5+y.radius:.95+y.radius*.8,v,y.start%7,Math.sin(y.angle)*.01,0,Math.cos(y.angle)*.01)}t.finish(x),e.finish(x)}return{update:f,dispose(){t.dispose(),e.dispose()}}}const zm=2*Math.PI,ro=new Yt(1520782),Wa=new Yt(15859711),TS=[2390730,5950201,10545919,2202597,2709922,5685503].map(n=>new Yt(n));function nl(n){const t=[],e=[];function i(r,o,a,c,l=c,u=c){t.push(r.x,r.y,r.z,o.x,o.y,o.z,a.x,a.y,a.z),e.push(c.r,c.g,c.b,l.r,l.g,l.b,u.r,u.g,u.b)}for(const{x:r,z:o,height:a,radius:c,leanX:l,leanZ:u,roll:h}of n){let d=function(m,g,M){const _=h+m*zm/6;return new B(r+l*g+c*M*Math.cos(_),g*a,o+u*g+c*M*Math.sin(_))};const f=d(1,1,.26),p=d(0,0,0),x=Array.from({length:6},(m,g)=>[d(g,0,.61),d(g,.26+.14*Math.sin(h+g*2.6),.93),d(g,.66+.12*Math.cos(h+g*1.12),1)]);for(let m=0;m<x.length;m++){const[g,M,_]=x[m],[y,w,b]=x[(m+1)%6],v=TS[m],S=v.clone().lerp(ro,.53),A=v.clone().lerp(Wa,.46);i(p,g,y,ro),i(g,M,y,ro,v,ro),i(y,M,w,ro,S,S),i(M,_,w,S,v,v);const T=_.clone().lerp(b,.105);i(T,b,w,v,m%2?A:v,S),i(T,f,b,m%2?v:A,Wa,A),i(_,f,T,Wa),i(_,T,w,Wa,A,v)}}const s=new ue;return s.setAttribute("position",new Vt(t,3)),s.setAttribute("color",new Vt(e,3)),s}function p0(n){const t=[];n||t.push({x:0,z:0,height:4.28,radius:.77,leanX:.18,leanZ:.73,roll:.35});const e=n?12:7;for(let i=0;i<e;i++){const s=i*zm/e,r=Math.sin(s),o=Math.cos(s),a=i%2===0,c=n?2.12:.42,l=n?.84:a?.64:.89;t.push({x:r*c,z:o*c,leanX:r*l,leanZ:o*l,height:(a?2.45:1.29)+.33*Math.sin(i*1.7),radius:a?.4:.32,roll:i*2.4})}return nl(t)}function AS(n){const t=[];for(let e=-1;e<=1;e++){const i=Math.sin(n*8.7+e*5.12),s=Math.abs(e);t.push({x:e*.34,z:.12*i,height:(2.62-s*1.42)*(1+i*.3),radius:.42-s*.18,leanX:e*.27+.12*i,leanZ:.84+.22*i,roll:e*2.3+n*.97})}return nl(t)}const Ds=32;function RS(){const n=[],t=[];for(let i=0;i<=Ds;i++){const s=i/Ds;for(const o of[-1,1]){const a=1+o*.075*Math.sin(s*Math.PI);n.push(a*Math.sin(s*3.88),s*1.78,a*Math.cos(s*3.88))}const r=2*i;i&&t.push(r-2,r-1,r,r-1,r+1,r)}const e=new ue;return e.setAttribute("position",new Vt(n,3)),e.setIndex(t),e}function CS(){const n=[],t=[],e=[];for(let s=0;s<=Ds;s++){const r=s/Ds,o=-2.4+r*7.6,a=Math.sin(r*Math.PI);for(let c=0;c<5;c++){const l=.86-.76*r+(c-2)*.127*a;n.push(Math.cos(o)*l,r*.58+Math.sin(o)*l*.44,Math.sin(o)*l),t.push(.46+c*.12,.93,1,[0,.26,.7,.37,0][c]*a);const u=s*5+c;s&&c&&e.push(u-6,u-5,u,u,u-1,u-6)}}const i=new ue;return i.setAttribute("position",new Vt(n,3)),i.setAttribute("color",new Vt(t,4)),i.setIndex(e),i}function PS(n){const t=new Dt({vertexColors:!0,side:de}),e=nl([{x:0,z:0,height:1,radius:.38,leanX:.18,leanZ:-.22,roll:.34}]),i=p0(!1),s=p0(!0),r=[0,1,2,3].map(AS),o=CS(),a=new Dt({vertexColors:!0,side:de,transparent:!0,depthWrite:!1});a.forceSinglePass=!0;const c=new be(.97,1,72),l=new Hn(1),u=new Dt({color:15073279,side:de}),h=new Dt({color:3399167,side:de,transparent:!0,opacity:.53,depthWrite:!1}),d=new Dt({color:8645887,side:de,transparent:!0,opacity:.38,depthWrite:!1}),f=new Ft,p=new Ft,x=vh("ice",Ds,Ar("right",0),Ar("right",1),Ic+Lm,1.05,.52),m=new Rt(x,a);m.name="Galacier hook",f.add(m);const g=RS();for(const v of[0,Math.PI]){const S=new Rt(g,d);S.rotation.y=v,p.add(S)}n.add(f,p);const M=[];let _=0;function y(v,S,A,T,R,I,E,P=E,U=E){if(_===M.length){const L=new Rt(S,A);M.push(L),n.add(L)}const z=M[_++];return z.name=v,z.visible=!0,z.geometry=S,z.material=A,z.position.set(T,R,I),z.scale.set(E,P,U),z.rotation.set(0,0,0),z}function w(v,S,A,T,R=0){const{x:I,z:E}=v,P=Math.min(1,(A+.04)*5),U=Math.min(P,(1-A)*2.4),z=T?0:1.27;y(T?"Frost awakening":"Dash spire",T?s:i,t,I+z*Math.sin(R),0,E+z*Math.cos(R),.7+.3*P,U,.7+.3*P).rotation.y=R;for(let L=0;L<9;L++){const q=L*Math.PI*2/9,G=S*(.78+.21*Math.cos(4*L))*P;y("Frost fissure",l,L%2?u:h,I+Math.sin(q)*G*.5,.083,E+Math.cos(q)*G*.5,.095*U,.033,G*.5).rotation.y=q}A<.76&&(y("Frost pulse",c,h,I,.08,E,S*Math.min(1,.21+A*2)).rotation.x=-Math.PI/2);for(let L=0;L<10;L++){const q=L*2.4,G=S*(.36+.75*(1-(1-A)**3)),W=Math.sin(A*Math.PI),D=Math.sin(q)*G,O=Math.cos(q)*G,$=(.26+.11*(L%4))*U;y("Ice debris",e,t,I+D,.08+W*(1.14+.48*(L%5)),E+O,$,1.27*$,$).rotation.set(A*6+L,q,.67,"YXZ"),L%3||(y("Frost gust",o,a,I+D*.81,.16+W*.6,E+O*.81,1.16*U).rotation.y=q-A*2)}}function b(v,S){_=0;const{hook:A,ridges:T,zones:R}=v.caster,{x:I,z:E}=v.position,{tick:P,timeSeconds:U,frost:z}=S;if(f.visible=!!A,A){const L=P-A.start+1,q=Math.min(1,L/A.ticks),G=Math.ceil(Ds*q),W=Math.floor(Ds*Math.max(0,(L-A.ticks)/7));x.setDrawRange(c0*W,c0*(G-W)),f.position.set(I,.81,E),f.rotation.y=A.facing,f.scale.x=A.type==="right"?1:-1;for(let D=0;D<11;D++){const O=D/11,$=(L-O*A.ticks)/(A.ticks+7-O*A.ticks);if($<=0||$>=1)continue;const Y=A.facing+Ar(A.type,O),K=Ic+.27+.42*Math.cos(D*2.4)+$*(.7+.3*Math.sin(D)),et=I+K*Math.sin(Y),ct=E+K*Math.cos(Y),j=.88+O*.54+Math.sin($*Math.PI)*(.14+.22*(D%4)),ut=(.31+.13*(D%3))*Math.sin(Math.PI*$)**.6;y("Hook splinter",e,t,et,j,ct,ut,1.28*ut,ut).rotation.set(.52+$*.5,Y,f.scale.x*(1.08+$*.94),"YXZ"),z&&D%4===0&&y("Frozen breath",o,a,et,j*.85,ct,3.52*ut).rotation.set(.12,Y+$*2,.14,"YXZ")}}for(const L of R)L.type==="slam"&&w(L.center,L.radius,(P-L.start)/(L.end-L.start),!1,L.facing);if(p.visible=!!z,z){const L=P-z.start;L<33&&w(v.position,2.55,L/33,!0),p.position.set(I,0,E),p.rotation.y=U*3.7;for(let q=0;q<8;q++){const G=(q/8+U*.73)%1,W=2.4*q+p.rotation.y,D=.06*Math.sin(Math.PI*G);y("Frost mote",l,u,I+Math.sin(W),G*2.35,E+Math.cos(W),D,3*D,D).rotation.set(.63,W,-.37)}}for(const L of T){const q=L.to.x-L.from.x,G=L.to.z-L.from.z,W=Math.atan2(q,G),D=L.scale;for(let O=0;O<L.ticks;O++){const $=P-L.start-O;if($<0||$>=sc)continue;const Y=(O+.68)/L.ticks,K=L.from.x+q*Y,et=L.from.z+G*Y,ct=Math.min(1,($+1)/4,(sc-$)/14);y("Ice ridge",r[O%4],t,K,.02,et,D,D*ct,1).rotation.y=W;const j=Math.sin(Math.PI*$/sc),ut=(O%2?-1:1)*(.42+.6*j)*D,pt=j*(1.36+.35*(O%4))*D,dt=.36*j*D;y("Ridge splinter",e,t,K+ut*Math.cos(W),pt,et-ut*Math.sin(W),dt,1.6*dt,dt).rotation.set($*.21,W,O,"YXZ"),D>1&&O%2===0&&(y("Ridge gust",o,a,K,.25+j,et,1.9*j).rotation.y=W+$*.13)}}for(let L=_;L<M.length;L++)M[L].visible=!1}return{update:b,dispose(){for(const v of[t,e,i,s,...r,o,a,c,l,u,h,d,x,g])v.dispose()}}}function m0(n=!1){const t=new dn({defines:n?{AWAKENED:1}:{},transparent:!0,depthWrite:!1,uniforms:{charge:{value:0}},vertexShader:`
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
      }`}),e=new Rt(new zn(2,2),t);return e.name=n?"Frost domain":"Galacier seal",e.rotation.x=-Math.PI/2,e.position.y=.085,e}function IS(n){const t=new Ft,e=new Ft;t.add(e);const i=new B(0,1,0);function s(p){e.rotation.y=-p.facing,e.position.set(-p.position.x,0,-p.position.z).applyAxisAngle(i,-p.facing)}if(!n){const p=ES(e);return{root:t,update(x,m){s(x),p.update(x,m)},dispose:p.dispose}}const r=PS(e),o=new zn(ae.halfWidth*2,ae.halfDepth*2),a=new Dt({color:7527935,transparent:!0,opacity:.22,depthWrite:!1}),c=new Rt(o,a);c.rotation.x=-Math.PI/2,c.position.y=.042;const l=new ue().setFromPoints(Array.from({length:390},(p,x)=>new B(Math.sin(x*85.7)*12.7,x%83*.04,Math.cos(x*47.6)*9.6))),u=new fx(l,new em({color:13959167,size:.085,transparent:!0,opacity:.78}));e.add(c,u);const h=m0(),d=m0(!0);e.add(h,d);function f(p,x){const m=p.caster;s(p),r.update(p,x);const g=x.timeSeconds;if(c.visible=u.visible=d.visible=!!x.frost,x.frost){const _=x.tick-x.frost.start,y=Math.min(1,(x.frost.end-x.tick)/22);d.position.set(p.position.x,.073,p.position.z),d.scale.setScalar(2.35+.3*Math.min(1,_/18)),d.material.uniforms.charge.value=(.48+.52*Math.max(0,1-_/60))*y;const w=x.bounds??ae;c.scale.set(w.halfWidth/ae.halfWidth,w.halfDepth/ae.halfDepth,1),u.scale.set(c.scale.x,1,c.scale.y),a.opacity=.12+x.frost.slow*.17,u.position.y=-(g%2)*.75}const M=m.pressed===null?0:Math.min(1,(x.tick-m.pressed)/as.ice);h.visible=M>0&&x.tick>=m.ultimate&&p.energy>=1,h.visible&&(h.position.set(p.position.x,.085,p.position.z),h.scale.setScalar(1.55+.73*M),h.material.uniforms.charge.value=M)}return{root:t,update:f,dispose(){r.dispose();for(const p of[d.geometry,d.material,h.geometry,h.material,o,a,u.material,l])p.dispose()}}}function LS(){const n=ld("wind");for(let t=0;t<3;t++)n.add(36,.94,(e,i,s)=>{const r=(t+e*1.78)/3.78,o=t*6.28+e*9.5,c=(s===21||s===26?.52:1)*Math.sin(e*Math.PI)**.63*(.24+.52*r),l=.12+r*1.55-(1-i)*c*.52;return[Math.sin(o)*l+.44*r,3.95*r+(i-.5)*c,Math.cos(o)*l]}),n.add(13,.79,(e,i)=>{const s=e*2.8+2.094*t,r=.31+.48*e+i*.14*Math.sin(e*Math.PI);return[Math.sin(s)*r,.03+e*.18,Math.cos(s)*r]});return n.finish()}function kS(n,t){const e=LS(),i=[];return{update(s,r,o){const a=s?.tornadoes??[];for(let c=i.length;c<a.length;c++){const l=new Rt(e,t);l.name="Aero tornado",n.add(l),i.push(l)}for(const[c,l]of i.entries()){const u=a[c];if(l.visible=!!u&&!!r,!l.visible||!r)continue;const h=u.position.x-r.position.x,d=u.position.z-r.position.z,f=Math.cos(r.facing),p=Math.sin(r.facing),x=o-u.start;l.position.set(h*f-d*p,.04,h*p+d*f),l.rotation.y=x*.23-r.facing,l.scale.setScalar(Math.min(1,(x+2)/7,(u.end-o)/9))}},dispose(){e.dispose()}}}const Sr={x:.62,y:.18},Fm=[{angle:.44,length:.59,reach:1.68},{angle:.99,length:.48,reach:1.49},{angle:1.61,length:.41,reach:1.23},{angle:2.08,length:.36,reach:.99}],ql=1192763,Xl=10084301,$l=3699571,Yl=531750,DS=6290368;function NS(){const n=[],t=[];function e(o,a,c,l){const u=new Yt(l);n.push(...o,...a,...c);for(let h=0;h<3;h++)t.push(u.r,u.g,u.b)}function i(o,a,c,l,u){const h=Math.sin(c),d=Math.cos(c),f=(p,x,m)=>[o+p*l*h+x*u*d,a+p*l*d-x*u*h,m*u];for(const p of[1,-1]){const x=f(0,-.65,0),m=f(0,.65,0),g=f(0,0,p*.7),M=f(.59,-1,0),_=f(.74,.77,0),y=f(.59,0,p*.93),w=f(1,0,0);e(x,g,M,$l),e(g,y,M,ql),e(m,g,_,Yl),e(g,_,y,$l),e(M,y,w,Xl),e(_,y,w,ql),e(g,f(.48,.08,p*.9),y,DS),e(M,f(.56,-.76,p*.28),f(.05,-.65,0),Xl)}}function s(o,a,c){const l=[[1,0],[.96,.28],[.83,.48],[.71,.51],[.64,.45],[.51,.52],[.29,.66],[0,.72]],u=[Yl,$l,Xl,ql,363653,1360538,13303794];for(const h of[1,-1]){const d=(f,p)=>{const x=f*Math.PI/6,[m,g]=l[p];return[o+c*m*Math.cos(x),a+c*m*Math.sin(x),c*g*h]};for(let f=0;f<12;f++)for(let p=0;p<u.length;p++){const x=p===2&&f%3===0?Yl:u[p];e(d(f,p),d(f+1,p),d(f,p+1),x),p<u.length-1&&e(d(f,p+1),d(f+1,p),d(f+1,p+1),x)}}}i(-.14,0,1.84,.59,.13),i(.14,-.12,1.04,.66,.122),i(.05,.015,1.31,.6,.055);for(let o=0;o<3;o++)i(.1+o*.135,-.03+o*.028,2.71,.32+o*.017,.076);for(const{angle:o,length:a}of Fm)i(Sr.x,Sr.y,o,a,.098);s(.192,-.085,.12),s(Sr.x,Sr.y,.2);const r=new ue;return r.setAttribute("position",new Vt(n,3)),r.setAttribute("color",new Vt(t,3)),r}const ud=`
  uniform float time;
  varying vec4 band;   // along, across, strand, how much this part faces the camera
  varying vec3 look;   // length in metres, opacity, seed
`,US=ud+`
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
  }`,zS=ud+`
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
  }`,Om=ud+`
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
`,FS=Om+`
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
  }`,OS=Om+`
  void main() {
    vec4 c=fibre(.5*smoothstep(.45,1.,band.x),.8*band.w*(1.-smoothstep(.1,.55,band.x)));
    gl_FragColor=vec4(c.rgb,c.a*look.y);
  }`;function g0(n,t,e,i,s,r,o){const c=[-1,-.5,0,.5,1],l=[],u=[];for(let g=0;g<e;g++)for(let M=0;M<=44;M++)for(const[_,y]of c.entries()){const w=l.length/3;l.push(M/44,y,g);const b=w-c.length;M&&_&&u.push(b-1,b,w,w,w-1,b-1)}const h=new od;h.setAttribute("position",new Vt(l,3)),h.setIndex(u);const d=s.map(g=>{const M=new Lr(new Float32Array(i*4),4);return h.setAttribute(g,M.setUsage(No)),M}),f={time:{value:0}},p=new dn({uniforms:f,vertexShader:r,fragmentShader:o,transparent:!0,depthWrite:!1,side:de,forceSinglePass:!0}),x=new Rt(h,p);x.name=t,x.frustumCulled=!1,x.visible=!1,x.renderOrder=2,n.add(x);let m=0;return{add(...g){m>=i||(d.forEach((M,_)=>M.set(g.slice(_*4,_*4+4),m*4)),m++)},finish(g){if(f.time.value=g,x.visible=m>0,h.instanceCount=m,m)for(const M of d)M.clearUpdateRanges(),M.addUpdateRange(0,m*4),M.needsUpdate=!0;m=0},dispose(){x.removeFromParent(),h.dispose(),p.dispose()}}}function BS(n){const t=g0(n,"Aero trail",4,16,["place","shape"],US,FS),e=g0(n,"Aero current",1,24,["place","shape","style"],zS,OS);return{trail(i,s,r,o,a,c,l,u){t.add(i,s,r,o,a,c,l,u)},stroke(i,s,r){e.add(i.x,i.y,i.z,i.yaw,s.span,s.from,s.to,s.rise,r.width,r.opacity,r.travel,r.seed)},finish(i){t.finish(i),e.finish(i)},dispose(){t.dispose(),e.dispose()}}}const HS=10,Bm=40,ac=10;function GS(){return{tornadoes:[],flap:-1/0,bufferedDash:null,feathers:[],pressed:null,nextShot:0,serial:0}}const fs=8,cc=.15,Hm={out:24,back:26},VS=120/fs,ta=n=>fs-n.feathers.length,hd=(n,t)=>Math.min(ta(n),1+Math.floor((t-(n.pressed??t))*Ue.stepSeconds/.25));function x0(n,t,e,i){const s=n.wing,{tick:r}=t.state;if(s.pressed===null)return;const o=i?Math.min(1,ta(s)):hd(s,r);if(s.pressed=null,!o||!Ke(n,r)||i&&r<s.nextShot)return;const a=n.position,c=e&&(e.x!==a.x||e.z!==a.z)?Math.atan2(e.x-a.x,e.z-a.z):n.facing,l=Qn(n.hero,VS,i);for(let u=0;u<o;u++)s.feathers.push({id:"quill-"+ ++s.serial,position:{...a},phase:"out",legStart:r,angle:c+(u-(o-1)/2)*cc,damage:l});s.nextShot=r+Math.ceil(13/(i?n.hero.haste:1))}function Zl(n,t){t.dispatch({type:"attack-ended",attackId:n.id+"-"+n.phase})}function Dc(n,t){const e=n.dash.lastStartTick;return!!n.wing&&!n.wing.bufferedDash&&n.wing.flap<e&&t>=e&&t<=e+27}function v0(n,t,e){const i=n.wing,s=e.x-n.position.x,r=e.z-n.position.z,o=s||r?Math.atan2(s,r):n.facing;i.bufferedDash=null,i.flap=t,i.tornadoes.push({id:"tornado:"+ ++i.serial,start:t,end:t+Bm+ac,position:n.position,angle:o,carried:new Map})}function WS(n,t){const e=t.wing,{state:i}=n,s=sn(i);for(const r of e.tornadoes){const o=r.position;if(i.tick<r.end-ac){const a=oe(o,r.angle,HS/Bm),c=Nn(o,Po(a,i),.15,s);r.position=c,(c.x!==a.x||c.z!==a.z)&&(r.end=i.tick+1+ac),n.dispatch({type:"attack",attack:{id:r.id,sourceId:t.id,delivery:"tornado",damage:0,impact:"heavy",area:{shape:"capsule",from:o,to:c,radius:1.25},lift:.6,stunSeconds:.6}}),i.tick+1===r.end-ac&&n.dispatch({type:"attack-ended",attackId:r.id})}for(const[a,{start:c,phase:l}]of r.carried){const u=i.tick-c;if(u>30||!ne(a)?.hp||i.entities.get(a.id)!==a){r.carried.delete(a);continue}const h=oe(r.position,r.angle+l+u*.27,.53),d=Jn(a.position,Po(h,i,a.radius),.36);a.position=Nn(a.position,d,a.radius,s)}}e.tornadoes=e.tornadoes.filter(r=>r.end>i.tick)}const qS={command(n,t){const{state:e}=t,i=Jt(e),s=i?.wing;if(!(!i||!s)){if(n.type==="dash"&&i.dash.lastStartTick===e.tick&&(s.pressed=null,s.bufferedDash=null),n.type==="secondary")for(const r of s.feathers)r.phase!=="back"&&(r.phase==="out"&&Zl(r,t),r.id="recall-"+s.serial,r.phase="back",r.legStart=e.tick);if(n.type==="primary"){if(n.phase==="pressed")(Dc(i,e.tick)||ta(s)&&Ke(i,e.tick))&&(s.pressed??=e.tick);else if(n.phase==="cancelled")s.pressed=null;else if(n.phase==="released")if(n.gesture==="tap"&&s.pressed!==null&&Dc(i,s.pressed)){s.pressed=null;const r=n.aim??oe(i.position,i.facing,10);Ke(i,e.tick)?v0(i,e.tick,r):s.bufferedDash=r}else x0(i,t,n.aim,n.gesture==="tap")}}},event(n,{state:t}){const e=Jt(t),i=e?.wing;if(!(!e||!i)&&((n.type==="input-cancelled"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy")&&(i.pressed=null,i.bufferedDash=null),n.type==="hit"&&n.sourceId===e.id&&n.stunSeconds>0)){const s=t.entities.get(n.targetId);if(s&&s.kind!=="egg"&&s.kind!=="boss"){const r=i.tornadoes.find(o=>o.id===n.attackId);r&&r.carried.set(s,{start:t.tick,phase:r.carried.size*2.4})}}},step(n,t){const{state:e}=t,i=Jt(e),s=i?.wing;if(!i||!s||(s.bufferedDash&&Ke(i,e.tick)&&v0(i,e.tick,s.bufferedDash),s.tornadoes.length&&WS(t,i),s.pressed!==null&&(e.tick-s.pressed)*Ue.stepSeconds>=2&&x0(i,t,e.aim,!1),!s.feathers.length))return;const r=e.bounds??ae,o=sn(e);for(let a=s.feathers.length-1;a>=0;a--){const c=s.feathers[a];if(c.phase==="waiting")continue;const l=c.position,u=c.phase==="back",h=i.position.x-l.x,d=i.position.z-l.z;u&&(c.angle=Math.atan2(h,d));const f=Hm[c.phase]*n,p=Math.sin(c.angle)*f,x=Math.cos(c.angle)*f,m={x:l.x+p,z:l.z+x},g=(_,y,w)=>Math.abs(y)<1e-9?1/0:(Math.sign(y)*w-_)/y,M=u?Math.hypot(h,d)/f:Math.min(g(l.x,p,r.halfWidth),g(l.z,x,r.halfDepth),yn(l,m,.08,o)?.fraction??1/0);c.position=Jn(l,m,Math.max(0,Math.min(1,M))),t.dispatch({type:"attack",attack:{id:c.id+"-"+c.phase,sourceId:i.id,impact:"light",delivery:"feather",area:{shape:"capsule",from:l,to:c.position,radius:.13},damage:u?0:c.damage,...u&&{lift:.24,stunSeconds:.24}}}),M<=1&&(u?(s.feathers.splice(a,1),s.feathers.some(_=>_.id===c.id)||Zl(c,t)):(Zl(c,t),c.phase="waiting"))}}};function XS(){const t=[-1,-.83,-.17,-.02,.06,.22,.87,1],e=[485235,1360538,1423509,15400946,16777215,11534306,6290368,1362606].map(c=>new Yt(c)),i=[],s=[],r=new Vt(new Float32Array(33*t.length*3),3);r.setUsage(No);for(let c=0;c<=32;c++)e.forEach((l,u)=>{i.push(l.r,l.g,l.b);const h=c*t.length+u,d=h-t.length;c&&u&&s.push(d-1,d,h,h,h-1,d-1)});const o=new ue;o.setAttribute("position",r),o.setAttribute("color",new Vt(i,3)),o.setIndex(s);function a(c,l){for(let u=0;u<=32;u++){const h=u/32,d=Math.sin(c-h*2.4),f=h*h*(.05+.13*d)*l,p=Math.sin(Math.PI*h)*(.01+.018*l*d),x=.145*Math.min(h*4,(1-h)*1.34),m=u===11||u===18?.57:1;for(let g=0;g<t.length;g++){const M=t[g],_=x*M*(M<0?m:1),y=1.14*h+x*Math.abs(M)*(M<0?.85:.33);r.setXYZ(u*t.length+g,_+p,y,f+x*(.29-Math.abs(M)*.29))}}r.needsUpdate=!0}return{geometry:o,flex:a}}const M0=4.3,$S=14,YS=18;function Gm(){const n=new Ft,t=new Dt({vertexColors:!0,side:de}),e=new Dt({vertexColors:!0,side:de,transparent:!0,depthWrite:!1});e.forceSinglePass=!0;const i=kS(n,e),s=NS(),r=[1,-1].map(p=>{const x=new Rt(s,t);return x.name="Aero frame",x.position.set(p*.19,1.42,-.235),x.scale.x=p,n.add(x),x}),o=new B,a=new Bi,c=new Gs,l=BS(n),u=Array.from({length:fs},()=>{const{geometry:p,flex:x}=XS(),m=new Rt(p,t);return m.name="Aero feather",m.frustumCulled=!1,n.add(m),{blade:m,flex:x,landed:null}});let h=null;function d(p,x,m){const g=Math.min(1,m/12);for(let M=0;M<9;M++){const _=Math.floor(M/3),y=(p*1.15+_/3)%1*1.6;l.stroke({x:0,y:.12,z:0,yaw:(M+_/3)*Math.PI*2/3-3.5*(y-.8)+p*6},{span:3.5,from:2.7,to:.62,rise:1.25},{width:.36+.03*x,opacity:g*.92,travel:y,seed:M})}if(!(x<fs))for(const M of[0,1])l.stroke({x:0,y:1.05,z:0,yaw:M*Math.PI+p*9},{span:2.6,from:1.02,to:1.12,rise:.2},{width:.36,opacity:.9,travel:3,seed:M+9})}function f(p,x,m,g,M){const _=(1-M)**.8,y=(p.count-1)*cc+.9,w=1+3.1*(1-(1-M)**2);for(const[b,v]of[1,.72].entries())l.stroke({x,y:.72-b*.2,z:m,yaw:g},{span:y,from:w*v,to:w*v,rise:0},{width:.95*(1-.5*M),opacity:_*(1-b*.3),travel:3,seed:b});for(let b=0;b<5;b++){const v=.7+2.1*M;l.stroke({x,y:.3+.2*(b%3),z:m,yaw:g+Math.PI+(b-2)*.72},{span:1.5,from:v,to:v+.75,rise:.4},{width:.5,opacity:_*.85,travel:.4+M*.9,seed:b+4})}}return{root:n,update(p,x,m,g=0){i.update(x,m,g);const M=Math.min(1,(g-(x?.flap??-1/0))/20),_=Math.sin(M*Math.PI)*Math.cos(M*Math.PI*1.6),y=x?.pressed!=null?hd(x,g):0,w=Math.cos(m?.facing??0),b=Math.sin(m?.facing??0),v=(T,R)=>{const I=T-m.position.x,E=R-m.position.z;return{x:I*w-E*b,z:I*b+E*w}},S=x?.feathers.at(-1);if(x&&m&&S&&S.phase!=="back"&&S.legStart!==h?.tick){const T=x.feathers.filter(R=>R.legStart===S.legStart);T.length>1&&(h={tick:S.legStart,x:m.position.x,z:m.position.z,angle:(T[0].angle+S.angle)/2,count:T.length})}if(h&&m){const T=(g-h.tick)/YS,{x:R,z:I}=v(h.x,h.z);T>=0&&T<1&&f(h,R,I,h.angle-m.facing,T)}y&&x&&d(p,y,g-x.pressed);const A=m&&(m.movement.x||m.movement.z);for(const T of r){const R=T.scale.x,I=Math.sin(p*3.8);T.rotation.set(-.18-(A?.21:0),R*(.28+.14*I+1.36*_),R*(.09*I+.48*_),"YXZ")}for(const[T,R]of u.entries()){const{blade:I,flex:E}=R,P=x?.feathers[T],U=T%2?-1:1,z=Math.floor(T/2),L=p*3.8-z*.56;if(P&&m){const O=v(P.position.x,P.position.z);if(I.position.set(O.x,P.phase==="waiting"?.38:.84,O.z),I.rotation.set(Math.PI/2,P.angle-m.facing,0,"YXZ"),I.scale.set(P.phase==="waiting"?1.32:1.89,P.phase==="waiting"?.66:1.34,1),I.translateY(-I.scale.y*.88),E(0,0),P.phase!=="waiting"){R.landed={feather:P,tick:g};const $=P.phase==="back",Y=(g-P.legStart+1)*Hm[P.phase]*Ue.stepSeconds,K=!$&&x.feathers.some(ct=>ct!==P&&ct.legStart===P.legStart),et=$?.62:K?Math.min(.92,.36+Y*cc*.62):1.08;l.trail(O.x,.88,O.z,P.angle-m.facing,Math.min($?2.7:M0,.35+Y),et,$?.72:1,T*2.4)}else if(R.landed?.feather===P){const $=(g-R.landed.tick)/$S;$<1&&l.trail(O.x,.88-.4*$,O.z,P.angle-m.facing,M0*(1-$)**2+.2,.9+.5*$,(1-$)*.8,T*2.4)}continue}const q=r[T%2],G=Fm[z],W=G.length*.53;I.position.set(U*(Sr.x+Math.sin(G.angle)*W),Sr.y+Math.cos(G.angle)*W,0).applyQuaternion(q.quaternion).add(q.position),I.rotation.set(0,0,-U*G.angle),I.quaternion.premultiply(q.quaternion),I.scale.set(U*(1.09-.08*z),(G.reach-W)/1.14,1);const D=T-(x?.feathers.length??0);if(x&&D>=0&&D<y){const O=(D-(y-1)/2)*cc,$=Math.min(1,Math.max(0,(g-x.pressed-15*D)/9)),Y=Math.sin($*Math.PI),K=$*$*(3-2*$);o.set(1.7*Math.sin(O),1.45,1.7*Math.cos(O)),I.position.lerp(o,K),I.position.x+=U*Y*.9,I.position.y+=Y*.65,c.setFromEuler(a.set(Math.PI/2,O,0,"YXZ")),I.quaternion.slerp(c,K),I.scale.lerp(o.set(U*1.12,1.36,1),K),E(L,1-K);const et=1.7+1.18;l.trail(et*Math.sin(O),1.47,et*Math.cos(O),O,1.15+.12*y,.34,K*.8,T*2.4)}else E(L,1)}l.finish(p)},dispose(){i.dispose(),s.dispose();for(const{blade:p}of u)p.geometry.dispose();t.dispose(),e.dispose(),l.dispose()}}}const dd="varkha",_0="Varkha, Mẫu Chúa Khe Nứt",vr=1650,Nc=.5,y0=["charge","fissures","quake"],Kn=1.1,Ji={range:8,wait:1.5,lock:.85/Kn,cooldown:7,radius:.52,speed:32*Kn},Kl=Math.round(.2/Ue.stepSeconds),ZS={x:0,z:-5.2},qa=1.28,Uc=1.45,oo=2.35,Jl=10.5,KS=.65,ao=1.02/Kn,co=1.58/Kn,S0={1:{count:5,interval:.55/Kn,radius:1.56},2:{count:7,interval:.5/Kn,radius:1.72}},Mh=[{x:-5.2,z:-2.7},{x:5.2,z:-2.7},{x:0,z:4.3}],JS=100,QS=5,jS=.5,Ql=2,t3=.32,_e=1e-8,e3={x:0,z:1};function ea(n){const t=n.entities.get(dd);return t?.kind==="boss"?t:void 0}function n3(n){return n.pose}function jl(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=Math.hypot(i,s);return r>_e?{x:i/r,z:s/r}:e}function ur(n,t,e){return{x:n.x+t.x*e,z:n.z+t.z*e}}function i3(n,t,e){const i=ae.halfWidth-Uc,s=ae.halfDepth-Uc,r=(o,a,c)=>Math.abs(a)<_e?1/0:((a>0?c:-c)-o)/a;return Math.max(0,Math.min(e,r(n.x,t.x,i),r(n.z,t.z,s)))}function s3(n){const t=ae.halfWidth-Uc,e=ae.halfDepth-Uc;return{x:Math.max(-t,Math.min(t,n.x)),z:Math.max(-e,Math.min(e,n.z))}}function b0(n){return(n===2?.46:.54)/Kn}function w0(n,t,e){if(n.shape!=="annulus")return Un(n,{position:t,radius:e});const i=Math.hypot(t.x-n.center.x,t.z-n.center.z);return i+e+_e>=n.innerRadius&&i-e-_e<=n.radius}function r3(n,t){let e,i="fighting",s=null,r=0,o=0,a=0,c=0,l=0,u=Ql,h=0;const d=new Map,f=new Map;function p(E,P,U,z={}){const L=e.pose;e.pose={...L,...z,stage:E,stageStartedAt:L.stage===E?L.stageStartedAt:P,stageEndsAt:U,interruptible:E==="windup"&&s?.attack==="charge",guarded:E==="breaking"||E==="locked"||E==="striking"||E==="windup"&&s?.attack!=="charge"}}function x(){s=null,f.clear(),e.telegraphs=[],e.pose={...e.pose,attack:null,attackStartedAt:null,exposedCore:!1,moving:!1}}function m(E,P){i=E,delete e.poison,delete e.acidSplash,delete e.eruption,x(),p(E==="victory"?"defeated":"approach",P,P)}function g(E){e.facing=Math.atan2(E.x,E.z),e.pose={...e.pose,direction:E}}function M(E){const P=e.position,U=e.pose.direction,z=E+Ji.lock,L=Math.min(...["x","z"].map(G=>{const W=G==="x"?ae.halfWidth:ae.halfDepth,D=U[G];return Math.abs(D)<_e?1/0:(Math.sign(D)*W-P[G])/D})),q=z+L/Ji.speed;s={id:"acid-"+ ++o,attack:"acid",start:E,impact:z,activeEnd:q,end:q+.45,origin:P,direction:U,destination:ur(P,U,L),strikes:[],nextFissureAt:E},p("locked",E,z,{attack:"acid",attackStartedAt:E,moving:!1}),a=0}function _(E,P){const U=e.pose.phase===2,L=P+(E==="charge"?U?.69:.79:E==="quake"?U?.84:1.03:U?.74:.83)/Kn,q=S0[e.pose.phase],G=L+(E==="charge"?(U?.27:.34)/Kn:E==="quake"?ao+.11+co*(U?2:1):(q.count-1)*q.interval+.15),W=G+(E==="quake"?U?1.62:1.93:U?.63:.86);s={attack:E,start:P,impact:L,activeEnd:G,end:W,id:`varkha-${++o}`,origin:e.position,direction:e.pose.direction,destination:null,strikes:[],nextFissureAt:P},p("windup",P,E==="charge"?L-b0(e.pose.phase):L,{attack:E,attackStartedAt:P,moving:!1})}function y(E){const P=Math.min(3,(e.poison?.stacks??0)+1);e.poison={stacks:P,nextTick:e.poison?.nextTick??E+Kl,untilTick:E+P*5*Kl}}function w(E,P){const U=P.state.tick,z=e.poison;if(z){if(U>=z.nextTick){z.nextTick+=Kl;const L=ne(E),q=Math.min(z.stacks===3?2:1,L.hp);L.hp-=q,P.emit({type:"hit",attackId:"venom-"+U,sourceId:e.id,targetId:E.id,damage:q,impact:"light",stunSeconds:0}),L.hp===0&&P.emit({type:"entity-defeated",entityId:E.id})}U>=z.untilTick&&delete e.poison}}function b(E,P,U,z,L,q="heavy"){if(P.shape==="annulus"&&!w0(P,z.position,z.radius))return;const G=P.shape==="annulus"?{shape:"circle",center:P.center,radius:P.radius}:P;Dn({id:E,sourceId:e.id,targetId:z.id,area:G,damage:U,impact:q},z,f,L)&&y(L.state.tick)}function v(E,P,U){const z=e.pose.phase===2,L=E.impact-b0(e.pose.phase);if(!E.destination){E.direction=jl(E.origin,P.position,E.direction),g(E.direction);const q=Math.hypot(P.position.x-E.origin.x,P.position.z-E.origin.z),G=i3(E.origin,E.direction,Math.max(4.2,Math.min(12,q+2.2))),W=ur(E.origin,E.direction,G);if(U+_e>=L&&(E.destination=W,z)){const D=E.activeEnd+.95;E.strikes.push({id:`${E.id}-echo`,area:{shape:"circle",center:W,radius:2.6},damage:17,shownAt:E.activeEnd,impactAt:D,endsAt:D+.1}),E.end=D+.64}if(!E.destination)return[{id:E.id,area:{shape:"capsule",from:E.origin,to:W,radius:qa},attack:E.attack,state:"interruptible",startsAt:E.start,endsAt:L,resolvesAt:E.impact}]}return U<E.impact-_e?(p("locked",U,E.impact),[{id:E.id,area:{shape:"capsule",from:E.origin,to:E.destination,radius:qa},attack:E.attack,state:"warning",startsAt:L,endsAt:E.impact,resolvesAt:E.impact}]):[]}function S(E,P,U){const z=e.pose.phase===2,L=E.strikes.length,{count:q,interval:G,radius:W}=S0[e.pose.phase];if(U+_e>=E.nextFissureAt&&L<q){const D=E.impact+L*G,O=P.position;E.strikes.push({id:`${E.id}-${L}`,area:{shape:"circle",center:O,radius:W},shownAt:U,impactAt:D,endsAt:D+.11,damage:z?16:14}),g(jl(e.position,O,E.direction)),E.nextFissureAt=E.start+(L+1)*G}U>=E.impact-_e&&U<E.activeEnd+_e&&p("striking",U,E.activeEnd)}function A(E,P){if(P>=E.activeEnd-_e)return[];const U=Math.max(0,Math.floor((P-E.impact+co-ao-.11+_e)/co)),z=E.impact+U*co,L=U?z-co+ao+.11:E.start,q=E.id+"-wave-"+U;if(P<z-_e)return[{id:q+"-sweep",area:{shape:"annulus",center:E.origin,innerRadius:oo,radius:Jl},attack:E.attack,state:"warning",startsAt:L,endsAt:z,resolvesAt:z},{id:q,area:{shape:"circle",center:E.origin,radius:oo},attack:E.attack,state:"warning",startsAt:L,endsAt:z,resolvesAt:z}];p("striking",P,E.activeEnd);const G=P-z,W=oo+Math.max(0,(G-.11)/ao)*(Jl-oo);return[{id:q,area:G<.11?{shape:"circle",center:E.origin,radius:oo}:{shape:"annulus",center:E.origin,innerRadius:W,radius:Math.min(Jl,W+KS)},attack:E.attack,state:"active",startsAt:z,endsAt:z+ao+.11,resolvesAt:z}]}function T(E,P,U,z){const L=z.state.timeSeconds;let q=[];if(E.attack==="acid"){const W=L>=E.impact-_e;if(W&&e.pose.stage==="locked"&&(c=L+Ji.cooldown,p("striking",L,E.activeEnd)),L<=E.activeEnd+U&&!E.acidContact){const D=Math.max(0,L-E.impact),O={shape:"capsule",radius:Ji.radius,from:W?ur(E.origin,E.direction,Math.max(0,D-U)*Ji.speed):E.origin,to:W?ur(E.origin,E.direction,D*Ji.speed):E.destination};q.push({id:E.id,attack:"acid",area:O,state:W?"active":"warning",startsAt:E.start,endsAt:W?E.activeEnd:E.impact,resolvesAt:E.impact}),W&&w0(O,P.position,P.radius)?(E.acidContact=!0,e.acidSplash={start:L,center:P.position},P.damageTakenMultiplier!==0&&(P.webbedUntilTick=z.state.tick+Fh.ticks,y(z.state.tick))):W&&L>=E.activeEnd-_e&&(E.acidContact=!0,e.acidSplash={start:L,center:E.destination})}}else if(E.attack==="charge")if(q=v(E,P,L),E.destination&&L>=E.impact-_e&&L<=E.activeEnd+U+_e&&(L<=E.activeEnd+_e||e.position!==E.destination)){p("striking",L,E.activeEnd);const W=e.position,D=Math.hypot(E.destination.x-E.origin.x,E.destination.z-E.origin.z),O=Math.max(0,Math.min(1,(L-E.impact)/(E.activeEnd-E.impact)));e.position=O===1?E.destination:ur(E.origin,E.direction,O*D);const $={shape:"capsule",from:W,to:e.position,radius:qa};b(E.id,$,e.pose.phase===2?25:22,P,z),q.push({id:E.id,area:$,attack:E.attack,state:"active",startsAt:E.impact,endsAt:E.activeEnd,resolvesAt:E.impact}),O<1&&q.push({id:`${E.id}-path`,area:{shape:"capsule",from:e.position,to:E.destination,radius:qa},attack:E.attack,state:"warning",startsAt:E.impact,endsAt:E.activeEnd,resolvesAt:E.activeEnd})}else E.destination&&L>=E.activeEnd&&(e.position=E.destination,f.delete(E.id));else E.attack==="fissures"?S(E,P,L):(q=A(E,L),q[0]?.state==="active"&&b(q[0].id,q[0].area,e.pose.phase===2?24:21,P,z));for(const W of E.strikes){if(L+_e<W.shownAt)continue;if(L>=W.endsAt-_e){f.delete(W.id);continue}const D=L>=W.impactAt-_e;D&&(W.area.shape==="circle"&&e.eruption?.id!==W.id&&(e.eruption={id:W.id,start:L,center:W.area.center}),b(W.id,W.area,W.damage,P,z,E.attack==="fissures"?"light":"heavy")),q.push({id:W.id,area:W.area,attack:E.attack,state:D?"active":"warning",startsAt:W.shownAt,endsAt:D?W.endsAt:W.impactAt,resolvesAt:W.impactAt})}if(e.telegraphs=q,L<E.activeEnd-_e)return;const G=E.attack==="charge"&&E.strikes[0];G&&L>=G.impactAt-_e&&L<G.endsAt-_e?p("striking",L,G.endsAt):p("recovery",L,G&&L<G.impactAt?G.impactAt:E.end,{exposedCore:E.attack==="quake"}),!(L<E.end-_e)&&(x(),l=L+(e.pose.phase===2?.43:.62)/Kn,p("approach",L,l))}function R(E){const P=E.timeSeconds;e.pose.stage!=="breaking"||P+_e<l||(Mh.forEach((U,z)=>{const L=E.entities.get("egg-"+z);L&&(E.entities.delete(L.id),t?.(E,L.position,z))}),p("approach",P,P))}return{simulation:{reset({state:E}){i="fighting",s=null,r=o=0,a=c=0,l=.95,u=Ql,h=E.timeSeconds,d.clear(),f.clear();const P=n(E);P&&di(P,us),e={id:dd,kind:"boss",position:ZS,facing:0,radius:1.15,telegraphs:[],pose:{phase:1,stage:"approach",attack:null,direction:e3,stageStartedAt:0,stageEndsAt:l,attackStartedAt:null,hurtUntil:0,electrifiedUntil:0,moving:!1,interruptible:!1,guarded:!1,exposedCore:!1},get damageTakenMultiplier(){return this.pose.exposedCore?1.5:this.pose.interruptible||this.pose.stage==="staggered"||this.pose.stage==="breaking"?.9:this.pose.phase===1?.55:.65}},di(e,vr),E.entities.set(e.id,e)},command(E,P){if(E.type==="attack-ended"){d.delete(E.attackId);return}if(i!=="fighting"||E.type!=="attack")return;const{attack:U}=E,{state:z}=P,L=z.timeSeconds;R(z);const q=U.id.startsWith("test-clear-");if(e.pose.stage==="breaking"){for(const nt of z.entities.values())nt.kind!=="egg"||U.targetId&&nt.id!==U.targetId||(Dn(U,nt,d,P),ne(nt)?.hp===0&&z.entities.delete(nt.id));if(!q)return}if(U.targetId&&U.targetId!==e.id)return;const G=z.frost,W=G&&z.tick<G.end?G.slow*Ue.stepSeconds:0,O=!(e.pose.interruptible&&L<e.pose.stageEndsAt+W-_e)&&(U.stunSeconds??0)>0?{...U,stunSeconds:0}:U,$=U.delivery==="thrown-hammer",Y=Math.min(Ql,u+(L-h)/t3),K=$&&!e.pose.exposedCore?jS:1,et=$&&Y<1-_e?0:K,ct=ne(e),j=et*(e.damageTakenMultiplier??1),ut=e.pose.phase===1&&!q&&j>0?Math.min(O.damage,(ct.hp-ct.maxHp*Nc)/j):O.damage,pt=Dn({...O,damage:ut},e,d,P,et);if(!pt)return;$&&pt.damage>0&&(u=Math.max(0,Y-1),h=L);const dt=ne(e);if(dt.hp===0){m("victory",L);return}pt.damage>0&&(e.pose={...e.pose,hurtUntil:L+.18});const F=dt.maxHp*Nc;e.pose.phase===1&&dt.hp<=F+_e?(dt.hp=Math.min(dt.hp,F),x(),delete e.eruption,delete e.acidSplash,r=0,l=L+QS,Mh.forEach((nt,rt)=>{const V=Math.hypot(nt.x-e.position.x,nt.z-e.position.z)<2.5?{x:nt.x,z:nt.z+(nt.z<0?4:-4)}:nt,at={id:"egg-"+rt,kind:"egg",position:V,radius:.72,facing:0};di(at,JS),z.entities.set(at.id,at)}),p("breaking",L,l,{phase:2})):pt.stunSeconds>0&&(x(),l=L+Math.max(.68,Math.min(1,pt.stunSeconds)),p("staggered",L,l))},step(E,P){if(i!=="fighting")return;const{state:U}=P,z=U.timeSeconds,L=n(U);if(!L)return;if(ne(L)?.hp&&w(L,P),ne(L)?.hp===0){m("defeat",z);return}const q=e.electrifiedUntil??0;if(e.pose.electrifiedUntil!==q&&(e.pose={...e.pose,electrifiedUntil:q}),R(U),e.pose.stage==="breaking"){a=0;return}const G=Math.hypot(L.position.x-e.position.x,L.position.z-e.position.z);a=e.acidEnabled&&G>Ji.range?a+E:0;const W=E*(U.frost?.slow??0);if(W&&(E-=W,l+=W,s)){const dt=e.pose;e.pose={...dt,stageStartedAt:dt.stageStartedAt+W,stageEndsAt:dt.stageEndsAt+W},s.start+=W,s.impact+=W,s.end+=W,s.activeEnd+=W,s.nextFissureAt+=W;for(const F of s.strikes)F.shownAt+=W,F.impactAt+=W,F.endsAt+=W}if(s){T(s,L,E,P),ne(L)?.hp===0&&m("defeat",z);return}if(e.pose.stage==="staggered"&&z<l-_e)return;const D=y0[r%y0.length],O=jl(e.position,L.position,e.pose.direction),$=D==="fissures"?4.25:D==="charge"?4:2.35,Y=z>=l-_e,K=2.05;if(g(O),a>=Ji.wait-_e&&z>=c-_e){M(z),s&&T(s,L,E,P);return}if(Y&&(G<=$||z>=l+K)){r+=1,_(D,z),s&&T(s,L,E,P);return}const et=z<(e.slowUntil??0),ct=(e.pose.phase===2?5.2:4.5)*Kn*(et?.73:1),j=Math.min(ct*E,Math.max(0,G-$+.04)),ut=s3(ur(e.position,O,j)),pt=Math.hypot(ut.x-e.position.x,ut.z-e.position.z)>_e;e.position=ut,p("approach",z,Math.max(l,z),{moving:pt})}},result:()=>i}}const Wr=16763442,o3={"lightning-strike":56,"electric-current":28,"electric-perimeter":128,"lightning-landing":160,"lightning-flight":52};function qr(n,t){const e=o3[t],i=new od;i.setAttribute("position",new Vt([0,-1,0,1,-1,0,1,1,0,0,1,0],3)),i.setIndex([0,1,2,0,2,3]);const s=new Lr(new Float32Array(e*4),4).setUsage(No),r=new Lr(new Float32Array(e*3),3).setUsage(No);i.setAttribute("startWidth",s),i.setAttribute("endpoint",r);const o=new dn({transparent:!0,depthWrite:!1,uniforms:{power:{value:1}},vertexShader:`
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
      }`}),a=new Rt(i,o);a.name=t,a.frustumCulled=!1,a.visible=!1,n.add(a);let c=0;function l(b,v,S){s.setXYZW(c,b.x,b.y,b.z,S),r.setXYZ(c++,v.x,v.y,v.z)}const u=new B,h=new B;function d(b,v,S,A,T,R){u.copy(b);for(let I=1;I<=S;I++){const E=I/S;if(h.lerpVectors(b,v,E),I<S){const P=R*7.43+I*19.73;h.x+=Math.sin(P*2.7)*T,h.y+=Math.cos(P*3.19)*T*.62,h.z+=Math.cos(P*5.13)*T}l(u,h,A*(1-.34*E)),u.copy(h)}}function f(b=1){a.visible=b>0&&c>0,o.uniforms.power.value=b,i.instanceCount=c,c=0,s.needsUpdate=r.needsUpdate=!0}const p=new B,x=new B,m=new B;function g(b,v,S,A){const T=S?0:Math.floor(b*11),R=S?2.8:A?7.6:6.2,I=(A?.49:.39)*(1-v*.64);p.set(0,0,0);for(let E=1;E<=5;E++){const P=T+E*2.38;x.set(.61*Math.sin(P),R*E/5,.4*Math.cos(P)),d(p,x,1,I*(.8+.1*E),0,P),(E===2||E===4)&&(m.set(x.x+(E===2?1:-1)*.84,x.y-R*.23,x.z+.54),d(x,m,3,I*.42,.25,P+2)),p.copy(x)}p.set(0,0,0);for(let E=0;E<7;E++){const P=T+E*6.28/7;x.set(Math.sin(P)*.82,.1+E%3*.24,Math.cos(P)*.82),d(p,x,1,I*.42,0,P)}f((S?.58:1)*Math.min(1,(1-v)*2))}function M(b,v){const S=Math.floor(b*15);for(let A=0;A<4;A++){const T=b*3+A*Math.PI/2,R=.21+A%2*.52;p.set(Math.sin(T)*v,R*v,Math.cos(T)*v),x.set(Math.sin(T+1.34)*v,(R+.92)*v,Math.cos(T+1.34)*v),d(p,x,7,.129,.21*v,S+A)}f(.94)}function _(b,v,S){const A=Math.floor(b*14),T=32;p.set(0,.09,v);for(let R=1;R<=T;R++){const I=2*Math.PI*R/T,E=v+(R===T?0:.19*Math.sin(R*2.47+A));x.set(Math.sin(I)*E,.09,Math.cos(I)*E),l(p,x,.195),R%4===0&&(m.copy(x).multiplyScalar(.52+.26*Math.sin(R*4.7+A)),m.y=.18+.2*(R%3),d(x,m,3,.127,.25,R+A)),p.copy(x)}f(S)}function y(b,v,S,A){const T=A?0:Math.floor(b*18);for(let R=0;R<11;R++){const I=R*2.4,E=Math.sin(I),P=Math.cos(I),U=v*(.52+R%3*.22);p.set(E*.24,.1,P*.24),x.set(E*U,.13,P*U),d(p,x,3,.18,.22,T+R);const z=(R%2?1.36:2.65)*(A?.45:1-S*.58);m.set(x.x+E*.42,z,x.z+P*.42),d(x,m,3,R%2?.16:.28,.32,T-R)}f((A?.6:1)*(1-S))}function w(b,v,S){const A=Math.floor(b*24);p.set(0,.88,v),x.set(0,.81,-S),d(p,x,6,.64,.29,A);for(const T of[-1,1])x.set(T*.55,.8,-S*.85),d(p,x,5,.19,.28,A+T),x.set(T*.46,.88,v-.82),d(p,x,4,.22,.07,A+T);f()}return{root:a,strike:g,current:M,field:_,erupt:y,flight:w,dispose(){i.dispose(),o.dispose()}}}function a3(n,t,e){if(!(n.damage>0))return n.stunSeconds>0?"stun":void 0;if(t.kind==="player")return"hurt";if(e?.id===n.attackId){if(e.kind===3)return"cleave";if(e.kind==="dash-strike")return"dash-strike"}const i=`${n.sourceId}-special-`,s=`-impact-${n.targetId}`;if(n.attackId.startsWith(i)){if(n.attackId.endsWith(s+"-tick-1")||n.attackId.endsWith(s+"-tick-2"))return"electric";if(n.attackId.endsWith(s))return"special"}return"tap"}function c3(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;if(!r)return n;const o=Math.min(1,Math.max(0,((e.x-n.x)*i+(e.z-n.z)*s)/r));return{x:n.x+i*o,z:n.z+s*o}}function l3(n,t,e){const{position:i,radius:s}=n,r=t?.area,o=r?.shape==="capsule"?c3(r.from,r.to,i):r?.center??e,a=o?i.x-o.x:0,c=o?i.z-o.z:0,l=Math.hypot(a,c),u=l>.001?Math.atan2(a,c):e?Math.atan2(i.x-e.x,i.z-e.z):0;if(r?.shape==="circle"&&r.radius===0)return{...r.center,yaw:u};const h=Math.min(s,l);return{x:i.x-Math.sin(u)*h,z:i.z-Math.cos(u)*h,yaw:u}}const E0={ice:{color:4319999,seconds:.27,reach:1.24,height:.72,sparks:8,dust:0,bolts:0,rings:0},rupture:{color:16737751,seconds:.34,reach:1.14,height:1.58,sparks:7,dust:4,bolts:3,rings:1},quake:{color:16756035,seconds:.44,reach:2.12,height:1.24,sparks:8,dust:5,bolts:4,rings:2},rush:{color:16741966,seconds:.22,reach:.85,height:.64,sparks:4,dust:3,bolts:0,rings:0},shatter:{color:9764853,seconds:.54,reach:2.31,height:2.36,sparks:8,dust:5,bolts:4,rings:2},tap:{color:16760196,seconds:.18,reach:.63,height:.32,sparks:4,dust:0,bolts:0,rings:0},cleave:{color:16752481,seconds:.32,reach:1.68,height:1.19,sparks:8,dust:5,bolts:2,rings:1},"dash-strike":{color:14723327,seconds:.35,reach:1.57,height:.62,sparks:6,dust:3,bolts:2,rings:2},special:{color:7993599,seconds:.29,reach:1.12,height:.72,sparks:5,dust:1,bolts:3,rings:0},landing:{color:Wr,seconds:.42,reach:2.02,height:.61,sparks:7,dust:5,bolts:4,rings:2},electric:{color:6616575,seconds:.22,reach:.84,height:.32,sparks:0,dust:0,bolts:3,rings:0},stun:{color:16769638,seconds:.23,reach:.54,height:.22,sparks:0,dust:0,bolts:0,rings:1},hurt:{color:16740459,seconds:.25,reach:.95,height:.47,sparks:5,dust:0,bolts:0,rings:0}},u3=16,T0=.4,Ze=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):void 0,Xr=7527140,Vm=new WeakMap,_h=new WeakMap;function fd(n){return Vm.get(n)===!0}function Wm(n,t){const e=_h.get(n);if(!(!e||t-e.start>=T0))return{damage:e.damage,fade:1-(t-e.start)/T0}}function h3(){const n=new Bn,t=new fh;for(let e=0;e<24;e++){const i=e*Math.PI/12,s=e%3?.38:e%2?.74:1,r=e%3?.29:.5,o=Math.sin(i),a=Math.cos(i);e===0?(n.moveTo(0,s),t.moveTo(0,r)):(n.lineTo(o*s,a*s),t.lineTo(-o*r,a*r))}return n.closePath(),t.closePath(),n.holes.push(t),new Wi(n)}function d3(){const n=new Bn;return n.moveTo(0,0),n.lineTo(.39,.14),n.lineTo(.31,.02),n.lineTo(.76,.1),n.lineTo(.51,-.07),n.lineTo(1,-.09),n.lineTo(.44,-.15),n.lineTo(.57,0),n.lineTo(.21,-.066),n.lineTo(.27,.05),n.closePath(),new Wi(n)}function lo(n=16777215){return new Dt({color:n,transparent:!0,depthWrite:!1,side:de})}function f3(n){const t=new Ft;t.name="combat-impacts";const e=new Hn(1),i=new be(.89,1,16,1,.13,1.36),s=d3(),r=h3(),o=Array.from({length:u3},()=>{const M=new Ft,_=lo(),y=lo(),w=lo(14136984),b=lo(),v=Array.from({length:8},(P,U)=>{const z=new Rt(e,U%3===0?y:_);return z.name="Impact shard",z}),S=Array.from({length:5},()=>new Rt(e,w)),A=Array.from({length:4},()=>new Rt(s,_)),T=Array.from({length:8},(P,U)=>{const z=new Rt(i,b);return z.rotation.set(-Math.PI/2,0,U*Math.PI/2+(U>=4?.22:0),"YXZ"),z}),R=new Rt(e,y),I=lo(8649471);I.depthTest=!1;const E=new Rt(r,I);return E.renderOrder=2,E.name="Ice fracture",E.rotation.x=-Math.PI/2,E.position.y=.48,M.add(...v,...S,...A,...T,R,E),M.visible=!1,t.add(M),{group:M,tint:_,light:y,dustInk:w,waveInk:b,shards:v,dust:S,bolts:A,rings:T,flash:R,crack:E,start:-1/0,kind:"tap",strength:1,bolt:void 0,target:void 0,elemental:!1}});let a=0,c="",l=-1/0,u=!1,h;const d=new WeakSet;function f(M,_,y,w,b,v=1,S,A){const T=o[a];a=(a+1)%o.length,T.kind=M,T.group.name=M,T.strength=v,T.start=b,T.group.position.set(_.x,w,_.z),T.group.rotation.y=y,T.target=S,S?T.bolt??=qr(T.group,"lightning-strike"):T.bolt&&(T.bolt.root.visible=!1),T.elemental=!!A||!!S||M==="ice";const R=S?Wr:A??E0[M].color;T.tint.color.setHex(R),T.waveInk.color.setHex(R),T.light.color.setHex(16774107).lerp(T.tint.color,.26)}function p(M){M&&_h.delete(M),h=void 0,a=0,c="",l=-1/0,u=!1;for(const _ of o)_.start=-1/0,_.target=void 0,_.bolt&&(_.bolt.root.visible=!1),_.group.visible=!1}const x={reset(){p()},command(M){h=M.type==="attack"?M.attack:void 0},step(){h=void 0},event(M,{state:_}){if(M.type!=="hit"||M.attackId.startsWith("venom-"))return;const y=_.entities.get(M.targetId);if(!y)return;const w=_.entities.get(M.sourceId),b=w?.kind==="player"?w.melee:void 0,v=a3(M,y,b);if(Vm.set(y,!!v&&v!=="electric"&&v!=="stun"),!v)return;const S=h?.id===M.attackId&&h.sourceId===M.sourceId?h:void 0,A=_.entities.get(M.attackId)?.position??w?.position,T=l3(y,S,A),R=v==="stun"?.08:v==="electric"?.65:y.kind==="target"?.94:y.kind==="boss"?1.18:.62;if(w?.kind==="player"&&w.hero?.form==="ice"&&M.damage>0&&/^(left|right|ridge|slam):/.test(M.attackId)){const L=M.damage<20?.68:M.damage<50?1:1.36;f("ice",y.position,T.yaw,R,_.timeSeconds,L);return}const I=w?.kind==="player"?w.hero?.form:void 0;if(I==="fire"&&/^(bolt|arrow|rain|wave|burn):/.test(M.attackId))return;const E=M.damage<=0?void 0:w?.kind==="charger"?16725063:w?.kind==="shooter"?16760359:I==="grass"?11921208:I==="wind"?6680510:void 0,P=v==="electric"||v==="stun"?1:.63+.37*Math.min(1,M.damage/20),z=w?.kind==="player"&&(w.hero?.form??"storm")==="storm"&&M.damage>0&&v!=="electric"&&v!=="hurt"&&!M.attackId.startsWith("test-clear-");f(v,z?y.position:T,T.yaw,R,_.timeSeconds,P,z?y:void 0,E),v==="hurt"&&_h.set(y,{start:_.timeSeconds,damage:M.damage})}};function m(M,_){const y=ea(M);if(!y)return;const w=M.timeSeconds,b=y.pose.phase===2?1.15:1,v=y.pose.phase===2?13457151:11861785;y.pose.stage==="breaking"&&!u&&(f("shatter",y.position,y.facing,1.1,w,1,void 0,v),u=!0);for(const S of y.telegraphs)S.state==="active"&&(S.area.shape==="capsule"?S.attack==="charge"&&!_&&w-l>=.075&&(f("rush",S.area.from,y.facing,.12,w,b,void 0,v),l=w):c!==S.id&&S.area.shape==="circle"&&(c=S.id,f(S.attack==="fissures"?"rupture":"quake",S.area.center,0,.05,w,b,void 0,v)))}function g(M){const{entities:_,timeSeconds:y}=M,w=n();m(M,w);for(const b of _.values()){if(b.kind!=="special-landing"||d.has(b))continue;const v=b;d.add(v),f("landing",v.position,v.facing,0,v.createdAt)}for(const b of o){const{group:v,kind:S,start:A,strength:T,tint:R,light:I,dustInk:E,waveInk:P,flash:U,rings:z,shards:L,bolts:q,dust:G}=b,W=E0[S],D=(y-A)/W.seconds;if(v.visible=D>=0&&D<1,!v.visible){b.target=void 0,b.bolt&&(b.bolt.root.visible=!1);continue}if(b.target&&b.bolt){const{x:ut,z:pt}=b.target.position;v.position.set(ut,v.position.y,pt),b.bolt.strike(y,D,w,S!=="tap")}const O=1-D,$=S==="rupture"||S==="shatter"||S==="quake",Y=w?.24:1-O**3,K=W.reach*T,et=v.position.y;R.opacity=.92*O,I.opacity=.95*O,E.opacity=.34*O**1.5,P.opacity=(S==="landing"?.56:.79)*O;const ct=S==="ice";b.crack.visible=ct,b.crack.material.opacity=O*(T<1?.7:1),ct&&(b.crack.scale.setScalar(K*(.62+.62*Y)),I.color.setHex(15400959)),U.visible=S!=="landing"&&S!=="stun"&&S!=="electric",U.scale.set(.21,S==="cleave"?.57:$?.78:.28,.18).multiplyScalar(T*(.46+.54*O)),U.rotation.z=S==="cleave"?-.26:.34,ct&&U.scale.multiplyScalar(1.55);for(const[ut,pt]of z.entries()){pt.visible=ut<W.rings*4;const dt=(.36+Y*K)*(ut<4?1:.68);pt.position.set(0,.07-et+ut*.001,0),pt.scale.set(dt*(S==="cleave"?.61:1),dt,1)}b.elemental&&!ct&&(U.scale.multiplyScalar(1.45),I.color.setHex(16774617));const j=b.elemental&&!ct?7:!ct||T>1?W.sparks:T<1?3:5;for(const[ut,pt]of L.entries()){if(pt.visible=ut<(w?Math.min(3,j):j),!pt.visible)continue;const dt=S==="cleave"?(ut-3.5)*.37:ut*2.4,F=K*Y*(.45+ut%3*.23),nt=W.height*Math.sin($&&!w?D*Math.PI:Y*Math.PI*.86)*(.57+ut%4*.12);if(pt.position.set(Math.sin(dt)*F,nt-Y*et*.3,Math.cos(dt)*F),pt.rotation.set(.75,dt,-.52+ut%3*.44,"YXZ"),b.elemental&&!ct){const rt=ut*2*Math.PI/j,X=(.63+.2*(ut%3))*T*O,V=X*.53+.32*Y;pt.position.set(Math.sin(rt)*V,.14*Math.cos(rt*2),Math.cos(rt)*V),pt.rotation.set(-.24*Math.cos(rt*2),rt,0,"YXZ"),pt.scale.set(.13*X,.13*X,.58*X);continue}if(ct){pt.rotation.x=1.12,pt.scale.set(.11,.36,.09).multiplyScalar(T*(.48+.52*O));continue}pt.scale.set($?.115:.057,($?.42:S==="cleave"?.34:.23)*T,$?.105:.049).multiplyScalar(.4+O*.6)}for(const[ut,pt]of G.entries()){if(pt.visible=!w&&ut<W.dust,!pt.visible)continue;const dt=ut*2.4+.6,F=K*(.25+.49*Y)*(.67+ut%3*.17);pt.position.set(Math.sin(dt)*F,.11+Math.sin(Y*Math.PI)*.18-et,Math.cos(dt)*F),pt.rotation.y=dt+D,pt.scale.set(.32,.16,.27).multiplyScalar(.43+Y*.75)}for(const[ut,pt]of q.entries()){if(pt.visible=!b.target&&S!=="landing"&&ut<W.bolts,!pt.visible)continue;const dt=S==="cleave"?-Math.PI/2+(ut===0?-.46:.55):ut*(Math.PI*2/W.bolts)+.56,F=S==="quake"||S==="landing"||S==="dash-strike"||S==="cleave",nt=S==="landing"?.44+Y*.21:0;pt.rotation.set(F?-Math.PI/2:0,dt,F?0:(ut-1)*.97,"YXZ"),pt.position.set(Math.cos(dt)*nt,F?.1-et:.19,-Math.sin(dt)*nt);const rt=K*(.57+.43*Y)*(.82+ut%2*.18);pt.scale.set(rt,rt*(S==="landing"?1.45:1),1)}}}return{root:t,observer:x,update:g,clear:p}}function yh(n){const t=new Bn;t.moveTo(...n[0]);for(const e of n.slice(1))t.lineTo(...e);return t.closePath(),t}const A0=[[-.46,.161],[-.416,.204],[-.275,.18],[-.17,.18],[-.09,.206],[0,.252],[.09,.206],[.17,.18],[.275,.18],[.416,.204],[.46,.161]],tu=[...A0,...A0.slice().reverse().map(([n,t])=>[n,-t])];function bs(n,t,e){return new Hr(yh(n),{depth:t,bevelThickness:e,bevelSize:e,bevelSegments:1,curveSegments:1}).translate(0,0,-t/2)}function R0(n){const t=[];function e(i,...s){for(let r=1;r<s.length;r++){const[o,a]=s[r-1],[c,l]=s[r],u=n*i*.5/Math.hypot(c-o,l-a),h=(l-a)*u,d=(o-c)*u;t.push(yh([[o+h,a+d],[c+h,l+d],[c-h,l-d],[o-h,a-d]]))}}t.push(yh([[.017,.128],[-.074,-.012],[-.012,-.012],[-.046,-.126],[.074,.022],[.012,.022],[.071,.128]]));for(const i of[-1,1])e(.012,[0,.188],[i*.128,.058],[i*.128,-.058],[0,-.188]),e(.014,[i*.129,.018],[i*.194,.081],[i*.33,.081],[i*.379,.131]),e(.012,[i*.196,.08],[i*.196,-.059],[i*.251,-.111],[i*.288,-.075]),e(.012,[i*.197,-.014],[i*.322,-.014],[i*.379,-.071]),e(.011,[i*.283,.124],[i*.283,.043],[i*.321,.005]),e(.01,[i*.324,.083],[i*.324,.05]),e(.01,[i*.352,.077],[i*.38,.049],[i*.352,.021],[i*.324,.049],[i*.352,.077]),e(.01,[i*.224,.133],[i*.224,.052]),e(.01,[i*.251,.124],[i*.251,.067]),e(.012,[i*.285,-.015],[i*.285,-.08],[i*.325,-.12]),e(.012,[i*.152,-.124],[i*.152,-.074],[i*.179,-.101]);return new Wi(t)}function p3(n,t){const e=new ie({color:3161684,metalness:.51,roughness:.48}),i=new ie({color:1450807,metalness:.35,roughness:.76}),s=new ie({color:9610413,metalness:.47,roughness:.37}),r=new ie({color:14985303,metalness:.34,roughness:.53}),o=new ie({color:7944484,roughness:.93}),a=new ie({color:3218981,roughness:.87}),c=new Dt({color:Wr,side:de}),l=new Dt({color:16752651,opacity:.18,side:de,transparent:!0,depthWrite:!1,blending:Lo});l.forceSinglePass=!0,t(n,bs(tu,.367,.033),[0,0,0],e);const u=R0(1.16),h=R0(2.9);for(const p of[-1,1]){const x=[[-.2,-.151],[-.133,-.211],[.133,-.211],[.2,-.151],[.2,.151],[.133,.211],[-.133,.211],[-.2,.151]];t(n,bs(x,.057,.02),[.494*p,0,0],s).rotation.y=Math.PI/2,t(n,bs(x,.015,.008),[.547*p,0,0],e).rotation.y=Math.PI/2;const m=t(n,p===1?u:u.clone(),[0,0,p*.246],c);m.name="Ấn sấm",m.castShadow=!1,t(n,p===1?h:h.clone(),[0,0,p*.248],l).castShadow=!1;const g=t(n,bs(x,.039,.008),[.365*p,0,0],r);g.rotation.y=Math.PI/2,g.scale.set(1.08,1.085,1);const M=t(n,bs([[0,.082],[.037,0],[0,-.082],[-.037,0]],.48,.003),[.365*p,0,0],c);M.rotation.x=Math.PI/2,M.castShadow=!1}t(n,bs(tu,.43,.012),[0,0,0],r).scale.set(.979,.954,1),t(n,bs(tu,.457,.012),[0,0,0],i).scale.set(.941,.863,1),t(n,new ze(.076,.069,.84,12),[0,-.647,0],o);const d=[];for(let p=0;p<=80;p++){const x=p*Math.PI/8,m=.076-.006*p/80;d.push(new B(m*Math.cos(x),-.34-p*.008,m*Math.sin(x)))}t(n,new Vo(new Ac(d),96,.014,5),[0,0,0],a);for(const[p,x]of[[-.283,1],[-1.028,-1]])t(n,new ze(.106,.106,.098,12),[0,p,0],e),t(n,new ze(.11,.11,.026,12),[0,p-x*.037,0],r),t(n,new ze(.114,.114,.024,12),[0,p+x*.043,0],s);const f=new Ac([new B(-.036,-1.06,0),new B(-.075,-1.176,.016),new B(-.035,-1.248,.03),new B(.054,-1.207,.01),new B(.034,-1.06,0)]);t(n,new Vo(f,24,.018,6),[0,0,0],a)}function C0(){const n=[],t=[],e=[];function i(r,o,a){for(let c=1;c<r.length;c++){const l=n.length/3,u=new Yt(a[(c-1)%a.length]);for(const h of[r[c-1],r[c],o[c],o[c-1]])n.push(...h),t.push(u.r,u.g,u.b);e.push(l,l+1,l+2,l,l+2,l+3)}}function s(){const r=new ue;return r.setAttribute("position",new Vt(n,3)),r.setAttribute("color",new Vt(t,3)),r.setIndex(e),r.computeVertexNormals(),r}return{join:i,finish:s}}function m3(){const n=C0(),t=C0(),e=[3738650,6689574,4262682],i=[16760129,16748058,15169302],s=[16332823,13048088,14952729,11080733,9180192];for(const r of[-1,1]){const o=[[0,.142,.239],[r*.115,.085,.227],[r*.19,-.018,.204],[r*.223,-.13,.152],[r*.162,-.19,.115],[0,-.214,.115]],a=o.map(([_,y,w])=>[_*.79,y*.84,w-.109]),c=o.map(([_,y,w])=>[_*1.07,y+.02,w-.014]),l=[[0,.323,.018],[r*.145,.23,.07],[r*.21,.126,.067],[r*.246,-.076,.01],[r*.215,-.206,0],[0,-.225,0]],u=[[0,.25,-.164],[r*.128,.198,-.152],[r*.183,.102,-.155],[r*.22,-.087,-.165],[r*.162,-.18,-.155],[0,-.22,-.16]];n.join(a,o,e),n.join(o,c,i),n.join(c,l,s),n.join(l,u,[12391191,16529175,10884131]),n.join(u,u.map(([,_])=>[0,_,-.253]),s);const h=[[0,.055,-.184],[r*.16,.063,-.138],[r*.221,.066,-.066],[r*.246,.054,.035],[r*.228,.032,.139],[r*.158,.016,.198],[r*.115,.012,.207]],d=[[0,-.07,-.26],[r*.21,-.078,-.258],[r*.336,-.093,-.218],[r*.465,-.12,-.109],[r*.507,-.11,.023],[r*.401,-.119,.207],[r*.284,-.137,.222]],f=d.map(([_,y,w])=>[_*1.02,y-.025,w]);t.join(h,d,s),t.join(d,f,i);const p=[[0,-.57,-.365],[r*.199,-.55,-.29],[r*.348,-.57,-.372],[r*.415,-.55,-.21],[r*.482,-.59,-.13],[r*.366,-.56,.024],[r*.325,-.55,.119]],x=[[0,-1.324,-.55],[r*.278,-1.247,-.454],[r*.478,-1.353,-.47],[r*.631,-1.274,-.308],[r*.717,-1.35,-.14],[r*.589,-1.237,.086],[r*.512,-1.338,.169]],m=x.map(([_,y,w])=>[_*.986,y+.038,w]),g=[7934237,11080989,13508635,7802916,11276315,7541283];t.join(f,p,g),t.join(p,m,g),t.join(m,x,i);const M=[f[6],p[6],m[6],x[6]];t.join(M,M.map(([_,y,w])=>[_-r*.022,y,w+.008]),i)}return{hood:n.finish(),cape:t.finish(),fabric:new ie({vertexColors:!0,side:de,flatShading:!0,roughness:.92})}}function hr(n,t,e){const i=[],s=[],r=[],o=t.length,a=t.map(l=>new Yt(l));for(const l of n)for(let u=0;u<o;u++){const h=(u-.5)*Math.PI*2/o,d=h+Math.PI*2/o;for(const[f,[p,x,m,g]]of l.entries()){const M=i.length/3,_=a[u].clone().multiplyScalar(e?.[f]??1);for(const y of[h,d])i.push(x+Math.sin(y)*g,p,m+Math.cos(y)*g),s.push(_.r,_.g,_.b);f&&r.push(M-2,M-1,M,M-1,M+1,M)}}const c=new ue;return c.setAttribute("position",new Vt(i,3)),c.setAttribute("color",new Vt(s,3)),c.setIndex(r),c.computeVertexNormals(),c}function g3(n){const t=new Ft;t.name="FireStaff",t.scale.setScalar(.9);const e=new ie({vertexColors:!0,flatShading:!0,roughness:.94}),i=new Dt({vertexColors:!0}),s=[[[-1.1,0,0,0],[-1.04,.014,0,.044],[-.83,-.022,0,.053],[-.55,.018,-.01,.068],[-.33,-.013,0,.053],[0,0,0,.059],[.26,.01,0,.067],[.47,-.025,0,.078],[.64,.015,0,.104],[.8,-.015,0,.067],[.87,0,0,0]],[[.22,0,0,0],[.36,.03,0,.047],[.45,.108,.01,.029],[.55,.129,.022,0]],[[.33,0,0,0],[.45,-.055,0,.053],[.58,-.145,-.02,.035],[.69,-.163,0,0]]],r=[];for(const g of[-1,1]){const M=[[.41,-g*.055,.03,0],[.58,-g*.033,.055,.05],[.7,g*.052,.04,.082],[.83,g*.155,.02,.061],[.98,g*.201,.01,.045],[1.11,g*.163,.02,.026],[1.195,g*.172,.03,0]];s.push(M,[[.68,g*.05,0,0],[.77,g*.146,-.01,.043],[.8,g*.224,0,.028],[.88,g*.279,.01,0]]),r.push(M.map(([_,y,w,b])=>[_,y,w+b*.95,b*.185]))}n(t,hr(s,[3680042,5452850,2104098,3613738,1643803,4993839,2168604,2432548]),[0,0,0],e),n(t,hr(r,[16741651,16725522,14428170,16732946]),[0,0,0],i);const o=n(t,hr([[[-.185,0,0,0],[-.079,0,0,.107],[.065,0,0,.107],[.19,0,0,0]]],[16729856,11732758,8455191,16755729,14818064,16742153,16651537,16750086],[.38,1.45,.76,1.7]),[0,1.016,.079],i);o.name="Hỏa tinh";const a=n(t,o.geometry.clone(),[0,0,0],new Dt({color:4523545,side:_n}));a.scale.setScalar(1.115),a.castShadow=!1,o.add(a);const c=n(t,hr([[[-.042,0,0,0],[0,0,0,.013],[.042,0,0,0]],[[-.009,0,0,0],[0,0,0,.027],[.009,0,0,0]]],[16774826,16776150,16764759,16776945]),[-.032,.042,.103],i);c.castShadow=!1,o.add(c);const l=[16772424,16755720,16722181,16741381,16758794,16734214,16721158,16750344],u=n(t,hr([[[0,0,0,0],[.12,0,0,.152],[.28,-.022,0,.166],[.42,.046,0,.119],[.53,.016,0,.076],[.62,-.05,0,.041],[.72,.004,0,0]]],l,[.8,1,1.35,1,.9,.75,.72]),[0,.825,-.184],i),h=[-1,1].map(g=>n(t,hr([[[0,0,0,0],[.12,.13*g,0,.098],[.28,.174*g,0,.081],[.4,.113*g,0,.045],[.49,.141*g,0,0]],[[.1,.122*g,0,0],[.21,.218*g,0,.056],[.3,.25*g,0,.027],[.365,.232*g,0,0]],[[.48,.184*g,0,0],[.54,.203*g,0,.025],[.615,.189*g,0,0]]],l),[0,.806,-.087],i));for(const g of[u,...h])g.castShadow=!1;const d=new be(0,.58,24,10),f=d.getAttribute("position"),p=new Vt(new Float32Array(f.count*3),3);for(let g=0;g<f.count;g++){const M=Math.hypot(f.getX(g),f.getY(g))/d.parameters.outerRadius,_=(1-M*M)**4;p.setXYZ(g,_,.17*_,.008*_)}d.setAttribute("color",p);const x=new Dt({vertexColors:!0,transparent:!0,blending:Lo,depthWrite:!1,side:de});x.forceSinglePass=!0;const m=n(t,d,[0,1.09,-.21],x);return m.castShadow=!1,{root:t,update(g,M){const _=M?1.17:1;x.opacity=(M?.68:.39)+.06*Math.sin(g*8),o.position.y=1.016+.014*Math.sin(g*3),o.rotation.y=.2*Math.sin(g*2),u.rotation.z=.072*Math.sin(g*5.5),u.scale.y=_*(.96+.05*Math.sin(g*8));for(let y=0;y<h.length;y++){const w=h[y];w.scale.y=_*(.91+.11*Math.sin(g*7+y*3)),w.rotation.z=.06*Math.cos(g*6+y)}}}}const P0=new B(0,1,0),x3=new B(0,-1,0);function qm(){const n=new Set,t=[];function e(o,a,c,l){t.push(a),n.add(l);const u=new Rt(a,l);return u.position.set(...c),u.castShadow=!0,o.add(u),u}function i(o,a,c,l){return e(o,new Ge(...a),c,l)}function s(o,[a,c,l],u,h){const d=a/2,f=c/2,p=Math.min(d,f)*.42,x=new Bn;x.moveTo(-d+p,-f),x.lineTo(d-p,-f),x.lineTo(d,-f+p),x.lineTo(d,f-p),x.lineTo(d-p,f),x.lineTo(-d+p,f),x.lineTo(-d,f-p),x.lineTo(-d,-f+p),x.closePath();const m=new Hr(x,{depth:l,bevelSize:.025,bevelThickness:.025,bevelSegments:1,steps:1});return m.translate(0,0,-l/2),e(o,m,u,h)}function r(){for(const o of t)o.dispose();for(const o of n)o.dispose()}return{box:i,plate:s,part:e,dispose:r}}function v3(){const n=new Ft,{part:t,dispose:e}=qm();return p3(n,t),{root:n,dispose:e,users:0}}let I0;function pd(){const n=I0??=v3();n.users++;let t=!1;return{root:n.root.clone(),dispose(){t||(t=!0,n.users--,n.users===0&&(I0=void 0,n.dispose()))}}}function Xm(n){const t=new Ft,e=new Ft,i=pd();t.add(e,i.root);const{part:s,plate:r,box:o,dispose:a}=qm(),c=X=>new ie({color:X,flatShading:!0,roughness:.76}),l=c(1583164),u=c(3294044),h=c(727337),d=c(13994324),f=c(1381926),p=c(3158089),x=c(16023592),m=c(16764505),g=c(10234663),M=new Dt({color:16774069});x.emissive.setHex(16729139),x.emissiveIntensity=0;const _=[l,u,h,d,f,p,x,m,g,M],y=_.map(X=>X.color.getHex()),w={grass:[2131028,16768112,1330487,15007645],earth:[8804410,15767102,5387297,16772488],storm:[16750630,16768087,11746337,16776364],wind:[1490592,10092507,615262,13303794],fire:[15807528,16754208,8850984,16769625],ice:[2718445,9236479,2241953,14745599]},b=[4623056,9690875,3565982,13039359,8706303,11862015,13236991,16777215,4500719,16777215];let v="";function S(X,V){const at=V?"rage":X??"base";if(at===v)return;v=at;const tt=X==="earth"?[3548721,6244416,2301222,9398348,4862504,7819321]:y;_.forEach((ot,Mt)=>{const Tt=X&&Mt>=6?w[X][Mt-6]:tt[Mt];ot.color.setHex(V?b[Mt]:Tt)})}function A(X,V,at){const J=new ue,tt=[],ot=[],Mt=[[-.62,1],[.62,1],[1,.4],[1,-.45],[.6,-1],[-.6,-1],[-1,-.45],[-1,.4]];for(const[Ct,H,Kt,Wt=0]of at){const ht=tt.length/3;Mt.forEach(([_t,xt],lt)=>{tt.push(H*_t,Ct,Wt+Kt*xt);const st=ht+lt,k=ht+(lt+1)%8;ht&&ot.push(st-8,k-8,st,k-8,k,st)})}const Tt=tt.length/3-8;for(let Ct=1;Ct<7;Ct++)ot.push(0,Ct+1,Ct,Tt,Tt+Ct,Tt+Ct+1);return J.setAttribute("position",new Vt(tt,3)),J.setIndex(ot),J.computeVertexNormals(),s(X,J,[0,0,0],V)}function T(X,V,...at){const J=new ue;J.setAttribute("position",new Vt(at.flat(),3));const tt=[];for(let ot=1;ot<at.length-1;ot++)tt.push(0,ot,ot+1,0,ot+1,ot);return J.setIndex(tt),J.computeVertexNormals(),s(X,J,[0,0,0],V)}A(e,l,[[-.015,.207,.137],[.2,.204,.139],[.52,.352,.212],[.655,.313,.158],[.71,.12,.105]]),A(e,x,[[.368,.275,.18],[.525,.362,.227],[.632,.321,.186],[.67,.18,.144]]);for(const X of[-1,1]){T(e,m,[0,.365,.21],[.339*X,.59,.156],[.265*X,.473,.203],[0,.278,.193]),T(e,g,[0,.395,.224],[.271*X,.614,.174],[0,.657,.182]);for(let V=0;V<3;V++){const at=.135+V*.07,J=.15+V*.019;T(e,u,[0,at,J],[.197*X,at+.06,J-.022],[.207*X,at+.115,J-.01],[0,at+.05,J+.014])}}T(e,M,[0,.604,.239],[-.061,.521,.244],[0,.427,.243],[.061,.521,.244]),A(e,h,[[.021,.214,.159],[.103,.212,.153]]),o(e,[.143,.074,.037],[0,.066,.163],m),A(e,d,[[.61,.106,.112],[.82,.098,.099]]),A(e,g,[[.624,.211,.174],[.682,.246,.174],[.749,.157,.142]]);const R=new Ft;e.add(R),R.position.set(0,.655,-.15);for(const X of[-1,1]){const V=[X*.354,.044,-.02],at=[X*.235,-.926,-.374],J=[X*.497,-1.1,-.237];T(R,g,[0,0,-.06],V,at,[0,-.885,-.452]),T(R,x,V,[X*.464,-.64,-.12],J,at),T(R,m,V,[X*.41,-.595,-.17],at)}const I=new Ft;e.add(I),I.position.set(0,.892,.035),I.rotation.x=-.14,A(I,d,[[-.17,.067,.086,.047],[-.095,.129,.124,.024],[.088,.155,.142],[.181,.123,.115]]);const E=new Ft;I.add(E),A(E,f,[[.055,.158,.136,-.026],[.147,.18,.167,-.01],[.23,.134,.129,-.044]]);for(const X of[-1,1])T(I,h,[0,.03,.166],[X*.158,.077,.095],[X*.13,-.018,.125],[0,-.054,.165]),T(I,M,[X*.017,0,.168],[X*.118,.029,.14],[X*.083,-.012,.15],[X*.035,-.017,.165]),T(E,f,[X*.152,.123,.105],[X*.174,.087,-.097],[X*.134,-.086,.028]),T(I,m,[X*.095,.034,.146],[X*.183,.12,-.038],[X*.161,.042,.019]);T(I,d,[-.027,-.056,.149],[0,.01,.163],[.026,-.054,.15],[0,-.064,.181]),o(I,[.074,.009,.01],[0,-.102,.149],h);const P=m3(),U=s(I,P.hood,[0,0,0],P.fabric),z=s(e,P.cape,[0,.705,0],P.fabric);for(let X=-2;X<=2;X++){const V=s(E,new Jo(.098,.246-.027*Math.abs(X),5),[X*.067,.192-.012*Math.abs(X),.066-.017*Math.abs(X)],X%2?f:p);V.rotation.set(-.47,0,-.57+X*.06),V.scale.z=1.37}const L=[-1,1].map(X=>{const V=new Ft;return t.add(V),V.position.set(X*.127,.704,0),V.rotation.z=X*.152,A(V,l,[[-.434,.069,.079],[-.213,.106,.099],[.01,.112,.12]]),A(V,h,[[-.705,.091,.166,.062],[-.621,.085,.103],[-.437,.101,.102],[-.346,.078,.08]]),T(V,x,[-.084,-.414,.105],[0,-.314,.119],[.084,-.414,.105],[0,-.602,.105]),T(V,m,[-.067,-.412,.109],[0,-.366,.126],[.067,-.412,.109]),V}),q=new ie({color:3188205,emissive:543124,roughness:.18,flatShading:!0}),G=new ie({color:11008767,emissive:2656677,roughness:.24,flatShading:!0}),W=new Dt({color:14811135}),D=nl([{x:0,z:0,height:1,radius:1,leanX:0,leanZ:0,roll:.14}]),O=new Dt({vertexColors:!0}),$=[-1,1].map(X=>{const V=new Ft,at=new Ft;t.add(V,at),A(V,l,[[-1,.08,.094],[-.41,.133,.13],[.09,.097,.108]]),A(V,x,[[-.4,.134,.136],[-.025,.153,.157],[.21,.107,.11]]);const J=s(t,new jo(.092,6,5),[0,0,0],l);A(at,u,[[-1,.066,.078],[-.28,.117,.117],[0,.078,.084]]),A(at,m,[[-.91,.081,.093],[-.75,.093,.102]]),r(at,[.14,.245,.137],[0,-1,.014],h);const tt=new Ft;t.add(tt),r(tt,[.42,.36,.38],[0,0,0],q);for(let ot=0;ot<4;ot++){const Mt=(ot-1.5)*.105,Tt=.07-.18*Math.abs(Mt);r(tt,[.066,.18,.13],[Mt,Tt,.176],G),o(tt,[.074,.038,.08],[Mt,Tt+.11,.227],W)}r(tt,[.15,.13,.21],[-X*.184,-.068,.123],G).rotation.z=X*.48;for(let ot=0;ot<7;ot++){const Mt=2*Math.PI*ot/7,Tt=.37+.25*(.5+Math.sin(ot*4.6)*.5),Ct=s(tt,D,[.19*Math.sin(Mt),.19*Math.cos(Mt),-.09],O);Ct.quaternion.setFromUnitVectors(P0,new B(Math.sin(Mt)*.43,Math.cos(Mt)*.43,-1).normalize()),Ct.scale.set(.11,Tt,.11)}return{side:X,sleeve:V,bracer:at,joint:J,glove:tt}}),Y=r(i.root,[.158,.151,.16],[0,-.78,.014],h);Y.rotation.y=.14;for(const X of[-.84,-.79,-.74])o(i.root,[.141,.036,.043],[0,X,.112],u);const K=tS(s),et=eS(s,L,I);e.add(K.leaves,et.body),t.add(K.whip,...et.fists);const ct=g3(s),j=ct.root;t.add(j);const ut=new B,pt=new B,dt=new B,F=new B,nt=new B;function rt(X,V,at){nt.subVectors(at,V);const J=nt.length();X.position.copy(V),X.quaternion.setFromUnitVectors(x3,nt.normalize()),X.scale.y=J}return{root:t,vineGrip:K.whip,setHurt(X){x.emissiveIntensity=X*.78},pose(X,V,at,J,tt,ot,Mt=0,Tt,Ct,H=0,Kt=!1,Wt=!1,ht,_t,xt=!1){S(Tt,Wt);const lt=Tt==="fire";U.visible=z.visible=lt;const st=Tt==="earth",k=Tt==="grass";K.leaves.visible=K.whip.visible=k,K.cape.rotation.x=Math.abs(tt)*.32+J,K.jade.emissiveIntensity=_t?.sap===5?2.6+.55*Math.sin(H*.14):.64,et.body.visible=et.crown.visible=st,et.core.color.setHex(xt?16776413:16767594);for(const Bt of et.boots)Bt.visible=st;E.visible=!lt&&!st,R.visible=Tt!=="wind"&&!lt&&!st&&!k,t.scale.setScalar(st?1.25:1);const C=_t?.pose,Q=C?.move,mt=C?Math.min(1,(H-C.start+1)/C.duration):0,ft=Math.sin(mt*Math.PI),Et=Q==="storm",Pt=Q==="reverse"||Q==="spin"?-1:1,yt=Et?.6+.42*Math.cos(mt*24*Math.PI):Pt*(1.68-3.36*mt),bt=Q==="thorn"||Q==="roots",Nt=Q==="slam",qt=Q==="quake"&&_t?.quake,Z=Q==="rush",wt=qt?(H-qt.start)/(C.duration/3)-qt.index:0,It=Math.max(0,(wt-.17)/.83),kt=4*It*(1-It),zt=qt?1-Math.min(1,wt/.17):0;t.position.y=qt?kt*[1.12,1.58,2.38][qt.index]:0,(qt||Z)&&(J+=Z?.16:.25*zt,tt=Z?.46*Math.sin(mt*4*Math.PI):0,at+=Z?.68:.49*zt-.18*kt),z.rotation.x=Math.abs(tt)*.29+J*.8,z.scale.y=1-J*.75,R.rotation.x=.12+Math.abs(tt)*.4+J*.6,e.position.set(0,.68-J,J*1.2),e.rotation.set(at,V,0,"YXZ"),k&&C&&(e.rotation.y+=Et?yt*.38:bt?-ft*.55:yt*ft*.62);const Ot=Nt?Math.sin(Math.PI*Math.max(0,mt-.26)/.74):0;st&&Nt&&(e.rotation.x+=Ot*.72-ft*.18),Q==="punch"&&(e.rotation.y-=.47*ft),Q==="ram"&&(e.rotation.x+=ft*.4),j.visible=Tt==="fire",j.visible&&ct.update(H*Ue.stepSeconds,Kt);const te=Ct?Math.min(1,(H-Ct.start)/21):1,At=Math.sin(te*Math.PI),se=ht?Math.min(1,(H-ht.start+1)/ht.ticks):0,Zt=ht?Math.min(1,Math.max(0,(ht.start+ht.ticks+5-H)/6)):0;ht&&(e.rotation.y+=Ar(ht.type,se)*Zt*.48);const Ut=Ct?.type==="slam";Ut&&(e.rotation.x+=.55*At),i.root.visible=ot,ot&&(i.root.position.copy(X),pt.copy(X).sub(n??ut.set(.29,1.13-J,.045+e.position.z)).normalize(),i.root.quaternion.setFromUnitVectors(P0,pt));for(const[Bt,ge]of L.entries())ge.position.x=(Bt?1:-1)*(st?.186:.127),ge.position.y=.69-J*.65+Math.max(0,tt*(Bt===0?1:-1))*.11,ge.rotation.x=(Bt===0?tt:-tt)*.54-J*1.15-.7*kt,ge.rotation.z=(Bt?1:-1)*(.17*kt+.13*zt);for(const{side:Bt,sleeve:ge,bracer:en,joint:Fn,glove:Sn}of $){ut.set(Bt*.357,.55,.015).applyQuaternion(e.quaternion).add(e.position),Bt>0&&ot?F.copy(X).addScaledVector(pt,-.78):F.set(Bt*.437,.042,.144+Bt*tt*.16).applyQuaternion(e.quaternion).add(e.position);const jn=et.fists[Bt<0?0:1];if(jn.visible=st,st){const Oe=Q==="punch"&&Bt>0?Math.sin(Math.PI*Math.sqrt(mt)):0;if(F.set(Bt*(.572-.38*Oe),.805+Oe*.29,.29+Oe*1.36+tt*Bt*.12),Q==="clap"){const rn=Math.sin(Math.PI*mt)**4;F.set(Bt*(.57+.88*ft-1.23*rn),.8+ft*.24,.29+rn*.66)}else if(Nt){const rn=Math.sin(Math.min(1,mt/.54)*Math.PI);F.set(Bt*(.57-.36*Math.min(1,ft*2.6)),.81+rn*1.28-Ot*.53,.29+ft*.35+Ot*.35)}else Q==="ram"&&F.set(Bt*.48,.86,.3+.62*ft);qt&&F.set(Bt*(.61+.32*kt),.68+1.21*kt-.3*zt,.38),Z&&F.set(Bt*.39,1.01,.92),Kt&&F.set(Bt*.53,1.56,.43),jn.position.copy(F),jn.rotation.set(-.26+Oe*.3+Ot,-Bt*.17,-Bt*.24),jn.scale.setScalar(Kt?1.42:1+(Nt?.48:.15)*ft+.24*Oe)}if(k&&Bt>0){const Oe=Q==="roots"?Math.min(1,mt*6,(1-mt)*1.45):Et?Math.min(1,mt*36,(1-mt)*36):ft;F.set(.51,.84+.045*tt,.26),Kt&&F.set(.52,1.19,.39),C&&F.lerp(nt.set(bt?.15:Math.sin(yt)*.72,Et?1.05+Math.sin(mt*Math.PI*12)*.22:1.04,bt?1.05:Math.cos(yt)*.72),Oe),K.whip.position.copy(F),K.whip.visible=Q!=="roots";const rn=Et?4.12:bt?C.radius-1.26:2.7;K.lash(H/60,bt?0:yt,Oe,rn,Et?-1.15:bt?0:Pt*.88)}if(Sn.visible=Tt==="ice",Sn.visible){const Oe=Ct?.type==="ridge"?At:0;F.set(Bt*.49,Kt?1.6:1.004+Oe*.49-(Ut?At*.73:0),.375+Oe*.28+(Ut?At*.29:0));const rn=ht?.type===(Bt<0?"left":"right"),fe=rn?Ar(ht.type,se):0;rn&&F.lerp(nt.set(Math.sin(fe)*.85,.94+.49*se,Math.cos(fe)*.94),Zt),Sn.position.copy(F),Sn.rotation.set(Ut?At:-.2,fe*Zt+Bt*.12,Bt*.24),Sn.scale.setScalar((Wt?1.19:1)+(rn?.14*Zt:0))}else if(j.visible&&Bt>0){F.set(.56,1.06+(Kt?.32:0),.23+At*.21);const Oe=Ct?.type==="arrow"&&te<1;Oe&&(F.z+=.44*At),j.rotation.set(Oe?1.38*Math.sin(Math.PI*Math.sqrt(te)):At*.7,0,-.15),j.rotateY(-.32)}Mt&&Bt>0&&F.lerp(nt.set(.02,1.19,.55),Mt),Mt&&Bt>0&&ot&&i.root.position.copy(F).addScaledVector(pt,.78),j.visible&&Bt>0&&j.position.copy(F),dt.copy(ut).lerp(F,.52).add(nt.set(Bt*.13,-.11,-.13)),Fn.position.copy(dt),rt(ge,ut,dt),rt(en,dt,F)}},dispose(){i.dispose(),a()}}}const $m=Wr;function M3(){const n=new Ft,t=new Ft,e=new Ft;n.add(t,e);const i=new Dt({color:$m,transparent:!0,opacity:.78,depthWrite:!1}),s=new Rt(new Ge(.045,.009,1),i),r=new Ft;t.add(s,r);for(const c of[Ae.landingCore,Ae.landingOuter]){const l=new Rt(new be(c-.045,c,48),i);l.rotation.x=-Math.PI/2,l.position.y=.062,r.add(l)}const o=qr(e,"lightning-flight"),a=pd();return e.add(a.root),{root:n,update(c,l){const u=c.specialFlight;if(e.visible=!!u&&l.tick<u.landingTick,u&&e.visible){const p=Math.hypot(u.destination.x-c.position.x,u.destination.z-c.position.z),x=Math.min(p,1.2),m=Math.min(4.7,Math.hypot(u.origin.x-c.position.x,u.origin.z-c.position.z));o.flight(Ze?.matches?0:l.timeSeconds,x,m),a.root.position.set(0,.85,x),a.root.rotation.x=-Math.PI/2+l.timeSeconds*19}const h=c.primaryHeld?Oh(c,l.aim,sn(l),l.bounds).trajectory:null;if(t.visible=h!==null,!h)return;const{distance:d,facing:f}=h;t.rotation.y=f-c.facing,s.position.set(0,.062,d/2),s.scale.z=d,r.position.z=d},dispose(){s.geometry.dispose(),o.dispose();for(const c of r.children)c instanceof Rt&&c.geometry.dispose();i.dispose(),a.dispose()}}}function _3(n){const t=n,e=new Ft,i=qr(e,"lightning-landing");i.root.position.y=.12;const s=new be(Ae.landingCore,t.radius,64),r=new Hi(Ae.landingCore,48),o=new be(t.radius-.08,t.radius,64),a=new Dt({color:16760341,transparent:!0,depthWrite:!1}),c=new Dt({color:16774780,transparent:!0,depthWrite:!1}),l=new Dt({color:$m,transparent:!0,depthWrite:!1}),u=[new Rt(s,a),new Rt(r,c),new Rt(o,l)];for(const[h,d]of u.entries())d.rotation.x=-Math.PI/2,d.position.y=.042+h*.003,e.add(d);return{root:e,update(h,{timeSeconds:d}){const f=Math.max(0,1-(d-t.createdAt)/Ae.landingFlashSeconds);i.erupt(d,t.radius,1-f,Ze?.matches??!1),a.opacity=f*.31,c.opacity=f*.68,l.opacity=f},dispose(){i.dispose();for(const h of[s,r,o])h.dispose();for(const h of[a,c,l])h.dispose()}}}const zc=[.88,1.14,.37,0,0,0],y3=[.29,.28,.89,.04,.49,.26],S3=[.74,.88,-.69,.16,.44,.16],L0={1:[-1.06,1.29,.04,-.63,-.08,.03],2:[1.35,1.2,-.31,.85,-.13,.07],3:[.12,2.46,-.5,.09,-.28,.04],"dash-strike":[.09,2.24,.24,0,-.13,.03]};function b3(n){return n*n*(3-2*n)}function mo(n,t,e){const i=b3(e);return[n[0]+(t[0]-n[0])*i,n[1]+(t[1]-n[1])*i,n[2]+(t[2]-n[2])*i,n[3]+(t[3]-n[3])*i,n[4]+(t[4]-n[4])*i,n[5]+(t[5]-n[5])*i]}function w3(n,t){const{area:e,impactTick:i,lastSampleTick:s,durationTicks:r}=n.profile;let o,a;if(e.shape==="circle")o=[e.center.x,.32,e.center.z,.05,.42,.25],a=[e.center.x,.32,e.center.z,0,.36,.22];else if(n.kind===3)o=[e.from.x,.62,e.from.z,.03,.18,.08],a=[e.to.x,.4,e.to.z,.08,.56,.19];else{const l=n.kind===1?1:-1;o=[e.from.x,.92,e.from.z,-l*.52,.13,.04],a=[e.to.x,.79,e.to.z,l*.64,.27,.1]}const c=Math.floor(i*.57);return t<=c?mo(zc,L0[n.kind],t/c):t<i?mo(L0[n.kind],o,(t-c)/(i-c)):t<=s?mo(o,a,(t-i)/(s-i)):mo(a,zc,(t-s)/(r-1-s))}function E3(n){const t=new Bn;if(n.shape==="circle")t.absarc(n.center.x,-n.center.z,n.radius,0,2*Math.PI,!1);else{const e=Math.atan2(n.from.z-n.to.z,n.to.x-n.from.x);t.absarc(n.from.x,-n.from.z,n.radius,e+Math.PI/2,e+3*Math.PI/2,!1),t.absarc(n.to.x,-n.to.z,n.radius,e-Math.PI/2,e+Math.PI/2,!1)}return{fill:new Wi(t,24),border:new ue().setFromPoints(t.getPoints(24))}}function T3(n){const t=new Ft,e=new Ft,i=Xm(),s=n.wing?Gm():void 0;s&&t.add(s.root);const r=n.fighter?lS(n.fighter.nature,i.vineGrip):void 0;r&&t.add(r.root);const o=n.caster?IS(n.hero?.form==="ice"):void 0;o&&t.add(o.root);const a=new Ft,c=M3();t.add(e,a,c.root),e.add(i.root);const l=new Dt({color:16770734}),u=new Dt({color:6422490,transparent:!0,opacity:.72,depthWrite:!1}),h=new Dt({color:16765828,transparent:!0,depthWrite:!1}),d=new Dt({transparent:!0,depthWrite:!1}),f=new ed({transparent:!0,depthWrite:!1}),p=[];function x(E,P,U,z){const L=new be(P-U,P,48);p.push(L);const q=new Rt(L,z);return q.rotation.x=-Math.PI/2,q.position.y=.023,E.add(q),q}x(e,.57,.035,l);const m=new Bn;m.moveTo(-.14,-.53),m.lineTo(.14,-.53),m.lineTo(0,-.78);const g=new Wi(m);p.push(g);const M=new Rt(g,l);M.rotation.x=-Math.PI/2,M.position.y=.025,e.add(M);const _=x(e,.78,.058,h),y=x(t,.83,.082,u);for(const E of[-.33,0,.33]){const P=E===0?1.85:1.16,U=new Ge(E===0?.11:.075,.02,P);p.push(U);const z=new Rt(U,u);z.position.set(E,.036,-.42-P/2),a.add(z)}const w=new Ft;e.add(w);const b=new Map,v=new ue,S=new ue,A=new Rt(v,d),T=new dx(S,f);for(const E of[A,T])E.rotation.x=-Math.PI/2,E.position.y=.033,w.add(E);T.position.y+=.003;const R=n.hero?.form==="storm"?qr(w,"lightning-landing"):void 0,I=new B;return{root:t,update(E,P){const U=n.damageTakenMultiplier===0,z=!!n.specialFlight&&P.tick<n.specialFlight.landingTick;e.visible=!z;const L=P.tick<n.staggerUntilTick,q=Ze?.matches??!1;i.setHurt(Wm(n,P.timeSeconds)?.fade??0),o?.update(n,P),c.update(n,P),y.visible=U,a.visible=U&&!q;const G=Math.atan2(n.dash.direction.x,n.dash.direction.z)-n.facing;a.rotation.y=G;const W=!n.fighter&&!n.caster&&!s&&n.hammerState==="held";if(s){const ct=q?0:P.timeSeconds;e.position.y=.29+.08*Math.sin(ct*3.8),s.update(ct,n.wing,n,P.tick)}_.visible=s?n.wing?.pressed!=null:W&&n.primaryPressedTick!==null,h.opacity=n.primaryHeld?.94:.46;const D=W?n.melee:null;e.rotation.y=D?D.facing-n.facing:U?G:0,w.visible=D!==null,R&&(R.root.visible=!1);let O=U||z?S3:zc;const $=n.movement.x!==0||n.movement.z!==0,Y=U||z?.85:$&&!D&&!L?Math.sin(P.timeSeconds*(n.primaryHeld?8:14)):0;if(W&&!z&&!U&&!D&&!q)for(const ct of P.entities.values()){if(ct.kind!=="special-landing")continue;const j=P.timeSeconds-ct.createdAt;j<.24&&(O=mo(y3,zc,Math.max(0,(j-.08)/.16)))}if(n.primaryHeld){const ct=P.timeSeconds*17;O=[.26+Math.cos(ct)*.91,1.82,Math.sin(ct)*.91,.06,.04,.08]}else L&&(O=[.72,.86,-.25,-.16,-.22,.19]);if(D){const{area:ct,impactTick:j,lastSampleTick:ut,durationTicks:pt}=D.profile;let dt=b.get(ct);dt||(dt=E3(ct),b.set(ct,dt));const F=P.tick-D.startTick;O=w3(D,F),R&&D.kind==="dash-strike"&&ct.shape==="circle"&&F>=j&&(R.root.position.set(ct.center.x,.065,ct.center.z),R.erupt(P.timeSeconds,ct.radius,(F-j)/(pt-j),q));const nt=F>=j&&F<=ut,rt=(pt-F)/(pt-ut);A.geometry=dt.fill,T.geometry=dt.border;const X=Wr;d.color.setHex(X),f.color.setHex(X),d.opacity=nt?.22:F<j?.08:.15*rt,f.opacity=nt?.86:F<j?.48:.68*rt+.1}I.set(O[0],O[1]+(q||D||U||z?0:Y*.036),O[2]);const K=n.caster?.hook,et=n.fighter;if(et?.storm){const{start:ct,facing:j}=et.storm;e.rotation.y=j-n.facing+(P.tick-ct)*Math.PI/15}else et?.pose&&!U&&(e.rotation.y=et.pose.facing-n.facing);K&&!U&&(e.rotation.y=K.facing-n.facing),i.pose(I,O[3],O[4],O[5],q||s?0:Y,W&&!z,0,n.hero?.form,n.caster?.pose,P.tick,n.caster?.pressed!=null||et?.nature&&et.pressed!=null&&P.tick-et.pressed>=10,!!P.frost,K,et,n.armor===0),r?.update(n,P)},dispose(){r?.dispose(),o?.dispose(),s?.dispose(),i.dispose(),c.dispose(),R?.dispose();for(const E of p)E.dispose();for(const{fill:E,border:P}of b.values())E.dispose(),P.dispose();v.dispose(),S.dispose();for(const E of[l,u,h,d,f])E.dispose()}}}const k0=20,A3=Math.round(.25/Ue.stepSeconds),R3={1:{area:{shape:"capsule",from:{x:-.85,z:.8},to:{x:.4,z:1.28},radius:.43},damage:k0,impact:"light",impactTick:4,lastSampleTick:8,durationTicks:13},2:{area:{shape:"capsule",from:{x:1.03,z:.75},to:{x:-.6,z:1.42},radius:.49},damage:25,impact:"light",impactTick:5,lastSampleTick:10,durationTicks:16},3:{area:{shape:"capsule",from:{x:0,z:.52},to:{x:0,z:2.12},radius:.55},damage:35,impact:"heavy",impactTick:9,lastSampleTick:17,durationTicks:22},"dash-strike":{area:{shape:"circle",center:{x:0,z:.92},radius:1.4},damage:k0,impact:"heavy",stunSeconds:.5,impactTick:4,lastSampleTick:10,durationTicks:17}},Ps=new WeakMap;let C3=0;function Ym(n,t,e){const i=n.dash.endTick??t.dashEndedTick;return!t.dashStrikeSpent&&i!==null&&e>=i&&e<i+A3}function il(n){return!!Ps.get(n)?.active}function P3(n,t,e=n.tick){const i=Ps.get(n);return!!i&&!i.active&&Ke(t,e)&&Ym(t,i,e)}function D0(n,t,e,i,s=!1){const r=s?"dash-strike":t.nextHit,o=e?e.x-n.position.x:0,a=e?e.z-n.position.z:0,c=o!==0||a!==0?Math.atan2(o,a):n.facing,l=R3[r],u=n.hero?.haste??1,h=n.hero?{...l,damage:Qn(n.hero,l.damage,!0),impactTick:Math.ceil(l.impactTick/u),lastSampleTick:Math.ceil(l.lastSampleTick/u),durationTicks:Math.ceil(l.durationTicks/u)}:l;t.active={id:`keneji-melee-${++C3}`,kind:r,facing:c,startTick:i,profile:h},r===3&&(n.dash.blocked=!0),r==="dash-strike"&&(t.dashStrikeSpent=!0),t.nextHit=r===1?2:r===2?3:1}function eu(n,t,e){const i=t.active;i&&(t.active=null,i.kind===3&&(n.dash.blocked=!1),e.dispatch({type:"attack-ended",attackId:i.id}))}function I3(n,t,e){const{area:i,damage:s,impact:r,stunSeconds:o}=t.profile,{x:a,z:c}=n.position,l=Math.sin(t.facing),u=Math.cos(t.facing),h=f=>({x:a+f.x*u+f.z*l,z:c-f.x*l+f.z*u}),d=i.shape==="circle"?{...i,center:h(i.center)}:{...i,from:h(i.from),to:h(i.to)};e.dispatch({type:"attack",attack:{id:t.id,sourceId:n.id,area:d,damage:s,impact:r,stunSeconds:o}})}const Ao={simulation:{reset({state:n}){Ps.set(n,{active:null,nextHit:1,press:null,bufferedAim:null,dashEndedTick:null,dashStrikeSpent:!1})},command(n,{state:t}){if(n.type==="attack-ended"){const o=Ps.get(t);o?.manaStrikeId===n.attackId&&delete o.manaStrikeId}if(n.type!=="primary")return;const e=Jt(t),i=Ps.get(t);if(!e||e.hero&&e.hero.form!=="storm"||!i)return;if(n.phase==="pressed"){Ke(e,t.tick)&&(i.press??={tick:t.tick,aim:n.aim});return}const s=i.press;if(i.press=null,!s||n.phase!=="released"||n.gesture!=="tap"||!Ke(e,t.tick))return;const r=n.aim??s.aim;if(i.active){i.bufferedAim??={aim:r};return}D0(e,i,r,t.tick,Ym(e,i,s.tick))},step(n,t){const{state:e}=t,i=Jt(e),s=Ps.get(e);if(!i||!s||i.damageTakenMultiplier!==1)return;if(i.hammerState!=="held"){s.press=null,i.melee=null;return}const r=s.active;if(i.melee=r,!r)return;const o=e.tick-r.startTick;if(o>=r.profile.impactTick&&o<=r.profile.lastSampleTick&&(i.hero?.form==="storm"&&r.kind!=="dash-strike"&&(s.manaStrikeId=r.id),I3(i,r,t)),o+1<r.profile.durationTicks)return;eu(i,s,t);const a=s.bufferedAim;s.bufferedAim=null,a&&D0(i,s,a.aim,e.tick)},event(n,t){const{state:e}=t,i=Jt(e),s=Ps.get(e);if(!(!i||!s)){if(n.type==="hit"&&n.sourceId===i.id&&n.attackId===s.manaStrikeId&&n.damage>0){i.energy=Math.min(i.maxEnergy,i.energy+3);return}if(n.type==="input-cancelled"){s.press=null,s.bufferedAim=null;return}if(n.type==="hit"&&n.targetId===i.id&&n.impact==="heavy"&&i.damageTakenMultiplier===1){s.press=null,s.bufferedAim=null,s.dashEndedTick=null,eu(i,s,t),i.melee=null;return}n.type!=="dash-started"&&n.type!=="dash-ended"||n.entityId===i.id&&(n.type==="dash-started"?(s.press=null,s.bufferedAim=null,s.dashEndedTick=null,s.dashStrikeSpent=!1,eu(i,s,t),i.melee=null):s.dashEndedTick=e.tick)}}}},Zm="keneji",qo={x:0,z:0},L3=5,k3=18,{stepSeconds:Ws}=Ue,D3=Math.round(.2/Ws),lc=Math.round(1.5/Ws),N3=Math.round(.5/Ws),Km=Math.ceil(Io/Ws),U3=Math.ceil(.32/Ws);function Jt(n){return n.entities.get(Zm)}function Jm(n,t){const{endTick:e}=n.dash;return e!==null&&t<e}function qs(n,t){return n.specialFlight!==null&&t<=n.specialFlight.landingTick}function Ke(n,t){return n.hammerState==="held"&&!Jm(n,t)&&!qs(n,t)&&t>=n.staggerUntilTick}function mi(n,t,e){return n.training?0:t+e}function zr(n,t){n.energy=n.training?n.maxEnergy:n.energy-t}function Qm(n,t){const e=Jt(n);!e||e.energyRoomId===t||(e.energyRoomId=t,e.energy=e.maxEnergy,e.nextThrowTick=0)}function N0(n,t){const{dash:e}=n;t.capacity===3&&e.readyTicks.length<3&&e.readyTicks.push(0);const i=t.minIntervalSeconds;i!==void 0&&Number.isFinite(i)&&i>=0&&(e.intervalTicks=Math.min(e.intervalTicks,Math.ceil(i/Ws)))}function z3(n){return{id:Zm,kind:"player",position:ae.spawn,radius:.45,facing:0,movement:qo,walkStrength:1,primaryPressedTick:null,primaryHeld:!1,energy:Ae.maxEnergy,maxEnergy:Ae.maxEnergy,nextThrowTick:0,hammerBonus:0,energyRoomId:"training",specialFlight:null,staggerUntilTick:0,melee:null,dash:{direction:qo,endTick:null,lastStartTick:-1/0,intervalTicks:N3,readyTicks:[0,0],blocked:!1},get damageTakenMultiplier(){return Jm(this,n.tick)?0:this.hero?.form==="ice"&&this.caster?.pressed!=null&&n.tick-this.caster.pressed>=Km&&this.energy>0?.5:qs(this,n.tick)?.3:1},get hammerState(){return wu(n)?.phase??"held"}}}function F3({x:n,z:t}){const e=Math.hypot(n,t);return e>0?{x:n/e,z:t/e}:qo}function jm(n,t){if(!t)return;const e=t.x-n.position.x,i=t.z-n.position.z;(e!==0||i!==0)&&(n.facing=Math.atan2(e,i))}function go(n){n.primaryPressedTick=null,n.primaryHeld=!1}function tg(n,t){n.dash.endTick===null||t.state.tick<n.dash.endTick||(n.dash.endTick=null,t.emit({type:"dash-ended",entityId:n.id}))}function O3(n,t){const{tick:e,aim:i}=t.state,{dash:s}=n;if(n.fighter?.rush||n.fighter?.quake||s.blocked||n.damageTakenMultiplier!==1&&n.damageTakenMultiplier!==.5||e<n.staggerUntilTick||e-s.lastStartTick<s.intervalTicks)return!1;const r=s.readyTicks.findIndex(o=>o<=e);return r===-1?!1:(tg(n,t),jm(n,i),s.direction=n.movement.x!==0||n.movement.z!==0?n.movement:{x:Math.sin(n.facing),z:Math.cos(n.facing)},s.lastStartTick=e,s.endTick=e+D3,s.readyTicks[r]=mi(n,e,lc),go(n),t.emit({type:"dash-started",entityId:n.id}),!0)}function B3(n,t,e){if(!Ke(n,e.tick)||il(e))return;const{trajectory:i}=Oh(n,t,sn(e),e.bounds);if(!i)return;const{destination:s,distance:r,facing:o}=i,a=Math.ceil(r/(Ae.speed*Ws));n.specialFlight={origin:n.position,id:`${n.id}-special-${e.tick}`,destination:s,landingTick:e.tick+a-1,facing:o,sampledPosition:n.position,targets:new Map},zr(n,Ae.cost)}function H3(n,t,e,i=ae){const s=n.specialFlight;if(s){if(e===s.landingTick)n.position=s.destination;else{const p=s.destination.x-n.position.x,x=s.destination.z-n.position.z,m=Math.hypot(p,x),g=Ae.speed*t;n.position=g>=m?s.destination:{x:n.position.x+p*g/m,z:n.position.z+x*g/m}}n.facing=s.facing;return}if(e<n.staggerUntilTick)return;const r=n.damageTakenMultiplier===0,o=r?n.dash.direction:n.movement;if(o===qo)return;const a=r?k3:n.primaryHeld?Ae.windupSpeed:L3*(n.hero?.spd??100)/100,c=!r&&e<=(n.webbedUntilTick??-1),l=n.fighter?.quake,u=l?l.index===2?.5:0:1,h=a*t*u*(r?1:n.walkStrength)*(c?Fh.speedMultiplier:1),d=i.halfWidth-n.radius,f=i.halfDepth-n.radius;n.position={x:Math.max(-d,Math.min(d,n.position.x+o.x*h)),z:Math.max(-f,Math.min(f,n.position.z+o.z*h))}}function md(){let n;return{mountInput(t){return n=Hg(t),n},simulation:{reset({state:t}){const e=z3(t);t.entities.set(e.id,e)},command(t,e){const i=Jt(e.state);if(i)switch(t.type){case"move":i.movement=F3(t.direction),i.walkStrength=Math.max(0,Math.min(1,t.strength??1));break;case"dash":O3(i,e)&&(!i.fighter||i.fighter.pressed!==null)&&n?.cancelPrimary();break;case"primary":if(i.wing||i.caster||i.fighter)break;t.phase!=="pressed"?(t.phase==="released"&&t.gesture==="hold"&&i.primaryPressedTick!==null&&B3(i,t.aim,e.state),go(i)):Ke(i,e.state.tick)?i.primaryPressedTick??=e.state.tick:n?.cancelPrimary();break}},step(t,e){const i=Jt(e.state);if(!i)return;tg(i,e);const{state:s}=e;qs(i,s.tick)||(i.specialFlight=null),i.hammerState!=="held"||i.specialFlight?(go(i),n?.cancelPrimary()):i.primaryPressedTick!==null&&(i.primaryHeld=s.tick-i.primaryPressedTick>=Km&&!il(s));const r=i.fighter?.rush;if(r&&s.tick>=i.staggerUntilTick){const{halfWidth:o,halfDepth:a}=s.bounds??ae,c=i.position,l=Math.sin(r.facing),u=Math.cos(r.facing),h=(f,p,x)=>p===0?1/0:(x-i.radius-Math.sign(p)*f)/Math.abs(p),d=Math.max(0,Math.min(r.speed,h(c.x,l,o),h(c.z,u,a)));i.position=Nn(c,{x:c.x+l*d,z:c.z+u*d},i.radius,sn(s)),i.facing=r.facing;return}H3(i,t,s.tick,s.bounds),!i.specialFlight&&s.tick>=i.staggerUntilTick&&jm(i,s.aim)},event(t,{state:e}){const i=Jt(e);t.type==="input-cancelled"?(n?.cancel(),i&&(i.movement=qo,go(i))):i&&t.type==="hit"&&t.targetId===i.id&&t.impact==="heavy"&&i.damageTakenMultiplier===1&&(i.staggerUntilTick=e.tick+U3,go(i),n?.cancelPrimary())}},views:{player:t=>T3(t)}}}const nu=md(),Ne={reach:3.25,halfWidth:1.365,clapCenter:1.75,slamRadius:3.9,rushDistance:5,rushTicks:24,rushRadius:.78,rushCooldown:300,rushDamage:.6,rushStun:.75,holdTicks:Math.ceil(Io*60),stompTicks:24,stompPower:[.7,.9,1.4],quakeRadii:[3.9,6.5,9.1]},Se={vineRange:10,vineMana:15,vineStun:1.5,vineVisualTicks:34,range:8,thrust:7,waveTicks:20,arcRadius:2.2,halfAngle:Math.PI/3,chargeTicks:120,stormRadius:5,stormTicks:180,pulseTicks:15,mana:30};function eg(n,t){const e=1.3+(n.radius-1.3)*(t-n.start)/n.duration;return oe(n.center,n.facing,e-Se.arcRadius)}function G3(n){return{nature:n==="grass",pressed:null,bufferedDash:null,dashSpent:!1,combo:0,comboEnd:0,next:0,secondary:0,ultimate:0,sap:0,hadArmor:n==="earth",decay:0,serial:0,rewarded:new Set,storm:null,ramAngle:0,pulls:new Map,vine:null,marks:new Map,effects:[],waves:[],pose:null,rush:null,quake:null}}function li(n,t,e,i,s,r,o=22){const a={move:t,center:e,facing:i,radius:s,start:r,duration:o};return n.effects.push(a),a}function sl(n,t){const{x:e,z:i}=n.position;return t&&(t.x!==e||t.z!==i)?Math.atan2(t.x-e,t.z-i):n.facing}function Ns(n,t,e,i,s){const r=Jt(n.state),o=r.fighter,a=t+":"+ ++o.serial;for(const c of s?[s]:n.state.entities.values()){if(Uh(c)&&$c(c)){const h=e.shape==="circle"?e.center:e.from,d=e.shape==="circle"?e.center:e.to;Us(h,d,e.radius,c)!==void 0&&Yc(n.state,c);continue}if(c===r||!ne(c)?.hp||!Un(e,c)||t==="punch"&&e.shape==="capsule"&&(c.position.x-e.from.x)*(e.to.x-e.from.x)+(c.position.z-e.from.z)*(e.to.z-e.from.z)<0)continue;const l=o.marks.get(c),u=!o.nature&&l&&l.end>n.state.tick?l.count:0;n.dispatch({type:"attack",attack:{id:a,sourceId:r.id,targetId:c.id,area:e,damage:i*(1+.08*u),origin:e.shape==="circle"?e.center:e.from,impact:t==="slam"||t==="quake"||t==="ram"?"heavy":"light",stunSeconds:t==="roots"&&Ro(c)?Se.vineStun:t==="rush"&&Ro(c)?Ne.rushStun:t==="crash"?.75:0,...t==="roots"&&{delivery:"vine"}}})}n.dispatch({type:"attack-ended",attackId:a})}const ng=["cut","reverse","lash","spin"],ig=["punch","clap","slam"];function gd(n,t){return!!n.fighter&&!n.fighter.rush&&!n.fighter.quake&&!n.fighter.storm&&!n.fighter.dashSpent&&t>=n.dash.lastStartTick&&t<=n.dash.lastStartTick+27}function U0(n,t,e,i){const s=t.fighter,{tick:r}=n.state;if(!Ke(t,r)||!i&&r<s.next)return;const o=s.nature?ng:ig,a=r<s.comboEnd?s.combo:0,c=i?s.nature?"thorn":"ram":o[a],l=i?s.nature?1.4:1.5:(s.nature?[1,1,1.2,1.5]:[1,1.1,1.6])[a],u=Math.min(2.5,t.hero.haste*(1+s.sap*.05)),h=Math.ceil(22/u);s.next=r+h,s.comboEnd=s.next+48,s.combo=i?0:(a+1)%o.length,i&&(s.dashSpent=!0);const d=sl(t,e),f=t.position;c==="ram"&&(s.ramAngle=d);const p=Qn(t.hero,20,!0)*l;if(s.nature&&!i){const _={move:c,center:f,facing:d,radius:Se.range,start:r,duration:Se.waveTicks};s.pose={..._,duration:Math.min(24,h)},s.waves.push({..._,id:c+":"+ ++s.serial,damage:p,hit:new Set});return}const x=c==="slam",m=s.nature?Se.thrust:x?Ne.slamRadius:Ne.reach,g=c==="thorn"?.62:Ne.halfWidth;s.pose=li(s,c,f,d,m,r,Math.min(24,h));const M=x?{shape:"circle",center:f,radius:m}:c==="clap"?{shape:"circle",center:oe(f,d,Ne.clapCenter),radius:m-Ne.clapCenter}:{shape:"capsule",from:f,to:oe(f,d,m-g),radius:g};Ns(n,c,M,p)}function Ro(n){return(n.kind==="target"||n.kind==="charger"||n.kind==="shooter"||n.kind==="rift")&&!Sp(n)&&!!ne(n)?.hp}function V3(n,t,e){if(!e)return;let i,s=1/0;const r=sn(n.state);for(const o of n.state.entities.values()){if(o===t||!ne(o)?.hp||o.kind==="obstacle")continue;const{x:a,z:c}=o.position,l=Math.hypot(a-e.x,c-e.z);l>=s||l>o.radius+.85||Math.hypot(a-t.position.x,c-t.position.z)>Se.vineRange||yn(t.position,o.position,.05,r)||(i=o,s=l)}return i}function W3(n,t,e){const i=t.fighter,{state:s}=n,r=s.tick;if(!Ke(t,r))return;const o=Qn(t.hero,20);if(r<i.secondary||i.nature&&t.energy<Se.vineMana)return;const a=sl(t,e);if(i.nature){const c=V3(n,t,e),l=e?Math.min(Se.vineRange,Math.hypot(e.x-t.position.x,e.z-t.position.z)):Se.vineRange,u=c?.position??Nn(t.position,Po(oe(t.position,a,l),s),.05,sn(s));i.vine={start:r,tip:u,target:c},zr(t,Se.vineMana),i.secondary=mi(t,r,240),i.pose={move:"roots",center:t.position,facing:a,radius:1,start:r,duration:Se.vineVisualTicks},c&&Ns(n,"roots",{shape:"circle",center:c.position,radius:.6},o*.8,c)}else i.secondary=mi(t,r,Ne.rushCooldown),i.bufferedDash=null,i.pressed=null,i.dashSpent=!0,i.rush={move:"rush",start:r,center:t.position,previous:t.position,facing:a,damage:o*Ne.rushDamage,duration:Ne.rushTicks,radius:Ne.rushRadius,hit:new Set,speed:Ne.rushDistance/Ne.rushTicks},i.ramAngle=a,i.pose=i.rush}function z0(n,t,e,i){const s=t.fighter,{tick:r}=n.state;if(!Ke(t,r)||r<s.ultimate)return;const o=sl(t,e),a=Qn(t.hero,20);if(s.nature){if(t.energy<Se.mana)return;zr(t,Se.mana),s.ultimate=mi(t,r,360);const c=s.sap===5;c&&(s.sap=0);const l=Math.min(1,i/Se.chargeTicks);s.bufferedDash=null,s.storm={move:"storm",center:t.position,facing:o,radius:Se.stormRadius,start:r,duration:Se.stormTicks,empowered:c,damage:a*(.4+.35*l+(c?.25:0))},s.pose=s.storm}else{s.ultimate=mi(t,r,480);const c=t.armor??0,l=Math.min(c,30);t.armor=c-l,s.bufferedDash=null,s.dashSpent=!0,s.quake={start:r,index:0,damage:a+l*.5},s.pose={move:"quake",center:t.position,facing:o,radius:0,start:r,duration:Ne.stompTicks*3},l&&!t.armor&&li(s,"shatter",t.position,0,1.6,r)}}function q3(n,t,e){const{tick:i,entities:s}=n.state;for(const r of t.waves){const o=eg(r,i),a=Math.sin(r.facing),c=Math.cos(r.facing);for(const l of s.values()){const u=Uh(l)&&$c(l);if(l.kind==="player"||r.hit.has(l)||!u&&!ne(l)?.hp)continue;const h=l.position.x-o.x,d=l.position.z-o.z,f=Math.atan2(h*c-d*a,h*a+d*c),p=Se.halfAngle,x=oe(o,r.facing+Math.max(-p,Math.min(p,f)),Se.arcRadius),m={shape:"circle",center:x,radius:.2};if(u){Us(x,x,m.radius,l)!==void 0&&Yc(n.state,l);continue}Un(m,l)&&(r.hit.add(l),n.dispatch({type:"attack",attack:{id:r.id,sourceId:e,targetId:l.id,area:m,origin:r.center,damage:r.damage,impact:"light"}}))}i===r.start+r.duration&&n.dispatch({type:"attack-ended",attackId:r.id})}t.waves=t.waves.filter(r=>i<r.start+r.duration)}function X3(n,t,e,i){const s=t.fighter,{tick:r,timeSeconds:o}=n.state,a=i.split(":")[0];if((a==="roots"||a==="punch"||a==="clap")&&Ro(e)){const u=Math.hypot(e.position.x-t.position.x,e.position.z-t.position.z),h=t.radius+e.radius+.14,d=a==="clap"?oe(t.position,s.pose?.facing??t.facing,Math.max(h,Ne.clapCenter)):Jn(t.position,e.position,Math.min(1,h/Math.max(u,.01)));s.pulls.set(e,{start:r,duration:a==="roots"?24:10,destination:d})}const c=ng.some(u=>u===a)||ig.some(u=>u===a);if(!s.nature&&(c||a==="ram"||a==="rush"||a==="quake"||a==="crash")){const u=a==="slam"||a==="ram"||a==="quake";li(s,"stone-hit",e.position,sl(t,e.position),u?1.1:.8,r,12)}if(c&&!s.rewarded.has(i))if(s.rewarded.add(i),s.nature){s.sap=Math.min(5,s.sap+1),s.decay=r+240,t.energy=Math.min(t.maxEnergy,t.energy+2);const u=ne(t);s.sap===5&&(u.hp=Math.min(u.maxHp,u.hp+2))}else t.armor<t.hero.armor&&(t.armor=Math.min(t.hero.armor,t.armor+3),li(s,"guard",t.position,t.facing,.91,r,17));const l=s.marks.get(e);if(s.nature)(a==="roots"||a==="thorn")&&s.marks.set(e,{count:1,end:r+300}),a==="roots"&&Ro(e)&&(e.rootedUntil=o+Se.vineStun),c&&l&&r<l.end&&(s.marks.delete(e),li(s,"seed",e.position,0,2,r),Ns(n,"seed",{shape:"circle",center:e.position,radius:2},Qn(t.hero,12)));else if(a==="rush")s.pulls.delete(e),Ro(e)&&Gd(n.state,e,s.ramAngle);else if(a==="slam"||a==="ram"){const u=l&&r<l.end?l.count:0;s.marks.set(e,{count:Math.min(3,u+1),end:r+300}),a==="ram"&&s.pulls.delete(e),a==="ram"&&Gd(n.state,e,s.ramAngle)&&(li(s,"crash",e.position,0,1.4,r),Ns(n,"crash",{shape:"circle",center:e.position,radius:.3},Qn(t.hero,10),e))}}const $3={command(n,t){const e=Jt(t.state),i=e?.fighter;if(!e||!i)return;const s=t.state.tick;if(n.type==="attack-ended"&&i.rewarded.delete(n.attackId),i.quake||i.rush||i.storm&&s<i.storm.start+i.storm.duration||(n.type==="secondary"&&W3(t,e,n.aim),n.type==="dash"&&e.dash.lastStartTick===s&&(i.dashSpent=!1,i.bufferedDash=null,i.pressed=null),n.type!=="primary"))return;if(n.phase==="pressed"){s>=e.staggerUntilTick&&(i.pressed??=s);return}const r=i.pressed;if(i.pressed=null,r===null||n.phase!=="released")return;const o=gd(e,r);n.gesture==="hold"?z0(t,e,n.aim,s-r):o&&s<(e.dash.endTick??0)?i.bufferedDash=n.aim??oe(e.position,e.facing,10):U0(t,e,n.aim,o)},event(n,t){const e=Jt(t.state),i=e?.fighter;if(!e||!i||((n.type==="input-cancelled"||n.type==="hit"&&n.targetId===e.id&&n.impact==="heavy")&&(i.pressed=null,i.bufferedDash=null),n.type!=="hit")||(n.targetId===e.id&&e.armor===0&&i.hadArmor&&(li(i,"shatter",e.position,0,1.6,t.state.tick),i.hadArmor=!1),n.sourceId!==e.id||n.damage<=0))return;const s=t.state.entities.get(n.targetId);s&&X3(t,e,s,n.attackId)},step(n,t){const{state:e}=t,{tick:i}=e,s=Jt(e),r=s?.fighter;if(!s||!r)return;if(r.hadArmor=!!s.armor,r.bufferedDash&&Ke(s,i)&&(U0(t,s,r.bufferedDash,!0),r.bufferedDash=null),r.pressed!==null&&i-r.pressed>=(r.nature?Se.chargeTicks:Ne.holdTicks)&&(z0(t,s,e.aim,i-r.pressed),r.pressed=null),r.storm){const a=r.storm,c=i-a.start;c>=a.duration?r.storm=null:(a.center=s.position,c%Se.pulseTicks===0&&Ns(t,"storm",{shape:"circle",center:s.position,radius:a.radius},a.damage))}r.vine&&i-r.vine.start>=Se.vineVisualTicks&&(r.vine=null);for(const[a,c]of r.pulls){const l=c.duration+1-(i-c.start);if(l<=0||e.entities.get(a.id)!==a||!ne(a)?.hp){r.pulls.delete(a);continue}if(r.nature&&i<c.start+4)continue;const u=Jn(a.position,Po(c.destination,e,a.radius),1/l);a.position=Nn(a.position,u,a.radius,sn(e))}r.sap&&i>=r.decay&&(r.sap--,r.decay+=60);for(const[a,c]of r.marks)(i>=c.end||!ne(a)?.hp||e.entities.get(a.id)!==a)&&r.marks.delete(a);if(r.rush){const a=r.rush,c={shape:"capsule",from:a.previous,to:s.position,radius:a.radius},l=sn(e);for(const d of e.entities.values())d===s||a.hit.has(d)||!ne(d)?.hp||!Un(c,d)||(d.position.x-a.center.x)*Math.sin(a.facing)+(d.position.z-a.center.z)*Math.cos(a.facing)<0||yn(s.position,d.position,.01,l)||(a.hit.add(d),Ns(t,"rush",c,a.damage,d));(i-a.start)%2===0&&Math.hypot(s.position.x-a.previous.x,s.position.z-a.previous.z)>.001&&li(r,"rubble",a.previous,a.facing,.36,i,32),a.previous=s.position;const u=(i-a.start+1)*a.speed;(Math.hypot(s.position.x-a.center.x,s.position.z-a.center.z)+1e-6<u||i-a.start+1>=a.duration)&&(li(r,"crash",s.position,a.facing,1.2,i,14),r.pose=r.rush=null)}const o=r.quake;if(o&&i-o.start>=(o.index+1)*Ne.stompTicks){const a=Ne.quakeRadii[o.index],c=o.damage*Ne.stompPower[o.index];Ns(t,"quake",{shape:"circle",center:s.position,radius:a},c),li(r,"quake",s.position,0,a,i,o.index===2?34:23),++o.index===Ne.quakeRadii.length&&(r.quake=null)}r.waves.length&&q3(t,r,s.id),r.pose&&i>=r.pose.start+r.pose.duration&&(r.pose=null),r.effects=r.effects.filter(a=>i<a.start+a.duration)}};function Y3(n,t){const e=n.fighter,i=o=>o>t?((o-t)/60).toFixed(1)+"s":"✓",s=e.nature?"Nhựa "+e.sap+"/5":"Giáp "+Math.ceil(n.armor);if(e.rush)return"Húc thẳng";if(e.quake)return e.quake.index===2?"Giậm 3/3 · Di chuyển chậm":"Giậm tại chỗ · "+(e.quake.index+1)+"/3";if(e.storm)return"Bão kiếm"+(e.storm.empowered?" cường hóa":"")+" · "+i(e.storm.start+e.storm.duration);if(gd(n,t))return e.nature?"Trái · Đâm gieo hạt":"Trái · Cột đá";if(e.pressed!==null&&t>=e.pressed+10)return t<e.ultimate?"Hồi chiêu "+i(e.ultimate):e.nature&&n.energy<Se.mana?"Cần 30 Mana":e.nature?"Bão kiếm "+Math.floor(100*(t-e.pressed)/Se.chargeTicks)+"%":"Chuẩn bị giậm";const r=(e.nature?"Phải ":"Húc ")+i(e.secondary);return s+" · "+r+" · Giữ "+i(e.ultimate)}function Z3(n,t){const e=t.tick+1,i=()=>({locked:!1,until:0,poor:!1}),s={primary:i(),secondary:i(),dash:i(),omega:i()},{primary:r,secondary:o,dash:a,omega:c}=s,{wing:l,caster:u,fighter:h,energy:d}=n;if(n.dash.readyTicks.some(f=>f<=e)||(a.until=Math.min(...n.dash.readyTicks)),l){const f=!ta(l);r.locked=f&&!Dc(n,e),c.locked=f,o.locked=!l.feathers.some(p=>p.phase!=="back")}else if(u){const f=n.hero?.form==="fire";o.locked=u.pressed!==null&&e-u.pressed>=km,o.until=u.secondary,o.poor=f&&d<Ur.rain,c.until=u.ultimate,c.poor=!u.ring&&d<(f?Ur.ring:1)}else if(h){const f=!!(h.rush||h.quake||h.storm);r.locked=o.locked=c.locked=f,a.locked=!!(h.rush||h.quake),o.until=h.secondary,c.until=h.ultimate,o.poor=h.nature&&d<Se.vineMana,c.poor=h.nature&&d<Se.mana}else{const f=n.hammerState,p=qs(n,e);r.locked=c.locked=p||f!=="held",o.locked=p||f==="outbound"||f==="returning",f==="held"&&(o.until=n.nextThrowTick),c.poor=d<Ae.cost}for(const f of Object.values(s))f.until<=e&&(f.until=0);return s}function K3(n){const t=["primary","secondary","dash","omega"].map(e=>{const i=n.querySelector(`[data-pad="${e}"], [data-skill="${e}"]`),s=i.querySelector(".pad-timer");return{name:e,node:i,timer:s,until:0,span:1,look:"",text:""}});return{update(e,i){const s=Z3(e,i);for(const r of t){const{locked:o,until:a,poor:c}=s[r.name],l=a-i.tick;a!==r.until&&(r.until=a,r.span=Math.max(1,l));const u=!o&&a>0,h=(o?"locked":u?"cooling":"")+(c?" poor":"");if(h!==r.look&&(r.look=h,r.node.dataset.look=h),!u)continue;r.node.style.setProperty("--done",(1-l/r.span).toFixed(3));const d=l*Ue.stepSeconds,f=d>1?String(Math.ceil(d)):d.toFixed(1).replace(".",",");r.timer&&f!==r.text&&(r.timer.textContent=r.text=f)}}}}const qi={1:{name:"Trạm tiền tiêu",scene:"Phố vỡ",role:"normal",layout:"outpost",exit:"next",tip:"Né ngang cú húc. Vòng sau xe để áp sát Gai Nhãn."},2:{name:"Khu phong tỏa",scene:"Phố vỡ",role:"normal",layout:"lanes",exit:"next",tip:"Giữ rào cam để chắn đạn hoặc đánh vỡ một đoạn rào để tạt sườn Khiên Thép."},3:{name:"Đường vành đai",scene:"Phố vỡ",role:"normal",layout:"sinkhole",exit:"next",tip:"Mìn nổ luân phiên ở hai lối tắt. Đi đường vòng hoặc vượt trước lúc nổ."},4:{name:"Sân ga",scene:"Ga phủ tơ",role:"normal",layout:"platform",exit:"next",tip:"Đèn chạy dọc ray trước khi phóng điện. Băng qua bên kia để hạ Gai Nhãn."},5:{name:"Phòng điều độ",scene:"Ga phủ tơ",role:"normal",layout:"signals",exit:"next",tip:"Tơ chặn Húc Giáp và làm chậm bạn 25%. Dash qua hoặc phá một ổ vàng ở đầu dây."},6:{name:"Chốt Khe Nứt",scene:"Ga phủ tơ",role:"elite",layout:"junction",exit:"supply",tip:"Dụ Hộ Vệ ra khỏi toa tàu. Né vành gai rồi phản công khi nó hồi sức."},7:{name:"Giao lộ Khe Nứt",scene:"Ga phủ tơ",role:"mini",layout:"varkha",exit:"next",tip:"Trúng đòn tích độc tối đa 3 lần. Ngoài 8 m, né ngang tia axit. Phá ba trứng trong 5 giây ngủ đông rồi tránh vòng độc tím."},8:{name:"Bờ tổ",scene:"Vườn ươm",role:"normal",layout:1,exit:"next",tip:"Dụ Húc Giáp lao qua rào, áp sát Gai Nhãn."},9:{name:"Ruộng nhựa",scene:"Vườn ươm",role:"normal",layout:4,exit:"next",tip:"Di chuyển ra khỏi bãi nổ của Bào Tử."},10:{name:"Cầu rễ",scene:"Vườn ươm",role:"normal",layout:3,exit:"next",tip:"Tránh cú lao bằng bước ngang, giữ Dash để thoát góc."},11:{name:"Kho nhựa cứng",scene:"Bãi tiếp vận",role:"normal",layout:"warehouse",exit:"next",tip:"Lượn quanh kiện hàng. Liềm Gác chém hai lần cùng hướng, lách qua hông để tránh cả hai."},12:{name:"Trạm kéo",scene:"Bãi tiếp vận",role:"normal",layout:4,exit:"next",tip:"Né qua hông Liềm Tốc rồi tập trung hạ quái tầm xa."},13:{name:"Cổng thang nâng",scene:"Bãi tiếp vận",role:"elite",layout:5,exit:"next",tip:"Hộ Vệ giữ cổng. Né vành gai rồi phản công vào lúc nó hồi sức."},14:{name:"Đỉnh tháp neo",scene:"Thang nâng chiến hạm",role:"boss",layout:"summit",exit:"end",tip:"Né điểm đáp, vòng qua càng gập. Khi hai càng khép, né ngang rồi phản công trong 3,6 giây."}},ps=Object.keys(qi).map(Number),sg=ps.filter(n=>qi[n].exit!=="end");function rg(n){if(!n.floorZero)return 5;const t=n.testStart??1;return sg.filter(e=>e>=t).length}function Gi(n){return n.floorZero?qi[n.room]:void 0}function cs(n){return n.floorZero?qi[n.room].layout==="varkha":n.room===6}function Xo(n){return n.floorZero?qi[n.room].exit==="supply":n.room===5}function xd(n){return n.floorZero?ps.length:n.route===void 0?2:6}function J3(){const n=new hh;n.background=new Yt(661791);const t=new jc(-2,2,2,-2,.1,30);t.position.set(0,3.4,8),t.lookAt(0,1,0);const e=new Wo(16770237,3.1);e.position.set(-3,5,4);const i=new Wo(6619114,4);i.position.set(2,4,-3);const s=new Ft,r=Xm(new B(.56,.997,.465)),o=Gm();s.add(r.root,o.root),n.add(s,e,i,new rd(14680063,6387865,1.6));const a=new Dt({color:6879693,side:de}),c=new Dt({color:2646379,side:de}),l=(x,m,g=a)=>{const M=new Rt(new be(x-m,x,96),g);return M.rotation.x=Math.PI/2,n.add(M),M},u=l(.116,.034);s.add(u),u.position.set(.12,1.23,.62),u.rotation.x=-.58;const h=l(.92,.012),d=l(1.01,.042,c),f=l(.91,.025),p=new B(.863,1.704,.572);return(x,m,g,M)=>{const{clientWidth:_,clientHeight:y}=x.domElement,w=1.76*Math.max(1,1.64*y/_);t.top=w,t.bottom=-w,t.right=w*_/y,t.left=-t.right,t.updateProjectionMatrix();const b=m?Math.min(1,g/.78):0,v=b*b*(3-2*b);a.color.setHex(m==="grass"?12255074:m==="earth"?16753213:m==="storm"?16767096:m==="ice"?6802687:m==="fire"?16741174:6879693),i.color.copy(a.color),s.position.x=h.position.x=d.position.x=f.position.x=-t.right*.48;const S=m==="wind"?0:m==="storm"?.14:.4;s.rotation.y=.4+(S-.4)*v+.1*Math.sin(M*1.5)+v*Math.PI*2,s.position.y=(m==="wind"?v*.21:0)+Math.sin(M*3.1)*.025,o.root.visible=m==="wind",s.scale.setScalar(1-(m==="wind"?.34:m==="earth"?.18:.08)*v),o.root.scale.set(v,v*.76,v),o.root.position.y=.26,o.update(M);const A=Math.min(1,g*3)*(1-v);u.visible=A>.8,r.pose(p,-.16,.06,0,0,m==="storm"&&b>.44,A,b>.44?m:void 0,void 0,M/Ue.stepSeconds),f.visible=!!m&&b<1,f.position.y=b*2.6,f.scale.setScalar(.8+.48*Math.sin(Math.PI*b)),x.render(n,t)}}function Q3(n,t){return Array.from({length:n},(e,i)=>`<g transform="rotate(${360*i/n} 32 32)">${t}</g>`).join("")}function j3(n){return n+`<g transform="translate(64 0) scale(-1 1)">${n}</g>`}const tb={fire:`<path fill-rule="evenodd" d="M30 2C35 13 50 15 46 33Q52 29 51 23C66 44 48 58 34 60
    C47 53 50 42 40 32Q40 38 36 40C40 29 30 27 31 18C27 26 17 28 19 39Q15 37 14 33
    C10 45 16 55 26 59C0 52 4 28 19 19Q16 26 20 28C20 17 32 14 30 2Z"/>
    <path d="M30 58C9 49 28 38 29 31Q36 38 32 46Q38 44 40 39C44 49 38 55 33 58
    Q36 52 31 49Q28 52 30 58Z"/>`,wind:`<path fill-rule="evenodd" d="M3 20C2 4 55 -3 61 12C66 27 6 37 3 20Z
    M12 18C14 25 54 17 52 13C49 6 11 12 12 18Z"/>
    <path d="M9 28C25 35 55 23 58 19C55 34 20 43 9 28Z
    M16 38C29 42 46 35 51 31C47 43 25 50 16 38Z
    M23 47Q32 50 43 44C41 54 26 53 24 62C21 55 28 53 30 52Q25 51 23 47Z"/>`,storm:`<path d="M33 3H48L35 25L55 21L18 62L28 34L10 38Z"/>
    <path d="M3 31L22 11L9 29ZM61 31L40 53L54 33Z" opacity=".8"/>`,ice:Q3(6,`<path d="M32 2L36 10L32 14L28 10Z"/>
    <path d="M22 12L32 18L42 12L40 18L34 22L32 28L30 22L24 18Z"/>`)+'<path fill-rule="evenodd" d="M32 22L41 27L41 37L32 42L23 37L23 27ZM32 27L28 30V34L32 37L36 34V30Z"/>',grass:j3(`<path d="M3 21Q29 23 29 45L12 29L27 48Q6 48 3 21Z"/>
    <path d="M10 47Q24 51 29 51L31 56Q19 56 10 47Z"/>`)+'<path d="M32 2Q51 21 35 32L32 13L29 32Q13 21 32 2ZM32 36L35 53L32 62L29 53Z"/>',earth:`<path fill-rule="evenodd" d="M32 3L60 34L32 61L4 34ZM32 11L11 34L32 54L53 34Z"/>
    <path d="M15 34L32 16L49 34L40 29L34 34L29 25L24 33ZM18 38L29 31L33 38L40 33L46 37L32 50Z"/>`};function vd(n){return`<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${tb[n]}</svg>`}const rl=["fire","wind","grass","ice","earth","storm"];function iu(n,t){return Array.from({length:n},(e,i)=>`<g transform="rotate(${i*360/n})">${t(i)}</g>`).join("")}function eb(){return`<h2>Nguyên tố</h2><dl class="element-list">${rl.map(n=>`<dt data-form-icon="${n}">${vd(n)}${Mn[n].name}</dt>
      <dd>${Mn[n].weapon}</dd>`).join("")}</dl><p>Rê chuột lên huy hiệu để xem chỉ số. Bạn có thể đổi hệ trước khi nhấn Sẵn sàng.</p>`}function nb(n,t){const e=Mn[n].name,i=t*2*Math.PI/rl.length;return`<button type="button" class="sector" data-form="${n}"
      style="left:${50+36*Math.sin(i)}%;top:${50-36*Math.cos(i)}%"
      aria-label="${e}" aria-pressed="false">
      <span class="crest">${vd(n)}</span>
    </button>`}function ib(){return`<div class="dial" role="group" aria-label="Chọn nguyên tố">
    <svg class="bezel" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="197" opacity=".28"/><circle r="190" opacity=".38" stroke-dasharray="1 4"/>
      <circle r="178" opacity=".34"/>
      ${iu(120,n=>`<path d="M0 -177V${n%5?-174:-168}" stroke-width="${n%5?1:2}" opacity="${n%5?.35:.76}"/>`)}
      <circle r="154" stroke-width="2" opacity=".54"/>
      <circle r="144" stroke-width="11" stroke="#0a1220"/>
      <circle r="144" stroke-width="6" opacity=".43"/>
      <circle r="144" stroke-width="1.5" stroke="#ffdda4"/>
      <circle r="134" stroke-dasharray="1 3" stroke-width="2" opacity=".7"/>
      <circle r="112" opacity=".27"/>
      ${iu(6,()=>`<g transform="rotate(30)">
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
        ${iu(12,n=>`<path d="M0 -${n%3?60:90}L8 -38L0 -28L-8 -38Z" opacity="${n%3?.36:.8}"/>`)}
        <path d="M0 -32L22 0L0 32L-22 0Z" stroke-width="2"/>
        <path d="M0 -21L13 0L0 21L-13 0Z" fill="currentColor"/>
      </svg>
      <div class="insignia"></div>
    </div>
    ${rl.map(nb).join("")}
  </div>`}function sb(n,t,e=!1,i=!1){const s=J3(),r=document.createElement("section");r.className="attune",r.setAttribute("aria-label","Đồng hồ nguyên tố");const o=document.createElement("section");o.className="preview-stats",document.querySelector(".panel").prepend(o),r.innerHTML=`
    <header><small>KENEJI &nbsp; / &nbsp; ${e?"PHÒNG TẬP":i?"04 C":"03 A"}</small><h2>Chọn nguyên tố</h2></header>
    ${ib()}
    <div class="form-copy"><strong></strong><span></span></div>
    <p role="status"></p>
    <button type="button" id="ready-form" disabled>Sẵn sàng</button>`,n.append(r);const a=r.querySelector("p"),c=r.querySelector(".dial"),l=r.querySelector(".insignia"),u=r.querySelector(".form-copy strong"),h=r.querySelector(".form-copy span"),d=[...r.querySelectorAll(".sector")],f=r.querySelector("#ready-form");let p,x=performance.now();const m=window.matchMedia("(prefers-reduced-motion: reduce)");function g(){p||(u.textContent="Keneji",h.textContent="Chưa chọn nguyên tố",o.innerHTML=eb())}function M(y){const w=Mn[y],b=_p(y);o.innerHTML=`<h2>${w.name} · ${w.weapon}</h2>
      <dl>${Object.keys(br).filter(v=>Zc(y,v)).map(v=>`
        <dt>${br[v][0]}</dt><dd>${b[v].toLocaleString("vi-VN")+br[v][4]}</dd>`).join("")}</dl>
      <p>${y==="grass"?"Trói và kéo một quái thường. Quất kiếm khí để kích nổ hạt. Tích 5 Nhựa Sống để hồi HP khi đánh trúng và cường hóa bão kiếm.":y==="earth"?"Kéo, ép, đập để hồi Giáp. Đòn thứ ba gây Rạn Nứt. Húc đẩy và làm choáng. Đổi Giáp lấy ba cú giậm, cú cuối mạnh nhất và có thể di chuyển chậm.":y==="wind"?"Bắn xuyên quái, thu lông để hất nhẹ. Lướt rồi chạm trái để gọi lốc cuốn địch.":y==="storm"?"Quật búa hồi 3 Mana mỗi địch trúng đòn. Ném búa và lao theo sét.":y==="ice"?"Móc bằng găng băng, dựng dãy băng. Giữ trái 3 giây để vào cuồng nộ.":"Gọi hai đợt mưa tên. Giữ vòng lửa tối đa 4 giây, thả để quét toàn sân."}</p>`,u.textContent=w.name+" · "+w.role,h.textContent=w.hp+" HP   /   "+(b.armor?b.armor+" Giáp":w.mana?w.mana+" Mana":`${fs} lông vũ`)+"   /   "+w.dmg+"% DMG"}for(const[y,w]of d.entries()){const b=rl[y];w.onmouseenter=w.onfocus=()=>{a.textContent=p?"":"Chọn một hệ để biến thân",p||M(b)},w.onmouseleave=w.onblur=g,w.onclick=()=>{b!==p&&(x=performance.now()),p=b,M(b),c.dataset.active=b,l.innerHTML=vd(b)+"<strong>"+Mn[b].name+"</strong>";for(const v of d)v.hasAttribute("aria-pressed")&&v.setAttribute("aria-pressed",String(v===w));f.disabled=!1,f.textContent="Sẵn sàng · "+Mn[b].name,a.textContent=""}}f.onclick=()=>{!p||r.hidden||(r.hidden=!0,o.hidden=!0,t(p))};function _(){p=void 0,x=performance.now(),r.hidden=!1,o.hidden=!1,delete c.dataset.active,l.replaceChildren();for(const y of d)y.hasAttribute("aria-pressed")&&y.setAttribute("aria-pressed","false");f.disabled=!0,f.textContent="Sẵn sàng",a.textContent="Chọn một hệ để biến thân",g()}return _(),{open:_,get active(){return!r.hidden},draw(y){const w=performance.now()/1e3,b=w-x/1e3;s(y,p,m.matches?1:b,m.matches?0:w)}}}function rb(n,t,e){const i=document.querySelector(".panel"),s=document.createElement("details");s.className="test-stats",s.open=!0,s.innerHTML=`<summary>Bảng test <span></span></summary><div class="stat-list"></div>
    <button type="button" id="clear-room">Dọn quái <span>9 999 DMG</span></button><p></p>`,i.prepend(s);const r=s.querySelector("button");t?r.onclick=t:r.remove();const o=s.querySelector("div"),a=Object.keys(br).map(y=>{const[w,b,v,S,A]=br[y],T=document.createElement("label");T.innerHTML=`<span>${w}</span><output></output><input id="stat-${y}" type="range" aria-label="${w}"
      min="${b}" max="${v}" step="${S}">`;const R=T.querySelector("input");return R.oninput=()=>n(y,R.valueAsNumber),R.addEventListener("pointerup",()=>{M?.phase==="fighting"&&!_&&document.getElementById("arena")?.focus({preventScroll:!0})}),o.append(T),{key:y,max:v,row:T,input:R,unit:A,output:T.querySelector("output")}});if(e){const y=document.createElement("div");y.className="room-picker",y.innerHTML=`<label for="test-room">Vào thử · Giữ HP và chỉ số</label>
      <select id="test-room"></select><button type="button" id="jump-room">Vào thử</button>`;const w=y.querySelector("select");for(const b of ps){const v=qi[b],S=b<=7||b===14||v.layout==="warehouse",A=v.layout==="varkha"?"Varkha":v.role==="boss"?"Kharvex":v.name;w.add(new Option((S?"★ ":"")+String(b).padStart(2,"0")+" · "+A,String(b)))}w.value="1",y.querySelector("button").onclick=()=>e(ps[w.selectedIndex]),o.before(y)}const c=i.querySelector(".actions");s.after(c);const l=[...i.querySelectorAll(".controls dd")],u=l.map(y=>y.textContent);u[2]="Quật búa · +3 Mana mỗi địch";const h=["Kiếm khí ×4 · Xuyên địch 8 m","Bão kiếm · 5 m · 3 giây · 30 Mana","Roi trói · 10 m · 15 Mana","Lướt + trái · Đâm 7 m, gieo hạt"],d=["Kéo, ép 3,25 m · Đập 3,9 m · +3 Giáp","Giậm 3 nhịp · Tối đa 30 Giáp","Húc 5 m · Choáng 0,75 giây","Lướt + trái · Cột đá 3,25 m đẩy lùi"],f=["Bắn một lông","Bắn quạt · Tối đa 2 giây","Thu tất cả lông","Lướt + trái · Lốc xoáy 10 m"],p=["Móc trái, phải luân phiên","Băng vực · Giữ 3 giây","Dãy băng · 13 m · Rộng ×1,5 khi cuồng nộ","Lướt + chạm trái để đập đất"],x=["Mũi tên lửa · Đốt và hồi Mana","Quét sân · Đốt 2 giây · 30 Mana","Mưa tên ×2 · 15 Mana","Lướt né"],m=s.querySelector("p"),g=i.querySelector(t?"#run-tip":"#training-tip");t||(s.open=!1);let M,_=!1;return(y,w)=>{if(M===y&&w===_)return;M=y,_=w;const b=y.hero;if(s.hidden=!b,c.toggleAttribute("hidden",!b),g.hidden=!b,i.querySelector(".controls").hidden=!b,i.querySelector("#controls-heading").hidden=!b,!b)return;for(let S=2;S<=5;S++)l[S].textContent=b.form==="storm"?u[S]:{wind:f,ice:p,fire:x,grass:h,earth:d}[b.form][S-2];s.querySelector("summary span").textContent=Mn[b.form].name;const v=s.querySelector("#jump-room");v&&(v.disabled=y.phase==="defeat"),r.disabled=w||y.phase!=="fighting";for(const{key:S,max:A,input:T,row:R,output:I,unit:E}of a)R.hidden=!Zc(b.form,S),T.disabled=y.phase!=="fighting"&&y.phase!=="intro",T.max=String(Math.max(A,b[S])),T.value=String(b[S]),I.value=String(b[S]).replace(".",",")+E;m.textContent=t?y.collected?.length?"Đã nhận · "+y.collected.map(S=>zh[S][1]).join(" · "):"Chỉnh trực tiếp trong lượt. Nhấn R để chọn lại hệ.":"Chỉnh chỉ số cho hệ đang tập. Đổi hệ sẽ đặt lại chỉ số."}}const ob=25,og=35;function Sh({dashCapacity:n}){return n===3?"hammer":"thunder"}const Md=[{name:"Bước sấm",benefit:"+1 lượt Dash (3 lượt)",hammerBonus:0,interval:.5},{name:"Búa sấm I",benefit:"Ném 32 · Thu 16 sát thương",hammerBonus:4,interval:.5},{name:"Búa sấm II",benefit:"Ném 34 · Thu 17 · Nhịp Dash 0,35 s",hammerBonus:6,interval:.35},{name:"Búa sấm III",benefit:"Ném 36 · Thu 18 sát thương",hammerBonus:8,interval:.35}];function Rr(n,t=!1){const e=ps[ps.indexOf(n)+1];if(!e||!t&&n>=6)throw new Error("Đã tới phòng cuối");return e}function ab(n,t){return Object.freeze({room:1,...t===void 0?{}:{route:t,maxEnergy:Ae.maxEnergy,thunderRank:0,combatTicks:0,kills:0},phase:"intro",reward:null,hp:us,maxHp:us,dashCapacity:2,choiceId:n})}function cb(n="2a",t=Math.random){const e=n==="4a"||n==="4b"||n==="4c",i=n==="3a"||e;let s;const r=()=>n!=="2a"?Math.floor(t()*8):void 0;function o(l){const u=ab(l,r());return e?Object.freeze({...u,floorZero:!0}):u}let a=o(1);function c(){const l=e?sg:ps.slice(0,5),u=Ng(t,void 0,l.length);return{...u,offer:(h,d)=>u.offer(h,l.indexOf(d)+1)}}return{status(){return a},transform(l){if(!i||a.hero||a.phase!=="intro"||!Object.hasOwn(Mn,l))return!1;const u=_p(l);return s=c(),a=Object.freeze({...a,hero:u,hp:u.hp,maxHp:u.hp,maxEnergy:u.mana,collected:[]}),!0},jumpToRoom(l,u=a.hp,h=a.resources){return!e||!a.hero||!ps.includes(l)||a.phase==="defeat"||!Number.isFinite(u)||u<=0||u>a.maxHp?!1:(a=Object.freeze({...a,room:l,testStart:l,hp:u,resources:h,phase:"intro",offers:void 0,choiceId:a.choiceId+1,combatTicks:0,kills:0,recoveredHp:void 0}),!0)},edit(l,u,h){if(!a.hero||!["intro","fighting"].includes(a.phase)||!Number.isFinite(h)||h<=0)return;const d=yp(a.hero,l,u),f=Math.min(d.hp,Math.max(Math.min(1,h),h+d.hp-a.maxHp));return a=Object.freeze({...a,hero:d,hp:f,maxHp:d.hp,maxEnergy:d.mana}),a},chooseGate(l,u){const{offers:h,hero:d,room:f}=a;if(a.phase!=="choice"||a.choiceId!==u||!d||!h||l!==0&&l!==1)return!1;const p=h[l],x=Dg(d,p),m=a.hp+(x.hp-d.hp),g=Xo(a),M=g&&!a.usedSupply?Math.min(x.hp-m,Math.round(x.hp*.3)):0;return a=Object.freeze({...a,hero:x,usedSupply:a.usedSupply||g,collected:[...a.collected,p],offers:void 0,maxHp:x.hp,maxEnergy:x.mana,dashCapacity:x.dash,hp:m+M,recoveredHp:M,phase:g?"rest":"intro",room:g?f:Rr(f,e)}),!0},begin(){return i&&!a.hero||a.phase!=="intro"?!1:(a=Object.freeze({...a,phase:"fighting"}),!0)},finish(l,u,h={ticks:0,kills:0},d){if(a.phase!=="fighting"||l!=="cleared"&&l!=="defeat"||!Number.isFinite(u)||u<0||u>a.maxHp)return!1;if(n!=="2a"){if(![h.ticks,h.kills].every(_=>Number.isSafeInteger(_)&&_>=0))return!1;a=Object.freeze({...a,combatTicks:a.combatTicks+h.ticks,kills:a.kills+h.kills})}const f=l==="cleared"&&u>0;if(f&&n==="2b"&&Xo(a)){const _=Math.min(a.maxHp-u,Math.round(a.maxHp*.3));return a=Object.freeze({...a,phase:"rest",hp:u+_,recoveredHp:_}),!0}const x=(e?qi[a.room].exit==="end":a.room===xd(a))?"victory":"choice",m=f?x:"defeat",g=a.choiceId+(m==="choice"&&a.room>1?1:0),M=m==="choice"&&a.hero?s.offer(a.hero,a.room):void 0;return a=Object.freeze({...a,phase:m,hp:u,choiceId:g,...e&&{resources:d},...M&&{offers:M}}),!0},choose(l,u){if(i||a.phase!=="choice"||u!==a.choiceId||l!=="vitality"&&l!==Sh(a)&&!(n==="2b"&&l==="mana"))return!1;const h=l==="vitality"?ob:0,d=(a.thunderRank??0)+(l===Sh(a)?1:0),f=(a.maxEnergy??Ae.maxEnergy)+(l==="mana"?og:0);return a=Object.freeze({...a,...n==="2b"?{thunderRank:d,maxEnergy:f}:{},room:Rr(a.room),phase:"intro",reward:l,hp:a.hp+h,maxHp:a.maxHp+h,dashCapacity:l==="thunder"?3:a.dashCapacity}),!0},depart(){return a.phase!=="rest"?!1:(a=Object.freeze({...a,room:Rr(a.room,e),phase:"intro"}),!0)},reset(){s=void 0,a=o(a.choiceId+1)}}}const ol=3.6,lb=6*ol,ub=2*ol,hb=4*ol,F0=3.1,db=ol/.35,$o=.13,fb=6,pb=.2,mb=2.4,gb=.6,ag=.2,xb=.69,vb=1e-9,Mb=[0,.55,-.55,1.1,-1.1,1.55,-1.55],_b=1.2,cg=60,yb=.59;function bh(n){return[...n.entities.values()].filter(t=>t.kind==="shooter")}function su(n){return!!n&&(ne(n)?.hp??0)>0}function na(n,t,e,i){const s=sn(n).filter(o=>!o.breakable||o.surface==="shutter"),r=yn(t,e,i,s);return{fraction:r?.fraction??1/0,obstacle:r?.obstacle}}function lg(n,t,e=ae){const{halfWidth:i,halfDepth:s}=e,r=t.x===0?1/0:(Math.sign(t.x)*i-n.x)/t.x,o=t.z===0?1/0:(Math.sign(t.z)*s-n.z)/t.z;return Math.max(0,Math.min(r,o))}function Fr(n,t,e){return{x:n.x+t.x*e,z:n.z+t.z*e}}function rs(n,t){return Math.hypot(n.x-t.x,n.z-t.z)}function xo(n,t){return Math.atan2(t.x-n.x,t.z-n.z)}function al(n){return{x:Math.sin(n),z:Math.cos(n)}}function ia(n,t,e,i=0){const s={kind:"shooter",id:t,position:e,facing:i,radius:.66,stunUntil:0,flashUntil:0,phase:"ready",phaseEndsAt:n.timeSeconds+.5,aimStartedAt:0,aimLength:0,shotsFired:0,lastShotAt:-1/0,stride:0,lastSeen:null,retreatStartedAt:null,flank:null};return di(s,cg),n.entities.set(t,s),s}function Xa(n,t,e,i,s){if(i.timeSeconds<(n.rootedUntil??0))return!1;const r=i.timeSeconds<(n.slowUntil??0)?F0*.55:F0,o=(i.bounds??ae).halfWidth-n.radius,a=(i.bounds??ae).halfDepth-n.radius;for(const c of Mb){const l=Fr(n.position,al(t+c),r*e),u={x:Math.max(-o,Math.min(o,l.x)),z:Math.max(-a,Math.min(a,l.z))},h=rs(n.position,u);if(!(h<.001)&&!(s&&rs(s,u)<rs(s,n.position)+h*.2)&&!yn(n.position,u,n.radius,sn(i)))return n.stride+=h,n.position=u,!0}return!1}function wh(n,t){const e=al(n.facing),i=lg(n.position,e,t.bounds),s=Fr(n.position,e,i),r=na(t,n.position,s,$o);n.aimLength=i*Math.min(1,r.fraction)}function Sb(n,t,e,i){if(t.targetId!==void 0&&t.targetId!==n.id)return;const s=Dn(t,n,e,i);if(!s)return;const r=i.state.timeSeconds;if(n.flashUntil=r+.16,ne(n)?.hp===0){i.state.entities.delete(n.id);return}s.stunSeconds>0&&(n.stunUntil=Math.max(n.stunUntil,r+s.stunSeconds),(n.phase==="aiming"||n.phase==="locked"||n.phase==="volley")&&(n.phase="ready",n.phaseEndsAt=n.stunUntil))}function bb(n,t,e,i){const s=rs(n.position,t.position);if(s>lb){n.lastSeen&&rs(n.position,n.lastSeen)>.15&&(n.facing=xo(n.position,n.lastSeen),Xa(n,n.facing,e,i));return}const r=na(i,n.position,t.position,$o).obstacle;if(r){if(!n.lastSeen)return;if(n.flank?.obstacleId!==r.id||rs(n.position,n.flank.destination)<.1){const o=al(xo(n.position,r.position)+Math.PI/2),a=(r.halfExtents?Math.hypot(r.halfExtents.x,r.halfExtents.z):r.radius)+n.radius+.45,c=Fr(r.position,o,a),l=Fr(r.position,o,-a);n.flank={obstacleId:r.id,destination:rs(c,n.lastSeen)<rs(l,n.lastSeen)?c:l}}n.facing=xo(n.position,n.flank.destination),Xa(n,n.facing,e,i);return}if(n.flank=null,n.lastSeen=t.position,n.facing=xo(n.position,t.position),s>hb){Xa(n,n.facing,e,i);return}s<ub&&(n.retreatStartedAt??=i.timeSeconds,i.timeSeconds-n.retreatStartedAt<_b&&Xa(n,n.facing+Math.PI,e,i,t.position))||(n.retreatStartedAt=null,n.phase="aiming",n.aimStartedAt=i.timeSeconds,n.phaseEndsAt=i.timeSeconds+gb-ag,n.shotsFired=0,wh(n,i))}function wb(n,t,e,i,s){const r=i.timeSeconds,o=i.frost?.slow??0;n.phaseEndsAt>=r-e&&n.stunUntil<=r&&(n.phaseEndsAt+=o*e),e*=1-o;const a=r+vb>=n.phaseEndsAt;if(n.phase==="locked"||n.phase==="volley"){if(wh(n,i),!a)return;s(n),n.lastShotAt=r,n.shotsFired+=1,n.phase=n.shotsFired===3?"recovery":"volley",n.phaseEndsAt=n.phase==="recovery"?r+mb:n.phaseEndsAt+pb;return}if(!(r<n.stunUntil)){if(n.phase==="aiming"){if(na(i,n.position,t.position,$o).obstacle){n.phase="ready",n.phaseEndsAt=r;return}n.lastSeen=t.position,n.facing=xo(n.position,t.position),wh(n,i),a&&(n.phase="locked",n.phaseEndsAt+=ag);return}a&&(n.phase="ready",bb(n,t,e,i))}}function Eb(n,t,e,i,s,r){const o=db*i,a=n.position,c=Fr(a,n.direction,o),{state:l}=r,u=lg(a,n.direction,l.bounds)/o,h=Math.min(u,na(l,a,c,n.radius).fraction),d={x:a.x+t.position.x-e.x,z:a.z+t.position.z-e.z};Dn({id:n.id,sourceId:n.sourceId,damage:fb,impact:"light",area:{shape:"capsule",from:d,to:Jn(d,c,Math.min(1,h)),radius:n.radius}},t,s,r)||h<=1?(l.entities.delete(n.id),s.delete(n.id)):(n.position=c,n.distanceTravelled+=o)}function _d(n){const t=new Map,e=new Map;let i,s=0;return{reset({state:r}){t.clear(),e.clear(),i=n(r)?.position,s=0},command(r,o){if(r.type==="attack-ended")t.delete(r.attackId);else if(r.type==="attack")for(const a of bh(o.state))Sb(a,r.attack,t,o)},step(r,o){const{state:a}=o,c=n(a),l=su(c),u=[...a.entities.values()].filter(d=>d.kind==="projectile"&&"distanceTravelled"in d);for(const d of u)l&&su(n(a))?Eb(d,c,i??c.position,r,e,o):(a.entities.delete(d.id),e.delete(d.id));i=c?.position;const h=bh(a);if(!l||!su(n(a))){for(const d of h)d.phase="ready";return}for(const d of h)wb(d,c,r,a,()=>{const f=al(d.facing),p=Fr(d.position,f,xb);if(na(a,d.position,p,$o).obstacle)return;const x={id:`${d.id}-shot-${++s}`,kind:"projectile",sourceId:d.id,position:p,radius:$o,direction:f,facing:d.facing,distanceTravelled:0};a.entities.set(x.id,x)})}}}function O0(n){return n.type==="attack"||n.type==="attack-ended"}function Tb(n,t){let e=[],i=[];const s={entities:new Map,paused:t,aim:null,tick:0,timeSeconds:0},r={state:s,dispatch(l){(!s.paused||O0(l))&&e.push(l)},emit(l){l.type==="hit"?o(l):i.push(l)}};function o(l){for(const u of n)u.event?.(l,r)}function a(){const l=i;i=[];for(const u of l)o(u)}function c(){s.aim=null,o({type:"input-cancelled"})}return{state:r.state,dispatch(l){s.paused||r.dispatch(l)},setAim(l){s.paused||(s.aim=l)},setPaused(l){s.paused!==l&&(s.paused=l,l&&(e=e.filter(O0),c()))},discardPending(){e=[],i=[]},reset(){c(),e=[],i=[],s.entities.clear(),delete r.state.frost,s.tick=0,s.timeSeconds=0;for(const l of n)l.reset?.(r);a()},step(){if(s.paused)return;const l=Ue.stepSeconds;s.tick+=1,s.timeSeconds=s.tick*l;const u=e;e=[];for(const h of u)for(const d of n)d.command?.(h,r);for(const h of n)h.step?.(l,r);a()}}}function Ab(n,t){let e,i=0;function s(r){if(n.state.paused)e=void 0,i=0;else{if(e!==void 0){const o=(r-e)/1e3;i+=Math.min(o,Ue.maxFrameSeconds)}for(e=r;i>=Ue.stepSeconds;)n.step(),i-=Ue.stepSeconds}t(),requestAnimationFrame(s)}return requestAnimationFrame(s),{resetClock(){e=void 0,i=0}}}const bn=[-1,1];function Ye(n,t,e=0,i=0,s=0){const r=new Ft;return r.name=t,r.position.set(e,i,s),n.add(r),r}function We(){const n=[],t=[],e=new Yt;function i(l,u,h,d,f=1){n.push(...l,...u,...h),e.setHex(d).multiplyScalar(f);for(let p=0;p<3;p++)t.push(e.r,e.g,e.b)}function s(l,u,h){for(let d=0;d<l.length;d++){const f=(d+1)%l.length;i(l[d],l[f],u[d],h),i(u[d],l[f],u[f],h,.9)}}function r(l,u,h,d,f,p,x,m=8){let g=[];for(let M=0;M<=5;M++){const _=Math.PI*(M/5-.5),y=Math.cos(_),w=Array.from({length:m},(b,v)=>{const S=2*Math.PI*(v+.5)/m;return[u+f*y*Math.sin(S),h+p*Math.sin(_),d+x*y*Math.cos(S)]});g.length&&s(g,w,l),g=w}}function o(l,u,h,d,f=0,p=5){const x=new B(...h).sub(new B(...u)).normalize(),m=new B(0,1,0);Math.abs(x.y)>.95&&m.set(1,0,0),m.cross(x).normalize();const g=new B().crossVectors(x,m);function M(w,b){return Array.from({length:p},(v,S)=>{const A=S*2*Math.PI/p,T=b*Math.cos(A),R=b*Math.sin(A);return[w[0]+T*m.x+R*g.x,w[1]+T*m.y+R*g.y,w[2]+T*m.z+R*g.z]})}const _=M(u,d),y=M(h,f);s(_,y,l);for(let w=0;w<p;w++){const b=(w+1)%p;d&&i(u,_[b],_[w],l),f&&i(h,y[w],y[b],l)}}function a(l,u,h){h.forEach((d,f)=>i(u,d,h[(f+1)%h.length],l,[1.3,.9,.66,1][f%4]))}function c(l,u,h=!0){const d=new ue;d.setAttribute("position",new Vt(n,3)),d.setAttribute("color",new Vt(t,3)),d.computeVertexNormals(),u.side=de;const f=new Rt(d,u);return f.castShadow=h,l.add(f),f}return{triangle:i,plate:a,oval:r,rod:o,mount:c}}function cl(n){const t=new Set,e=new Set;n.traverse(i=>{i instanceof Rt&&(t.add(i.geometry),e.add(i.material))});for(const i of t)i.dispose();for(const i of e)i.dispose()}const Cn=2105390,B0=4273991,ws=16757283,dr=16769707,Rb={charger:14230329,shooter:15761440,shield:4218576,miner:14177313,scythe:7449425,reaper:16364582,spore:11487437,warden:4409702};function yd(n,t){const e=Ye(n,t+" shell"),i=new ie({vertexColors:!0,roughness:.62,flatShading:!0}),s=new Dt({vertexColors:!0}),r=We(),o=We(),a=Rb[t],c=t==="warden",l=t==="reaper",u=t==="scythe",h=t==="shield",d=t==="spore",f=t==="shooter",p=[],x=[];for(const g of bn)if(!d)for(let M=-1;M<=1;M++){if(u&&M===1)continue;const _=Ye(e,"Khớp chân",g*.24,.4,M*.31),y=We(),w=l&&M===-1,b=c&&M===1,v=w?[g*.43,.99,-.16]:[g*(b?.67:.4),b?.31:.17,M*.24],S=w?[g*.65,-.39,-.93]:[g*(b?.84:.61),-.4,M*(b?.81:.51)],A=b?.23:c||h||w||t==="charger"?.125:.085;y.rod(Cn,[0,0,0],v,A*.74,A),y.rod(a,[g*.1,.05,M*.04],v,A,A*.65),y.rod(Cn,v,S,A,.018),y.rod(w?ws:a,v,[S[0],S[1]+.1,S[2]],A*1.12),y.mount(_,i),p.push({hip:_,side:g,offset:(M===0?Math.PI:0)+(g>0?Math.PI:0)})}if(t==="charger"||c){const g=c?.83:.71;r.oval(Cn,0,.59,-.09,g,.49,.97);for(const w of bn)r.oval(a,w*.31,.83,-.36,g-.21,.52,.84),r.oval(a,w*.35,.78,.27,g-.29,.43,.57),c?(o.rod(5173996,[w*.12,1.34,-.47],[w*.49,1.35,-.21],.042,.038),o.rod(5173996,[w*.49,1.35,-.21],[w*.68,1.18,.16],.038,.01)):r.rod(16008793,[w*.16,1.31,-.47],[w*.63,1.06,-.03],.046),o.oval(ws,w*(g+.07),.78,.01,.068,.145,.095,4);const M=Ye(e,"Mandibles",0,.57,.55),_=We(),y=We();_.oval(Cn,0,.03,.22,.48,.37,.49),_.oval(a,0,.25,.16,.56,.32,.47);for(const w of bn)y.rod(c?6946801:ws,[w*.36,.22,.5],[w*.14,.08,.68],.083,.035),c?(_.rod(dr,[w*.26,.03,.46],[w*.49,.04,.93],.155,.095),_.rod(dr,[w*.49,.04,.93],[w*.19,.21,1.23],.105),_.rod(dr,[w*.42,.04,.82],[w*.22,.14,.88],.07)):(_.rod(16774101,[0,.35,1.06],[w*.25,.75,1.59],.132),y.rod(dr,[0,.46,1.05],[w*.25,.75,1.59],.061),_.rod(a,[w*.32,.31,.34],[w*.41,.73,-.06],.185));if(!c)_.rod(dr,[0,.2,.46],[0,.36,1.19],.22,.14),_.rod(a,[0,.31,.22],[0,.37,.74],.3,.1);else{const w=Ye(e,"Crystal crown",0,1,-.26),b=We(),v=new ie({vertexColors:!0,flatShading:!0});for(let S=-3;S<=3;S++){const A=Math.sin(S*.48),T=-Math.cos(S*.48),R=[A*.65,.05,T*.55],I=[A*.77,.35,T*.65];b.rod(559756,R,I,.14,.19),b.rod(2421463,I,[A*1.06,.71+(S%2===0?.16:0),T*.97],.19)}b.mount(w,v),x.push(S=>{w.scale.y=.81+S.windup*.45,v.emissive.setHex(S.exposed?3801069:17479),i.emissive.setHex(S.flash?13001525:S.exposed?617077:0),e.rotation.x=-.19*S.windup+.23*S.action})}_.mount(M,i),y.mount(M,s,!1),x.push(w=>{M.rotation.x=w.windup*.19+w.action*.16})}else if(f){r.oval(Cn,0,.48,-.16,.39,.29,.77);for(let _=0;_<4;_++)r.oval(a,0,.56,.16-_*.27,.41-_*.047,.24,.28);r.oval(10042385,0,.65,.51,.5,.44,.44),r.oval(a,0,.71,.56,.46,.4,.41),r.oval(Cn,0,.81,.68,.42,.37,.41);const g=Ye(e,"Amber lens",0,.96,.85),M=We();M.oval(16746513,0,0,0,.32,.31,.32,12),M.oval(16772743,0,.09,.08,.235,.246,.24,12),M.oval(16777211,-.06,.25,.18,.075,.064,.06),M.mount(g,s,!1),x.push(_=>g.scale.setScalar(.91+.19*_.windup+.21*_.action));for(const _ of bn){const y=Ye(e,"Glass wing",_*.21,.67,.08),w=We();for(let b=0;b<2;b++){const v=[_*(.52+.42*b),.32+.17*b,-1.42+b*.34],S=[_*(.25+.34*b),.25,-.69+b*.17];w.plate(11061467,S,[[0,0,0],[S[0]-.15*_,.17,S[2]-.28],v,[S[0]+_*.23,.29,S[2]-.1],[S[0]+_*.12,.21,S[2]+.2]]),w.rod(15005695,[0,0,0],v,.023,.01)}w.mount(y,new Dt({vertexColors:!0,transparent:!0,opacity:.65,depthWrite:!1}),!1),x.push(b=>{y.rotation.y=-_*(.07+b.windup*.24),y.rotation.z=_*(b.still?0:Math.sin(b.time*24)*.13)})}for(let _=0;_<3;_++){const y=Ye(e,"Dorsal quill",(_-1)*.25,.67,_===1?-.53:-.22),w=We();w.rod(15963930,[0,0,0],[0,.52,0],.047,.119),w.rod(16765501,[0,.52,0],[0,1.21,0],.119),w.rod(16773542,[0,.52,.095],[0,1.21,0],.032),w.mount(y,s,!1),x.push(b=>{const v=_>=(b.shots??0)?b.windup:0;y.rotation.x=-.89+v*1.45,y.rotation.z=(1-_)*(.34-.16*v),y.scale.y=.64+v*.36})}}else{if(d||r.oval(Cn,0,.44,0,.39,.27,.64),h){for(let M=0;M<4;M++)r.oval(M%2?10591692:13879780,0,.6,.15-M*.215,.62-M*.047,.52-M*.042,.33);r.oval(Cn,0,.56,.42,.5,.38,.44);const g=new ie({vertexColors:!0,flatShading:!0});for(const M of bn){const _=Ye(e,"Shield leaf",M*.16,.67,.86),y=We();y.plate(a,[M*.38,.16,.02],[[0,-.58,0],[-M*.066,.47,.02],[M*.21,.95,-.3],[M*.51,.77,-.44],[M*.83,.31,-.6],[M*.84,-.38,-.56],[M*.42,-.6,-.16]]),y.plate(5403627,[M*.39,.18,.028],[[0,-.56,0],[M*.38,-.56,-.1],[M*.83,-.38,-.5],[M*.83,.34,-.47],[M*.5,.78,-.32],[M*.24,.95,-.26],[-M*.06,.47,.03]]),y.rod(9817087,[M*.21,.95,-.3],[M*.51,.77,-.44],.033,.033),y.rod(8895231,[M*.51,.77,-.44],[M*.83,.31,-.6],.032,.018);for(let w=0;w<3;w++){const b=.11-w*.25;y.plate(w%2?4217534:3425948,[M*.55,b+.08,-.03],[[M*.12,b-.16,.06],[M*.76,b+.33,-.32],[M*.84,b+.1,-.34],[M*.43,b-.16,-.01]])}y.rod(9684479,[0,-.58,0],[-M*.066,.47,.02],.021,.03),y.mount(_,g),x.push(w=>{const b=!w.guard;_.rotation.y=M*(b?1.28:.04),_.position.set(M*(b?.58:.13),b?.55:.67,.86-.18*w.windup+.29*w.action),_.rotation.x=b?-.8:-.16-.18*w.windup,g.emissive.setHex(w.blocked?6343935:w.flash?10175281:989546)})}}if(t==="miner"){for(let w=0;w<3;w++)r.oval(w===0?a:B0,0,.51,.29-.31*w,.44,.26,.33);const g=Ye(e,"Bombardier tail",0,.46,-.36),M=[[0,0,0],[0,.18,-.49],[0,.66,-.64],[0,1.06,-.44],[0,1.29,-.04],[0,1.23,.34]],_=We();for(let w=1;w<M.length;w++)_.rod(Cn,M[w-1],M[w],.158,.14),_.rod(a,M[w-1],M[w],.21,.12);_.mount(g,i);const y=ug(g);y.position.set(0,1.16,.52),x.push(w=>{g.rotation.x=w.still?0:Math.sin(Math.min(1,w.windup*3)*Math.PI)*.66,y.visible=!w.windup&&!w.action})}if(u||l||t==="miner"){const g=u?1.46:.5;u&&(r.oval(5604660,0,.94,.23,.265,.47,.27),o.rod(ws,[0,1.28,.52],[0,.84,.61],.11,0,4)),r.rod(a,[0,.43,.04],[0,g,.46],u?.18:.29,.24),r.oval(a,0,.51,-.34,.31,.23,.64),r.oval(Cn,0,g,.48,.31,.21,.36),r.oval(a,0,g+.12,.43,.336,.18,.32);for(const M of bn){(u||l)&&(r.rod(a,[M*.13,g+.18,.46],[M*.39,g+.61,.22],.04),r.plate(a,[M*.23,.78,-.32],[[0,.62,0],[M*.37,.61,-.14],[M*.24,.77,-1.13],[0,.71,-.69]]));const _=Ye(e,"Sickle",M*.23,u?1.14:.42,.36),y=We(),w=u?1.08:.58;y.rod(Cn,[0,0,0],[M*.57,.18,.22],.13,.085),y.rod(a,[M*.19,.09,.07],[M*.7,.22,.14],.17,.063);const b=u?dr:t==="miner"?16740642:ws;y.plate(b,[M*.61,.05,.78],[[M*.46,.23,.17],[M*.79,.19,.24],[M*.86,.06,.77],[M*.71,-.09,1.04],[M*.18,-.38,1.43],[M*.49,-.12,.84]]);for(let v=0;v<3;v++)y.rod(b,[M*.63,.14-v*.088,.4+v*.23],[M*.34,.04-v*.1,.58+v*.23],.074);y.mount(_,i),_.scale.setScalar(w),x.push(v=>{const S=u&&v.slash!==(M<0?1:2)?0:v.windup,A=u&&v.lastSlash!==(M<0?1:2)?0:v.action,T=u?-.57*A:-.33*A;_.rotation.set(-.57*S+.12*A,M*(.35*S+T-.12),0,"YXZ")})}l&&x.push(M=>{e.scale.y=1-.38*M.windup,e.position.z=.4*M.action})}if(d){r.oval(16370662,0,.9,0,.37,.39,.4),r.oval(9775787,0,.53,-.24,.28,.35,.35),o.oval(15958253,0,.48,-.41,.2,.26,.21);for(let g=0;g<6;g++){const M=g*Math.PI/3;r.rod(16370662,[.23*Math.sin(M),.87,.24*Math.cos(M)],[.48*Math.sin(M),.67,.48*Math.cos(M)],.15)}r.oval(B0,0,1.03,.27,.29,.27,.31);for(const g of bn){r.rod(a,[g*.06,1.16,.34],[g*.48,1.63,.73],.088),r.oval(14844139,g*.24,.63,-.23,.19,.29,.22);const M=Ye(e,"Eyespot wing",g*.14,.87,0),_=We(),y=We();_.plate(11486407,[g*.81,.35,.17],[[0,0,0],[g*.57,.4,.56],[g*1.43,.54,.64],[g*1.29,.4,.05],[g*.8,.09,-.46],[g*.28,-.06,-.34]]),_.plate(8728999,[g*.57,0,-.5],[[0,0,0],[g*.87,.08,-.22],[g*1.04,-.05,-.97],[g*.51,-.14,-.79],[g*.2,-.19,-1.04]]),_.mount(M,i),y.oval(6431087,g*.83,.37,.18,.38,.107,.34),y.oval(16747519,g*.83,.416,.18,.28,.093,.244),y.rod(15106293,[g*.18,.17,-.16],[g*.94,.05,-.92],.061),y.oval(8135561,g*.83,.469,.18,.155,.065,.126),y.mount(M,s,!1),x.push(w=>{M.rotation.z=g*(.15+.18*w.windup+(w.still?0:Math.sin(11*w.time)*.24)),M.scale.x=.9+.16*w.windup})}x.push(g=>{e.position.y=.22+(g.still?0:.09*Math.sin(g.time*5))})}for(const g of bn){const M=u?1.36:d?1.08:.58,_=d?.47:h?.78:.71;o.rod(ws,[g*.21,M+.076,_],[g*.06,M,_+.127],.068,.03)}o.oval(ws,0,u?.99:.7,u?.52:.15,.085,.14,.11,4)}r.mount(e,i),o.mount(e,s,!1);const m=c?1.36:l?.88:t==="miner"?1.07:1;return{body:e,update(g){i.emissive.setHex(g.flash?11753265:0),e.scale.setScalar(1),e.position.set(0,g.walk&&!g.still?.027*Math.sin(g.time*17):0,0);for(const{hip:M,side:_,offset:y}of p){const w=g.time*(c?8:15)+y,b=g.walk&&!g.still;M.rotation.y=_*(b?.37*Math.sin(w):.12*g.windup),M.rotation.z=b?_*.3*Math.max(0,Math.cos(w)):0}for(const M of x)M(g);e.scale.multiplyScalar(m)}}}function ug(n){const t=We();t.oval(16742678,0,0,0,.34,.34,.34);for(const e of bn)t.rod(Cn,[e*.22,0,0],[e*.5,0,0],.11),t.rod(Cn,[0,.05,e*.21],[0,.12,e*.47],.11);return t.oval(16767809,0,.18,.07,.23,.18,.21,5),t.mount(n,new Dt({vertexColors:!0}),!1)}function Sd(n,t,e,i,s=1.56,r=16737880){function o(l,u,h,d,f){const p=new Qp(new jh({color:u,depthTest:!1,depthWrite:!1}));return p.name=t+" health "+l,p.renderOrder=f,p.position.y=e,p.center.y=.5-i/d,p.scale.set(h,d,1),n.add(p),p}const a=o("track",1710114,s+.12,.24,10),c=o("fill",r,s,.14,11);return{update(l){a.visible=c.visible=l>0,c.visible&&(c.scale.x=s*l,c.center.x=.5/l)},dispose(){a.material.dispose(),c.material.dispose()}}}function bd(){const n=new Ft,t=yd(n,"shooter"),e=new Ge(1,1,1),i=new Dt({color:16757571,transparent:!0,opacity:.8,depthWrite:!1}),s=new Dt({color:16736294,transparent:!0,opacity:.33,depthWrite:!1}),r=new Dt({color:Xr,transparent:!0,opacity:.74,depthWrite:!1}),o=new Dt({color:16770427}),a=new be(.75,.84,8),c=new Rt(a,r);c.position.y=.049,c.rotation.x=-Math.PI/2;const l=new Ft;l.position.y=1.25;for(let p=0;p<3;p+=1){const x=p*Math.PI*2/3,m=new Rt(e,o);m.position.set(Math.cos(x)*.47,0,Math.sin(x)*.47),m.rotation.z=Math.PI/4,m.scale.setScalar(.13),l.add(m)}n.add(c,l);const u=Sd(n,"Shooter",.95,1.54),h=new Ft,d=new Rt(e,s);d.renderOrder=1,h.add(d);const f=Array.from({length:32},()=>{const p=new Rt(e,i);return p.renderOrder=2,h.add(p),p});return n.add(h),{root:n,update(p,{timeSeconds:x}){const m=p,g=ne(m),M=g&&g.maxHp>0?Math.min(1,g.hp/g.maxHp):0;u.update(M);const _=m.phase==="aiming",y=m.phase==="locked"||m.phase==="volley",w=_?(x-m.aimStartedAt)/(m.phaseEndsAt-m.aimStartedAt):Number(y),b=Math.max(0,1-(x-m.lastShotAt)/.14),v=x<m.stunUntil,S=x<m.flashUntil&&fd(m),A=Ze?.matches??!1;if(c.visible=(m.electrifiedUntil??0)>x,l.visible=v,l.rotation.y=A?0:x*6,t.update({time:x,walk:m.phase==="ready"&&!v,still:A,flash:S,windup:w,action:b,shots:m.shotsFired}),t.body.position.z=A?0:-.14*b,t.body.rotation.x=A?0:.12*b+(v&&!A?.16*Math.sin(x*32):0),h.visible=_||y,!h.visible)return;const T=.78,R=Math.max(0,m.aimLength-T);d.visible=y&&R>0,d.position.set(0,.031,T+R/2),d.scale.set(.25,.005,R),i.color.setHex(y?16740419:16762475),i.opacity=y?.96:.38+.48*w;for(const[I,E]of f.entries()){const P=T+I*.69,U=Math.min(y?.59:.34,m.aimLength-P);E.visible=U>0,E.visible&&(E.scale.set(y?.079:.045,.008,U),E.position.set(0,.047,P+U/2))}},dispose(){u.dispose(),cl(n)}}}function wd(){const n=new Ft,t=Ye(n,"Amber dart",0,yb),e=We();e.rod(16756500,[0,0,-.42],[0,0,0],0,.22,4),e.rod(16768068,[0,0,0],[0,0,.48],.22,0,4),e.rod(16775365,[0,.22,0],[0,0,.48],.047),e.rod(16775365,[0,.22,0],[0,0,-.42],.047);const i=new Dt({vertexColors:!0});e.mount(t,i,!1);const s=We();s.rod(16748309,[0,0,-.17],[0,0,-1],.12),s.rod(16773795,[0,.108,-.17],[0,.01,-1],.038);const r=s.mount(t,i,!1);return{root:n,update(o){r.scale.z=Math.min(1.68,o.distanceTravelled),r.visible=r.scale.z>.42},dispose(){cl(n)}}}function Cb(n){const t=new Ft,e=n.breakable?[new ie({color:9261105,roughness:.9}),new ie({color:16297030,roughness:.8}),new ie({color:4208432,metalness:.35,roughness:.65})]:[new ie({color:8030864,roughness:.96}),new ie({color:11911870,roughness:.83}),new ie({color:4345171,metalness:.22,roughness:.75})];function i(r,o,a,c,l,u,h){const d=new Rt(new Ge(r,o,a),e[h]);return d.position.set(c,l,u),d.castShadow=d.receiveShadow=!0,t.add(d),d}const s=n.halfExtents;if(s)if(n.surface==="car"||n.surface==="train"){const r=n.surface==="train",o=s.x*2,a=s.z*2;e[0].color.setHex(r?3438725:11356971),e[1].color.setHex(r?12432528:14789209),e[2].color.setHex(1517621),i(o,.48,a,0,.53,0,0),i(o,.11,a+.03,0,.8,0,1);const c=r?o-.4:o*.62;i(c,.59,a-.16,-.13,1.11,0,2),i(c-.16,.13,a-.13,-.13,1.46,0,r?1:0).rotation.z=.024;for(const l of[-1,1]){i(.18,.2,a,l*(s.x-.1),.35,0,2),i(.09,.12,.36,s.x,.66,l*.69,1);for(const u of[-1,1])i(.71,.57,.28,u*o*.31,.32,l*(s.z-.1),2);for(let u=-1;u<=1;u++)i(.12,.61,.09,u*c*.41,1.1,l*(s.z-.1),0);if(r){i(1,.12,1.48,l*1.78,1.57,0,2);for(let u=0;u<4;u++)i(.77,.06,.08,l*1.78,1.65,u*.3-.45,0);i(.41,.22,a,l*3,1.52,0,0).rotation.z=l*.36}}}else if(n.surface==="pit"){e[0].color.setHex(1054754),e[1].color.setHex(4277577),e[2].color.setHex(7432024),i(s.x*2,.04,s.z*2,0,.025,0,0);for(const r of[-1,1]){for(let o=-4;o<=4;o++){const a=Math.sin(47*o+r);i(1.23,.19,.43,o*1.1,.09,r*(s.z-.2),o%3?1:2).rotation.set(.3,a*.23,a*.18)}i(.35,.15,s.z*2,r*4.82,.075,0,1)}}else if(n.surface==="nest"){e[0].color.setHex(2379867),e[1].color.setHex(16760141),e[1].emissive.setHex(11489799),i(1.4,.28,1.4,0,.14,0,2),i(.65,1.36,.65,0,.87,0,0),i(.85,.85,.85,0,1.44,0,1).rotation.set(.68,.35,.76);for(const r of[-1,1])i(.15,1.5,1.23,r*.5,1,0,0).rotation.z=-r*.28,i(1.3,.12,1.26,0,.55,0,1).rotation.z=r*.31}else if(n.surface==="silk"){e[1].emissive.setHex(5470082);for(const r of[-1,1]){i(10,.056,.085,0,.85+.34*r,0,1);for(let o=-2;o<=2;o++)i(2.13,.045,.05,o*2,.85,r*.03,1).rotation.z=r*.32}}else if(n.surface==="cargo"){e[0].color.setHex(6572076),e[1].color.setHex(15180876),e[2].color.setHex(2504247);const r=s.x*2,o=s.z*2;i(r,1.28,o,0,.64,0,0),i(r,.14,o,0,1.32,0,2);for(const a of[-1,1])i(.19,1.5,o+.04,a*(s.x-.31),.75,0,2),i(.09,.07,o,a*(s.x-.31),1.53,0,1),i(r,.16,.16,0,1.45,a*(s.z-.1),1);for(let a=-1;a<=1;a++)i(.55,.1,1.7,a*.73,1.42,0,1)}else if(n.surface==="shutter"){const r=2*s.x;i(r,1.04,s.z*2,0,.52,0,0),i(r,.12,s.z*2,0,1.1,0,1);for(const o of[-1,1]){i(.16,1.23,s.z*2,o*(s.x-.12),.615,0,2);for(let a=-1;a<=1;a++)i(.22,.93,.045,a*.77,.54,o*s.z,1).rotation.z=-.5}}else if(n.breakable){const r=s.x*2,o=s.z*2;for(const a of[-s.x+.12,0,s.x-.12])i(.24,.13,o,a,.065,0,2),i(.17,1.05,o*.68,a,.55,0,0);i(r,.18,o*.5,0,.37,.05,0),i(r,.2,o*.5,0,.83,-.04,1);for(const a of[-s.x*.55,s.x*.55])i(.12,.83,o*.2,a,.56,.08,0).rotation.z=-.66}else{const r=s.x*2,o=s.z*2;i(r,.24,o,0,.12,0,2),i(r*.98,1.26,o*.91,0,.87,0,0),i(r,.18,o,0,1.54,0,1);for(const a of[-.38,0,.38])i(r*.055,1.26,o,r*a,.86,0,2)}else{const r=new Rt(new ze(n.radius,n.radius,1.2,14),e[0]);r.position.y=.6,r.castShadow=r.receiveShadow=!0,t.add(r)}return{root:t,dispose(){t.traverse(r=>{r instanceof Rt&&r.geometry.dispose()});for(const r of e)r.dispose()}}}function ll(n){let t,e;const i=typeof n=="function"?n:()=>n;return{restore(s){for(const r of i())s.entities.has(r.id)||s.entities.set(r.id,{...r});e=Jt(s)?.position},simulation:{reset({state:s}){const r=i().filter($c);t=r.length?r:void 0;for(const o of i())s.entities.set(o.id,{...o});e=Jt(s)?.position},command(s,{state:r}){if(s.type!=="attack"||!t)return;const{area:o,damage:a,sourceId:c,targetId:l,id:u}=s.attack;if(c!==Jt(r)?.id||a<=0||l||u.startsWith("test-clear-"))return;const h=o.shape==="circle"?o.center:o.from,d=o.shape==="circle"?o.center:o.to;for(const f of t)Us(h,d,o.radius,f)!==void 0&&Yc(r,f)},step(s,{state:r}){const o=Jt(r);if(o){if(!o.specialFlight&&e&&e!==o.position){const a=e,c=o.position,l=sn(r),u=Nn(a,c,o.radius,l);if(u!==c){const h=Nn(u,{x:c.x,z:u.z},o.radius,l),d=Nn(u,{x:u.x,z:c.z},o.radius,l);o.position=Math.abs(h.x-u.x)>Math.abs(d.z-u.z)?h:d}}if(!o.specialFlight&&o.damageTakenMultiplier!==0&&t)for(const a of i())a.surface!=="silk"||!r.entities.has(a.id)||Us(o.position,o.position,o.radius,a)!==void 0&&(o.webbedUntilTick=r.tick+Fh.ticks);e=o.position}}},views:{obstacle:s=>Cb(s)}}}function Pb(n,t){const e=new Ft,i=yd(e,"charger"),s=Ye(e,"Stun"),r=new Dt({color:11306852}),o=Ye(e,"Crimson wake"),a=We();for(const w of bn)for(let b=0;b<3;b++){const v=w*(.54+.22*b),S=1.04-.29*b,A=-.29-.37*b;a.plate(16720452,[v,S,A-.76],[[v*.74,S,A],[v,S+.16,A-.62],[v*1.7,S+.31,A-2.91+b*.31],[v*1.23,S-.04,A-.88]]),a.rod(16755632,[v,S+.1,A-.62],[v*1.7,S+.31,A-2.91+b*.31],.042)}a.mount(o,new Dt({vertexColors:!0}),!1);const c=new Dt({color:16769404}),l=new Dt({color:16754226,opacity:.36,transparent:!0,depthWrite:!1,side:de}),u=new Dt({color:16764772,opacity:.8,transparent:!0,depthWrite:!1,side:de}),h=new Dt({color:Xr,transparent:!0,opacity:.74,depthWrite:!1});function d(w,b,v,S,A,T){const R=new Rt(b,v);return R.position.set(S,A,T),w.add(R),R}const f=Array.from({length:8},()=>d(e,new Br(.16),r,0,0,0)),p=new Bn;p.moveTo(-n.radius*.45,0),p.lineTo(-n.radius,-t),p.lineTo(n.radius,-t),p.lineTo(n.radius*.45,0);const x=d(e,new Wi(p),l,0,.052,0);x.rotation.x=-Math.PI/2;const m=d(e,new Ge(n.radius*2,.008,.095),u,0,.052,t),g=[-1,1].map(w=>{const b=d(e,new Ge(.075,.008,t),u,w*n.radius*.725,.053,t/2);return b.rotation.y=Math.atan2(w*n.radius*.55,t),b}),M=d(e,new be(n.radius,n.radius+.14,36,1,Math.PI,Math.PI),u,0,.052,0);M.rotation.x=-Math.PI/2;for(let w=0;w<3;w+=1){const b=w*Math.PI*2/3;d(s,new Ge(.12,.12,.12),c,Math.sin(b)*.62,1.64,Math.cos(b)*.62).rotation.set(.36,.48,.75)}const _=d(e,new be(n.radius+.09,n.radius+.18,8),h,0,.049,0);_.rotation.x=-Math.PI/2;const y=Sd(e,"Charger",1.07,1.83,1.83,15437637);return{root:e,update(w,b){const v=w,{kind:S,began:A}=v.phase,T=b.timeSeconds,R=T-A,I=S==="windup",E=S==="locked",P=I||E,U=S==="charging",z=S==="defeated",L=S==="approach",q=Ze?.matches??!1;x.visible=m.visible=P;for(const D of g)D.visible=P;M.visible=U,o.visible=U,o.scale.z=q?.75:.95+.12*Math.sin(R*26),l.color.setHex(E?16733744:16756289),l.opacity=E?.58:q?.4:.27+.14*Math.sin(R*15)**2,u.color.setHex(E||U?16739138:16763492),s.visible=S==="stunned",s.rotation.y=q?0:R*5.2,_.visible=!z&&(v.electrifiedUntil??0)>T;const G=ne(v),W=G?G.hp/G.maxHp:1;y.update(z?0:W),i.update({time:T,walk:L||U,flash:v.flashUntil>T,still:q,windup:Number(P),action:Number(U)}),i.body.position.y+=z?-.42:P?-.13:0,i.body.rotation.x=z?.21:P?.13:S==="recovering"?-.14:0,i.body.rotation.z=S==="stunned"&&!q?Math.sin(R*25)*.13*Math.exp(-R*2):0,f.forEach((D,O)=>{if(D.visible=!q&&(U||I),!D.visible)return;const $=(R*4+O*.127)%1;D.position.set((O%2?1:-1)*(.97+.67*$),.1+.38*Math.sin($*Math.PI),U?-1-1.8*$:.9-$),D.scale.setScalar(1-$)})},dispose(){y.dispose(),cl(e)}}}const hg=3.6,Ib=5*hg,Eh=3*hg,Lb=3.3,H0=22,kb=.45,Db=.35,Nb=.9,Ub=1.2,zb=120,Fb=20,Ob=.6,Bb=.89,ui=1e-8,dg={id:"charger-1",position:{x:0,z:-5.5}},Hb=[{id:"charger-barrier",kind:"obstacle",position:{x:0,z:1.9},facing:0,radius:1.67,halfExtents:{x:1.65,z:.26},breakable:!0},{id:"charger-wall",kind:"obstacle",position:{x:0,z:5.2},facing:0,radius:2.83,halfExtents:{x:2.8,z:.4},breakable:!1}],Gb=ll(Hb);function Fc(n,t=dg.id){const e=n.entities.get(t);return e?.kind==="charger"?e:void 0}function Yo(n,t){return Math.hypot(t.x-n.x,t.z-n.z)}function Th(n,t){Yo(n.position,t)>ui&&(n.facing=Math.atan2(t.x-n.position.x,t.z-n.position.z))}function Vb(n,t,e){return Math.abs(n.x)<=e.halfWidth-t&&Math.abs(n.z)<=e.halfDepth-t}function Wb(n,t,e,i){const s=n.position,r=yn(s,t,n.radius,e);if(!r)return t;const{obstacle:o}=r,a=o.halfExtents??{x:o.radius,z:o.radius},c=n.radius+.24;let l,u=1/0;for(const h of[-1,1])for(const d of[-1,1]){const f={x:o.position.x+h*(a.x+c),z:o.position.z+d*(a.z+c)},p=Yo(s,f);if(p<.08||!Vb(f,n.radius,i)||yn(s,f,n.radius,e))continue;const x=Us(f,t,n.radius,o)!==void 0,m=p+Yo(f,t)+(x?2*Math.min(a.x,a.z):0);m<u&&(l=f,u=m)}return l??t}function fg(n,t,e,i,s=ae){const r=Wb(n,t,e,s);Th(n,r);const o=Yo(n.position,r);if(o<=ui)return;const a=Jn(n.position,r,Math.min(1,i/o));n.position=Nn(n.position,a,n.radius,e)}function Zo(n,t,e,i){n.phase={kind:t,began:e,until:e+i}}function G0(n,t,e,i){const s=n.phase;if(s.kind!=="charging")return;const{state:r}=i,o=n.position,a=Math.sin(n.facing),c=Math.cos(n.facing),l=r.bounds??ae,u=l.halfWidth-n.radius,h=l.halfDepth-n.radius,d=Math.abs(a)>ui?(Math.sign(a)*u-o.x)/a:1/0,f=Math.abs(c)>ui?(Math.sign(c)*h-o.z)/c:1/0,p=Math.min(s.remaining,e),x=Math.max(0,Math.min(p,d,f)),m={x:o.x+a*x,z:o.z+c*x},g=Ko(r),M=yn(o,m,n.radius,g.filter(_=>!_.breakable));for(const _ of g){if(!_.breakable)continue;const y=Us(o,m,n.radius,_);y!==void 0&&(!M||y<M.fraction)&&r.entities.delete(_.id)}n.position=M?Nn(o,m,n.radius,[M.obstacle]):m,Dn({id:s.attackId,sourceId:n.id,damage:Fb,impact:"heavy",area:{shape:"capsule",from:o,to:n.position,radius:n.radius}},t,s.hits,i),s.remaining-=x,M?Zo(n,"stunned",r.timeSeconds,Ub):(s.remaining<=ui||x+ui<p)&&Zo(n,"recovering",r.timeSeconds,Nb)}function qb(n,t,e,i){const s=n.phase,r=i.state.frost?.slow??0;"until"in s&&s.kind!=="stunned"&&(s.until+=r*e),e*=1-r;const o=i.state.timeSeconds,a=(n.rootedUntil??0)>o?0:(n.slowUntil??0)>o?Ob:1;switch(s.kind){case"idle":if(o+ui<s.until)return;break;case"defeated":return;case"charging":G0(n,t,H0*a*e,i);return;case"recovering":case"stunned":o+ui>=s.until&&(n.phase={kind:"approach",began:o});return;case"locked":o+ui>=s.until&&(n.phase={kind:"charging",began:o,remaining:Eh,attackId:`${n.id}:charge:${i.state.tick}`,hits:new Map},G0(n,t,H0*a*e,i));return}const c=Yo(n.position,t.position),l=Ko(i.state),u=c<=Ib&&!yn(n.position,t.position,0,l.filter(h=>!h.breakable));if(u&&(n.lastSeen=t.position),s.kind==="windup"){if(!u){n.phase={kind:"approach",began:o};return}Th(n,t.position),o+ui>=s.until&&Zo(n,"locked",o,Db)}else u&&c<=Eh?(Th(n,t.position),Zo(n,"windup",o,kb)):n.lastSeen&&(s.kind==="idle"&&(n.phase={kind:"approach",began:o}),fg(n,n.lastSeen,l,Lb*a*e,i.state.bounds))}function sa(n,{id:t,position:e,facing:i=0,startDelaySeconds:s=0},r=null){const o=n.timeSeconds,a={id:t,kind:"charger",position:e,facing:i,radius:Bb,phase:{kind:"idle",began:o,until:o+s},lastSeen:r,flashUntil:0};return di(a,zb),n.entities.set(t,a),a}function Ed(n,{spawnOnReset:t=!0}={}){let e=[];const i=new Map;return{simulation:{reset({state:s}){i.clear(),e=typeof n=="function"?n():n;const r=Jt(s);if(r&&di(r,us),t)for(const o of e)sa(s,o)},command(s,r){if(s.type==="attack-ended"){i.delete(s.attackId);return}const o=Jt(r.state);if(s.type!=="attack"||s.attack.sourceId!==o?.id)return;const a=r.state.timeSeconds;for(const{id:c}of e){const l=Fc(r.state,c);if(!l||s.attack.targetId!==void 0&&s.attack.targetId!==c)continue;const u=l.phase,h=u.kind==="charging"&&s.attack.delivery!=="vine"&&s.attack.delivery!=="tornado"?{...s.attack,stunSeconds:0}:s.attack,d=Dn(h,l,i,r);if(d){if(l.flashUntil=a+.16,ne(l)?.hp===0)l.phase={kind:"defeated",began:a};else if(d.stunSeconds>0){const f=Math.max(a+d.stunSeconds,u.kind==="stunned"?u.until:0);Zo(l,"stunned",a,f-a)}}}},step(s,r){const o=Jt(r.state);if(!(!o||ne(o)?.hp===0))for(const{id:a}of e){const c=Fc(r.state,a);c&&qb(c,o,s,r)}}},views:{charger:s=>Pb(s,Eh)}}}const Xb=Ed([dg]),pg="gai-nhan",ru={x:1.12,z:.43},$b=[{id:"shooter-cover",kind:"obstacle",position:{x:1.55,z:-3.1},facing:0,breakable:!1,halfExtents:ru,radius:Math.hypot(ru.x,ru.z)}],Yb=ll($b);function Zb(n,t=pg){return bh(n).find(e=>e.id===t)}function Td(n){return[...n.entities.values()].some(t=>t.kind==="projectile"&&"distanceTravelled"in t)}const ou=_d(Jt),Kb={simulation:{reset(n){const t=Jt(n.state);t&&di(t,us),ia(n.state,pg,{x:0,z:-8.5}),ou.reset?.(n)},command:ou.command,step:ou.step},views:{shooter:bd,projectile:wd}},Jb="arena-1b",fr={x:.7,z:.7},Qb=[{id:"arena-barrier",kind:"obstacle",position:{x:0,z:1.9},facing:0,radius:1.67,halfExtents:{x:1.65,z:.26},breakable:!0},{id:"arena-wall",kind:"obstacle",position:{x:0,z:5.2},facing:0,radius:2.83,halfExtents:{x:2.8,z:.4},breakable:!1},{id:"arena-pillar-left",kind:"obstacle",position:{x:-5,z:-1},facing:0,radius:Math.hypot(fr.x,fr.z),halfExtents:fr,breakable:!1},{id:"arena-pillar-right",kind:"obstacle",position:{x:5,z:-1},facing:0,radius:Math.hypot(fr.x,fr.z),halfExtents:fr,breakable:!1}],au={x:0,z:0},Mr=[{title:"Húc Giáp",brief:"Húc Giáp đứng phía trên, rào gỗ và tường bê tông ở sau lưng bạn, hai bên còn đường né. Dùng Dash Strike khi nó lấy đà, hoặc né ngang khi vệt chuyển đỏ để nó phá rào và đâm tường.",tip:"Vệt vàng còn xoay theo bạn. Khi vệt chuyển đỏ, né ngang để Húc Giáp phá rào rồi choáng ở tường bê tông.",playerStart:au,chargers:[{id:"arena-charger-1",position:{x:0,z:-5.5}}],shooters:[]},{title:"Gai Nhãn",brief:"Gai Nhãn đứng lệch về góc trái, trụ bê tông bên trái có thể chặn đạn. Đi ngang khi vệt ngắm chuyển đỏ, đợi cả ba viên bay qua rồi áp sát trong 2,4 giây hồi thế.",tip:"Ba viên bay cùng một hướng. Đi ngang hoặc nấp sau trụ bê tông, rồi áp sát sau viên thứ ba.",playerStart:au,chargers:[],shooters:[{id:"arena-shooter-2",position:{x:-9.5,z:-7},firstAimSeconds:.5}]},{title:"Húc Giáp và Gai Nhãn",brief:"Húc Giáp phía trước, Gai Nhãn ở góc chéo bên phải. Phát bắn đầu đến khoảng 0,5 giây sau cú húc đầu. Giữ một lượt Dash cho cú húc, đi ngang tránh loạt đạn, hoặc lao theo búa qua nhóm quái.",tip:"Giữ một lượt Dash cho cú húc. Dụ Húc Giáp vào tường hoặc trụ, rồi ném búa về phía Gai Nhãn.",playerStart:au,chargers:[{id:"arena-charger-3",position:{x:0,z:-5.5}}],shooters:[{id:"arena-shooter-3",position:{x:9.5,z:-7.5},firstAimSeconds:.7}]}],jb=new Set(["charger","shooter","projectile","hammer","electric-field","special-landing"]);function tw(n){const t=Number(n);return Number.isInteger(t)&&t>=1&&t<=Mr.length?t-1:0}function ew(n=0){const t=ll(Qb),e=Ed(Mr.flatMap(f=>f.chargers),{spawnOnReset:!1}),i=_d(Jt),s={simulation:i,views:{shooter:bd,projectile:wd}};let r,o=n,a="intro",c=[],l={hp:0,energy:0};function u(f,p){const{state:x}=f;for(const y of[...x.entities.values()])jb.has(y.kind)&&x.entities.delete(y.id);const m=Jt(x),g=ne(m);if(!m||!g)return;const M=Mr[p];m.position=M.playerStart,m.facing=Math.PI,m.specialFlight=null,m.staggerUntilTick=0,m.primaryPressedTick=null,m.primaryHeld=!1,m.electrifiedUntil=0,m.slowUntil=0;const{dash:_}=m;m.nextThrowTick=0,_.endTick=null,_.lastStartTick=-1/0,_.blocked=!1,_.readyTicks=_.readyTicks.map(()=>0),t.restore(x),Ao.simulation?.reset?.(f),e.simulation?.reset?.(f),i.reset?.(f),c=[];for(const y of M.chargers)c.push(sa(x,y,M.playerStart));for(const{id:y,position:w,firstAimSeconds:b}of M.shooters){const v=Math.atan2(M.playerStart.x-w.x,M.playerStart.z-w.z),S=ia(x,y,w,v);S.phaseEndsAt=x.timeSeconds+b,S.lastSeen=M.playerStart,c.push(S)}o=p,a="intro",l={hp:g.hp,energy:m.energy}}function h(f){return c.every(p=>(ne(p)?.hp??0)===0)&&!Td(f)}return{modules:{obstacles:t,chargers:e,shooters:s,waves:{simulation:{reset(f){r=f,Qm(f.state,Jb),u(f,n)},step(f,{state:p}){if(a!=="fighting")return;const x=Jt(p);if(!x)return;if(ne(x)?.hp===0){a="defeat";return}x.dash.endTick===null&&!qs(x,p.tick)&&!il(p)&&h(p)&&(a=o===Mr.length-1?"victory":"cleared")}}}},status(){return{wave:o+1,waveCount:Mr.length,phase:a,spec:Mr[o],enemies:c,startEnergy:l.energy,startHp:l.hp}},begin(){a==="intro"&&(a="fighting")},advance(){a==="cleared"&&r&&u(r,o+1)},replay(){if(!r||a==="intro")return;const f=Jt(r.state),p=ne(f);!f||!p||(p.hp=l.hp,f.energy=l.energy,u(r,o))}}}function nw(n){const t=n,e=new Ft,i=pd(),s=ld("storm");for(const o of[-1,1])s.add(14,.93,(a,c)=>{const l=Math.sin(Math.PI*a);return[o*(.16+l*.24+l*c*.165),1.12-a*.28,-a*(o>0?3.1:2.25)]});const r=new Rt(s.finish(),new Dt({vertexColors:!0,side:de,transparent:!0,depthWrite:!1}));return r.name="Mijonia trail",e.add(i.root,r),{root:e,update(o,{timeSeconds:a}){const c=t.phase==="grounded",l=a-t.phaseStartedAt;r.visible=!c&&!Ze?.matches,r.scale.z=Math.min(1,l*9),i.root.position.y=c?.29:1.12,i.root.rotation.x=c?-Math.PI/2:-Math.PI/2+l*16},dispose(){r.geometry.dispose(),r.material.dispose(),i.dispose()}}}function iw(n){const t=n,e=new Ft,i=qr(e,"electric-perimeter"),s=new Hi(t.radius,64),r=new be(t.radius-.08,t.radius,64),o=new be(t.radius-.08,t.radius,64),a=new Dt({color:16758272,transparent:!0,depthWrite:!1}),c=new Dt({color:Wr,transparent:!0,depthWrite:!1}),l=new Dt({color:16772983,transparent:!0,depthWrite:!1}),u=new Rt(o,l),h=[new Rt(s,a),new Rt(r,c),u];for(const[d,f]of h.entries())f.rotation.x=-Math.PI/2,f.position.y=.014+d*.003,e.add(f);return{root:e,update(d,{timeSeconds:f}){const p=f-t.createdAt,x=Math.min(1,(t.expiresAt-f)/.45),m=Ze?.matches??!1,g=m?.62:p*2%1;i.field(m?0:p,t.radius,x),a.opacity=.17*x,c.opacity=.33*x,l.opacity=.32*(1-g)*x,u.scale.set(.2+g*.8,.2+g*.8,1)},dispose(){i.dispose();for(const d of[s,r,o])d.dispose();for(const d of[a,c,l])d.dispose()}}}const sw=Math.round(1/Ue.stepSeconds),rw=8,ow=17,aw=15,cw=28,lw=14,V0=.34,uw=2.2,hw=Math.round(3/Ue.stepSeconds),dw=.35,fw=new Set(["target","charger","shooter","boss","rift"]);function pw(n,t,{state:e}){const i=e.bounds??ae,s=Math.max(-i.halfWidth,Math.min(i.halfWidth,t.x))-n.position.x,r=Math.max(-i.halfDepth,Math.min(i.halfDepth,t.z))-n.position.z,o=Math.hypot(s,r);if(!Number.isFinite(o)||o<.001)return;const a=Math.min(1,rw/o),c=sn(e).filter(h=>!h.breakable),l={x:n.position.x+s*a,z:n.position.z+r*a},u={id:bp,kind:"hammer",position:n.position,facing:Math.atan2(s,r),radius:V0,throwId:`mjolnir-${e.tick}`,landingPoint:Nn(n.position,l,V0,c),phase:"outbound",phaseStartedAt:e.timeSeconds};e.entities.set(u.id,u)}function mg(n,t,e){n.phase=t,n.phaseStartedAt=e}function mw(n,t){const e={id:`${n.throwId}-field`,kind:"electric-field",position:n.position,radius:uw,facing:0,createdAt:t.timeSeconds,expiresAt:(t.tick+hw)*Ue.stepSeconds,contacts:new Map};return t.entities.set(e.id,e),e}function gw(n,t,e,i){if(n.phase==="grounded")return!1;const s=n.phase==="outbound",r=s?n.landingPoint:t.position,o=n.position,a=r.x-o.x,c=r.z-o.z,l=Math.hypot(a,c),u=(s?ow:aw)*e,h=l<=u,d=`${n.throwId}-${n.phase}`;if(l>0){const f=h?r:{x:o.x+a/l*u,z:o.z+c/l*u};n.position=f,n.facing=Math.atan2(a,c),i.dispatch({type:"attack",attack:{id:d,sourceId:t.id,area:{shape:"capsule",from:o,to:f,radius:n.radius},damage:Qn(t.hero,s?cw+t.hammerBonus:lw+t.hammerBonus/2),impact:"light",delivery:"thrown-hammer"}})}return h?(i.dispatch({type:"attack-ended",attackId:d}),s?(mg(n,"grounded",i.state.timeSeconds),!0):(t.nextThrowTick=mi(t,i.state.tick,sw),i.state.entities.delete(n.id),!1)):!1}function xw(n,t,e,i){const{state:s}=i,r={shape:"circle",center:n.position,radius:n.radius},o=Math.min((s.tick+1)*e,n.expiresAt);for(const a of s.entities.values()){if(!fw.has(a.kind))continue;const c=n.contacts.get(a.id);if(c==="exited")continue;const l=ne(a);if(!l||l.hp<=0||!Un(r,a)){c==="inside"&&n.contacts.set(a.id,"exited");continue}if(a.slowUntil=Math.max(a.slowUntil??0,o),c==="inside")continue;n.contacts.set(a.id,"inside");const h=Fc(s,a.id)?.phase.kind==="charging"||a.kind==="rift"&&a.strike?.armored||a.kind==="boss"&&!ea(s)?.pose.interruptible?0:dw,d=`${n.id}-${a.id}`;i.dispatch({type:"attack",attack:{id:d,sourceId:t.id,targetId:a.id,area:{shape:"circle",center:a.position,radius:0},damage:0,impact:"light",stunSeconds:h}}),i.dispatch({type:"attack-ended",attackId:d})}}const uc={simulation:{command(n,t){if(n.type!=="secondary")return;const{state:e}=t,i=Jt(e);if(!i||i.hero&&i.hero.form!=="storm")return;const s=wu(e);s?.phase==="grounded"?mg(s,"returning",e.timeSeconds):!s&&e.tick>=i.nextThrowTick&&n.aim&&!il(e)&&i.primaryPressedTick===null&&!qs(i,e.tick)&&e.tick>=i.staggerUntilTick&&pw(i,n.aim,t)},step(n,t){const{state:e}=t;let i=Gg(e);i&&e.timeSeconds>=i.expiresAt&&(e.entities.delete(i.id),i=void 0);const s=Jt(e);if(!s)return;const r=wu(e);r&&gw(r,s,n,t)&&!i&&(i=mw(r,e)),i&&xw(i,s,n,t)}},views:{hammer:nw,"electric-field":iw}},vw=5600,Ad="kharvex",Rd={hunt:["Áp sát",0],pounce:["Vồ mồi",.9],first:["Song liềm I",.6],second:["Song liềm II",.55],side:["Đảo sườn",.35],hook:["Móc sườn",.6],chop:["Bổ dọc",.85],recover:["Hở sườn",1.4],stuck:["Kẹt càng",3.6]};function Oc(n){return n.entities.get(Ad)}function Mw(n){return n<=35?3:n<=70?2:1}function _w(n){const t={x:0,z:-8},e={kind:"boss",id:Ad,position:t,start:t,end:t,radius:1.08,facing:0,stage:"hunt",phase:1,elapsed:0,side:1};return di(e,vw),n.entities.set(e.id,e),e}function gg(n){return Math.min(1,n.elapsed/(Rd[n.stage][1]||1))}const _r=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function cu(n,t,e){return{x:n.x+Math.sin(t)*e,z:n.z+Math.cos(t)*e}}function lu(n,t){const{halfWidth:e,halfDepth:i}=os;return{x:Math.max(t-e,Math.min(e-t,n.x)),z:Math.max(t-i,Math.min(i-t,n.z))}}function yw(n,t){const e=n.area;if(!e)return!1;if(e.shape==="lane"&&e.landing)return _r(n.end,t.position)<=e.width/2+t.radius;const i=t.position.x-n.start.x,s=t.position.z-n.start.z,r=n.facing+(e.shape==="arc"?e.angle:0),o=Math.abs(i*Math.cos(r)-s*Math.sin(r)),a=s*Math.cos(r)+i*Math.sin(r);if(e.shape==="lane")return Math.hypot(Math.max(0,o-e.width/2),Math.max(0,-a,a-e.length))<=t.radius;const c=Math.max(0,Math.atan2(o,a)-e.spread),l=Math.hypot(o,a),u=Math.max(0,Math.min(e.length,l*Math.cos(c)));return Math.hypot(l*Math.sin(c),l*Math.cos(c)-u)<=t.radius}function Sw(n){const t=new Map;let e=[],i=0,s=-1;function r(l,u){l.stage=u,l.elapsed=0,l.area=void 0,l.start=l.end=l.position}function o(l,u,h){const d=e.shift(),f=u.position,p=_r(l.position,f),x=Math.atan2(f.x-l.position.x,f.z-l.position.z);if(!d||(d==="first"||d==="second"||d==="hook"||d==="chop")&&p>(d==="chop"?4:d==="hook"?3.6:3)+u.radius)return e=[],r(l,"recover");if(r(l,d),d==="side"){const m=Math.sin(x-l.facing);l.side=Math.abs(m)>.05?Math.sign(m):-s;const g=cu(l.position,l.facing+l.side*Math.PI/2,3);if(_r(g,lu(g,l.radius))>1e-6||yn(l.position,g,l.radius,sn(h)))return e.shift(),o(l,u,h);l.end=g;return}d!=="second"&&(l.facing=x),d==="pounce"?(l.end=lu(cu(l.position,x,Math.max(0,p-1.1)),l.radius),_r(l.start,l.end)>1e-6&&(l.facing=Math.atan2(l.end.x-l.start.x,l.end.z-l.start.z)),l.area={shape:"lane",length:_r(l.start,l.end),width:2.6,landing:!0}):d==="chop"?l.area={shape:"lane",length:4,width:1.8,landing:!1}:(l.side=d==="hook"||d==="second"?-l.side:s,l.area=d==="hook"?{shape:"arc",angle:0,spread:.43,length:3.6}:{shape:"arc",angle:.52*l.side,spread:.92,length:3})}function a(l,u,h,d){const f=ne(l);l.phase=Mw(100*f.hp/f.maxHp);const p=_r(l.position,u.position),x=Math.atan2(u.position.x-l.position.x,u.position.z-l.position.z),m=Math.sin(x-l.facing);if(l.facing=x,p>(l.phase===2?2.85:9)){const g=d.timeSeconds<(l.slowUntil??0)?.73:1;l.position=lu(cu(l.position,x,h*8.4*g),l.radius);return}s=Math.abs(m)>.12?Math.sign(m):-s,e=["first","second"],(l.phase===3||l.phase===1&&p>3)&&e.unshift("pounce"),l.phase>=2&&e.push("side","hook"),l.phase===3&&e.push("first","second"),l.phase>1||i>=2?e.push("chop"):i++,o(l,u,d)}function c(l,u,h){if(!l.area||(l.impact={area:l.area,facing:l.facing,start:l.start,age:0},!yw(l,u)))return;const d=l.stage==="chop";Dn({id:"kharvex-"+h.state.tick,sourceId:l.id,targetId:u.id,area:{shape:"circle",center:l.start,radius:l.area.length+1.3},damage:d?20:8,impact:d?"heavy":"light"},u,new Map,h)}return{reset(){e=[],i=0,s=-1,t.clear()},command(l,u){if(l.type==="attack-ended"&&t.delete(l.attackId),l.type!=="attack")return;const h=Oc(u.state);!h||l.attack.targetId&&l.attack.targetId!==h.id||Dn({...l.attack,stunSeconds:0},h,t,u)},step(l,u){const{state:h}=u,d=Oc(h);if(!d||!ne(d)?.hp)return;const f=n(h);if(!f)return;const p=l*(1-(h.frost?.slow??0));if(d.impact&&(d.impact.age+=p,d.impact.age>=.19&&(d.impact=void 0)),d.stage==="hunt")return a(d,f,p,h);d.elapsed+=p;const x=gg(d);if((d.stage==="side"||d.stage==="pounce")&&(d.position=Jn(d.start,d.end,d.stage==="side"?x:Math.max(0,5*x-4))),!(x<1-1e-8)){if(d.stage==="recover"||d.stage==="stuck")return r(d,"hunt");if(c(d,f,u),d.stage==="chop")return i=0,r(d,"stuck");o(d,f,h)}}}}const bw=new B(0,1,0);function $n(n,t=0,e=0,i=0){const s=new Ft;return n.add(s),s.position.set(t,e,i),s}function ww(){const n=new Ft;n.name="Kharvex · Đao Dực";const t=$n(n),e=new ie({color:1384500,metalness:.3}),i=new ie({color:1541244,flatShading:!0}),s=new ie({color:4577466,flatShading:!0}),r=new ie({color:16360774,flatShading:!0}),o=(A,T=1)=>new Dt({color:A,transparent:T<1,opacity:T,side:de,depthWrite:T===1}),a=o(16775855),c=o(16747060),l=new Hn,u=new Jo(1,1,5),h=new ze(.67,1,1,6);function d(A,T,R,I=0,E=0,P=0){const U=new Rt(T,R);return U.position.set(I,E,P),U.castShadow=R instanceof ie,A.add(U),U}function f(A,T,R,I){const E=d(A,l,T,...R);return E.scale.set(...I),E}function p(A,T,R,I,E,P=!1){const U=new B(...I).sub(new B(...R)),z=d(A,P?u:h,T);return z.position.set(...R).addScaledVector(U,.5),z.scale.set(E,U.length(),E),z.quaternion.setFromUnitVectors(bw,U.normalize()),z}f(t,e,[0,1.43,-.1],[1.08,.88,1.44]);for(let A=0;A<4;A++)f(t,A===3?r:i,[0,1.6-A*.19,-.6-A*.49],[.96-.14*A,.69-.08*A,.95]),f(t,s,[0,2.19-A*.26,-.62-A*.49],[.19,.17,.49]);f(t,i,[0,1.97,.2],[1.19,.93,.98]);const x=$n(t,0,2.6,.65);f(x,e,[0,0,.14],[.91,.58,.83]),f(x,s,[0,.29,.1],[.98,.42,.86]),f(x,r,[0,.58,.12],[.23,.28,.82]),p(x,i,[0,.05,.52],[0,-.34,1.17],.36,!0);function m(A,T){const R=new Bn;return A.forEach(([I,E],P)=>P?R.lineTo(I,E):R.moveTo(I,E)),new Hr(R,{depth:T,bevelThickness:.026,bevelSize:.026,bevelSegments:1})}const g=m([[0,0],[.3,.4],[.37,1.14],[.07,1.81],[-.68,2.32],[-.22,1.59],[-.16,1.1],[-.34,1.24],[-.19,.66],[-.3,.76]],.18),M=m([[.04,.1],[.24,.48],[.29,1.12],[.03,1.74],[-.54,2.19],[-.13,1.6],[.01,1.05]],.02),_=[-1,1].map(A=>{const T=$n(t);T.scale.x=A;const R=$n(x);R.scale.x=A,f(R,c,[.57,.13,.46],[.42,.27,.32]),f(R,a,[.53,.19,.64],[.28,.16,.2]).rotation.z=.46,p(R,e,[.25,.36,.13],[.92,1.02,-.83],.07),p(R,r,[.92,1.02,-.83],[1.38,1.4,-1.51],.105,!0),p(R,r,[.41,-.19,.58],[.2,-.46,1.1],.14,!0);const I=[-1,0,1].map(G=>{const W=$n(T,.37,1.03,G*.63),D=[1.07,.24,G*.52];return p(W,e,[0,0,0],D,.18),f(W,i,D,[.32,.35,.45]),p(W,s,D,[1.45,.61,G*.81],.16,!0),p(W,e,D,[1.61,-1.04,G*.95],.2,!0),W}),E=$n(T,.59,2.11,-.36),P=o(15173682,.74);for(const G of[0,1]){const W=$n(E);W.rotation.y=-.28*G;const D=[.46,.58,-3.65+G*.86];f(W,P,[.22,.33,D[2]/2],[.56,.11,-D[2]/2]).rotation.x=.16,p(W,r,[0,0,0],D,.071),p(W,e,[.68,.33,-1.32],D,.067,!0);for(let O=1;O<4;O++)p(W,r,[.12*O,.13*O,D[2]*O/5],[.53,.15*O,D[2]*(O+1)/5],.032,!0)}const U=$n(T,.92,2.05,.19);f(U,e,[0,0,0],[.65,.68,.65]),f(U,c,[.05,.25,.05],[.47,.54,.46]),p(U,i,[.21,.09,0],[1.16,.81,-.92],.39,!0);const z=$n(U);p(z,i,[0,0,0],[1.08,-.51,.88],.39),f(z,r,[1.08,-.51,.88],[.34,.39,.39]);const L=$n(z,1.08,-.51,.88),q=o(8256227);d(L,g,e,0,0,-.09);for(const G of[-.133,.109])d(L,M,q,0,0,G);return{sign:A,legs:I,wing:E,arm:z,blade:L,hot:q,amber:P}}),y=new Hi(1,48),w=d(n,y,o(264720,.55),0,.046,0);w.rotation.x=-Math.PI/2,w.scale.set(1.64,1.28,1);function b(A){const T=$n(n),R=o(A?16764781:16727333,.3),I=o(A?16775882:16751687,.96),E=d(T,new be(.93,1,48),I,0,.014,0);E.rotation.x=-Math.PI/2;const P=o(16729124,.44),U=d(T,y,P);U.rotation.x=-Math.PI/2;const z=(D,O)=>{const $=new ue,Y=new Vt(new Float32Array(198),3);$.setAttribute("position",Y);const K=[];for(let ct=0;ct<64;ct+=2)K.push(ct,ct+1,ct+2,ct+2,ct+1,ct+3);$.setIndex(K);const et=d(T,$,D,0,O?.013:0,0);return et.frustumCulled=!1,(ct,j)=>{for(let ut=0;ut<=32;ut++){const pt=ut/16-1,dt=ct.length*j,F=O?Math.max(0,dt-.095):0;if(ct.shape==="arc"){const nt=ct.angle+pt*ct.spread;Y.setXYZ(ut*2,Math.sin(nt)*F,0,Math.cos(nt)*F),Y.setXYZ(ut*2+1,Math.sin(nt)*dt,0,Math.cos(nt)*dt)}else Y.setXYZ(ut*2,pt*ct.width/2,0,F),Y.setXYZ(ut*2+1,pt*ct.width/2,0,dt)}Y.needsUpdate=!0}},L=z(R,!1),q=z(I,!0),G=z(I,!0),W=[-1,1].map(()=>d(T,h,I));return(D,O,$,Y=D.start,K=D.facing)=>{if(T.visible=!!$,!$)return;const et=Y.x-D.position.x,ct=Y.z-D.position.z;T.position.set(et*Math.cos(D.facing)-ct*Math.sin(D.facing),A?.14:.084,ct*Math.cos(D.facing)+et*Math.sin(D.facing)),T.rotation.y=K-D.facing;const j=$.shape==="lane"&&$.landing;E.visible=U.visible=j,j&&(P.opacity=A?O*.55:.36+.27*O,E.position.z=U.position.z=$.length,E.scale.setScalar($.width/2),U.scale.setScalar($.width/2)),R.opacity=A?.57*O:j?.08:.26+.19*O,I.opacity=A?O:.95,A||I.color.setHex(O>.78?16774335:16746818),L($,1),q($,1),G($,O),W.forEach((ut,pt)=>{const dt=pt*2-1,F=$.shape==="arc"?$.angle+dt*$.spread:0;ut.rotation.set(Math.PI/2,F,0,"YXZ"),ut.scale.set(.042,$.length,.042),ut.position.set($.shape==="lane"?$.width*dt/2:Math.sin(F)*$.length/2,.02,Math.cos(F)*$.length/2)})}}const v=b(!1),S=b(!0);return{root:n,update(A,T){const R=A,I=gg(R),E=Ze?.matches,P=R.stage,U=P==="pounce",z=P==="side",L=P==="chop",q=P==="stuck",G=P==="first"||P==="second"||P==="hook",W=q||P==="recover",D=E?0:Math.sin(T.timeSeconds*4),O=z?.58*Math.sin(I*Math.PI):U&&I>.8?Math.sin((I-.8)*5*Math.PI):0;t.position.y=O+.035*D,t.rotation.x=q?.34:U?.25*Math.min(1,I*2):L?-.13:0,x.rotation.x=U?.42*I:W?.22:-.09,c.color.setHex(W?10616810:R.phase===3?16727840:16749863);for(const{sign:$,arm:Y,blade:K,wing:et,hot:ct,legs:j,amber:ut}of _){const pt=L||G&&$===R.side,dt=pt?Math.max(0,(I-.79)/.21)**2:0,F=z&&R.side===$;ut.color.setHex(F?16772476:15173682),et.rotation.y=F?-1.37:W?-.2:-.49-.09*R.phase-D*.056,et.rotation.x=F?.24:-.26,ct.color.setHex(pt?I>.78?16777150:16742709:q?5611160:9371631),Y.rotation.y=L?-.98:q?-1.06:pt?.18:-.17,Y.rotation.x=pt?-.45-.28*I:q?.22:.18,K.rotation.x=pt?.5-.36*I:q?2.47:U?2.1:1.41,Y.rotation.x+=dt*1.04,pt&&!L&&(Y.rotation.y-=1.3*dt),K.rotation.x+=dt*1.64,K.rotation.z=L?.27:pt?-.39:.22,j.forEach((nt,rt)=>{nt.rotation.z=U?.2*I:0,nt.rotation.y=P==="hunt"&&!E?.27*Math.sin(T.timeSeconds*20+rt*3+$):0})}v(R,I,R.area),S(R,1-(R.impact?.age??0)/.19,R.impact?.area,R.impact?.start,R.impact?.facing)},dispose(){const A=new Set;n.traverse(T=>{T instanceof Rt&&(A.add(T.geometry),A.add(T.material))}),A.forEach(T=>T.dispose())}}}const Bc=16726826,hc=16757547,Is=wr.inner/wr.outer;function Pn(n,t,e=0){return[Math.sin(n)*t,e,Math.cos(n)*t]}function Es(n,t,e,i,s){const r=e?new be(e,i,64):new Hi(i,64),o=new Rt(r,t);return o.rotation.x=-Math.PI/2,o.position.y=s,n.add(o),o}function W0(n,t){const e=t?Is:0,i=new be(e,1,40,8),s=i.getAttribute("position"),r=[];for(let c=0;c<s.count;c++){const l=(Math.hypot(s.getX(c),s.getY(c))-e)/(1-e),u=t?Math.sin(Math.PI*l)**2:(1-l)**2;r.push(u,u,u)}i.setAttribute("color",new Vt(r,3));const o=new Dt({vertexColors:!0,transparent:!0,depthWrite:!1,blending:Lo}),a=new Rt(i,o);return a.rotation.x=-Math.PI/2,a.position.y=.057,n.add(a),a}function Ew(n,t,e,i){function s(r,o){const a=(r-.5)*(i?2.38:3.41),c=.95-o*Math.sin(Math.PI*r)**.8,l=Math.sin(a)*c,u=Math.cos(a)*c;return e?[u*.38,.83+l*.85,.54+u*.29]:[l,.24+r*.88,u*.94-.14]}for(let r=0;r<28;r++){const o=r/28,a=(r+1)/28;for(const c of[!1,!0]){const l=c?.075:0,u=c?.29:.075,h=c?t:16776930;n.triangle(s(o,l),s(a,l),s(a,u),h),n.triangle(s(o,l),s(a,u),s(o,u),h)}}}function Tw(n,t){for(let e=0;e<14;e++){const i=e*Math.PI/7;let s=Pn(i,t?Is+.03:.07,.075);for(let r=1;r<=5;r++){const o=t?.45+.1*r:.07+r*.18,a=i+Math.sin(e*9+r*5)*.14,c=Pn(a,o,.075);n.rod(Bc,s,c,.017,.012,4),r===3&&n.rod(16748868,c,Pn(a+.14,o+.12,.076),.016,0,4),s=c}}}function uu(n,t,e){const i=We();if(e==="scythe"||e==="reaper"||e==="shield"){const r=e==="shield",o=r?5611263:e==="reaper"?16749078:6613407;if(Ew(i,o,r,e==="reaper"),r)for(const a of bn)i.plate(4689663,[a*.62,.89,.44],[[0,1.67,.53],[a*.72,1.09,.35],[a*.71,.55,.37],[0,.08,.62],[a*.54,.64,.51],[a*.52,1.03,.44]]),i.rod(9497599,[0,1.67,.53],[a*.73,1.09,.35],.043,.01),i.rod(9497599,[0,.08,.62],[a*.71,.55,.37],.038,.018),i.rod(8183039,[a*.61,1.26,.43],[a*.84,1.57,.16],.073);for(let a=0;a<8;a++){const c=a*Math.PI/4;i.rod(a%2?o:16777178,[0,.76,.67],[.41*Math.cos(c),.76+.52*Math.sin(c),.87],.082)}}else if(e==="spore"){for(const r of bn)for(let o=0;o<3;o++){const a=[r*(.52+.2*o),2.25-o*.75,.18-o*.24];i.plate(o===1?11815133:15235327,[r*.35,.67-o*.16,.06-o*.23],[[0,0,0],[r*.19,1.11-o*.48,.05-o*.24],a,[r*.62,.7-o*.29,.1-o*.22]]),i.rod(16763903,[0,.06,0],a,.056)}for(let r=0;r<14;r++)i.oval(r%2?16760831:15033599,...Pn(r*2.4,.28+r*.041,.4+r%5*.4),.059,.14,.061,5)}else if(e==="ring"||e==="stomp"){Tw(i,e==="ring");const r=e==="ring"?25:16;for(let o=0;o<r;o++){const a=o*2*Math.PI/r;if(e==="ring"){const c=.71+.14*Math.sin(4*o),l=Pn(a+.044,c+.07,1.1+.59*Math.sin(o*7));i.rod(5514037,Pn(a,c,.04),l,.104,0,4),i.rod(Bc,Pn(a,c-.106,.07),l,.021),i.rod(16738857,Pn(a+.11,c,.06),l,.013)}else i.rod(o%2?Bc:16750663,Pn(a,.26,.05),Pn(a,.58+.3*Math.sin(o*3),.42+o%3*.28),.079)}}else if(e==="warden")for(const r of bn){const o=[r*.62,1.18,0],a=[r*.29,2.14,0];i.rod(7288897,[r*.22,.04,0],o,.17,.202),i.rod(4661554,o,a,.202),i.rod(hc,[r*.46,1.18,0],a,.038),i.rod(16768868,[r*.16,.04,0],[r*.46,1.18,0],.057,.027)}if(e==="miner"||e==="warden")for(let r=0;r<15;r++){const o=r*2.4,a=Pn(o,.39+.17*(r%4),.81+Math.sin(r*7)*.66);i.rod(r%2?16739601:16760099,[0,.06,0],a,.143),i.rod(16774829,[0,.16,0],Pn(o,.44,a[1]*.71),.077),e==="miner"&&i.oval(r%2?16745506:6829095,...Pn(o,.73,a[1]+.19),.074,.18,.067,4)}const s=i.mount(n,t,!1);return s.name=e+" impact",s}function Aw(n,t){const{species:e}=t,i=e==="warden",s=e==="miner",r=e==="spore",o=Ye(n,"Strike warning"),a=new Dt({transparent:!0,opacity:.24,depthWrite:!1,side:de}),c=new Dt({side:de}),l=Es(o,a,0,1,.038),u=Ye(o,"Hollow band"),h=Ye(o,"Pincer mark");if(i){Es(u,a,Is,1,.038),Es(u,c,Is,Is+.023,.051);const A=We();for(const T of bn)A.plate(hc,[T*.39,.081,0],[[0,.08,.55],[T*.55,.08,.17],[T*.49,.08,-.21],[0,.08,-.55],[T*.28,.08,0]]),A.rod(hc,[0,.08,0],[0,.08,T*.23],.099,0,4);A.mount(h,new Dt({vertexColors:!0}),!1)}Es(o,c,i?.974:.953,1,.05);const d=Es(o,c,.976,1,.055),f=s?ug(n):void 0,p=Ye(n,"Strike resolved"),x=new Dt({vertexColors:!0,transparent:!0,depthWrite:!1}),m=new Dt({transparent:!0,depthWrite:!1,side:de});x.forceSinglePass=!0;const g=W0(p,!1),M=i?W0(p,!0):void 0,_=uu(p,x,e),y=i?uu(p,x,"stomp"):void 0,w=i?uu(p,x,"ring"):void 0,b=Es(p,m,.967,1,.062),v=i?Es(p,m,Is,Is+.023,.062):void 0,S=e==="scythe"||e==="shield"||e==="reaper";return b.visible=!S,(A,T)=>{const{strike:R,position:I,blast:E}=t,P=R?Math.min(1,Math.max(0,(t.until-A)/R.windup)):1,U=1-P;if(o.visible=!!R,f&&(f.visible=!!R),R){const L=R.armored||s;a.color.setHex(L?16720161:r?12138239:16741408),c.color.setHex(L?16729146:r?16033023:16764520),a.opacity=.17+.22*U,o.position.set(R.center.x-I.x,0,R.center.z-I.z),o.scale.set(R.radius,1,R.radius),l.visible=!R.innerRadius,u.visible=!!R.innerRadius,h.visible=i&&!R.armored;const q=(R.innerRadius??0)/R.radius;if(d.scale.setScalar(q+(1-q)*P),f){const G=T?1:Math.min(1,U*3);f.position.set(o.position.x*G,.32+(1-G)*(1.49+8*G),o.position.z*G),f.scale.setScalar(1+.37*U)}}const z=E?(A-E.start)/(S?.24:.37):1;if(p.visible=!!E&&z>=0&&z<1,E&&p.visible){const L=T?.36:z,q=Math.min(1,.35+L*3.4),G=!!E.innerRadius,W=i&&!!E.armored&&!G;_.visible=!G&&!W,w&&v&&y&&M&&(w.visible=v.visible=M.visible=G,y.visible=W),g.visible=!G,p.position.set(E.center.x-I.x,0,E.center.z-I.z),p.rotation.y=E.facing+(E.slash===2?-1:1)*(S&&e!=="shield"?(L-.36)*1.5:0),p.scale.set(E.radius,1,E.radius);const D=S?q:.68+L*.52;_.scale.set((E.slash===2?-1:1)*D,q*(1-.5*L*L),S?1:D),w&&y&&(w.scale.y=y.scale.y=q),m.color.setHex(G||W||s?Bc:r?16749567:hc),x.opacity=m.opacity=Math.min(1,(1-z)*1.7);const O=G&&M?M.material:g.material;O.color.setHex(e==="shield"?4229887:e==="scythe"?3206026:m.color.getHex()),O.opacity=(G?.22:.73)*(1-z)}return{progress:U,action:Math.max(0,1-z)}}}function Rw(n){const t=n,e=new Ft,i=yd(e,t.species),s=Ye(e,"Ground"),r=Aw(s,t),o=new Rt(new be(t.radius+.09,t.radius+.16,36),new Dt({color:Xr}));o.position.y=.05,o.rotation.x=-Math.PI/2;const a=t.species==="shield"?new Rt(new be(1.01,1.08,24,1,-5*Math.PI/6,2*Math.PI/3),new Dt({color:7782143})):void 0;a&&(a.rotation.x=-Math.PI/2,a.position.y=.065,e.add(a));const c=t.species==="warden",l=c?2.6:t.species==="reaper"?1.35:1.95,u=new Rt(new Hn(.14),new Dt({color:16770427}));u.position.y=l+.19,s.add(o,u);const h=Sd(e,t.species,l*.5,c?2.43:1.53,c?2.43:1.36),d=ne(t);return{root:e,update(f,p){const x=p.timeSeconds,m=Ze?.matches??!1;s.rotation.y=-t.facing,h.update(d.hp/d.maxHp),u.visible=t.phase==="stunned",o.visible=(t.electrifiedUntil??0)>x;const{progress:g,action:M}=r(x,m);a&&(a.visible=t.guarding),i.update({time:x,walk:t.phase==="approach"&&x>=t.until,still:m,flash:x<t.flashUntil,windup:g,action:M,slash:t.strike?.slash,lastSlash:t.blast?.slash,guard:t.guarding,exposed:t.phase==="recovery",blocked:x<(t.blockUntil??0)})},dispose(){h.dispose(),cl(e)}}}const Hc={warden:{name:"Hộ Vệ Khe Nứt",hp:480,radius:1.1,speed:3.8,reach:12},spore:{name:"Bào Tử",hp:70,radius:.74,speed:2.4,reach:12},scythe:{name:"Liềm Gác",hp:85,radius:.62,speed:4.7,reach:2.2},reaper:{name:"Liềm Tốc",hp:45,radius:.48,speed:6.2,reach:1.5},shield:{name:"Khiên Thép",hp:90,radius:.76,speed:3.1,reach:1.9},miner:{name:"Phóng Mìn",hp:60,radius:.68,speed:2.45,reach:14}};function Cd(n,t){const{radius:e,hp:i}=Hc[t.species],s={id:t.id,species:t.species,kind:"rift",position:t.position,facing:Math.atan2(-t.position.x,-t.position.z),radius:e,phase:"approach",until:n.timeSeconds+t.delay,flashUntil:0,get guarding(){return this.species==="shield"&&(this.phase==="approach"||this.phase==="windup")},get damageTakenMultiplier(){return this.species==="warden"&&this.phase==="recovery"?1.5:1}};return di(s,i),n.entities.set(s.id,s),s}function Cw(n,t,e){if(!n.guarding||t.delivery==="tornado"||t.delivery==="vine")return!1;const{id:i,area:s}=t;if(i.startsWith("test-clear-")||i.startsWith("burn:")||i.includes("-tick-")||i.startsWith("rain:"))return!1;const r=s.shape==="capsule"&&(t.delivery==="thrown-hammer"||t.delivery==="feather"),o=t.origin??e.position,a=r?s.from.x-s.to.x:o.x-n.position.x,c=r?s.from.z-s.to.z:o.z-n.position.z;return Math.sin(n.facing)*a+Math.cos(n.facing)*c>.5*Math.hypot(a,c)}function Ah(n,t=ae){const{halfWidth:e,halfDepth:i}=t,{position:s,movement:r}=n;return{x:Math.max(-e,Math.min(e,s.x+r.x*1.5)),z:Math.max(-i,Math.min(i,s.z+r.z*1.5))}}function Pw(n,t,e,i=ae){const{x:s,z:r}=n.position;if(n.facing=Math.atan2(t.position.x-s,t.position.z-r),n.species==="scythe")return{center:{x:s+Math.sin(n.facing)*1.46,z:r+Math.cos(n.facing)*1.46},slash:1,radius:1.27,damage:8,windup:.7,recovery:1.4,warning:"Liềm Gác · Vòng qua hông"};if(n.species==="warden"){if(n.lastAttack&&n.lastAttack!=="stomp"&&e<=2.8)return n.lastAttack="stomp",{center:n.position,radius:3.4,damage:24,windup:.8,recovery:1.65,armored:!0,warning:"Dậm giáp · Né vòng đỏ"};if(n.lastAttack&&n.lastAttack!=="ring"&&e>2.8&&e<=wr.outer)return n.lastAttack="ring",{center:n.position,innerRadius:wr.inner,radius:wr.outer,damage:19,windup:.95,recovery:1.25,armored:!0,warning:"Vành gai · Vào tâm hoặc ra xa"};const o=ne(n),a=o.hp<=o.maxHp/2,c=n.lastAttack?Ah(t,i):{...t.position};return n.lastAttack="mark",{center:c,radius:2.55,damage:16,windup:.9,recovery:1.1,followUp:a,warning:a?"Dấu kép · Có thể ngắt":"Hộ Vệ đánh dấu · Có thể ngắt"}}return n.species==="spore"?{center:{...t.position},radius:2.25,damage:13,windup:1,recovery:1.9,warning:"Bào Tử · Rời vòng tím"}:n.species==="miner"?{center:Ah(t,i),radius:2.1,damage:14,windup:1.5,recovery:2.2,warning:"Phóng Mìn · Rời vòng đỏ"}:n.species==="shield"?{center:{x:s+Math.sin(n.facing)*1.1,z:r+Math.cos(n.facing)*1.1},radius:1.18,damage:12,windup:.8,recovery:1.6,warning:"Khiên Thép · Né rồi phản công"}:{center:{x:s+Math.sin(n.facing)*.8,z:r+Math.cos(n.facing)*.8},radius:1.05,damage:9,windup:.45,recovery:1.1,warning:"Liềm Tốc sắp chém"}}function Iw(n,t,e,i){const{state:s}=i,r=s.timeSeconds,o=s.frost?.slow??0,a=n.species==="scythe"||n.species==="reaper"||n.species==="shield";if((n.phase==="windup"||n.phase==="recovery")&&(n.until+=o*e),e*=1-o,r+1e-8<n.until)return;const c=Ko(s),{strike:l}=n;if(l){const f=a&&yn(n.position,t.position,0,c),p=l.innerRadius!==void 0&&Math.hypot(t.position.x-l.center.x,t.position.z-l.center.z)+t.radius<l.innerRadius;if(!f&&!p&&Dn({id:n.id+"-strike-"+s.tick,sourceId:n.id,area:{shape:"circle",center:l.center,radius:l.radius},impact:l.armored?"heavy":"light",damage:l.damage},t,new Map,i),n.blast={center:{...l.center},radius:l.radius,innerRadius:l.innerRadius,slash:l.slash,armored:l.armored,start:r,facing:n.facing},l.slash===1){n.strike={...l,slash:2,windup:.55,warning:"Liềm Gác · Chém ngược"},n.until=r+n.strike.windup;return}if(l.followUp){n.strike={center:Ah(t,s.bounds),radius:1.95,damage:12,windup:.7,recovery:1.25,warning:"Dấu kép · Né lần hai"},n.until=r+n.strike.windup;return}n.strike=void 0,n.phase="recovery",n.until=r+l.recovery;return}n.phase="approach";const u=Math.hypot(t.position.x-n.position.x,t.position.z-n.position.z),d=n.lastAttack==="mark"&&r-n.until<1.1?wr.outer:Hc[n.species].reach;if(u>d||a&&yn(n.position,t.position,0,c)){if((n.rootedUntil??0)>r)return;const f=Hc[n.species].speed*((n.slowUntil??0)>r?.5:1);fg(n,t.position,c,f*e,s.bounds);return}n.phase="windup",n.strike=Pw(n,t,u,s.bounds),n.until=r+n.strike.windup}function Lw(){const n=new Map;return{views:{rift:Rw},simulation:{reset(){n.clear()},command(t,e){if(t.type==="attack-ended"&&n.delete(t.attackId),t.type!=="attack")return;const i=Jt(e.state);if(!i||t.attack.sourceId!==i.id)return;const{attack:s}=t,r=e.state.timeSeconds;for(const o of e.state.entities.values()){if(o.kind!=="rift"||s.targetId&&s.targetId!==o.id)continue;const a=o,c=a.strike?.armored?{...s,stunSeconds:0}:s;if(Cw(a,s,i)){n.get(s.id)?.has(a.id)||(Dn(c,a,n,e,0),n.get(s.id)?.has(a.id)&&(a.blockUntil=r+.15));continue}const l=Dn(c,a,n,e);if(l){if(l.damage>0&&(a.flashUntil=r+.13),ne(a)?.hp===0)e.state.entities.delete(a.id);else if(l.stunSeconds>0){const u=a.phase==="stunned"?a.until:0;a.phase="stunned",a.until=Math.max(u,r+l.stunSeconds),a.strike=void 0}}}},step(t,e){const i=Jt(e.state);if(i)for(const s of e.state.entities.values())s.kind==="rift"&&Iw(s,i,t,e)}}}}function xg(n,t=!1){const e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},o={},a=n[0].morphTargetsRelative,c=new ue;c.morphTargetsRelative=a;let l=0;for(let u=0;u<n.length;++u){const h=n[u];let d=0,f=0;if(e!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in h.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(h.attributes[p]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in h.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(h.morphAttributes[p].length!==n[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(h.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=h.index.count;else if(h.attributes.position!==void 0)p=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,u),l+=p}}if(e){let u=0;const h=[];for(let d=0;d<n.length;++d){const f=n[d].index;for(let p=0;p<f.count;++p)h.push(f.getX(p)+u);u+=n[d].attributes.position.count}c.setIndex(h)}for(const u in r){const h=q0(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,h)}for(const u in o){const h=o[u][0].length;if(h!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let d=0;d<h;++d){const f=[];for(let x=0;x<o[u].length;++x)f.push(o[u][x][d]);const p=q0(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(p)}}}return c}function q0(n){let t,e,i,s=-1,r=0;for(let l=0;l<n.length;++l){const u=n[l];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const h=u.isInterleavedBufferAttribute?kn:u.gpuType;if(s===-1&&(s=h),s!==h)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}const o=new t(r),a=new pi(o,e,i);let c=0;for(let l=0;l<n.length;++l){const u=n[l];if(u.isInterleavedBufferAttribute){const h=c/e;for(let d=0,f=u.count;d<f;d++)for(let p=0;p<e;p++){const x=u.getComponent(d,p);a.setComponent(d+h,p,x)}}else o.set(u.array,c);c+=u.count*e}return s!==void 0&&(a.gpuType=s),a}const kw=new Float64Array(1);new Int32Array(kw.buffer);const Ai=[-1,1],Dw=[1.09,.03,-1.37],$a=new B(0,1,0),uo=[0,0,0],Nw=new Yt(10220827),Uw=new Yt(13058815),X0=new Yt(5832675),zw=new Yt(Xr),Fw=new Yt(16740423);function hu(n,t,e){const i=[],s=n.map(([l,u])=>[vn.lerp(l,t[0],.16),e*.24,vn.lerp(u,t[2],.16)]),r=n.map(([l,u])=>[l,0,u]),o=[t[0],-e*.32,t[2]],a=(l,u,h)=>i.push(...l,...u,...h);for(let l=0;l<n.length;l+=1){const u=(l+1)%n.length;a(t,s[l],s[u]),a(s[l],r[l],r[u]),a(s[l],r[u],s[u]),a(o,r[u],r[l])}const c=new ue;return c.setAttribute("position",new Vt(i,3)),c.computeVertexNormals(),c}function Ri(n){return vn.smoothstep(n,0,1)}function Ow(){const n=new Ft;n.name="Varkha";const t=new Ft;t.name="Thân Varkha",n.add(t);const e=new Set,i=[];function s(xt){return e.add(xt),xt}function r(xt,lt=.17,st=0){const k=new ie({color:xt,metalness:lt,roughness:.66,emissive:st});return i.push(k),k}const o=r(3416363),a=r(6571594,.22),c=r(10582883,.27),l=r(7614530,.13),u=r(15054710,.31),h=r(3425064,.05),d=r(6846279,.05),f=r(4805166,.12),p=r(13688738,.04),x=s(new ds(1,0)),m=s(new ds(1,1)),g=s(new Hn(1)),M=s(new ze(.54,1,1,6)),_=s(hu([[-.72,.5],[0,.72],[.72,.5],[.89,-.05],[.44,-.64],[0,-.94],[-.44,-.64],[-.89,-.05]],[0,.43,.06],.43)),y=s(hu([[-.31,.83],[.25,.58],[.62,.2],[.54,-.46],[.25,-.84],[-.12,-.98],[-.25,-.57],[-.11,-.15],[-.37,.08],[-.27,.34],[-.38,.49]],[.04,.32,.05],.41)),w=[[[0,-.26],[.24,-.24],[.58,.06],[.32,.32],[-.14,.13]],[[.32,.32],[.58,.06],[.65,.61],[.3,.87],[.08,.54]],[[.3,.87],[.65,.61],[.44,1.04],[-.03,1.36],[.02,.99]],[[.02,.99],[-.03,1.36],[-.55,1.43],[-.3,1.17]]],b=[[.23,.14,.01],[.38,.13,.49],[.26,.1,.99],[-.26,.04,1.25]],v=w.map((xt,lt)=>s(hu([...xt].reverse(),b[lt],.2)));function S(xt,lt,st,k,C,Q=0){const mt=new Rt(lt,st);return mt.position.set(...k),mt.scale.set(...C),mt.rotation.y=Q,xt.add(mt),mt}function A(xt,lt,st,k,C,Q=k){const mt=new B(...lt),Et=new B(...st).sub(mt);S(xt,M,C,[mt.x+Et.x/2,mt.y+Et.y/2,mt.z+Et.z/2],[k,Et.length(),Q]).quaternion.setFromUnitVectors($a,Et.normalize())}function T(xt){const lt=new Map;for(const st of[...xt.children]){if(!(st instanceof Rt)||Array.isArray(st.material))continue;st.updateMatrix();const k=st.geometry,C=k.index?k.toNonIndexed():k.clone();C.deleteAttribute("uv"),C.applyMatrix4(st.matrix);const Q=lt.get(st.material)??[];Q.push(C),lt.set(st.material,Q),xt.remove(st)}for(const[st,k]of lt){const C=new Rt(s(xg(k)),st);C.castShadow=st!==h&&st!==d,C.receiveShadow=!0,xt.add(C);for(const Q of k)Q.dispose()}}S(t,m,o,[0,1.29,-.07],[.82,.56,1.19]);const R=new Ft;t.add(R),S(R,m,l,[0,1.32,-.66],[.7,.59,.73]);for(const[xt,lt]of[-.49,-.86,-1.16].entries()){const st=.94-xt*.16;S(R,_,xt%2?c:a,[0,1.58-xt*.13,lt],[st,.94,.59]),S(R,_,h,[0,1.51-xt*.13,lt-.14],[st*.95,.63,.54])}for(const xt of Ai)for(let lt=0;lt<3;lt+=1){const st=.47-lt*.51;S(t,x,l,[xt*.64,1.2,st],[.24,.23,.23]),A(t,[xt*.65,1.36,st],[xt*.54,1.79,st-.08],.08,c)}T(R),T(t);const I=new Ft;I.position.set(0,1.48,.61),t.add(I),S(I,x,o,[0,-.1,.31],[.47,.31,.55]),S(I,_,c,[0,.14,.29],[.53,.65,.52]),S(I,g,h,[0,.39,.34],[.072,.053,.21]);for(const xt of Ai){A(I,[xt*.4,.24,.07],[xt*.61,.69,-.14],.14,c,.11),A(I,[xt*.32,-.12,.52],[xt*.24,-.24,.89],.1,u,.077);for(let lt=0;lt<3;lt+=1)S(I,g,d,[xt*(.21+lt*.092),.18-lt*.043,.63-lt*.085],[.091-lt*.013,.069,.099])}T(I);const E=new Ft;E.position.set(0,1.85,.13),t.add(E),S(E,m,o,[0,-.09,0],[.58,.34,.59]);for(const xt of Ai)for(let lt=0;lt<3;lt+=1){const st=.37-lt*.34;A(E,[xt*.5,-.18,st],[xt*.39,.14,st-.09],.066,l),S(E,g,h,[xt*.39,.12,st-.09],[.065,.09,.12])}T(E);const P=new Ft;P.name="Lõi Varkha",E.add(P),S(P,m,f,[0,.08,0],[.36,.47,.48]),S(P,g,p,[0,.3,.02],[.13,.34,.29]);for(const xt of Ai)A(P,[xt*.08,.25,.43],[xt*.22,.4,.14],.067,l),A(P,[xt*.22,.4,.14],[xt*.23,.34,-.22],.058,l);T(P);const U=Ai.map(xt=>{const lt=new Ft;lt.scale.x=xt,t.add(lt),S(lt,y,a,uo,[.91,.94,.82]),S(lt,_,c,[.22,.19,-.09],[.28,.37,.75],-.17),A(lt,[.39,.2,-.37],[.55,.6,-.86],.15,c,.1);const st=[[-.15,.14,.5],[-.07,.23,.24],[-.19,.2,.04],[.06,.34,-.1],[-.08,.22,-.37],[-.02,.14,-.64]];for(let k=1;k<st.length;k+=1)A(lt,st[k-1],st[k],.023,h);return T(lt),lt}),z=Ai.map(xt=>{const lt=new Ft;lt.position.set(xt*.56,1.39,.56),t.add(lt);const st=[xt*.83,.16,.06];A(lt,uo,st,.19,o),S(lt,_,c,[xt*.39,.1,.06],[.23,.44,.44],xt*1.38),S(lt,x,h,st,[.19,.14,.19]),T(lt);const k=new Ft;k.position.set(...st),lt.add(k),A(k,uo,[xt*.2,-.16,.56],.2,a),S(k,_,l,[xt*.12,.01,.32],[.26,.42,.39],xt*.35),T(k);const C=new Ft;C.position.set(xt*.17,-.19,.6),C.scale.x=xt,k.add(C);for(const mt of v)S(C,mt,u,uo,[1,1,1]);const Q=[[.05,.07,-.14],[.25,.134,.11],[.39,.127,.45],[.27,.103,.93],[-.04,.065,1.2],[-.34,.028,1.38]];for(let mt=1;mt<Q.length;mt+=1)A(C,Q[mt-1],Q[mt],.046,l);return T(C),{arm:lt,forearm:k,hook:C}}),L=new Dt({color:Xr,transparent:!0,opacity:.74,depthWrite:!1}),q=new Dt({color:16770427});i.push(L,q);const G=new Rt(s(new be(1.42,1.54,12)),L);G.rotation.x=-Math.PI/2,G.position.y=.05;const W=new Ft;W.position.y=2.75;const D=s(new Ge(1,1,1));for(let xt=0;xt<4;xt+=1){const lt=xt*Math.PI/2,st=new Rt(D,q);st.position.set(Math.cos(lt)*.62,0,Math.sin(lt)*.62),st.rotation.z=Math.PI/4,st.scale.setScalar(.17),W.add(st)}n.add(G,W);const O=Ai.flatMap(xt=>[0,1,2].map(lt=>({shard:S(n,x,lt===1?h:a,uo,[.16,.09,.16]),side:xt,index:lt}))),$=Ai.flatMap(xt=>[0,1,2].map(lt=>({side:xt,index:lt,tripod:(lt+ +(xt>0))%2,hip:new B(xt*.62,1.32,.54-lt*.57),foot:new B,start:new B,target:new B})));function Y(xt,lt){const st=new Fo(xt,lt,$.length);return st.frustumCulled=!1,st.castShadow=st.receiveShadow=!0,n.add(st),st}const K=Y(M,a),et=Y(M,o),ct=Y(x,c),j=Y(M,u),ut=[K,et,ct,j],pt=new qe,dt=new B,F=new B,nt=new B,rt=new B,X=new B,V=new B,at=new B,J=new B;let tt=0,ot=-1,Mt=0,Tt=-1,Ct=0,H=0;function Kt(xt,lt,st,k,C){X.subVectors(k,st),pt.position.copy(st).lerp(k,.5),pt.scale.set(C,X.length(),C),pt.quaternion.setFromUnitVectors($a,X.normalize()),pt.updateMatrix(),xt.setMatrixAt(lt,pt.matrix)}function Wt(xt,lt,st,k){const C=st.stage==="defeated"?.23:0;xt.set(lt.side*(lt.index===1?1.72+C:1.52+C),.075,Dw[lt.index]+k),xt.applyAxisAngle($a,n.rotation.y).add(n.position)}function ht(xt,lt,st){const k=n.rotation.y,C=lt-ot;if(ot<0||C>.2||J.distanceToSquared(n.position)>3.24){for(const ft of $)Wt(ft.foot,ft,xt,0);J.copy(n.position),tt=k,Mt=0,Tt=-1}Mt+=J.distanceTo(n.position)+Math.abs(Math.sin((k-tt)/2));const Q=xt.stage==="approach"&&xt.moving||st;if(Tt>=0&&lt>=Tt+Ct){for(const ft of $)ft.tripod===H&&ft.foot.copy(ft.target);Tt=-1}if(Tt<0&&Mt>.22){H=1-H,Tt=lt,Ct=st?.077:.135,Mt=0;for(const ft of $)ft.tripod===H&&(ft.start.copy(ft.foot),Wt(ft.target,ft,xt,Q?st?.87:.45:0))}const mt=Tt<0?0:vn.clamp((lt-Tt)/Ct,0,1);t.updateMatrix();for(const[ft,Et]of $.entries()){Wt(F,Et,xt,0);const Pt=st?.95:.67;Et.foot.distanceToSquared(F)>Pt*Pt&&(Et.tripod!==H||Tt<0)&&Et.foot.lerp(F,vn.clamp(C*24,0,1)),F.copy(Et.foot),Tt>=0&&Et.tripod===H&&(F.lerpVectors(Et.start,Et.target,Ri(mt)),F.y+=Math.sin(mt*Math.PI)*(st?.24:.18)),F.sub(n.position).applyAxisAngle($a,-k),dt.copy(Et.hip).applyMatrix4(t.matrix),at.subVectors(F,dt).normalize(),V.set(Et.side*.69,.72,(1-Et.index)*.18),V.addScaledVector(at,-V.dot(at)).normalize(),nt.copy(dt).lerp(F,.52).addScaledVector(V,st?.31:.46),rt.copy(F),rt.x+=Et.side*.16,rt.z+=(1-Et.index)*.19+.09,rt.y-=.044,Kt(K,ft,dt,nt,.18),Kt(et,ft,nt,F,.132),Kt(j,ft,F,rt,.085),pt.position.copy(nt),pt.scale.set(.184,.163,.195),pt.updateMatrix(),ct.setMatrixAt(ft,pt.matrix)}for(const ft of ut)ft.instanceMatrix.needsUpdate=!0;J.copy(n.position),tt=k,ot=lt}function _t(xt,lt){const st=n3(xt),k=Ze?.matches??!1,C=Math.max(0,lt-st.stageStartedAt),Q=st.stageEndsAt-lt,mt=Ri(C/Math.max(.016,st.stageEndsAt-st.stageStartedAt)),ft=st.stage==="breaking",Et=st.stage==="defeated",Pt=st.stage==="staggered",yt=st.stage==="windup"||st.stage==="locked",bt=st.stage==="striking",Nt=st.stage==="recovery",qt=st.attack==="charge",Z=st.attack==="quake",wt=st.phase===2,It=qt&&bt&&xt.telegraphs.some(fe=>fe.state==="active"&&fe.area.shape==="capsule"),kt=qt&&!It&&(bt||Nt&&xt.telegraphs.some(fe=>fe.area.shape==="circle")),zt=k?.5:.5+.5*Math.sin(lt*(wt?11:5)),Ot=Pt&&!k?(1-mt)*Math.sin(C*22):0,te=ft?Ri((C-.13)/.43):Number(wt),At=Number(Et);let se=0,Zt=0,Ut=0,Bt=0,ge=0,en=-1;if(qt){const fe=st.stage==="windup"?mt*.65:st.stage==="locked"?.65+.35*mt:0;if(se=-.26*fe,Zt=.14*fe,Bt=-.34*fe,Ut=.52*fe,It)Zt=.3,se=-.32,Ut=.44,Bt=-.37;else if(kt){const De=bt?1-mt:Ri(1-Q/.28);se=-.23*De,Bt=.25*De}else Nt&&(se=-.31*(1-mt),Zt=.22*(1-mt))}else if(Z){const fe=bt?1-Ri(C/.33):0,De=yt?mt:0;se=.27*De-.31*fe-(st.exposedCore?.28:0),Zt=-.36*De+.38*fe+(st.exposedCore?.13:0),Ut=1.12*De-.26*fe,Bt=.36*De+(st.exposedCore?.33:0),ge=fe}else if(st.attack==="fissures"){for(const fe of xt.telegraphs){if(fe.attack!=="fissures")continue;const De=fe.resolvesAt-lt,fn=fe.state==="active"?1-Ri(-De/.15):.48*Ri(1-De/.32);fn<=ge||(ge=fn,en=Number(fe.id.slice(fe.id.lastIndexOf("-")+1)),Ut=fe.state==="active"?-.2*fn:.69*fn)}Zt=.22*ge,se=-.14*ge,Bt=.19*ge}const Fn=st.attack==="acid"&&yt?mt:0;R.scale.set(1+Fn*.22,1-Fn*.12,1-Fn*.36),R.position.y=Fn*.26,Fn&&(se=Fn*.24,Bt=Fn*.52),t.position.y=se-At*.74-(ft?Math.sin(mt*Math.PI)*.29:0)-Math.abs(Ot)*.16+(Et||k?0:Math.sin(lt*(st.moving?15:4))*.033),t.rotation.set(Zt-At*.16,0,Ot*.14+At*.26+(ft&&!k?Math.sin(C*32)*(1-mt)*.15:0)),I.rotation.x=-Ut*.36+ge*.19+At*.22;const Sn=.02+te*.4+(st.exposedCore?.27*(1-Ri((.26-Q)/.26)):0),jn=ft?Math.sin(te*Math.PI)*.22:0;P.visible=!Et,P.rotation.y=k?0:Math.sin(lt*2.7)*.26,P.scale.setScalar(.58+te*(.43+zt*.07)+(st.exposedCore?.27:0)),P.position.y=te*.15+(st.exposedCore?.13:0);const Oe=st.exposedCore?X0:wt?Uw:Nw;f.emissive.copy(Oe),p.emissive.copy(Oe),f.emissiveIntensity=.27+te*(.17+zt*.28)+(st.exposedCore?.24:0),p.emissiveIntensity=.83+te*zt*.42+(st.exposedCore?.52:0);const rn=lt<st.electrifiedUntil;G.visible=rn&&!Et,W.visible=Pt||ft,W.rotation.y=k?0:lt*5,h.emissive.copy(rn?zw:Oe),h.emissiveIntensity=Et?.07:.74+zt*.28+te*.55+ge*.29,a.emissive.copy(Fw),a.emissiveIntensity=lt<st.hurtUntil&&fd(xt)?.41*vn.clamp((st.hurtUntil-lt)/.14,0,1):0,d.emissive.copy(st.interruptible?X0:Oe),d.emissiveIntensity=Et?.01:1.41+Number(st.interruptible||st.guarded)*.47;for(const[fe,De]of Ai.entries()){const fn=U[fe];fn.position.set(De*(.31+Sn*.76+jn),1.91+jn*.8,.24-te*.16),fn.rotation.set(-Sn*.16,-De*Sn*.45,-De*(Sn+jn));const{arm:on,forearm:Xs,hook:ra}=z[fe],yi=en<0||en%2===fe?1:.22;on.rotation.set(-Ut*yi+At*.32,De*(Bt*yi-.11),De*(.05-Ut*yi*.25)),Xs.rotation.y=De*(-.15-ge*yi*.45+At*.27),ra.rotation.x=.11+Ut*yi*-.23+ge*yi*.2}for(const{shard:fe,side:De,index:fn}of O){const on=(C-.24-fn*.043)/.54;fe.visible=ft&&on>=0&&on<1,fe.visible&&(fe.position.set(De*(.49+on*(.62+fn*.17)),1.95+on*(1-on)*2.8-on*1.8,.37-fn*.36-on*.25),fe.rotation.set(on*7,De*on*5,fn+on*4),fe.scale.setScalar(.18*(1-Ri((on-.7)/.3))))}ht(st,lt,It)}return{root:n,update(xt,lt){_t(xt,lt.timeSeconds)},dispose(){for(const xt of ut)xt.dispose();for(const xt of e)xt.dispose();for(const xt of i)xt.dispose()}}}function Bw(){const n=Ow(),t=new Ft,e=new Rt(new ds(2.16,2),new Dt({color:10372845,transparent:!0,opacity:.22,depthWrite:!1})),i=new Rt(new ds(2.18,1),new Dt({color:14393855,wireframe:!0,transparent:!0,opacity:.55})),s=new Rt(new sd(2.14,.04,6,48),new Dt({color:16372735}));return s.rotation.x=Math.PI/2,t.add(e,i,s),t.position.y=1.05,n.root.add(t),{root:n.root,update(r,o){n.update?.(r,o),t.visible=r.pose.stage==="breaking",t.visible&&(t.rotation.y=o.timeSeconds*.62,t.scale.setScalar(1+Math.sin(o.timeSeconds*6)*.025),s.position.y=.6*Math.sin(o.timeSeconds*3))},dispose(){for(const r of[e,i,s])r.geometry.dispose(),r.material.dispose();n.dispose?.()}}}function Hw(){const n=new Ft,t=new Rt(new jo(.67,14,12),new ie({color:6760019,emissive:15678088,emissiveIntensity:.3,flatShading:!0}));t.position.y=.82,t.scale.y=1.35;const e=new Rt(new be(.8,.88,32),new Dt({color:16759638,side:de}));e.rotation.x=-Math.PI/2,e.position.y=.05;const i=new Rt(new ds(.72,1),new Dt({color:16759940,wireframe:!0}));t.add(i);const s=new Rt(new Ge(1.5,.12,.12),new Dt({color:2035997}));s.position.y=2.05;const r=new Rt(new Ge(1.5,.135,.135),new Dt({color:16745880}));return s.add(r),n.add(t,s,e),{root:n,update(o,a){const c=ne(o);r.scale.x=c.hp/c.maxHp,r.position.x=(r.scale.x-1)*.75,t.material.emissiveIntensity=.4+.3*Math.sin(a.timeSeconds*9),t.rotation.z=.06*Math.sin(a.timeSeconds*12)},dispose(){for(const o of[t,e,i,s,r])o.geometry.dispose(),o.material.dispose()}}}const $0=`
  varying vec2 worldXZ;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldXZ = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,Y0=`
  varying vec2 worldXZ;
  uniform vec2 arenaLimit;
  uniform vec2 from;
  uniform vec2 to;
  uniform float radius;
  uniform float innerRadius;
  uniform vec3 tint;
  uniform float progress;
  uniform float clock;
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
      float bead = length(vec2(fract(dot(local, dir) - clock * 1.8) - .5, crossLine));
      detail = isActive ? 1.0 : 1.0 - smoothstep(.09, .17, bead);
    } else if (motif == 1) {
      // A shrinking interior ring gives each floor marker its own deadline.
      float fuse = dist - mix(radius * 0.87, radius * 0.18, progress);
      detail = 1.0 - smoothstep(0.035, 0.09, abs(fuse));
      detail = max(detail, (1.0 - smoothstep(0.03, 0.075, min(abs(local.x), abs(local.y)))) *
        (1.0 - step(radius * 0.25, dist)));
    } else if (sweep) {
      float angle = atan(local.y, local.x);
      float pulse = fract((dist - innerRadius) / (radius - innerRadius) - progress);
      detail = (1.0 - smoothstep(.01,.034,abs(pulse-.5))) * .56;
      detail += step(.88, cos(angle * 16.0)) * .25;
    } else if (motif == 2 && innerRadius <= 0.0) {
      detail = 1.0 - smoothstep(0.05, 0.13, abs(dist - mix(radius * 0.88, radius * 0.15, progress)));
    }

    if (interruptible) rim *= mix(0.39, 1.0, step(0.0, sin((worldXZ.x + worldXZ.y) * 9.0)));
    float fill = sweep ? .09 : .15 + progress * .23;
    float opacity = max(fill, max(rim * .96, detail * .86));
    vec3 color = mix(tint * .35, tint, max(rim, detail));
    if (isActive) {
      // Broken, bubbling filaments stay inside the actual annulus, including its safe interior.
      float a = atan(local.y, local.x + .00001);
      float wave = sin(15.0*a + clock*4.0) + .48*sin(27.0*a - clock*6.0);
      float depth = innerRadius > 0.0 ? (dist-innerRadius)/max(.01,radius-innerRadius) : dist/radius;
      float vein = abs(depth - .58 - wave*.19);
      float filament = 1.0 - smoothstep(.035,.18,vein);
      float fizz = smoothstep(.78,.99,cos(27.0*a + 5.0*depth - clock*5.0));
      detail = max(filament, fizz);
      opacity = .5 + .49 * max(rim,detail);
      color = mix(tint*.38, tint*1.6, max(detail,rim));
      color = mix(color,vec3(1.0), filament * .4);
    }
    if (behindModel) opacity = max(rim * 0.68, detail * 0.28);
    gl_FragColor = vec4(color, opacity * coverage);
    #include <colorspace_fragment>
  }
`,Gw=[new Yt(11861785),new Yt(13457151)],Z0={acid:3,charge:0,fissures:1,quake:2};function Vw(){const n=new Ft;n.name="Vùng báo Varkha";const t=new zn(1,1);t.rotateX(-Math.PI/2);const e=[];function i(){const s=new dn({vertexShader:$0,fragmentShader:Y0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{arenaLimit:{value:new Lt(ae.halfWidth,ae.halfDepth)},from:{value:new Lt},to:{value:new Lt},radius:{value:0},innerRadius:{value:0},tint:{value:new Yt},progress:{value:0},clock:{value:0},isActive:{value:!1},interruptible:{value:!1},sweep:{value:!1},motif:{value:0},behindModel:{value:!1}}}),r=new Rt(t,new dn({vertexShader:$0,fragmentShader:Y0,transparent:!0,depthWrite:!1,depthFunc:gc,uniforms:{...s.uniforms,behindModel:{value:!0}}})),o=new Rt(t,s);return o.name="Mặt vùng báo",r.name="Viền vùng báo bị che",n.add(o,r),{floor:o,outline:r}}return{root:n,update(s,r,o=1,a=!1){for(;e.length<s.length;)e.push(i());for(const[c,{floor:l,outline:u}]of e.entries()){const h=s[c];if(l.visible=u.visible=!!h,!h)continue;const{area:d}=h,f=d.shape==="capsule"?d.from:d.center,p=d.shape==="capsule"?d.to:d.center,x=h.state==="active",m=h.state==="interruptible",g=h.attack==="charge"&&d.shape==="circle",M=!x&&d.shape==="annulus",_=l.material.uniforms;_.from.value.set(f.x,f.z),_.to.value.set(p.x,p.z),_.radius.value=d.radius,_.innerRadius.value=d.shape==="annulus"?d.innerRadius:0,_.tint.value.copy(Gw[o-1]),_.clock.value=a?0:r,_.progress.value=Math.max(0,Math.min(1,(r-h.startsAt)/Math.max(.001,h.resolvesAt-h.startsAt))),_.isActive.value=x,_.interruptible.value=m,_.sweep.value=M,_.motif.value=g?Z0.fissures:Z0[h.attack],l.renderOrder=x?6:M?4:5,u.renderOrder=l.renderOrder+3;const y=2*(d.radius+.075);l.position.set((f.x+p.x)/2,.059,(f.z+p.z)/2),l.scale.set(Math.abs(p.x-f.x)+y,1,Math.abs(p.z-f.z)+y),u.position.copy(l.position),u.scale.copy(l.scale)}}}}const Ww=`
  varying vec2 p;
  uniform int shape;
  void main() {
    p = uv * 2.0 - 1.0;
    vec4 v = modelViewMatrix * vec4(position,1.);
    if (shape <= 1) {
      v = modelViewMatrix[3];
      v.xy += position.xy * vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    }
    gl_Position = projectionMatrix * v;
  }
`,qw=`
  varying vec2 p;
  uniform vec3 venom;
  uniform float clock;
  uniform float age;
  uniform int shape;

  float disk(vec2 q,float r) {
    return 1.-smoothstep(r-.028,r+.012,length(q));
  }
  void main() {
    vec2 q = p;
    float ink = 0., gleam = 0., dark = 0.;
    if (shape <= 1) {
      // Eye sockets and a tapering, open jaw cut through the rising skull.
      q.x += .045*sin(7.*q.y+clock*5.)*(1.-q.y);
      vec2 s = vec2(abs(q.x), q.y);
      float head = disk((s-vec2(0.,.33))*vec2(.84,1.),.46);
      float jaw = (1.-smoothstep(.31,.37,s.x-.14*s.y)) * smoothstep(-.82,-.51,s.y) * (1.-step(.34,s.y));
      ink = max(head,jaw);
      float eye = disk((s-vec2(.23,.29))*vec2(1.,1.5) - vec2(0.,(s.x-.23)*.68),.175);
      float mouth = disk((s-vec2(0.,-.4))*vec2(1.7,.63),.24);
      float nose = disk((s-vec2(.055,.048))*vec2(1.55,1.),.075);
      dark = max(max(eye,nose), mouth);
      gleam = ink*(.32+.55*s.y) + disk((s-vec2(.26,.61))*vec2(.68,1.7),.09);
      if (shape == 0) {
        float plume = abs(s.x - .56 - .11*sin(5.*s.y+clock*7.));
        ink = max(ink, (1.-smoothstep(.0,.085,plume))*smoothstep(-.12,.82,-s.y));
        ink *= smoothstep(-1.,-.8,s.y);
      }
      for(int i=0;i<5;i++){
        float k=float(i), t=fract(k*.618+clock*1.6);
        vec2 b=vec2(.73+.12*sin(k*3.+t*4.),-1.+t*1.75);
        ink=max(ink,disk(s-b,.09*(1.-t)+.018));
      }
    } else if (shape == 2) {
      // An acidic glob trails smaller droplets along the line of flight.
      float bulb = disk((q-vec2(0.,.52))*vec2(.57,1.),.39);
      ink = max(bulb, disk((q-vec2(0.,-.03))*vec2(1.8,.51),.32));
      gleam = disk((q-vec2(-.21,.64))*vec2(.65,1.),.12);
      for (int i=0;i<6;i++){
        float t=fract(float(i)*.618+clock*3.);
        ink=max(ink,disk((q-vec2(sin(float(i)*6.8)*(.15+t*.6),.39-1.22*t))*vec2(.65,1.),.15*(1.-t)+.035));
      }
    } else if (shape == 3) {
      float r=length(p)+.072*sin(p.x*11.+clock*3.)*cos(p.y*12.);
      ink = .85*(1.-smoothstep(.72,.77,r));
      gleam = .55*smoothstep(.59,.72,r);
      for(int i=0;i<7;i++){
        float a=float(i)*2.4, t=fract(clock*1.65+a);
        vec2 b=q-vec2(cos(a),sin(a))*(.25+.32*t);
        float bubble=disk(b,.05+.13*t);
        gleam+=bubble*(.36+disk(b+vec2(.04,-.04),.04));
      }
    } else {
      // Three scythe cuts on each side of the charge.
      vec2 s=vec2(abs(q.x),q.y);
      for(int i=0;i<3;i++) {
        float k=float(i), y=s.y+k*.18;
        float d=abs(s.x-(.83-.44*pow(abs(y+.12),2.)-.10*k));
        float w=max(0.,.085*(1.-y*y*1.45));
        float cut=(1.-smoothstep(w,w+.022,d))*smoothstep(0.,.02,w);
        ink=max(ink,cut);
        gleam=max(gleam,cut*(.85-.31*k));
      }
    }
    if (ink < .012) discard;
    vec3 color=mix(venom*.64, mix(venom,vec3(1.),.65),clamp(gleam,0.,1.));
    gl_FragColor=vec4(mix(color,venom*.012,dark),ink*(1.-smoothstep(.55,1.,age)));
    #include <colorspace_fragment>
  }
`;function Xw(){const n=new Ft,t=new zn,e=new Yt,i={value:0},s=(d,f)=>{const p=new Rt(t,new dn({vertexShader:Ww,fragmentShader:qw,uniforms:{shape:{value:f},clock:i,age:{value:0},venom:{value:e}},transparent:!0,depthWrite:!1,depthTest:f>1}));return p.name=d,p.visible=!1,p.renderOrder=f<=1?13:8,f>1&&(p.rotation.x=-Math.PI/2),n.add(p),p},r=s("Venom eruption",0),o=s("Poisoned",1),a=s("Acid spit",2),c=s("Acid splash",3),l=s("Venom scythes",4),u=new Fo(new jo(1,7,5),new Dt,64),h=new qe;return u.frustumCulled=!1,u.name="Toxic wave spray",n.add(u),{root:n,update(d,f,p,x){i.value=x?0:p,e.setHex(d.pose.phase===1?10288907:13320959),l.visible=a.visible=u.visible=!1;for(const M of d.telegraphs){const _=M.area;if(M.state!=="active")continue;if(_.shape==="annulus"&&!x){u.visible=!0,u.material.color.copy(e),u.count=0;for(let A=0;A<64;A++){const T=A*Math.PI/32+.037*Math.sin(A*11),R=(A*.618+p*2.5)%1,I=_.innerRadius+(_.radius-_.innerRadius)*(.18+.64*R),E=_.center.x+Math.sin(T)*I,P=_.center.z+Math.cos(T)*I;if(Math.abs(E)>ae.halfWidth||Math.abs(P)>ae.halfDepth)continue;const U=(.08+.038*(A%3))*Math.sin(R*Math.PI);h.position.set(E,.08+U*(2+A%6),P),h.scale.set(U,U*(1+R),U),h.updateMatrix(),u.setMatrixAt(u.count++,h.matrix)}u.instanceMatrix.needsUpdate=!0}if(_.shape!=="capsule")continue;const y=M.attack==="acid",w=y?a:l,{x:b,z:v}=d.pose.direction,S=y?-.57:.65;w.visible=!0,w.position.set(_.to.x+b*S,y?.53:1.25,_.to.z+v*S),w.rotation.set(-Math.PI/2,d.facing+Math.PI,0,"YXZ"),w.scale.set(y?1.65:4.7,y?2.55:4.4,1)}const m=d.eruption;if(r.visible=!!m&&p<m.start+.43,m&&r.visible){const M=(p-m.start)/.43,_=x?.75:1-(1-Math.min(1,M*2.2))**3;r.position.set(m.center.x,.42+_*1.64,m.center.z),r.scale.set(2.95-_*.23,.94+_*3.25,1),r.material.uniforms.age.value=M}const g=d.acidSplash;if(c.visible=!!g&&p<g.start+.72,c.visible&&g){const M=(p-g.start)/.72;c.position.set(g.center.x,.086,g.center.z),c.scale.setScalar(x?2.8:1.2+2.4*Math.min(1,M*5)),c.material.uniforms.age.value=M}if(o.visible=!!f&&!!d.poison&&(!r.visible||Math.hypot(f.position.x-r.position.x,f.position.z-r.position.z)>1.6),f&&o.visible){o.position.set(f.position.x,2.65,f.position.z);const M=d.poison?.stacks??1;o.scale.setScalar(1.21+M*.17+(x?0:.09*Math.sin(10*Math.PI*p)))}}}}const Rh=Mh.map((n,t)=>({id:"hatch-"+t,position:n}));function $w(n=Math.random){const{simulation:t,result:e}=r3(Jt,(o,a,c)=>{const l=Rh[c].id,u=Math.floor(n()*4);u===0?sa(o,{id:l,position:a},Jt(o)?.position):u===1?ia(o,l,a):Cd(o,{id:l,species:u===2?"reaper":"spore",position:a,delay:.35})}),i=Vw(),s=Xw();return i.root.add(s.root),{module:{simulation:t,views:{boss:Bw,egg:Hw}},result:e,telegraphs:i.root,sync(o){const a=ea(o),c=Ze?.matches??!1;i.update(a?.telegraphs??[],o.timeSeconds,a?.pose.phase,c),s.root.visible=!!a,a&&s.update(a,Jt(o),o.timeSeconds,c)}}}function Yw(n){const t=new Ft,e=new Ge,i=new Dt,s=new Dt({transparent:!0,depthWrite:!1}),r=new Rt(e,s);r.scale.set(n.radius*2,.02,20),r.position.y=.046,t.add(r);const o=new Hi(n.radius,24);for(const c of[-1,1]){const l=new Rt(o,s);l.rotation.x=-Math.PI/2,l.position.set(0,.05,c*10),t.add(l)}const a=Array.from({length:20},(c,l)=>{const u=new Rt(e,i);return u.position.set(0,.08,l-9.5),t.add(u),u});return{root:t,update(){t.visible=n.warning>0,s.color.setHex(n.active?6417919:16728606),s.opacity=n.active?.78:.22+.35*n.warning,i.color.setHex(n.active?15400959:16759892),a.forEach((c,l)=>{c.visible=l<n.warning*a.length,c.scale.set(n.active?.1:1.55,n.active?.32:.06,n.active?1.3:.13),c.rotation.y=n.active?l%2?.56:-.56:0})},dispose(){e.dispose(),i.dispose(),s.dispose(),o.dispose()}}}function Zw(n){const t=n;if(t.style==="rail")return Yw(t);const e=new Ft,i=new Rt(new Hi(t.radius,12),new Dt({color:2105898,transparent:!0,opacity:.84})),s=new Rt(new be(t.radius-.09,t.radius,12),new Dt({color:10778461})),r=new Rt(new Hi(t.radius,40),new Dt({color:16724001,transparent:!0,opacity:.65,depthWrite:!1}));for(const[u,h]of[i,s,r].entries())h.rotation.x=-Math.PI/2,h.position.y=.035+u*.009,e.add(h);const o=new Ft,a=t.style==="mine",c=a?new ze(.32,.53,1,8):new Jo(.2,1,4),l=new Dt;for(let u=0;u<(a?1:10);u++){const h=new Rt(c,l),d=u*2*Math.PI/9;h.position.set(u?Math.sin(d)*.95:0,.5,u?Math.cos(d)*.95:0),o.add(h)}return e.add(o),{root:e,update(){r.visible=t.warning>0,r.scale.setScalar(Math.min(1,t.warning)),s.material.color.setHex(t.active?16772481:t.warning?16728875:10778461),l.color.setHex(t.active?16759912:t.warning?16740417:8944761),o.scale.y=t.active?1.46:a?.38:.14},dispose(){for(const u of[i,s,r])u.geometry.dispose(),u.material.dispose();c.dispose(),l.dispose()}}}function Kw(n,t){const e=t==="platform";(e?[{x:-4,z:0},{x:4,z:0}]:[{x:0,z:-4.3},{x:0,z:2.2}]).forEach((s,r)=>{const o={id:t+"-"+r,kind:"trap",position:s,radius:e?.9:1.55,style:e?"rail":"mine",facing:0,offset:r*120,warning:0,active:!1};n.entities.set(o.id,o)})}function Pd({style:n,position:t,radius:e}){const{x:i}=t;return n==="rail"?{shape:"capsule",from:{x:i,z:-10},to:{x:i,z:10},radius:e}:{shape:"circle",center:t,radius:e}}function Jw(n,t){const e=[[-4,-3.8],[4,-4.6],[-2.5,1.1],[4,5.6]],i=t===6?0:2+Math.floor((t-1)/2);for(let s=0;s<i;s++){const[r,o]=e[s],a={id:"spikes-"+s,kind:"trap",position:{x:r,z:o},radius:1.55,facing:0,offset:s*48,warning:0,active:!1};n.entities.set(a.id,a)}}function Qw(n){const t=new Map;return{views:{trap:Zw},simulation:{reset(){t.clear()},step(e,i){const{state:s}=i,r=Jt(s);if(r)for(const o of s.entities.values()){if(o.kind!=="trap")continue;const a=o,c=(s.tick+a.offset)%240;if(a.warning=Math.min(1,Math.max(0,(c-153)/60)),a.active=c>=213,!a.active){t.delete(a.id);continue}n()!==0&&Dn({id:a.id,sourceId:a.id,damage:12,impact:"light",area:Pd(a)},r,t,i)}}}}}const Ch=3,Ph=Math.round(.8/Ue.stepSeconds);function jw(n,t){const e=n.chargers.map(o=>({...o,kind:"charger",delay:o.startDelaySeconds??0})),i=n.shooters.map(o=>({...o,kind:"shooter",delay:o.firstAimSeconds})),s=(n.rift??[]).map(o=>({...o,kind:o.species})),r=[...e.slice(0,1),...i.slice(0,1),...s,...e.slice(1),...i.slice(1)];return Array.from({length:t},(o,a)=>{const c=r[a%r.length];return a<r.length?c:{...c,id:"reserve-"+a,delay:.8}})}function K0(n,t,e,i){const{id:s,kind:r}=t,o=Jt(n).position,a=Math.atan2(o.x-e.x,o.z-e.z);if(r==="charger")return sa(n,{id:s,position:e,facing:a,startDelaySeconds:i},o);if(r==="shooter"){const l=ia(n,s,e,a);return l.phaseEndsAt=n.timeSeconds+i,l.lastSeen=o,l}const c=Cd(n,{id:s,position:e,species:r,delay:i});return c.facing=a,c}function vg(n,t,e,i,s){if(yn(t,t,1,e))return!1;for(const r of n.entities.values()){if(r===s)continue;if(r.kind==="trap"&&Un(Pd(r),{position:t,radius:1}))return!1;if(r.kind!=="summon"&&!ne(r)?.hp)continue;const o=r.kind==="player"?i:r.radius+1.4;if(Math.hypot(r.position.x-t.x,r.position.z-t.z)<o)return!1}return!0}function du(n,t,e){const{halfWidth:i,halfDepth:s}=os,r=[];for(let o=2-i;o<=i-2;o+=3)for(let a=2-s;a<=s-2;a+=3){const c={x:o,z:a};vg(n,c,t,5)&&r.push(c)}return r[Math.floor(e()*r.length)]}function tE(n,t,e,i){const s=10+Math.floor(i()*6),r=3+Math.floor(i()*3),o=jw(t,s),a=o.filter(d=>d.kind==="charger"),c=new Map;let l=0,u=!1;const h=t.chargers.length+t.shooters.length+(t.rift?.length??0);for(;l<r;){const d=o[l],f=l<h?d.position:du(n,t.obstacles,i);e.push(K0(n,d,f,d.delay)),l++}return{chargers:a,info:()=>({total:s,opening:r,summoning:c.size}),reserves:()=>u?0:s-e.length,cancel(){u=!0;for(const d of c.keys())n.entities.delete(d.id);c.clear()},step(d){if(u)return;const f=Math.min(s,r+Math.floor(d/Ch)*Ch);if(l>=f&&!c.size)return;if(l<f)for(const x of e)x.kind==="charger"&&!ne(x)?.hp&&n.entities.delete(x.id);else if(![...c.keys()].some(x=>n.tick>=x.readyAt))return;const p=Ko(n);for(;l<f;){const x=du(n,p,i);if(!x)break;const m=o[l++],g={id:"summon-"+m.id,kind:"summon",position:x,facing:0,radius:1,readyAt:n.tick+Ph};c.set(g,m),n.entities.set(g.id,g)}for(const[x,m]of c)if(!(n.tick<x.readyAt)){if(!vg(n,x.position,p,2,x)){const g=du(n,p,i);g&&(x.position=g),x.readyAt=n.tick+Ph;continue}c.delete(x),n.entities.delete(x.id),e.push(K0(n,m,x.position,.55))}}}}function eE(n){const t=n,e=new Ft,i=new Dt({color:11371007,transparent:!0,depthWrite:!1}),s=new Dt({color:16114431}),r=new be(.9,1,14,1,0,Math.PI*.55),o=new be(.82,.9,6),a=new Rt(o,s);a.rotation.x=-Math.PI/2,a.position.y=.09,e.add(a);for(let c=0;c<3;c++){const l=new Rt(r,i);l.rotation.set(-Math.PI/2,0,c*Math.PI*2/3),l.position.y=.08,e.add(l)}return{root:e,update(c,l){const u=1-(t.readyAt-l.tick)/Ph;i.opacity=.54+.46*u,a.scale.setScalar(1-u*.82),Ze?.matches||(e.rotation.y=u*Math.PI)},dispose(){r.dispose(),o.dispose(),s.dispose(),i.dispose()}}}const Or={x:1.65,z:.26},ul={x:2.8,z:.4},hi={x:.7,z:.7};function Ie(n,t,e,i=!1){return{id:n,kind:"obstacle",position:t,halfExtents:e,breakable:i,facing:0,radius:Math.hypot(e.x,e.z)}}const nE={obstacles:[Ie("run-outpost-barrier",{x:0,z:1.9},Or,!0),Ie("run-outpost-wall",{x:0,z:5.2},ul),Ie("run-outpost-pillar",{x:5,z:-.8},hi)],chargers:[{id:"run-outpost-charger",position:{x:0,z:-5.5},startDelaySeconds:.25}],shooters:[{id:"run-outpost-shooter",position:{x:8.5,z:-7},firstAimSeconds:.85}]},J0={obstacles:[Ie("run-vitality-barrier",{x:-2.6,z:2.3},Or,!0),Ie("run-vitality-wall",{x:-4.6,z:5.1},ul),Ie("run-vitality-pillar",{x:4.8,z:1.9},hi)],chargers:[{id:"run-vitality-charger-left",position:{x:-3,z:-6},startDelaySeconds:.65},{id:"run-vitality-charger-right",position:{x:7,z:-2.5},startDelaySeconds:1.8}],shooters:[{id:"run-vitality-shooter",position:{x:-9,z:-7.5},firstAimSeconds:2.65}]},Q0={obstacles:[Ie("run-thunder-barrier",{x:4,z:2},Or,!0),Ie("run-thunder-wall",{x:4.8,z:4.7},ul),Ie("run-thunder-pillar",{x:-3.8,z:-.8},hi)],chargers:[{id:"run-thunder-charger",position:{x:3.6,z:-6.2},startDelaySeconds:.55}],shooters:[{id:"run-thunder-shooter-left",position:{x:-8.5,z:-5.5},firstAimSeconds:1.25},{id:"run-thunder-shooter-right",position:{x:9.3,z:-3.8},firstAimSeconds:2.7}]},iE=[[Ie("tram-left",{x:-5,z:1},hi),Ie("tram-right",{x:5,z:1},hi),Ie("tram-rail",{x:0,z:5},Or,!0)],[Ie("ring-west",{x:-6,z:4},ul),Ie("ring-east",{x:5,z:2},Or,!0),Ie("ring-north",{x:0,z:-4},hi),Ie("ring-south",{x:1,z:6},hi)]],sE=[Ie("rift-west",{x:-7,z:1},hi),Ie("rift-east",{x:7,z:1},hi),Ie("rift-south",{x:0,z:6},Or,!0)];function Id(n,t=0){const e=(t&4)===0;return n===3===e?0:1}function Gc(n,t){return n===1?"Trạm tiền tiêu":n===2?"Khu phong tỏa":n===6?"Giao lộ Khe Nứt":n===5?"Chốt Khe Nứt":n!==3&&n!==4?qi[n].name:Id(n,t)===0?"Ga đổ nát":"Đường vành đai"}function hl(n,t,e){if(n===6)return{obstacles:[],chargers:[],shooters:[]};if(n===1)return nE;const i=t==="thunder"||t==="hammer";if(n===2)return e===void 0||(e&1)===0?i?Q0:J0:i?J0:Q0;const s=(e??0)&2?-1:1;if(n===5){const d=i?{id:"escort",species:"spore",position:{x:8*s,z:-7},delay:2}:{id:"escort",species:"reaper",position:{x:-8*s,z:-7},delay:.6};return{obstacles:sE,chargers:[],shooters:[],rift:[{id:"warden",species:"warden",position:{x:0,z:-6},delay:.5},d]}}const r={x:-9*s,z:-7},o={x:9*s,z:-7},a=[{id:"run-lead",position:r,startDelaySeconds:.4}],c=[{id:"run-rear",position:o,firstAimSeconds:1.45}],l={x:-8*s,z:7};if(i?c.push({id:"run-support",position:l,firstAimSeconds:2.5}):a.push({id:"run-wing",position:l,startDelaySeconds:1.65}),n!==3&&n!==4)throw new Error("Cần cấu hình tầng cho phòng "+n);const u=iE[Id(n,e)],h=[{id:"sickle-west",species:"reaper",position:{x:-3,z:-8},delay:.2},{id:"sickle-east",species:"reaper",position:{x:3,z:-8},delay:1.2}];return n>=4&&h.push({id:"spore",species:"spore",position:{x:9*s,z:7},delay:1.3}),{obstacles:u,chargers:a,shooters:c,rift:h}}function j0(n,t,e){const i=hl(n,t,e);if(n===6)return i;const s=[...i.rift??[]];function r(o,a,c,l){s.push({id:"district-"+s.length,species:o,position:{x:a,z:c},delay:l})}return(n===1||n===2||n===4)&&r("shield",-12,-3,1.4),(n===2||n===3)&&r("miner",12,4,2.1),n===5&&(r("shield",11,-3,1.7),r("miner",-12,4,2.2),r("reaper",-13,-8,2.8),r("reaper",13,-8,3.4),r("spore",11,8,4),r("reaper",-9,9,4.6)),{...i,rift:s}}function rE(n){const t=[];if(n)for(const e of[-5,5])for(const i of[-3.8,3.8])t.push({...Ie("cargo-"+e+"-"+i,{x:e,z:i},{x:1.75,z:1.35}),surface:"cargo"});else for(let e=-2;e<=2;e++)t.push({...Ie("shutter-"+e,{x:e*3,z:-2.8},{x:1.49,z:.26},!0),surface:"shutter"});return{obstacles:t,chargers:[],shooters:[{id:"sentry",position:{x:0,z:-8.5},firstAimSeconds:1.4}],rift:[{id:"guard",species:"shield",position:{x:-9.5,z:-5.5},delay:1.3},{id:"scythe",species:"scythe",position:{x:9.5,z:1},delay:.5},{id:"flank",species:"reaper",position:{x:-10,z:5},delay:2.8}]}}function Ih(n){const t=Gi(n);if(!t)return(n.hero?j0:hl)(n.room,n.reward,n.route);switch(t.layout){case"outpost":return{obstacles:[{...Ie("evac",{x:-5,z:-3},{x:2.45,z:1}),surface:"car"}],chargers:[{id:"ram",position:{x:2,z:-8},startDelaySeconds:.55}],shooters:[{id:"eye",position:{x:-8,z:-8},firstAimSeconds:1.45}],rift:[{id:"guard",species:"shield",position:{x:11,z:4},delay:2.1}]};case"sinkhole":return{obstacles:[-7.6,-1.7,5.5].map((e,i)=>({...Ie("pit-"+i,{x:0,z:e},{x:5,z:[1.5,.85,1.9][i]}),surface:"pit"})),chargers:[{id:"ram",position:{x:11,z:1},startDelaySeconds:.9}],shooters:[{id:"eye",position:{x:-10,z:-6},firstAimSeconds:1.5}],rift:[{id:"hunter",species:"reaper",position:{x:-9,z:3},delay:.6},{id:"mine",species:"miner",position:{x:12,z:-8},delay:2.3},{id:"spore",species:"spore",position:{x:5,z:10},delay:3.2}]};case"platform":return{obstacles:[],chargers:[],shooters:[-1,1].map(e=>({id:"eye-"+e,position:{x:e*11,z:e*6},firstAimSeconds:2+e*.75})),rift:[{id:"hunter",species:"reaper",position:{x:0,z:-9},delay:.6},{id:"guard",species:"shield",position:{x:-9,z:1},delay:1.9},{id:"scythe",species:"scythe",position:{x:8,z:-3},delay:2.5},{id:"spore",species:"spore",position:{x:0,z:10},delay:3}]};case"signals":{const e=[];for(const i of[-4.5,4.5]){const s="silk-"+i;e.push({...Ie(s,{x:0,z:i},{x:5,z:.15}),surface:"silk"});for(const r of[-5.5,5.5])e.push({...Ie(s+"-"+r,{x:r,z:i},hi),surface:"nest",webId:s})}return{obstacles:e,chargers:[-1,1].map(i=>({id:"ram-"+i,position:{x:2*i,z:10*i},startDelaySeconds:1.45+i*.85})),shooters:[{id:"eye",position:{x:12,z:-6},firstAimSeconds:1.5}],rift:[{id:"guard",species:"shield",position:{x:10,z:1},delay:1.2},{id:"mine",species:"miner",position:{x:-12,z:7},delay:2.8},{id:"hunter",species:"reaper",position:{x:-10,z:-1},delay:2},{id:"spore",species:"spore",position:{x:-7,z:-9},delay:3.6}]}}case"junction":return{obstacles:[-1,1].map(e=>({...Ie("carriage-"+e,{x:7*e,z:3.8*e},{x:3.7,z:1.15}),surface:"train"})),shooters:[{id:"eye",position:{x:-12,z:6},firstAimSeconds:2}],chargers:[{id:"ram",position:{x:12,z:-5},startDelaySeconds:1.65}],rift:[{id:"warden",species:"warden",position:{x:0,z:-7},delay:.75},{id:"hunter",species:"reaper",position:{x:-10,z:0},delay:2.5},{id:"mine",species:"miner",position:{x:-3,z:10},delay:3.2}]};case"summit":case"varkha":return{chargers:[],shooters:[],obstacles:[]};case"lanes":case"warehouse":return rE(t.layout==="warehouse");default:return j0(t.layout,null,(n.route??0)&3)}}function Lh(n){const t=new Map([["Húc Giáp",n.chargers.length],["Gai Nhãn",n.shooters.length]]);for(const e of n.rift??[]){const{name:i}=Hc[e.species];t.set(i,(t.get(i)??0)+1)}return[...t].filter(([,e])=>e).map(([e,i])=>i+" "+e).join(" · ")}const fu=Math.round(1/Ue.stepSeconds),pu=2,oE=5e-4;function dc(n){return n.kind==="player"?void 0:ne(n)}function tp(n,t,e,{state:i}){const s={...t,radius:e};for(const r of i.entities.values()){const o=dc(r);!o||o.hp<=0||n.targets.get(r)==="core"||(Un(t,r)?n.targets.set(r,"core"):Un(s,r)&&n.targets.set(r,"edge"))}}function ep(n,t,e,i,s,r=!1){n.dispatch({type:"attack",attack:{id:t,sourceId:e,targetId:i.id,area:{shape:"circle",center:i.position,radius:0},damage:s,impact:r?"heavy":"light",stunSeconds:r?1:void 0}}),n.dispatch({type:"attack-ended",attackId:t})}function fc(){const n=new Map,t=new Map;return{simulation:{reset(){n.clear(),t.clear()},command(e){e.type==="attack-ended"&&n.delete(e.attackId)},step(e,i){const{state:s}=i;for(const c of s.entities.values())c.kind==="special-landing"&&s.timeSeconds-c.createdAt>=Ae.landingFlashSeconds&&s.entities.delete(c.id);const r=Jt(s);if(!r)return;for(const[c,l]of t){const{target:u}=l,h=dc(u);s.entities.get(u.id)!==u||!h||h.hp<=0?(u.electrifiedUntil=0,t.delete(c)):s.tick+1>=l.nextTick&&(ep(i,`${c}-tick-${pu-l.ticksLeft+1}`,r.id,u,l.damage),l.nextTick+=fu,l.ticksLeft-=1,l.ticksLeft||t.delete(c))}const o=r.specialFlight;if(!o||(tp(o,{shape:"capsule",from:o.sampledPosition,to:r.position,radius:Ae.pathCore},Ae.pathOuter,i),o.sampledPosition=r.position,s.tick!==o.landingTick))return;tp(o,{shape:"circle",center:r.position,radius:Ae.landingCore},Ae.landingOuter,i);for(const[c,l]of o.targets){if(s.entities.get(c.id)!==c||(dc(c)?.hp??0)<=0)continue;const u=`${o.id}-impact-${c.id}`;n.set(u,c);const h=l==="core";ep(i,u,r.id,c,Qn(r.hero,Ae.damage)*(h?1:.5),h)}const a={id:`${o.id}-landing`,kind:"special-landing",position:r.position,radius:Ae.landingOuter,facing:r.facing,createdAt:s.timeSeconds};s.entities.set(a.id,a)},event(e,{state:i}){if(e.type!=="hit")return;const s=n.get(e.attackId);if(!s||s.id!==e.targetId||i.entities.get(s.id)!==s)return;n.delete(e.attackId);const r=dc(s);!r||r.hp<=0||(t.set(e.attackId,{target:s,damage:r.maxHp*oE,nextTick:i.tick+fu,ticksLeft:pu}),s.electrifiedUntil=(i.tick+pu*fu)*Ue.stepSeconds)}},views:{"special-landing":_3}}}function aE(n){const t=new Ft,e=new Ft;t.add(e);const i=new ie({color:4413798,roughness:.64}),s=new ie({color:10507069,roughness:.64}),r=new Dt({color:16756352}),o=new Dt({color:12045265}),a=new Dt({transparent:!0,depthWrite:!1}),c=new Dt({color:16770427}),l=new Rt(new ze(.46,.52,.18,8),i);l.position.y=.09,l.castShadow=!0,t.add(l);const u=new Rt(new ze(.14,.24,1.05,8),i);u.position.y=.64,u.castShadow=!0,e.add(u);const h=new Rt(new ze(.41,.52,.68,8),s);h.position.y=1.32,h.castShadow=!0,e.add(h);const d=new Rt(new ze(.49,.51,.12,8),r);d.position.y=1.16,e.add(d);const f=new Rt(new be(.245,.341,32),o);f.rotation.x=-Math.PI/2,f.position.y=1.664,e.add(f);const p=new Rt(new ze(.125,.125,.025,16),r);p.position.y=1.666,e.add(p);const x=new Rt(new be(n.radius-.065,n.radius,32),o);x.rotation.x=-Math.PI/2,x.position.y=.027,t.add(x);const m=new Rt(new be(.82,1,32),a);m.rotation.x=-Math.PI/2,m.position.y=.04,t.add(m);const g=new Ft,M=new Hn(.115);for(let R=0;R<3;R+=1){const I=R*2*Math.PI/3,E=new Rt(M,c);E.position.set(.56*Math.cos(I),0,.56*Math.sin(I)),g.add(E)}g.position.y=1.96,t.add(g);const _=new Dt({color:Xr,transparent:!0,opacity:.74,depthWrite:!1}),y=new Rt(new be(n.radius+.09,n.radius+.18,8),_);y.rotation.x=-Math.PI/2,y.position.y=.049,t.add(y);const w=document.createElement("canvas");w.width=128,w.height=20;const b=w.getContext("2d"),v=new im(w);v.colorSpace=wn;const S=new jh({map:v,depthWrite:!1}),A=new Qp(S);A.scale.set(1.5,.235,1),t.add(A);let T=-1;return{root:t,update(R,I){if(!Cr(R)){t.visible=!1;return}t.visible=!0;const{hp:E,maxHp:P,stunUntil:U,interruptUntil:z,flash:L}=R.practice,q=I.timeSeconds,G=E===0,W=!G&&U>q,D=!G&&z>q,O=Ze?.matches??!1,$=fd(R)?Math.max(0,((L?.until??0)-q)/Mp):0,Y=L?.impact==="heavy",K=.5+.5*Math.sin(q*5);e.scale.y=G?.22:1,e.rotation.x=W?.15:O?0:(Y?.24:.09)*$,s.color.setHex($>0?Y?16749142:16769202:10507069),r.color.setHex(G?5465448:W?16770427:D?16547922:16756352),d.scale.setScalar(G||W||D||O?1:1+.06*K),o.color.setHex(G?7177612:W?16770427:12045265),m.visible=$>0&&!O,m.scale.setScalar(.68+(Y?.62:.34)*(1-$)),a.color.setHex(Y?16749142:16773590),a.opacity=$,g.visible=W,g.rotation.y=O?0:q*6,y.visible=!G&&(R.electrifiedUntil??0)>q,A.position.y=G?.68:2.32,E!==T&&(b.fillStyle="#91aab1",b.fillRect(0,0,128,20),b.fillStyle="#17242d",b.fillRect(2,2,124,16),b.fillStyle="#a1e8c3",b.fillRect(2,2,124*E/P,16),v.needsUpdate=!0,T=E)},dispose(){t.traverse(R=>{R instanceof Rt&&R.geometry!==M&&R.geometry.dispose()}),M.dispose();for(const R of[i,s,r,o,a,c,S,_])R.dispose();v.dispose()}}}const cE=[{x:-.95,z:-3.4},{x:.95,z:-3.4},{x:4.8,z:-4.5}],np=100,lE=2,uE=.32;function hE(n,t){const e=n.stunSeconds??0;if(!Number.isFinite(n.area.radius)||n.area.radius<0||!Number.isFinite(n.damage)||n.damage<0||!Number.isFinite(e)||e<0||t.state.entities.get(n.sourceId)?.kind!=="player")return;const i=t.state.timeSeconds;for(const s of t.state.entities.values()){if(n.targetId!==void 0&&s.id!==n.targetId||!Cr(s))continue;const r=s.practice,o=s.damageTakenMultiplier??1;if(o<=0||r.hp===0||r.hitAttackIds.has(n.id)||!Un(n.area,s))continue;r.hitAttackIds.add(n.id);const a=i>=r.stunUntil&&i>=r.interruptUntil;n.impact==="heavy"&&a&&(r.interruptUntil=i+uE),e>0&&(r.stunUntil=Math.max(r.stunUntil,i+e)),r.flash={impact:n.impact,until:i+Mp};const c=Math.min(r.hp,n.damage*o);r.hp-=c,n.lift&&e>0&&r.hp>0&&(s.launch={start:i,duration:n.lift}),t.emit({type:"hit",attackId:n.id,sourceId:n.sourceId,targetId:s.id,damage:c,impact:n.impact,stunSeconds:e}),r.hp===0&&(r.respawnAt=i+lE,t.emit({type:"entity-defeated",entityId:s.id}))}}const dE={simulation:{reset({state:n}){for(const[t,e]of cE.entries()){const i={id:`practice-target-${t+1}`,kind:"target",position:e,radius:.62,facing:0,practice:{spawn:e,maxHp:np,hp:np,hitAttackIds:new Set,stunUntil:0,interruptUntil:0,respawnAt:0,flash:null}};n.entities.set(i.id,i)}},command(n,t){if(n.type==="attack"&&hE(n.attack,t),n.type==="attack-ended")for(const e of t.state.entities.values())Cr(e)&&e.practice.hitAttackIds.delete(n.attackId)},step(n,{state:t}){for(const e of t.entities.values()){if(!Cr(e))continue;const i=e.practice;i.hp>0||t.timeSeconds<i.respawnAt||(e.position=i.spawn,delete e.rootedUntil,delete e.burningUntil,delete e.launch,i.hp=i.maxHp,i.stunUntil=0,i.interruptUntil=0,i.respawnAt=0,i.flash=null)}}},views:{target:aE}};function ip(n){const t=Jt(n),e=t.fighter??t.caster,i=(s=0)=>Math.max(0,s-n.tick);return{sap:t.fighter?.sap??0,decay:i(t.fighter?.decay),dash:t.dash.readyTicks.map(i),secondary:i(e?.secondary),ultimate:i(e?.ultimate),hammer:i(t.nextThrowTick)}}function Mg(n,t,e){const{room:i,hero:s,hp:r,maxHp:o,maxEnergy:a,dashCapacity:c,thunderRank:l}=t,u=Jt(n);if(di(u,o).hp=r,u.facing=Math.PI,u.training=e,a!==void 0&&(u.maxEnergy=a),Qm(n,e?"practice":`run-room-${i}`),s){u.hero=s,(s.form==="grass"||s.form==="earth")&&(u.fighter=G3(s.form)),s.form==="earth"&&(u.armor=s.armor),s.form==="wind"&&(u.wing=GS()),(s.form==="ice"||s.form==="fire")&&(u.caster=dS()),N0(u,{capacity:s.dash===3?3:void 0,minIntervalSeconds:e||s.chain?0:.5});const h=t.resources;if(h){u.fighter&&(u.fighter.hadArmor=!!u.armor,u.fighter.sap=h.sap,u.fighter.decay=h.decay),u.dash.readyTicks=u.dash.readyTicks.map((f,p)=>h.dash[p]??0),u.nextThrowTick=h.hammer;const d=u.fighter??u.caster;d&&(d.secondary=h.secondary,d.ultimate=h.ultimate)}}else if(c===3){const h=Md[(l??1)-1];u.hammerBonus=h.hammerBonus,N0(u,{capacity:3,minIntervalSeconds:h.interval})}return u}function _g(){return[Ao,uc,{simulation:$3},{simulation:qS},{simulation:xS},fc()]}function fE(n){const t={simulation:{reset({state:e}){e.bounds=ae,Mg(e,n(),!0)}}};return[md(),t,..._g(),dE]}function pE(n,t){const e=Jt(n);if(!e?.hero||n.paused)return;for(const s of n.entities.values())s.kind==="projectile"&&"distanceTravelled"in s&&n.entities.delete(s.id);const i="test-clear-"+n.tick;t({type:"attack",attack:{id:i,sourceId:e.id,impact:"heavy",area:{shape:"circle",center:{x:0,z:0},radius:50},damage:9999}}),t({type:"attack-ended",attackId:i})}function sp(n,t){return Math.atan2(t.x-n.x,t.z-n.z)}function mE(n,t=Math.random,e=Math.random){let i=0,s="fighting",r=hl(1,null),o=[],a,c=!1,l=!1;const u=$w(t),h=u.module.simulation,d={views:{...u.module.views,boss:_=>_.id===Ad?ww():u.module.views.boss(_)},simulation:{reset(_){if(!l)return;h.reset?.(_);const y=ea(_.state);y.acidEnabled=c,o.push(y)},command(_,y){l&&h.command?.(_,y)},step(_,y){if(l){h.step?.(_,y);for(const{id:w}of Rh){const b=y.state.entities.get(w);b&&!o.includes(b)&&o.push(b)}}}}},f={views:{summon:eE},simulation:{command(_){_.type==="attack"&&_.attack.id.startsWith("test-clear-")&&a?.cancel()},reset({state:_}){const y=n(),{room:w,phase:b,hero:v}=y;c=!!y.floorZero;const S=Gi(y)?.layout??w;l=cs(y)&&b!=="rest",_.bounds=v&&!l?os:ae,r=b==="rest"?{obstacles:[],chargers:[],shooters:[]}:Ih(y),v&&!l&&b!=="rest"&&typeof S=="number"&&Jw(_,S),b!=="rest"&&(S==="sinkhole"||S==="platform")&&Kw(_,S),s="fighting",i=0,o=[];const A=Mg(_,y,!1);if(a=void 0,S==="summit"&&b!=="rest"){o.push(_w(_));return}if(v&&b!=="rest"&&Gi(y)?.role==="normal"){a=tE(_,r,o,e);return}for(const T of r.rift??[])o.push(Cd(_,T));for(const T of r.chargers)o.push(sa(_,{...T,facing:sp(T.position,A.position)},A.position));for(const{id:T,position:R,firstAimSeconds:I}of r.shooters){const E=ia(_,T,R,sp(R,A.position));E.phaseEndsAt=_.timeSeconds+I,E.lastSeen=A.position,o.push(E)}}}};function p(_){const y=_.simulation;return y?{..._,simulation:{...y,command(w,b){s==="fighting"&&y.command?.(w,b)},step(w,b){s==="fighting"&&y.step?.(w,b)}}}:_}function x(){let _=0;for(const y of o)(ne(y)?.hp??0)>0&&_++;return _}function m(){return x()+(a?.reserves()??0)}const g={simulation:{step(_,{state:y}){if(s==="fighting"){if(i=y.tick,ne(Jt(y))?.hp===0){s="defeat",a?.cancel();return}if(a?.step(o.length-x()),l&&u.result()==="victory"||m()===0&&!Td(y)){if(!l||c)for(const w of o)y.entities.delete(w.id);for(const w of y.entities.values())(w.kind==="trap"||c&&["obstacle","projectile","egg"].includes(w.kind))&&y.entities.delete(w.id);s="cleared"}}}}},M=[md(),f,ll(()=>r.obstacles),..._g(),Lw(),Ed(()=>l?Rh:a?.chargers??r.chargers,{spawnOnReset:!1}),{simulation:_d(Jt),views:{shooter:bd,projectile:wd}},Qw(m),d,{simulation:Sw(Jt)}].map(p);return{boss:u,modules:[...M,g],result:()=>s,remaining:m,waveInfo:()=>a?.info(),stats:()=>({ticks:i,kills:o.length-x()})}}const gE={acid:"Phun axit · Né ngang",charge:"Húc lưỡi hái độc",fissures:"Đầu lâu độc",quake:"Địa chấn độc"};function Ts(n,t){n.textContent!==t&&(n.textContent=t)}function xE(n){return n.exposedCore?"Lộ lõi · Áp sát phản công":n.interruptible?"Lấy đà · Có thể ngắt":n.stage==="breaking"?"Ngủ đông":n.stage==="staggered"?"Đã ngắt đòn":n.stage==="defeated"?"Đã hạ gục":n.attack?gE[n.attack]+(n.guarded?" · Giáp chống choáng":""):"Áp sát"}function vE(n){const t=document.createElement("section");t.className="boss-hud",t.setAttribute("aria-labelledby","boss-hud-name"),t.innerHTML=`
    <div class="boss-hud-heading">
      <h2 id="boss-hud-name">${_0}</h2>
      <output class="boss-hud-phase">Pha 1 · Giáp nguyên</output>
    </div>
    <div class="boss-hud-track" style="--boss-threshold:${(1-Nc)*100}%">
      <progress aria-label="Máu Varkha" aria-description="Ngủ đông 5 giây ở mốc 50 phần trăm" max="${vr}" value="${vr}"></progress>
      <span aria-hidden="true" class="boss-hud-threshold"></span>
    </div>
    <div class="boss-hud-detail">
      <output class="boss-hud-health">Varkha ${vr}/${vr} HP</output>
      <output class="boss-hud-action">Áp sát</output>
    </div>`,n.before(t);const e=t.querySelector(".boss-hud-phase"),i=t.querySelector(".boss-hud-health"),s=t.querySelector(".boss-hud-action"),r=t.querySelector(".boss-hud-track progress"),o=t.querySelector("h2"),a=t.querySelector(".boss-hud-track"),c=document.createElement("span");return c.className="boss-hud-threshold",c.style.left="35%",c.hidden=!0,a.append(c),{element:t,update(l){const u=Oc(l);if(t.hasAttribute("data-duel")!==!!u&&(t.toggleAttribute("data-duel",!!u),c.hidden=!u,Ts(o,u?"Kharvex · Đao Dực":_0),a.style.setProperty("--boss-threshold",u?"70%":(1-Nc)*100+"%"),r.setAttribute("aria-label",u?"Máu Kharvex":"Máu Varkha"),r.setAttribute("aria-description",u?"Đổi chuỗi ở 70% và 35%":"Ngủ đông 5 giây ở mốc 50 phần trăm"),r.max=u?ne(u).maxHp:vr),u){const{hp:y,maxHp:w}=ne(u),[b]=Rd[u.stage],v=u.stage==="stuck"||u.stage==="recover";t.toggleAttribute("data-opening",v),t.dataset.phase!==String(u.phase)&&(t.dataset.phase=String(u.phase)),Ts(e,"Pha "+u.phase+"/3"),Ts(s,v?b+" · Phản công":b),Ts(i,"Kharvex "+Math.ceil(y)+"/"+w+" HP"),r.value!==y&&(r.value=y);return}const h=ea(l),d=ne(h);if(!h||!d)return;const{pose:f}=h,p=String(f.phase);t.dataset.phase!==p&&(t.dataset.phase=p),t.toggleAttribute("data-opening",f.exposedCore||f.interruptible);const x=f.stage==="breaking",m=h.poison,g=m?"Độc ×"+m.stacks+" · "+(Math.ceil((m.untilTick-l.tick)/6)/10).toFixed(1)+" s":f.phase===1?"Giáp nguyên":"Giáp vỡ";Ts(e,x?m?"Ngủ đông · "+g:"Ngủ đông · Miễn sát thương":"Pha "+p+" · "+g);const M=x?[...l.entities.values()].filter(y=>y.kind==="egg").length:0,_=((Jt(l)?.webbedUntilTick??-1)-l.tick)/60;Ts(s,x?"Trứng "+M+"/3 · "+Math.max(0,f.stageEndsAt-l.timeSeconds).toFixed(1)+" s":_>0&&!f.attack?"Dính axit · −25% tốc chạy · "+_.toFixed(1)+" s":f.interruptible&&(Jt(l)?.fighter||Jt(l)?.wing||Jt(l)?.hero?.form==="fire")?"Lấy đà · Né ngang":xE(f)),Ts(i,`Varkha ${Math.ceil(d.hp)}/${d.maxHp} HP`),r.value!==d.hp&&(r.value=d.hp)}}}function rp(n){return n.key==="Enter"||n.key===" "||["Enter","NumpadEnter","Space"].includes(n.code)}function ME(n,{canPlay:t,resume:e,canvas:i}){let s=null,r=null;function o(){s=r=null}let a=!1;window.addEventListener("mousedown",c=>{c.button===0&&(c.detail<=1?a=c.detail===1&&c.target instanceof Node&&e.contains(c.target):a&&c.target===i&&(c.preventDefault(),c.stopPropagation()))},{capture:!0});for(const[c,l]of n)c.addEventListener("keydown",u=>{rp(u)&&(u.preventDefault(),!u.repeat&&!u.altKey&&!u.ctrlKey&&!u.metaKey&&!u.isComposing&&t()&&(s={button:c,code:u.code||u.key}))}),c.addEventListener("keyup",u=>{rp(u)&&(u.preventDefault(),!(s?.button!==c||s.code!==(u.code||u.key))&&(s=null,!u.altKey&&!u.ctrlKey&&!u.metaKey&&!u.isComposing&&t()&&l()))}),c.addEventListener("blur",()=>{s?.button===c&&(s=null)}),c.addEventListener("pointerdown",u=>{r=u.button===0&&u.isPrimary&&t()?{button:c,id:u.pointerId,released:!1}:null}),c.addEventListener("pointerup",u=>{r?.button===c&&u.pointerId===r.id&&u.button===0&&(r.released=!0)}),c.addEventListener("click",u=>{const h=r;r=null,t()&&(u.detail===0||u.detail===1&&h?.button===c&&h.released)&&l()});return window.addEventListener("pointercancel",o),window.addEventListener("blur",o),document.addEventListener("visibilitychange",o),o}const kh={vitality:{name:"Sinh lực",effect:"+25 HP hiện tại và tối đa",enemies:"2 Húc Giáp · 1 Gai Nhãn"},thunder:{name:"Bước sấm",effect:"3 lượt Dash · HP giữ nguyên khi vào phòng",enemies:"1 Húc Giáp · 2 Gai Nhãn"}};function _E(n,t){const e=(n.combatTicks??0)+(n.phase==="fighting"?t:0),i=Math.floor(e*Ue.stepSeconds);return[Math.floor(i/60),i%60].map(s=>String(s).padStart(2,"0")).join(":")}function yr(n){const{room:t,route:e}=n,i=Gi(n)?.name??Gc(t,e);return`Phòng ${t}/${xd(n)} · ${i}`}function vo(n){const{hero:t,collected:e,reward:i,route:s,thunderRank:r=0,maxHp:o,maxEnergy:a=Ae.maxEnergy}=n;if(t)return Mn[t.form].name+" · "+(e?.length?zh[e[e.length-1]][1]+" ("+e.length+(n.testStart?" đã nhận":"/"+rg(n))+")":Mn[t.form].weapon);if(!i)return"Chưa chọn";if(s===void 0&&(i==="vitality"||i==="thunder"))return`${kh[i].name} · ${kh[i].effect}`;const c=[];if(o>us&&c.push(`+${o-us} HP`),a>Ae.maxEnergy&&c.push(`+${a-Ae.maxEnergy} Mana`),r){const{hammerBonus:l,interval:u}=Md[r-1];c.push("3 Dash"),l&&c.push(`Búa +${l}/+${l/2}`),u<.5&&c.push("Dash cách 0,35 s")}return c.join(" · ")}function yE(n,t){switch(n){case"intro":return"Sẵn sàng";case"fighting":return t?"Tạm dừng":"Đang đấu";case"rest":return"Đang nghỉ";case"choice":return"Chọn cổng";case"victory":return"Chiến thắng";case"defeat":return"Thất bại"}}function SE(n,t){const{room:e,phase:i,reward:s,hp:r,maxHp:o}=n,{route:a}=n;if(i==="rest"){const c=n.maxEnergy??Ae.maxEnergy;return{title:"Trạm tiếp tế",detail:`${n.recoveredHp?`Hồi ${Math.round(n.recoveredHp*10)/10} HP`:r===o?"Máu đã đầy":"Đã dùng tiếp tế"} · ${Math.ceil(r)}/${o} HP · ${n.hero?.form==="earth"?`${n.hero.armor}/${n.hero.armor} Giáp`:n.hero?.form==="wind"?`${fs}/${fs} lông vũ`:c+"/"+c+" năng lượng"}
Thưởng · ${vo(n)}`,primary:"Đến Giao lộ Khe Nứt"}}if(i==="intro"){if(a!==void 0){const c=Gi(n);if(c){const d=c.role==="mini"?"Mini boss · Varkha":c.role==="boss"?"Boss cuối · Kharvex, Đao Dực":c.role==="elite"?"Tinh anh":typeof c.layout=="number"?"Bố cục tạm":c.layout==="warehouse"?"Phòng mẫu":"Phòng chiến đấu",f=t?`${t.total} quái · Mở đầu ${t.opening} · Tiếp viện sau mỗi ${Ch} quái bị hạ.
`:c.role==="boss"||cs(n)?"":Lh(Ih(n))+". ";return{title:yr(n),detail:`${c.scene} · ${d}
${f}${c.tip}`,primary:cs(n)?"Bắt đầu trận Varkha":c.role==="boss"?"Bắt đầu trận Kharvex":`Bắt đầu phòng ${e}`}}if(cs(n))return{title:yr(n),detail:"Varkha · Né húc, rời bãi nổ và tránh các đợt sóng. Khi Varkha còn 50% HP, phá ba trứng trong 5 giây trước khi chúng nở.",primary:"Bắt đầu trận Varkha"};const l=n.hero?.form==="wind",u=n.hero?.form==="grass"||n.hero?.form==="earth",h=[n.hero?"Né bẫy gai đỏ. Vòng ra sau Khiên Thép hoặc chờ nó húc hụt.":"Dụ Húc Giáp đâm tường rồi áp sát Gai Nhãn.",n.hero?"Rời tâm mìn trước khi nổ hoặc hạ Phóng Mìn để hủy đòn.":"Né ngang khi vệt ngắm chuyển đỏ.",u?"Lướt ngang tránh vòng chém rồi phản công bằng Dash-Strike.":l?"Thu lông để hất nhẹ Liềm Tốc khi nó áp sát.":n.hero?.form==="fire"?"Giữ khoảng cách và duy trì hiệu ứng đốt lên Liềm Tốc.":"Liềm Tốc chém trong vòng cam. Dash Strike ngắt được đòn.","Rời vòng tím của Bào Tử trước khi nó phát nổ.",u||l||n.hero?.form==="fire"?"Né dấu cam và dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu.":"Ngắt dấu cam, né dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu."][e-1];return{title:yr(n),detail:`${Lh(Ih(n))}. ${h}`,primary:`Bắt đầu phòng ${e}`}}return{title:yr(n),detail:s==="vitality"||s==="thunder"?`${kh[s].enemies}. ${vo(n)}.`:"1 Húc Giáp · 1 Gai Nhãn. Dùng tường cứng để né đạn và chặn cú húc.",primary:`Bắt đầu phòng ${e}`}}if(a!==void 0){const c=Gi(n),l=i==="victory"?c?"Đã hạ Kharvex trên Đỉnh tháp neo":"Đã hạ Varkha":"Dừng ở "+(c?.name??Gc(e,a));return{title:i==="victory"?n.testStart?"Hoàn thành lượt test":c?"Hoàn thành Demo 4C":n.hero?"Hoàn thành Demo 3A":"Hoàn thành Hành trình 2B":"Keneji đã gục",detail:`${l} · ${Math.ceil(r)}/${o} HP
Thưởng · ${vo(n)}`,primary:"Chơi lại từ đầu"}}return{title:i==="victory"?"Hoàn thành Hành trình 2A":"Keneji đã gục",detail:`${yr(n)} · ${Math.ceil(r)}/${o} HP. Thưởng · ${vo(n)}.`,primary:"Chơi lại từ đầu"}}function bE(n,t=!1,e=!1){const i=e?"Demo 4C · Tầng 0":t?"Demo 3A":"Hành trình 2A";document.title="Keneji · "+i,document.querySelector("#arena-mode").textContent=i;const s=document.querySelector("#run-tip h3"),r=document.querySelector("#run-tip p"),o=t?"Chọn cổng bằng chuột hoặc phím <kbd>1</kbd> / <kbd>2</kbd>. Nhấn <kbd>R</kbd> để chọn lại hệ.":r.innerHTML;let a=0;document.querySelector("#training-tip").hidden=!0,document.querySelector("#run-tip").hidden=!1,document.querySelector("#reset-label").textContent="Lượt mới",n.dataset.mode="run",n.setAttribute("aria-label",i+" 3D"),n.querySelector(".run-hud").hidden=!1;const c=n.querySelector("#run-time"),l=n.querySelector("#run-summary"),u=l.querySelector("#summary-rooms"),h=l.querySelector("#summary-kills"),d=l.querySelector("#summary-time");c.hidden=!t,n.toggleAttribute("data-journey",t);const f=n.querySelector("#run-room"),p=n.querySelector("#run-reward"),x=n.querySelector("#run-progress");return{update(m,g,M,_){const y=(m.testStart?"Test · ":"")+(m.phase==="rest"?"Trạm tiếp tế":yr(m)),w=`Thưởng · ${vo(m)}`,v=(m.phase==="victory"||m.phase==="choice"||m.phase==="rest"?m.room:m.room-1)-((m.testStart??1)-1),S=xd(m)-((m.testStart??1)-1);if(t){if(m.room!==a){a=m.room;const I=Gi(m);s.textContent=I?.scene??(cs(m)?"Hạ Varkha":Xo(m)?"Mở trạm tiếp tế":"Nâng cấp sau mỗi phòng"),I?r.textContent=I.tip:cs(m)?r.textContent="Né liên tiếp 2–3 vòng độc. Khi Varkha ngủ đông, phá 3 trứng trong 5 giây.":Xo(m)?r.textContent="Hạ cả Hộ Vệ và quái đi cùng. Trạm hồi tối đa 30% máu trước trận Varkha.":r.innerHTML=o}const T=_E(m,M);c.textContent!==T&&(c.textContent=T);const R=m.phase==="rest"||m.phase==="victory"||m.phase==="defeat";R&&(u.textContent=v+"/"+S,h.textContent=String(m.kills),d.textContent=T),l.hidden===R&&(l.hidden=!R)}const A=m.phase==="fighting"?_&&g?`Đã hạ ${_.total-g}/${_.total}${_.summoning?" · Đang gọi "+_.summoning:""}`:g?`Còn ${g} quái`:"Chờ đạn tan":`Đã dọn ${v}/${S} phòng`;f.textContent!==y&&(f.textContent=y),p.textContent!==w&&(p.textContent=w),x.textContent!==A&&(x.textContent=A)}}}function yg(){let n=129733;return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}function wE(n,t){const e=document.createElement("canvas");e.width=1024,e.height=768;const i=e.getContext("2d"),s=yg();i.setTransform(e.width/n,0,0,e.height/t,0,0),i.fillStyle="#434d4c",i.fillRect(0,0,n,t);for(let o=0;o<90;o+=1)i.fillStyle=o%3===0?"#77817c1a":"#141d2322",i.fillRect(s()*n,s()*t,.45+s()*5,.09+s()*2.4);for(let o=0;o<18e3;o+=1)i.fillStyle=o%2===0?"#1c262b44":"#9ea19528",i.fillRect(s()*n,s()*t,.016+s()*.075,.016+s()*.055);i.lineWidth=.032,i.strokeStyle="#293538";for(const o of[4,10,16]){i.beginPath(),i.moveTo(0,o),i.lineTo(n,o);for(let a=5+o%3;a<n;a+=6)i.moveTo(a,o-6),i.lineTo(a,o);i.stroke()}for(let o=0;o<34;o+=1){let a=s()*n,c=s()*t;if(!(a>5&&a<n-5&&c>4&&c<t-4)){i.beginPath(),i.moveTo(a,c);for(let l=0;l<6;l+=1)a+=(s()-.5)*.8,c+=(s()-.5)*.95,i.lineTo(a,c);i.stroke()}}i.strokeStyle="#a19b7977",i.lineWidth=.07,i.strokeRect(.28,.28,n-.56,t-.56),i.fillStyle="#b9b39b58";for(const o of[n*.32,n*.68])for(const a of[1.48,t-1.48])i.fillRect(o-.48,a,.96,.066),i.fillRect(o-.33,a+.14,.66,.044);for(let o=0;o<1200;o+=1)i.fillStyle="#47504d48",i.fillRect(s()*n,s()*t,.07,.028);const r=new im(e);return r.colorSpace=wn,r.anisotropy=4,r}function EE(n,t=!1){const{halfWidth:e,halfDepth:i,spawn:s}=t?os:ae,r=e*2,o=i*2,a=new Ft;n.add(a),n.fog=new Jc(1054746,37,72);const c=new ie({map:wE(r,o),roughness:.98}),l=new ie({color:2634035,roughness:1}),u=new ie({color:7831931,roughness:.94}),h=new ie({color:6712933,roughness:.94}),d=new ie({color:9276535,roughness:.98}),f=new ie({color:6770759,roughness:1}),p=new ie({color:3954007,metalness:.34,roughness:.72}),x=new ie({color:10055758,roughness:.9}),m=new Dt({color:9671801}),g=new Dt({color:11702621});function M(T,R,I,E=!1){const P=new Rt(new Ge(...T),I);return P.position.set(...R),P.castShadow=E,P.receiveShadow=!0,a.add(P),P}const _=new Rt(new zn(130,130),l);_.rotation.x=-Math.PI/2,_.position.y=-.31,_.receiveShadow=!0,a.add(_),M([r+.68,.16,o+.68],[0,-.18,0],u),M([r,.16,o],[0,-.085,0],h);const y=new Rt(new zn(r,o),c);y.rotation.x=-Math.PI/2,y.receiveShadow=!0,a.add(y);const w=new Rt(new be(.96,1.005,64),m);w.rotation.x=-Math.PI/2,w.position.set(s.x,.007,s.z),a.add(w);for(const T of[-1,1]){for(const R of[-e+1.05,e-1.05]){const I=T*(i-.74);for(let E=0;E<4;E+=1){const P=M([.084,.006,.64],[R+(E-1.5)*.2,.009,I],g);P.rotation.y=-Math.PI/4}}for(const R of[-10.8,-5.4,0,5.4,10.8])M([1.65,.012,.075],[R,-.297,T*(i+2.1)],m);for(const R of[-6.9,0,6.9])M([.075,.012,1.52],[T*(e+2.05),-.297,R],m)}const b=yg();function v(T,R){for(let I=0;I<10;I+=1){const E=.11+b()*.37;M([.16+b()*.65,E,.15+b()*.75],[T+(b()-.5)*2.8,-.28+E/2,R+(b()-.5)*1.7],I%4===0?f:h,!0).rotation.set((b()-.5)*.65,b()*Math.PI,.22)}}function S(T,R,I){const E=R<0?1:-1,P=R+E*.85;M([4.5,.19,2.2],[T,-.24,R],u),M([4.1,.34,1.9],[T,.03,R],f,!0);for(const[z,L]of[-1.75,-.42,1.73].entries()){const q=I*[1,.72,.46][z];M([.38,q,1.8],[T+L,q/2-.16,R],h,!0),M([.43,q*.74,.16],[T+L,q*.37-.12,P+E*.12],d,!0);const G=M([.05,.47,.05],[T+L+.09,q+.034,R+.1],x,!0);G.rotation.z=(z-1)*.22}M([1.74,.22,1.94],[T-1.05,I*.58,R],h,!0);const U=M([2.24,.24,1.48],[T+.78,.43,R],d,!0);U.rotation.z=-.3*E;for(const z of[-1.27,-1,-.73])M([.067,I*.52,.052],[T+z,I*.28,P],p,!0);v(T+.53,R+E*1.52)}t||(S(-8.7,-i-4.25,3.75),S(2.2,-i-4.3,2.76),S(10.2,i+4.8,2.45)),v(-8.3,i+2.45),v(2.7,i+2.55),v(10.3,-i-2.55);for(const T of[-1,1]){const R=T*(e+1.05);for(const I of[-5.4,3.8]){M([.72,.47,2.1],[R,-.04,I],h,!0),M([.63,.13,1.84],[R,.26,I],d,!0);for(const E of[-.65,0,.65])M([.035,.085,.25],[R-T*.37,.09,I+E],g);v(T*(e+3.2),I+1.7)}}const A=new Wo(16769732,2.5);A.position.set(-10,22,-12),A.castShadow=!0,A.shadow.mapSize.set(2048,2048),A.shadow.camera.left=-23,A.shadow.camera.right=23,A.shadow.camera.top=23,A.shadow.camera.bottom=-23,A.shadow.camera.far=57,A.shadow.normalBias=.026,n.add(A,new rd(10602449,7435111,1.48))}function TE(){const n=new Ft;n.renderOrder=100;const t=new Dt({color:11272180,transparent:!0,depthTest:!1,depthWrite:!1,fog:!1}),e=new Rt(new be(.32,.376,40),t);e.rotation.x=-Math.PI/2,n.add(e);const i=new Rt(new zn(.09,.09),t);i.rotation.set(-Math.PI/2,0,Math.PI/4),n.add(i);for(let s=0;s<4;s+=1){const r=s*Math.PI/2,o=new Rt(new zn(.045,.19),t);o.rotation.set(-Math.PI/2,0,r),o.position.set(Math.sin(r)*.43,0,Math.cos(r)*.43),n.add(o)}return n}function op(n,t,e){return t>e?(t+e)/2:vn.clamp(n,t,e)}function AE(n){const t=new jc(-1,1,1,-1,.1,120),e={...bu},i=new Ii(new B(0,1,0),0),s=new vm,r=new Lt,o=new B;let a=1,c=ae;const l=new B,u=new B,h={zoom:1,x:0,y:0};function d(){const x=vn.degToRad(e.azimuth),{halfWidth:m,halfDepth:g}=c,M=Math.abs(Math.cos(x)),_=Math.abs(Math.sin(x)),y=m*M+g*_+1.55,w=(m*_+g*M)*Math.sin(vn.degToRad(e.elevation))+1.5;return{spanX:y,spanY:w,halfSpan:Math.max(y/a,w)*(100/e.zoom)}}function f(){const x=d().halfSpan/h.zoom,m=.57;t.left=h.x-x*a,t.right=h.x+x*a,t.top=h.y+x+m,t.bottom=h.y-x+m,t.updateProjectionMatrix()}function p(){const x=vn.degToRad(e.azimuth),m=vn.degToRad(e.elevation),g=42,M=g*Math.cos(m);t.position.set(M*Math.sin(x),g*Math.sin(m),M*Math.cos(x)),t.lookAt(0,0,0),t.updateMatrixWorld(),f()}return p(),{camera:t,setBounds(x=ae){c=x,p()},resize(x,m){a=x/m,p()},configure(x){Object.assign(e,x),p()},follow(x,m=0,g=1){const M={zoom:1,x:0,y:0};if(x){const{spanX:_,spanY:y,halfSpan:w}=d(),b=w/mc.zoom,v=b*a,S=b*m;l.setFromMatrixColumn(t.matrixWorld,0),u.setFromMatrixColumn(t.matrixWorld,1),M.zoom=mc.zoom,M.x=op(l.x*x.x+l.z*x.z,v-_,_-v),M.y=op(u.x*x.x+u.z*x.z-S,b-y-2*S,y-b)}if(!(M.zoom===h.zoom&&M.x===h.x&&M.y===h.y)){for(const _ of["zoom","x","y"]){const y=M[_]-h[_];h[_]=g>=1||Math.abs(y)<.001?M[_]:h[_]+y*g}f()}},screenToWorldDirection(x,m){const g=vn.degToRad(e.azimuth),M=Math.sin(g),_=Math.cos(g);return{x:x*_+m*M,z:-x*M+m*_}},projectPointer(x,m){const g=n.getBoundingClientRect();if(!g.width||!g.height||(r.set((x-g.left)/g.width*2-1,1-(m-g.top)/g.height*2),Math.abs(r.x)>1||Math.abs(r.y)>1)||(s.setFromCamera(r,t),!s.ray.intersectPlane(i,o)))return null;const{x:M,z:_}=o;return Math.abs(M)>c.halfWidth||Math.abs(_)>c.halfDepth?null:{x:M,z:_}}}}const Vc={preparing:1,locked:2,active:3},RE={windup:{text:"Húc Giáp đang lấy đà",phase:"preparing"},locked:{text:"Húc Giáp đã khóa hướng",phase:"locked"},charging:{text:"Húc Giáp đang húc",phase:"active"}},CE={aiming:{text:"Gai Nhãn đang ngắm",phase:"preparing"},locked:{text:"Gai Nhãn đã khóa hướng",phase:"locked"},volley:{text:"Gai Nhãn đang bắn",phase:"active"}},ap={acid:{interruptible:"Varkha tụ axit",warning:"Axit đã khóa hướng · Né ngang",active:"Axit đang bay"},charge:{interruptible:"Varkha lấy đà húc · Có thể ngắt",warning:"Varkha đã khóa hướng húc",active:"Varkha đang húc"},fissures:{interruptible:"Varkha gọi đầu lâu",warning:"Đầu lâu sắp trồi lên",active:"Đầu lâu đang phun độc"},quake:{interruptible:"Varkha giơ lưỡi hái",warning:"Sắp có địa chấn độc",active:"Vòng độc đang lan"}},cp={interruptible:"preparing",warning:"locked",active:"active"};function PE(n){let t;for(const r of n.telegraphs){const o=cp[r.state];if(t&&Vc[o]<=Vc[t.phase])continue;t={text:r.attack==="charge"&&r.id.endsWith("-echo")?o==="active"?"Vòng nổ trễ đang nổ":"Vòng nổ trễ sắp nổ":ap[r.attack][r.state],phase:o}}const{stage:e,attack:i,interruptible:s}=n.pose;if(!t&&i&&i!=="fissures"&&(e==="windup"||e==="locked"||e==="striking")){const r=e==="striking"?"active":s?"interruptible":"warning";t={text:ap[i][r],phase:cp[r]}}return t}function IE(n,t){let e=t;!e&&(Jt(n)?.webbedUntilTick??-1)>=n.tick&&(e={text:(n.entities.has(dd)?"Dính axit":"Dính tơ")+" · Chậm 25% · Vẫn Dash được",phase:"preparing"});for(const i of n.entities.values()){let s;if(i.kind==="charger"){const r=i.phase.kind;(r==="windup"||r==="locked"||r==="charging")&&(s=RE[r])}else if(i.kind==="shooter"){const{phase:r}=i;(r==="aiming"||r==="locked"||r==="volley")&&(s=CE[r])}else if(i.kind==="trap"&&i.warning){const r=Jt(n),o=i;r&&Un(Pd(o),r)&&(s={text:o.style==="rail"?"Rời ray điện!":o.style==="mine"?"Rời bãi mìn!":"Rời bẫy gai!",phase:"locked"})}else if(i.kind==="rift"){const{strike:r}=i;r&&(s={text:r.warning,phase:r.armored?"locked":"preparing"})}else if(i.kind==="boss"){const r=Oc(n);r?r.area&&(s={text:Rd[r.stage][0]+(r.stage==="pounce"?" · Rời điểm đáp":r.stage==="chop"?" · Né ngang":" · Né qua hông"),phase:"locked"}):s=PE(i)}s&&(!e||Vc[s.phase]>Vc[e.phase])&&(e=s)}return e}const LE=new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2});function kE(n){const t=n.querySelector("#hp-bar"),e=n.querySelector("#hp-readout"),i=n.querySelector(".hud-health"),s=n.querySelector("#hurt-readout"),r=n.querySelector("#combat-warning");return{update(o,a,c){const l=ne(o),u=l?.maxHp??us,h=l?.hp??u;t.max!==u&&(t.max=u),t.value!==h&&(t.value=h);const d=`${Math.ceil(h)}/${u} HP`;e.value!==d&&(e.value=d);const f=Wm(o,a.timeSeconds),p=f?.damage?`−${LE.format(f.damage)} HP`:"";s.value!==p&&(s.value=p),i.toggleAttribute("data-hurt",!!f);const x=IE(a,c),m=o.training?o.wing?"Chuột phải để thu lông":o.armor!==void 0?"Đánh trúng để hồi Giáp":"Mana đầy sau mỗi chiêu":x?.text??"Chưa có đòn báo trước",g=o.wing||o.fighter||o.hero?.form==="fire"?m.replace("Có thể ngắt","Né ngay"):m;r.value!==g&&(r.value=g);const M=x?.phase??"";r.dataset.phase!==M&&(r.dataset.phase=M)}}}function Wc(n,t,e,i){return n>e?i<0?(n-e)/-i:1/0:t<-e?i>0?(-e-t)/i:1/0:0}function lp(n,t,e){const i=n.elements;i[1]*=t,i[5]*=t,i[9]*=t,i[13]=e+(i[13]-e)*t}const $e={asphalt:4609115,crossroad:4016720,shoulder:5726566,repair:3425097,erosion:6318699,dust:7828582,paint:9867642,curb:10392174,fissure:2569273},mu=[[-3.22,.36],[-2.01,.86],[-2.29,2.08],[-1.32,1.72],[-1.44,3.14],[-.51,2.9],[-.76,4.52],[.23,3.63],[.65,4.02],[1.01,2.87],[1.49,3],[1.3,2.16],[2.38,2.54],[2.05,1.19],[3.07,.97],[2.54,.57],[1.58,.2],[.39,.04],[-1.56,.07]],DE=`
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
`;function NE(n,t,e){const i=[],s=[],r=new Yt;function o(f,p,x,m=1){r.setHex(x).multiplyScalar(m);for(let g=1;g<f.length-1;g+=1)for(const[M,_]of[f[0],f[g],f[g+1]])i.push(M,p,_),s.push(r.r,r.g,r.b)}function a(f,p,x,m,g,M,_=1){o([[f-x/2,p-m/2],[f-x/2,p+m/2],[f+x/2,p+m/2],[f+x/2,p-m/2]],g,M,_)}function c([f,p],[x,m],g,M,_,y=1){const w=Math.hypot(x-f,m-p),b=(m-p)*g/w/2,v=(f-x)*g/w/2;o([[f-b,p-v],[x-b,m-v],[x+b,m+v],[f+b,p+v]],M,_,y)}const l=n*2,u=t*2;a(0,0,l,u,0,$e.asphalt),a(0,0,10.5,u,.001,$e.crossroad),a(0,0,l,7.2,.002,$e.crossroad),a(0,0,10.5,7.2,.003,$e.asphalt,1.19);for(const f of[-1,1]){for(const p of[-1,1]){for(const[x,m]of[4.94,6.52,8.17].entries()){const g=f*(9.35-x*.2);a(g,p*m,6.1-x*.28,1.45,.004,$e.shoulder,.88+x*.038);for(const M of[7.1,9.35,11.58])a(f*M,p*m,.041,1.45,.005,$e.fissure,1.37)}for(let x=0;x<8;x+=1){const m=-4.36+x*1.24,g=-2.44+x*.7;a(m,p*4.58+(e()-.5)*.13,.58,1.28-e()*.32,.008,$e.paint,.7+e()*.21),a(f*6.34,g,1.26-e()*.34,.31,.008,$e.paint,.7+e()*.2)}}for(const p of[-.13,.13]){for(const x of[6.49,8.42,9.4])a(p,f*x,.066,x>9?.55:1.27,.009,$e.curb,.74);for(const x of[8.56,10.46,12.34])a(f*x,p,1.2,.064,.009,$e.curb,.74)}}for(let f=0;f<67;f+=1){const p=(e()-.5)*(l-3),x=(e()-.5)*(u-3.7),m=.18+e()*1.36,g=.1+e()*.72;o([[p-m,x],[p-.4*m,x+g],[p+m,x+g*.57],[p+m*.62,x-g*.5],[p-m*.77,x-g]],.006,f%3?$e.repair:$e.erosion,.97+e()*.21)}for(let f=0;f<1450;f+=1){const p=(e()-.5)*(l-.21),x=(e()-.5)*(u-.21);a(p,x,.024+e()*.13,.017+e()*.058,.011,f%3?$e.repair:$e.dust,.82+e()*.35)}for(const[f,p,x,m]of[[-3.2,-t,1.04,.62],[-1.8,-t,-.72,.71],[-4.7,-t,-.95,.33],[n,-6.78,-1,.51],[-n,5.56,.71,-.45],[7.44,t,-.91,-.45]]){let g=[f,p];for(let M=0;M<7;M+=1){const _=[g[0]+x+(e()-.5)*1.02,g[1]+m+(e()-.5)*.72],y=.17-M*.019;c(g,_,y,.015,$e.fissure),c([g[0]+.052,g[1]],[_[0]+.049,_[1]],y*.24,.016,$e.erosion);const w=[g[0]-m*(.61+e()),g[1]+x*(.41+e()*.65)];c(g,w,y*.4,.016,$e.fissure),g=_}}for(const f of[-1,1])a(0,f*(t-.055),l,.11,.023,$e.curb,.87),a(f*(n-.055),0,.11,u-.22,.023,$e.curb,.87);const h=new ue;h.setAttribute("position",new Vt(i,3)),h.setAttribute("color",new Vt(s,3)),h.computeVertexNormals();const d=new Rt(h,new ie({vertexColors:!0,roughness:.98}));return d.receiveShadow=!0,d}function UE(){const n=[];for(const e of[-1,1])for(const i of[-1,1]){const s=(r,o)=>{const a=r*Math.PI/12,c=o*(.95+.1*Math.cos(r*5));return[e*(ae.halfWidth+.4-c*Math.cos(a)),.1+1.35*(1-o/4),i*(ae.halfDepth+.4-c*Math.sin(a))]};for(let r=0;r<=6;r++)if(n.push(...s(r,0),...s(r,4)),!!r)for(let o=1;o<=4;o++){const a=s(r-1,o),c=s(r,o),l=a.map((u,h)=>(u+c[h])*.5-(h===1?.09:0));n.push(...a,...l,...l,...c)}}const t=new ue;return t.setAttribute("position",new Vt(n,3)),new hx(t,new ed({color:11986142,transparent:!0,opacity:.46,depthWrite:!1}))}function zE(n,t=2048,e=!1){const i=e?UE():void 0;i&&n.add(i);const{halfWidth:s,halfDepth:r}=ae,o=new Ft;o.name="Giao lộ Khe Nứt",n.add(o);const a=new Yt(1647915);n.background=a,n.fog=new Jc(a,39,78);let c=49271;function l(){return c=Math.imul(c,1664525)+1013904223>>>0,c/4294967296}const u=new Rt(new zn(170,170),new Dt({color:2699570}));u.rotation.x=-Math.PI/2,u.position.y=-.25,o.add(u,NE(s,r,l));const h=new Ge(1,1,1),d=new ds(1,0),f=new ie({color:6710627,roughness:.94}),p=new ie({color:4278089,roughness:.89}),x=new ie({color:3491408,roughness:.6,metalness:.32}),m=new ie({color:7561297,roughness:.78,metalness:.16}),g=new ie({color:3299164,roughness:.38,metalness:.24,emissive:1783868}),M=new ie({color:4755331,roughness:.58,metalness:.22,emissive:3455645,emissiveIntensity:.82,side:de}),_=new ie({color:3508865,emissive:2207894,emissiveIntensity:.55,roughness:.82}),y=new qe,w=new B(0,1,0),b=[],v=[];function S(tt,ot,Mt,Tt,Ct=[0,0,0]){const H=new Rt(h,Tt);return H.position.set(...ot),H.scale.set(...Mt),H.rotation.set(...Ct),H.receiveShadow=!0,tt.add(H),H}function A(tt,ot,Mt,Tt,Ct){const H=new B(...ot),Kt=new B(...Mt).sub(H),Wt=H.addScaledVector(Kt,.5),ht=S(tt,[Wt.x,Wt.y,Wt.z],[Tt,Kt.length(),Tt],Ct);return ht.quaternion.setFromUnitVectors(w,Kt.normalize()),ht}function T(tt,ot,Mt){const Tt=new Ft;return Tt.name=tt,Tt.position.set(ot,-.25,Mt),o.add(Tt),v.push(Tt),Tt}function R(tt,ot,Mt,Tt,Ct){for(let H=0;H<Ct;H+=1){const Kt=.07+l()*.28;b.push({position:[tt+(l()-.5)*Mt,-.25+Kt*.52,ot+(l()-.5)*Tt],scale:[.13+l()*.46,Kt,.16+l()*.53],rotation:[l()*.63,l()*Math.PI,l()*.37],tint:new Yt(H%4===0?9600103:6713461).multiplyScalar(.58+l()*.37)})}}const I=T("Lối vào nhà ga",-8.45,-r-1.93);S(I,[0,.19,0],[5.52,.38,2.01],f);for(const[tt,ot]of[-2.31,-.98,1.22,2.46].entries()){const Mt=[2.78,2.58,1.82,.95][tt];S(I,[ot,Mt/2+.37,-.17],[.46,Mt,.94],f,[0,0,(tt-1)*.083]),S(I,[ot+.067,Mt/2+.4,.34],[.39,Mt*.96,.16],p),A(I,[ot,Mt+.32,.11],[ot+.32,Mt+.79-tt*.07,.17],.054,m)}S(I,[-1.66,3.11,-.14],[2.2,.25,1.62],f,[0,0,-.09]),A(I,[-2.58,2.83,.78],[1.43,1.88,.6],.1,x),S(I,[-1.53,1.66,.39],[.64,1.56,.06],g,[0,0,-.12]),S(I,[.29,1.11,.47],[.69,.82,.05],g,[.12,.07,.3]),S(I,[.92,.43,.49],[1.87,.26,.91],p,[.1,-.27,-.19]),R(-8.4,-r-1.46,6.7,1.8,25);const E=T("Mặt tiền đổ nát",6.31,-r-2.83);S(E,[0,.41,0],[5.84,.82,1.46],p);for(const[tt,ot]of[-2.47,-1.28,.11,1.58,2.58].entries()){const Mt=[2.43,3.83,3.25,2.46,1.39][tt];S(E,[ot,Mt/2+.34,0],[.45,Mt,1.22],f,[0,0,.04-tt*.027]);for(const Tt of[-.18,.13])A(E,[ot+Tt,Mt+.28,.13],[ot+Tt+.19,Mt+.9,.34],.048,m)}S(E,[-.67,3.52,0],[2.31,.27,1.48],f,[0,0,-.15]),S(E,[.31,1.84,0],[4.51,.27,1.43],f,[0,0,-.07]),S(E,[-1.89,.73,.61],[1.41,.32,1.04],p,[.13,-.32,.2]),R(6.4,-r-1.66,6.3,2.1,24);const P=T("Xe bỏ lại",s+1.36,-5.75),U=new Ft;U.position.y=.03,U.rotation.set(.07,-.31,.18),P.add(U),S(U,[0,.38,0],[1.43,.45,2.82],m,[0,0,.08]),S(U,[.02,.82,.25],[1.19,.21,1.22],x,[-.14,0,-.06]),S(U,[.03,.65,-.37],[1.09,.39,.19],g,[-.49,0,0]),S(U,[.16,.55,-1.06],[1.18,.13,.8],m,[.28,.09,.12]);const z=new ze(.28,.28,.21,9);z.rotateZ(Math.PI/2);for(const tt of[-1,1]){for(const ot of[-.82,.87]){const Mt=new Rt(z,p);Mt.position.set(tt*.71,.25,ot),U.add(Mt)}S(U,[tt*.46,.47,-1.38],[.27,.13,.07],f)}for(const tt of[-1,1]){const ot=tt*(s+1.33),Mt=T(tt<0?"Đèn giao thông phía tây":"Đèn giao thông phía đông",ot,tt*4.85);S(Mt,[0,.16,0],[.66,.32,.68],f),A(Mt,[0,.26,0],[tt*.63,2.16,.28],.097,x),A(Mt,[tt*.63,2.16,.28],[tt*.95,2.21,1.69],.073,m);const Tt=S(Mt,[tt*.94,1.96,1.51],[.3,.54,.38],p,[.13,.1,tt*.17]);for(const Ct of[-.14,0,.14]){const H=new Rt(d,g);Tt.add(H),H.scale.set(.32,.097,.13),H.position.set(-tt*.5,Ct*1.8,0)}for(const Ct of[-7.75,-3.15,2.63,7.47])S(o,[ot-tt*.4,-.09,Ct],[.77,.32,2.44],f,[0,tt*.11,0]),R(ot+tt*.6,Ct,1.94,2.77,10)}for(const tt of[-10.5,-5.3,5.9,10.7])S(o,[tt,-.14,r+.53],[2.86,.23,.74],f,[0,tt*.018,0]),R(tt,r+1.62,3.9,2.73,12);const L=new Hn(1),q=new Fo(L,new ie({roughness:.97}),b.length);L.computeBoundingBox();const G=b.map((tt,ot)=>(y.position.set(...tt.position),y.scale.set(...tt.scale),y.rotation.set(...tt.rotation),y.updateMatrix(),q.setMatrixAt(ot,y.matrix),q.setColorAt(ot,tt.tint),{original:y.matrix.clone(),bounds:L.boundingBox.clone().applyMatrix4(y.matrix),scale:1}));q.receiveShadow=!0,o.add(q);const W=T("Cổng Khe Nứt",-1.65,-r-1.39);W.rotation.y=-.18;const D=[.03,1.46],O=([tt,ot])=>.165*tt+Math.sin(ot*2.1+tt*.47)*.27,$=[],Y=[];for(const[tt,ot]of mu.entries()){const Mt=mu[(tt+1)%mu.length],Tt=(H,Kt)=>[D[0]+(H[0]-D[0])*1.075,D[1]+(H[1]-D[1])*1.082,Kt+O(H)],Ct=(tt%3-1)*.115;if($.push(...D,-.3,...Mt,O(Mt),...ot,O(ot)),Y.push(...ot,O(ot),...Mt,O(Mt),...Tt(ot,Ct),...Mt,O(Mt),...Tt(Mt,Ct-.06),...Tt(ot,Ct)),tt%2===0){const H=new Rt(d,p);H.position.set(ot[0]*1.073,ot[1]*1.045,O(ot)-.24),H.scale.set(.51,.14+l()*.32,.29),H.rotation.set(tt*.78,tt*.17,tt*1.81),W.add(H)}}function K(tt){const ot=new ue;return ot.setAttribute("position",new Vt(tt,3)),ot.computeVertexNormals(),ot}const et=new dn({uniforms:{time:{value:0}},side:de,vertexShader:`
      varying vec2 local;
      void main() {
        local = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:DE});W.add(new Rt(K($),et),new Rt(K(Y),M)),S(W,[.04,.13,0],[5.38,.26,1.58],p,[.05,.04,0]);const ct=new Fo(d,_,24);o.updateMatrixWorld(!0);const j=v.map(tt=>({ruin:tt,bounds:tt.children.map(ot=>new Mi().setFromObject(ot))})),ut=Array.from({length:ct.count},()=>{const tt=(l()-.5)*7.7,ot=l(),Mt=(l()-.5)*2,Tt=l()*Math.PI*2,Ct=.022+l()*.061,H=new Mi(new B(tt-.35-Ct,.25-Ct,Mt-Ct),new B(tt+.35+Ct,4.74+Ct,Mt+Ct)).applyMatrix4(W.matrixWorld);return{x:tt,y:ot,z:Mt,angle:Tt,scale:Ct,bounds:H,heightScale:1}});W.add(ct),ct.frustumCulled=!1;const pt=new B;let dt=NaN,F=NaN,nt=0,rt=0;function X({min:tt,max:ot},Mt){if(ot.y<=0)return 1;const Ct=Math.max(Wc(tt.x,ot.x,s,dt),Wc(tt.z,ot.z,r,F))*.99-.004;if(ot.y<=Ct)return 1;const H=((tt.x+ot.x)*nt+(tt.z+ot.z)*rt)/2,Kt=(s+(ot.x-tt.x)/2)*Math.abs(nt)+(r+(ot.z-tt.z)/2)*Math.abs(rt),Wt=vn.smoothstep(Math.abs(H)-Kt,0,.3);return vn.lerp((Ct-Mt)/(ot.y-Mt),1,Wt)}function V(tt){tt.getWorldDirection(pt);const ot=pt.x/-pt.y,Mt=pt.z/-pt.y;if(ot===dt&&Mt===F)return;dt=ot,F=Mt;const Tt=Math.hypot(ot,Mt)||1;nt=-Mt/Tt,rt=ot/Tt;for(const{ruin:H,bounds:Kt}of j){let Wt=1;for(const ht of Kt)Wt=Math.min(Wt,X(ht,H.position.y));H.scale.y=Wt}let Ct=!1;for(let H=0;H<G.length;H++){const Kt=G[H],Wt=X(Kt.bounds,-.25);Wt!==Kt.scale&&(Kt.scale=Wt,y.matrix.copy(Kt.original),lp(y.matrix,Wt,-.25),q.setMatrixAt(H,y.matrix),Ct=!0)}Ct&&(q.instanceMatrix.needsUpdate=!0);for(const H of ut)H.heightScale=Math.min(1,X(H.bounds,W.position.y)/W.scale.y)}const at=new Wo(16766382,2.38);at.position.set(-8,23,7),at.castShadow=!0,at.shadow.mapSize.set(t,t),at.shadow.camera.left=at.shadow.camera.bottom=-20,at.shadow.camera.right=at.shadow.camera.top=20,at.shadow.camera.far=48,at.shadow.normalBias=.022;const J=new Wo(7593162,1.22);return J.position.set(-5,6,-15),n.add(at,J,new rd(12373477,7759701,1.08)),{update(tt,ot){i&&(i.scale.y=1+Math.sin(tt*2)*.09),V(ot),et.uniforms.time.value=tt;for(let Mt=0;Mt<ut.length;Mt++){const Tt=ut[Mt],Ct=(Tt.y+tt*.14)%1,H=Math.sin(Ct*Math.PI);y.position.set(Tt.x+Math.sin(Tt.angle+Ct*6)*.35,.25+Ct*4.49,Tt.z),y.rotation.set(Ct*6,Tt.angle,-Ct*5),y.scale.setScalar(Tt.scale*H),y.updateMatrix(),lp(y.matrix,Tt.heightScale,0),ct.setMatrixAt(Mt,y.matrix)}ct.instanceMatrix.needsUpdate=!0,M.emissiveIntensity=.73+Math.sin(tt*1.3)*.1}}}const FE=3292738,tn=5334121,pr=1586752,Qi=9735551,nn=14325840,si=3909795;function OE(n){const t=new Ge,e=new ie({roughness:.84}),i=new qe,s=[],r=[],o=new Ft;o.name="Khu sơ tán",n.add(o);function a(D,O,$,Y,K,et,ct,j=0,ut=0){i.position.set(D,O,$),i.scale.set(Y,K,et),i.rotation.set(0,j,ut),i.updateMatrix(),r.push({matrix:i.matrix.clone(),color:new Yt(ct)})}function c(D,O=0,$=0,Y=0,K=!1){const et=new Fo(t,e,r.length);et.name=D,r.forEach(({matrix:ut,color:pt},dt)=>{et.setMatrixAt(dt,ut),et.setColorAt(dt,pt)}),r.length=0,et.receiveShadow=!0,et.castShadow=K;const ct=os.halfWidth/ae.halfWidth,j=os.halfDepth/ae.halfDepth;return et.position.set(O*ct,K?-.3:0,$*j),K||et.scale.set(ct,1,j),et.rotation.y=Y,o.add(et),K&&s.push({mesh:et,bounds:new Mi().setFromObject(et)}),et}function l(D,O,$,Y){a(0,.53,0,3.8,.65,1.68,Y),a(-.22,1,0,2.2,.47,1.44,pr),a(-.27,1.27,0,2.14,.12,1.48,Y,0,-.04),a(1.45,1.04,0,1.05,.1,1.54,Y,0,-.37);for(const K of[-1,1]){a(-.22,1,K*.73,.11,.5,.05,tn),a(1.91,.59,K*.56,.05,.16,.35,16764788);for(const et of[-1.21,1.21])a(et,.33,K*.82,.59,.59,.2,2303532,0,.26),a(et,.33,K*.93,.32,.32,.05,tn)}c("Xe sơ tán",D,O,$,!0)}l(-5,12.6,.19,11425078),l(15.6,-1,1.41,6326408),l(-15.9,-2.2,1.9,11830087);for(const[D,O,$]of[[-8,-14,.08],[8,14,Math.PI],[17,7,-1.54],[-17,7,1.57]]){for(let Y=0;Y<5;Y++){const K=Y*1.26-2.5,et=[2.4,4.3,4.1,2.6,1.2][Y];if(a(K,et/2,0,.26,et,1.85,Qi),a(K,et,.44,.07,1.1,.08,tn,0,.13),Y===4)break;a(K+.64,.49,0,1.12,.96,1.7,7688001),a(K+.64,1.82,0,1.36,.18,2,tn,0,(Y-1)*.16),Y===1&&a(0,3.48,0,3.8,.29,2.26,Qi,0,-.08)}c("Dãy nhà vỡ",D,O,$,!0)}for(const D of[-1,1])for(let O=0;O<5;O++){const $=3.9-O*.77;a(D*(1.25+O*.5),$/2,-.18*O,.37,$,.64,2639439,0,D*.28),a(D*(1.23+O*.5),$*.8,.16-.18*O,.12,$*.38,.1,7534299,0,D*.28)}const u=c("Mảnh cổng vỡ",2.3,-12.4,-.16,!0),h=s.map(({mesh:D})=>D).filter(D=>D!==u),d=[];for(const D of[-1,1]){for(const O of[-6,6]){for(const $ of[-1,1])a(0,1.57,3.6*$,.36,3.14,.43,tn),a(0,2.94,3.6*$,3.27,.24,.35,pr),a(.86*D,2.56,3.6*$,.2,1.3,.22,tn,0,-.82*D);a(0,3.28,0,3.7,.32,10,2442581),a(-D*1.78,3.42,0,.18,.25,10,si),a(-D*1.63,2.82,0,.24,.64,4,pr);for(let $=-2;$<=2;$++)a(-D*1.77,2.8,$*.68,.08,.18,.44,nn);for(let $=-5;$<=5;$++)a(0,3.5,$*.92,3.38,.08,.2,tn);d.push(c("Mái ga",15.6*D,O,0,!0))}for(const O of[-4,4]){for(const $ of[-1,1])a($*1.52,1.9,0,.35,3.8,.56,tn),a($*1.52,.68,0,.69,1.36,.81,pr);a(0,3.72,0,3.8,.46,.7,2642009),a(0,3.73,-D*.38,2.8,.14,.1,nn),a(0,.36,0,2.36,.24,2.57,pr);for(const $ of[-1,1])a($*.63,.52,0,.12,.13,2.57,tn);d.push(c("Cổng đường ray",O*ae.halfWidth/os.halfWidth,11.42*D,0,!0))}}function f(D,O,$,Y,K,et=0){a(D,.011,O,$,.003,Y,K,et)}for(let D=0;D<14;D++){const O=D*1.34-8.7;f(-7,O,.1,.86,8881781),f(7,O,.1,.86,8881781)}for(let D=0;D<8;D++)f(D*.7-2.5,-7,.39,1.65,7963260);const p=c("Lối sơ tán");for(const D of[-1,1]){for(let O=0;O<11;O++)f(D*9,O*1.52-7.6,1.7,.22,10060380,D*.52);f(D*7.9,0,.07,17,Qi)}const x=c("Vùng cách ly");for(const D of[-1,1]){const O=D*6.3;for(let $=-10;$<=10;$++)f(O,$*.91,2.54,.16,3752772);for(const $ of[-.85,.85])a(O+$,.016,0,.105,.004,19,7437432)}const m=c("Đường ray");for(const D of[-4,4])for(let O=-5;O<=5;O++)f(O*2.3,D,1.2,.12,9603956);for(const D of[-.14,.14])f(0,D,24.8,.065,10323550);const g=c("Đường vành đai");for(const D of[-1,1]){for(let O=0;O<16;O++){const $=D*(9.4-O*.34),Y=-9+O*.68;f($,Y,.28,1.18,FE,D*(O%2?-.86:.13)),a($,.016,Y,.07,.003,.75,si,D*(O%2?-.86:.13))}f(D*8.4,5,2.7,.13,nn)}const M=c("Dấu nứt");for(const D of[-1,1])f(6*D,0,2.9,.76,si),f(6*D,0,.76,2.9,si);const _=c("Trạm tiếp tế");for(const D of[-6.9,2.2]){for(const O of[-1,1]){f(0,D+3.45*O,28,.1,9208929);for(let $=0;$<3;$++)f(O*(9.6+$*1.2),D,.27,2.5,13277785,O*.41)}for(let O=-7;O<=7;O+=2)f(O,D,1.1,.11,11581354)}for(const D of[-1,1]){f(0,-2.8+D*.53,15,.12,nn);for(let O=-6;O<=6;O+=3)f(O,-2.8+D*.85,.09,.56,nn)}const y=c("Hai làn phong tỏa");y.scale.setScalar(1);for(const D of[-1,1])for(const O of[-1,1]){const $=D*5,Y=O*3.8;for(const K of[-1,1])f($,Y+K*1.83,4.6,.12,nn),f($+K*2.26,Y,.12,3.6,nn),f(D*11+K*1.6,O*6,.1,10,tn);for(let K=0;K<7;K++)f(D*11,O*(2+K*1.3),2.4,.16,6648427,D*O*.4);f(D*2.1,O*6,.11,10,si)}const w=c("Kho nhựa cứng");w.scale.setScalar(1);function b(D){const O=c(D);return O.scale.setScalar(1),O}function v(D,O,$,Y=48){for(let K=0;K<Y;K++){const et=K*Math.PI*2/Y;a(Math.sin(et)*D,.021,Math.cos(et)*D,D*6.22/Y,.004,O,$,et)}}function S(){for(let D=-5;D<=5;D++)for(let O=-4;O<=4;O++)a(D*3,.006,O*2.8,2.97,.004,2.77,(D+O)%2?3623507:3557200);for(const D of[-1,1])for(const O of[-1,1]){for(let $=0;$<=4;$++){const Y=.2+$*.29;a(D*(16.6-2.4*Math.cos(Y)),.02,O*(12.6-2.4*Math.sin(Y)),4.8,.01,.048,8556697,-Y*D*O)}for(let $=1;$<4;$++)a(D*(16.6-$*.51),.018,O*(12.6-$*.51),$*1.36,.01,.055,7571346,D*O*.785)}}for(const D of[-1,1]){f(D*6.3,0,.16,25,Qi),f(D*6.65,0,.09,25,nn);for(let O=-5;O<=5;O++)f(D*12,O*2.24,6.5,.09,8619123)}for(let D=-6;D<=6;D++)f(D*.84,6,.49,2.27,10856085);for(let D=-4;D<=1;D++)f(0,D*2.34,.14,1.3,nn);a(-10,.14,-2,4.2,.17,.17,tn,.4),a(-11.8,.31,-1.25,1.5,.21,1.1,2129008,.4,.14);for(const D of[-1,1])a(-11.8,.48,-1.25+D*.13,.58,.06,.09,Qi,.4+D*.57);const A=b("Trạm tiền tiêu");v(11.6,.15,Qi),v(11.3,.07,nn),v(9.9,.14,8947825,24);for(const D of[-4.3,2.2])for(const O of[-1,1]){for(let $=0;$<5;$++)f(O*(5.5+$*.47),D,.18,2.4,nn,O*.32);f(O*3,D,2.3,.11,Qi)}const T=b("Hố sụt");S();for(const D of[-1,1]){const O=D*4;f(O,0,2.2,21.6,1451825);for(let $=-13;$<=13;$++)a(O,.015,$*.79,1.91,.005,.28,4806235);for(const $ of[-1,1]){a(O+$*.63,.023,0,.125,.005,21.5,10333880),f(O+$*1.42,0,.13,21.5,nn);for(let Y=-10;Y<=10;Y++)f(O+$*1.74,Y,.19,.55,13411674)}for(const $ of[-7,0,7])for(let Y=-2;Y<=2;Y++)f(D*7,$+Y*.35,1.25,.18,Qi)}const R=b("Sân ga");S();for(const D of[-1,1]){for(const O of[-4.5,4.5]){f(11*D,O,10.5,.18,4294281),f(11*D,O+.36,10.5,.08,7114121);for(let $=0;$<4;$++)f(D*(7+$*.47),O,.18,1.34,nn,.45*D)}f(5.5*D,0,.13,22,5865853)}v(3.3,.12,si,12);const I=b("Phòng điều độ");S();for(const D of[-1,1]){for(const O of[-1,1])f(9.6*D,D*3.8+O*.75,13.1,.16,tn);for(let O=0;O<11;O++)f((4+O)*D,3.8*D,.16,2.18,7239538)}v(10.9,.32,8874053),v(10.5,.08,nn),v(8.8,.16,6385780,20),v(4,.17,9468246,12);const E=b("Chốt Khe Nứt");S(),v(5.6,.17,si),v(6,.08,8307881);for(const D of[-1,1]){const O=8.4*D;f(O,0,3.1,.84,6675629),a(O,.016,0,.84,.004,3.1,6675629);for(let $=-3;$<=3;$++)f(12*D,$*.64,2.2,.18,si,.4*D)}const P=b("Trạm y tế sân ga"),U=[];for(const D of[-1,1])for(const O of[-1,1]){for(const $ of[-1,1]){a($*1.1,2.8,0,.68,5.6,2,pr),a($*1.1,3,-O,.15,4.5,.1,16758858);for(let Y=0;Y<4;Y++)a($*1.1,1+Y,0,.85,.28,2.12,tn)}a(0,5.6,0,3.6,.56,2.6,tn),a(0,5.94,0,2.9,.12,2.3,nn),a(0,3.4,0,.52,6.8,.52,si),U.push(c("Cáp nâng",10.2*D,12*O,0,!0))}for(let D=-5;D<=5;D++)a(3*D,.006,0,2.96,.005,25.4,D%2?2505028:2702920);for(const D of[-1,1]){f(16.65*D,0,.14,25.5,nn),f(0,12.72*D,33.4,.14,nn);for(let O=-12;O<=12;O++)f(15.99*D,O*.94,.74,.29,11371082,-.53*D),f(O*1.24,12.17*D,.55,.15,tn);for(const O of[-1,1])f(12.6*O,D*6.8,.18,9.4,tn),f(13.1*O,D*6.8,.06,9.4,si)}v(10.7,.26,tn,32),v(10.23,.09,12095827,32),v(7.9,.12,tn,16),v(3,.14,8677703,8);for(const D of[-1,1])for(let O=-1;O<=1;O++)f(.65*D,O*.82,1.55,.2,9929820,-.56*D);const z=b("Thang nâng chiến hạm"),L={summit:z,outpost:A,lanes:y,sinkhole:T,platform:R,signals:I,junction:E},q=[p,x,m,g,M,_,y,w],G=new Set([...q,...Object.values(L),P]),W=new B;return{update(D,O){const{room:$,route:Y,phase:K}=D,et=Gi(D)?.layout,ct=et==="warehouse"?7:et==="summit"?0:typeof et=="number"?et-1:$===3||$===4?2+Id($,Y):$-1,j=K==="rest"?D.floorZero?P:_:et&&et in L?L[et]:q[ct];for(const F of G)F.visible=F===j;const ut=D.floorZero&&(K==="rest"||Gi(D)?.scene==="Ga phủ tơ");for(const F of U)F.visible=j===z;for(const F of h)F.visible=!ut&&j!==z;for(const F of d)F.visible=!!ut;u.visible=j!==z&&!ut&&($>=3||K==="rest"),O.getWorldDirection(W);const{halfWidth:pt,halfDepth:dt}=os;for(const{mesh:F,bounds:{min:nt,max:rt}}of s){const V=Math.max(Wc(nt.x,rt.x,pt,W.x),Wc(nt.z,rt.z,dt,W.z))*-W.y;F.scale.y=Math.min(1,(V+.28)/(rt.y+.3))}}}}function BE(n){const t=new Ft,e=new Map;return{root:t,sync(i){for(const[s,{entity:r,view:o,charge:a}]of e)i.entities.get(s)!==r&&(t.remove(o.root),a?.dispose(),o.dispose?.(),e.delete(s));for(const s of i.entities.values()){let r=e.get(s.id);if(!r){const o=n[s.kind]?.(s);if(!o)continue;r={entity:s,view:o},e.set(s.id,r),t.add(o.root)}if(r.view.root.position.set(s.position.x,0,s.position.z),r.view.root.rotation.y=s.facing,r.view.update?.(s,i),(s.electrifiedUntil??0)>i.timeSeconds?(r.charge??=qr(r.view.root,"electric-current"),r.charge.current(Ze?.matches?0:i.timeSeconds,Math.max(.81,s.radius+.2))):r.charge&&(r.charge.root.visible=!1),s.launch){const o=(i.timeSeconds-s.launch.start)/s.launch.duration;o>=0&&o<1&&(r.view.root.position.y+=4*o*(1-o)*s.launch.duration*1.8)}}}}}const HE=[[-.14,-.43],[.14,-.43],[.14,-.14],[.43,-.14],[.43,.14],[.14,.14],[.14,.43],[-.14,.43],[-.14,.14],[-.43,.14],[-.43,-.14],[-.14,-.14]],GE=[[-.05,.51],[.4,.51],[.12,.11],[.39,.11],[-.28,-.55],[-.12,-.09],[-.4,-.09]],VE=[[0,.56],[.34,0],[.34,-.22],[.2,-.41],[0,-.49],[-.2,-.41],[-.34,-.22],[-.34,0]],WE=[[-.5,.41],[.5,.41],[.5,.02],[.09,.02],[.09,-.52],[-.09,-.52],[-.09,.02],[-.5,.02]];function Sg(n){const t=new Bn;for(const[e,[i,s]]of n.entries())e===0?t.moveTo(i,s):t.lineTo(i,s);return t.closePath(),t}function ls(n,t,e,i){const s=new Rt(t,e);return s.position.set(...i),n.add(s),s}function xn(n,t,e,i){return ls(n,new Ge(...t),i,e)}function ji(n,t,e,i,s,r=.04){return ls(n,new Hr(Sg(t),{depth:e,bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelSegments:1}),s,i)}function up(n,t,e,i,s=24){const r=new Ac(t.map(([o,a,c])=>new B(o,a,c)));return ls(n,new Vo(r,s,e,5,!1),i,[0,0,0])}function Dh(n,t,e,i,s,r=48,o=0,a=Math.PI*2){const c=ls(n,new be(e-i,e,r,1,o,a),s,t);return c.rotation.x=-Math.PI/2,c}function qE(n,t){const e=n==="vitality";return new dn({side:de,transparent:!0,depthWrite:!1,uniforms:{elapsed:{value:0},glow:{value:0},angled:{value:e?0:1},tint:{value:new Yt(t)},shadow:{value:new Yt(e?1060401:n==="mana"?597328:2692900)}},vertexShader:`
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
    `})}function XE(n,t=!1){const e=n==="vitality",i=new Ft,s=n==="mana";i.name=e?"Sinh lực":s?"Mana":n==="hammer"?"Búa sấm":"Bước sấm",i.position.set(e?-4.5:s?6:4.5,.012,-4);const r=new Ft;r.position.y=.24,i.add(r);const o=e?6550985:s?5819135:16758107,a=new ie({color:e?2512472:s?2112625:4666959,roughness:.53,metalness:.36}),c=new ie({color:e?7906971:s?6853829:10056823,roughness:.61,metalness:.26}),l=new ie({color:2634808,roughness:.89}),u=new ie({color:o,emissive:o,emissiveIntensity:.75,roughness:.46}),h=new Dt({color:e?14483442:s?14809087:16773304}),d=new Dt({color:e?2463106:s?3311310:11033399}),f=e?12:4,p=ls(i,new ze(1.45,1.67,.2,f),l,[0,.1,0]),x=ls(i,new ze(1.35,1.44,.09,f),a,[0,.23,0]);e||(p.rotation.y=x.rotation.y=Math.PI/4),Dh(i,[0,.012,0],1.84,.035,d,f);for(const v of[0,1,2,3])Dh(i,[0,.015,0],1.75,.09,u,10,v*Math.PI/2+.13,.22);const m=qE(n,o),g=e?new Bn().absellipse(0,0,1.03,1.23,0,Math.PI*2,!1,0):Sg([[.24,1.37],[1.07,.25],[.63,-.77],[-.15,-1.2],[-1.03,-.3],[-.88,.58]]),M=ls(r,new Wi(g,24),m,[0,1.48,0]);if(e){for(const v of[-1,1]){up(r,[[v*.46,.12,0],[v*1.19,.83,-.09],[v*1.3,1.68,0],[v*.92,2.54,.11],[v*.1,2.93+v*.08,.16]],.21,a),up(r,[[v*.68,.32,.19],[v*1.19,1.19,.24],[v*1.11,2.07,.24],[v*.48,2.71,.28]],.035,u);for(const[S,[A,T]]of[[1,.56],[1.28,1.3],[1.23,2.05],[.72,2.71]].entries()){const R=xn(r,[.51,.22,.64],[A*v,T,-.02],S%2?c:a);R.rotation.z=v*[.52,.1,-.41,-.84][S],xn(r,[.13,.12,.035],[A*v,T,.33],u)}}ji(r,[[-.4,2.87],[.08,3.38],[.39,2.99],[.07,2.64]],.48,[0,0,-.37],[c,a])}else{ji(r,[[-1.16,.13],[-1.54,1.01],[-1.3,2.21],[-.78,2.7],[-.94,1.79],[-.96,1.25],[-.36,.35],[-.13,.13]],.61,[0,0,-.34],[c,a]),ji(r,[[.09,.17],[.69,.61],[1.24,1.68],[.21,2.89],[.45,3.5],[1.73,1.64],[1.3,.64],[.85,.15]],.55,[0,0,-.32],[a,c]),ji(r,[[-.2,2.57],[.01,3.11],[.17,2.79],[.1,2.42]],.26,[0,0,-.16],[c,a]),ji(r,[[-1.16,.44],[-1.37,1.27],[-1.18,1.92],[-1.25,1.25],[-1.09,.65]],.025,[0,0,.29],u,.008),ji(r,[[.46,3.23],[1.53,1.64],[1.22,.98],[1.38,1.63],[.42,3.07]],.03,[0,0,.25],u,.01);for(const[v,S]of[[-1.03,.52],[-1.17,2.11],[.69,.53],[1.32,1.42]]){const A=xn(r,[.31,.13,.4],[v,S,.17],c);A.rotation.z=-.57}}const _=n==="thunder"||n==="hammer"?ji(r,WE,.15,[0,1.49,.1],[h,u],.025):null,w=ji(r,t?[[0,.49],[.36,0],[0,-.49],[-.36,0]]:e?HE:s?VE:GE,.15,[0,1.49,.1],[h,u],.025);_&&(_.visible=n==="hammer"),w.visible=n!=="hammer";const b=new B(0,e?3.5:3.63,0);return{root:i,field:M,showHammer(v){_&&(_.visible=v,w.visible=!v,i.name=v?"Búa sấm":"Bước sấm")},orient(v){r.rotation.set(0,Math.atan2(v.x,v.z)-.23,0),r.rotateX(-vn.clamp(Math.atan2(v.y,Math.hypot(v.x,v.z))*.32,.12,.43))},projectAnchor(v){return r.localToWorld(v.copy(b))},update(v,S,A){m.uniforms.elapsed.value=A?0:v,m.uniforms.glow.value=S?1:0,u.emissiveIntensity=S?1.65:.75,w.position.y=1.49+(A?0:Math.sin(v*1.6)*.08),_&&(_.position.y=w.position.y)}}}function hp(n){const t=new Ft;t.name=n===1?"Trạm tiền tiêu":"Khu phong tỏa";const e=n===2,i=new Dt({color:e?11042393:6916736}),s=new Dt({color:4214089}),r=new Dt({color:e?3420728:2899264}),o=new ie({color:e?6638660:5070939,roughness:.89});for(const c of[-1,1]){const l=c*9.1;if(e){const u=xn(t,[1.65,.014,.62],[l,.015,1.62],r);u.rotation.y=c*.18;for(const h of[-.54,-.12,.3])xn(t,[.12,.006,.44],[l+h,.025,1.64],i).rotation.y=-.5}else{xn(t,[.07,.008,1.53],[l,.014,2.22],i),xn(t,[.57,.016,.84],[l,.013,3.12],r);for(const u of[-.22,0,.22])xn(t,[.45,.006,.079],[l,.023,3.12+u],o)}for(const u of[-1,1]){const h=c*10.6,d=u*8.65;if(e){xn(t,[4,.012,.67],[h,.014,d],r);for(let f=-4;f<=4;f+=1){const p=xn(t,[.14,.005,.61],[h+f*.39,.024,d],i);p.rotation.y=-.54}for(const f of[-.42,.42])xn(t,[3.9,.009,.035],[h,.019,d+f],o);xn(t,[.69,.01,.15],[h+c*.74,.03,d+u*.19],s).rotation.y=-.2}else{xn(t,[3.3,.018,.56],[h,.014,d],o);for(let f=-4;f<=4;f+=1)xn(t,[.055,.006,.39],[h+f*.31,.027,d],r);for(const f of[-.64,0,.73])xn(t,[.46,.006,.095],[h+f,.016,d-u*.65],i);Dh(t,[c*12.16,.013,u*6.75],.46,.065,i,12,.4,4.48)}}}const a=new Map;for(const c of t.children){c.updateMatrix();const l=a.get(c.material)??[];l.push(c.geometry.applyMatrix4(c.matrix)),a.set(c.material,l)}t.clear();for(const[c,l]of a){ls(t,xg(l),c,[0,0,0]);for(const u of l)u.dispose()}return t}const dp=[{reward:"vitality",key:"1",name:"Sinh lực",benefit:"+25 HP hiện tại và +25 HP tối đa",danger:"2 Húc Giáp · 1 Gai Nhãn"},{reward:"thunder",key:"2",name:"Bước sấm",benefit:"+1 lượt Dash (3 lượt) · HP giữ nguyên",danger:"1 Húc Giáp · 2 Gai Nhãn"},{reward:"mana",key:"3",name:"Mana",benefit:`+${og} năng lượng tối đa`,danger:""}],$E=7;function fp(n,t){return n.reward===t?.reward&&n.surface===t.surface}function YE(n,t){if(!(n instanceof Rt))return!1;const e=Array.isArray(n.material)?n.material[t]:n.material;if(!e?.visible||!e.depthWrite||e.transparent)return!1;for(let i=n;i;i=i.parent)if(!i.visible)return!1;return!0}function ZE({viewport:n,onChoose:t,journey:e=!1,randomized:i=!1}){const s=e?dp:dp.slice(0,2),r=n.ownerDocument,o=r.defaultView,a=new AbortController,c={signal:a.signal},l=new Ft;l.name="Cổng Hành trình";const u=[hp(1),hp(2)],h=s.map(F=>({...F,reward:F.reward,...XE(F.reward,i)}));e&&(h[0].root.position.x=-6,h[1].root.position.set(0,.012,-7.1),h[2].root.position.x=6);const d=h.map(F=>F.field);u[1].visible=!1;for(const F of h)F.root.visible=!1;l.add(...u,...h.map(F=>F.root));const f=r.createElement("div");f.className=i?"run-gates random-gates":"run-gates",f.hidden=!0,f.innerHTML=`
    <section class="run-gates-panel" aria-label="Chọn cổng đến Khu phong tỏa">
      <h2 tabindex="-1">Chọn cổng đến Khu phong tỏa</h2>
      <div class="run-gates-cards">
        ${s.map(({reward:F,name:nt,key:rt,benefit:X,danger:V})=>`
          <button class="run-gates-card" type="button" aria-keyshortcuts="${rt}" data-reward="${F}" disabled>
            <span class="run-gates-glyph" aria-hidden="true"></span>
            <span class="run-gates-reward">${nt}</span>
            <kbd aria-hidden="true">${rt}</kbd>
            <span class="run-gates-benefit">${X}</span>
            <span class="run-gates-threat">Nguy hiểm · ${V}</span>
          </button>`).join("")}
      </div>
      <p>Nạp đầy 70 năng lượng · Búa về tay · Hồi đủ Dash</p>
    </section>
    ${s.map(({reward:F,key:nt})=>`
      <div class="run-gates-beacon" data-reward="${F}" aria-hidden="true" hidden>
        <span class="run-gates-glyph"></span><span>${nt}</span>
      </div>`).join("")}`;const p=f.querySelector("h2"),x=[...f.querySelectorAll(".run-gates-card")],m=[...f.querySelectorAll(".run-gates-beacon")];n.append(f);const g=s.map(()=>new B),M=new B,_=new Lt,y=new vm,w=new Ee,b=new Ee;let v,S=null,A=0,T=!1,R=!1,I=null,E=null,P=null,U=null,z=null;function L(F){if(F.offers&&F.hero){const at="Chọn một nâng cấp · "+(F.testStart?F.room-F.testStart+1:(F.collected?.length??0)+1)+"/"+rg(F),J=p.parentElement;p.textContent=at,J.setAttribute("aria-label",at),J.querySelector("p").textContent="Tiếp theo · "+(Xo(F)?"Trạm tiếp tế":F.floorZero?qi[Rr(F.room,!0)].name:Gc(Rr(F.room),F.route));for(const[tt,ot]of F.offers.entries()){const Mt=x[tt],[Tt,Ct,H]=zh[ot];Mt.dataset.upgrade=ot,Mt.dataset.rarity=Tt,Mt.querySelector(".run-gates-reward").textContent=Ct,Mt.querySelector(".run-gates-benefit").textContent=ot==="cr"?"+"+Math.min(3,75-F.hero.cr)+"% CR":ot==="haste"&&F.hero.haste>2.25?"Tốc độ đánh lên 2,5":H,Mt.querySelector(".run-gates-threat").textContent=Tt}return}const nt=Rr(F.room),rt="Chọn cổng đến "+Gc(nt,F.route);p.textContent=rt;const X=p.parentElement;X.setAttribute("aria-label",rt),X.classList.add("journey-panel"),h[1].reward=Sh(F),h[1].showHammer(h[1].reward==="hammer"),X.querySelector("p").textContent="Nạp đầy năng lượng · Búa về tay · Hồi đủ Dash";for(const[V,at]of h.entries()){const J=x[V];J.dataset.reward=m[V].dataset.reward=at.reward;const tt=V===1?Md[F.thunderRank??0]:at,ot=Lh(hl(nt,at.reward,F.route));J.querySelector(".run-gates-reward").textContent=tt.name,J.querySelector(".run-gates-benefit").textContent=tt.benefit,J.querySelector(".run-gates-threat").textContent=ot}}function q(){const F=I?.reward??U??z;for(const[nt,rt]of h.entries()){const X=!f.hidden&&rt.reward===F;x[nt].toggleAttribute("data-highlight",X),m[nt].toggleAttribute("data-highlight",X),rt.update(v?.timeSeconds??0,X,v?.reducedMotion??!0)}}function G(F){f.hidden=!F;for(const nt of x)nt.disabled=!F;for(const nt of h)nt.root.visible=F}function W(){I=z=null,D()}function D(){E=U=null,P=null,f.removeAttribute("data-over-aperture"),q()}function O(F){return S!==null&&!T&&!f.hidden&&n.isConnected&&!r.hidden&&r.hasFocus()&&F.timeStamp>A&&!F.defaultPrevented}function $(F){if(f.hidden)return!1;const nt=O(F)&&!F.altKey&&!F.ctrlKey&&!F.metaKey&&!F.isComposing,{key:rt,code:X}=F;return(rt==="Enter"||rt===" "||X==="Enter"||X==="NumpadEnter"||X==="Space")&&K(F.target)&&F.preventDefault(),nt}function Y(F){if(S===null||T)return;const nt=S;T=!0,G(!1),W(),t(F,nt,h.findIndex(rt=>rt.reward===F))}function K(F){return F instanceof o.Element?h.find((nt,rt)=>x[rt].contains(F))?.reward??null:null}function et(F,nt,rt){if(!v||!(F instanceof o.HTMLCanvasElement)||F.parentElement!==n)return null;const X=F.getBoundingClientRect();if(!X.width||!X.height||(_.set((nt-X.left)/X.width*2-1,1-(rt-X.top)/X.height*2),Math.abs(_.x)>1||Math.abs(_.y)>1))return null;y.setFromCamera(_,v.camera),y.far=1/0;const V=y.intersectObjects(d,!1)[0];if(!V)return null;if(l.parent){y.far=V.distance;const at=l.parent.children.filter(J=>J!==l);if(y.intersectObjects(at,!0).some(({object:J,face:tt})=>YE(J,tt?.materialIndex??0)))return null}return h.find(at=>at.field===V.object)?.reward??null}function ct(F,nt,rt){const X=K(F);if(X)return{reward:X,surface:"card"};const V=et(F,nt,rt);return V&&{reward:V,surface:"gate"}}function j(F){return ct(F.target,F.clientX,F.clientY)}function ut(F){f.toggleAttribute("data-over-aperture",F?.surface==="gate");const nt=F?.reward??null;return U===nt?!1:(U=nt,!0)}function pt(F,nt){return Math.hypot(F.clientX-nt.x,F.clientY-nt.y)>$E}o.addEventListener("pointerdown",F=>{if(E=null,!O(F)||S===null||F.button!==0||!F.isPrimary)return;const nt=j(F);nt&&(E={...nt,id:F.pointerId,choiceId:S,x:F.clientX,y:F.clientY,releasedAt:null})},c),o.addEventListener("pointermove",F=>{if(f.hidden)return;E?.id===F.pointerId&&pt(F,E)&&(E=null);const nt=O(F);P=nt?{x:F.clientX,y:F.clientY}:null,ut(nt?j(F):null)&&q()},c),o.addEventListener("pointerup",F=>{if(!(!E||E.id!==F.pointerId)){if(!O(F)||F.button!==0||pt(F,E)||!fp(E,j(F))){E=null;return}E.releasedAt=F.timeStamp}},c),o.addEventListener("pointercancel",D,c),n.addEventListener("pointerleave",F=>{(F.pointerType!=="touch"||E?.releasedAt==null)&&D()},c),n.addEventListener("click",F=>{if(!O(F)||F.button!==0)return;const nt=E;if(E=null,F.detail===0){const rt=K(F.target);rt&&Y(rt);return}nt&&nt.choiceId===S&&nt.releasedAt!==null&&F.timeStamp>=nt.releasedAt&&fp(nt,j(F))&&Y(nt.reward)},c),o.addEventListener("keydown",F=>{if(!$(F))return;const nt=F.key==="Enter"||F.key===" "?K(F.target):null,rt=F.target instanceof o.Element&&F.target.closest('input:not([type="range"]), textarea, select, [contenteditable]:not([contenteditable="false"])'),X=nt??(rt?null:h.find(({key:V})=>V===F.key)?.reward);X&&(F.preventDefault(),!(F.repeat||I)&&(I={key:F.key,code:F.code||F.key,reward:X},q()))},c),o.addEventListener("keyup",F=>{const nt=$(F);if(I?.code!==(F.code||F.key))return;const{reward:rt,key:X}=I;I=null,q(),nt&&((X==="Enter"||X===" ")&&K(F.target)!==rt||(F.preventDefault(),Y(rt)))},c),f.addEventListener("focusin",F=>{z=K(F.target),q()},c),f.addEventListener("focusout",F=>{(I?.key==="Enter"||I?.key===" ")&&(I=null),z=K(F.relatedTarget),q()},c),o.addEventListener("blur",W,c),r.addEventListener("visibilitychange",W,c);function dt(F){const{clientWidth:nt,clientHeight:rt}=n;for(const[X,V]of h.entries()){const at=V.projectAnchor(g[X]).project(F),J=nt>0&&rt>0&&Math.abs(at.x)<.98&&Math.abs(at.y)<.98&&Math.abs(at.z)<=1;m[X].hidden=!J,at.x=(at.x+1)*nt/2,at.y=(1-at.y)*rt/2}for(let X=0;X<g.length;X++)if(!m[X].hidden)for(let V=0;V<X;V++){if(m[V].hidden)continue;const at=g[V],J=g[X];Math.abs(at.y-J.y)<31&&Math.abs(at.x-J.x)<44&&(J.y=at.y+32)}for(const[X,V]of g.entries())m[X].hidden||(m[X].style.transform=`translate(${Math.round(V.x)}px, ${Math.round(V.y)}px)`)}return{root:l,update(F){if(R||(v=F,u[0].visible=!F.snapshot?.floorZero&&F.room%2===1,u[1].visible=!F.snapshot?.floorZero&&F.room%2===0,S!==F.choiceId&&(S=F.choiceId,T=!1,A=o.performance.now(),S!==null&&F.snapshot?.route!==void 0&&L(F.snapshot),G(S!==null),W(),S!==null&&r.hasFocus()&&!r.hidden&&p.focus({preventScroll:!0})),S===null||T))return;const{camera:nt}=F;nt.updateWorldMatrix(!0,!1);const rt=!w.equals(nt.matrixWorld)||!b.equals(nt.projectionMatrix);rt&&(E=null,w.copy(nt.matrixWorld),b.copy(nt.projectionMatrix)),nt.getWorldDirection(M).negate();for(const X of h)X.orient(M);if(l.updateWorldMatrix(!0,!0),dt(nt),rt&&P){const{x:X,y:V}=P;ut(ct(r.elementFromPoint(X,V),X,V))}q()},dispose(){if(R)return;R=!0,a.abort(),f.remove(),l.removeFromParent();const F=new Set;l.traverse(nt=>{if(nt instanceof Rt){nt.geometry.dispose();for(const rt of Array.isArray(nt.material)?nt.material:[nt.material])F.add(rt)}});for(const nt of F)nt.dispose();l.clear()}}}const Yn=document.querySelector("#arena"),Ci=document.querySelector("#viewport"),Pi=document.querySelector("#status"),ts=document.querySelector("#pause-overlay"),Ya=document.querySelector("#overlay-title"),As=document.querySelector("#overlay-detail"),Rn=document.querySelector("#resume"),gu=document.querySelector("#field-pause"),mr=document.querySelector("#field-replay"),es=document.querySelector("#pause"),xu=document.querySelector("#reset"),vu=document.querySelector("#pause-label"),pp=document.querySelector("#camera-reset"),KE=document.querySelector("#camera-sliders"),JE=document.querySelector("#aim-readout"),QE=document.querySelector("#dash-readout"),jE=document.querySelector("#dash-slots"),mp=document.querySelector("#strike-readout"),tT=document.querySelector("#energy-readout"),Mo=document.querySelector("#energy-bar"),bg=document.querySelector("#ground-size"),eT=document.querySelector("#charger-readout"),nT=document.querySelector("#shooter-readout"),iT=document.querySelector("#arena-readout"),gp=document.querySelector("#arena-tip-text"),Za=document.querySelector("#replay-wave"),Mu=document.querySelector("#restart-room"),Nh=new URLSearchParams(window.location.search),_u=Nh.get("encounter"),gi=_u==="run2b"||_u==="boss"?"run3a":_u,qc=gi==="charger",Co=gi==="shooter",Ld=gi==="arena",Cs=gi==="run4c"||gi==="run4b"||gi==="run4a",ri=Cs||gi==="run3a",In=!ri&&!Ld&&!qc&&!Co&&gi!=="run",pc=ri||In,xp=gi==="run"||pc,wg={idle:"Chưa phát hiện",approach:"Áp sát",windup:"Đang lấy đà",locked:"Đã khóa hướng",charging:"Đang húc",recovering:"Hồi thế",stunned:"Bị choáng",defeated:"Đã hạ gục"},Eg={ready:"Dò vị trí",aiming:"Đang ngắm",locked:"Đã khóa hướng",volley:"Đang bắn loạt ba viên",recovery:"Hồi thế"};In?(document.querySelector("#reset-label").textContent="Đổi hệ",document.querySelector("#warning-heading").textContent="Phòng tập",document.querySelector(".stage").dataset.mode="run"):qc?(document.title="Keneji · Húc Giáp",document.querySelector("#arena-mode").textContent="Húc Giáp · Trận thử 1B",document.querySelector("#training-tip").hidden=!0,document.querySelector("#charger-tip").hidden=!1):Ld?(document.title="Keneji · Võ đài 1B",document.querySelector("#arena-mode").textContent="Võ đài 1B · Ba đợt",document.querySelector(".stage").setAttribute("aria-label","Võ đài 1B 3D"),document.querySelector("#training-tip").hidden=!0,document.querySelector("#arena-tip").hidden=!1):Co&&(document.title="Keneji · Gai Nhãn",document.querySelector("#arena-mode").textContent="Gai Nhãn · Trận thử 1B",document.querySelector(".stage").setAttribute("aria-label","Trận thử Gai Nhãn 3D"),document.querySelector("#training-tip").hidden=!0,document.querySelector("#shooter-tip").hidden=!1);bg.textContent=`Mặt sân ${ae.halfWidth*2} × ${ae.halfDepth*2} m`;Mo.max=Ae.maxEnergy;const sT=[...document.querySelectorAll("[data-mode]")],rT=sT.find(n=>n.dataset.mode===(In?"training":ri?"run4c":gi));rT?.setAttribute("aria-current","page");const oT={1:"1 · Quét ngang",2:"2 · Quét ngược",3:"3 · Bổ thẳng","dash-strike":"Dash Strike · Đập choáng"},aT={"no-energy":`Cần ${Ae.cost} năng lượng để lao`,"no-aim":"Rê chuột lên sân để chọn điểm đáp",blocked:"Vật cản chặn đường lao · Đổi hướng",ready:"Thả trái để lao"},cT={outbound:"Búa đang bay đi",grounded:"Bấm phải để thu búa",returning:"Búa đang bay về"},lT={intro:"Búa trong tay",choice:"Chọn cổng để tiếp tục",rest:"Đã nạp đầy năng lượng",victory:"Lượt đã kết thúc",defeat:"Lượt đã kết thúc"},gr=[];function vp(n){return`${(Math.ceil(n*Ue.stepSeconds*10)/10).toFixed(1).replace(".",",")} s`}function ns(n,t){n.value!==t&&(n.value=t)}function uT(n,t){const e=ne(n),i=`${Math.ceil(e?.hp??0)}/${e?.maxHp??0} HP`;if(n.kind==="charger")return`Húc Giáp ${i} · ${wg[n.phase.kind]}`;if(!e||e.hp===0)return`Gai Nhãn ${i} · Đã hạ gục`;const s=n,r=t<s.stunUntil&&s.phase!=="volley";return`Gai Nhãn ${i} · ${r?"Bị choáng":Eg[s.phase]}`}function hT(n,t){const{dash:e}=n;for(;gr.length>e.readyTicks.length;)gr.pop()?.slot.remove();for(;gr.length<e.readyTicks.length;){const o=document.createElement("div");o.className="dash-slot";const a=document.createElement("span");a.textContent=`Lượt ${gr.length+1}`;const c=document.createElement("output");c.setAttribute("aria-live","off");const l=document.createElement("progress");l.setAttribute("aria-label",a.textContent),l.max=lc,o.append(a,c,l),jE.append(o),gr.push({slot:o,value:c,bar:l})}let i=0;for(const[o,a]of e.readyTicks.entries()){const c=Math.max(0,a-t),{slot:l,value:u,bar:h}=gr[o];c||(i+=1),l.toggleAttribute("data-ready",c===0),h.value!==lc-c&&(h.value=lc-c),ns(u,c?vp(c):"Sẵn sàng")}const s=e.lastStartTick+e.intervalTicks-t,r=e.blocked?" · Khóa khi bổ":s>0?` · Chờ ${vp(s)}`:"";ns(QE,`${i}/${e.readyTicks.length}${r}`)}function dT(){const n=xp?cb(Cs?"4c":pc?"3a":"2a"):void 0,t=n&&!In?bE(Ci.closest(".stage"),ri,Cs):void 0;let e;try{e=new jy({canvas:Yn,antialias:!0})}catch(ht){console.error("Không thể khởi tạo WebGL 2.",ht),Pi.textContent="Sân không khả dụng",Pi.dataset.state="paused",ts.hidden=!1,Ya.textContent="Không thể mở sân 3D",As.textContent="Hãy mở trang bằng trình duyệt hỗ trợ WebGL 2.",Rn.hidden=!0,es.disabled=xu.disabled=pp.disabled=!0;return}e.shadowMap.enabled=!0,e.shadowMap.type=yo,e.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));const i=new hh;i.background=new Yt(1054746),EE(i,ri);const s=ri?OE(i):void 0,r=TE();i.add(r);const o=AE(Yn),a=f3(()=>Ze?.matches??!1),c=kE(document.querySelector(".combat-hud"));i.add(a.root);const l=Ld?ew(tw(Nh.get("wave"))):void 0,u=n&&In?fE(n.status):void 0,h=n&&!In?mE(n.status):void 0,d=n&&!In?ZE({viewport:Ci,randomized:ri,onChoose(ht,_t,xt){(ri?n.chooseGate(xt,_t):n.choose(ht,_t))&&nt()}}):void 0,f=ri?vE(Ci):void 0;ri&&(f.element.hidden=!0);let p;d&&i.add(d.root);const x=u??h?.modules??(l?[nu,l.modules.obstacles,Ao,uc,fc(),l.modules.chargers,l.modules.shooters,l.modules.waves]:qc?[nu,Gb,Ao,uc,fc(),Xb]:[nu,Yb,Ao,uc,fc(),Kb]),m=BE(Object.assign({},...x.map(({views:ht})=>ht)));i.add(m.root);const g=()=>!document.hidden&&document.hasFocus(),M=Tb([a.observer,...x.flatMap(({simulation:ht})=>ht??[])],!0);M.reset();const{state:_}=M,y=Ci.closest(".stage"),w=pc&&n?sb(Ci,ht=>{n.transform(ht)&&(In&&n.begin(),nt(),In&&dt())},In,Cs):void 0,b=pc&&n?rb((ht,_t)=>{const xt=Jt(_),lt=ne(xt);if(!xt||!lt)return;const st=n.edit(ht,_t,lt.hp);if(!st?.hero)return;xt.armor!==void 0&&xt.hero&&(xt.armor=Math.max(0,xt.armor+st.hero.armor-xt.hero.armor)),xt.hero=st.hero,lt.hp=st.hp,lt.maxHp=st.maxHp;const k=st.hero.mana;xt.energy=Math.max(0,Math.min(k,xt.energy+k-xt.maxEnergy)),xt.maxEnergy=k,G=!0,_.paused&&pt(),K()},In?void 0:()=>{n.status().phase==="fighting"&&(pE(_,M.dispatch),Yn.focus({preventScroll:!0}))},Cs?ht=>{const _t=Jt(_);_t&&n.jumpToRoom(ht,ne(_t)?.hp,ip(_))&&nt()}:void 0):void 0,v={...bu};let S=null;const A=document.querySelector("#touch-pad"),T=K3(A),R=matchMedia("(pointer: coarse) and (hover: none) and (max-width: 600px), (pointer: coarse) and (hover: none) and (max-height: 600px)"),I=matchMedia("(orientation: landscape)"),E=window.visualViewport,P=document.documentElement;let U=!1,z=!1,L=null,q=!0,G=!0,W=performance.now(),D=null;function O(){const ht=!A.hidden&&!S,_t=ht?L??Ug(_,Jt(_)):S?o.projectPointer(S.x,S.y):null;M.setAim(!ht&&q?ae.spawn:_t);const xt=_.aim,lt=(ht||S!==null)&&xt!==null;Ci.toggleAttribute("data-aiming",lt),ns(JE,xt?`X ${xt.x.toFixed(1)} · Z ${xt.z.toFixed(1)}`:"—"),r.visible=lt,lt&&r.position.set(xt.x,0,xt.z),G=!0}function $(){const ht=performance.now(),_t=Math.min((ht-W)/1e3,.1);W=ht;const xt=Jt(_),lt=U&&xt&&(!n||n.status().phase==="fighting"),st=_.paused||Ze?.matches;o.follow(lt?xt.position:null,z?0:mc.portraitInset,st?1:1-Math.exp(-_t/mc.easeSeconds))}function Y(){const{width:ht,height:_t}=Ci.getBoundingClientRect();ht<1||_t<1||(e.setSize(ht,_t,!1),o.resize(ht,_t),O())}function K(){if(w?.active){w.draw(e);return}if(_.paused&&!G&&n?.status().phase!=="choice")return;!A.hidden&&!S&&O();const ht=Jt(_);let _t=i;if(n&&h){const lt=h.result();if(lt!=="fighting"&&n.status().phase==="fighting"){if(F(),M.discardPending(),n.finish(lt,ne(ht).hp,h.stats(),Cs?ip(_):void 0),n.status().phase==="rest"){nt();return}pt(!0)}const st=n.status();b?.(st,_.paused),t?.update(st,h.remaining(),_.tick,h.waveInfo());const k=cs(st);if(f){const C=st.floorZero&&st.room===14&&st.phase!=="victory";f.element.hidden=!(k||C)||st.phase==="choice",C&&f.update(_)}if(k){if(!p){const C=new hh;p={scene:C,arena:zE(C,Nh.get("bong")==="nhe"?1024:2048,Cs)},C.add(h.boss.telegraphs)}_t=p.scene,h.boss.sync(_),f?.update(_)}}else if(l){const{wave:lt,waveCount:st,phase:k,spec:C,enemies:Q}=l.status(),mt=[`Đợt ${lt}/${st}`];for(const ft of Q)mt.push(uT(ft,_.timeSeconds));ns(iT,mt.join(" · ")),gp.textContent!==C.tip&&(gp.textContent=C.tip),!_.paused&&k!=="fighting"&&(M.setPaused(!0),Ct.resetClock(),pt(!0))}else if(qc){const lt=Fc(_),st=ne(ht),k=ne(lt);lt&&st&&k&&(ns(eT,`Húc Giáp ${Math.ceil(k.hp)}/${k.maxHp} HP · ${wg[lt.phase.kind]}`),!D&&(st.hp===0||k.hp===0)&&(D=st.hp===0?"Keneji đã gục":"Đã hạ Húc Giáp",M.setPaused(!0),pt()))}else if(Co){const lt=Zb(_),st=ne(ht),k=ne(lt)??{hp:0,maxHp:cg};if(st){let C="Đã hạ gục";lt&&(C=_.timeSeconds<lt.stunUntil&&lt.phase!=="volley"?"Bị choáng":Eg[lt.phase]),ns(nT,`Gai Nhãn ${Math.ceil(k.hp)}/${k.maxHp} HP · ${C}`);const Q=k.hp===0&&!Td(_);!D&&(st.hp===0||Q)&&(D=st.hp===0?"Keneji đã gục":"Đã hạ Gai Nhãn",M.setPaused(!0),pt())}}if(ht){c.update(ht,_),hT(ht,_.tick),A.hidden||T.update(ht,_);const lt=ht.wing?ta(ht.wing):ht.armor??ht.energy,st=ht.wing?fs:ht.armor!==void 0?ht.hero.armor:ht.maxEnergy;Mo.max!==(st||1)&&(Mo.max=st||1),ns(tT,`${Math.ceil(lt)}/${st}`),Mo.value!==lt&&(Mo.value=lt);const k=_.tick+1,C=ht.primaryPressedTick!==null,Q=ht.wing?Dc(ht,k):ht.fighter?gd(ht,k):P3(_,ht,k),mt=!_.paused&&!C&&Q,ft=ht.hammerState,Et=ht.melee;let Pt="Chạm trái để đánh";if(_.paused){const yt=n?.status().phase;Pt=yt&&yt!=="fighting"?lT[yt]:"Tạm dừng"}else ft!=="held"?Pt=cT[ft]:qs(ht,_.tick)?Pt="Đang lao theo búa":_.tick<ht.staggerUntilTick?Pt="Khựng vì đòn nặng":Ke(ht,k)?mt?Pt="Chạm trái để đập":Et?Pt=oT[Et.kind]:ht.primaryHeld?Pt=aT[Oh(ht,_.aim,sn(_),_.bounds).status]:C?Pt="Đang nhấn chuột":_.tick<ht.nextThrowTick&&(Pt="Ném lại sau "+(Math.ceil((ht.nextThrowTick-_.tick)*Ue.stepSeconds*10)/10).toFixed(1).replace(".",",")+" s"):Pt="Đang lướt";if(ht.wing){const yt=ht.wing;Pt=_.paused?n?.status().phase==="choice"?"Chọn cổng":Mn.wind.weapon:mt?"Trái · Vỗ cánh gọi lốc":lt?yt.pressed!==null?"Bắn quạt · "+hd(yt,_.tick)+" lông":"Trái bắn · Phải thu":"Bấm phải để thu lông"}ht.fighter&&(Pt=Y3(ht,_.tick)),ht.caster&&(Pt=_.paused?Mn[ht.hero.form].weapon:vS(ht,_)),mp.toggleAttribute("data-strike-ready",mt),ns(mp,Pt)}if($(),m.sync(_),a.update(_),n&&d){const{room:lt,reward:st,phase:k,choiceId:C}=n.status();cs(n.status())||s?.update(n.status(),o.camera),d.root.parent!==_t&&_t.add(d.root),d.update({room:lt,reward:st,snapshot:n.status(),choiceId:k==="choice"?C:null,camera:o.camera,reducedMotion:Ze?.matches??!1,timeSeconds:performance.now()/1e3})}m.root.parent!==_t&&_t.add(m.root,r,a.root),(_t===i?void 0:p?.arena)?.update(Ze?.matches?0:_.timeSeconds,o.camera),e.render(_t,o.camera),G=!1}function et(){if(!l)return;const{wave:ht,waveCount:_t,phase:xt,spec:lt,startEnergy:st,startHp:k}=l.status(),C=Jt(_),Q=`${C?.energy??0}/${Ae.maxEnergy}`,mt=Math.ceil(ne(C)?.hp??0),ft=`Chơi lại đợt đưa Keneji về ${Math.ceil(k)} HP và ${st} năng lượng như lúc bắt đầu đợt.`;let Et=`Tạm dừng · Đợt ${ht}/${_t}`,Pt=`Chọn Tiếp tục để quay lại trận. ${ft}`,yt="Tiếp tục",bt=xt==="fighting";xt==="intro"?(Et=`Đợt ${ht}/${_t} · ${lt.title}`,Pt=`${lt.brief} Năng lượng ${Q}, ${mt} HP.`,yt=`Bắt đầu đợt ${ht}`):xt==="cleared"?(Et=`Đã qua đợt ${ht}`,Pt=`Năng lượng giữ nguyên ${Q} và ${mt} HP khi sang đợt ${ht+1}. Cả ba đợt là một phòng nên không nạp lại.`,yt=`Sang đợt ${ht+1}`,bt=!0):xt==="defeat"?(Et=`Keneji đã gục ở đợt ${ht}`,Pt=`${ft} Chơi lại từ đầu là vào phòng lại với 70 năng lượng.`,yt=`Chơi lại đợt ${ht}`):xt==="victory"&&(Et="Hoàn thành võ đài 1B",Pt=`Keneji còn ${mt} HP và ${Q} năng lượng. Chơi lại đợt ${ht} để so sánh, hoặc chơi lại từ đầu.`,yt="Chơi lại từ đầu",bt=!0),Ya.textContent=Et,As.textContent=Pt,Rn.textContent=yt,Rn.hidden=!1,Za.hidden=!bt,Za.textContent=`Chơi lại đợt ${ht}`,Mu.hidden=xt==="victory"||xt==="intro"&&_.tick===0,Pi.textContent=xt==="intro"?"Sẵn sàng":xt==="fighting"?"Tạm dừng":Et,es.disabled=xt!=="fighting",vu.textContent=xt==="fighting"?"Tiếp tục":"Tạm dừng"}function ct(){A.hidden=_.paused||!U,A.hidden&&(L=null),gu.hidden=!z||_.paused,mr.hidden=!0}function j(){!z||!E||(P.style.setProperty("--game-width",`${E.width}px`),P.style.setProperty("--game-height",`${E.height}px`),P.style.setProperty("--game-left",`${E.offsetLeft}px`),P.style.setProperty("--game-top",`${E.offsetTop}px`))}function ut(){const ht=R.matches,_t=ht&&I.matches;if(!(ht===U&&_t===z)){for(const xt of Wt)xt?.cancelTouch();S=L=null,q=!1,U=ht,z=_t,P.toggleAttribute("data-touch-controls",U),P.toggleAttribute("data-phone-landscape",z),z&&window.scrollTo(0,0),j(),pt()}}function pt(ht=!1){if(ct(),n){const lt=n.status(),{phase:st}=lt;if(w&&(y.toggleAttribute("data-selecting",w.active),b?.(lt,_.paused),document.getElementById("strike-heading").textContent=lt.hero?Mn[lt.hero.form].weapon:"Thần binh",document.getElementById("energy-label").firstChild.textContent=lt.hero?.form==="wind"?"Lông vũ ":lt.hero?.form==="earth"?"Giáp ":"Mana ",w.active)){f&&(f.element.hidden=!0),Pi.textContent="Chọn hệ",ts.hidden=!0;return}const k=z&&_.paused&&st==="fighting";if(ts.hidden=st==="choice"||st==="fighting"&&!k,ts.dataset.phase=st,!ts.hidden){const C=k?{title:"Sân đang tạm dừng",detail:"Chọn tiếp tục để quay lại sân.",primary:"Tiếp tục"}:SE(lt,h?.waveInfo());Ya.textContent=C.title,As.textContent=C.detail,Rn.textContent=C.primary}mr.hidden=!k,mr.textContent=In?"Đổi hệ":"Chơi lại từ đầu",Pi.textContent=In&&!_.paused?"Đang tập":yE(st,_.paused),Pi.dataset.state=_.paused?"paused":"open",es.disabled=st!=="fighting",vu.textContent=st==="fighting"&&_.paused?"Tiếp tục":"Tạm dừng",O(),ht&&g()&&st!=="choice"&&(ts.hidden?_.paused?es:Yn:Rn).focus({preventScroll:!0});return}if(l&&_.paused){ts.hidden=!1,Pi.dataset.state="paused",et(),O(),ht&&Rn.focus();return}Za.hidden=Mu.hidden=!0;const _t=_.paused&&_.tick===0;Pi.textContent=D??(_t?"Sẵn sàng":_.paused?"Tạm dừng":"Sân đang mở"),Pi.dataset.state=_.paused?"paused":"open",ts.hidden=!_.paused;const xt=Co?"Trận thử Gai Nhãn":"Trận thử Húc Giáp";Ya.textContent=D??(_t?xt:"Sân đang tạm dừng"),D?As.textContent="Nhấn R hoặc chọn Đặt lại sân để chơi lại.":_t&&Co?As.textContent="Né ngang khi vệt ngắm chuyển đỏ, nấp sau tường hoặc áp sát sau viên thứ ba.":_t?As.textContent="Né ngang khi vệt báo chuyển đỏ hoặc dùng Dash Strike lúc quái còn lấy đà.":As.textContent="Chọn tiếp tục để quay lại sân.",Rn.hidden=D!==null,Rn.textContent=_t?"Bắt đầu":"Tiếp tục",mr.hidden=!z||!_.paused||_t,es.disabled=D!==null,l&&(es.disabled=!1),vu.textContent=_.paused?Rn.textContent:"Tạm dừng",O(),ht&&(_.paused?Rn:Yn).focus()}function dt(){g()&&(H?.(),M.setPaused(!1),Ct.resetClock(),pt(!0))}function F(){H?.(),M.setPaused(!0),Ct.resetClock(),S=null,q=!1}function nt(){F(),M.reset();const ht=_.bounds??ae;o.setBounds(ht),bg.textContent=`Mặt sân ${ht.halfWidth*2} × ${ht.halfDepth*2} m`,pt(!0),K()}function rt(){if(!n||!g())return;const{phase:ht}=n.status();ht==="intro"?n.begin()&&dt():ht==="fighting"&&_.paused&&z?dt():ht==="rest"?n.depart()&&nt():(ht==="victory"||ht==="defeat")&&tt()}function X(ht){if(!l)return;const{phase:_t}=l.status();if(_t==="fighting"){_.paused?dt():(M.setPaused(!0),S=null,q=!0,Ct.resetClock(),pt(!0));return}if(_.paused)if(_t==="intro"){if(!g())return;l.begin(),dt()}else{if(ht)return;_t==="cleared"?(M.discardPending(),l.advance(),a.clear(Jt(_)),pt(!0)):_t==="defeat"?(M.discardPending(),l.replay(),a.clear(Jt(_)),pt(!0)):tt()}}function V(){!l||!_.paused||(M.discardPending(),l.replay(),a.clear(Jt(_)),pt(!0))}function at(){if(n){if(n.status().phase!=="fighting"||!g())return;_.paused?dt():(F(),pt(!0));return}if(l){X(!0);return}D||_.paused&&!g()||(M.setPaused(!_.paused),_.paused&&(S=null,q=!0),Ct.resetClock(),pt(!0))}function J(){if(!_.paused){if(n){F(),pt();return}M.setPaused(!0),Ct.resetClock(),S=null,q=!0,pt()}}function tt(){if(n){if(!g())return;n.reset(),w&&(d?.update({room:1,reward:null,choiceId:null,camera:o.camera,reducedMotion:!0,timeSeconds:0}),w.open()),nt();return}D&&(D=null,M.setPaused(!g())),M.setPaused(!0),M.reset(),Ct.resetClock(),S=null,q=!0,pt(!0),_.paused||Yn.focus()}function ot(ht){if(!_.paused){if(U&&ht.pointerType==="touch"){ht.type==="pointerdown"&&(ht.preventDefault(),S=null,L=o.projectPointer(ht.clientX,ht.clientY),O());return}S={x:ht.clientX,y:ht.clientY},L=null,q=!1,O()}}function Mt(){o.configure(v);for(const ht of Wt)ht?.refreshMovement();O()}const Tt=[];for(const ht of Object.keys(_o)){const{label:_t,min:xt,max:lt,unit:st}=_o[ht],k=document.createElement("div");k.className="slider";const C=document.createElement("label"),Q=document.createElement("input"),mt=document.createElement("output");Q.id=`camera-${ht}`,Q.type="range",Q.min=String(xt),Q.max=String(lt),C.htmlFor=Q.id,C.textContent=_t,mt.htmlFor.add(Q.id);const ft=()=>{Q.value=String(v[ht]),mt.value=`${v[ht]}${st}`};ft(),Tt.push(ft),Q.addEventListener("input",()=>{v[ht]=Q.valueAsNumber,ft(),Mt()}),k.append(C,mt,Q),KE.append(k)}const Ct=Ab(M,K);Ze?.addEventListener("change",()=>{G=!0}),Yn.addEventListener("pointermove",ot),Yn.addEventListener("pointerdown",ot),Yn.addEventListener("pointerleave",()=>{S=null,O()}),Ci.addEventListener("contextmenu",ht=>ht.preventDefault()),window.addEventListener("blur",J),document.addEventListener("visibilitychange",()=>{document.hidden&&J()}),window.addEventListener("keydown",ht=>{ht.target instanceof HTMLSelectElement||ht.repeat||ht.altKey||ht.ctrlKey||ht.metaKey||(ht.code==="Escape"&&at(),ht.code==="KeyR"&&tt())});const H=n?ME(new Map([[Rn,rt],[es,at],[gu,at],[xu,tt],[mr,tt]]),{canPlay:g,resume:Rn,canvas:Yn}):void 0;n||(es.addEventListener("click",at),gu.addEventListener("click",at),Rn.addEventListener("click",()=>{l?X(!1):at()}),xu.addEventListener("click",tt),mr.addEventListener("click",tt)),Za.addEventListener("click",V),Mu.addEventListener("click",tt),pp.addEventListener("click",()=>{Object.assign(v,bu);for(const ht of Tt)ht();Mt()}),new ResizeObserver(Y).observe(Ci);const Wt=x.map(ht=>ht.mountInput?.({canvas:Yn,touch:{pad:A,aim(_t=!1){return S=null,O(),_t&&(L=null),_.aim}},dispatch:M.dispatch,getAim:_t=>_t?o.projectPointer(_t.clientX,_t.clientY):_.aim,isPaused:()=>_.paused,canPressPrimary:()=>{const _t=Jt(_);return!!_t&&(Ke(_t,_.tick+1)||(!!_t.fighter||!!_t.wing)&&_t.dash.endTick!==null)},screenToWorldDirection:o.screenToWorldDirection}));Fg(y,()=>U),R.addEventListener("change",ut),I.addEventListener("change",ut),E?.addEventListener("resize",j),E?.addEventListener("scroll",j),ut(),pt(xp),Y(),K()}document.querySelector(".shell").hidden=!1;dT();document.getElementById("startup").remove();
