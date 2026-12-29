const {matches,origin,secret,telegram}=require('../lib/bot')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const end=(status,message)=>res.status(status).json({message})
 if(req.method!=='POST'||req.headers['sec-fetch-site']==='cross-site')return end(403,'Доступ закрыт.')
 const password=process.env.BOT_SETUP_SECRET
 if(!password||password.length<24)return end(503,'Задай BOT_SETUP_SECRET от 24 символов в Vercel и повтори Deploy.')
 if(!matches(password,req.body?.password))return end(403,'Проверь пароль подключения.')
 if(process.env.VERCEL_ENV!=='production')return end(400,'Открой основной адрес сайта в Production.')
 if(!process.env.TELEGRAM_BOT_TOKEN)return end(503,'В Vercel отсутствует TELEGRAM_BOT_TOKEN.')
 let url
 try{url=origin()+'/api/telegram'}catch{return end(503,'Добавь SITE_URL с адресом сайта, включая https://, и повтори Deploy.')}
 try{
 const info=await telegram('getWebhookInfo',{})
 if(!info.ok)return end(502,'Проверь токен бота.')
 if(info.result.url&&info.result.url!==url)return end(409,'Бот уже подключён к другому адресу. Настройки не изменены.')
 const result=await telegram('setWebhook',{url,secret_token:secret(),allowed_updates:['message']})
 return result.ok?end(200,'Готово! Напиши боту /start в личном чате.'):end(502,'Telegram не принял адрес сайта.')
 }catch{return end(502,'Нет связи с Telegram. Попробуй ещё раз.')}
}
