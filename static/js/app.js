/* Muebles Explorer 2000 — front */
(() => {
'use strict';

/* ───────────── utilidades ───────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => Number(n).toLocaleString('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const eur2 = n => Number(n).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const num = n => Number(n).toLocaleString('es-ES');
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } };
const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch (e) { return def; } };
const estrellas = v => { const r = Math.round(v); return '★'.repeat(r) + '☆'.repeat(5 - r); };
const dims = d => `${d.ancho}×${d.fondo}×${d.alto} cm`;
const api = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); };

let toastT;
function aviso(msg) {
  const el = $('#aviso'); el.textContent = msg; el.classList.add('ver');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('ver'), 2800);
}

/* ───────────── iconos SVG ───────────── */
const sombrear = (hex, f) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? c => c * (1 + f) : c => c + (255 - c) * f;
  return '#' + [r, g, b].map(c => Math.round(t(c)).toString(16).padStart(2, '0')).join('');
};
const FORMAS = {
  sofa: [[10, 18, 44, 18, 'd'], [6, 28, 10, 22, 'c'], [48, 28, 10, 22, 'c'], [15, 34, 34, 14, 'l'], [10, 50, 4, 6, 'k'], [50, 50, 4, 6, 'k']],
  butaca: [[16, 10, 32, 28, 'd'], [10, 28, 9, 22, 'c'], [45, 28, 9, 22, 'c'], [19, 34, 26, 14, 'l'], [14, 50, 4, 7, 'k'], [46, 50, 4, 7, 'k']],
  mesa: [[6, 22, 52, 6, 'l'], [10, 28, 44, 3, 'd'], [10, 31, 4, 24, 'c'], [50, 31, 4, 24, 'c']],
  centro: [[6, 34, 52, 6, 'l'], [10, 40, 44, 2, 'd'], [9, 42, 4, 12, 'c'], [51, 42, 4, 12, 'c']],
  silla: [[18, 8, 28, 22, 'd'], [16, 30, 32, 7, 'l'], [18, 37, 4, 19, 'c'], [42, 37, 4, 19, 'c']],
  oficina: [[20, 6, 24, 24, 'd'], [16, 32, 32, 7, 'l'], [30, 39, 4, 10, 'k'], [12, 49, 40, 4, 'k'], [12, 53, 5, 4, 'k'], [47, 53, 5, 4, 'k'], [29, 53, 6, 4, 'k']],
  estanteria: [[14, 6, 36, 52, 'c'], [17, 9, 30, 46, 'w'], [17, 19, 30, 3, 'c'], [17, 31, 30, 3, 'c'], [17, 43, 30, 3, 'c'], [20, 10, 4, 9, 'd'], [26, 12, 4, 7, 'l'], [32, 22, 5, 9, 'l'], [38, 24, 4, 7, 'd'], [21, 34, 6, 9, 'd']],
  cama: [[6, 12, 6, 42, 'c'], [12, 32, 46, 12, 'w'], [14, 26, 14, 7, 'w'], [26, 32, 32, 12, 'l'], [12, 44, 46, 5, 'd'], [8, 54, 4, 4, 'k'], [54, 49, 4, 9, 'k']],
  mesita: [[16, 24, 32, 30, 'c'], [20, 28, 24, 10, 'd'], [30, 32, 4, 2, 'w'], [20, 42, 24, 9, 'l'], [18, 54, 4, 6, 'k'], [42, 54, 4, 6, 'k']],
  armario: [[12, 6, 40, 48, 'c'], [15, 9, 15, 42, 'd'], [34, 9, 15, 42, 'd'], [28, 28, 2, 6, 'w'], [34, 28, 2, 6, 'w'], [14, 54, 5, 4, 'k'], [45, 54, 5, 4, 'k']],
  escritorio: [[6, 22, 52, 5, 'l'], [8, 27, 4, 30, 'c'], [38, 27, 18, 18, 'd'], [44, 34, 6, 2, 'w'], [52, 45, 4, 12, 'c']],
  comoda: [[8, 22, 48, 30, 'c'], [11, 25, 42, 7, 'd'], [11, 34, 42, 7, 'd'], [11, 43, 42, 7, 'd'], [29, 27, 6, 2, 'w'], [29, 36, 6, 2, 'w'], [29, 45, 6, 2, 'w'], [10, 52, 5, 6, 'k'], [49, 52, 5, 6, 'k']],
  banco: [[6, 30, 52, 6, 'l'], [10, 36, 5, 20, 'c'], [49, 36, 5, 20, 'c'], [15, 42, 34, 3, 'd']],
  tv: [[12, 8, 40, 20, 'k'], [14, 10, 36, 16, 'g'], [28, 28, 8, 3, 'k'], [4, 31, 56, 20, 'c'], [7, 34, 24, 14, 'd'], [33, 34, 24, 14, 'd'], [6, 51, 5, 6, 'k'], [53, 51, 5, 6, 'k']],
  aparador: [[6, 20, 52, 30, 'c'], [9, 23, 14, 24, 'd'], [25, 23, 14, 24, 'd'], [41, 23, 14, 24, 'd'], [20, 33, 2, 6, 'w'], [25, 33, 2, 6, 'w'], [10, 50, 4, 8, 'k'], [50, 50, 4, 8, 'k']],
  zapatero: [[16, 10, 32, 44, 'c'], [19, 13, 26, 12, 'd'], [19, 27, 26, 12, 'd'], [19, 41, 26, 10, 'd'], [18, 54, 5, 4, 'k'], [41, 54, 5, 4, 'k']],
  espejo: [[18, 4, 28, 52, 'c'], [21, 7, 22, 46, 'g'], [24, 10, 3, 18, 'w'], [20, 56, 6, 4, 'k'], [38, 56, 6, 4, 'k']],
  perchero: [[30, 6, 4, 50, 'c'], [22, 10, 8, 3, 'c'], [34, 10, 8, 3, 'c'], [22, 20, 8, 3, 'c'], [34, 20, 8, 3, 'c'], [20, 56, 24, 4, 'd']],
  consola: [[8, 24, 48, 5, 'l'], [12, 29, 40, 8, 'd'], [29, 32, 6, 2, 'w'], [10, 37, 4, 19, 'c'], [50, 37, 4, 19, 'c']],
};
const FAMILIA = {
  'Sofá': 'sofa', 'Butaca': 'butaca', 'Mesa de comedor': 'mesa', 'Mesa de centro': 'centro', 'Silla de comedor': 'silla',
  'Silla de oficina': 'oficina', 'Estantería': 'estanteria', 'Cama': 'cama', 'Mesita de noche': 'mesita', 'Armario': 'armario',
  'Escritorio': 'escritorio', 'Cómoda': 'comoda', 'Banco': 'banco', 'Mueble TV': 'tv', 'Aparador': 'aparador',
  'Zapatero': 'zapatero', 'Espejo': 'espejo', 'Perchero': 'perchero', 'Consola': 'consola',
};
function iconoMueble(cat, hex) {
  const tonos = { c: hex, d: sombrear(hex, -0.25), l: sombrear(hex, 0.28), w: '#f7f4ea', g: '#bfe6f2', k: '#2b2b3a' };
  const formas = (FORMAS[FAMILIA[cat]] || FORMAS.banco)
    .map(([x, y, w, h, t]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${tonos[t]}" stroke="#1a1530" stroke-width="1"/>`).join('');
  return `<svg viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="58" width="56" height="2" fill="#000" opacity=".14"/>${formas}</svg>`;
}
const I = {
  buscar: '<svg viewBox="0 0 32 32"><path d="M2 8h10l2 3h16v17H2z" fill="#f6c844" stroke="#6b4e00"/><circle cx="19" cy="19" r="5" fill="#cfeeff" stroke="#222" stroke-width="2"/><path d="M23 23l6 6" stroke="#222" stroke-width="3"/></svg>',
  fav: '<svg viewBox="0 0 32 32"><path d="M2 8h10l2 3h16v17H2z" fill="#f6c844" stroke="#6b4e00"/><path d="M16 12l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.7-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#fff6a8" stroke="#a66d00"/></svg>',
  comparar: '<svg viewBox="0 0 32 32"><rect x="2" y="6" width="14" height="18" fill="#fff" stroke="#222"/><rect x="16" y="9" width="14" height="18" fill="#cfeeff" stroke="#222"/><path d="M5 11h8M5 15h8M5 19h6M19 14h8M19 18h8M19 22h6" stroke="#555"/></svg>',
  stats: '<svg viewBox="0 0 32 32"><rect x="2" y="3" width="28" height="26" fill="#fff" stroke="#222"/><rect x="6" y="18" width="5" height="8" fill="#3b2fd1"/><rect x="13" y="11" width="5" height="15" fill="#1c9b4a"/><rect x="20" y="15" width="5" height="11" fill="#ef8a17"/></svg>',
  hueco: '<svg viewBox="0 0 32 32"><rect x="5" y="6" width="22" height="16" fill="#fff" stroke="#222" stroke-dasharray="3 2"/><path d="M5 27h22M5 25v4M27 25v4M30 6v16M28 6h4M28 22h4" stroke="#c0262d" stroke-width="1.5"/></svg>',
  info: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#3b82ff" stroke="#10206b" stroke-width="2"/><rect x="14" y="13" width="4" height="10" fill="#fff"/><rect x="14" y="8" width="4" height="4" fill="#fff"/></svg>',
  papelera: '<svg viewBox="0 0 32 32"><path d="M8 9h16l-2 19H10z" fill="#e8f1f8" stroke="#334"/><path d="M6 9h20M13 6h6" stroke="#334" stroke-width="2"/><path d="M13 13v11M16 13v11M19 13v11" stroke="#9ab"/></svg>',
  mueble: '<svg viewBox="0 0 32 32"><rect x="3" y="12" width="26" height="10" fill="#c8a46e" stroke="#3a2a10"/><rect x="5" y="22" width="3" height="5" fill="#3a2a10"/><rect x="24" y="22" width="3" height="5" fill="#3a2a10"/><rect x="6" y="6" width="20" height="6" fill="#a3834f" stroke="#3a2a10"/></svg>',
};

/* ───────────── gestor de ventanas ───────────── */
const ventanas = new Map();
let zTop = 10, activaId = null, cascada = 0;
const escritorio = $('#escritorio');
const capa = $('#ventanas');

function enfocar(id) {
  const v = ventanas.get(id); if (!v) return;
  v.el.classList.remove('min'); v.el.style.zIndex = ++zTop; activaId = id;
  ventanas.forEach((w, k) => { w.el.classList.toggle('activa', k === id); w.tarea.classList.toggle('on', k === id); });
}
function cerrar(id) {
  const v = ventanas.get(id); if (!v) return;
  v.el.remove(); v.tarea.remove(); ventanas.delete(id);
  if (v.alCerrar) v.alCerrar();
  const resto = [...ventanas.entries()].filter(([, w]) => !w.el.classList.contains('min')).pop();
  if (resto) enfocar(resto[0]);
}
function minimizar(id) {
  const v = ventanas.get(id); v.el.classList.add('min'); v.tarea.classList.remove('on');
  const resto = [...ventanas.entries()].filter(([k, w]) => k !== id && !w.el.classList.contains('min')).pop();
  if (resto) enfocar(resto[0]);
}
const maximizar = id => ventanas.get(id).el.classList.toggle('max');

function crearVentana({ id, titulo, icono, w = 600, h = 420, x, y, html = '', alCerrar, maxi = false }) {
  if (ventanas.has(id)) { enfocar(id); return ventanas.get(id); }
  const dw = escritorio.clientWidth, dh = escritorio.clientHeight;
  w = Math.min(w, dw - 8); h = Math.min(h, dh - 8);
  cascada = (cascada + 1) % 8;
  x = x ?? Math.max(4, Math.min(dw - w - 4, 130 + cascada * 28));
  y = y ?? Math.max(4, Math.min(dh - h - 4, 24 + cascada * 26));
  const el = document.createElement('div');
  el.className = 'ventana'; el.id = 'v-' + id; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  el.innerHTML = `<div class="titulo">${icono}<span class="txt">${esc(titulo)}</span>
    <div class="ctrl"><button data-a="min" title="Minimizar">_</button><button data-a="max" title="Maximizar">▫</button><button data-a="x" title="Cerrar">✕</button></div></div>${html}<div class="grip"></div>`;
  capa.appendChild(el);
  const tarea = document.createElement('button');
  tarea.className = 'btn-2000 tarea'; tarea.innerHTML = `${icono}<span>${esc(titulo)}</span>`;
  $('#tareas').appendChild(tarea);
  const v = { el, tarea, alCerrar };
  ventanas.set(id, v);

  tarea.onclick = () => {
    if (el.classList.contains('min') || activaId !== id) enfocar(id); else minimizar(id);
  };
  el.addEventListener('pointerdown', () => { if (activaId !== id) enfocar(id); }, true);
  el.querySelector('.ctrl').addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'x') cerrar(id); else if (a === 'min') minimizar(id); else if (a === 'max') maximizar(id);
  });
  const tit = $('.titulo', el);
  tit.addEventListener('dblclick', e => { if (!e.target.closest('.ctrl')) maximizar(id); });
  tit.addEventListener('pointerdown', e => {
    if (e.target.closest('.ctrl') || el.classList.contains('max')) return;
    const ox = e.clientX - el.offsetLeft, oy = e.clientY - el.offsetTop;
    tit.setPointerCapture(e.pointerId);
    const mv = ev => {
      el.style.left = Math.max(-el.offsetWidth + 80, Math.min(escritorio.clientWidth - 80, ev.clientX - ox)) + 'px';
      el.style.top = Math.max(0, Math.min(escritorio.clientHeight - 24, ev.clientY - oy)) + 'px';
    };
    const up = () => { tit.removeEventListener('pointermove', mv); tit.removeEventListener('pointerup', up); };
    tit.addEventListener('pointermove', mv); tit.addEventListener('pointerup', up);
  });
  $('.grip', el).addEventListener('pointerdown', e => {
    e.preventDefault(); const g = e.currentTarget; g.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY, sw = el.offsetWidth, sh = el.offsetHeight;
    const mv = ev => {
      el.style.width = Math.max(300, sw + ev.clientX - sx) + 'px';
      el.style.height = Math.max(160, sh + ev.clientY - sy) + 'px';
    };
    const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up);
  });
  if (maxi) el.classList.add('max');
  enfocar(id);
  return v;
}

