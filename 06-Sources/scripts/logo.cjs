const fs=require('node:fs'), sharp=require('sharp'), type=require('../wordmark.json')
const ink='#0F0D18', snow='#F3F0FF', iris='#8B6CFF', mist='#CDB8FF', arc= -16
const letter='M142 684 L292 124 L312 104 H478 L569 434 L657 104 H846 L695 666 L675 686 H510 L419 356 L331 686 H142Z'
const orbit='M20 400 C20 303 238 238 500 238 C762 238 980 303 980 400 C980 502 766 592 500 592 C234 592 20 502 20 400Z M65 394 C65 458 262 529 500 529 C738 529 935 458 935 394 C935 318 742 258 500 258 C258 258 65 318 65 394Z'
const front='M20 400 C20 502 234 592 500 592 C766 592 980 502 980 400 L935 394 C935 458 738 529 500 529 C262 529 65 458 65 394Z'
const tf=`rotate(${arc} 500 400)`
const grad=(id,a,b,c,d,stops)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${stops.map(([p,s])=>`<stop offset="${p}" stop-color="${s}"/>`).join('')}</linearGradient>`
const gradients=type.items.map(({x},i)=>grad('word'+i,60-x+type.x,830,2840-x+type.x,-180,[[.18,snow],[.49,mist],[.66,iris],[.98,mist]])).join('')+
grad('silver',370,60,621,743,[[0,'#d4ccff'],[.3,'#ffffff'],[.59,'#e2deff'],[.95,'#afa2ea']])+
grad('iris',24,355,975,440,[[0,'#7440ff'],[.16,'#ae8aff'],[.34,'#dfcaff'],[.59,'#a17cff'],[.8,'#623af7'],[1,'#a580ff']])
const defs=`<defs>${gradients}<mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="800"><rect width="1000" height="800" fill="white"/><path transform="${tf}" d="${front}" stroke="black" stroke-width="34" fill="black"/></mask></defs>`
function mark(tone='brand'){
 const n={brand:'url(#silver)',light:ink,white:'#fff',black:'#000'}[tone]
 const ring={brand:'url(#iris)',light:'#6B4DE3',white:'#fff',black:'#000'}[tone]
 return `<path fill="${ring}" fill-rule="evenodd" transform="${tf}" d="${orbit}"/><path fill="${n}" mask="url(#cut)" d="${letter}"/>`
}
// Every glyph uses the same gradient system, anchored to the whole word.
function wordShape(tone){
 return type.items.map(({x,d},i)=>`<path transform="translate(${x-type.x} 700) scale(1 -1)" fill="${{brand:'url(#word'+i+')',light:i>2?'#6342D0':ink,white:'#fff',black:'#000'}[tone]}" d="${d}"/>`).join('')
}
const wrap=(v,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" role="img" aria-label="NeoPC"><title>NeoPC</title>${defs}${s}</svg>`
function svg(kind,tone){
 if(kind==='mark')return wrap('0 68 1000 664',mark(tone))
 if(kind==='wordmark')return wrap('-4 -4 2914 708',wordShape(tone))
 if(kind==='lockup')return wrap('0 40 3720 720',mark(tone)+`<g transform="translate(1110 88) scale(.89)">${wordShape(tone)}</g>`)
}
async function main(){
 for(const tone of ['brand','light','white','black']) for(const kind of ['mark','wordmark','lockup']){
 const file=`01-Logos/${kind}/NeoPC-${kind}-${tone}`
 fs.mkdirSync(`01-Logos/${kind}`,{recursive:true})
 const xml=svg(kind,tone)
 fs.writeFileSync(file+'.svg',xml)
 await sharp(Buffer.from(xml),{density:240}).resize({width:kind==='mark'?1600:3000}).png().toFile(file+'.png')
 }
 await sharp('01-Logos/mark/NeoPC-mark-brand.png').resize(640).flatten({background:ink}).png().toFile('.work/mark.png')
 await sharp('01-Logos/lockup/NeoPC-lockup-brand.png').resize(960).flatten({background:ink}).png().toFile('.work/test.png')
}
module.exports={svg,letter,orbit,front,arc,ink,snow,mist,iris,type}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
