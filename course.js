// Built by `python -m kingbee site build`. Course progress, the quiz and the certificate.
// Everything is kept only in this browser (localStorage "kb-<course>-progress" and "kb-<course>-cert"); account.js also saves them to the account of a logged-in visitor.
(function(){
const K=window.KB_COURSE; if(!K) return;
const PK="kb-"+K.id+"-progress", CK="kb-"+K.id+"-cert";
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const P=()=>Object.assign({read:[],last:null,total:K.sections.length},get(PK)||{});
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function markRead(id){const p=P(); if(!p.read.includes(id)) p.read.push(id); p.total=K.sections.length; put(PK,p); paint();}
function visit(id){const p=P(); p.last=id; p.total=K.sections.length; put(PK,p);}
function next(){const p=P(); const un=K.sections.find(s=>!p.read.includes(s.id));
  if(p.last&&!p.read.includes(p.last)) return K.sections.find(s=>s.id===p.last);
  return un||null;}
function paint(){
  const p=P(), c=get(CK), n=K.sections.filter(s=>p.read.includes(s.id)).length, steps=K.sections.length+1, done=n+(c?1:0);
  $$("[data-kb-bar]").forEach(b=>{b.style.width=Math.round(100*done/steps)+"%";});
  $$("[data-kb-bar-wrap]").forEach(w=>{w.setAttribute("aria-valuenow",Math.round(100*done/steps));});
  $$("[data-kb-count]").forEach(el=>{el.textContent=`${n} of ${K.sections.length} sections read`+(c?` · ${K.certPage?"quiz":"self-check"} passed (${c.score} of ${c.total})`:(K.certPage?" · quiz not passed yet":" · self-check not taken yet"));});
  $$("[data-kb-sec]").forEach(el=>{el.classList.toggle("read",p.read.includes(el.dataset.kbSec));});
  $$("[data-kb-cert]").forEach(el=>{el.hidden=!c;});
  $$("[data-kb-nocert]").forEach(el=>{el.hidden=!!c;});
  const r=$("[data-kb-resume]"); if(r){const s=next();
    if(!n&&!p.last){r.textContent="Start the lesson"; r.href=K.sections[0].href;}
    else if(s){r.textContent=`Resume the lesson: ${s.n}. ${s.title}`; r.href=s.href;}
    else {r.textContent=c?"Review the lesson":(K.certPage?"Take the quiz":"Take the self-check quiz"); r.href=c?K.sections[0].href:K.quiz;}}
}
window.KB_COURSE_PAINT=paint;
// Section pages: remember the visit, and mark the section read when its end is reached.
if(K.here){visit(K.here); const end=$("[data-end]");
  if(end&&"IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){markRead(K.here); io.disconnect();}})); io.observe(end);}}
// The quiz.
const qf=$("#quizForm");
if(qf&&!K.certPage){
  qf.addEventListener("submit",e=>{e.preventDefault(); let s=0;
    qf.querySelectorAll("fieldset").forEach(fs=>{const v=fs.querySelector("input:checked"), ok=v&&v.value===fs.dataset.ok; if(ok) s++;
      const fb=fs.querySelector(".fb"); fb.className="fb "+(ok?"ok":"no"); fb.textContent=ok?"Correct.":"Not quite. The answer is: "+fs.dataset.right;});
    const pass=s>=K.pass, pct=Math.round(100*s/K.total);
    if(pass){const old=get(CK)||{}; put(CK,{score:Math.max(s,old.score||0),total:K.total,date:new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}); paint();}
    $("#score").textContent=`You scored ${s} out of ${K.total} (${pct}%). `+(pass?"Well done. You are ready for the session, where your certificate is given.":`Aim for ${K.pass} (80%). Review the sections and try again.`);});
}
else if(qf){let last=0; const cf=$("#certForm");
  qf.addEventListener("submit",e=>{e.preventDefault(); let s=0;
    qf.querySelectorAll("fieldset").forEach(fs=>{const v=fs.querySelector("input:checked"), ok=v&&v.value===fs.dataset.ok; if(ok) s++;
      const fb=fs.querySelector(".fb"); fb.className="fb "+(ok?"ok":"no"); fb.textContent=ok?"Correct.":"Not quite. The answer is: "+fs.dataset.right;});
    last=s; const pass=s>=K.pass, pct=Math.round(100*s/K.total);
    $("#score").textContent=`You scored ${s} out of ${K.total} (${pct}%). `+(pass?"You passed. Add your name to get your certificate.":`You need ${K.pass} (80%) to pass. Review the sections and try again.`);
    cf.hidden=!pass; if(pass) $("#certName").focus();});
  cf.addEventListener("submit",e=>{e.preventDefault(); const name=$("#certName").value.trim(); if(!name) return;
    const d=new Date(), id=K.prefix+"-"+d.toISOString().slice(0,10).replace(/-/g,"")+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
    const old=get(CK)||{};
    put(CK,{name,score:Math.max(last,old.score||0),total:K.total,date:d.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}),id});
    location.href=K.certPage;});
}
// The certificate.
const cw=$("#certWrap");
if(cw){const c=get(CK);
  if(c){$("#certWho").textContent=c.name; $("#certScore").textContent=c.score; $("#certTotal").textContent=c.total||K.total;
    $("#certDate").textContent=c.date; $("#certId").textContent=c.id; cw.hidden=false;
    $("#certPng").addEventListener("click",()=>png(c));}
}
function png(c){
  const W=2000,H=1414,cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d");
  g.fillStyle="#fffdf7"; g.fillRect(0,0,W,H);
  g.strokeStyle="#c98d00"; g.lineWidth=14; g.strokeRect(40,40,W-80,H-80); g.lineWidth=4; g.strokeRect(70,70,W-140,H-140);
  const slab='"Rockwell","Roboto Slab","Zilla Slab",Georgia,serif', sans='"Segoe UI",system-ui,sans-serif';
  const t=(s,y,font,col)=>{g.font=font; g.fillStyle=col||"#17130c"; g.textAlign="center"; g.fillText(s,W/2,y);};
  for(let i=0;i<7;i++){const x=W/2-180+i*60, y=200; g.beginPath(); for(let k=0;k<6;k++){const a=Math.PI/3*k; g.lineTo(x+22*Math.cos(a),y+22*Math.sin(a));} g.closePath(); g.fillStyle=i%2?"#fce8a6":"#f2b705"; g.fill();}
  t("KING BEE AI · BEE-BETTER EDUCATION",300,"700 34px "+sans,"#a86400");
  t("Certificate of Completion",420,"700 96px "+slab);
  t("This certifies that",530,"40px "+sans,"#3d352a");
  t(c.name,660,"700 92px "+slab);
  g.fillStyle="#17130c"; g.fillRect(W/2-560,690,1120,4);
  t("has completed the free course",790,"40px "+sans,"#3d352a");
  t(K.name,880,"700 58px "+slab);
  t(`with a quiz score of ${c.score} out of ${c.total||K.total}`,960,"40px "+sans,"#3d352a");
  const cols=[["Date",c.date],["Certificate number",c.id],["Issued by","King Bee Ai"]];
  cols.forEach(([h,v],i)=>{const x=W/2+(i-1)*560; g.fillStyle="#17130c"; g.fillRect(x-220,1120,440,3);
    g.textAlign="center"; g.font="32px "+sans; g.fillStyle="#3d352a"; g.fillText(h,x,1170); g.font="700 36px "+sans; g.fillStyle="#17130c"; g.fillText(v,x,1220);});
  const a=document.createElement("a"); a.download=`${K.id}-certificate.png`; a.href=cv.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
}
document.addEventListener("DOMContentLoaded",paint); if(document.readyState!=="loading") paint();
})();
