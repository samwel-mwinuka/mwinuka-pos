const esc=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const num=v=>Number(v)||0,tsh=n=>"TSh "+Math.round(num(n)).toLocaleString("en-US"),DAY=864e5;
const date=t=>t?new Date(t).toLocaleDateString("en-GB"):"—";
const left=s=>Math.max(Math.ceil((num(s.until)-Date.now())/DAY),0);
let shops=[],reqs=[],started=false;
function say(t){const m=$$("msg");m.textContent=t;m.hidden=false;clearTimeout(say.h);say.h=setTimeout(()=>m.hidden=true,4000)}
const table=(h,rows,empty)=>rows.length?`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`:`<p class="mut">${empty}</p>`;
const stat=(l,v)=>`<div><span class="mut">${l}</span><b>${v}</b></div>`;
function render(){const d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),1).getTime(),ok=reqs.filter(r=>r.status==="approved"),wait=reqs.filter(r=>r.status==="pending");
 $$("sum").innerHTML=`<div class="stats">${stat("Waliojisajili",shops.length)}${stat("Wanaolipa sasa",shops.filter(s=>left(s)>0).length)}${stat("Wanasubiri uhakiki",wait.length)}${stat("Mapato ya mwezi huu",tsh(ok.filter(r=>r.done>=m).reduce((a,r)=>a+r.amt,0)))}</div>`;
 $$("req").innerHTML=table(["Muda","Biashara","Simu","Kiasi","Muamala",""],wait.map(r=>`<tr><td>${date(r.t)}</td><td>${esc(r.biz)}</td><td>${esc(r.phone)}</td><td>${tsh(r.amt)}</td><td>${esc(r.ref)}</td><td><button data-ok="${esc(r.id)}">Kubali</button> <button class="s" data-no="${esc(r.id)}">Kataa</button></td></tr>`),"Hakuna malipo yanayosubiri.");
 $$("shops").innerHTML=table(["Biashara","Simu","Email","Siku","Inaisha",""],shops.map(s=>`<tr><td>${esc(s.biz)}</td><td>${esc(s.phone)}</td><td>${esc(s.email)}</td><td class="${left(s)>5?"good":left(s)?"warn":"bad"}">${left(s)}</td><td>${date(s.until)}</td><td><button class="s" data-see="${esc(s.id)}">Taarifa</button> <button class="s" data-add="${esc(s.id)}">+ Siku 30</button></td></tr>`),"Bado hakuna aliyejisajili.");
 $$("hist").innerHTML=table(["Tarehe","Biashara","Kiasi","Muamala","Hali"],reqs.filter(r=>r.status!=="pending").map(r=>`<tr><td>${date(r.done)}</td><td>${esc(r.biz)}</td><td>${tsh(r.amt)}</td><td>${esc(r.ref)}</td><td>${r.status==="approved"?"Imekubaliwa":"Imekataliwa"}</td></tr>`),"Bado hakuna historia.")}
const extend=(t,ref,s,days)=>t.update(ref,{until:Math.max(num(s.until),Date.now())+days*DAY});
async function approve(id){await fs.runTransaction(async t=>{const rr=fs.collection("requests").doc(id),r=(await t.get(rr)).data();if(r.status!=="pending")throw new Error("done");
 const sr=fs.collection("shops").doc(r.uid),s=(await t.get(sr)).data();extend(t,sr,s,r.amt/10000*30);t.update(rr,{status:"approved",done:Date.now()})})}
async function details(id){const s=shops.find(s=>s.id===id),base=fs.collection("shops").doc(id),d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),1).getTime();
 const[p,sa,c]=await Promise.all([base.collection("products").get(),base.collection("sales").where("t",">=",m).get(),base.collection("customers").get()]);
 let rev=0,profit=0;sa.docs.forEach(x=>{const v=x.data();v.items.forEach(i=>{rev+=i.qty*i.price;profit+=i.qty*(i.price-i.cost)});rev-=num(v.disc);profit-=num(v.disc)});
 $$("detail").innerHTML=`<h2>${esc(s.biz)}: mwezi huu</h2><div class="stats">${stat("Mauzo",tsh(rev))}${stat("Faida ghafi",tsh(profit))}${stat("Idadi ya mauzo",sa.size)}${stat("Bidhaa na huduma",p.size)}${stat("Wateja wake",c.size)}</div>`;$$("detail").scrollIntoView()}
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(!(d.ok||d.no||d.add||d.see))return;
 if(!d.see&&!b.dataset.sure){b.dataset.sure=1;const o=b.textContent;b.textContent="Thibitisha?";setTimeout(()=>{delete b.dataset.sure;b.textContent=o},3000);return}
 b.disabled=true;
 try{if(d.ok){await approve(d.ok);say("Siku zimeongezwa.")}
  if(d.no){await fs.collection("requests").doc(d.no).update({status:"rejected",done:Date.now()});say("Imekataliwa.")}
  if(d.add){await fs.runTransaction(async t=>{const r=fs.collection("shops").doc(d.add);extend(t,r,(await t.get(r)).data(),30)});say("Siku 30 zimeongezwa.")}
  if(d.see)await details(d.see)}catch{say("Haikukamilika. Jaribu tena.")}b.disabled=false});
$$("lf").onsubmit=async e=>{e.preventDefault();try{await auth.signInWithEmailAndPassword($$("le").value,$$("lp").value)}catch(x){$$("gm").textContent=authError(x)}};
$$("out").onclick=()=>auth.signOut().then(()=>location.reload());
auth.onAuthStateChanged(async u=>{if(!u||started)return;$$("out").hidden=false;
 let ok=false;try{ok=(await fs.collection("admins").doc(u.uid).get()).exists}catch{}
 if(!ok){$$("gm").textContent="Akaunti hii si ya operator. UID yako: "+u.uid;return}
 started=true;$$("gate").hidden=true;$$("app").hidden=false;
 const fail=()=>say("Data haisomeki. Hakiki rules na mtandao.");
 fs.collection("shops").onSnapshot(q=>{shops=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.biz.localeCompare(b.biz));render()},fail);
 fs.collection("requests").onSnapshot(q=>{reqs=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.t-a.t);render()},fail)});
