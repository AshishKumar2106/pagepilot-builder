import {createProject,normalize,render,files,filename,templates,sectionNames,whatsapp} from "./core.mjs";
import {zip} from "./zip.mjs";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], storeKey="pagepilot-project-v1";
let state=createProject(), chosen="bakery", paintTimer, statusTimer, saveFailed=false;
try{const raw=localStorage.getItem(storeKey);if(raw)state=normalize(JSON.parse(raw));}catch{}
chosen=state.key;
function notify(text){const element=$("#status");element.textContent=text;clearTimeout(statusTimer);statusTimer=setTimeout(()=>element.textContent="",4500);}
function finish(){clearTimeout(paintTimer);try{localStorage.setItem(storeKey,JSON.stringify(state));saveFailed=false;}catch{if(!saveFailed)notify("Browser storage is full or disabled. Download the ZIP to keep this version.");saveFailed=true;} draw();}
function queue(){clearTimeout(paintTimer);paintTimer=setTimeout(finish,180);}
function draw(){
 $("#preview").srcdoc=render(state,true);
 $("#draftName").textContent=state.name.trim()||templates[state.key].name;
 $("#removePhoto").hidden=!state.picture;
 $("#phoneHelp").textContent=state.phone.trim()&&!whatsapp(state.phone)?"Enter a country code and 8–15 digits. No WhatsApp link is exported until valid.":"Optional. Include country code; don't start with a local zero.";
}
function field(labelText,value,onInput){
 const label=document.createElement("label"),input=document.createElement("input");
 label.textContent=labelText;input.value=value;input.maxLength=labelText.includes("description")?220:96;
 input.addEventListener("input",()=>{onInput(input.value);queue();});label.append(input);return label;
}
function rebuildItems(){const box=$("#items");box.replaceChildren();
 state.items.forEach(([title,copy],i)=>{const d=document.createElement("div");d.className="item";d.append(field("Item "+(i+1)+" title",title,v=>state.items[i][0]=v),field("Item "+(i+1)+" description",copy,v=>state.items[i][1]=v));box.append(d);});}
function rebuildSections(){const box=$("#sections");box.replaceChildren();
 state.sections.forEach((k,i)=>{const row=document.createElement("div"),l=document.createElement("label"),input=document.createElement("input");row.className="section-row";input.type="checkbox";input.checked=!state.hidden.includes(k);l.append(input,sectionNames[k]);row.append(l);
 input.onchange=()=>{state.hidden=input.checked?state.hidden.filter(v=>v!==k):[...state.hidden,k];finish();};
 for(const step of [-1,1]){const b=document.createElement("button"),j=i+step;b.type="button";b.textContent=step<0?"↑":"↓";b.setAttribute("aria-label","Move "+sectionNames[k]+" "+(step<0?"up":"down"));b.disabled=j<0||j>=state.sections.length;
 b.onclick=()=>{[state.sections[i],state.sections[j]]=[state.sections[j],state.sections[i]];rebuildSections();finish();box.querySelectorAll(".section-row")[j]?.querySelector("input")?.focus();};row.append(b);}box.append(row);});}
function setup(){all("[data-field]").forEach(i=>i.value=state[i.dataset.field]);all("[data-template]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.template===chosen)));rebuildItems();rebuildSections();draw();}
all("[data-field]").forEach(i=>i.addEventListener("input",()=>{state[i.dataset.field]=i.value;queue();}));
all("[data-template]").forEach(b=>b.onclick=()=>{chosen=b.dataset.template;all("[data-template]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#newName").placeholder="e.g. "+templates[chosen].name;});
$("#generateForm").addEventListener("submit",e=>{e.preventDefault();state=createProject(chosen,$("#newName").value);setup();finish();if(!saveFailed)notify("Website generated. Edit the details or download it.");});
$("#photo").addEventListener("change",async e=>{const f=e.target.files?.[0];e.target.value="";if(!f)return;
 if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>2500000){notify("Choose PNG, JPEG or WebP under 2.5 MB.");return;}
 const target=state,reader=new FileReader();reader.onload=()=>{if(state!==target)return;const p=normalize({...state,picture:reader.result});if(!p.picture){notify("Could not use that image.");return;}state.picture=p.picture;finish();};reader.onerror=()=>notify("Could not read that image.");reader.readAsDataURL(f);
});
$("#removePhoto").onclick=()=>{state.picture="";finish();};
for(const [id,phone] of [["wide",false],["narrow",true]])$("#"+id).onclick=()=>{$("#canvas").classList.toggle("phone",phone);$("#wide").setAttribute("aria-pressed",String(!phone));$("#narrow").setAttribute("aria-pressed",String(phone));};
$("#download").onclick=()=>{if(state.phone.trim()&&!whatsapp(state.phone)){notify("Fix or clear the WhatsApp number before downloading.");return;}const bytes=zip(files(state)),url=URL.createObjectURL(new Blob([bytes],{type:"application/zip"})),a=document.createElement("a");a.href=url;a.download=filename(state);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);notify("Website ZIP downloaded. Extract it and open index.html.");};
setup();
