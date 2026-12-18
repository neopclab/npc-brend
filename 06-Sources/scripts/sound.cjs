// Original synthesized music. All frequencies, envelopes, rhythm and delays are generated locally.
const fs=require('node:fs')
const rate=48000,tau=Math.PI*2,sin=Math.sin,exp=Math.exp
function score(name,duration,short){
 const count=rate*duration, samples=new Float32Array(count*2)
 let seed=701
 function play(start,len,gain,pan,f){
  const L=gain*Math.sqrt(.5-pan*.5),R=gain*Math.sqrt(.5+pan*.5)
  let a=Math.round(start*rate),b=Math.min(count,a+Math.round(len*rate))
  for(let j=Math.max(0,a);j<b;j++){
   const s=f((j-a)/rate)*Math.min(1,(b-j)/750)
   samples[j*2]+=L*s;samples[j*2+1]+=R*s
  }
 }
 function note(t,n,level=.16,pan=0,long=false){
  const f=440*2**((n-69)/12)*tau
  play(t,long?3:1.9,level,pan,s=>{
   const a=s*f
   return (sin(a+.24*sin(2*a)*exp(-13*s))+.22*sin(a*2.003)+.09*sin(a*3.99)*exp(-7*s))*
      (1-exp(-(long?6:190)*s))*exp(-(long?1:3.9)*s)
  })
 }
 function kick(t){
  play(t,.56,.44,0,s=>sin(tau*(49*s+1.7*(1-exp(-57*s))))*(1-exp(-900*s))*exp(-9*s))
 }
 function air(t,len,lvl,pan,up=false){
  let low=0,lo=0
  play(t,len,lvl,pan,s=>{
   seed=(seed*16807)%2147483647
   let r=seed/1073741824-1;low+=.23*(r-low);lo+=.049*(r-lo)
   return (low-lo)*(up?Math.sin(Math.PI*s/len)**3:exp(-26*s)*(1-exp(-550*s)))
  })
 }
 if(!short){
  const beat=.625
  for(let bar=0;bar<3;bar++){
   const root=[38,34,41][bar],base=bar*beat*4
   const notes=[[62,69,76,74],[58,65,72,69],[65,72,79,76]][bar]
   for(let j=0;j<4;j++){
    const t=base+j*beat
    if(j!==3)kick(t)
    if(j%2===1)air(t,.2,.27,0)
    air(t+beat/2,.2,.13,j%2?.45:-.45)
    note(t+(j===1?beat*.5:0),notes[j],.21,j%2?.28:-.28)
    note(t+beat*.75,notes[j]+12,.048,j%2?-.5:.5)
   }
   note(base,root,.33,0,true);note(base,root+12,.14,-.3,true);note(base,root+19,.11,.34,true)
   air(base+2.04,.74,.125,.3,true)
  }
 }
 const end=short?.14:7.5
 kick(end)
 note(end,38,.36,0,true);note(end,50,.21,.28,true);note(end+.19,57,.14,-.16,true)
 air(end+.05,1.02,.12,-.23,true)
 for(const [offset,n,pan] of [[.08,62,-.23],[.4,69,.26],[.73,76,-.2],[1,78,.18]]){
  note(end+offset,n,.24,pan);note(end+offset+.31,n,.06,-pan)
 }
 note(end+1,74,.115,-.1,true)
 let peak=0
 for(let i=0;i<samples.length;i++){
  if(i>rate*.46)samples[i]+=.177*samples[(i-22080)^1]
  samples[i]*=Math.min(1, (samples.length-i)/(rate*1.52))
  peak=Math.max(peak,Math.abs(samples[i]))
 }
 for(let i=0;i<samples.length;i++)samples[i]*=.77/peak
 const out='.work/'+name+'.f32'
 fs.writeFileSync(out,Buffer.from(samples.buffer))
 return out
}
module.exports=score
