const {run}=require('./cut.cjs'),{base}=require('./grade.cjs'),edits=require('./timeline.json')
async function sheet(id,{tracks}){
 const tall=id.startsWith('short')
 let n=0,positions=[]
 for(const [,,takes,frames] of tracks){
  positions.push(n+23)
  if(process.env.ALL&&takes.length>1)positions.push(n+frames/2+20)
  n+=frames
 }
 const [width,cols]=tall?[225,6]:[390,3],rows=Math.ceil(positions.length/cols)
 const pick=positions.map(x=>'eq(n\\,'+x+')').join('+')
 await run(['-i','04-Video/'+id+'/'+id+'.mp4','-vf',`select=${pick},scale=${width}:-1,tile=${cols}x${rows}:nb_frames=${positions.length}`,'-frames:v','1','-q:v','2',base+id+'-sheet.jpg'])
}
;(async()=>{for(const [id,v] of Object.entries(edits))if(process.argv.length<=2||process.argv.includes(id))await sheet(id,v)})().catch(e=>{console.error(e);process.exitCode=1})
