const fs=require('node:fs')
const {spawnSync}=require('node:child_process')
const base='.work/reel/'
const ff=process.env.FFMPEG||'ffmpeg'
const clamp=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=clamp(x),x*x*(3-2*x))
function lut(r,g,b,mode){
 const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min
 let y=.244*r+.645*g+.111*b
 const hue=chroma<.0001?0:60*((max===r?(g-b)/chroma+6:max===g?(b-r)/chroma+2:(r-g)/chroma+4)%6)
 const teal=sm((hue-54)/33)*sm((258-hue)/39)*sm(chroma*14)
 const copper=sm((r-b)*8)*sm((g-b)*16)*sm((r-g)*18)
 const warm=mode==='copper'
 const gain=mode==='paper'?.79:mode==='dark'?1.32:warm?1.12:mode==='pcb'?.98:1
 let l=clamp((y-.055)*gain*1.072)
 l=.72*l+.28*sm(l)
 const s=Math.sin(Math.PI*l)
 const wash=mode==='pcb'?.82:mode==='fan'?.84:.62
 const a=teal*wash
 let sat=.66+.17*copper
 if(mode==='fan')sat=.91
 const t=mode==='fan'?sm(chroma*6)*.92:0
 const c=(1-a)*(1-t)
 const p=sm(chroma*5)*t
 const shadow=(1-l)**2
 return [
 .013*shadow+l*.99+s*.016+(r-y)*sat*c-a*s*.043+p*.067,
 .012*shadow+l*.976+s*.004+(g-y)*sat*c-a*s*.059-p*.016,
 .038*shadow+l*.995+s*.067+(b-y)*sat*c+a*s*.121+p*.39
 ].map(v=>clamp(v).toFixed(5)).join(' ')
}
function build(){
 for(let k of ['paper','dark','fan','copper','pcb','base']){
  const rows=['LUT_3D_SIZE 33']
  for(let b=0;b<=32;b++)for(let g=0;g<=32;g++)for(let r=0;r<=32;r++)rows.push(lut(r/32,g/32,b/32,k))
  fs.writeFileSync(base+k+'.cube',rows.join('\n')+'\n')
 }
}
const shots={
 bench:[6754821,'base'],look:[6754828,'base'],lens:[6754831,'dark'],driver:[6755161,'base'],screw:[6755155,'base'],iron:[6755165,'base'],braid:[6754826,'copper'],die:[6755170,'copper'],hands:[7030718,'base'],smoke:[3865559,'base'],open:[6754823,'base'],night:[6754817,'dark'],keys:[36178907,'dark'],tablet:[7970386,'base'],desk:[30712136,'base'],keys2:[3191752,'base'],cold:[7859361,'dark'],water:[8472305,'paper'],coffee:[8472298,'paper'],rain:[7681518,'dark'],port:[4201866,'base'],blue:[6685588,'paper'],pc:[33356261,'base'],cpu:[11537350,'base'],mouse:[7989695,'base'],typing:[5495899,'dark'],fan:[5467612,'fan'],case:[5467579,'fan'],trace:[101097,'pcb'],meter:[101090,'pcb'],probe:[101085,'pcb'],track:[101079,'pcb'],inspect:[101096,'pcb'],fix:[101091,'pcb'],test:[101084,'pcb'],pcb:[5736195,'pcb']
}
function spec(id){
 const [num,grade]=shots[id]
 return [base+(num>1e6?'p'+num:num+'-hd')+'.mp4',grade]
}
function filters(id,w,h,fx=.5,fy=.5,z=1){
 const g=spec(id)[1]
 const r=(w/h).toFixed(6)
 const cw=`trunc(min(iw\\,ih*${r})/${z}/2)*2`,ch=`trunc(min(ih\\,iw/${r})/${z}/2)*2`
 return `crop=${cw}:${ch}:(iw-ow)*${fx}:(ih-oh)*${fy},scale=${w}:${h}:flags=bicubic:out_color_matrix=bt709,setsar=1,format=gbrp,lut3d=file=${base}${g}.cube:interp=trilinear,format=yuv420p`
}
if(require.main===module)build()
module.exports={base,ff,shots,spec,filters,build}
