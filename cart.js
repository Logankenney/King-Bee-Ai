// Built by `python -m kingbee site build` from site/content/<course>.json. Edit those files, not this one.
// The free cart. It lives in this browser (localStorage key "kb-cart"); account.js also saves it to the account of a logged-in visitor.
(function(){
const CATALOG = [{"id": "bee-basics", "kind": "course", "name": "Bee Basics: an introduction to honey bees", "summary": "Six short sections: meeting bees safely, what bees need, life inside the hive, flowers and pollen, water collection, and the queen and her workers. Pass the quiz to earn a certificate.", "href": "bee-basics.html", "format": "Online course · 6 sections · about 25 minutes · quiz and certificate"}, {"id": "honey-boxes", "kind": "course", "name": "Bee Basics: Honey Boxes", "summary": "Six sections on hive boxes: why the box matters, the Langstroth hive, the parts inside the stack, top-bar, Warré and Layens hives, Flow and observation hives, and access, size and siting. With a 3D hive explorer. Pass the quiz to earn a certificate.", "href": "honey-boxes.html", "format": "Online course · 6 sections · about 35 minutes · quiz and certificate"}, {"id": "protective-equipment", "kind": "course", "name": "Protective Equipment and Aid", "summary": "Nine sections: why gear matters, veils, suits and jackets, gloves and boots, the smoker and hive tools, fit, care and limits, then understanding stings, first aid for a normal sting, and recognising and responding to anaphylaxis. Pass the quiz to earn a certificate.", "href": "protective-equipment.html", "format": "Online course · 9 sections · about 48 minutes · quiz and certificate"}, {"id": "bee-health", "kind": "course", "name": "Bee Health and Care", "summary": "Seven sections: helping a tired bee, what a healthy colony looks like, varroa mites, diagnosing brood and adult diseases, pests and pesticides, hive quarantine and hygiene, and swarms and hive emergencies. Pass the quiz to earn a certificate.", "href": "bee-health.html", "format": "Online course · 7 sections · about 45 minutes · quiz and certificate"}, {"id": "honey-extraction", "kind": "course", "name": "Honey Extraction and Bottling", "summary": "Six sections: when honey is ready, taking the supers off, uncapping, extracting, straining and settling, and bottling, labelling and storage. Pass the quiz to earn a certificate.", "href": "honey-extraction.html", "format": "Online course · 6 sections · about 35 minutes · quiz and certificate"}, {"id": "bee-basics-slides", "kind": "download", "name": "Teaching slides (PowerPoint)", "summary": "A slide deck for teachers and group leaders: one section per part, with the quiz at the end.", "file": "bee-basics/downloads/Bee-Basics-Slides.pptx", "format": "PowerPoint", "course": "bee-basics"}, {"id": "bee-basics-signs", "kind": "download", "name": "Bee signs (PDF)", "summary": "Six printable letter-size signs for gardens, classrooms, rooftops and bee baths.", "file": "bee-basics/downloads/Bee-Basics-Signs.pdf", "format": "PDF", "course": "bee-basics"}, {"id": "bee-basics-stickers", "kind": "download", "name": "Printable stickers (PDF)", "summary": "Twelve round 2.5 inch stickers on one letter-size sheet. Print on sticker paper and cut out.", "file": "bee-basics/downloads/Bee-Basics-Stickers.pdf", "format": "PDF", "course": "bee-basics"}];
const KEY="kb-cart";
const byId=Object.fromEntries(CATALOG.map(i=>[i.id,i]));
const read=()=>{try{return (JSON.parse(localStorage.getItem(KEY))||[]).filter(id=>byId[id]);}catch(e){return [];}};
const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){} paint();};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cert=id=>{try{return JSON.parse(localStorage.getItem("kb-"+id+"-cert"));}catch(e){return null;}};
const prog=id=>{try{return JSON.parse(localStorage.getItem("kb-"+id+"-progress"))||{};}catch(e){return {};}};
window.KB_CART={add(id){const a=read(); if(!a.includes(id)) a.push(id); write(a);}, remove(id){write(read().filter(x=>x!==id));},
  has:id=>read().includes(id), items:read, catalog:CATALOG, open:()=>openCart(), cert, prog};

const css=document.createElement("style");
css.textContent=`.kb-cartbtn{position:fixed;left:18px;bottom:18px;z-index:40;display:none;align-items:center;gap:8px;background:#17130c;color:#fff;border:2px solid #f2b705;border-radius:999px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.kb-cartbtn.on{display:inline-flex}.kb-cartbtn b{background:#f2b705;color:#17130c;border-radius:999px;min-width:24px;padding:1px 7px;text-align:center}
dialog.kb-cart{border:0;border-radius:18px;padding:0;max-width:560px;width:calc(100% - 32px);box-shadow:0 20px 60px rgba(0,0,0,.35)}
dialog.kb-cart::backdrop{background:rgba(23,19,12,.55)} .kb-cart .hd{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #eadfc6}
.kb-cart h2{margin:0;font-size:1.3rem} .kb-cart .bd{padding:14px 22px 22px} .kb-cart ul{list-style:none;padding:0;margin:0}
.kb-cart li{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f1e8d4}
.kb-cart li small{display:block;color:#6a604f} .kb-cart .x{background:none;border:1px solid #d8cbab;border-radius:999px;padding:4px 12px;cursor:pointer;font:inherit;font-size:.85rem}
.kb-cart .tot{display:flex;justify-content:space-between;font-weight:700;margin:14px 0} .kb-cart .get a{display:block;margin:8px 0}
.kb-cart .close{background:none;border:0;font-size:1.6rem;cursor:pointer;line-height:1}
.cta-foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:6px} .cta-foot .cta{margin-top:0}
.badge.educational{background:#e5f6ea;border-color:#2f8f4e;color:#14532d}.badge.free{background:#17130c;border-color:#17130c;color:#f2b705}.badge.done{background:#fff;border-color:#2f8f4e;color:#14532d}
.card.course .fmt{font-size:.85rem;color:#6a604f;margin:-6px 0 12px}.card.course>p+p{margin-top:0}
.card.course .kbbar{height:6px;border-radius:9px;background:#efe4c9;overflow:hidden;margin:0 0 12px}.card.course .kbbar i{display:block;height:100%;background:#2f8f4e}
[data-cart-add][aria-pressed="true"]{background:#2f8f4e;border-color:#2f8f4e;color:#fff}[data-cert-state][hidden]{display:none!important}`;
document.head.appendChild(css);

