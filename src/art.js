const lime='#bafb42'
const white='#d9dfe0'

// Static technical illustrations for the three code projects.
function illustration(id, draw) {
  const canvas=document.createElement('canvas')
  canvas.width=1440
  canvas.height=730
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2)
  draw(ctx)
  document.getElementById(id).append(canvas)
}

illustration('wave',ctx=>{
  for(let z=-30;z<=30;z++) {
    ctx.beginPath()
    for(let x=-70;x<=70;x++) {
      const peak=(a,b,s)=>Math.exp(-((x-a)**2+(z-b)**2)/s)
      const y=222+z*3.25-166*peak(14,-4,470)-96*peak(-34,-7,240)-40*peak(-9,23,120)
      const u=360+x*5.3+z*3
      ctx.lineTo(u,y)
      ctx.fillStyle=z<0 ? white : lime
      if(x%2===0) ctx.fillRect(u,y,1.6,1.6)
    }
    ctx.strokeStyle=z<0 ? '#cbd4df70' : '#bafb4288'
    ctx.lineWidth=.8
    ctx.stroke()
  }
})

illustration('links',ctx=>{
  ctx.translate(360,183)
  ctx.rotate(-Math.PI/6)
  for(let i=-3;i<=3;i++){
    ctx.strokeStyle='#a5b1b842'
    ctx.beginPath()
    ctx.moveTo(-500,30*i)
    ctx.lineTo(500,30*i)
    ctx.stroke()
  }
  function ring(x,highlight) {
    for(let i=0;i<15;i++) {
      ctx.strokeStyle=highlight?'rgba(186,251,66,'+(.28+i*.045)+')':'rgba(215,226,233,'+(.22+i*.046)+')'
      ctx.lineWidth=1.35
      ctx.beginPath()
      ctx.roundRect(x-118+i*1.15,-65+i*1.15,236-i*2.3,130-i*2.3,65-i*1.15)
      ctx.stroke()
    }
  }
  ring(-81,false)
  ring(81,true)
  ctx.save()
  ctx.beginPath()
  ctx.rect(-64,-88,128,85)
  ctx.clip()
  ring(-81,false)
  ctx.restore()
})

illustration('route',ctx=>{
  ctx.strokeStyle='#98a7ac60'
  for(let r=1;r<60;r++) {
    ctx.beginPath()
    for(let j=0;j<=320;j++){
      const a=Math.PI*j/160
      const distance=r*8+Math.sin(3*a+r/8)*r*1.7+Math.sin(7*a+r/15)*r*.55
      ctx.lineTo(245+distance*1.42*Math.cos(a),200+distance*Math.sin(a))
    }
    ctx.stroke()
  }
  ctx.lineWidth=3
  ctx.strokeStyle=lime
  const points=[[116,256],[214,230],[301,248],[402,128],[493,158],[600,90]]
  ctx.beginPath()
  for(const p of points) ctx.lineTo(...p)
  ctx.stroke()
  for(const [x,y] of points) {
    ctx.beginPath()
    ctx.arc(x,y,6,0,Math.PI*2)
    ctx.fillStyle='#101213'
    ctx.fill()
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(402,128,24,0,Math.PI*2)
  ctx.fillStyle='#bafb4230'
  ctx.fill()
  ctx.stroke()
})
