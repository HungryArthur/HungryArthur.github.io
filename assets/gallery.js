"use strict";

const $ = (selector) => document.querySelector(selector);
const gallery = $("#gallery");
const viewer = $("#viewer");
const dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" });
const number = n => n.toString().replace(/(\d)(\d{3})$/, "$1 $2");

// Order the opening rows by hand. The remaining archive follows the post dates.
const picks = [
  1424, 151, 1151, 903, 1580, 1552, 1533, 1076, 1017, 899, 1129, 1370,
  1208, 132, 1338, 1449, 1420, 1111, 830, 1587, 1277, 1256, 976, 1425,
  1297, 1492, 1188, 1481, 1000, 1123, 155, 539, 1041, 861, 1130, 877,
  538, 1204, 1347, 1479, 233, 1264, 714, 655, 999, 509, 232, 1350,
  138, 1285, 1423, 733, 299, 715, 926, 1337, 1261, 882, 1180, 1018,
  302, 1125, 1426, 1168, 1112, 988, 642, 709, 1367, 1466, 1212, 1421
];
const byId = new Map(works.map(w => [w[0], w]));
const selected = new Set(picks);
const highlights = [...selected].map(id => byId.get(id)).filter(Boolean);
const archive = highlights.concat(works.filter(w => !selected.has(w[0])));
let visible = archive;
let current = 0;
$("#total").textContent = number(archive.length);

function layout() {
  const style = getComputedStyle(gallery);
  const cols = Number(style.getPropertyValue("--cols"));
  const gap = parseFloat(style.getPropertyValue("--gap"));
  const width = (gallery.clientWidth + gap) / cols - gap;
  const heights = Array(cols).fill(0);
  const tiles = gallery.children;
  visible.forEach(([, w, h], index) => {
    const col = heights.indexOf(Math.min(...heights));
    const height = width * h / w;
    const tile = tiles[index];
    tile.style.cssText = 'left:' + col * (width + gap) + 'px;top:' + heights[col] +
      'px;width:' + width + 'px;height:' + height + 'px';
    heights[col] += height + gap;
  });
  gallery.style.height = Math.max(...heights) - gap + "px";
}

function render() {
  const fragment = document.createDocumentFragment();
  visible.forEach(([id, width, height, date], index) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.dataset.index = index;
    const img = new Image(width, height);
    img.alt = "Работа №" + id + " от " + dateFormat.format(new Date(date));
    img.loading = index < 8 ? "eager" : "lazy";
    img.decoding = "async";
    img.src = "assets/thumb/" + id + ".webp";
    tile.append(img);
    fragment.append(tile);
  });
  gallery.replaceChildren(fragment);
  layout();
}

function switchSelection(featured) {
  visible = featured ? highlights : archive;
  $("#all").setAttribute("aria-pressed", !featured);
  $("#featured").setAttribute("aria-pressed", featured);
  render();
}

function changeSize(compact) {
  gallery.classList.toggle("compact", compact);
  $("#compact").setAttribute("aria-pressed", compact);
  $("#normal").setAttribute("aria-pressed", !compact);
  layout();
}

$("#all").onclick = () => switchSelection(false);
$("#featured").onclick = () => switchSelection(true);
$("#normal").onclick = () => changeSize(false);
$("#compact").onclick = () => changeSize(true);
$("#shuffle").onclick = () => {
  visible = [...visible];
  for (let i = visible.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [visible[i], visible[j]] = [visible[j], visible[i]];
  }
  render();
};
window.addEventListener("resize", layout);
window.addEventListener("scroll", () => {
  $(".up").hidden = window.scrollY < window.innerHeight;
}, { passive: true });

function showWork(index) {
  current = (index + visible.length) % visible.length;
  const [id, , , date] = visible[current];
  const picture = $("#picture");
  picture.alt = "Работа №" + id;
  picture.src = "assets/full/" + id + ".jpg";
  $("#counter").textContent = number(current + 1) + " / " + number(visible.length);
  $("time").dateTime = date;
  $("time").textContent = dateFormat.format(new Date(date));
  $("#source").href = "https://t.me/ottrauva/" + id + "?single";
  if (!viewer.open) viewer.showModal();
}

gallery.onclick = event => {
  const tile = event.target.closest(".tile");
  if (tile) showWork(Number(tile.dataset.index));
};
$("#prev").onclick = () => showWork(current - 1);
$("#next").onclick = () => showWork(current + 1);
viewer.onkeydown = event => {
  if (event.key === "ArrowLeft") showWork(current - 1);
  if (event.key === "ArrowRight") showWork(current + 1);
};
let start;
viewer.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
viewer.addEventListener("touchend", event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, 1.5 * Math.abs(dy))) showWork(current - Math.sign(dx));
  start = null;
});
$(".stage").onclick = e => { if (e.target === e.currentTarget) viewer.close() };
$("#about-button").onclick = () => $("#about").showModal();
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  };
}
render();