/* ───────────── estado ───────────── */
const FAV = new Set(leer('mx_fav', []));
const CMP = new Set();
const CACHE = new Map();
let FACETAS = null;
let seleccion = null;

const E = {
  q: '', categoria: new Set(), color: new Set(), material: '', estilo: '', habitacion: '',
  precio_min: '', precio_max: '', ancho_max: '', fondo_max: '', alto_max: '',
  valoracion_min: '', entrega_max: '', montaje_max: '', sostenibilidad_min: '',
  flags: {}, ordenar: 'auto', pagina: 1, por_pagina: 12, vista: leer('mx_vista', 'iconos'),
};
const FLAGS = { en_stock: 'En stock', oferta: 'En oferta', envio_gratis: 'Envío gratis', nuevo: 'Novedades', modular: 'Modular', extensible: 'Extensible', exterior: 'Exterior' };
const DESC_DEF = new Set(['valoracion', 'novedad', 'ventas', 'descuento', 'sostenibilidad', 'stock']);

function qs() {
  const p = new URLSearchParams();
  if (E.q.trim()) p.set('q', E.q.trim());
  ['categoria', 'color'].forEach(k => E[k].size && p.set(k, [...E[k]].join(',')));
  ['material', 'estilo', 'habitacion', 'precio_min', 'precio_max', 'ancho_max', 'fondo_max', 'alto_max',
    'valoracion_min', 'entrega_max', 'montaje_max', 'sostenibilidad_min'].forEach(k => E[k] !== '' && p.set(k, E[k]));
  Object.entries(E.flags).forEach(([k, v]) => v && p.set(k, '1'));
  if (E.ordenar !== 'auto') { const [o, d] = E.ordenar.split(':'); p.set('ordenar', o); if (d) p.set('orden', d); }
  p.set('pagina', E.pagina); p.set('por_pagina', E.por_pagina);
  return p.toString();
}

