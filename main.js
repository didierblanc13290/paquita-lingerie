/* Paquita Lingerie — Onepage demo (panier localStorage) */
const money = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

const PRODUCTS = [
  { id:"pqt-001", tag:"Nuit", title:"Nuisette satin “Éclat”", desc:"Satin fluide, bretelles réglables, tombé élégant. Parfaite pour une soirée douce.", price:39.90, rating:4.8 },
  { id:"pqt-002", tag:"Homewear", title:"Pyjama coton “Nuage”", desc:"Coton respirant, coupe confortable et finitions soignées. Idéal au quotidien.", price:34.90, rating:4.7 },
  { id:"pqt-003", tag:"Lingerie", title:"Body dentelle “Muse”", desc:"Dentelle délicate, maintien doux, silhouette raffinée. À porter dessous ou dessus.", price:44.90, rating:4.9 },
  { id:"pqt-004", tag:"Lingerie", title:"Ensemble “Velours”", desc:"Ligne épurée, matière ultra douce. Un duo chic, discret et confortable.", price:49.90, rating:4.8 },
  { id:"pqt-005", tag:"Balnéaire", title:"Maillot “Riviera”", desc:"Coupe flatteuse, maintien sûr, séchage rapide. Une allure solaire.", price:54.90, rating:4.6 },
  { id:"pqt-006", tag:"Cadeau", title:"Kimono “Dentelle”", desc:"Finitions dentelle, ceinture souple. La touche premium pour sublimer vos looks.", price:59.90, rating:4.9 }
];

const ICONS = [
  (c="#7f4a58") => `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M16 12c6 6 10 6 16 0 6 6 10 6 16 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 18c6 10 10 18 18 18s12-8 18-18" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 36c0 10-4 16-8 20h36c-4-4-8-10-8-20" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  (c="#7f4a58") => `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M16 18c6-6 10-6 16 0 6-6 10-6 16 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 20c0 18 8 26 12 28 4-2 12-10 12-28" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 50h20" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  (c="#7f4a58") => `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M20 14c0 10-8 14-8 22 0 10 8 18 20 18s20-8 20-18c0-8-8-12-8-22" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 14c4 4 8 4 12 0 4 4 8 4 12 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 44c6 2 14 2 20 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  </svg>`
];

const STORAGE_KEY = "pqt_cart_v1";
const loadCart = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch { return {}; } };
const saveCart = (cart) => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
const cartCount = (cart) => Object.values(cart).reduce((a,b)=>a+(b?.qty||0),0);

function cartSubtotal(cart){
  const byId = Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
  return Object.entries(cart).reduce((sum,[id,item])=>{
    const p = byId[id]; if(!p) return sum;
    return sum + p.price * item.qty;
  },0);
}

function setCountBadge(){
  const el = document.getElementById("cartCount");
  if(el) el.textContent = String(cartCount(loadCart()));
}

function addToCart(productId, qty){
  const cart = loadCart();
  cart[productId] = cart[productId] || { qty: 0 };
  cart[productId].qty += qty;
  if(cart[productId].qty <= 0) delete cart[productId];
  saveCart(cart);
  setCountBadge();
  renderCart();
}

function renderProducts(){
  const grid = document.getElementById("productsGrid");
  if(!grid) return;
  grid.innerHTML = PRODUCTS.map((p,i)=>{
    const stars="★★★★★";
    const icon = ICONS[i%ICONS.length]();
    return `<article class="product" data-id="${p.id}">
      <div class="pimg">${icon}</div>
      <div class="pbody">
        <div class="pmeta">
          <span class="ptag">${p.tag}</span>
          <span class="prating">${stars} • ${String(p.rating).replace('.',',')}</span>
        </div>
        <div class="ptitle">${p.title}</div>
        <p class="pdesc">${p.desc}</p>
      </div>
      <div class="pfoot">
        <div class="pprice">${money(p.price)}</div>
        <div class="pactions">
          <button class="btn btn--mini" type="button" data-details="${p.id}">Détails</button>
          <button class="btn btn--add" type="button" data-add="${p.id}">Ajouter</button>
        </div>
      </div>
    </article>`;
  }).join("");

  grid.addEventListener("click", (e)=>{
    const addBtn = e.target.closest("[data-add]");
    const detBtn = e.target.closest("[data-details]");
    if(addBtn){ addToCart(addBtn.getAttribute("data-add"),1); openDrawer("cart"); }
    if(detBtn){
      const id = detBtn.getAttribute("data-details");
      const p = PRODUCTS.find(x=>x.id===id);
      if(p) alert(`${p.title}\n\n${p.desc}\n\nPrix : ${money(p.price)}\n\nAstuce : cliquez “Ajouter” pour tester le panier.`);
    }
  });
}

