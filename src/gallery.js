const projects = {
  memzis: [
    ['memzis', 'Каталог настольных игр', 'Game library'],
    ['memzis-rules', '«Кодовые слова» · Правила игры', 'Code Words · Rules'],
    ['memzis-game', '«Кодовые слова» · Ход капитана', 'Code Words · Captain’s turn']
  ],
  kodlumo: [
    ['kodlumo', 'Главная страница', 'Home page'],
    ['kodlumo-topics', 'Направления обучения', 'Subjects'],
    ['kodlumo-guide', 'Упражнение по чтению диаграмм', 'Reading charts · Exercise']
  ]
}

const gallery = document.querySelector('#gallery')
const image = gallery.querySelector('img')
let slides, index

function showSlide(next) {
  index = (next + slides.length) % slides.length
  const [file, ru, en] = slides[index]
  const caption = document.documentElement.lang === 'en' ? en : ru
  image.alt = caption
  image.src = '/projects/' + file + '.webp'
  gallery.querySelector('a').href = image.src
  gallery.querySelector('small').textContent = (index + 1) + ' / ' + slides.length
  gallery.querySelector('#caption').textContent = caption
}

for (const [id, screenshots] of Object.entries(projects)) {
  const card = document.getElementById(id)
  card.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    slides = screenshots
    gallery.querySelector('#gallery-title').textContent = card.querySelector('h2').textContent
    showSlide(0)
    gallery.showModal()
  })
}

gallery.querySelector('.dismiss').onclick = () => gallery.close()
gallery.querySelector('.prev').onclick = () => showSlide(index - 1)
gallery.querySelector('.next').onclick = () => showSlide(index + 1)
gallery.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'ArrowLeft') showSlide(index - 1)
  if (e.key === 'ArrowRight') showSlide(index + 1)
})
gallery.addEventListener('click', e => {
  if (e.target === gallery) gallery.close()
})

let start
image.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && e.isPrimary) start = e
})
image.addEventListener('pointerup', e => {
  if (start?.pointerId !== e.pointerId) return
  const dx = e.clientX - start.clientX
  const dy = e.clientY - start.clientY
  start = null
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) showSlide(index + (dx < 0 ? 1 : -1))
})
image.addEventListener('pointercancel', () => { start = null })
