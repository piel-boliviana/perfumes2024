const $ = (s, p = document) => p.querySelector(s)
const $$ = (s, p = document) => Array.from(p.querySelectorAll(s))

// Configurar aquí tu número de WhatsApp en formato internacional sin + ni espacios
// Ejemplo Argentina: 54911XXXXYYYY
const WHATSAPP_NUMBER = '5491100000000'

const products = [
  {id:1,name:'Dior Sauvage',brand:'Dior',category:'Hombre',price:120,rating:4.7,notes:['bergamota','pimienta'],img:'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?q=80&w=600&auto=format&fit=crop'},
  {id:2,name:'Chanel No.5',brand:'Chanel',category:'Mujer',price:150,rating:4.8,notes:['jazmín','rosa'],img:'https://images.unsplash.com/photo-1615634260167-3b1b6ab64f0c?q=80&w=600&auto=format&fit=crop'},
  {id:3,name:'Aventus',brand:'Creed',category:'Hombre',price:250,rating:4.9,notes:['piña','musgo'],img:'https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=600&auto=format&fit=crop'},
  {id:4,name:'La Vie Est Belle',brand:'Lancôme',category:'Mujer',price:110,rating:4.6,notes:['vainilla','praliné'],img:'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=600&auto=format&fit=crop'},
  {id:5,name:'Light Blue',brand:'Dolce & Gabbana',category:'Unisex',price:95,rating:4.5,notes:['limón','cedro'],img:'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?q=80&w=600&auto=format&fit=crop'},
  {id:6,name:'Good Girl',brand:'Carolina Herrera',category:'Mujer',price:130,rating:4.7,notes:['cacao','ámbar'],img:'https://images.unsplash.com/photo-1585386959984-a41552231656?q=80&w=600&auto=format&fit=crop'},
  {id:7,name:'Bleu de Chanel',brand:'Chanel',category:'Hombre',price:160,rating:4.8,notes:['toronja','incienso'],img:'https://images.unsplash.com/photo-1594035910532-8322a0fd7f1d?q=80&w=600&auto=format&fit=crop'},
  {id:8,name:'CK One',brand:'Calvin Klein',category:'Unisex',price:80,rating:4.3,notes:['té verde','papaya'],img:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop'}
]

let state = {
  q: '',
  category: '',
  priceMax: 250,
  sort: '',
}

let cart = JSON.parse(localStorage.getItem('cart')||'[]')

function format(n){return new Intl.NumberFormat('es-AR',{style:'currency',currency:'USD'}).format(n)}

// Información de detalles para el modal
const productDetails = {
  1: { characteristics:['Aromático fougère','Alta proyección','Buena duración'], usage:'Ideal para primavera y otoño. Versátil de día y noche.', suggestions:'Perfecto para oficina y salidas informales. No excederse en climas muy cálidos.' },
  2: { characteristics:['Floral aldehídico','Clásico y elegante','Intensidad media'], usage:'Excelente en otoño/invierno, eventos formales.', suggestions:'Combina bien con atuendos elegantes y noches especiales.' },
  3: { characteristics:['Amaderado afrutado','Muy proyectante','Larga duración'], usage:'Primavera/verano y ocasiones especiales.', suggestions:'Gran opción para destacar en reuniones y celebraciones.' },
  4: { characteristics:['Dulce gourmand','Femenino y cálido','Duración notable'], usage:'Otoño/invierno, tardes y noches.', suggestions:'Agradable para citas y ambientes cerrados.' },
  5: { characteristics:['Cítrico fresco','Limpio y casual','Ligero'], usage:'Verano y días calurosos, uso diario.', suggestions:'Excelente para deporte y playa; reaplicar si es necesario.' },
  6: { characteristics:['Oriental dulce','Seductor','Proyección media'], usage:'Noches y climas templados a fríos.', suggestions:'Ideal para salidas nocturnas y eventos sociales.' },
  7: { characteristics:['Amaderado aromático','Elegante','Duración alta'], usage:'Todo el año, especialmente de noche.', suggestions:'Va bien en reuniones ejecutivas y cenas.' },
  8: { characteristics:['Cítrico verde','Unisex y ligero','Muy fresco'], usage:'Primavera/verano, diario y juvenil.', suggestions:'Excelente primera fragancia; fácil de gustar.' },
}

function applyFilters(list){
  let r = list.filter(p =>
    (!state.q || (p.name+" "+p.brand+" "+p.notes.join(' ')).toLowerCase().includes(state.q)) &&
    (!state.category || p.category===state.category) &&
    (p.price <= state.priceMax)
  )
  switch(state.sort){
    case 'price_asc': r.sort((a,b)=>a.price-b.price); break
    case 'price_desc': r.sort((a,b)=>b.price-a.price); break
    case 'rating_desc': r.sort((a,b)=>b.rating-a.rating); break
    case 'name_asc': r.sort((a,b)=>a.name.localeCompare(b.name)); break
  }
  return r
}

function renderProducts(){
  const grid = $('#products')
  const meta = $('#resultsMeta')
  const items = applyFilters(products)
  meta.textContent = `${items.length} resultados`
  grid.innerHTML = items.map(p=>`
    <article class="card">
      <div class="card__img"><img alt="${p.name}" src="${p.img}" loading="lazy" data-quick="${p.id}"></div>
      <div class="card__body">
        <div class="card__title" data-quick="${p.id}">${p.name}</div>
        <div class="card__meta">
          <span>${p.brand}</span>
          <span>★ ${p.rating}</span>
        </div>
        <div class="card__tags">
          <span class="tag">${p.category}</span>
          ${p.notes.slice(0,2).map(n=>`<span class='tag'>${n}</span>`).join('')}
        </div>
        <div class="card__meta"><span class="card__price">${format(p.price)}</span></div>
        <div class="card__actions">
          <button class="btn btn--primary add-btn" data-id="${p.id}">Añadir</button>
          <button class="icon-btn" data-quick="${p.id}">👁</button>
        </div>
      </div>
    </article>
  `).join('')
}

function syncCart(){
  localStorage.setItem('cart', JSON.stringify(cart))
  $('#cartCount').textContent = cart.reduce((a,i)=>a+i.qty,0)
  $('#cartTotal').textContent = format(cart.reduce((a,i)=>a+i.price*i.qty,0))
  const list = $('#cartItems')
  if(!cart.length){
    list.innerHTML = `<div style="color:#94a3b8;padding:14px">Tu carrito está vacío</div>`
    return
  }
  list.innerHTML = cart.map(i=>`
    <div class="cart-item">
      <img src="${i.img}" alt="${i.name}">
      <div>
        <div class="cart-item__name">${i.name}</div>
        <div class="cart-item__meta">${i.brand} • ${format(i.price)}</div>
        <div class="qty">
          <button data-dec="${i.id}">−</button>
          <span>${i.qty}</span>
          <button data-inc="${i.id}">+</button>
          <button style="margin-left:auto" data-del="${i.id}">Eliminar</button>
        </div>
      </div>
      <div style="color:#e2e8f0;font-weight:600">${format(i.price*i.qty)}</div>
    </div>
  `).join('')
}

function addToCart(id){
  const p = products.find(x=>x.id===id)
  const ex = cart.find(x=>x.id===id)
  if(ex){ex.qty++} else {cart.push({...p, qty:1})}
  syncCart()
}

function openCart(open=true){
  $('#cartPanel').classList.toggle('open', open)
  setBackdrop()
}

let currentModalId = null
function setBackdrop(){
  const show = $('#cartPanel').classList.contains('open') || $('#productModal').classList.contains('show')
  $('#cartBackdrop').classList.toggle('show', show)
}

function openModal(id){
  const p = products.find(x=>x.id===id)
  if(!p) return
  currentModalId = id
  const d = productDetails[id] || {characteristics:[], usage:'', suggestions:''}
  $('#modalImg').src = p.img
  $('#modalImg').alt = p.name
  $('#modalName').textContent = p.name
  $('#modalBrand').textContent = p.brand
  $('#modalRating').textContent = `★ ${p.rating}`
  $('#modalTags').innerHTML = `<span class="tag">${p.category}</span>` + p.notes.map(n=>`<span class='tag'>${n}</span>`).join('')
  $('#modalPrice').textContent = format(p.price)
  $('#modalChars').innerHTML = d.characteristics.map(c=>`<li>${c}</li>`).join('')
  $('#modalUsage').textContent = d.usage
  $('#modalSuggestions').textContent = d.suggestions
  const text = encodeURIComponent(`Hola! Quiero pedir ${p.name} (${p.brand}) por ${format(p.price)}.`)
  $('#modalWhatsapp').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
  $('#modalAdd').dataset.id = String(id)
  $('#productModal').classList.add('show')
  setBackdrop()
}

function closeModal(){
  currentModalId = null
  $('#productModal').classList.remove('show')
  setBackdrop()
}

function setupEvents(){
  $('#search').addEventListener('input', e=>{state.q=e.target.value.trim().toLowerCase(); renderProducts()})
  $('#category').addEventListener('change', e=>{state.category=e.target.value; renderProducts()})
  $('#price').addEventListener('input', e=>{state.priceMax=+e.target.value; $('#priceValue').textContent=e.target.value; renderProducts()})
  $('#sort').addEventListener('change', e=>{state.sort=e.target.value; renderProducts()})
  $('#clearFilters').addEventListener('click', ()=>{state={q:'',category:'',priceMax:250,sort:''};
    $('#search').value=''; $('#category').value=''; $('#price').value=250; $('#priceValue').textContent='250'; $('#sort').value=''; renderProducts()})

  $('#products').addEventListener('click', e=>{
    const add = e.target.closest('[data-id]')
    if(add){ addToCart(+add.dataset.id); openCart(true) }
    const quick = e.target.closest('[data-quick]')
    if(quick){ openModal(+quick.dataset.quick) }
  })

  $('#cartItems').addEventListener('click', e=>{
    const inc = e.target.closest('[data-inc]')
    const dec = e.target.closest('[data-dec]')
    const del = e.target.closest('[data-del]')
    if(inc){ const id=+inc.dataset.inc; const it=cart.find(x=>x.id===id); it.qty++; }
    if(dec){ const id=+dec.dataset.dec; const it=cart.find(x=>x.id===id); it.qty=Math.max(1,it.qty-1); }
    if(del){ const id=+del.dataset.del; cart = cart.filter(x=>x.id!==id) }
    syncCart()
  })

  $('#cartBtn').addEventListener('click', ()=>openCart(true))
  $('#closeCart').addEventListener('click', ()=>openCart(false))
  $('#cartBackdrop').addEventListener('click', ()=>{ closeModal(); openCart(false) })
  $('#checkout').addEventListener('click', ()=>{
    if(!cart.length) return
    alert('Gracias por tu compra!')
    cart = []
    syncCart()
    openCart(false)
  })

  $('#modalClose').addEventListener('click', closeModal)
  $('#modalAdd').addEventListener('click', (e)=>{ const id=+e.target.dataset.id; addToCart(id); openCart(true) })
}

function init(){
  $('#year').textContent = new Date().getFullYear()
  syncCart()
  renderProducts()
  setupEvents()
}

document.addEventListener('DOMContentLoaded', init)