/* ───────────── ventana principal ───────────── */
let ui = {};
let seq = 0;

const MENUS = () => ({
  Archivo: [['Exportar resultados a CSV…', 'csv'], ['-'], ['Cerrar', 'cerrar']],
  Edición: [['Quitar todos los filtros', 'reset'], ['Sorpréndeme', 'azar']],
  Ver: [['Iconos grandes', 'v:iconos', E.vista === 'iconos'], ['Detalles', 'v:detalles', E.vista === 'detalles'], ['-'],
    ['12 por página', 'pp:12', E.por_pagina === 12], ['24 por página', 'pp:24', E.por_pagina === 24], ['48 por página', 'pp:48', E.por_pagina === 48]],
  Herramientas: [['¿Cabe en mi hueco?…', 'hueco'], ['Comparador…', 'comparar'], ['Estadísticas…', 'stats']],
  Favoritos: [['Ver favoritos', 'favs'], ['Añadir seleccionado', 'favsel']],
  Ayuda: [['Atajos de teclado', 'atajos'], ['Acerca de Muebles Explorer…', 'acerca']],
});

function abrirPrincipal() {
  const dw = escritorio.clientWidth, dh = escritorio.clientHeight;
  const v = crearVentana({
    id: 'main', titulo: 'Muebles Explorer — Buscador', icono: I.mueble, x: 104, y: 10,
    w: Math.min(1240, dw - 118), h: dh - 22, maxi: dw < 820,
    html: `
    <div class="menubar">${Object.keys(MENUS()).map(n => `<div class="m" data-m="${n}">${n}</div>`).join('')}</div>
    <div class="toolbar">
      <button class="boton" data-t="buscar"><b>🔍</b> Buscar</button>
      <button class="boton" data-t="reset">✖ Quitar filtros</button><span class="sep"></span>
      <button class="boton" data-t="v:iconos">▦ Iconos</button>
      <button class="boton" data-t="v:detalles">☰ Detalles</button><span class="sep"></span>
      <button class="boton" data-t="favs">★ Favoritos <span class="nfav"></span></button>
      <button class="boton" data-t="comparar">⚖ Comparar <span class="ncmp"></span></button><span class="sep"></span>
      <button class="boton" data-t="hueco">📏 Mi hueco</button>
      <button class="boton" data-t="stats">📊 Estadísticas</button>
      <button class="boton" data-t="azar">🎲 Sorpréndeme</button>
    </div>
    <div class="direccion"><label>Dirección</label>
      <div class="ruta hundido"><span class="camino"></span><input type="search" list="sug" autocomplete="off" placeholder="Busca lo que quieras: sofá gris, roble, mesita, eco…  ( / )"></div>
      <button class="boton pri" data-t="buscar">Ir</button><datalist id="sug"></datalist></div>
    <div class="cuerpo">
      <aside class="panel-filtros"><h4>Filtros · Tareas de búsqueda</h4><div class="filtros"></div></aside>
      <section class="zona-res"><div class="barra-activos"></div><div class="res-scroll" tabindex="0"></div><div class="paginacion"></div></section>
    </div>
    <div class="estado"><div class="e1">Listo</div><div class="e2"></div><div class="e3">🖥 Mi PC</div></div>`,
  });
  ui = {
    el: v.el, filtros: $('.filtros', v.el), activos: $('.barra-activos', v.el), res: $('.res-scroll', v.el),
    pag: $('.paginacion', v.el), input: $('.ruta input', v.el), camino: $('.camino', v.el), zona: $('.zona-res', v.el),
    e1: $('.e1', v.el), e2: $('.e2', v.el),
  };
  montarMenus(v.el);
  $('.toolbar', v.el).addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) accion(b.dataset.t); });
  $('.direccion', v.el).addEventListener('click', e => { if (e.target.closest('[data-t]')) { E.q = ui.input.value; E.pagina = 1; cargar(); } });
  ui.input.addEventListener('input', debounce(() => { E.q = ui.input.value; E.pagina = 1; cargar(); sugerir(); }, 220));
  ui.input.addEventListener('keydown', e => { if (e.key === 'Enter') { E.q = ui.input.value; E.pagina = 1; cargar(); } });
  ui.res.addEventListener('click', clickResultados);
  ui.res.addEventListener('dblclick', e => { const t = e.target.closest('[data-id]'); if (t && !e.target.closest('.btn-mini')) abrirProp(t.dataset.id); });
  ui.activos.addEventListener('click', e => { const p = e.target.closest('.pildora'); if (p) quitarFiltro(p.dataset.f); });
  ui.pag.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (b && !b.disabled) { E.pagina = +b.dataset.p; cargar(); ui.res.scrollTop = 0; }
  });
  construirFiltros();
  cargar();
}

async function sugerir() {
  const q = ui.input.value.trim(); if (q.length < 1) return;
  try {
    const s = await api('/api/sugerencias?q=' + encodeURIComponent(q.split(/\s+/).pop()));
    const base = q.split(/\s+/).slice(0, -1).join(' ');
    $('#sug', ui.el).innerHTML = s.map(x => `<option value="${esc((base ? base + ' ' : '') + x.texto)}">${esc(x.tipo)}</option>`).join('');
  } catch (e) { /* ok */ }
}

function montarMenus(root) {
  const barra = $('.menubar', root); let abierto = null;
  const cerrarM = () => { $$('.desplegable', barra).forEach(d => d.remove()); $$('.m', barra).forEach(m => m.classList.remove('abierto')); abierto = null; };
  const abrir = m => {
    cerrarM(); m.classList.add('abierto'); abierto = m.dataset.m;
    const d = document.createElement('div'); d.className = 'desplegable';
    d.innerHTML = MENUS()[abierto].map(([t, a, on]) => t === '-' ? '<hr>' : `<div data-a="${a}" class="${on ? 'chk' : ''}">${t}</div>`).join('');
    m.appendChild(d);
  };
  barra.addEventListener('click', e => {
    const item = e.target.closest('.desplegable [data-a]');
    if (item) { const a = item.dataset.a; cerrarM(); accion(a); return; }
    const m = e.target.closest('.m'); if (!m) return;
    abierto === m.dataset.m ? cerrarM() : abrir(m);
  });
  barra.addEventListener('mouseover', e => { const m = e.target.closest('.m'); if (m && abierto && abierto !== m.dataset.m) abrir(m); });
  document.addEventListener('pointerdown', e => { if (abierto && !e.target.closest('.menubar')) cerrarM(); });
}

function accion(a) {
  if (a === 'buscar') { E.q = ui.input.value; E.pagina = 1; cargar(); }
  else if (a === 'reset') resetear();
  else if (a.startsWith('v:')) { E.vista = a.slice(2); guardar('mx_vista', E.vista); render(); marcarVista(); }
  else if (a.startsWith('pp:')) { E.por_pagina = +a.slice(3); E.pagina = 1; cargar(); }
  else if (a === 'favs') abrirFavs();
  else if (a === 'favsel') { if (seleccion) alternarFav(seleccion); else aviso('Selecciona un mueble primero.'); }
  else if (a === 'comparar') abrirComparar();
  else if (a === 'stats') abrirStats();
  else if (a === 'hueco') abrirHueco();
  else if (a === 'azar') { const ids = [...CACHE.keys()]; if (ids.length) abrirProp(ids[Math.floor(Math.random() * ids.length)]); }
  else if (a === 'csv') window.location = '/api/exportar.csv?' + qs();
  else if (a === 'cerrar') cerrar('main');
  else if (a === 'atajos') dialogoSimple('atajos', 'Atajos de teclado', I.info, `<p><b>/</b> enfocar el buscador<br><b>Enter</b> abrir propiedades del seleccionado<br><b>F</b> añadir/quitar favorito<br><b>C</b> añadir/quitar del comparador<br><b>Esc</b> quitar selección<br>Doble clic en un mueble: propiedades</p>`, 340, 220);
  else if (a === 'acerca') dialogoSimple('acerca', 'Acerca de Muebles Explorer', I.info, `<p><b>Muebles Explorer 2000</b><br>Edición «Flow Vacano»<br><br>Buscador con búsqueda tolerante a tildes y erratas, filtros combinables, comparador, favoritos y estadísticas.<br><br>Hecho con Flask + JSON.</p>`, 380, 250);
}

