// Built by `python -m kingbee site build` from site/content/bee-basics.json. Edit that file, not this one.
// The free cart. It lives only in this browser (localStorage key "kb-cart"); nothing is sent anywhere.
(function(){
const CATALOG = [{"id": "bee-basics", "kind": "course", "name": "Bee Basics: an introduction to honey bees", "summary": "One self-paced lesson in six short parts: meeting bees safely, what bees need, life inside the hive, flowers and pollen, water collection, and the queen and her workers. Finish the quiz to earn a certificate.", "href": "bee-basics.html", "format": "Online lesson · about 25 minutes · certificate"}, {"id": "bee-basics-full-lesson", "kind": "video", "name": "Bee Basics: the full lesson", "summary": "All six parts in one video, about eight minutes, with narration and on-screen text.", "href": "bee-basics.html#video", "file": "bee-basics/videos/bee-basics-full-lesson.mp4", "format": "Video · MP4"}, {"id": "bee-basics-booklet-docx", "kind": "download", "name": "Bee Basics workbook (Word)", "summary": "The full lesson with fun facts and the quiz, ready to edit and print.", "file": "bee-basics/downloads/Bee-Basics-Workbook.docx", "format": "Word"}, {"id": "bee-basics-booklet-pdf", "kind": "download", "name": "Bee Basics workbook (PDF)", "summary": "The same lesson as a ready-to-print PDF.", "file": "bee-basics/downloads/Bee-Basics-Workbook.pdf", "format": "PDF"}, {"id": "bee-basics-slides", "kind": "download", "name": "Teaching slides (PowerPoint)", "summary": "A slide deck for teachers and group leaders: one section per part, with the quiz at the end.", "file": "bee-basics/downloads/Bee-Basics-Slides.pptx", "format": "PowerPoint"}, {"id": "bee-basics-signs", "kind": "download", "name": "Bee signs (PDF)", "summary": "Six printable letter-size signs for gardens, classrooms, rooftops and bee baths.", "file": "bee-basics/downloads/Bee-Basics-Signs.pdf", "format": "PDF"}, {"id": "bee-basics-stickers", "kind": "download", "name": "Printable stickers (PDF)", "summary": "Twelve round 2.5 inch stickers on one letter-size sheet. Print on sticker paper and cut out.", "file": "bee-basics/downloads/Bee-Basics-Stickers.pdf", "format": "PDF"}];
const KEY="kb-cart", CERT="kb-bee-basics-cert";
const byId=Object.fromEntries(CATALOG.map(i=>[i.id,i]));
const read=()=>{try{return (JSON.parse(localStorage.getItem(KEY))||[]).filter(id=>byId[id]);}catch(e){return [];}};
const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){} paint();};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cert=()=>{try{return JSON.parse(localStorage.getItem(CERT));}catch(e){return null;}};
window.KB_CART={add(id){const a=read(); if(!a.includes(id)) a.push(id); write(a);}, remove(id){write(read().filter(x=>x!==id));},
  has:id=>read().includes(id), items:read, catalog:CATALOG, open:()=>openCart()};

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
[data-cart-add][aria-pressed="true"]{background:#2f8f4e;border-color:#2f8f4e;color:#fff}`;
css.textContent+=`[data-cert-state][hidden]{display:none!important}`; document.head.appendChild(css);

const btn=document.createElement("button"); btn.type="button"; btn.className="kb-cartbtn"; btn.setAttribute("aria-haspopup","dialog");
const dlg=document.createElement("dialog"); dlg.className="kb-cart"; dlg.setAttribute("aria-labelledby","kbCartH");
document.addEventListener("DOMContentLoaded",()=>{document.body.append(btn,dlg); paint();});
if(document.readyState!=="loading"){document.body.append(btn,dlg);}
btn.addEventListener("click",()=>openCart());

function openCart(done){
  const a=read();
  const rows=a.map(id=>{const i=byId[id];return `<li><span><strong>${esc(i.name)}</strong><small>${esc(i.format)}</small></span><span>Free <button class="x" data-cart-rm="${i.id}" aria-label="Remove ${esc(i.name)}">Remove</button></span></li>`;}).join("");
  const links=a.map(id=>{const i=byId[id];
    if(i.kind==="course") return `<a class="cta alt" href="${i.href}">Open the lesson: ${esc(i.name)}</a>`;
    return `<a class="cta alt" href="${i.file}" download>Download: ${esc(i.name)}</a>`;}).join("");
  dlg.innerHTML=`<div class="hd"><h2 id="kbCartH">Your cart</h2><button class="close" aria-label="Close cart" data-cart-close>×</button></div><div class="bd">
    ${a.length?`<ul>${rows}</ul><div class="tot"><span>Total</span><span>Free</span></div>`:`<p>Your cart is empty. Add Bee Basics items from the Education Portal.</p>`}
    ${a.length&&!done?`<button class="cta" data-cart-checkout>Get my free items</button> <button class="cta alt" data-cart-clear>Empty cart</button>`:""}
    ${a.length&&done?`<p>Everything in Bee Basics is free. No payment, sign-up or email needed.</p><div class="get">${links}</div>`:""}
    <p style="font-size:.85rem;color:#6a604f;margin-top:14px">Your cart is saved only in this browser. <a href="privacy.html#site">Privacy</a></p></div>`;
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
  const c=cert(); document.querySelectorAll("[data-cert-state]").forEach(el=>{el.hidden=!c;});
}
window.KB_CART.paint=paint;

// Bee Basics cards for the Education Portal: same look as the course cards, buttons at the bottom.
window.KB_CART.card=function(i){
  const open=i.kind==="course"?`<p><a href="${i.href}">Start the free lesson →</a></p>`:i.kind==="video"?`<p><a href="${i.href}">Watch on the lesson page →</a></p>`:"";
  const done=i.kind==="course"?`<span class="badge done" data-cert-state hidden>Completed ✓</span>`:"";
  return `<div class="card course"><h3>${esc(i.name)}</h3><div class="badges"><span class="badge educational">Educational</span><span class="badge free">Free</span>${done}</div>
    <p>${esc(i.summary)}</p><p class="fmt">${esc(i.format)}</p>${open}<button class="cta" type="button" data-cart-add="${i.id}">Add to cart · Free</button></div>`;};
document.addEventListener("DOMContentLoaded",()=>{const g=document.getElementById("basicsGrid");
  if(g){g.innerHTML=CATALOG.map(KB_CART.card).join(""); paint();}});
})();
