module.exports=async function(req,res){
 const finish=status=>res.status(status).json({ok:status===200})
 if(req.method!=='POST')return finish(405)
 if(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site')return finish(403)
 const {plan,day,time,zone}=req.body||{}
 if(![plan,day,time,zone].every(x=>typeof x==='string'&&x.length>0&&x.length<=220)||
 !/^[А-Яа-яЁё ,]+$/u.test(plan)||!/^\d{4}-\d\d-\d\d$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!/^[A-Za-z0-9_+\/-]+$/.test(zone)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return finish(400)
 const {TELEGRAM_BOT_TOKEN:token,TELEGRAM_CHAT_ID:chat_id}=process.env
 if(!token)return finish(503)
 let destination=chat_id
 if(Object.hasOwn(req.body,'invite')){
  try{destination=require('../lib/bot').recipient(req.body.invite)}catch{return finish(422)}
 }
 if(!destination)return finish(503)
 try{
 const text=['❄ Договорились!',plan,day.split('-').reverse().join('.')+' в '+time,zone].join('\n')
 const result=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:destination,text}),signal:AbortSignal.timeout(8500)})
 return finish(result.ok&&(await result.json()).ok?200:502)
 }catch{return finish(502)}
}


