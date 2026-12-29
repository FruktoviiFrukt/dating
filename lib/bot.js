const {createHmac,randomBytes,createCipheriv,createDecipheriv,timingSafeEqual}=require('node:crypto')
function derive(label){
 return createHmac('sha256',process.env.TELEGRAM_BOT_TOKEN).update('dating:'+label).digest()
}
function matches(a,b){
 if(!a||typeof b!=='string')return false
 const x=Buffer.from(a),y=Buffer.from(b)
 return x.length===y.length&&timingSafeEqual(x,y)
}
function origin(){
 const site=process.env.SITE_URL||('https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||''))
 const url=new URL(site)
 if(url.protocol!=='https:'||url.username||url.password)throw Error()
 return url.origin
}
function invite(id){
 const iv=randomBytes(12)
 const cipher=createCipheriv('aes-256-gcm',derive('invite-v1'),iv)
 const data=Buffer.concat([cipher.update(String(id)),cipher.final()])
 return Buffer.concat([iv,data,cipher.getAuthTag()]).toString('base64url')
}
function recipient(code){
 if(typeof code!=='string'||!/^[-_a-zA-Z0-9]{39,59}$/.test(code))throw Error()
 const buf=Buffer.from(code,'base64url')
 if(buf.toString('base64url')!==code)throw Error()
 const cipher=createDecipheriv('aes-256-gcm',derive('invite-v1'),buf.subarray(0,12))
 cipher.setAuthTag(buf.subarray(-16))
 const id=Buffer.concat([cipher.update(buf.subarray(12,-16)),cipher.final()]).toString()
 if(!/^[1-9][0-9]{0,15}$/.test(id))throw Error()
 return id
}
async function telegram(method,body){
 const response=await fetch('https://api.telegram.org/bot'+process.env.TELEGRAM_BOT_TOKEN+'/'+method,{
 method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})
 return response.json()
}
module.exports={matches,origin,invite,recipient,telegram,secret:()=>derive('webhook').toString('hex')}
