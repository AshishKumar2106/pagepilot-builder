import {textStyle,textStyleCSS,textSlots,validTextSlot} from "./text-style.mjs";
import {createProject,normalize,render,files,filename,templates,blockNames,blockLibrary,themes,whatsapp,mail,pageColors,parseBackground} from "./core.mjs";
import {zip} from "./zip.mjs";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], storeKey="pagepilot-project-v1";
let state=createProject(), chosen, timer, noticeTimer, saveFailed=false, beforeInput=null, scrollY=0, reviewing=false, dragKey="";
let undo=[],redo=[],selectedText="",inspectorText="",positionHandle=null,highlight=null;
try{const raw=localStorage.getItem(storeKey);if(raw)state=normalize(JSON.parse(raw));}catch{}
chosen=state.key;
function notify(message){$("#status").textContent=message;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$("#status").textContent="",4600);}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state));saveFailed=false;}catch{saveFailed=true;}$("#saveState").textContent=saveFailed?"Not saved. Export to keep it.":"Saved on this device";}
function remember(previous){if(JSON.stringify(previous)===JSON.stringify(state))return;undo.push(previous);if(undo.length>24)undo.shift();redo=[];}
function historyControls(){$("#undo").disabled=!undo.length;$("#redo").disabled=!redo.length;}
function draw(reset=false){
 const frame=$("#preview");
 scrollY=reset?0:frame.contentWindow?.scrollY||0;
 frame.srcdoc=render(state,true,!reviewing);
 const bg=pageColors(state).bg;
 $("#backgroundColor").value=bg;
 $("#backgroundHex").value=bg.toUpperCase();
 $("#resetBackground").disabled=!state.background;
 $("#draftName").textContent=state.name.trim()||templates[state.key].name;
 $("#removePhoto").hidden=!state.picture;
 $("#contactHelp").textContent=state.email&&!mail(state.email)?"Enter a valid email address.":state.phone.trim()&&!whatsapp(state.phone)?"Enter an international WhatsApp number.":"Optional. Add an email or an international WhatsApp number.";
}
function finishInput(){if(!beforeInput)return;clearTimeout(timer);remember(beforeInput);beforeInput=null;save();historyControls();draw();}
function update(input){beforeInput??=structuredClone(state);set(input.dataset.field,input.value);clearTimeout(timer);timer=setTimeout(finishInput,260);}
function change(fn,{reset=false,rebuild=true}={}){finishInput();const old=structuredClone(state);fn();state=normalize(state);remember(old);if(rebuild)setup();historyControls();save();draw(reset);}
function get(path){return path.split(".").reduce((obj,key)=>obj?.[key],state);}
function set(path,value){const keys=path.split("."),last=keys.pop();const target=keys.reduce((obj,key)=>obj?.[key],state);if(target&&Object.hasOwn(target,last))target[last]=value;}
function tab(name){if(name==="text"&&reviewing){$("#view").click();}if(name==="design"||name==="sections")setup();all("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===name)));all("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==name);}
all("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function field(labelText,path,limit){const label=document.createElement("label"),input=document.createElement("input");label.textContent=labelText;input.value=get(path)||"";input.dataset.field=path;input.maxLength=limit;input.oninput=()=>update(input);label.append(input);return label;}
function button(label,onClick){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=onClick;return b;}
function rebuildItems(){const box=$("#items");box.replaceChildren();state.items.forEach((_,i)=>{const d=document.createElement("div");d.className="item";d.append(field("Item "+(i+1)+" title","items."+i+".0",96),field("Item "+(i+1)+" description","items."+i+".1",220));box.append(d);});}
function move(from,to,focus=false){if(from===to||!state.sections.includes(from)||!state.sections.includes(to))return;change(()=>{const i=state.sections.indexOf(from),j=state.sections.indexOf(to);state.sections.splice(i,1);state.sections.splice(j,0,from);});if(focus)$("#sections").querySelector('[data-key="'+from+'"] input')?.focus();}
function rebuildSections(){const box=$("#sections");box.replaceChildren();
 state.sections.forEach((key,i)=>{
  const row=document.createElement("div"),l=document.createElement("label"),input=document.createElement("input"),grip=document.createElement("span");
  row.className="section-row";row.dataset.key=key;grip.className="grip";grip.textContent="⠿";grip.draggable=true;grip.setAttribute("aria-hidden","true");
  grip.ondragstart=e=>{dragKey=key;e.dataTransfer.setData("text/plain",key);e.dataTransfer.effectAllowed="move";row.classList.add("is-drag");};
  grip.ondragend=()=>{dragKey="";all(".section-row").forEach(r=>r.classList.remove("is-drag","is-target"));};
  row.ondragover=e=>{if(dragKey&&dragKey!==key){e.preventDefault();e.dataTransfer.dropEffect="move";row.classList.add("is-target");}};
  row.ondragleave=()=>row.classList.remove("is-target");
  row.ondrop=e=>{if(dragKey){e.preventDefault();const from=dragKey;dragKey="";move(from,key);}};
  input.type="checkbox";input.checked=!state.hidden.includes(key);
  input.onchange=()=>change(()=>{state.hidden=input.checked?state.hidden.filter(k=>k!==key):[...state.hidden,key];},{rebuild:false});
  l.append(input,blockNames[key]);row.append(grip,l);
  for(const [step,label] of [[-1,"Up"],[1,"Down"]]){const other=state.sections[i+step],b=button(label,()=>move(key,other,true));b.setAttribute("aria-label","Move "+blockNames[key]+" "+label.toLowerCase());b.disabled=!other;row.append(b);}
  if(Object.hasOwn(blockLibrary,key)){const remove=button("×",()=>change(()=>{delete state.blocks[key];state.sections=state.sections.filter(k=>k!==key);}));remove.setAttribute("aria-label","Remove "+blockNames[key]);row.append(remove);}
  box.append(row);
 });
 const blocks=$("#blocks");blocks.replaceChildren();for(const key of Object.keys(blockLibrary)){const b=button(blockNames[key],()=>{change(()=>{state.blocks[key]=structuredClone(blockLibrary[key]);const i=state.sections.indexOf("contact");state.sections.splice(i<0?state.sections.length:i,0,key);});notify(blockNames[key]+" added. Click its text to edit.");});b.disabled=Object.hasOwn(state.blocks,key);blocks.append(b);}
}
async function picture(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>10000000)throw Error("Choose PNG, JPEG or WebP under 10 MB.");const pic=await createImageBitmap(file);try{const ratio=Math.min(1,1280/Math.max(pic.width,pic.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(pic.width*ratio));canvas.height=Math.max(1,Math.round(pic.height*ratio));canvas.getContext("2d").drawImage(pic,0,0,canvas.width,canvas.height);return canvas.toDataURL("image/webp",.82);}finally{pic.close();}}
async function addImage(file,key){if(!file)return;const from=state;try{const data=await picture(file);if(state===from)change(()=>set(key,data));}catch(e){notify(e.message||"Could not open that image.");}}
function rebuildGallery(){const root=$("#galleryFields");root.replaceChildren();for(let i=0;i<3;i++){const block=document.createElement("div"),label=document.createElement("label"),input=document.createElement("input");block.className="image-row";label.textContent="Gallery image "+(i+1);input.type="file";input.accept="image/png,image/jpeg,image/webp";input.onchange=()=>addImage(input.files?.[0],"galleryPhotos."+i);label.append(input);block.append(label);if(state.galleryPhotos[i])block.append(button("Remove image",()=>change(()=>state.galleryPhotos[i]="")));root.append(block);}}
function setup(){all("[data-field]").forEach(i=>i.value=get(i.dataset.field)||"");$("#theme").value=state.theme;all("[data-template]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.template===chosen)));$("#newName").placeholder="e.g. "+templates[chosen].name;rebuildItems();rebuildSections();rebuildGallery();historyControls();}
all("[data-field]").forEach(i=>i.oninput=()=>update(i));
all("[data-template]").forEach(b=>b.onclick=()=>{chosen=b.dataset.template;all("[data-template]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#newName").placeholder="e.g. "+templates[chosen].name;});
function setBackground(color){if(color===state.background)return;change(()=>state.background=color,{rebuild:false});}
$("#backgroundColor").onchange=e=>setBackground(parseBackground(e.target.value));
$("#backgroundHex").onchange=e=>{
 const hex=parseBackground(e.target.value);
 if(hex){setBackground(hex);e.target.value=hex.toUpperCase();}
 else{e.target.value=pageColors(state).bg.toUpperCase();notify("Enter a hex color like #253452.");}
};
$("#backgroundHex").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();e.target.blur();}};
$("#resetBackground").onclick=()=>setBackground("");
$("#theme").onchange=e=>change(()=>{const k=e.target.value;state.theme=k;state.accent=(themes[k]||templates[state.key]).accent;});
$("#generateForm").onsubmit=e=>{e.preventDefault();selectedText="";change(()=>state=createProject(chosen,$("#newName").value),{reset:true});tab("design");notify("Website generated. Click a headline to edit it.");};
$("#photo").onchange=e=>{const f=e.target.files?.[0];e.target.value="";addImage(f,"picture");};
$("#removePhoto").onclick=()=>change(()=>state.picture="");
for(const [id,phone] of [["wide",false],["narrow",true]])$("#"+id).onclick=()=>{$("#canvas").classList.toggle("phone",phone);$("#wide").setAttribute("aria-pressed",String(!phone));$("#narrow").setAttribute("aria-pressed",String(phone));};
$("#view").onclick=()=>{finishInput();reviewing=!reviewing;$("#view").setAttribute("aria-pressed",String(reviewing));$("#view").textContent=reviewing?"Back to editor":"Preview";$("#hint").textContent=reviewing?"Preview mode. Page navigation and FAQ controls work here.":"Tap text for controls. Double-click to type; drag Move to reposition.";$("#jumpText").hidden=reviewing||!selectedText;draw();};
function travel(from,to){finishInput();if(!from.length)return;to.push(structuredClone(state));state=from.pop();chosen=state.key;setup();save();draw();}
$("#undo").onclick=()=>{finishInput();travel(undo,redo);};$("#redo").onclick=()=>{finishInput();travel(redo,undo);};
function slotLabel(key){
 if(Object.hasOwn(textSlots,key))return textSlots[key];
 const parts=key.split(".");
 if(parts[0]==="items")return "Offer "+(Number(parts[1])+1)+" "+(parts[2]==="0"?"title":"description");
 const name=blockNames[parts[1]];
 return parts.at(-1)==="heading"?name+" heading":name+" "+(Number(parts.at(-2))+1)+" "+(parts.at(-1)==="0"?"title":"text");
}
function canvasDoc(){return $("#preview").contentDocument;}
function slotElement(key=selectedText){const doc=canvasDoc();return validTextSlot(key)&&doc?doc.querySelector('[data-edit="'+key+'"]'):null;}
function editTextValues(key,value){const limit=key==="name"?90:key==="tagline"?120:key==="intro"?280:360;set(key,value.slice(0,limit));}
function elementCss(el,style){
 const css=textStyleCSS(style);
 if(css){el.setAttribute("data-custom-text","");el.setAttribute("style",css);}
 else{el.removeAttribute("data-custom-text");el.removeAttribute("style");}
}
function refreshText(){
 const doc=canvasDoc(), slots=doc?[...doc.querySelectorAll("[data-edit]")].filter(el=>validTextSlot(el.dataset.edit)):[];
 const select=$("#textSlot");
 select.replaceChildren(new Option("Choose text…",""),...slots.map(el=>new Option(slotLabel(el.dataset.edit)+(state.textStyles[el.dataset.edit]?.hidden?" (hidden)":""),el.dataset.edit)));
 let el=slotElement();if(!el&&!reviewing)selectedText="";
 select.value=selectedText;
 $("#textControls").hidden=!el||reviewing;
 $("#jumpText").hidden=!el||reviewing;
 if(!el||reviewing)return;
 const settings=textStyle(state.textStyles[selectedText]),view=doc.defaultView;
 const cs=view.getComputedStyle(el),factor=parseFloat(cs.getPropertyValue("--font-factor"))||1;
 const size=settings.size??Math.round(parseFloat(cs.fontSize)/factor);
 $("#textValue").value=el.textContent;
 inspectorText=el.textContent;
 $("#fontRange").value=String(size);$("#fontNumber").value=String(size);
 $("#fontAuto").disabled=settings.size==null;
 $("#textX").value=String(settings.x);$("#textY").value=String(settings.y);
 all("[data-align]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.align===settings.align)));
 $("#removeText").textContent=settings.hidden?"Show text":"Hide text";
}
function setStyle(updates){if(!validTextSlot(selectedText))return;const key=selectedText;change(()=>state.textStyles[key]={...textStyle(state.textStyles[key]),...updates},{rebuild:false});}
function makeHandle(doc){
 const handle=doc.createElement("button");
 handle.type="button";handle.textContent="✥ Move";handle.setAttribute("aria-label","Drag selected text");handle.hidden=true;
 Object.assign(handle.style,{position:"fixed",zIndex:"100",border:"0",borderRadius:"5px",padding:"5px 8px",minHeight:"32px",background:"#5135cb",color:"white",boxShadow:"0 2px 6px #170f3666",font:"700 13px system-ui",cursor:"grab",touchAction:"none",userSelect:"none",pointerEvents:"auto"});
 doc.body.append(handle);
 let drag=null;
 handle.addEventListener("pointerdown",e=>{
  const el=slotElement();if(!el||e.button!==0||el.isContentEditable)return;
  e.preventDefault();handle.setPointerCapture(e.pointerId);
  const start=textStyle(state.textStyles[selectedText]);
  const scale=parseFloat(doc.defaultView.getComputedStyle(el).getPropertyValue("--move-factor"))||1;
  drag={key:selectedText,el,start,scale,sx:e.clientX,sy:e.clientY,last:start}; handle.style.cursor="grabbing";
 });
 handle.addEventListener("pointermove",e=>{
  if(!drag)return;
  const {el,start,scale,sx,sy}=drag;
  drag.last=textStyle({...start,x:start.x+(e.clientX-sx)/scale,y:start.y+(e.clientY-sy)/scale});
  elementCss(el,drag.last);$("#textX").value=String(drag.last.x);$("#textY").value=String(drag.last.y);
  placeHandle();
 });
 handle.addEventListener("pointerup",()=>{
  if(!drag)return;const d=drag;drag=null;handle.style.cursor="grab";
  if(d.last.x!==d.start.x||d.last.y!==d.start.y)setStyle({x:d.last.x,y:d.last.y});
 });
 handle.addEventListener("pointercancel",()=>{if(!drag)return;elementCss(drag.el,drag.start);drag=null;handle.style.cursor="grab";refreshText();placeHandle();});
 return handle;
}
function placeHandle(){
 const handle=positionHandle,el=highlight;if(!handle?.isConnected||!el?.isConnected)return;
 const root=handle.ownerDocument.documentElement,r=el.getBoundingClientRect();
 handle.hidden=r.bottom<0||r.top>root.clientHeight||r.right<0||r.left>root.clientWidth||el.isContentEditable;
 if(!handle.hidden){handle.style.left=Math.max(5,Math.min(root.clientWidth-82,r.left))+"px";handle.style.top=Math.max(5,Math.min(root.clientHeight-37,r.top-39))+"px";}
}
function selectText(el,open=true){
 if(highlight?.isConnected)highlight.removeAttribute("data-selected");
 highlight=el;selectedText=el.dataset.edit;el.setAttribute("data-selected","");
 if(positionHandle?.isConnected){positionHandle.hidden=false;placeHandle();}
 if(open)tab("text");refreshText();
}
$("#textSlot").onchange=e=>{const el=slotElement(e.target.value);if(el){el.scrollIntoView({block:"center",behavior:"instant"});selectText(el,false);}else{highlight?.removeAttribute("data-selected");highlight=null;selectedText="";if(positionHandle)positionHandle.hidden=true;refreshText();}};
$("#textValue").onchange=e=>{const key=selectedText,v=e.target.value.trim();if(validTextSlot(key)&&v!==inspectorText)change(()=>{if(v)editTextValues(key,v);state.textStyles[key]={...textStyle(state.textStyles[key]),hidden:!v};},{rebuild:false});};
$("#fontRange").oninput=e=>{$("#fontNumber").value=e.target.value;const el=slotElement();if(el){elementCss(el,{...textStyle(state.textStyles[selectedText]),size:Number(e.target.value)});placeHandle();}};
$("#fontRange").onchange=e=>setStyle({size:Number(e.target.value)});
$("#fontNumber").onchange=e=>setStyle({size:e.target.value===""?null:Number(e.target.value)});
$("#fontAuto").onclick=()=>setStyle({size:null});
all("[data-align]").forEach(b=>b.onclick=()=>setStyle({align:b.dataset.align}));
$("#textX").onchange=e=>setStyle({x:Number(e.target.value)});
$("#textY").onchange=e=>setStyle({y:Number(e.target.value)});
all("[data-nudge]").forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.nudge.split(",").map(Number),s=textStyle(state.textStyles[selectedText]);setStyle({x:s.x+x,y:s.y+y});});
$("#removeText").onclick=()=>setStyle({hidden:!state.textStyles[selectedText]?.hidden});
$("#resetText").onclick=()=>setStyle({size:null,align:"",x:0,y:0});
$("#jumpText").onclick=()=>{tab("text");$("#textSlot").scrollIntoView({block:"center"});};
$("#preview").addEventListener("load",()=>{
 const frame=$("#preview"),doc=frame.contentDocument;
 if(!doc?.body)return;
 frame.contentWindow.scrollTo({top:scrollY,behavior:"instant"});
 positionHandle=reviewing?null:makeHandle(doc);highlight=null;
 const current=slotElement();if(current)selectText(current,false);else refreshText();
 doc.addEventListener("scroll",placeHandle,{passive:true});frame.contentWindow.addEventListener("resize",placeHandle,{passive:true});
 let active=null;
 function openEdit(el){
  if(active===el)return;selectText(el);
  const before=el.textContent;active=el;el.contentEditable="plaintext-only";el.focus();placeHandle();
  const range=doc.createRange();range.selectNodeContents(el);const sel=frame.contentWindow.getSelection();sel.removeAllRanges();sel.addRange(range);
  const handleKey=e=>{if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();if(e.key==="Escape")el.textContent=before;el.blur();}};
  el.addEventListener("keydown",handleKey);
  el.addEventListener("blur",()=>{const value=el.textContent.trim(),key=el.dataset.edit;active=null;el.removeAttribute("contenteditable");el.removeEventListener("keydown",handleKey);if(value!==before){change(()=>{if(value)editTextValues(key,value);state.textStyles[key]={...textStyle(state.textStyles[key]),hidden:!value};},{rebuild:false});}else placeHandle();},{once:true});
 }
 doc.addEventListener("click",e=>{
  const editable=e.target.closest("[data-edit]");
  if(editable&&!reviewing){e.preventDefault();if(active!==editable)selectText(editable);return;}
  const a=e.target.closest("a[href]");if(!a)return;e.preventDefault();const ref=a.getAttribute("href");
  if(ref.startsWith("#"))doc.getElementById(ref.slice(1))?.scrollIntoView({behavior:"instant"});
  else if(reviewing)notify("External contact links work in the exported website.");
 });
 doc.addEventListener("dblclick",e=>{const el=e.target.closest("[data-edit]");if(el&&!reviewing){e.preventDefault();openEdit(el);}});
 doc.addEventListener("keydown",e=>{const editable=e.target.closest("[data-edit]");if(e.key==="Enter"&&editable&&!reviewing&&active!==editable){e.preventDefault();openEdit(editable);}});
});
$("#download").onclick=()=>{finishInput();if(state.phone.trim()&&!whatsapp(state.phone)||state.email&&!mail(state.email)){tab("design");notify("Fix or clear invalid contact details before exporting.");return;}const url=URL.createObjectURL(new Blob([zip(files(state))],{type:"application/zip"})),a=document.createElement("a");a.href=url;a.download=filename(state);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);notify("Website ZIP downloaded. Extract it and open index.html.");};
setup();save();draw();
