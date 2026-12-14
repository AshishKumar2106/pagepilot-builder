import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProject,render,normalize,files,whatsapp,filename,stylesheet,parseBackground} from '../dist/core.mjs';
import {zip,crc32} from '../dist/zip.mjs';
test('three starter layouts are distinct and produce a real document',()=>{const keys=['bakery','portfolio','business'];const result=keys.map(k=>render(createProject(k)));assert.equal(new Set(result).size,3);for(const [i,html] of result.entries()){assert.match(html,/<!doctype html>/);assert.ok(html.includes('class="'+keys[i]+'"'));assert.match(html,/name="viewport"/);}});
test('custom text and metadata are escaped in both output modes',()=>{const s={...createProject(),name:'" onload="alert(1)"',intro:'<script>danger()</script>'};for(const p of [true,false]){const h=render(s,p);assert.ok(!h.includes('<script>danger'));assert.ok(h.includes('&lt;script&gt;'));assert.ok(h.includes('&quot; onload=&quot;alert(1)&quot;'));}});
test('section order and visibility apply in preview and export',()=>{const s=createProject();s.sections=['contact','gallery','offers','about'];s.hidden=['offers'];for(const p of [true,false]){const h=render(s,p);assert.doesNotMatch(h,/id="offers"/);assert.ok(h.indexOf('id="contact"')<h.indexOf('id="gallery"'));}});
test('WhatsApp links require an international number and never accept URLs',()=>{assert.equal(whatsapp('+91 98765-43210'),'https://wa.me/919876543210');assert.equal(whatsapp('https://bad.example/'),'');assert.equal(whatsapp('0123421342'),'');assert.doesNotMatch(render(createProject()),/https:\/\/wa.me/);});
test('upload accepts only bounded raster data and identifier whitelist',()=>{const p=createProject();assert.equal(normalize({...p,picture:'data:image/svg+xml;base64,QQ=='}).picture,'');assert.equal(normalize({...p,picture:'data:image/png;base64,QQ=='}).picture,'data:image/png;base64,QQ==');assert.equal(normalize({key:'constructor'}).key,'bakery');assert.equal(normalize({sections:['bad','offers','offers']}).sections.length,4);});
test('preview CSS is embedded and download references its real files',()=>{const p=createProject('portfolio','Studio जय');const h=files(p);assert.match(render(p,true),/<style>:/);assert.match(h['index.html'],/href="styles.css"/);assert.match(h['index.html'],/src="script.js"/);assert.match(h['index.html'],/Studio जय/);assert.equal(filename(p),'studio.zip');assert.match(stylesheet({...p,accent:'#ffffff'}),/--button:#000000/);});
test('ZIP known checksum, directory count and traversal rejection',()=>{assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);const x=zip(files(createProject()));const d=new DataView(x.buffer);assert.equal(d.getUint32(0,true),0x04034b50);assert.equal(d.getUint32(x.length-22,true),0x06054b50);assert.equal(d.getUint16(x.length-12,true),4);assert.throws(()=>zip({'../oops':'x'}));});
test('starter layouts and palettes survive normalization and reach exports',()=>{
 const p=normalize({...createProject("portfolio"),layout:"editorial",font:"mono",theme:"ink",accent:"#e9d59e"});
 const h=render(p);assert.match(h,/data-layout="editorial" data-theme="ink"/);
 assert.match(stylesheet(p),/--bg:#161719;--ink:#faf6ee;--accent:#e9d59e/);
 assert.match(stylesheet(p),/ui-monospace/);assert.match(h,/data:image\/webp;base64,/);
 assert.equal(normalize({...p,layout:'bad"',theme:"constructor"}).layout,"centered");
});
test('optional blocks reorder, hide, escape content, and preserve FAQ disclosure',()=>{
 const p={...createProject(),sections:["faq","offers","process","contact"],blocks:{faq:{heading:"<great>",items:[["Custom?","Yes"]]},process:{}},hidden:["offers"]};
 const h=files(p)["index.html"];assert.match(h,/&lt;great&gt;/);assert.match(h,/<details><summary>Custom\?<\/summary>/);assert.doesNotMatch(h,/id="offers"/);
 assert.ok(h.indexOf('id="faq"')<h.indexOf('id="process"'));assert.doesNotMatch(render({...p,blocks:{}}),/id="faq"/);
});
test('only editable previews get editor attributes, and contact data is validated',()=>{
 const p={...createProject(),email:"orders@example.test"};
 assert.match(render(p,true),/data-edit="tagline"/);assert.doesNotMatch(render(p,true,false),/data-edit="tagline"/);
 assert.doesNotMatch(render(p),/data-edit="tagline"/);
 assert.match(render(p),/mailto:orders%40example.test/);
 assert.doesNotMatch(render({...p,email:"javascript:alert(1)"}),/mailto:/);
});
test("gallery photos stay slot-specific and cannot inject active image formats",()=>{
 const p={...createProject(),galleryPhotos:["data:image/png;base64,QQ==","data:image/svg+xml;base64,QQ==","data:image/webp;base64,Qg=="]};
 assert.deepEqual(normalize(p).galleryPhotos,["data:image/png;base64,QQ==","","data:image/webp;base64,Qg=="]);
 assert.match(render(p),/crop-2 original-crop/);
});
test('per-element text styles export safely and do not alter another block',()=>{
 const p={...createProject(),textStyles:{tagline:{size:83,align:"right",x:48,y:-16},intro:{align:"url(unsafe)"},bogus:{size:88}}};
 const h=render(p);assert.match(h,/<h1 data-custom-text style="--text-size:83px;text-align:right;--shift-x:48px;--shift-y:-16px"/);
 assert.doesNotMatch(h,/url\(unsafe\)|data-edit|bogus/);assert.doesNotMatch(h,/<p data-custom-text/);
 assert.equal(normalize(p).textStyles.intro,undefined);assert.equal(normalize(p).textStyles.bogus,undefined);
});
test('hidden text is editable and restorable in the app, absent from export',()=>{
 const p={...createProject(),tagline:"REMOVABLE HEADLINE",intro:"REMOVABLE INTRO",textStyles:{tagline:{hidden:true},intro:{hidden:true}}};
 assert.match(render(p,true),/data-edit="tagline"[^>]*data-text-hidden="true">REMOVABLE HEADLINE/);
 for(const h of [render(p,true,false),files(p)["index.html"]])assert.doesNotMatch(h,/REMOVABLE HEADLINE|REMOVABLE INTRO/);
 assert.match(render({...p,textStyles:{tagline:{hidden:false}}}),/REMOVABLE HEADLINE/);
});
test('extreme sizes and offsets are clamped and resize styles adapt to narrow viewports',()=>{
 const p={...createProject(),textStyles:{tagline:{size:400,x:8000,y:-900},about:{size:"50; bad",x:"10px"}}};
 assert.deepEqual(normalize(p).textStyles.tagline,{size:132,x:900,y:-600,align:"",hidden:false});
 assert.equal(normalize(p).textStyles.about,undefined);
 assert.match(stylesheet(p),/max-width:680px\)\{\s*\[data-custom-text\],\[data-edit\]\{--move-factor:\.52;--font-factor:\.78/);
});
test('custom page background is validated, independent of theme, and shared by preview and ZIP',()=>{
 assert.equal(parseBackground('   #0Ab '),'#00aabb');
 assert.equal(parseBackground('000008; color:red'),'');
 const p={...createProject("bakery"),background:"#000008"};
 assert.match(render(p,true),/--bg:#000008;--ink:#ffffff;--accent:#9b401f/);
 assert.match(files(p)["styles.css"],/--bg:#000008;--ink:#ffffff/);
 assert.match(stylesheet({...p,theme:"orchid"}),/--bg:#000008/);
 assert.match(stylesheet({...p,background:""}),/--bg:#fff5e6;--ink:#392118/);
 assert.match(stylesheet({...p,background:"invalid"}),/--bg:#fff5e6/);
});
