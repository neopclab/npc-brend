const {writeFileSync}=require('node:fs')
const {base}=require('./grade.cjs')
const timeline=require('./timeline.json')
const hz=48000,beat=15/24,tau=2*Math.PI
const {sin,exp,min,max,pow}=Math
const midi=k=>440*pow(2,(k-69)/12)
// Major ninths, minor ninths and suspended voicings. One cue per edit.
const cues={
 'short-water':[0,[0,0,3,1,3,2,0,3,1,3,2,0],[3,1,0,2,3,1],.94],
 'short-cooling':[3,[0,2,1,3,0,2,1,3,0,1,2,0],[1,2,3,2,0,3],1],
 'short-windows':[-2,[2,3,0,1,2,0,1,3,2,1,3,2],[0,2,1,3,1,2],1.1],
 workshop:[1,[0,3,1,2,0,1,3,0],[2,0,3,2,1,0],1],
 repair:[-1,[1,3,0,2,1,3,0,2,1],[3,2,0,1,3,2],1.06]
}
const chord=[[38,53,57,60,64],[34,53,57,60,62],[41,53,57,60,67],[36,55,58,62,65]]
function compose(id){
 const seconds=timeline[id].seconds,[key,seq,motif,swing]=cues[id]
 const n=hz*seconds,buf=new Float32Array(2*n)
 let rnd=23459+key
 const noise=()=>((rnd=Math.imul(rnd,1664525)+1013904223>>>0)/2147483648-1)
 function event(b,len,vol,pan,osc){
  const start=Math.round(b*beat*hz),count=Math.min(Math.round(len*hz),n-start)
  const l=vol*Math.sqrt(1-pan),r=vol*Math.sqrt(1+pan)
  for(let i=0;i<count;i++){
   let j=2*(i+start),s=osc(i/hz,i)*min(1,i/24,(count-i)/220)
   if(j>=0){buf[j]+=s*l;buf[j+1]+=s*r}
  }
 }
 function pluck(b,k,vol,p){
  const f=tau*midi(k)
  event(b,1.9,vol,p,t=>{
   let m=exp(-7*t),x=f*t
   return (1-exp(-490*t))*exp(-3.68*t)*(sin(x+.94*m*sin(x*2.002))+.22*sin(x*1.004)+.23*m*sin(3.003*x)+.095*exp(-17*t)*sin(x*6.87))
  })
  for(let l=1;l<=2;l++)event(b+.75*l,1.3,vol*.36**l,p*-.88,t=>sin(f*t)*min(1,t*60)*exp(-4*t))
 }
 function bass(b,key,len,vol){
  const f=midi(key)*tau
  event(b,len*beat,vol,0,t=>min(1,t*55,(len*beat-t)*7)*(.6+.4*exp(-2.5*t))*(sin(f*t)+.4*sin(2*f*t)+.14*sin(3*f*t)))
 }
 function kick(b,vol){
  event(b,.5,vol,0,t=>(sin(tau*(48*t+2.53*(1-exp(-30*t))))+.055*noise()*exp(-155*t))*exp(-8*t))
 }
 function brush(b,vol,pan,len=.105){
  let prev=0
  event(b,len,vol,pan,t=>{let x=noise(),y=x-prev;prev=x;return y*exp(-t*5.8/len)*min(1,t*500)})
 }
 function tap(b,v){
  for(let t0 of [0,.013,.023]){
   let low=0,bass=0
   event(b+t0,.19,v,t0*21-.2,t=>{
    low+=.52*(noise()-low);bass+=.17*(low-bass)
    return ((low-bass)*1.32+.36*sin(1190*t+.3)*exp(-18*t))*exp(-t*19)
   })
  }
 }
 function air(b,v){
  let low=0,high=0
  event(b-.83,.91,v,-.33,t=>{
   low+=.049*(noise()-low);high+=.012*(low-high)
   return (low-high)*pow(max(0,1-Math.abs(t-.493)*2.15),1.6)
  })
 }
 let start=0
 seq.forEach((c,s)=>{
  const notes=chord[c].map(x=>x+key),end=s===seq.length-1
  const beats=timeline[id].tracks[s][3]/15,quiet=s===0||end||s===4||s===8
  if(s!==0)air(start,quiet?.29:.15)
  if(!s&&id==='short-water')for(let j=0;j<3;j++){
   const f=508+123*j
   event(.08+j*.23,.72,.101,.35-j*.3,t=>sin(tau*(f*t-3.4*(1-exp(-51*t))))*exp(-8*t))
  }
  for(let j=1;j<5;j++){
   const f=tau*midi(notes[j]),p=(j-2.5)*.32
   event(start,beats*beat+1,.042,p,t=>{
    const env=min(1,t/.46,(beats*beat+1-t)/1.37)*(.83+.12*sin(t*4+j))
    return (sin(f*t+.26*sin(t*2.8+j))+sin(f*.996*t)*.5+.14*sin(2*f*t))*env
   })
  }
  const pattern=quiet?[0,2.5,4]:[0,.75,1.5,2.5,3.75,4.5,5.5,6.75,7.5]
  pattern.forEach((d,j)=>{
   if(end&&j>1)return
   const slot=motif[(s+j)%6]+1
   pluck(start+d,notes[slot]+(j===2||j===7||s===5?12:0),(.108-.019*(j%3))*swing,(j%2?.39:-.32))
  })
  if(end||!s){
   bass(start,notes[0],4.7,.155);kick(start,.29)
   if(end)for(let j=1;j<4;j++)pluck(start+j*.19,notes[j]+12,.053,j*.26-.5)
  }else{
   bass(start,notes[0],3.26,.17)
   bass(start+3.5,notes[0]+12,.43,.109)
   bass(start+4,notes[0],2.63,.155)
   bass(start+7,notes[0]+7,.74,.123)
   for(const k of quiet?[0,4]:[0,1.5,3.5,4,6.5])kick(start+k,k%4?.26:.39)
   for(let k of [2,6])tap(start+k,quiet?.041:.087)
   for(let k=0;k<16;k++){
    if(quiet&&k%4!==1)continue
    brush(start+k*.5+(k%2?.025:0),k%2?.046:.017,k%2?.34:-.34,k===7?.19:.088)
   }
   if(!(s%3)){brush(start+7.745,.046,-.42);tap(start+7.5,.044)}
  }
  start+=beats
 })
 // A short stereo room tail with asymmetric crossfeed. Keep the bass in the centre.
 for(let k=0;k<4;k++){
  const delay=[.0797,.1129,.1633,.191][k],d=2*Math.round(delay*hz)
  let l=0,r=0
  for(let i=d;i<buf.length;i+=2){
   l+=.16*(buf[i-d]-l);r+=.16*(buf[i-d+1]-r)
   buf[i]+=.086*r;buf[i+1]+=.082*l
  }
 }
 let peak=0,sum=0
 for(let i=0;i<buf.length;i++){
  const t=i/(2*hz),f=min(1,t/.014,(seconds-t)/1.42)
  const s=buf[i]=.819*Math.tanh(buf[i]*1.63)*f
  peak=max(peak,Math.abs(s));sum+=s*s
 }
 writeFileSync(base+id+'.f32',Buffer.from(buf.buffer))
 console.log(id,'peak, RMS (dBFS)',20*Math.log10(peak),10*Math.log10(sum/buf.length))
}
if(require.main===module)for(const id of Object.keys(timeline))compose(id)
module.exports=compose
