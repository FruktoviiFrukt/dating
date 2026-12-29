const page=document.querySelector('main'),paper=page.parentElement,toys=document.querySelector('template').innerHTML
const ideas=['В заснеженный парк','Искать фугглеров','На заброшенную обсерваторию','В уютный дешёвый ресторанчик','На каток, держаться за руки','За какао и смотреть на гирлянды']
let selected=[],day='',time='18:00',month=new Date(),busy=false
month.setDate(1)
function home(){show(toys+'<p>У меня к тебе важный вопрос…</p><h1>Пойдём гулять?</h1><div class="row" style="margin:14px 0 auto"><button class="yes" onclick="places()">Да!</button><button id="no" onpointerenter="if(event.pointerType===&quot;mouse&quot;)this.timer=setTimeout(()=>moveNo(this),110)" onpointerleave="clearTimeout(this.timer)" onpointerdown="clearTimeout(this.timer);this.touch=event.pointerType===&quot;touch&quot;" onclick="hit(event)">Нет</button></div>')}
function hit(e){
 const b=e.currentTarget
 if((e.pointerType==='touch'||b.touch)&&!b.moved){b.moved=true;moveNo(b);return}
 window.close()
 setTimeout(()=>location.replace('about:blank'),150)
}
function moveNo(b){
 if(!b.isConnected)return
 const old=b.getBoundingClientRect(),yes=page.querySelector('.yes').getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight
 for(let i=0;i<100;i++){
  const x=12+Math.random()*(innerWidth-w-24),y=12+Math.random()*(innerHeight-h-24)
  if(Math.hypot(x-old.left,y-old.top)<105)continue
  if(x<yes.right+12&&x+w>yes.left-12&&y<yes.bottom+12&&y+h>yes.top-12)continue
  if(b.parentElement!==document.body){
   const spacer=document.createElement('span')
   spacer.style.cssText='width:'+w+'px;height:'+h+'px'
   b.replaceWith(spacer);document.body.append(b)
  }
  b.style.cssText='position:fixed;z-index:5;left:'+x+'px;top:'+y+'px'
  break
 }
}
addEventListener('resize',()=>{const b=document.querySelector('body > #no');if(b)moveNo(b)})
const snow=document.createElement('div')
snow.className='snow'
snow.setAttribute('aria-hidden','true')
document.body.prepend(snow)
for(let i=0;i<85;i++){
 const f=document.createElement('i')
 f.textContent=i%5?'•':'❄'
 f.style.cssText='left:'+Math.random()*100+'%;font-size:'+(9+Math.random()*17)+'px;opacity:'+(0.45+Math.random()*.55)+';animation-duration:'+(7+Math.random()*13)+'s;animation-delay:-'+Math.random()*20+'s'
 snow.append(f)
}
function places(){
show('<h1>Куда идём гулять?</h1><div class="choices">'+ideas.map((x,i)=>'<label><input type="checkbox" value="'+i+'" '+(selected.includes(i)?'checked':'')+'>'+x+'</label>').join('')+'</div><button class="yes" onclick="calendar()">Выбрать дату →</button><button class="back" onclick="home()">Назад</button>')
function update(){selected=Array.from(page.querySelectorAll(':checked'),x=>+x.value);page.querySelector('.yes').disabled=!selected.length}
page.querySelector('.choices').onchange=update;update()
}
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function calendar(){
show('<h1>Когда увидимся?</h1><div class="row"><button class="arrow" aria-label="Предыдущий месяц" onclick="shiftMonth(-1)">‹</button><b id="title"></b><button class="arrow" aria-label="Следующий месяц" onclick="shiftMonth(1)">›</button></div><div class="grid"></div><label>Во сколько? <input type="time" value="'+time+'" oninput="time=this.value;validate()"></label><small>Место, дата и время придут в Telegram тому, кто создал приглашение.</small><small id="error" role="alert"></small><button class="yes" onclick="send()">Договорились!</button><button class="back" onclick="places()">Назад</button>');draw()
}
function shiftMonth(n){month.setMonth(month.getMonth()+n);day='';draw()}
function draw(){
const today=key(new Date())
page.querySelector('.arrow').disabled=key(month).slice(0,7)<=today.slice(0,7)
page.querySelector('#title').textContent=month.toLocaleString('ru',{month:'long',year:'numeric'})
let html='Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat((month.getDay()+6)%7)
for(let d=new Date(month);d.getMonth()===month.getMonth();d.setDate(d.getDate()+1)){
const k=key(d)
html+='<button '+(k<today?'disabled':'')+' class="'+(day===k?'picked':'')+'" data-day="'+k+'">'+d.getDate()+'</button>'
}
const grid=page.querySelector('.grid');grid.innerHTML=html;grid.onclick=e=>{if(e.target.dataset.day){day=e.target.dataset.day;draw()}};validate()
}
function validate(){
const valid=new Date(day+'T'+time)>new Date()
page.querySelector('.yes').disabled=!valid
page.querySelector('#error').textContent=day&&!valid?'Выбери время в будущем':''
return valid
}
const params=new URLSearchParams(location.search)
const routing=params.has('invite')?{invite:params.getAll('invite').length===1?params.get('invite'):''}:{}
async function send(){
if(busy||!validate())return
busy=true;page.inert=true;page.querySelector('.yes').textContent='Отправляю…'
const plan=selected.map(i=>ideas[i]).join(', ')
const summary=day.split('-').reverse().join('.')+' в '+time
try{
const r=await fetch('/api/reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...routing,plan,day,time,zone:Intl.DateTimeFormat().resolvedOptions().timeZone}),signal:AbortSignal.timeout(12500)})
if(r.status===422){
 page.querySelector('#error').textContent='Ссылка повреждена или устарела. Попроси новое приглашение.'
 page.querySelector('.yes').textContent='Ссылка недействительна'
 page.querySelector('.yes').disabled=true
 return
}
if(!r.ok||!(await r.json()).ok)throw Error()
show(toys+'<h1>До встречи ♡</h1><p>'+plan+'<br><b>'+summary+'</b></p><small>Ответ отправлен в Telegram</small>')
}catch{
page.querySelector('#error').textContent='Не удалось подтвердить отправку. Попробуй ещё раз или свяжись с тем, кто тебя пригласил. '+plan+' · '+summary
page.querySelector('.yes').textContent='Повторить'
}finally{busy=false;page.inert=false}
}
home()