function renderCart(){
  const cart = loadCart();
  const wrap = document.getElementById("cartItems");
  const sub = document.getElementById("cartSubtotal");
  if(!wrap || !sub) return;

  const items = Object.entries(cart).map(([id,item])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    if(!p) return null;
    return { ...p, qty: item.qty };
  }).filter(Boolean);

  if(items.length===0){
    wrap.innerHTML = `<div class="muted">Votre panier est vide. Ajoutez une pièce depuis la sélection.</div>`;
  } else {
    wrap.innerHTML = items.map(it=>`<div class="cartItem" data-id="${it.id}">
      <div>
        <div class="cartItem__title">${it.title}</div>
        <div class="cartItem__meta">${money(it.price)} • ${it.tag}</div>
      </div>
      <div class="qty">
        <button type="button" data-dec="${it.id}" aria-label="Diminuer">−</button>
        <span aria-live="polite">${it.qty}</span>
        <button type="button" data-inc="${it.id}" aria-label="Augmenter">+</button>
      </div>
    </div>`).join("");
    wrap.querySelectorAll("[data-inc]").forEach(b=>b.addEventListener("click",()=>addToCart(b.getAttribute("data-inc"),1)));
    wrap.querySelectorAll("[data-dec]").forEach(b=>b.addEventListener("click",()=>addToCart(b.getAttribute("data-dec"),-1)));
  }
  sub.textContent = money(cartSubtotal(cart));
}

function openDrawer(which){
  const id = which==="cart" ? "cartDrawer" : "searchDrawer";
  const d = document.getElementById(id);
  if(!d) return;
  d.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closeDrawer(which){
  const id = which==="cart" ? "cartDrawer" : "searchDrawer";
  const d = document.getElementById(id);
  if(!d) return;
  d.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}

function wireDrawers(){
  document.getElementById("openCart")?.addEventListener("click",()=>openDrawer("cart"));
  document.getElementById("openSearch")?.addEventListener("click",()=>openDrawer("search"));
  document.addEventListener("click",(e)=>{
    const close = e.target.closest("[data-close]");
    if(close) closeDrawer(close.getAttribute("data-close"));
  });
  document.addEventListener("keydown",(e)=>{
    if(e.key==="Escape"){ closeDrawer("cart"); closeDrawer("search"); }
  });
}

function wireSearch(){
  const q=document.getElementById("q");
  const btn=document.getElementById("doSearch");
  const out=document.getElementById("searchResults");
  if(!q||!btn||!out) return;

  const run=()=>{
    const term=(q.value||"").trim().toLowerCase();
    if(!term){ out.innerHTML=`<div class="muted small">Saisissez un mot-clé pour afficher des résultats.</div>`; return; }
    const hits=PRODUCTS.filter(p=>(p.title+" "+p.desc+" "+p.tag).toLowerCase().includes(term)).slice(0,8);
    if(hits.length===0){ out.innerHTML=`<div class="muted small">Aucun résultat pour “${term}”. Essayez “soie”, “coton” ou “dentelle”.</div>`; return; }
    out.innerHTML=hits.map(h=>`<div class="result">
      <div><strong>${h.title}</strong><br/><span>${h.tag} • ${money(h.price)}</span></div>
      <button class="btn btn--soft" type="button" data-add="${h.id}">Ajouter</button>
    </div>`).join("");
    out.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{
      addToCart(b.getAttribute("data-add"),1);
      closeDrawer("search");
      openDrawer("cart");
    }));
  };
  btn.addEventListener("click",run);
  q.addEventListener("keydown",(e)=>{ if(e.key==="Enter") run(); });
}

function wireCheckout(){
  document.getElementById("checkoutBtn")?.addEventListener("click",()=>{
    alert("Démo : checkout non connecté. Utilisez le bouton “Voir la boutique” pour acheter sur le site officiel.");
  });
}

function init(){
  document.getElementById("year").textContent = String(new Date().getFullYear());
  renderProducts();
  setCountBadge();
  renderCart();
  wireDrawers();
  wireSearch();
  wireCheckout();
}
document.addEventListener("DOMContentLoaded", init);