function marcarVista() { $$('[data-t^="v:"]', ui.el).forEach(b => b.classList.toggle('on', b.dataset.t === 'v:' + E.vista)); }

function resetear() {
  Object.assign(E, { q: '', material: '', estilo: '', habitacion: '', precio_min: '', precio_max: '', ancho_max: '', fondo_max: '', alto_max: '', valoracion_min: '', entrega_max: '', montaje_max: '', sostenibilidad_min: '', ordenar: 'auto', pagina: 1 });
  E.categoria.clear(); E.color.clear(); E.flags = {};
  ui.input.value = ''; construirFiltros(); cargar();
}

/* ───────────── filtros ───────────── */
async function construirFiltros() {
  if (!FACETAS) FACETAS = await api('/api/facetas');
  const F = FACETAS, r = F.rangos;
  const sel = (k, opciones, vacio = 'Cualquiera') =>
    `<select data-k="${k}"><option value="">${vacio}</option>${opciones.map(([v, t]) => `<option value="${esc(v)}" ${String(E[k]) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const lista = obj => Object.entries(obj).map(([k, n]) => [k, `${k} (${n})`]);
  ui.filtros.innerHTML = `
  <fieldset><legend>Ordenar por</legend>
    <select data-k="ordenar">${[
      ['auto', 'Relevancia / nombre'], ['precio:asc', 'Precio: menor a mayor'], ['precio:desc', 'Precio: mayor a menor'], ['valoracion:desc', 'Mejor valorados'],
      ['ventas:desc', 'Más vendidos'], ['novedad:desc', 'Novedades'], ['descuento:desc', 'Mayor descuento'], ['sostenibilidad:desc', 'Más sostenibles'],
      ['ancho:asc', 'Ancho: menor a mayor'], ['volumen:asc', 'Más compactos'], ['entrega:asc', 'Entrega más rápida'], ['ajuste:desc', 'Mejor ajuste a mi hueco']]
      .map(([v, t]) => `<option value="${v}" ${E.ordenar === v ? 'selected' : ''}>${t}</option>`).join('')}</select></fieldset>
  <fieldset><legend>Categoría</legend><div class="chk-lista hundido">${Object.entries(F.categorias).sort().map(([c, n]) =>
    `<label><input type="checkbox" data-set="categoria" value="${esc(c)}" ${E.categoria.has(c) ? 'checked' : ''}>${esc(c)}<span class="n">${n}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Precio (€)</legend><div class="fila"><input type="number" data-k="precio_min" min="0" placeholder="desde ${r.precio[0]}" value="${E.precio_min}"><span>–</span><input type="number" data-k="precio_max" min="0" placeholder="hasta ${r.precio[1]}" value="${E.precio_max}"></div></fieldset>
  <fieldset><legend>Medidas máximas (cm)</legend>
    <div class="fila"><label>Ancho</label><input type="number" data-k="ancho_max" min="0" placeholder="${r.ancho[1]}" value="${E.ancho_max}"></div>
    <div class="fila"><label>Fondo</label><input type="number" data-k="fondo_max" min="0" placeholder="${r.fondo[1]}" value="${E.fondo_max}"></div>
    <div class="fila"><label>Alto</label><input type="number" data-k="alto_max" min="0" placeholder="${r.alto[1]}" value="${E.alto_max}"></div></fieldset>
  <fieldset><legend>Color</legend><div class="chips">${Object.entries(F.colores_hex).map(([c, h]) =>
    `<div class="chip-color ${E.color.has(c) ? 'on' : ''}" data-set="color" data-v="${esc(c)}" title="${esc(c)}" style="background:${h}"></div>`).join('')}</div></fieldset>
  <fieldset><legend>Estilo y material</legend>
    <div class="fila"><label>Estilo</label>${sel('estilo', lista(F.estilos))}</div>
    <div class="fila"><label>Material</label>${sel('material', lista(F.materiales))}</div>
    <div class="fila"><label>Estancia</label>${sel('habitacion', lista(F.habitaciones))}</div></fieldset>
  <fieldset><legend>Calidad y logística</legend>
    <div class="fila"><label>Opinión</label>${sel('valoracion_min', [[3.5, '3,5 ★ o más'], [4, '4 ★ o más'], [4.5, '4,5 ★ o más']])}</div>
    <div class="fila"><label>Entrega</label>${sel('entrega_max', [[3, 'En 3 días'], [7, 'En 1 semana'], [14, 'En 2 semanas']])}</div>
    <div class="fila"><label>Montaje</label>${sel('montaje_max', [[1, 'Fácil o ninguno'], [2, 'Hasta medio']])}</div>
    <div class="fila"><label>Eco</label>${sel('sostenibilidad_min', [[50, '50+ puntos'], [70, '70+ puntos'], [85, '85+ puntos']])}</div></fieldset>
  <fieldset><legend>Solo mostrar</legend>${Object.entries(FLAGS).map(([k, t]) =>
    `<label class="opcion"><input type="checkbox" data-flag="${k}" ${E.flags[k] ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>
  <button class="boton" data-reset style="width:100%">Restablecer filtros</button>`;
  if (!ui.filtros.dataset.ok) {
    ui.filtros.dataset.ok = 1;
    const cambio = debounce(() => { E.pagina = 1; cargar(); }, 260);
    ui.filtros.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.k) { E[t.dataset.k] = t.value; cambio(); }
      else if (t.dataset.flag) { E.flags[t.dataset.flag] = t.checked; cambio(); }
      else if (t.dataset.set) { t.checked ? E[t.dataset.set].add(t.value) : E[t.dataset.set].delete(t.value); cambio(); }
    });
    ui.filtros.addEventListener('click', e => {
      const c = e.target.closest('.chip-color');
      if (c) { const v = c.dataset.v; E.color.has(v) ? E.color.delete(v) : E.color.add(v); c.classList.toggle('on'); cambio(); }
      if (e.target.closest('[data-reset]')) resetear();
    });
  }
  marcarVista();
}

function quitarFiltro(f) {
  const [tipo, clave, valor] = f.split('|');
  if (tipo === 'set') E[clave].delete(valor);
  else if (tipo === 'flag') delete E.flags[clave];
  else if (clave === 'q') { E.q = ''; ui.input.value = ''; }
  else E[clave] = clave === 'ordenar' ? 'auto' : '';
  E.pagina = 1; construirFiltros(); cargar();
}

function pildoras() {
  const p = [];
  if (E.q.trim()) p.push(['k|q', `Texto: “${E.q.trim()}”`]);
  E.categoria.forEach(v => p.push([`set|categoria|${v}`, v]));
  E.color.forEach(v => p.push([`set|color|${v}`, `Color ${v}`]));
  const kv = { material: 'Material', estilo: 'Estilo', habitacion: 'Estancia' };
  Object.entries(kv).forEach(([k, t]) => E[k] && p.push([`k|${k}`, `${t}: ${E[k]}`]));
  if (E.precio_min !== '') p.push(['k|precio_min', `Desde ${E.precio_min} €`]);
  if (E.precio_max !== '') p.push(['k|precio_max', `Hasta ${E.precio_max} €`]);
  ['ancho', 'fondo', 'alto'].forEach(d => E[d + '_max'] !== '' && p.push([`k|${d}_max`, `${d[0].toUpperCase() + d.slice(1)} ≤ ${E[d + '_max']} cm`]));
  if (E.valoracion_min !== '') p.push(['k|valoracion_min', `${E.valoracion_min}★+`]);
  if (E.entrega_max !== '') p.push(['k|entrega_max', `Entrega ≤ ${E.entrega_max} d`]);
  if (E.montaje_max !== '') p.push(['k|montaje_max', 'Montaje sencillo']);
  if (E.sostenibilidad_min !== '') p.push(['k|sostenibilidad_min', `Eco ${E.sostenibilidad_min}+`]);
  Object.entries(E.flags).forEach(([k, v]) => v && p.push([`flag|${k}`, FLAGS[k]]));
  return p;
}