const btn=document.createElement("button"); btn.type="button"; btn.className="kb-cartbtn"; btn.setAttribute("aria-haspopup","dialog");
const dlg=document.createElement("dialog"); dlg.className="kb-cart"; dlg.setAttribute("aria-labelledby","kbCartH");
document.addEventListener("DOMContentLoaded",()=>{document.body.append(btn,dlg); paint();});
if(document.readyState!=="loading"){document.body.append(btn,dlg);}
btn.addEventListener("click",()=>openCart());

function openCart(done){
  const a=read();
  const rows=a.map(id=>{const i=byId[id];return `<li><span><strong>${esc(i.name)}</strong><small>${esc(i.format)}</small></span><span>Free <button class="x" data-cart-rm="${i.id}" aria-label="Remove ${esc(i.name)}">Remove</button></span></li>`;}).join("");
  const links=a.map(id=>{const i=byId[id];
    if(i.kind==="course") return `<a class="cta alt" href="${i.href}">Open the course: ${esc(i.name)}</a>`;
    return `<a class="cta alt" href="${i.file}" download>Download: ${esc(i.name)}</a>`;}).join("");
  dlg.innerHTML=`<div class="hd"><h2 id="kbCartH">Your cart</h2><button class="close" aria-label="Close cart" data-cart-close>×</button></div><div class="bd">
    ${a.length?`<ul>${rows}</ul><div class="tot"><span>Total</span><span>Free</span></div>`:`<p>Your cart is empty. Add free courses from Bee-Better Education.</p>`}
    ${a.length&&!done?`<button class="cta" data-cart-checkout>Get my free items</button> <button class="cta alt" data-cart-clear>Empty cart</button>`:""}
    ${a.length&&done?`<p>These courses and downloads are free. No payment, sign-up or email needed.</p><div class="get">${links}</div>`:""}
    <p style="font-size:.85rem;color:#6a604f;margin-top:14px">Your cart is saved in this browser, and to your account when you are logged in. <a href="privacy.html#site">Privacy</a></p></div>`;
  if(!dlg.open) dlg.showModal();
}
dlg.addEventListener("click",e=>{
  if(e.target===dlg||e.target.closest("[data-cart-close]")) return dlg.close();
  const rm=e.target.closest("[data-cart-rm]"); if(rm){KB_CART.remove(rm.dataset.cartRm); return openCart();}
  if(e.target.closest("[data-cart-checkout]")) return openCart(true);
  if(e.target.closest("[data-cart-clear]")){write([]); return openCart();}
});
document.addEventListener("click",e=>{const b=e.target.closest("[data-cart-add]"); if(!b) return;
  const id=b.dataset.cartAdd; if(KB_CART.has(id)) openCart(); else {KB_CART.add(id); b.blur();}});

function paint(){
  const n=read().length; btn.innerHTML=`Cart <b>${n}</b>`; btn.classList.toggle("on",n>0); btn.setAttribute("aria-label",`Cart, ${n} item${n===1?"":"s"}`);
  document.querySelectorAll("[data-cart-add]").forEach(b=>{const on=KB_CART.has(b.dataset.cartAdd);
    b.setAttribute("aria-pressed",on); b.textContent=on?"In cart ✓ · View cart":"Add to cart · Free";});
  document.querySelectorAll("[data-cert-state]").forEach(el=>{el.hidden=!cert(el.dataset.certState);});
}
window.KB_CART.paint=paint;

// Free course cards for Bee-Better Education: same look as the course cards, buttons at the bottom.
window.KB_CART.card=function(i){
  let open="", done="", bar="";
  if(i.kind==="course"){
    const p=prog(i.id), n=(p.read||[]).length, tot=p.total||0, c=cert(i.id);
    open=`<p><a href="${i.href}">${n?"Resume the course →":"Start the free course →"}</a></p>`;
    done=`<span class="badge done" data-cert-state="${i.id}" hidden>Completed ✓</span>`;
    if(n&&tot) bar=`<div class="kbbar" role="img" aria-label="${n} of ${tot} sections read"><i style="width:${Math.round(100*Math.min(n,tot)/tot)}%"></i></div>`;
  }
  return `<div class="card course"><h3>${esc(i.name)}</h3><div class="badges"><span class="badge educational">Educational</span><span class="badge free">Free</span>${done}</div>
    <p>${esc(i.summary)}</p><p class="fmt">${esc(i.format)}</p>${bar}${open}<button class="cta" type="button" data-cart-add="${i.id}">Add to cart · Free</button></div>`;};
document.addEventListener("DOMContentLoaded",()=>{document.querySelectorAll("[data-course-grid]").forEach(g=>{
  const only=g.dataset.courseGrid; const list=CATALOG.filter(i=>only==="all"||(only==="courses"?i.kind==="course":only==="downloads"?i.kind==="download":i.course===only));
  g.innerHTML=list.map(KB_CART.card).join(""); }); paint();});
})();
