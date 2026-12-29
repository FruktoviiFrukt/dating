const {matches,origin,invite,telegram,secret}=require('../lib/bot')
module.exports=async(req,res)=>{
 const end=status=>res.status(status).json({ok:status===200})
 if(req.method!=='POST')return end(405)
 if(!process.env.TELEGRAM_BOT_TOKEN)return end(503)
 if(!matches(secret(),req.headers['x-telegram-bot-api-secret-token']))return end(403)
 const m=req.body?.message
 if(m?.chat?.type!=='private'||!Number.isSafeInteger(m.chat.id)||m.chat.id<=0||m.from?.is_bot||!/^\/(start|invite)(@\w+)?(\s|$)/i.test(m.text||''))return end(200)
 try{
 const url=origin()+'/?invite='+invite(m.chat.id)
 const result=await telegram('sendMessage',{chat_id:m.chat.id,link_preview_options:{is_disabled:true},
 text:'✈️ Твоё приглашение на прогулку\n\n'+url+'\n\nСкопируй ссылку целиком и отправь тому, кого зовёшь. Место, дата и время придут сюда. Ссылка многоразовая. Новая ссылка — /invite.'})
 return end(result.ok||result.error_code===403?200:502)
 }catch{return end(502)}
}