/* ───────────── carga y render ───────────── */
let ULTIMO = null;
async function cargar() {
  const mi = ++seq; ui.zona.classList.add('cargando');
  try {
    const d = await api('/api/muebles?' + qs());
    if (mi !== seq) return;
    ULTIMO = d; d.resultados.forEach(m => CACHE.set(m.id_mueble, m));
    render();
  } catch (e) {
    ui.res.innerHTML = '<div class="vacio"><b>Error de conexión con el servidor.</b><br>¿Sigue corriendo Flask?</div>';
  } finally { if (mi === seq) ui.zona.classList.remove('cargando'); }
}

const PRIO = ['agotado', 'oferta', 'nuevo', 'más vendido', 'mejor valorado', 'eco', 'pocas unidades', 'envío gratis', 'montaje fácil', 'exterior', 'modular', 'extensible'];
function etqs(m, max = 3) {
  const t = [...m.etiquetas].sort((a, b) => PRIO.indexOf(a) - PRIO.indexOf(b)).slice(0, max);
  return t.map(x => `<span class="etq ${x === 'pocas unidades' ? 'poco' : x}">${x === 'oferta' ? '−' + m.descuento_pct + '%' : x}</span>`).join('');
}
const precioHTML = m => `<span class="precio">${eur(m.precio)}${m.precio_original ? `<s>${eur(m.precio_original)}</s>` : ''}</span>`;

function render() {
  if (!ULTIMO) return;
  const d = ULTIMO, ms = d.resultados, r = d.resumen;
  const cats = [...E.categoria];
  ui.camino.textContent = `C:\\Muebles\\${cats.length ? cats.join('+') : 'Todo'}\\`;
  ui.activos.innerHTML = pildoras().map(([f, t]) => `<span class="pildora" data-f="${esc(f)}" title="Quitar filtro">${esc(t)}</span>`).join('') ||
    '<span style="color:#777">Sin filtros activos — mostrando todo el catálogo</span>';

  if (!ms.length) {
    ui.res.innerHTML = `<div class="vacio">${I.papelera.replace('<svg', '<svg width="64" height="64"')}<h3>No hay nada que mostrar</h3><p>Ningún mueble cumple todos los filtros.<br>Prueba a quitar alguno o revisa la ortografía.</p><button class="boton" data-reset2>Quitar filtros</button></div>`;
    $('[data-reset2]', ui.res).onclick = resetear;
  } else if (E.vista === 'iconos') {
    ui.res.innerHTML = `<div class="rejilla">${ms.map(tarjeta).join('')}</div>`;
  } else ui.res.innerHTML = tablaDetalles(ms);

  const pg = d.paginas;
  ui.pag.innerHTML = pg > 1 ? `<button class="boton" data-p="1" ${d.pagina === 1 ? 'disabled' : ''}>«</button><button class="boton" data-p="${d.pagina - 1}" ${d.pagina === 1 ? 'disabled' : ''}>‹ Anterior</button>
    <span>Página <b>${d.pagina}</b> de ${pg}</span><button class="boton" data-p="${d.pagina + 1}" ${d.pagina === pg ? 'disabled' : ''}>Siguiente ›</button><button class="boton" data-p="${pg}" ${d.pagina === pg ? 'disabled' : ''}>»</button>` : '';
  ui.pag.hidden = pg <= 1;
  ui.e1.textContent = `${d.total} objeto${d.total === 1 ? '' : 's'}` + (r.total ? ` · ${r.en_stock} en stock` : '');
  ui.e2.textContent = r.total ? `Precio medio ${eur(r.precio_medio)} · ${eur(r.precio_min)}–${eur(r.precio_max)} · Opinión media ${String(r.valoracion_media).replace('.', ',')}★` : '';
  refrescarContadores(); marcarSel(); marcarVista();
}

function tarjeta(m) {
  const d = m.dimensiones_cm;
  return `<div class="tarjeta" data-id="${m.id_mueble}">
    <div class="btn-mini cmp ${CMP.has(m.id_mueble) ? 'on' : ''}" data-cmp title="Comparar">⚖</div>
    <div class="btn-mini fav ${FAV.has(m.id_mueble) ? 'on' : ''}" data-fav title="Favorito">${FAV.has(m.id_mueble) ? '★' : '☆'}</div>
    <div class="foto">${iconoMueble(m.categoria, m.color_hex)}<div class="etqs">${etqs(m)}</div></div>
    <div class="nombre">${esc(m.nombre)}</div>
    <div class="sub">${esc(m.categoria)} · ${esc(m.color)}</div>
    <div class="dim">${dims(d)}</div>
    <div>${precioHTML(m)}</div>
    <div class="estrellas">${estrellas(m.valoracion.media)} <small>${String(m.valoracion.media).replace('.', ',')} (${m.valoracion.num_resenas})</small></div>
    ${m.relevancia ? `<div class="dim">relevancia ${m.relevancia}</div>` : ''}</div>`;
}

