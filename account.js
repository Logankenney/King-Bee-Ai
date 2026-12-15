// Built by `python -m kingbee site build` (kingbee/account.py) from site/content/account.json. Edit those, not this file.
// Visitor accounts. Signed out, nothing changes: progress, certificates and the cart stay in this browser only.
// Signed in, those "kb-*" values are also saved to the visitor's own account so they follow them to any device.
// The login itself is kept in this browser (localStorage "kbauth-session"). See privacy.html#accounts.
(function(){
const C={"url": "https://vczctgnlakwfbvvhfthk.supabase.co", "key": "sb_publishable_luKJPPi4MYuKCdR5GEqEcA_Dt6zYQcN", "profile": "https://logankenney.github.io/King-Bee-Ai/profile.html", "courses": [{"id": "bee-basics", "name": "Bee Basics: an introduction to honey bees", "href": "bee-basics.html", "sections": 6, "request": false}, {"id": "honey-boxes", "name": "Bee Basics: Honey Boxes", "href": "honey-boxes.html", "sections": 6, "request": false}, {"id": "protective-equipment", "name": "Protective Equipment and Aid", "href": "protective-equipment.html", "sections": 9, "request": false}, {"id": "bee-health", "name": "Bee Health and Care", "href": "bee-health.html", "sections": 7, "request": false}, {"id": "honey-extraction", "name": "Honey Extraction and Bottling", "href": "honey-extraction.html", "sections": 6, "request": false}, {"id": "beginner-beekeeping", "name": "Beginner beekeeping", "href": "beginner-beekeeping.html", "sections": 6, "request": true}, {"id": "school-youth", "name": "School and youth visits", "href": "school-youth.html", "sections": 6, "request": true}, {"id": "workplace-community", "name": "Workplace and community talks", "href": "workplace-community.html", "sections": 6, "request": true}, {"id": "pollinator-planting", "name": "Pollinator-friendly planting", "href": "pollinator-planting.html", "sections": 6, "request": true}]};
if(!C.url||!C.key) return;
const SK="kbauth-session", LS=window.localStorage;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const jget=k=>{try{return JSON.parse(LS.getItem(k));}catch(e){return null;}};
const rawSet=Storage.prototype.setItem, rawDel=Storage.prototype.removeItem;
let S=jget(SK), timer=null, quiet=false;

// ---------- Supabase Auth and database, with plain fetch ----------
async function call(path,{method="GET",body,auth=true,prefer}={}){
  const h={"apikey":C.key,"Content-Type":"application/json"};
  if(auth&&S&&S.access_token) h.Authorization="Bearer "+S.access_token;
  if(prefer) h.Prefer=prefer;
  const r=await fetch(C.url+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});
  const t=await r.text(); let d=null; try{d=t?JSON.parse(t):null;}catch(e){d=t;}
  if(!r.ok){const m=(d&&(d.msg||d.error_description||d.message||d.error))||("Error "+r.status); const e=new Error(m); e.status=r.status; e.code=d&&(d.error_code||d.code); throw e;}
  return d;
}
function keep(d){ if(!d||!d.access_token) return false;
  S={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||Math.floor(Date.now()/1000)+(d.expires_in||3600),user:d.user||(S&&S.user)};
  rawSet.call(LS,SK,JSON.stringify(S)); return true; }
function drop(){ S=null; rawDel.call(LS,SK); }
async function fresh(){ // a valid access token, refreshed when it is about to run out
  if(!S) return false;
  if(S.expires_at-60>Date.now()/1000) return true;
  try{ keep(await call("/auth/v1/token?grant_type=refresh_token",{method:"POST",auth:false,body:{refresh_token:S.refresh_token}})); return true; }
  catch(e){ if(e.status>=400&&e.status<500) drop(); return false; }
}
const uid=()=>S&&S.user&&S.user.id;

// ---------- Keep the browser's kb-* values and the account in step ----------
function localState(){ const o={};
  for(let i=0;i<LS.length;i++){const k=LS.key(i); if(/^kb-/.test(k)){const v=jget(k); if(v!=null) o[k]=v;}}
  return o; }
function merge(a,b){ // a: this browser, b: the account. Never loses progress.
  const o=Object.assign({},b,a);
  for(const k of Object.keys(b)){ if(!(k in a)) continue; const x=a[k], y=b[k];
    if(k==="kb-cart"&&Array.isArray(x)&&Array.isArray(y)) o[k]=[...new Set([...y,...x])];
    else if(/-progress$/.test(k)&&x&&y) o[k]={...y,...x,read:[...new Set([...(y.read||[]),...(x.read||[])])],last:x.last||y.last,total:Math.max(x.total||0,y.total||0)};
    else if(/-cert$/.test(k)&&x&&y) o[k]=((y.score||0)>(x.score||0))?{...x,...y}:{...y,...x};
  }
  return o; }
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let account=null; // the profile row: {display_name, state}
async function pull(){
  if(!(await fresh())) return null;
  const rows=await call(`/rest/v1/profiles?select=display_name,state,updated_at&id=eq.${uid()}`);
  account=rows&&rows[0]?rows[0]:{display_name:(S.user.user_metadata||{}).display_name||null,state:{}};
  const here=localState(), both=merge(here,account.state||{});
  if(!same(both,here)){ quiet=true; for(const [k,v] of Object.entries(both)) rawSet.call(LS,k,JSON.stringify(v)); quiet=false; repaint(); }
  if(!same(both,account.state||{})) await push(both);
  return account;
}
async function push(state){
  if(!(await fresh())) return;
  state=state||localState();
  await call("/rest/v1/profiles?on_conflict=id",{method:"POST",prefer:"resolution=merge-duplicates,return=minimal",body:{id:uid(),state}});
  if(account) account.state=state;
}
function later(){ if(!S||quiet) return; clearTimeout(timer); timer=setTimeout(()=>push().catch(()=>{}),1200); }
Storage.prototype.setItem=function(k,v){ rawSet.call(this,k,v); if(this===LS&&/^kb-/.test(k)) later(); };
Storage.prototype.removeItem=function(k){ rawDel.call(this,k); if(this===LS&&/^kb-/.test(k)) later(); };
window.addEventListener("pagehide",()=>{ if(timer&&S&&S.access_token){ clearTimeout(timer); timer=null;
  try{fetch(C.url+"/rest/v1/profiles?on_conflict=id",{method:"POST",keepalive:true,headers:{"apikey":C.key,"Authorization":"Bearer "+S.access_token,"Content-Type":"application/json","Prefer":"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({id:uid(),state:localState()})});}catch(e){} }});
function repaint(){ if(window.KB_COURSE_PAINT) window.KB_COURSE_PAINT();
  if(window.KB_CART){const a=window.KB_CART.items(); if(a[0]) window.KB_CART.add(a[0]);} }

// ---------- Look ----------
const css=document.createElement("style");
css.textContent=`.kb-acct{display:inline-flex!important;align-items:center;gap:6px}.kb-acct svg{width:16px;height:16px;flex:none}
dialog.kb-auth{border:0;border-radius:18px;padding:0;max-width:440px;width:calc(100% - 32px);box-shadow:0 20px 60px rgba(0,0,0,.35);color:#17130c;background:#fffdf7}
dialog.kb-auth::backdrop{background:rgba(23,19,12,.55)} .kb-auth .hd{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #eadfc6}
.kb-auth h2{margin:0;font-size:1.3rem} .kb-auth .bd{padding:16px 22px 22px} .kb-auth .close{background:none;border:0;font-size:1.6rem;line-height:1;cursor:pointer;color:#17130c}
.kb-auth label{display:block;font-weight:600;font-size:.92rem;margin:10px 0 0} .kb-auth input{display:block;width:100%;font:inherit;padding:10px 12px;border:1px solid #cdbf9f;border-radius:10px;margin-top:4px;background:#fff}
.kb-auth .go{width:100%;margin:16px 0 0;background:#17130c;color:#fff;border:2px solid #17130c;border-radius:999px;padding:12px;font:inherit;font-weight:700;cursor:pointer}
.kb-auth .go:hover{color:#f2b705} .kb-auth .go[disabled]{opacity:.6;cursor:wait}
.kb-auth .sw{margin:14px 0 0;font-size:.92rem;text-align:center} .kb-auth .sw button{background:none;border:0;color:#a86400;text-decoration:underline;font:inherit;cursor:pointer;padding:0}
.kb-auth .msg{min-height:1.3em;margin:10px 0 0;font-size:.93rem;color:#14532d} .kb-auth .msg.err{color:#9b2c1d} .kb-auth .fine{font-size:.82rem;color:#6a604f;margin:12px 0 0}`;
document.head.appendChild(css);
const ICON=`<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="6.5" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 18c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const link=document.createElement("a"); link.className="kb-acct"; link.href="profile.html";
function paintLink(){ const n=account&&account.display_name; link.innerHTML=ICON+(S?esc(n?("Hi, "+n.split(" ")[0]):"My profile"):"Log in");
  link.setAttribute("aria-label",S?"Your profile":"Log in or create an account"); }
link.addEventListener("click",e=>{ if(!S){ e.preventDefault(); openAuth("login"); }});
const dlg=document.createElement("dialog"); dlg.className="kb-auth"; dlg.setAttribute("aria-labelledby","kbAuthH");

function openAuth(mode,note){
  const T={login:"Log in",signup:"Create your account",forgot:"Reset your password",reset:"Choose a new password"}[mode];
  const f=(id,lab,type,ac,extra="")=>`<label for="${id}">${lab}<input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required ${extra}></label>`;
  let body="";
  if(mode==="login") body=f("kbE","Email","email","email")+f("kbP","Password","password","current-password");
  if(mode==="signup") body=f("kbN","Your name","text","name",'maxlength="80"')+f("kbE","Email","email","email")+f("kbP","Password (8 characters or more)","password","new-password",'minlength="8"');
  if(mode==="forgot") body=`<p style="margin:0">Type your email and we'll send you a link to choose a new password.</p>`+f("kbE","Email","email","email");
  if(mode==="reset") body=f("kbP","New password (8 characters or more)","password","new-password",'minlength="8"');
  const go={login:"Log in",signup:"Create account",forgot:"Send the link",reset:"Save new password"}[mode];
  const sw=mode==="login"?`New here? <button type="button" data-auth="signup">Create a free account</button><br><button type="button" data-auth="forgot">Forgot your password?</button>`
    :mode==="reset"?"":`Already have an account? <button type="button" data-auth="login">Log in</button>`;
  dlg.innerHTML=`<div class="hd"><h2 id="kbAuthH">${T}</h2><button class="close" type="button" aria-label="Close" data-auth-close>×</button></div>
  <form class="bd" data-mode="${mode}" novalidate>${mode==="signup"?`<p style="margin:0 0 4px">An account keeps your course progress, quiz results, certificates and cart, so you can pick them up on any device. It's free.</p>`:""}
  ${body}<button class="go" type="submit">${go}</button><p class="msg" role="status">${esc(note||"")}</p><p class="sw">${sw}</p>
  <p class="fine">See our <a href="privacy.html#accounts">privacy notice</a> and <a href="terms.html">terms</a>.</p></form>`;
  if(!dlg.open) dlg.showModal();
  const first=dlg.querySelector("input"); if(first) first.focus();
}
dlg.addEventListener("click",e=>{ if(e.target===dlg||e.target.closest("[data-auth-close]")) return dlg.close();
  const b=e.target.closest("[data-auth]"); if(b) openAuth(b.dataset.auth); });
dlg.addEventListener("submit",async e=>{ e.preventDefault(); const form=e.target, mode=form.dataset.mode, msg=form.querySelector(".msg"), btn=form.querySelector(".go");
  if(!form.checkValidity()){ const bad=form.querySelector(":invalid"); msg.className="msg err"; msg.textContent=bad.validationMessage; bad.focus(); return; }
  const v=id=>{const el=form.querySelector("#"+id); return el?el.value.trim():"";};
  btn.disabled=true; msg.className="msg"; msg.textContent="One moment…";
  try{
    if(mode==="login"){ keep(await call("/auth/v1/token?grant_type=password",{method:"POST",auth:false,body:{email:v("kbE"),password:form.querySelector("#kbP").value}})); await signedIn(); dlg.close(); }
    if(mode==="signup"){ const d=await call("/auth/v1/signup?redirect_to="+encodeURIComponent(C.profile),{method:"POST",auth:false,body:{email:v("kbE"),password:form.querySelector("#kbP").value,data:{display_name:v("kbN")}}});
      if(keep(d)){ await signedIn(); dlg.close(); if(!/profile\.html/.test(location.pathname)) location.href="profile.html"; }
      else { msg.textContent="Check your email for a link to confirm your account. Then log in here."; btn.disabled=false; return; } }
    if(mode==="forgot"){ await call("/auth/v1/recover?redirect_to="+encodeURIComponent(C.profile),{method:"POST",auth:false,body:{email:v("kbE")}});
      msg.textContent="If that email has an account, a reset link is on its way."; btn.disabled=false; return; }
    if(mode==="reset"){ await fresh(); await call("/auth/v1/user",{method:"PUT",body:{password:form.querySelector("#kbP").value}}); dlg.close(); say("Your new password is saved."); }
  }catch(err){ msg.className="msg err";
    msg.textContent=err.code==="invalid_credentials"?"That email and password don't match. Try again or reset your password."
      :err.code==="email_not_confirmed"?"Please confirm your email first: open the link we sent you."
      :err.code==="user_already_exists"?"That email already has an account. Log in instead."
      :err.code==="weak_password"?"Please choose a longer or less common password."
      :err.status===429?"Too many tries. Please wait a minute and try again."
      :(err.message||"Something went wrong. Please try again."); }
  btn.disabled=false;
});

async function signedIn(){ try{ await pull(); }catch(e){} paintLink(); renderProfile(); }

// ---------- The profile page ----------
const box=()=>document.getElementById("kbProfile");
let flash="";
function say(t){ flash=t; renderProfile(); }
function courseCards(state){
  return C.courses.map(c=>{ const p=state[`kb-${c.id}-progress`]||{}, cert=state[`kb-${c.id}-cert`];
    const n=(p.read||[]).length, steps=c.sections+1, pct=Math.round(100*Math.min(steps,n+(cert?1:0))/steps);
    if(!n&&!cert) return null;
    const st=cert?`<b>${c.request?"Self-check":"Quiz"} passed</b> (${cert.score} of ${cert.total})${cert.date?` on ${esc(cert.date)}`:""}${!c.request?" · certificate ready":""}`
      :`${c.request?"Self-check":"Quiz"} not passed yet`;
    return `<div class="card"><h3>${esc(c.name)}</h3><div class="kbbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(c.name)} progress"><i style="width:${pct}%"></i></div>
      <p class="st">${n} of ${c.sections} sections read · ${st}</p><a class="cta alt" href="${esc(c.href)}">${cert&&!c.request?"Open course and certificate":n>=c.sections?"Open the course":"Resume"}</a></div>`;
  }).filter(Boolean).join("");
}
function cartList(state){ const cat=(window.KB_CART&&window.KB_CART.catalog)||[], by=Object.fromEntries(cat.map(i=>[i.id,i]));
  const a=(state["kb-cart"]||[]).filter(id=>by[id]);
  return a.length?`<ul class="plain">${a.map(id=>`<li>${esc(by[id].name)} <small>(${esc(by[id].format)})</small></li>`).join("")}</ul><button class="cta alt" type="button" data-open-cart>Open the cart</button>`
    :`<p>Your cart is empty. Add free courses from the <a href="index.html#education">Bee-Better Education</a>.</p>`; }
function renderProfile(){ const el=box(); if(!el) return;
  const state=localState(), cards=courseCards(state);
  const courses=`<h2>Your courses</h2>${cards?`<div class="grid">${cards}</div>`:`<p>You haven't started a course yet. Browse the free courses in the <a href="index.html#education">Bee-Better Education</a>.</p>`}
    <h2>Your cart</h2>${cartList(state)}`;
  if(!S){ el.innerHTML=`<p class="who">Log in or create a free account to keep your course progress, quiz results, certificates and cart in one place, on any device.</p>
    <p><button class="cta" type="button" data-auth-open="login">Log in</button><button class="cta alt" type="button" data-auth-open="signup">Create an account</button></p>
    <p class="note">Without an account, this browser still remembers what you've done. Here's what it has saved:</p>${courses}`; return; }
  const u=S.user||{}, name=(account&&account.display_name)||"";
  el.innerHTML=`<p class="who">${name?`Welcome back, <strong>${esc(name)}</strong>. `:""}Logged in as ${esc(u.email||"")}.</p><p class="msg" role="status">${esc(flash)}</p>
    ${courses}
    <h2>Your details</h2>
    <form class="row" data-name><label for="kbName">Your name<input id="kbName" maxlength="80" autocomplete="name" value="${esc(name)}"></label><button class="cta" type="submit">Save name</button></form>
    <p class="note">Your name is used to greet you here. Your certificate shows the name you type when you download it.</p>
    <h2>Your account</h2>
    <p><button class="cta alt" type="button" data-auth-open="reset">Change password</button><button class="cta alt" type="button" data-export>Download my data</button><button class="cta" type="button" data-logout>Log out</button></p>
    <p><button class="cta alt danger" type="button" data-delete>Delete my account</button></p>
    <p class="note">Deleting your account removes your login and everything saved to it. This browser keeps its own copy until you clear this site's data. See the <a href="privacy.html#accounts">privacy notice</a>.</p>`;
  flash="";
}
document.addEventListener("click",async e=>{
  const o=e.target.closest("[data-auth-open]"); if(o) return openAuth(o.dataset.authOpen);
  if(e.target.closest("[data-open-cart]")&&window.KB_CART) return window.KB_CART.open();
  if(e.target.closest("[data-logout]")){ try{ await fresh(); await push(); await call("/auth/v1/logout",{method:"POST"}); }catch(err){} drop(); account=null; paintLink(); return say("You're logged out. This browser still keeps its own copy of your progress."); }
  if(e.target.closest("[data-export]")){ const data={account:{email:S&&S.user&&S.user.email,name:account&&account.display_name,created:S&&S.user&&S.user.created_at},saved:localState(),exported:new Date().toISOString()};
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})); a.download="king-bee-ai-my-data.json"; a.click(); return; }
  if(e.target.closest("[data-delete]")){ const b=e.target.closest("[data-delete]");
    if(b.dataset.sure!=="1"){ b.dataset.sure="1"; b.textContent="Press again to delete your account for good"; return; }
    try{ await fresh(); await call("/rest/v1/rpc/delete_my_account",{method:"POST",body:{}}); drop(); account=null; paintLink(); say("Your account and everything saved to it is deleted."); }
    catch(err){ say("We couldn't delete the account: "+err.message+". Please email hello@kingbee.com."); } }
});
document.addEventListener("submit",async e=>{ if(!e.target.matches("[data-name]")) return; e.preventDefault();
  const n=e.target.querySelector("#kbName").value.trim().slice(0,80);
  try{ await fresh(); await call(`/rest/v1/profiles?id=eq.${uid()}`,{method:"PATCH",prefer:"return=minimal",body:{display_name:n||null}}); account=account||{}; account.display_name=n||null; paintLink(); say("Name saved."); }
  catch(err){ say("We couldn't save your name: "+err.message); } });

// ---------- Start ----------
async function start(){
  const nav=document.querySelector("header nav"); if(nav){ const book=nav.querySelector(".book"); nav.insertBefore(link,book||null); }
  document.body.appendChild(dlg); paintLink();
  // Coming back from an email link (confirm the account, or reset the password).
  if(/access_token=|error_description=/.test(location.hash)){ const h=new URLSearchParams(location.hash.slice(1)); history.replaceState(null,"",location.pathname+location.search);
    if(h.get("error_description")){ renderProfile(); openAuth("login",h.get("error_description").replace(/\+/g," ")); return; }
    keep({access_token:h.get("access_token"),refresh_token:h.get("refresh_token"),expires_in:+h.get("expires_in")||3600,expires_at:+h.get("expires_at")||0});
    try{ S.user=await call("/auth/v1/user"); rawSet.call(LS,SK,JSON.stringify(S)); }catch(err){}
    await signedIn(); if(h.get("type")==="recovery") openAuth("reset"); else say("Your email is confirmed. Welcome to King Bee Ai.");
    return; }
  renderProfile();
  if(S){ if(await fresh()) await signedIn(); else { paintLink(); renderProfile(); } }
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
