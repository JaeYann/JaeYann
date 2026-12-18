import {readFileSync,writeFileSync} from 'node:fs';

for(const theme of ['light','dark']){
 const dark=theme==='dark', name='github-contribution-grid-snake'+(dark?'-dark':'')+'.svg';
 const src=readFileSync('../dist/'+name,'utf8');
 const base=Number(src.match(/(\d+)ms/)[1]), original=Math.round(base*.74);
 const colors=dark?['#a5fff4','#22e6df','#38bdf8','#818cf8','#ad83ff']:['#006e78','#00a6a6','#1687ea','#5454db','#893de3'];
 let css='',fx='',tail='';
 const events=[], cells=[];
 for(const [,cls,x,y] of src.matchAll(/<rect class="c(?: (c\d+))?" x="([\d.]+)" y="([\d.]+)"/g)){
   if(!cls)cells.push(`<rect x="${x}" y="${y}" width="12" height="12" rx="2"/>`);
   else {
     const m=src.match(new RegExp('@keyframes '+cls+'\\{([\\d.]+)%'));
     if(!m)throw Error('Unexpected grid timing');
     events.push({x:+x+6,y:+y+6,at:Math.round(original*Number(m[1])/100)});
   }
 }
 events.sort((a,b)=>a.at-b.at);
 const finish=events.at(-1)?.at;
 const ms=finish==null?original:Math.max(2600,finish+1400);
 const start=ms-1040;
 console.log({finish,start,ms});
 const timed=src.replace(/([\d.]+)%/g,(_,n)=>Math.min(100,Number(n)*original/ms).toFixed(5)+'%');
 const pct=n=>(100*n/ms).toFixed(5)+'%';
 const palette=dark?['#ffae28','#fff286','#6ffff0','#ff66ba','#c1a1ff']:['#e46700','#ffad00','#007e92','#dd197e','#6535db'];
 const defs=`<metadata>Plasma explosion + Shooting stars + Pixel dissolve | https://github.com/patch-gg/pixelfx | ${readFileSync("LICENSE-PixelFX.txt","utf8")}</metadata><defs><clipPath id="window"><rect width="224" height="200"/></clipPath><image id="sheet" width="224" height="10200" href="data:image/png;base64,${readFileSync("plasma.png").toString("base64")}"/><clipPath id="grid">${cells.join('')}</clipPath>
 <radialGradient id="wake"><stop stop-color="${colors[1]}" stop-opacity=".65"/><stop offset=".52" stop-color="${colors[2]}" stop-opacity=".32"/><stop offset="1" stop-color="${colors[4]}" stop-opacity="0"/></radialGradient></defs>`;
 let waves='<g class="field" clip-path="url(#grid)"><circle class="s s0" cx="8" cy="8" r="92" style="fill:url(#wake)"/>';
 css+=`
 .c{rx:2px;ry:2px}
 .s,.chip{shape-rendering:crispEdges}
 .chip,.ring{opacity:0;animation-duration:${ms}ms;animation-iteration-count:infinite;animation-timing-function:linear}
 .ring{fill:none;animation-name:wave}
 @keyframes wave{0%{r:3px;opacity:.9}${pct(300)}{r:108px;opacity:.56}${pct(850)}{r:339px;opacity:.31}${pct(1750)}{r:760px;opacity:.17}${pct(2050)},100%{r:910px;opacity:0}}
 @media(prefers-reduced-motion:reduce){.s,.c,.u,.chip,.ring{animation:none!important}.field,.trail{display:none}}
 `;

 css+=`
 .plasma{animation:detonate ${ms}ms steps(51,end) infinite;image-rendering:pixelated}
 @keyframes detonate{0%{transform:translateY(0)}${pct(1280)},100%{transform:translateY(-10200px)}}
 @media(prefers-reduced-motion:reduce){.plasma{animation:none;display:none}}
 `;
 let prev=-999;
 for(const [k,{at,x,y}] of events.entries()){
   const big=at-prev>=330;
   if(big){
     prev=at;
     for(const [lag,w,c] of [[0,21,1],[68,27,2],[158,20,4]]){
       waves+=`<circle class="ring" cx="${x}" cy="${y}" stroke="${colors[c]}" stroke-width="${w}" style="animation-delay:${at+lag-ms}ms"/>`;
     }
   }

   const scale=big?.84:.38;
   fx+=`<g transform="translate(${x} ${y}) scale(${scale}) translate(-112 -100)" opacity="${big?1:.72}" clip-path="url(#window)"><use href="#sheet" class="plasma" style="animation-delay:${at-ms}ms"/></g>`;
 }
 waves+='</g>';

 const parts=[...src.matchAll(/<rect class="s s(\d+)"[^>]+\/>/g)];
 if(!parts.length)throw Error('Unexpected snake format');
 const last=parts.at(-1)[1];
 const gold=dark?'#ffdb58':'#c65900', ink=dark?'#08182d':'#063859';
 for(let i=12;i>=1;i--){
   const d=10-2*Math.floor((i-1)/3),offset=8-d/2;
   tail+='<g class="s s'+last+'" style="fill:'+colors[4]+';opacity:'+((13-i)*.071)+';animation-delay:-'+(ms-i*39)+'ms"><rect x="'+offset+'" y="'+offset+'" width="'+d+'" height="'+d+'"/><rect x="'+(i%2?0:15)+'" y="'+(i%3?17:-3)+'" width="2" height="2"/></g>';
 }
 const skyColors=dark?['#090f2e','#302467','#15618a','#ff8fbb']:['#928be1','#d0bafb','#ffd5cf','#fff3ca'];
 let scenery=`<defs>
 <linearGradient id="dusk" x2="0" y2="1">${skyColors.map((c,i)=>'<stop offset="'+[0,.45,.77,1][i]+'" stop-color="'+c+'"/>').join('')}</linearGradient>
 <radialGradient id="moonlight"><stop stop-color="#fff3bd" stop-opacity=".75"/><stop offset="1" stop-color="#ffb1de" stop-opacity="0"/></radialGradient>
 <image id="sky" width="320" height="14400" href="data:image/png;base64,${readFileSync('stars.png').toString('base64')}"/>
 <clipPath id="tile"><rect width="320" height="180"/></clipPath></defs>
 <rect x="-16" y="-32" width="880" height="192" rx="10" fill="url(#dusk)"/>
 <g transform="translate(703 -15)"><circle r="37" fill="url(#moonlight)"/><path fill="#fff7c1" d="M-4 -12H4V-10H8V-8H10V-4H12V4H10V8H8V10H4V12H-4V10H-8V8H-10V4H-12V-4H-10V-8H-8V-10H-4Z"/><path fill="#ffcead" d="M-10 4h5v3h4v3h5v2h-8v-2h-4V8h-2zM3 -7h4v3H3z"/></g>`;
 for(let i=0;i<3;i++)scenery+=`<g transform="translate(${-16+294*i} -32) scale(.91875 1.05)" clip-path="url(#tile)"><use class="meteor" href="#sky" style="animation-delay:-${i*3.24}s"/></g>`;
 let seed=376;
 const random=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 for(let i=0;i<17;i++)scenery+=`<path transform="translate(${10+i*50+random(22)} ${-25+random(18)})" fill="#fffbda" opacity=".85" d="M0 -4h1v3h3v1H1v3H0V0h-3v-1h3Z"/>`;
 for(let layer=0;layer<2;layer++){
   const fill=(dark?['#383578','#101735']:['#a084c7','#52478f'])[layer];
   for(let x=-16;x<864;){
     const w=Math.min(864-x,6+2*random(7)),y=layer?124+random(16):110+random(17);
     scenery+=`<path fill="${fill}" d="M${x} 148V${y}h${w}V148Z"/>`;
     if(w>10&&random(3)==1)scenery+=`<path fill="${fill}" d="M${x+2} ${y}v-4h3v-6h1v6h3v4z"/>`;
     for(let a=x+2;a<x+w-2;a+=4)for(let b=y+3;b<143;b+=5)if(random(5)<2)scenery+=`<rect x="${a}" y="${b}" width="2" height="2" fill="${['#ffd49c','#7aefff','#ff90d3'][random(3)]}" opacity="${layer?.86:.48}"/>`;
     x+=w;
   }
 }
 scenery+=`<rect x="-16" y="142" width="880" height="18" rx="6" fill="${dark?'#0b1029':'#494285'}"/><rect y="146" width="848" height="8" rx="3" fill="#ffffff28"/>`;
 css+=`
 @keyframes meteor{to{transform:translateY(-14400px)}}
 .meteor{animation:meteor 10s steps(80,end) infinite;image-rendering:pixelated}
 :root{--ce:${dark?'#111a3fa6':'#fff6ff88'}} .c{fill:${dark?'#111a3fa6':'#fff6ff88'};stroke:${dark?'#85cbff36':'#6752a43d'}}
 .u{height:8px;y:146px;rx:3px}
 @media(prefers-reduced-motion:reduce){.meteor{animation:none}}
 `;

 let overlay='',screen=scenery;
 if(finish!=null){
   css+=`

   .dissolve{animation:scatter ${ms}ms steps(66,end) ${start}ms infinite;image-rendering:pixelated}
   @keyframes scatter{0%{transform:translateY(0)}${pct(2200)},100%{transform:translateY(-11880px)}}
   @media(prefers-reduced-motion:reduce){.dissolve{animation:none;display:none}}
   `;
   overlay=`<defs><image id="pixels" width="320" height="11880" href="data:image/png;base64,${readFileSync('dissolve.png').toString('base64')}"/></defs>`;
   for(const [x,k] of [[264,-1],[264,1],[904,-1]])overlay+=`<g transform="translate(${x} -32) scale(${k} 1.06666667)" clip-path="url(#tile)"><use class="dissolve" href="#pixels"/></g>`;
 }
 let out=timed.replaceAll(base+'ms',ms+'ms').replace('</style>',css+'</style>'+defs+screen);
 const head=`<g class="s s0"><path fill="${colors[1]}" opacity=".17" d="M-3 -5H19V-2H22V18H19V21H-3V18H-6V-2H-3Z"/>
 <path fill="${ink}" d="M2 -1H14V2H17V14H14V17H2V14H-1V2H2Z"/>
 <path fill="${dark?colors[0]:'#20e2ce'}" d="M3 1H13V3H15V13H13V15H3V13H1V3H3Z"/>
 <path fill="${ink}" d="M3 5h3v5H3zM10 5h3v5h-3z"/><path fill="white" d="M3 5h2v2H3zM10 5h2v2h-2z"/></g>`;
 const body=parts.slice(1).reverse().map(([,i])=>`<g class="s s${i}" style="fill:${colors[Math.min(+i,4)]}"><path d="M4 2H12V4H14V12H12V14H4V12H2V4H4Z"/><path fill="white" opacity=".55" d="M4 4h5v2H4z"/></g>`).join('');
 out=out.replace(/<rect class="s s\d+"[^>]+\/>/g,'').replace('</svg>',waves+'<g class="trail">'+tail+'</g>'+fx+body+head+overlay+'</svg>');
 writeFileSync('../dist/'+name,out);
}