const COLS = [
  ['nombre', 'Nombre', m => `<span class="dot" style="background:${m.color_hex}"></span>${esc(m.nombre)}`],
  ['categoria', 'Categoría', m => esc(m.categoria)],
  ['precio', 'Precio', m => eur(m.precio), 1],
  ['ancho', 'Ancho', m => m.dimensiones_cm.ancho, 1],
  ['fondo', 'Fondo', m => m.dimensiones_cm.fondo, 1],
  ['alto', 'Alto', m => m.dimensiones_cm.alto, 1],
  ['', 'Color', m => esc(m.color)],
  ['', 'Material', m => esc(m.familia_material)],
  ['', 'Estilo', m => esc(m.estilo)],
  ['valoracion', 'Opinión', m => '★ ' + String(m.valoracion.media).replace('.', ','), 1],
  ['sostenibilidad', 'Eco', m => m.sostenibilidad.puntuacion, 1],
  ['stock', 'Stock', m => m.stock, 1],
  ['entrega', 'Entrega', m => m.plazo_entrega_dias + ' d', 1],
];
function tablaDetalles(ms) {
  const [oc, od] = E.ordenar.split(':');
  const flecha = k => k && k === oc ? ((od || (DESC_DEF.has(oc) ? 'desc' : 'asc')) === 'asc' ? ' ▲' : ' ▼') : '';
  return `<table class="detalles"><thead><tr><th></th>${COLS.map(([k, t]) => `<th data-ord="${k}">${t}${flecha(k)}</th>`).join('')}</tr></thead><tbody>${ms.map(m =>
    `<tr class="fila-d" data-id="${m.id_mueble}"><td data-fav style="cursor:default">${FAV.has(m.id_mueble) ? '★' : '☆'}</td>${COLS.map(([, , f, n]) => `<td class="${n ? 'num' : ''}">${f(m)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function clickResultados(e) {
  const th = e.target.closest('th[data-ord]');
  if (th && th.dataset.ord) {
    const k = th.dataset.ord, [oc, od] = E.ordenar.split(':');
    const actual = oc === k ? (od || (DESC_DEF.has(k) ? 'desc' : 'asc')) : null;
    E.ordenar = `${k}:${actual ? (actual === 'asc' ? 'desc' : 'asc') : (DESC_DEF.has(k) ? 'desc' : 'asc')}`;
    E.pagina = 1; construirFiltros(); cargar(); return;
  }
  const t = e.target.closest('[data-id]'); if (!t) return;
  const id = t.dataset.id;
  if (e.target.closest('[data-fav]')) { alternarFav(id); return; }
  if (e.target.closest('[data-cmp]')) { alternarCmp(id); return; }
  seleccion = id; marcarSel();
}
function marcarSel() {
  $$('.tarjeta, .fila-d', ui.res).forEach(t => t.classList.toggle('sel', t.dataset.id === seleccion));
  const m = CACHE.get(seleccion);
  if (m) ui.e1.textContent = `${m.nombre} — ${m.categoria} · ${eur(m.precio)} · ${dims(m.dimensiones_cm)}`;
}

/* ───────────── favoritos / comparador ───────────── */
function refrescarContadores() {
  $('#bandeja-fav').textContent = '★ ' + FAV.size;
  if (ui.el) { $('.nfav', ui.el).textContent = FAV.size ? `(${FAV.size})` : ''; $('.ncmp', ui.el).textContent = CMP.size ? `(${CMP.size})` : ''; }
}
function alternarFav(id) {
  FAV.has(id) ? FAV.delete(id) : FAV.add(id); guardar('mx_fav', [...FAV]);
  $$(`[data-id="${id}"] [data-fav]`).forEach(b => { b.classList.toggle('on', FAV.has(id)); if (!b.matches('td')) b.textContent = FAV.has(id) ? '★' : '☆'; else b.textContent = FAV.has(id) ? '★' : '☆'; });
  refrescarContadores(); aviso(FAV.has(id) ? `★ ${CACHE.get(id)?.nombre ?? id} añadido a favoritos` : 'Quitado de favoritos');
  if (ventanas.has('favs')) abrirFavs(true);
}
function alternarCmp(id) {
  if (CMP.has(id)) CMP.delete(id);
  else { if (CMP.size >= 4) return aviso('Máximo 4 muebles en el comparador.'); CMP.add(id); }
  $$(`[data-id="${id}"] [data-cmp]`).forEach(b => b.classList.toggle('on', CMP.has(id)));
  refrescarContadores(); aviso(CMP.has(id) ? `⚖ ${CACHE.get(id)?.nombre ?? id} añadido al comparador (${CMP.size})` : 'Quitado del comparador');
  if (ventanas.has('comparar')) abrirComparar(true);
}

async function abrirFavs(refrescar) {
  const v = crearVentana({ id: 'favs', titulo: 'Favoritos', icono: I.fav, w: 640, h: 440, html: '<div class="dialogo-cuerpo"><div class="panel-pestana hundido" style="background:#fff"></div><div class="botones-dlg"><button class="boton" data-cmpall>Comparar todos</button><button class="boton" data-cerrar>Cerrar</button></div></div>' });
  const cuerpo = $('.panel-pestana', v.el);
  if (!v.ok) {
    v.ok = true;
    v.el.addEventListener('click', e => {
      if (e.target.closest('[data-cerrar]')) cerrar('favs');
      if (e.target.closest('[data-cmpall]')) { [...FAV].slice(0, 4).forEach(i => CMP.add(i)); refrescarContadores(); abrirComparar(true); }
      const q = e.target.closest('[data-quitar]'); if (q) alternarFav(q.dataset.quitar);
      const m = e.target.closest('.mini[data-id]'); if (m && !e.target.closest('[data-quitar]')) abrirProp(m.dataset.id);
    });
  }
  if (!FAV.size) { cuerpo.innerHTML = '<div class="vacio">Aún no tienes favoritos.<br>Pulsa la ☆ de cualquier mueble.</div>'; return; }
  const d = await api('/api/comparar?ids=' + [...FAV].join(','));
  d.muebles.forEach(m => CACHE.set(m.id_mueble, m));
  cuerpo.innerHTML = `<div class="mini-lista">${d.muebles.map(m => `<div class="mini" data-id="${m.id_mueble}">${iconoMueble(m.categoria, m.color_hex)}<br><b>${esc(m.nombre)}</b><br>${eur(m.precio)}<br><span class="estrellas">${estrellas(m.valoracion.media)}</span><br><a href="#" data-quitar="${m.id_mueble}" onclick="return false">quitar</a></div>`).join('')}</div>`;
}

const FILAS_CMP = [
  ['Precio', m => eur2(m.precio), m => m.precio, 'min'], ['Descuento', m => m.descuento_pct ? '−' + m.descuento_pct + '%' : '—', m => m.descuento_pct, 'max'],
  ['Opinión', m => `${String(m.valoracion.media).replace('.', ',')} ★ (${m.valoracion.num_resenas})`, m => m.valoracion.media, 'max'],
  ['Ancho', m => m.dimensiones_cm.ancho + ' cm'], ['Fondo', m => m.dimensiones_cm.fondo + ' cm'], ['Alto', m => m.dimensiones_cm.alto + ' cm'],
  ['Volumen', m => m.volumen_m3.toString().replace('.', ',') + ' m³', m => m.volumen_m3, 'min'],
  ['Peso', m => String(m.peso_kg).replace('.', ',') + ' kg', m => m.peso_kg, 'min'],
  ['Material', m => esc(m.material_principal)], ['Estilo', m => esc(m.estilo)], ['Color', m => `<span class="dot" style="background:${m.color_hex}"></span>${esc(m.color)}`],
  ['Stock', m => m.stock + ' uds', m => m.stock, 'max'], ['Entrega', m => m.plazo_entrega_dias + ' días', m => m.plazo_entrega_dias, 'min'],
  ['Envío', m => m.envio_gratis ? 'Gratis' : eur2(m.coste_envio), m => m.coste_envio, 'min'], ['Garantía', m => m.garantia_anios + ' años', m => m.garantia_anios, 'max'],
  ['Montaje', m => m.montaje.minutos + ' min · ' + m.montaje.personas + ' pers.', m => m.montaje.minutos, 'min'],
  ['Sostenibilidad', m => m.sostenibilidad.puntuacion + '/100', m => m.sostenibilidad.puntuacion, 'max'],
  ['Huella CO₂', m => m.sostenibilidad.huella_co2_kg + ' kg', m => m.sostenibilidad.huella_co2_kg, 'min'],
  ['Ventas 30 días', m => m.ventas_30d, m => m.ventas_30d, 'max'],
];
async function abrirComparar(refrescar) {
  const v = crearVentana({ id: 'comparar', titulo: 'Comparador de muebles', icono: I.comparar, w: 820, h: 560, html: '<div class="dialogo-cuerpo"><div class="panel-pestana hundido" style="background:#fff;padding:0"></div><div class="botones-dlg"><button class="boton" data-vaciar>Vaciar</button><button class="boton" data-cerrar>Cerrar</button></div></div>' });
  const cuerpo = $('.panel-pestana', v.el);
  if (!v.ok) {
    v.ok = true;
    v.el.addEventListener('click', e => {
      if (e.target.closest('[data-cerrar]')) cerrar('comparar');
      if (e.target.closest('[data-vaciar]')) { CMP.clear(); $$('[data-cmp].on').forEach(b => b.classList.remove('on')); refrescarContadores(); abrirComparar(true); }
      const q = e.target.closest('[data-quitar]'); if (q) alternarCmp(q.dataset.quitar);
    });
  }
  if (!CMP.size) { cuerpo.innerHTML = '<div class="vacio">Añade hasta 4 muebles con el botón ⚖ de cada tarjeta<br>(o pulsa <b>C</b> con uno seleccionado).</div>'; return; }
  const d = await api('/api/comparar?ids=' + [...CMP].join(','));
  const ms = d.muebles;
  cuerpo.innerHTML = `<table class="comp"><thead><tr><th></th>${ms.map(m => `<td>${iconoMueble(m.categoria, m.color_hex)}<br><b>${esc(m.nombre)}</b><br>${esc(m.categoria)}<br><a href="#" data-quitar="${m.id_mueble}" onclick="return false">quitar</a></td>`).join('')}</tr></thead><tbody>${FILAS_CMP.map(([t, f, val, modo]) => {
    let mejor = null;
    if (val && ms.length > 1) { const vs = ms.map(val); const tgt = modo === 'min' ? Math.min(...vs) : Math.max(...vs); if (vs.filter(x => x === tgt).length < vs.length) mejor = tgt; }
    return `<tr><th>${t}</th>${ms.map(m => `<td class="${mejor !== null && val(m) === mejor ? 'mejor' : ''}">${f(m)}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table>`;
}

/* ───────────── propiedades ───────────── */
async function abrirProp(id) {
  const wid = 'prop-' + id; if (ventanas.has(wid)) return enfocar(wid);
  let m; try { m = await api('/api/muebles/' + id); } catch (e) { return aviso('No se pudo abrir ' + id); }
  CACHE.set(id, m);
  const s = m.sostenibilidad, mo = m.montaje, d = m.dimensiones_cm;
  const barra = (v, max, cls = '') => `<div class="barra-m ${cls}" title="${v}/${max}"><i style="width:${Math.max(2, v / max * 100)}%"></i></div>`;
  const DIF = ['Sin montaje', 'Fácil', 'Media', 'Complicado'];
  const sc = Math.min(300 / d.ancho, 120 / d.fondo);
  const stockTxt = m.stock === 0 ? `<span style="color:var(--rojo)">Agotado — reposición en ~${m.plazo_entrega_dias} días</span>` : `${m.stock} unidades (entrega en ${m.plazo_entrega_dias} días)`;
  const tabs = {
    General: `<div class="cabecera-prop"><div class="foto">${iconoMueble(m.categoria, m.color_hex)}</div><div>
        <h2>${esc(m.nombre)}</h2><div>${esc(m.categoria)} · ${esc(m.subcategoria)} · <span style="color:#666">${m.id_mueble}</span></div>
        <div style="margin:4px 0">${precioHTML(m)} ${m.descuento_pct ? `<span class="etq oferta">−${m.descuento_pct}%</span>` : ''}</div>
        <div class="estrellas" style="font-size:14px">${estrellas(m.valoracion.media)} <small>${String(m.valoracion.media).replace('.', ',')} · ${num(m.valoracion.num_resenas)} reseñas</small></div>
        <div style="margin-top:4px">${m.etiquetas.map(t => `<span class="etq ${t === 'pocas unidades' ? 'poco' : t}">${t}</span>`).join('')}</div></div></div>
      <dl class="kv"><dt>Descripción</dt><dd style="font-weight:normal">${esc(m.descripcion)}</dd>
      <dt>Marca / colección</dt><dd>${esc(m.marca)} · ${esc(m.coleccion)}</dd><dt>Estilo</dt><dd>${esc(m.estilo)}</dd>
      <dt>Estancias</dt><dd>${m.habitaciones.map(esc).join(', ')}</dd>
      <dt>Color</dt><dd><span class="dot" style="background:${m.color_hex}"></span>${esc(m.color)}</dd>
      <dt>Material principal</dt><dd>${esc(m.material_principal)}</dd><dt>Materiales</dt><dd>${m.materiales.map(esc).join(', ')}</dd>
      ${m.caracteristicas.length ? `<dt>Características</dt><dd>${m.caracteristicas.map(esc).join(' · ')}</dd>` : ''}
      <dt>Vendidos (30 días)</dt><dd>${m.ventas_30d} uds</dd><dt>Alta en catálogo</dt><dd>${new Date(m.fecha_alta).toLocaleDateString('es-ES')}</dd></dl>`,
    Medidas: `<dl class="kv"><dt>Ancho</dt><dd>${d.ancho} cm</dd><dt>Fondo</dt><dd>${d.fondo} cm</dd><dt>Alto</dt><dd>${d.alto} cm</dd>
      <dt>Volumen</dt><dd>${String(m.volumen_m3).replace('.', ',')} m³</dd><dt>Superficie en suelo</dt><dd>${String(m.superficie_suelo_m2).replace('.', ',')} m²</dd>
      <dt>Peso</dt><dd>${String(m.peso_kg).replace('.', ',')} kg</dd>${m.plazas ? `<dt>Plazas</dt><dd>${m.plazas}</dd>` : ''}${m.carga_max_kg ? `<dt>Carga máxima</dt><dd>${m.carga_max_kg} kg</dd>` : ''}
      <dt>Modular / extensible</dt><dd>${m.modular ? 'Modular' : 'No modular'} · ${m.extensible ? 'Extensible' : 'No extensible'}</dd></dl>
      <div class="nota">Vista en planta (cada cuadro = 10 cm)</div>
      <div class="hueco-viz"><div style="position:absolute;left:10px;top:8px;width:${d.ancho * sc}px;height:${d.fondo * sc}px;background:${m.color_hex};border:2px solid #1a1530;display:grid;place-items:center;font-size:11px;color:#000a;mix-blend-mode:normal">${d.ancho}×${d.fondo}</div></div>`,
    'Montaje y envío': `<dl class="kv"><dt>Dificultad de montaje</dt><dd>${DIF[mo.dificultad]}${barra(mo.dificultad + 1, 4, 'naranja')}</dd>
      <dt>Tiempo estimado</dt><dd>${mo.minutos} min con ${mo.personas} persona${mo.personas > 1 ? 's' : ''}</dd>
      <dt>Disponibilidad</dt><dd>${stockTxt}</dd><dt>Envío</dt><dd>${m.envio_gratis ? 'Gratis' : eur2(m.coste_envio)}</dd>
      <dt>Garantía</dt><dd>${m.garantia_anios} años</dd><dt>Fabricado en</dt><dd>${esc(m.pais_fabricacion)}</dd></dl>`,
    Sostenibilidad: `<dl class="kv"><dt>Puntuación eco</dt><dd>${s.puntuacion}/100${barra(s.puntuacion, 100, 'verde')}</dd>
      <dt>Certificaciones</dt><dd>${s.certificaciones.length ? s.certificaciones.join(', ') : 'Ninguna'}</dd><dt>Madera FSC</dt><dd>${s.madera_fsc ? 'Sí' : 'No'}</dd>
      <dt>Material reciclado</dt><dd>${s.material_reciclado_pct}%</dd><dt>Huella de carbono</dt><dd>${String(s.huella_co2_kg).replace('.', ',')} kg CO₂</dd></dl>`,
    Similares: `<div class="mini-lista">${m.similares.map(x => `<div class="mini" data-id="${x.id_mueble}">${iconoMueble(x.categoria, x.color_hex)}<br><b>${esc(x.nombre)}</b><br>${eur(x.precio)}<br><span class="estrellas">${estrellas(x.valoracion.media)}</span></div>`).join('')}</div>`,
  };
  const nombres = Object.keys(tabs);
  const v = crearVentana({
    id: wid, titulo: `Propiedades de ${m.nombre}`, icono: iconoMueble(m.categoria, m.color_hex), w: 560, h: 540,
    html: `<div class="dialogo-cuerpo"><div><div class="pestanas">${nombres.map((n, i) => `<button data-tab="${n}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div class="panel-pestana" style="height:380px">${tabs.General}</div></div>
      <div class="botones-dlg"><button class="boton" data-f>${FAV.has(id) ? '★ Quitar favorito' : '☆ Favorito'}</button><button class="boton" data-c>⚖ Comparar</button><button class="boton pri" data-x>Cerrar</button></div></div>`,
  });
  const el = v.el, panel = $('.panel-pestana', el);
  panel.style.height = 'auto'; panel.style.flex = '1';
  $('.dialogo-cuerpo > div:first-child', el).style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]');
    if (t) { $$('.pestanas button', el).forEach(b => b.classList.toggle('on', b === t)); panel.innerHTML = tabs[t.dataset.tab]; return; }
    if (e.target.closest('[data-x]')) cerrar(wid);
    if (e.target.closest('[data-f]')) { alternarFav(id); e.target.closest('[data-f]').textContent = FAV.has(id) ? '★ Quitar favorito' : '☆ Favorito'; }
    if (e.target.closest('[data-c]')) alternarCmp(id);
    const mini = e.target.closest('.mini[data-id]'); if (mini) abrirProp(mini.dataset.id);
  });
}

/* ───────────── estadísticas ───────────── */
async function abrirStats() {
  const v = crearVentana({ id: 'stats', titulo: 'Estadísticas del catálogo', icono: I.stats, w: 860, h: 600, html: '<div class="dialogo-cuerpo"><div class="panel-pestana hundido" style="background:#f6f5f2">Cargando…</div><div class="botones-dlg"><button class="boton pri" data-x>Cerrar</button></div></div>' });
  if (v.ok) return; v.ok = true;
  v.el.addEventListener('click', e => { if (e.target.closest('[data-x]')) cerrar('stats'); const t = e.target.closest('[data-id]'); if (t) abrirProp(t.dataset.id); });
  const d = await api('/api/estadisticas'), t = d.totales;
  const barras = (items, fmt = x => x, cls = '') => { const mx = Math.max(...items.map(i => i[1])); return items.map(([k, n]) => `<div class="bar-fila"><span>${esc(k)}</span><div class="barra-m ${cls}"><i style="width:${n / mx * 100}%"></i></div><span>${fmt(n)}</span></div>`).join(''); };
  const top = (arr, f) => arr.map((x, i) => `<div class="bar-fila" data-id="${x.id_mueble}" style="grid-template-columns:20px 1fr 70px;cursor:default"><span>${i + 1}.</span><span><b>${esc(x.nombre)}</b> <span style="color:#666">${esc(x.categoria)}</span></span><span>${f(x.valor)}</span></div>`).join('');
  $('.panel-pestana', v.el).innerHTML = `
    <div class="grid-stats">${[['Muebles', t.muebles], ['Uds. en stock', num(t.unidades_en_stock)], ['Valor inventario', eur(t.valor_inventario)], ['Precio medio', eur(t.precio_medio)], ['Opinión media', String(t.valoracion_media).replace('.', ',') + ' ★'], ['En oferta', t.en_oferta], ['Agotados', t.agotados], ['Stock bajo', t.stock_bajo]]
      .map(([k, x]) => `<div class="kpi">${k}<b>${x}</b></div>`).join('')}</div>
    <div class="bloque-s"><div><fieldset><legend>Muebles por categoría</legend>${barras(d.por_categoria.map(c => [c.categoria, c.n]))}</fieldset>
      <fieldset><legend>Distribución de precios</legend>${barras(d.histograma_precio.map(h => [h.tramo, h.n]), x => x, 'naranja')}</fieldset></div>
    <div><fieldset><legend>Por estilo</legend>${barras(Object.entries(d.por_estilo), x => x, 'verde')}</fieldset>
      <fieldset><legend>Más vendidos (30 días)</legend>${top(d.top_vendidos, x => x + ' uds')}</fieldset>
      <fieldset><legend>Mejor valorados</legend>${top(d.top_valorados, x => '★ ' + String(x[0]).replace('.', ','))}</fieldset>
      <fieldset><legend>Más sostenibles</legend>${top(d.top_eco, x => x + '/100')}</fieldset></div></div>`;
}

/* ───────────── ¿cabe en mi hueco? ───────────── */
function abrirHueco() {
  const v = crearVentana({
    id: 'hueco', titulo: '¿Cabe en mi hueco?', icono: I.hueco, w: 460, h: 470,
    html: `<div class="dialogo-cuerpo"><div class="panel-pestana"><p style="margin-top:0">Dime el espacio libre y te enseño solo lo que cabe, <b>ordenado por lo bien que lo aprovecha</b>.</p>
      <fieldset><legend>Medidas del hueco (cm)</legend>
        <div class="fila"><label>Ancho</label><input type="number" data-h="a" min="10" value="${E.ancho_max || 210}"></div>
        <div class="fila"><label>Fondo</label><input type="number" data-h="f" min="10" value="${E.fondo_max || 90}"></div>
        <div class="fila"><label>Alto</label><input type="number" data-h="h" min="10" placeholder="opcional" value="${E.alto_max}"></div></fieldset>
      <div class="fila-hueco">${[['Rincón 60×60', 60, 60], ['Pared 200×90', 200, 90], ['Hueco 100×50', 100, 50], ['Fondo salón 210×170', 210, 170]].map(([t, a, f]) => `<button class="boton" data-p="${a},${f}">${t}</button>`).join('')}</div>
      <div class="hueco-viz" data-viz></div><div class="nota">Plano del hueco (cada cuadro = 10 cm)</div></div>
      <div class="botones-dlg"><button class="boton pri" data-go>Buscar lo que cabe</button><button class="boton" data-x>Cancelar</button></div></div>`,
  });
  if (v.ok) return; v.ok = true;
  const el = v.el, A = $('[data-h=a]', el), F = $('[data-h=f]', el), H = $('[data-h=h]', el);
  const viz = () => {
    const a = +A.value || 0, f = +F.value || 0, sc = Math.min(380 / Math.max(a, 1), 120 / Math.max(f, 1));
    $('[data-viz]', el).innerHTML = `<div style="position:absolute;left:10px;top:8px;width:${a * sc}px;height:${f * sc}px;background:#3de0d055;border:2px dashed #3b2fd1;display:grid;place-items:center;font-weight:bold">${a}×${f} cm</div>`;
  };
  [A, F].forEach(i => i.addEventListener('input', viz)); viz();
  el.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) { [A.value, F.value] = p.dataset.p.split(','); viz(); }
    if (e.target.closest('[data-x]')) cerrar('hueco');
    if (e.target.closest('[data-go]')) {
      E.ancho_max = A.value; E.fondo_max = F.value; E.alto_max = H.value; E.ordenar = 'ajuste:desc'; E.pagina = 1;
      cerrar('hueco'); if (!ventanas.has('main')) abrirPrincipal(); else { enfocar('main'); construirFiltros(); cargar(); }
      aviso('Mostrando solo lo que cabe, de mejor a peor aprovechamiento.');
    }
  });
}

