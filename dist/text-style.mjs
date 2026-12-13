export const textSlots={
 name:"Header brand",label:"Hero label",tagline:"Hero headline",intro:"Hero description",heroPrimary:"Main button",cta:"Contact button",
 offerHeading:"Offers heading",aboutHeading:"About heading",about:"About text",galleryHeading:"Gallery heading",contactHeading:"Contact heading",contactIntro:"Contact note",
};
const pattern=/^(?:items\.[0-2]\.[01]|blocks\.(?:faq|process|banner)\.(?:heading|items\.[0-2]\.[01]))$/;
export const validTextSlot=k=>typeof k==="string"&&(Object.hasOwn(textSlots,k)||pattern.test(k));
function num(value,min,max,fallback=0){return typeof value==="number"&&Number.isFinite(value)?Math.round(Math.max(min,Math.min(max,value))):fallback;}
export function textStyle(s){return {
 size:s?.size==null?null:num(s.size,10,132,null),
 align:["left","center","right"].includes(s?.align)?s.align:"",
 x:num(s?.x,-900,900),y:num(s?.y,-600,600),hidden:s?.hidden===true
};}
export function normalizeTextStyles(src){const result={};if(!src||typeof src!=="object")return result;for(const [key,style] of Object.entries(src))if(validTextSlot(key)){const n=textStyle(style);if(n.size||n.align||n.x||n.y||n.hidden)result[key]=n;}return result;}
export function textStyleCSS(source){const s=textStyle(source);return [
 s.size!=null?"--text-size:"+s.size+"px":null, s.align?"text-align:"+s.align:null,
 s.x?"--shift-x:"+s.x+"px":null,s.y?"--shift-y:"+s.y+"px":null
].filter(Boolean).join(";");}
