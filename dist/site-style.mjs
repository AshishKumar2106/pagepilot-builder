export const studioStyle=`
body{font-family:system-ui,sans-serif;line-height:1.6}
.nav,main,footer{max-width:1320px;padding-inline:clamp(20px,5.4vw,76px)}
.nav{min-height:76px;border-color:color-mix(in srgb,var(--ink) 15%,transparent)}
.nav .logo{font-family:var(--heading);font-size:1.25rem;letter-spacing:-.045em;line-height:1.2}
.nav nav a{text-decoration:none;font-weight:650;font-size:.86rem}
.nav nav a:hover{text-decoration:underline}
.hero{min-height:min(70svh,650px);padding-block:clamp(34px,7vw,98px);grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.hero h1{font-size:clamp(2.8rem,7.5vw,7.15rem);line-height:.94;letter-spacing:-.065em;font-weight:750;margin-block:.22em .23em}
.hero p{opacity:.8;font-size:clamp(1.04rem,1.6vw,1.22rem);margin-block:0 20px}
.hero figure,.business .hero figure,.portfolio .hero figure{margin:0;order:0;aspect-ratio:1.1;border-radius:8px;position:relative;background:color-mix(in srgb,var(--ink) 8%,var(--bg))}
.hero .cover-art{display:block;width:100%;height:100%}
.hero .cover-art svg{height:100%;object-fit:cover}
.bakery .hero figure{border-radius:48% 48% 6px 6px}
.portfolio .hero figure{border-radius:1px}
.button{border-radius:100px;padding:12px 20px;font-size:.88rem;line-height:1.3;max-width:100%;margin-right:6px;text-wrap:balance}
.button.secondary{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 35%,transparent)}
.label{letter-spacing:.18em}
.panel{padding-block:clamp(45px,7vw,104px);border-color:color-mix(in srgb,var(--ink) 15%,transparent)}
.panel h2{font-size:clamp(2.25rem,5.5vw,4.6rem);font-weight:700}
.grid{gap:14px}
.grid article{background:color-mix(in srgb,var(--ink) 5%,var(--bg));border:1px solid color-mix(in srgb,var(--ink) 14%,transparent);padding:clamp(16px,3.2vw,30px);border-radius:8px}
.grid small{font-size:.76rem;opacity:.65}
.grid h3{margin-block:1.25em .35em;font-size:clamp(1.25rem,2.4vw,1.85rem)}
.grid p{font-size:1rem;margin:0;opacity:.8}
.about{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center}.about h2,.about p{margin-bottom:0}.about p{font-size:clamp(1.15rem,2.1vw,1.6rem);line-height:1.45}
.gallery{gap:clamp(8px,2vw,20px)}.art-crop{border-radius:4px}.art-crop.original-crop img{transform:none}
.contact,.banner{padding-inline:clamp(18px,5vw,58px);background:color-mix(in srgb,var(--accent) 13%,var(--bg));border-radius:8px;margin-block:10px 36px}
.contact h2,.banner h2{margin-block:.12em .3em}
.answers{max-width:760px}.answers details{border-bottom:1px solid color-mix(in srgb,var(--ink) 25%,transparent);padding:14px 0}.answers summary{font-weight:700;cursor:pointer}
footer{padding-block:30px;border-top:1px solid color-mix(in srgb,var(--ink) 15%,transparent)}
[data-layout="centered"] .hero{display:flex;flex-direction:column;text-align:center;gap:34px}
[data-layout="centered"] .hero-copy{max-width:900px}
[data-layout="centered"] .hero p{margin-inline:auto}
[data-layout="centered"] .hero figure{width:100%;aspect-ratio:2.25}
[data-layout="editorial"] .hero{grid-template-columns:minmax(0,1.03fr) minmax(0,.97fr)}
[data-layout="editorial"] .hero figure{aspect-ratio:.9}
[data-edit]{cursor:text}[data-edit]:hover,[data-edit]:focus-visible,[data-edit][contenteditable]{outline:2px solid #7058f9;outline-offset:4px}
@media(max-width:680px){
 .nav{min-height:64px;gap:9px}.nav nav{column-gap:11px;row-gap:5px}.nav nav a{font-size:.8rem}
 .hero,[data-layout="editorial"] .hero{grid-template-columns:1fr;gap:22px;min-height:0}
 .hero h1{font-size:clamp(2.6rem,12vw,4.15rem)}
 .hero figure,.portfolio .hero figure,.business .hero figure,[data-layout="editorial"] .hero figure{aspect-ratio:1.25}
 [data-layout="centered"] .hero{gap:24px}[data-layout="centered"] .hero figure{aspect-ratio:1.3}
 .about{grid-template-columns:1fr;gap:6px}.gallery{grid-template-columns:repeat(2,minmax(0,1fr))}
 .panel{padding-block:40px}
}

/* Typography settings are shared by the canvas and the standalone site. */
body{overflow-x:clip}
[data-custom-text],[data-edit]{--move-factor:1;--font-factor:1}
[data-custom-text]{transform:translate(calc(var(--shift-x,0px)*var(--move-factor)),calc(var(--shift-y,0px)*var(--move-factor)))}
body [data-custom-text][style*="--text-size"]{font-size:calc(var(--text-size)*var(--font-factor));text-wrap:pretty}
[data-edit][data-text-hidden]{opacity:.48;text-decoration:line-through;text-decoration-style:dashed}
[data-edit][data-selected]{outline:2px solid #7058f9;outline-offset:4px}
[data-edit]:empty::before{content:"Empty text";color:#67598c;font:italic .88rem/1.3 system-ui,sans-serif}
@media(max-width:680px){
 [data-custom-text],[data-edit]{--move-factor:.52;--font-factor:.78}
 body [data-custom-text][style*="--text-size"]{font-size:max(10px,calc(var(--text-size)*var(--font-factor)))}
}
`;