function dialogoSimple(id, titulo, icono, html, w, h) {
  const v = crearVentana({ id, titulo, icono, w, h, html: `<div class="dialogo-cuerpo"><div class="panel-pestana" style="display:flex;gap:14px"><div style="width:44px;flex:none">${icono}</div><div>${html}</div></div><div class="botones-dlg"><button class="boton pri" data-x>Aceptar</button></div></div>` });
  if (v.ok) return; v.ok = true; v.el.addEventListener('click', e => { if (e.target.closest('[data-x]')) cerrar(id); });
}

/* ───────────── escritorio, inicio, reloj ───────────── */
const APPS = [
  ['Buscador', I.buscar, () => ventanas.has('main') ? enfocar('main') : abrirPrincipal()],
  ['Favoritos', I.fav, () => abrirFavs()],
  ['Comparador', I.comparar, () => abrirComparar()],
  ['Estadísticas', I.stats, () => abrirStats()],
  ['¿Cabe en mi hueco?', I.hueco, () => abrirHueco()],
  ['Acerca de…', I.info, () => accion('acerca')],
  ['Papelera', I.papelera, () => aviso('La papelera está vacía. Tu presupuesto, no tanto.')],
];
$('#iconos').innerHTML = APPS.map(([t, svg], i) => `<div class="icono-esc" data-i="${i}">${svg}<span>${t}</span></div>`).join('');
$('#iconos').addEventListener('click', e => { const i = e.target.closest('.icono-esc'); if (!i) return; $$('.icono-esc').forEach(x => x.classList.toggle('sel', x === i)); });
$('#iconos').addEventListener('dblclick', e => { const i = e.target.closest('.icono-esc'); if (i) APPS[+i.dataset.i][2](); });
escritorio.addEventListener('pointerdown', e => { if (e.target === escritorio || e.target.id === 'ventanas') $$('.icono-esc').forEach(x => x.classList.remove('sel')); });

