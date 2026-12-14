import {normalizeTextStyles,textStyleCSS} from "./text-style.mjs";
import {starterPhotos} from "./starter-photos.mjs";
import {studioStyle} from "./site-style.mjs";
export const templates={
 bakery:{name:"Doon Bakes",tagline:"Good mornings start here.",intro:"Small-batch bakes, warm from our oven. Made slowly, shared generously.",about:"From our little kitchen to your table, we bake with seasonal ingredients and a soft spot for classics.",offerHeading:"Fresh from the oven",items:[["Butter croissants","Golden, flaky layers. Best with a slow coffee."],["Chocolate cake","Deep cocoa, silky frosting, and a reason to celebrate."],["Sourdough","A crisp crust and a soft centre, naturally leavened."]],accent:"#9b401f",bg:"#fff5e6",ink:"#392118",type:"serif",label:"BAKED WITH CARE",cta:"Ask about an order",art:"cake"},
 portfolio:{name:"Riya Studio",tagline:"Design that makes things clearer.",intro:"Independent designer creating identities, websites, and digital experiences.",about:"I build useful, distinctive work for small teams. See what I do or get in touch to discuss a project.",offerHeading:"Selected work",items:[["Field Notes","Editorial identity for a growing creative community."],["Studio Atlas","A portfolio system designed for clarity."],["Made Local","A digital storefront for an independent maker."]],accent:"#3740bc",bg:"#f4f3ff",ink:"#161739",type:"sans",label:"INDEPENDENT DESIGN",cta:"Discuss a project",art:"design"},
 business:{name:"Hilltop Home Services",tagline:"A little help goes a long way.",intro:"Practical home maintenance with clear communication and careful workmanship.",about:"Tell us what needs doing. We'll help you understand the scope before you book.",offerHeading:"How we can help",items:[["Repairs","Get small home repairs off your list."],["Maintenance","Stay ahead of routine upkeep."],["Project visits","Walk through the job and decide what comes next."]],accent:"#185e49",bg:"#edf8f0",ink:"#142f27",type:"sans",label:"LOCAL HOME SERVICES",cta:"Ask for a quote",art:"house"}
};
export const sectionNames={offers:"Offers / work",about:"About",gallery:"Gallery",contact:"Contact"};
export const blockLibrary={process:{heading:"How it works",items:[["Tell us what you need","Start with a quick conversation."],["Make a plan","Agree on the details before getting started."],["Get it done","We’ll keep you in the loop along the way."]]},faq:{heading:"Frequently asked questions",items:[["How do I get started?","Visit the contact section to learn how to reach us."],["Can I make a custom request?","Share what you have in mind and we can discuss the details."]]},banner:{heading:"Have something in mind?",items:[["","Get in touch and tell us what you’re looking for."]]}};
export const blockNames={...sectionNames,process:"Process",faq:"FAQs",banner:"Call to action"};
export const themes={original:null,ink:{bg:"#161719",ink:"#faf6ee",accent:"#e9d59e"},paper:{bg:"#fffaf0",ink:"#272523",accent:"#a04430"},mist:{bg:"#edf1f5",ink:"#182634",accent:"#21557b"},orchid:{bg:"#eee8ff",ink:"#251a37",accent:"#50309a"}};
export const layouts=["split","editorial","centered"];
export const fonts=["original","serif","sans","mono"];
const esc=(x="")=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const color=x=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x);
export function parseBackground(value){
 const raw=typeof value==="string"?value.trim().toLowerCase().replace(/^#/,""):"";
 if(/^[0-9a-f]{3}$/.test(raw))return "#"+[...raw].map(x=>x+x).join("");
 return /^[0-9a-f]{6}$/.test(raw)?"#"+raw:"";
}
const str=(x,f="",max=360)=>typeof x==="string"?x.slice(0,max):f;
export function createProject(key="bakery",name=""){key=Object.hasOwn(templates,key)?key:"bakery";return {...structuredClone(templates[key]),name:name.trim().slice(0,90)||templates[key].name,key,phone:"",picture:"",email:"",theme:"original",background:"",font:"original",aboutHeading:"",galleryHeading:"Gallery",contactHeading:"Let’s talk.",contactIntro:"Contact details coming soon.",heroPrimary:"",textStyles:{},layout:key==="bakery"?"editorial":key==="portfolio"?"centered":"split",blocks:{},galleryPhotos:[],sections:["offers","about","gallery","contact"],hidden:key==="bakery"?[]:["gallery"]};}
export function normalize(s={}){
 const base=createProject(s.key),out={...base};
 for(const k of ["name","tagline","intro","about","offerHeading","phone","label","cta","heroPrimary","aboutHeading","galleryHeading","contactHeading","contactIntro"])out[k]=str(s[k],base[k],k==="phone"?32:360);
 out.name=out.name.trim()||base.name;
 if(color(s.accent))out.accent=s.accent;
 out.background=parseBackground(s.background);
 out.theme=Object.hasOwn(themes,s.theme)?s.theme:"original";
 out.layout=layouts.includes(s.layout)?s.layout:base.layout;
 out.font=fonts.includes(s.font)?s.font:"original";
 out.email=str(s.email,"",140).trim();
 out.textStyles=normalizeTextStyles(s.textStyles);
 out.galleryPhotos=Array.from({length:3},(_,i)=>imageData(s.galleryPhotos?.[i]));
 for(const [k,b] of Object.entries(blockLibrary))if(s.blocks?.[k])out.blocks[k]={heading:str(s.blocks[k].heading,b.heading,110),items:b.items.map(([t,v],i)=>[str(s.blocks[k].items?.[i]?.[0],t,120),str(s.blocks[k].items?.[i]?.[1],v,350)])};
 const picks=Array.isArray(s.sections)?s.sections.filter(x=>Object.hasOwn(blockNames,x)&&(!Object.hasOwn(blockLibrary,x)||Object.hasOwn(out.blocks,x))):[];
 out.sections=[...new Set([...picks,...base.sections])];
 out.hidden=Array.isArray(s.hidden)?out.sections.filter(k=>s.hidden.includes(k)):base.hidden;
 if(Array.isArray(s.items))out.items=base.items.map((b,i)=>[str(s.items[i]?.[0],b[0],96),str(s.items[i]?.[1],b[1],220)]);
 out.picture=imageData(s.picture);
 return out;
}
export function imageData(v){return typeof v==="string"&&v.length<4000000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:"";}
export function mail(input){return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(input)?"mailto:"+encodeURIComponent(input):"";}
export function whatsapp(input){const raw=String(input).trim();if(!/^\+?[0-9 ()-]+$/.test(raw))return "";const n=raw.replace(/\D/g,"");return /^[1-9][0-9]{7,14}$/.test(n)?"https://wa.me/"+n:"";}
const wrapper=(body,bg)=>'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="'+bg+'"/>'+body+'</svg>';
const flour='<ellipse cx="322" cy="340" rx="197" ry="29" fill="#b55b3e" opacity=".18"/><circle cx="476" cy="93" r="61" fill="#f8d79d"/><path d="M150 301h340v20H150zm25-83h290v82H175z" fill="#8d472c"/><path d="M172 215q9-45 49-46h197q40 2 49 46l-3 22q-27 20-46 0-13 27-33 0-17 30-40 1-22 26-44 0-21 29-41 0-27 25-49 0-19 21-36 0z" fill="#f5c48b"/><path d="M207 276h225" stroke="#e09269" stroke-width="10"/><path d="M332 172q0-56 41-62-4 34-41 62m0 0q-23-50-61-52 6 35 61 52" fill="#4a6846"/><circle cx="332" cy="165" r="18" fill="#b43d3c"/><g fill="#874534" opacity=".48"><circle cx="133" cy="97" r="4"/><circle cx="168" cy="114" r="7"/><circle cx="497" cy="252" r="5"/><circle cx="515" cy="273" r="7"/></g>';
const design='<circle cx="451" cy="161" r="98" fill="#f5b391"/><path d="M320 56 87 350h433z" fill="#3036a3"/><circle cx="347" cy="255" r="94" fill="#eef17e"/><path d="M288 244h116m-116 27h116" stroke="#191a48" stroke-width="7"/><rect x="80" y="68" width="137" height="133" rx="9" fill="#f4eaff"/><path d="M103 107h88m-88 22h64m-64 22h74" stroke="#3036a3" stroke-width="5"/>';
const house='<circle cx="475" cy="109" r="64" fill="#f6cf78"/><path d="M0 333q175-166 313-20 145-128 327-43v150H0z" fill="#84bb88"/><path d="M178 218 321 93l145 125v129H178z" fill="#fff7dc"/><path d="m145 220 176-149 179 149" stroke="#235941" stroke-width="23" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M291 259h62v88h-62z" fill="#235941"/><path d="M220 237h45v44h-45zm160 0h45v44h-45z" fill="#e5a25d"/><path d="M100 355h440" stroke="#3d7e5c" stroke-width="8"/>';
const art={cake:wrapper(flour,"#f5d3aa"),design:wrapper(design,"#d9d3ff"),house:wrapper(house,"#bee6c4")};
function content(p,editing){
 const active=p.sections.filter(x=>!p.hidden.includes(x)), href=whatsapp(p.phone), email=mail(p.email), e=esc;
 const slot=(key,tag,value,attrs="")=>{
  const settings=p.textStyles[key],hidden=settings?.hidden,css=textStyleCSS(settings);
  if(hidden&&!editing)return "";
  return '<'+tag+attrs+(editing?' data-edit="'+key+'" tabindex="0"'+(hidden?' data-text-hidden="true"':''):"")+(css?' data-custom-text style="'+css+'"':"")+'>'+e(value)+'</'+tag+'>';
 };
 const nameOf=k=>k==="offers"?(p.textStyles.offerHeading?.hidden?"Offers":p.offerHeading):blockNames[k];
 const nav=active.filter(k=>k!=="banner").map(k=>'<a href="#'+k+'">'+e(nameOf(k))+'</a>').join("");
 const reach=href||email||(active.includes("contact")?"#contact":"");
 const media=(image)=>image?'<img src="'+e(image)+'" alt="">':art[p.art];
 const cover=media(p.picture||starterPhotos[p.key]);
 const chunks={
 offers:'<section id="offers" class="panel"><div class="label">EXPLORE</div>'+slot("offerHeading","h2",p.offerHeading)+'<div class="grid">'+p.items.map(([t,b],i)=>'<article><small>0'+(i+1)+'</small>'+slot("items."+i+".0","h3",t)+slot("items."+i+".1","p",b)+'</article>').join("")+'</div></section>',
 about:'<section id="about" class="panel about"><div><div class="label">OUR STORY</div>'+slot("aboutHeading","h2",p.aboutHeading||"About "+p.name)+'</div>'+slot("about","p",p.about)+'</section>',
 gallery:'<section id="gallery" class="panel"><div class="label">A CLOSER LOOK</div>'+slot("galleryHeading","h2",p.galleryHeading)+'<div class="gallery">'+[0,1,2].map(i=>'<div class="art-crop crop-'+i+(p.galleryPhotos[i]?' original-crop':'')+'">'+media(p.galleryPhotos[i]||p.picture)+'</div>').join("")+'</div></section>',
 contact:'<section id="contact" class="panel contact"><div class="label">GET IN TOUCH</div>'+slot("contactHeading","h2",p.contactHeading)+(href?'<a class="button" href="'+e(href)+'" rel="noopener noreferrer">Message on WhatsApp</a>':"")+(email?'<a class="button secondary" href="'+e(email)+'">Send an email</a>':"")+(!href&&!email?slot("contactIntro","p",p.contactIntro):'')+'</section>'};
 for(const k of Object.keys(blockLibrary)){
  if(!p.blocks[k])continue;
  const b=p.blocks[k],prefix="blocks."+k,title=slot(prefix+".heading","h2",b.heading);
  const content=(i,j,tag)=>slot(prefix+".items."+i+"."+j,tag,b.items[i][j]);
  const rows=b.items.map((_,i)=>k==="faq"?'<details'+(editing?' open':'')+'>'+(p.textStyles[prefix+".items."+i+".0"]?.hidden&&!editing?'<summary>Answer</summary>':content(i,0,"summary"))+content(i,1,"p")+'</details>':'<article><small>0'+(i+1)+'</small>'+content(i,0,"h3")+content(i,1,"p")+'</article>').join("");
  chunks[k]='<section id="'+k+'" class="panel block '+k+'">'+title+(k==="banner"?content(0,1,"p")+(reach?'<a class="button" href="'+e(reach)+'">Get in touch</a>':""):'<div class="'+(k==="process"?'grid':'answers')+'">'+rows+'</div>')+'</section>';
 }
 const first=active[0];
 return '<header class="nav">'+slot("name","a",p.name,' class="logo" href="#top"')+'<nav aria-label="Website navigation">'+nav+'</nav></header><main id="top"><section class="hero"><div class="hero-copy">'+slot("label","span",p.label,' class="label"')+slot("tagline","h1",p.tagline)+slot("intro","p",p.intro)+(first?slot("heroPrimary","a",p.heroPrimary||(first==="offers"?nameOf(first):"Explore "+p.name),' class="button" href="#'+first+'"'):"")+(reach?slot("cta","a",p.cta,' class="button secondary" href="'+e(reach)+'" rel="noopener noreferrer"'):"")+'</div><figure'+(p.picture?'':' class="default-cover"')+'>'+cover+'</figure></section>'+active.map(k=>chunks[k]).join("")+'</main><footer><strong>'+e(p.name)+'</strong><a href="#top">Back to top</a></footer>';
}
function luminance(hex){const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function contrast(hex){return luminance(hex)>.179?"#000000":"#ffffff";}
export function pageColors(p){
 const palette=themes[p.theme]||p,bg=p.background||palette.bg;
 const l=[luminance(bg),luminance(palette.ink)].sort((a,b)=>a-b);
 return {bg,ink:p.background&&(l[1]+.05)/(l[0]+.05)<4.5?contrast(bg):palette.ink};
}
export function stylesheet(s){const p=normalize(s),palette=pageColors(p), type=p.font==="original"?p.type:p.font;return ':root{--bg:'+palette.bg+';--ink:'+palette.ink+';--accent:'+p.accent+';--button:'+contrast(p.accent)+';--heading:'+(type==="serif"?"Georgia,serif":type==="mono"?"ui-monospace,monospace":"system-ui,sans-serif")+'}'+
'*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.57 system-ui,sans-serif}a{color:inherit}a:focus-visible{outline:3px solid currentColor;outline-offset:4px}.nav,main,footer{max-width:1130px;margin:auto;padding-inline:clamp(19px,5vw,58px)}.nav{min-height:68px;padding-block:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-bottom:1px solid #8885}.logo{font-weight:850;text-decoration:none;max-width:100%;overflow-wrap:anywhere}.nav nav{display:flex;gap:clamp(8px,2vw,22px);flex-wrap:wrap}.nav nav a{font-size:.83rem;text-underline-offset:4px}.hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:clamp(17px,5vw,65px);padding-block:clamp(30px,7vw,96px)}.portfolio .hero{grid-template-columns:1.15fr .85fr}.business .hero figure{order:-1}.label{font-size:.7rem;letter-spacing:.15em;font-weight:850;display:inline-block}h1,h2,h3{font-family:var(--heading);line-height:1.03;letter-spacing:-.05em;overflow-wrap:anywhere}h1{font-size:clamp(2.6rem,6.7vw,5.5rem);margin:.18em 0 .26em}h2{font-size:clamp(1.9rem,4vw,3.15rem);margin:.15em 0 .6em}h3{font-size:1.25rem;letter-spacing:-.022em}p{overflow-wrap:anywhere}.hero p,.about p{max-width:49ch}.button{display:inline-block;text-decoration:none;background:var(--accent);color:var(--button);font-weight:740;font-size:.86rem;padding:12px 17px;border-radius:7px;margin-top:8px}.hero figure{margin:0;border-radius:22px;overflow:hidden;aspect-ratio:1.32;background:#4442}.hero svg,.hero img{display:block;width:100%;height:100%;object-fit:cover}.portfolio .hero figure{border-radius:3px;aspect-ratio:1.06}.business .hero figure{border-radius:40% 40% 14px 14px}.panel{padding:clamp(25px,5vw,53px) 0;border-top:1px solid #8885}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.art-crop{aspect-ratio:1;overflow:hidden;border-radius:10px}.art-crop svg,.art-crop img{display:block;width:100%;height:100%;object-fit:cover}.crop-1 svg,.crop-1 img{transform:scale(1.6);transform-origin:35% 48%}.crop-2 svg,.crop-2 img{transform:scale(2);transform-origin:65% 29%}.grid article{background:#ffffffa3;padding:17px;border-radius:12px;min-width:0}.grid small{font-family:monospace}.grid p{font-size:.87rem}.about p{font-size:1.08rem}.contact{padding-inline:20px;background:#ffffffa3;border-radius:14px}.contact p{margin-bottom:0}footer{display:flex;justify-content:space-between;gap:12px;padding-block:25px;font-size:.8rem} @media(max-width:680px){.hero,.portfolio .hero{grid-template-columns:1fr}.business .hero figure{order:0}.grid{grid-template-columns:1fr}.nav{align-items:flex-start}.hero figure{max-height:340px}h1{font-size:clamp(2.4rem,11vw,4rem)}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}'+studioStyle;}
export function render(s,preview=false,editing=preview){const p=normalize(s);return '<!doctype html><html lang="en" data-layout="'+p.layout+'" data-theme="'+p.theme+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="'+esc(p.textStyles.intro?.hidden?'':p.intro)+'"><title>'+esc(p.name)+'</title>'+(preview?'<style>'+stylesheet(p)+'</style>':'<link rel="stylesheet" href="styles.css"><script src="script.js" defer></script>')+'</head><body class="'+p.key+'">'+content(p,editing)+'</body></html>';}
export function files(s){return {"index.html":render(s),"styles.css":stylesheet(s),"script.js":"'use strict';\n// Native anchors work without JavaScript. Escape clears focus from a navigation link.\ndocument.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.activeElement?.closest('nav'))document.activeElement.blur();});\n","README.txt":"Open index.html directly, or upload these files together to a static host.\nReview your copy, contact details, and original image rights before sharing.\nThis export does not include a backend, form submission, or hosting.\n"};}
export function filename(s){return (normalize(s).name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,58)||"my-website")+".zip";}
