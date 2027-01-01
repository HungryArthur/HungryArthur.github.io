const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const nav = $('#nav')
const menu = $('#menu')
const links = all('nav a')
const onProjects = !!$('#projects')
const dialog = $('#terminal')
const model = $('.model')
const notice = $('.notice')
const spots = all('.spot button')
let english = false
const t = (ru,en) => english ? en : ru

function toggleMenu(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))

function setSpot(button,open) {
  button.setAttribute('aria-expanded',open)
  button.nextElementSibling.hidden=!open
}
function closeSpots() {
  spots.forEach(b=>setSpot(b,false))
}
spots.forEach(b=>b.onclick=()=>{
  const open=b.nextElementSibling.hidden
  closeSpots()
  setSpot(b,open)
})
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) toggleMenu(false)
  if(!e.target.closest('.spot')) closeSpots()
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {
    closeSpots()
    toggleMenu(false)
  }
  if(e.key==='\u0060' && !$('dialog[open]') && !e.ctrlKey && !e.altKey) {
    e.preventDefault()
    launchTerminal()
  }
})

function highlightSection() {
  if(!onProjects && location.hash==='#projects') {
    location.replace('/projects/')
    return
  }
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3
  // On large screens the last two anchors can share the same scroll position.
  const requested = links.find(a=>a.hash && a.hash===location.hash)
  let current
  if(onProjects) current=links.find(a=>!a.hash)
  else if(window.scrollY<2) current=links[0]
  else if(atEnd) {
    const targetVisible=requested && $(requested.hash).getBoundingClientRect().top>=0
    current=targetVisible ? requested : links.at(-1)
  } else current=links.findLast(a=>a.hash && $(a.hash).getBoundingClientRect().top<=innerHeight*.27)
  for(const link of links) {
    if(link===current) link.setAttribute('aria-current',onProjects ? 'page' : 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll',highlightSection,{passive:true})
window.addEventListener('resize',highlightSection)
window.addEventListener('hashchange',highlightSection)
highlightSection()

let mode='render'
let viewer
let status=''
let hintTimer
function updateNotice() {
  if(!notice) return
  clearTimeout(hintTimer)
  notice.hidden=!status
  notice.textContent={
    loading:t('Загрузка модели…','Loading model…'),
    error:t('3D недоступно. Проверьте поддержку WebGL 2.','3D unavailable. Check WebGL 2 support.'),
    ready:t('Вращайте модель мышью или стрелками','Drag or use arrow keys to rotate')
  }[status] || ''
  if(status==='ready' && matchMedia('(pointer:coarse)').matches)
    notice.textContent=t('Проведите по модели для поворота','Swipe to rotate')
  if(status==='ready') hintTimer=setTimeout(()=>{
    status=''
    notice.hidden=true
  },3500)
}
function showMode(next) {
  const render=next==='render'
  $('.villa').hidden=!render
  for(const spot of all('.spot')) spot.hidden=!render
  model.hidden=render
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===next))
}
async function switchMode(next) {
  closeSpots()
  mode=next
  if(next==='render') {
    status=''
    showMode(next)
    updateNotice()
    return
  }
  try {
    if(!viewer) {
      status='loading'
      updateNotice()
      const {createViewer}=await import('./villa.js')
      if(mode!==next) return
      viewer ??= createViewer(model)
    }
    showMode(next)
    viewer(next==='wire')
    status='ready'
  } catch(error) {
    console.error(error)
    mode='render'
    showMode(mode)
    status='error'
  }
  updateNotice()
}
all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))


const fields=all('[data-en]').map(el=>[el,el.innerHTML])
const labels=[
  [$('.brand'),'Амарян Артур','Arthur Amaryan'],
  [menu,'Меню','Menu'],[$('#launch'),'Терминал','Terminal'],[$('.close'),'Закрыть','Close'],
  [$('.modes'),'Вид модели','Model view'],[model,'Вращение модели стрелками','Rotate using arrow keys'],
  [spots[0],'Консоль','Cantilever'],[spots[1],'Каркас','Structural frame']
]
function setLanguage(lang) {
  english=lang==='en'
  document.documentElement.lang=lang
  for(const [el,ru] of fields) {
    if(english) el.textContent=el.dataset.en
    else el.innerHTML=ru
  }
  for(const [el,ru,en] of labels) el?.setAttribute('aria-label',t(ru,en))
  document.title=onProjects ? t('Проекты — Амарян Артур','Projects — Arthur Amaryan')
    : t('Амарян Артур — Портфолио','Arthur Amaryan — Portfolio')
  if(!onProjects) $('.villa').alt=t('Вилла «Контур». Бетонный фасад переходит в каркасный чертёж.','Villa Contour. A concrete façade merging into a wireframe drawing.')
  all('.langs button').forEach(b=>b.setAttribute('aria-pressed',b.lang===lang))
  updateNotice()
  highlightSection()
}
all('.langs button').forEach(b=>b.onclick=()=>{
  setLanguage(b.lang)
  try { localStorage.setItem('language',b.lang) } catch {}
})
let lang
try { lang=localStorage.getItem('language') } catch {}
setLanguage(lang==='en'?'en':'ru')

if(model && new URLSearchParams(location.search).get('view')==='3d') switchMode('model')

const log=$('.log')
const input=$('#command')
function print(text,isInput=false) {
  const row=document.createElement(isInput?'b':'div')
  row.textContent=text
  log.append(row)
  log.scrollTop=log.scrollHeight-Math.max(log.clientHeight,row.offsetHeight+40)
}
const commands={
  help:()=>print(t('Выберите команду внизу или введите её вручную.','Select a command below or type it in.')+'\n'+
    'about · skills · projects · contact · 3d · clear · exit'),
  about:()=>onProjects ? navigate('about') : print(all('#about p').map(p=>p.textContent).join('\n\n')),
  skills:()=>onProjects ? navigate('skills') : all('#skills dl div').forEach(row=>{
    const technologies=[...row.querySelectorAll('dd span')].map(el=>el.textContent)
    print(row.querySelector('dt').textContent+' → '+technologies.join(', '))
  }),
  projects:()=>navigate('projects'),
  contact:()=>navigate('contact'),
  '3d':()=> {
    if(onProjects) navigate('model')
    else { navigate('home'); switchMode('model') }
  },
  clear:()=>log.replaceChildren(),
  exit:()=>dialog.close()
}
function navigate(id) {
  dialog.close()
  if(id==='model') location.href='/?view=3d#home'
  else if(id==='projects') location.href='/projects/'
  else if(onProjects) location.href='/#'+id
  else {
    location.hash=id
    $('#'+id).scrollIntoView()
  }
}
function run(command) {
  const key=command.trim().toLowerCase()
  if(!key) return
  print('➜ ~ '+key,true)
  if(Object.hasOwn(commands,key)) commands[key]()
  else print(t('Нет такой команды. Введите help.','Unknown command. Try help.'))
  input.value=''
  if(dialog.open) input.focus()
}
for (const key of Object.keys(commands)) {
  const button=document.createElement('button')
  button.textContent=key
  button.onclick=()=>run(key)
  $('.commands').append(button)
}
function launchTerminal() {
  dialog.showModal()
  log.replaceChildren()
  input.value=''
  commands.help()
  input.focus()
}
$('#launch').onclick=launchTerminal
$('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return
  const {left,right,top,bottom}=dialog.getBoundingClientRect()
  if(e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom) dialog.close()
})
$('form').onsubmit=e=>{
  e.preventDefault()
  run(input.value)
}