const mi = $('#menu-inicio');
$('#menu-inicio-lista').innerHTML = APPS.slice(0, 6).map(([t, svg], i) => (i === 5 ? '<li class="sep"></li>' : '') + `<li data-i="${i}">${svg}${t}</li>`).join('');
$('#btn-inicio').addEventListener('click', e => { e.stopPropagation(); mi.hidden = !mi.hidden; $('#btn-inicio').classList.toggle('on', !mi.hidden); });
mi.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) { APPS[+li.dataset.i][2](); mi.hidden = true; $('#btn-inicio').classList.remove('on'); } });
document.addEventListener('pointerdown', e => { if (!mi.hidden && !e.target.closest('#menu-inicio, #btn-inicio')) { mi.hidden = true; $('#btn-inicio').classList.remove('on'); } });
$('#bandeja-fav').addEventListener('click', () => abrirFavs());

const reloj = () => { $('#reloj').textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); };
reloj(); setInterval(reloj, 15000);

document.addEventListener('keydown', e => {
  const escribiendo = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName);
  if (e.key === '/' && !escribiendo && ui.input) { e.preventDefault(); enfocar('main'); ui.input.focus(); ui.input.select(); }
  else if (escribiendo) { if (e.key === 'Escape') document.activeElement.blur(); }
  else if (e.key === 'Escape') { seleccion = null; ui.res && marcarSel(); }
  else if (e.key === 'Enter' && seleccion && activaId === 'main') abrirProp(seleccion);
  else if ((e.key === 'f' || e.key === 'F') && seleccion && activaId === 'main') alternarFav(seleccion);
  else if ((e.key === 'c' || e.key === 'C') && seleccion && activaId === 'main') alternarCmp(seleccion);
});

abrirPrincipal();
setTimeout(() => aviso('Bienvenido. Pulsa / para buscar, doble clic para ver las propiedades de un mueble.'), 600);
refrescarContadores();
})();
