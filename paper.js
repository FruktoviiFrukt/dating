function show(html){
 document.querySelector('body > #no')?.remove()
 const animate=!!page.firstChild&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&paper.animate
 const previous=animate?captureSheet():null
 page.innerHTML=html
 window.scrollTo(0,0)
 if(!previous)return
 const next=captureSheet()
 paper.style.visibility='hidden'
 paper.inert=true
 const stage=document.createElement('div')
 stage.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:10'
 document.body.append(stage)
 const sheet=document.createElement('div')
 sheet.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;filter:drop-shadow(2px 10px 8px #16383255)'
 stage.append(sheet)
 async function play(){
  try{
   await foldSheet(sheet,previous,false)
   await fly(sheet,false)
   sheet.replaceChildren()
   await foldSheet(sheet,next,true)

  }finally{
   stage.remove()
   paper.style.visibility=''
   paper.inert=false
  }
 }
 play()
}
function captureSheet(){
 const r=paper.getBoundingClientRect()
 return {copy:paper.cloneNode(true),w:paper.offsetWidth,h:paper.offsetHeight,x:r.left+r.width/2-innerWidth/2,y:r.top+r.height/2-innerHeight/2}
}
// Four panels share the nose and hinge along the centre creases.
function fly(sheet,incoming){
 const edge=innerWidth/2+190
 const size=Math.min(1,innerWidth/430)
 const pose=(x,y,a,s)=>({transform:'translate('+x+'px,'+y+'px) rotate('+a+'deg) scale('+(size*s)+')'})
 const frames=incoming
 ?[pose(-edge,75,91,.8),pose(-innerWidth*.26,58,80,.95),pose(-28,-7,84,1),pose(0,0,90,1)]
 :[pose(0,0,90,1),pose(-24,14,98,1.05),pose(innerWidth*.22,-42,73,.94),pose(edge,-innerHeight*.3,78,.68)]
 return sheet.animate(frames,{duration:incoming?395:440,easing:incoming?'ease-out':'ease-in',fill:'forwards'}).finished
}
async function foldSheet(sheet,{copy,w,h,x,y},opening){
 const size=Math.min(1,innerWidth/430)
 const W=w/2,H=h/2
 const flat=[[0,-H],[-W,-H],[-W,H],[0,H],[W,H],[W,-H]]
 const tucked=[[0,-H],[-W*.15,H*.35],[-W,H],[0,H],[W,H],[W*.15,H*.35]]
 const plane=[[130,-24],[-107,-78],[-49,-2],[-44,55],[-16,22],[-84,65]].map(([u,v])=>[v,-u])
 const opts={duration:540,easing:'cubic-bezier(.42,0,.35,1)',fill:'both',direction:opening?'reverse':'normal'}
 const animations=[]
 const colors=['#fdfbf1','#9fb6c0','#647e91','#fffdf4']
 for(let i=1;i<=4;i++){
  const part=document.createElement('div')
  const polygon=[0,i,i+1].map(j=>(flat[j][0]+W)+'px '+(flat[j][1]+H)+'px').join(',')
  part.style.cssText='position:absolute;left:'+(-W)+'px;top:'+(-H)+'px;width:'+w+'px;height:'+h+'px;clip-path:polygon('+polygon+');will-change:transform'
  const face=copy.cloneNode(true)
  face.style.cssText='width:100%;filter:none;transform:none'
  face.querySelector('main').removeAttribute('aria-live')
  const cover=document.createElement('div')
  cover.style.cssText='position:absolute;inset:0;background:linear-gradient(90deg,#7ca9d62b 1px,transparent 1px) 0 0/24px 24px,linear-gradient(#7ca9d62b 1px,transparent 1px) 0 0/24px 24px,'+colors[i-1]
  part.append(face,cover)
  sheet.append(part)
  const [a,b]=flat[i],[c,d]=flat[i+1],det=a*(d+H)-c*(b+H)
  function matrix(points){
   const [tx,ty]=points[0]
   const e=points[i][0]-tx,f=points[i][1]-ty,g=points[i+1][0]-tx,l=points[i+1][1]-ty
   const m=(e*(d+H)-g*(b+H))/det,n=(f*(d+H)-l*(b+H))/det
   const r=(a*g-c*e)/det,s=(a*l-c*f)/det
   return {transform:'matrix('+[m,n,r,s,tx+r*H,ty+s*H].join(',')+')'}
  }
  animations.push(part.animate([flat,tucked,plane].map(matrix),opts),
    cover.animate([{opacity:0},{opacity:(i===1||i===4) ? .92 : .3},{opacity:.97}],opts))
 }
 const turn=sheet.animate(['translate('+x+'px,'+y+'px) rotate(-1deg) scale(1)','translate(0,0) rotate(26deg) scale(.61)','translate(0,0) rotate(90deg) scale('+size+')'].map(transform=>({transform})),opts)
 if(opening){
  for(const a of [...animations,turn]){a.pause();a.currentTime=0}
  await fly(sheet,true)
  sheet.getAnimations().filter(a=>a!==turn).forEach(a=>a.cancel())
  for(const a of [...animations,turn])a.play()
 }
 await turn.finished
}
