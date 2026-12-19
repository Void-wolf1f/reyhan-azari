import * as THREE from "three";
import Lenis from "lenis";
import { animate, hover } from "motion";
const gsap=window.gsap, reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const screens=[...document.querySelectorAll("[data-screen]")],links=[...document.querySelectorAll("[data-route]")],valid=new Set(screens.map(s=>s.dataset.screen));
const nav=document.querySelector(".nav"),toggle=document.querySelector(".menu-toggle"),positions=new Map();
let current="portfolio",routing=false;
if(gsap)gsap.registerPlugin(ScrollTrigger,SplitText);
const lenis=reduced?null:new Lenis({autoRaf:false,smoothWheel:true,syncTouch:false,lerp:.09});
if(lenis&&gsap){lenis.on("scroll",()=>ScrollTrigger.update());gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const routeHash=()=>{const r=location.hash.slice(1);return valid.has(r)?r:"portfolio"};
function activeLink(r){links.forEach(a=>{if(a.dataset.route===r)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
function closeMenu(){nav.classList.remove("open");toggle.setAttribute("aria-expanded","false")}
function revealText(root){if(reduced||!gsap||!window.SplitText)return;root.querySelectorAll("h1,h2,.contact-title").forEach(el=>{if(el.dataset.splitDone)return;el.dataset.splitDone="1";const split=new SplitText(el,{type:"words",wordsClass:"split-word"});gsap.from(split.words,{yPercent:115,opacity:0,rotateX:-65,transformOrigin:"50% 100%",duration:.85,stagger:.075,ease:"power4.out"})})}
function scrollFX(root){if(reduced||!gsap)return;root.querySelectorAll(".section-kicker,.intro-copy,.profile-columns,.category-heading,.design-card,.video-showcase,.photo-tile,.contact-details").forEach((el,i)=>gsap.from(el,{y:22,opacity:0,duration:.7,delay:Math.min(i*.035,.2),ease:"power2.out"}))}
function route(r,opts={}){if(!valid.has(r))r="portfolio";if(routing||r===current&&!opts.initial)return;routing=true;
const out=screens.find(s=>s.dataset.screen===current),inc=screens.find(s=>s.dataset.screen===r),d={portfolio:{x:-36,y:0,ry:-6}, "video-editor":{x:38,y:0,ry:6},"design-grafis":{x:0,y:32,rx:5},photography:{x:0,y:-32,rx:-5},kontak:{x:32,y:0,ry:5}}[r]||{x:0,y:0};
if(out?.classList.contains("is-active"))positions.set(current,scrollY);closeMenu();activeLink(r);
const finish=()=>{screens.forEach(s=>{s.classList.remove("is-active","is-leaving");s.setAttribute("aria-hidden","true")});inc.classList.add("is-active");inc.setAttribute("aria-hidden","false");current=r;const y=opts.restore?(positions.get(r)||0):0;window.scrollTo(0,y);lenis?.scrollTo(y,{immediate:true,force:true});routing=false;if(gsap)ScrollTrigger.refresh();revealText(inc);scrollFX(inc)};
if(opts.initial||reduced||!gsap||!out?.classList.contains("is-active")){finish();return}
inc.classList.add("is-active");inc.setAttribute("aria-hidden","false");gsap.set(inc,{autoAlpha:0,x:d.x,y:d.y,z:-160,rotationY:d.ry||0,rotationX:d.rx||0});
gsap.timeline({defaults:{ease:"power3.inOut"},onComplete:finish}).to(out,{autoAlpha:0,x:-d.x*.5,y:-d.y*.5,z:-220,rotationY:-(d.ry||0),rotationX:-(d.rx||0),duration:.38},0).to(inc,{autoAlpha:1,x:0,y:0,z:0,rotationY:0,rotationX:0,duration:.68,ease:"power4.out"},.1)}
links.forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const r=a.dataset.route;if(r!==current){history.pushState({route:r},"","#"+r);route(r)}}));
document.querySelectorAll('a[href^="#"]:not([data-route])').forEach(a=>a.addEventListener("click",e=>{const r=a.getAttribute("href").slice(1);if(valid.has(r)){e.preventDefault();if(r!==current){history.pushState({route:r},"","#"+r);route(r)}}}));
window.addEventListener("popstate",()=>route(routeHash(),{restore:true}));window.addEventListener("hashchange",()=>{const r=routeHash();if(r!==current)route(r,{restore:true})});
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
window.addEventListener("pagehide",()=>{positions.set(current,scrollY);lenis?.destroy()});
if(!reduced)document.querySelectorAll(".design-card,.video-showcase,.photo-tile").forEach(el=>hover(el,()=>{animate(el,{y:-5,transition:{duration:.22,ease:"easeOut"}});return()=>animate(el,{y:0,transition:{duration:.28,ease:"easeOut"}})}));
screens.forEach(s=>s.setAttribute("aria-hidden",String(!s.classList.contains("is-active"))));route(routeHash(),{initial:true});
let renderer,scene,camera,raf=0,visible=true;const canvas=document.querySelector("#ambient-canvas");
try{if(!reduced&&canvas){renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);camera.position.z=26;const count=360,pos=new Float32Array(count*3);for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*34;pos[i*3+1]=(Math.random()-.5)*22;pos[i*3+2]=(Math.random()-.5)*18}const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xc8102e,size:.045,transparent:true,opacity:.65,sizeAttenuation:true}));scene.add(points);const resize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};addEventListener("resize",resize,{passive:true});const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0}},draw=()=>{raf=0;if(document.hidden||!visible)return;points.rotation.y+=.0004;points.rotation.x+=.00016;renderer.render(scene,camera);raf=requestAnimationFrame(draw)},start=()=>{if(!raf&&!document.hidden&&visible)raf=requestAnimationFrame(draw)};const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?start():stop()});observer.observe(canvas);document.addEventListener("visibilitychange",()=>document.hidden?stop():start());start()}}
catch(e){console.warn("Ambient WebGL disabled:",e);canvas?.remove()}