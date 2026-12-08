/* Biashara Yangu POS: nyongeza (muuzaji na mmiliki, Excel, grafu, PDF, dark mode, iPhone) */
(function(){
const SL=()=>role==="seller";
const NS="http://schemas.openxmlformats.org/spreadsheetml/2006/main";

/* ================= DARK MODE ================= */
const root=document.documentElement;
function themeNow(){return root.dataset.theme==="dark"?"dark":"light"}
function setTheme(t){root.dataset.theme=t;try{localStorage.setItem("theme",t)}catch{}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==="dark"?"#0e1726":"#1565d8";
 const b=$("theme");if(b){b.textContent=t==="dark"?"☀":"🌙";b.title=t==="dark"?"Washa mwanga":"Washa giza";b.setAttribute("aria-label",b.title)}}
document.body.insertAdjacentHTML("beforeend",'<button id="theme" type="button" class="s">🌙</button>');
$("theme").onclick=()=>setTheme(themeNow()==="dark"?"light":"dark");
setTheme(themeNow());

/* ================= SAFU ZA ZIADA KWENYE SKRINI ================= */
$("gate").querySelector("h1").insertAdjacentHTML("afterend",'<div id="iosg"></div>');
$("app").insertAdjacentHTML("beforebegin",'<div id="wait" hidden style="max-width:420px;margin:0 auto"><h1>Biashara Yangu POS</h1><div class="cart"><p id="wtx"></p><button class="s" id="wout">Toka</button></div></div>');
$("wout").onclick=()=>auth.signOut().then(()=>location.reload());

/* uchaguzi wa mmiliki au muuzaji wakati wa kujisajili */
$("lp").closest("label").insertAdjacentHTML("afterend",
 '<label>Ninajisajili kama<select id="lr"><option value="owner">Mmiliki wa duka</option><option value="seller">Muuzaji (nina namba ya duka)</option></select></label>'+
 '<label id="lnl" hidden>Jina lako kamili<input id="ln" maxlength="60"></label>'+
 '<label id="lcl" hidden>Namba ya duka (toka kwa mmiliki)<input id="lcd" maxlength="12" autocapitalize="characters"></label>');
const bizL=$("lb").closest("label");
$("lr").onchange=()=>{const s=$("lr").value==="seller";bizL.hidden=s;$("lnl").hidden=!s;$("lcl").hidden=!s};
$("reg").onclick=async()=>{
 const r=$("lr").value,email=$("le").value.trim(),pw=$("lp").value,phone=$("lt").value.trim();
 if(r==="seller"){const name=$("ln").value.trim(),code=$("lcd").value.trim().toUpperCase();
  if(!name||!phone||!email||pw.length<6||code.length<4)return $("gm").textContent="Jaza email, password (herufi 6+), jina lako, simu na namba ya duka.";
  registering={role:"seller",name,phone,email,code}}
 else{const biz=$("lb").value.trim();
  if(!biz||!phone||!email||pw.length<6)return $("gm").textContent="Jaza email, password (herufi 6+), jina la biashara na simu.";
  registering={biz,phone,email}}
 try{await auth.createUserWithEmailAndPassword(email,pw)}catch(x){registering=null;$("gm").textContent=authError(x)}};

/* ================= MUUZAJI: KUINGIA ================= */
function waitScreen(t){$("gate").hidden=true;$("app").hidden=true;$("wait").hidden=false;$("wtx").textContent=t}
window.sellerFlow=async function(u){
 let link=null;
 if(registering&&registering.role==="seller"){const r=registering;registering=null;
  try{const c=await fs.collection("shopCodes").doc(r.code).get();
   if(!c.exists){started=false;try{await u.delete()}catch{await auth.signOut()}$("gm").textContent="Namba ya duka si sahihi. Hakiki na ujaribu tena.";return true}
   const sid=c.data().sid;
   await fs.collection("sellerOf").doc(u.uid).set({sid,code:r.code});
   await fs.collection("shops").doc(sid).collection("team").doc(u.uid).set({name:r.name,phone:r.phone,email:r.email,status:"pending",created:Date.now(),perms:{price:false,disc:false}});
   link={sid}}catch{started=false;$("gm").textContent="Imeshindikana kusajili. Jaribu tena.";return true}}
 else{try{const s=await fs.collection("sellerOf").doc(u.uid).get();if(s.exists)link=s.data()}catch{}}
 if(!link)return false;
 role="seller";shopId=link.sid;me=u.uid;
 let running=false;
 fs.collection("shops").doc(shopId).collection("team").doc(u.uid).onSnapshot(d=>{
  prof=d.exists?d.data():null;
  if(!prof)return waitScreen("Ombi lako halipatikani. Toka kisha ujisajili tena kwa namba sahihi.");
  if(prof.status==="pending")return waitScreen("Ombi lako limetumwa kwa mmiliki wa duka. Utaweza kuingia akikuruhusu. Ukurasa huu utajisasisha wenyewe.");
  if(prof.status!=="approved")return waitScreen("Huna ruhusa tena kwenye duka hili. Wasiliana na mmiliki.");
  perms=prof.perms||{};$("wait").hidden=true;tabs=[["uza","Uza"],["stoo","Stoo"],["mat","Matumizi"],["wat","Wateja na madeni"],["akn","Akaunti"]];
  if(!running){running=true;begin(u,fs.collection("shops").doc(shopId))}else{$("app").hidden=false;render()}
 },()=>waitScreen("Imeshindikana kusoma ombi lako. Angalia mtandao kisha jaribu tena."));
 return true};

/* ================= MUUZAJI: VIZUIZI VYA SKRINI ================= */
function applyRole(){
 document.body.classList.toggle("seller",SL());
 const hide=s=>document.querySelectorAll(s).forEach(e=>e.hidden=SL());
 if(!SL()){hide("#pf,#ptitle,#pcalc,#acf,#dlf,#sf,#subbox details,#imp,#tm,[data-tab=wau],#csv,#pdf,#prt");return}
 hide("#pf,#ptitle,#pcalc,#acf,#dlf,#sf,#subbox details,#imp,#tm,#seller,[data-tab=wau],#csv,#pdf,#prt");
 document.querySelectorAll("#akn h2").forEach(h=>{if(/Taarifa za biashara|Futa akaunti/.test(h.textContent))h.hidden=true});
 const sl=$("seller");if(sl)sl.closest("label").hidden=true;
 $("mc").closest("label").hidden=true;
 [...$("mt").options].forEach(o=>{if(o.value==="loss")o.remove()});
 $("disc").disabled=!perms.disc;$("disc").title=perms.disc?"":"Mmiliki hajakuruhusu punguzo";
 const h2=[...document.querySelectorAll("#stoo h2")].find(h=>/Pokea mzigo/.test(h.textContent));if(h2)h2.textContent="Ingiza mzigo mpya uliofika";
}

/* ================= MMILIKI: TIMU YA WAUZAJI ================= */
$("wau").insertAdjacentHTML("afterbegin",'<div id="tm"></div>');
let teamOn=false;
function startTeam(){if(teamOn||SL()||!shopId)return;teamOn=true;
 fs.collection("shops").doc(shopId).collection("team").onSnapshot(s=>{team=s.docs.map(d=>({id:d.id,...d.data()}));
  const n={};team.forEach(t=>n[t.id]={name:t.name});names=n;render()},()=>{})}
const rand=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let c="";crypto.getRandomValues(new Uint8Array(6)).forEach(x=>c+=a[x%a.length]);return c};
function renderTeam(){if(SL()||!$("tm"))return;
 const pend=team.filter(t=>t.status==="pending"),act=team.filter(t=>t.status==="approved"),old=team.filter(t=>t.status==="removed"||t.status==="rejected");
 const chk=(t,k,l)=>`<label style="display:flex;gap:6px;align-items:center;white-space:nowrap"><input type="checkbox" data-pm="${esc(t.id)}:${k}" style="width:auto" ${t.perms&&t.perms[k]?"checked":""}> ${l}</label>`;
 $("tm").innerHTML=(shop&&shop.code?`<div class="cart"><span class="mut">Namba ya duka lako</span><strong style="font-size:28px;letter-spacing:3px;user-select:all">${esc(shop.code)}</strong><span class="mut">Mpe muuzaji namba hii. Ajisajili kama "Muuzaji" kwenye ukurasa wa kuingia, kisha wewe umruhusu hapa chini.</span></div>`:`<div class="cart"><p>Tengeneza namba ya duka ili wauzaji wako wajisajili kwa akaunti zao.</p><button id="mkcode">Tengeneza namba ya duka</button></div>`)+
 (pend.length?`<h2>Wanaosubiri ruhusa (${pend.length})</h2>`+table(["Jina","Simu","Email",""],pend.map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.phone)}</td><td>${esc(t.email)}</td><td><button data-tap="${esc(t.id)}">Ruhusu</button> <button class="s" data-trej="${esc(t.id)}">Kataa</button></td></tr>`),""):"")+
 `<h2>Wauzaji wenye akaunti (${act.length})</h2>`+table(["Jina","Simu","Ruhusa za ziada",""],act.map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.phone)}</td><td>${chk(t,"price","Abadilishe bei")} ${chk(t,"disc","Atoe punguzo")}</td><td><button class="s" data-trm="${esc(t.id)}">Ondoa</button></td></tr>`),"Bado hakuna muuzaji mwenye akaunti.")+
 `<p class="mut">Muuzaji anaweza: kuuza, kuingiza matumizi, kuingiza mzigo mpya, na kurekodi wateja na madeni. Hawezi: kufuta au kuhariri chochote, kuona ripoti za faida, wala kubadilisha bei (hadi umruhusu). Kila muamala una jina lake.</p>`+
 (old.length?`<p class="mut">Walioondolewa au kukataliwa: ${old.map(t=>esc(t.name)).join(", ")}</p>`:"")+
 `<h2>Wauzaji wasio na akaunti (majina tu)</h2><p class="mut">Hawa ni majina ya kuchagua wakati wewe mwenyewe unauza. Hawawezi kuingia.</p>`}
const teamDoc=id=>fs.collection("shops").doc(shopId).collection("team").doc(id);
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||SL())return;const d=b.dataset;
 try{
 if(b.id==="mkcode"){const c=rand();await fs.collection("shopCodes").doc(c).set({sid:shopId});await fs.collection("shops").doc(shopId).update({code:c});say("Namba imetengenezwa.")}
 if(d.tap){await teamDoc(d.tap).update({status:"approved"});say("Muuzaji ameruhusiwa.")}
 if(d.trej){await teamDoc(d.trej).update({status:"rejected"});say("Ombi limekataliwa.")}
 if(d.trm&&sure(b)){await teamDoc(d.trm).update({status:"removed"});say("Muuzaji ameondolewa.")}
 }catch{say("Haikukamilika. Angalia mtandao.")}});
document.addEventListener("change",async e=>{const p=e.target.dataset&&e.target.dataset.pm;if(!p||SL())return;const[id,k]=p.split(":");const t=team.find(x=>x.id===id);if(!t)return;
 try{await teamDoc(id).update({perms:{...(t.perms||{}),[k]:e.target.checked}});say("Imehifadhiwa.")}catch{say("Haikuhifadhiwa.");e.target.checked=!e.target.checked}});

/* ================= EXCEL: ZIP + XLSX + CSV ================= */
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zipStore(files,type){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 for(const[name,txt]of files){const nb=enc.encode(name),db=enc.encode(txt),crc=crc32(db);
  const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,db.length,true);lh.setUint32(22,db.length,true);lh.setUint16(26,nb.length,true);
  parts.push(new Uint8Array(lh.buffer),nb,db);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,db.length,true);ch.setUint32(24,db.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
  cd.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+db.length}
 const size=cd.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type})}
const xe=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const colL=i=>String.fromCharCode(65+i);
function xlsxBlob(rows,widths){
 const sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="'+NS+'"><cols>'+widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")+'</cols><sheetData>'+
  rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{const ref=colL(ci)+(ri+1),s=ri===0?' s="1"':"";return typeof v==="number"?`<c r="${ref}"${s}><v>${v}</v></c>`:`<c r="${ref}"${s} t="inlineStr"><is><t>${xe(v)}</t></is></c>`}).join("")+"</row>").join("")+"</sheetData></worksheet>";
 const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="'+NS+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDEBFF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 const R="http://schemas.openxmlformats.org/officeDocument/2006/relationships",P="http://schemas.openxmlformats.org/package/2006/relationships";
 return zipStore([
  ["[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
  ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ["xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}" xmlns:r="${R}"><sheets><sheet name="Bidhaa" sheetId="1" r:id="rId1"/></sheets></workbook>`],
  ["xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ["xl/styles.xml",styles],["xl/worksheets/sheet1.xml",sheet]],"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
async function unzip(buf){const u8=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
 for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error("zip");const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ent={},dec=new TextDecoder();
 for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const method=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  ent[dec.decode(u8.subarray(p+46,p+46+nl))]={method,csz,lo};p+=46+nl+el+cl}
 return{names:Object.keys(ent),async get(name){const f=ent[name];if(!f)return null;const s=f.lo+30+dv.getUint16(f.lo+26,true)+dv.getUint16(f.lo+28,true),data=u8.subarray(s,s+f.csz);
  if(f.method===0)return dec.decode(data);
  if(f.method===8){const r=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();return dec.decode(r)}
  throw new Error("method")}}}
const colIdx=r=>{const m=/^[A-Z]+/i.exec(r||"");if(!m)return -1;let n=0;for(const ch of m[0].toUpperCase())n=n*26+ch.charCodeAt(0)-64;return n-1};
async function readXlsx(buf){const z=await unzip(buf),X=s=>new DOMParser().parseFromString(s,"application/xml"),ss=[];
 const sst=await z.get("xl/sharedStrings.xml");
 if(sst)X(sst).querySelectorAll("si").forEach(si=>{let t="";si.querySelectorAll("t").forEach(x=>{if(!x.closest("rPh"))t+=x.textContent});ss.push(t)});
 let path=null;const wb=await z.get("xl/workbook.xml"),rels=await z.get("xl/_rels/workbook.xml.rels");
 if(wb&&rels){const s1=X(wb).querySelector("sheet"),rid=s1&&s1.getAttribute("r:id"),rel=[...X(rels).querySelectorAll("Relationship")].find(r=>r.getAttribute("Id")===rid);
  if(rel){const t=rel.getAttribute("Target");path=t.startsWith("/")?t.slice(1):"xl/"+t.replace(/^\.\//,"")}}
 if(!path||!z.names.includes(path))path=z.names.filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
 if(!path)throw new Error("sheet");
 const rows=[];X(await z.get(path)).querySelectorAll("sheetData > row").forEach(r=>{const row=[];let next=0;
  r.querySelectorAll("c").forEach(c=>{let ci=colIdx(c.getAttribute("r"));if(ci<0)ci=next;next=ci+1;const t=c.getAttribute("t");let v="";
   if(t==="inlineStr")c.querySelectorAll("is t").forEach(x=>v+=x.textContent);
   else{const ve=c.querySelector("v");v=ve?ve.textContent:"";if(t==="s")v=ss[+v]??""}
   row[ci]=v});
  rows.push(Array.from(row,x=>x??""))});
 return rows}
function readCsv(text){text=text.replace(/^﻿/,"");const first=text.split(/\r?\n/)[0]||"",cnt=c=>first.split(c).length,d=cnt(";")>cnt(",")&&cnt(";")>=cnt("\t")?";":cnt("\t")>cnt(",")?"\t":",";
 const rows=[];let row=[],f="",q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===d){row.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f=""}else f+=c}
 if(f||row.length){row.push(f);rows.push(row)}return rows}
function saveBlob(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
const nz=v=>{const s=String(v??"").replace(/[^\d.\-]/g,"");return s===""||isNaN(s)?NaN:Number(s)};

/* ---- skrini ya kupakia bidhaa ---- */
$("stoo").insertAdjacentHTML("afterbegin",
 '<div id="imp" class="cart" style="margin-bottom:14px"><strong>Ingiza bidhaa nyingi kwa Excel</strong><p class="mut" style="margin:0">Pakua fomu, jaza bidhaa zako (jina, idadi, bei ya kununua, bei ya kuuza), kisha uipakie hapa. Kuongeza bidhaa moja moja kunabaki kama kawaida chini.</p>'+
 '<div class="bar"><button type="button" id="xtpl">1. Pakua fomu ya Excel</button><label class="mut" style="display:inline-grid">2. Pakia fomu iliyojazwa (.xlsx au .csv)<input type="file" id="xfile" accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"></label></div><div id="xprev"></div></div>');
let pending=null;
$("xtpl").onclick=()=>{saveBlob(xlsxBlob([["Jina la bidhaa","Idadi","Bei ya kununua","Bei ya kuuza","Tahadhari ikibaki (si lazima)"],["MFANO - Sukari 1kg (futa mstari huu)",50,2400,2800,10],["MFANO - Mchele 1kg (futa mstari huu)",100,2200,2600,20]],[38,12,18,16,28]),"fomu-ya-bidhaa.xlsx");say("Fomu imepakuliwa. Ijaze kisha uipakie.")};
const KEYS={name:["jina","bidhaa","name","product","item"],qty:["idadi","kiasi","qty","quantity","stock","stoo"],buy:["kununua","nunua","buy","cost","gharama"],sell:["kuuza","kuuzia","uza","sell","price","bei ya mauzo"],min:["tahadhari","chini","min","reorder"]};
function mapCols(h){const m={};h.forEach((x,i)=>{const s=String(x).toLowerCase();for(const k in KEYS)if(m[k]===undefined&&KEYS[k].some(w=>s.includes(w)))m[k]=i});return m}
function parseRows(rows){rows=rows.filter(r=>r.some(c=>String(c).trim()!==""));if(!rows.length)return{items:[],err:"Faili ni tupu."};
 let m=mapCols(rows[0].map(String)),start=1;
 if(m.name===undefined||m.qty===undefined||m.buy===undefined||m.sell===undefined){m={name:0,qty:1,buy:2,sell:3,min:4};start=isNaN(nz(rows[0][1]))?1:0}
 const items=[],seen=new Set();
 rows.slice(start).forEach((r,i)=>{const name=String(r[m.name]??"").trim();if(!name||/^mfano/i.test(name))return;
  const qty=nz(r[m.qty]),buy=nz(r[m.buy]),sell=nz(r[m.sell]),min=m.min===undefined||String(r[m.min]??"").trim()===""?5:nz(r[m.min]);
  let err="";const ex=products.find(p=>p.name.toLowerCase()===name.toLowerCase()),key=name.toLowerCase();
  if(name.length>80)err="Jina ni refu";else if(isNaN(qty)||qty<0)err="Idadi si sahihi";else if(isNaN(buy)||buy<0)err="Bei ya kununua si sahihi";else if(isNaN(sell)||sell<0)err="Bei ya kuuza si sahihi";else if(isNaN(min)||min<0)err="Tahadhari si sahihi";else if(seen.has(key))err="Jina limerudiwa kwenye faili";
  seen.add(key);items.push({row:i+start+1,name,qty,buy,sell,min,err,ex})});
 return{items}}
function showPrev(){const el=$("xprev");if(!pending){el.innerHTML="";return}
 const{items,err}=pending;if(err){el.innerHTML=`<p class="bad">${esc(err)}</p>`;return}
 const ok=items.filter(x=>!x.err),bad=items.filter(x=>x.err),nw=ok.filter(x=>!x.ex),ex=ok.filter(x=>x.ex);
 el.innerHTML=`<p>Zimesomwa: <b>${items.length}</b> · Mpya: <b class="good">${nw.length}</b> · Zilizopo tayari: <b class="warn">${ex.length}</b> · Zenye kosa: <b class="bad">${bad.length}</b></p>`+
  (ex.length?`<label>Bidhaa zilizopo tayari (${ex.length})<select id="xmode"><option value="skip">Ziruke (usibadilishe chochote)</option><option value="add">Ongeza idadi na ubadilishe bei</option></select></label>`:"")+
  (bad.length?`<p class="bad">Zenye kosa hazitaingizwa: ${bad.slice(0,8).map(x=>"mstari "+x.row+" ("+esc(x.err)+")").join(", ")}${bad.length>8?"…":""}</p>`:"")+
  table(["Jina","Idadi","Kununua","Kuuza","Hali"],items.slice(0,12).map(x=>`<tr><td>${esc(x.name)}</td><td>${isNaN(x.qty)?"—":qf(x.qty)}</td><td>${isNaN(x.buy)?"—":tsh(x.buy)}</td><td>${isNaN(x.sell)?"—":tsh(x.sell)}</td><td class="${x.err?"bad":x.ex?"warn":"good"}">${x.err?esc(x.err):x.ex?"Ipo":"Mpya"}</td></tr>`),"")+(items.length>12?`<p class="mut">…na ${items.length-12} zaidi</p>`:"")+
  `<div class="bar"><button id="xgo" ${ok.length?"":"disabled"}>Ingiza bidhaa ${ok.length}</button><button class="s" id="xno">Acha</button></div>`}
$("xfile").onchange=async e=>{const f=e.target.files[0];if(!f)return;pending=null;
 try{const n=f.name.toLowerCase();let rows;
  if(n.endsWith(".xlsx"))rows=await readXlsx(await f.arrayBuffer());
  else if(n.endsWith(".csv")||n.endsWith(".txt"))rows=readCsv(await f.text());
  else if(n.endsWith(".xls")){pending={items:[],err:"Faili la .xls la zamani halisomeki. Lihifadhi kama .xlsx (Save as) kisha ujaribu tena."};showPrev();return}
  else throw new Error("type");
  pending=parseRows(rows);if(!pending.err&&pending.items.length>1000)pending={items:[],err:"Bidhaa ni nyingi mno kwa mara moja (zaidi ya 1,000). Gawanya faili."};
  if(!pending.err&&!pending.items.length)pending.err="Hakuna bidhaa kwenye faili. Hakikisha umejaza chini ya vichwa vya safu."}
 catch{pending={items:[],err:"Faili haisomeki. Tumia fomu uliyopakua, na ulihifadhi kama .xlsx au .csv."}}
 showPrev()};
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.id==="xno"){pending=null;$("xfile").value="";showPrev()}
 if(b.id==="xgo"&&pending&&!SL()){const mode=$("xmode")?$("xmode").value:"skip",ok=pending.items.filter(x=>!x.err);b.disabled=true;
  const col=fs.collection("shops").doc(shopId).collection("products");let cnt=0,sum=0;const ops=[];
  for(const x of ok){if(x.ex){if(mode!=="add")continue;const p=x.ex,n=num(p.stock)+x.qty,avg=n>0?Math.round((num(p.stock)*num(p.buy)+x.qty*x.buy)/n*100)/100:x.buy;ops.push(bt=>bt.update(col.doc(p.id),{stock:n,buy:avg,sell:x.sell}))}
   else ops.push(bt=>bt.set(col.doc(),{name:x.name,buy:x.buy,sell:x.sell,min:x.min,service:false,stock:x.qty}));
   cnt++;sum+=x.qty*x.buy}
  const done=await run(async()=>{for(let i=0;i<ops.length;i+=400){const bt=fs.batch();ops.slice(i,i+400).forEach(f=>f(bt));await bt.commit()}
   if(cnt)await fs.collection("shops").doc(shopId).collection("moves").doc().set({t:Date.now(),by:me||"",type:"restock",label:"Mzigo kwa Excel: bidhaa "+cnt,note:"",amount:sum})},"Bidhaa "+cnt+" zimeingizwa");
  if(done){pending=null;$("xfile").value=""}showPrev()}});

/* ================= UCHAMBUZI NA GRAFU ================= */
const short=n=>{n=Math.round(n);const a=Math.abs(n);return a>=1e6?(n/1e6).toFixed(a%1e6?1:0)+"M":a>=1e3?(n/1e3).toFixed(a%1e3?1:0)+"k":String(n)};
function buckets(t){const[a]=range();let kind=period==="day"?"hour":["week","month","pickm"].includes(period)?"day":"month";
 const sale=t.s,B=new Map,add=(k,l,r,p)=>{const o=B.get(k)||{k,l,r:0,p:0};o.r+=r;o.p+=p;B.set(k,o)};
 const fixed=[];const now=new Date();
 if(kind==="hour")for(let h=0;h<24;h++)add(h,String(h),0,0);
 if(kind==="day"){let s0,e0;if(period==="week"){s0=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6);e0=now}else if(period==="month"){s0=new Date(now.getFullYear(),now.getMonth(),1);e0=now}else{const[y,m]=pm.split("-").map(Number);s0=new Date(y,m-1,1);e0=new Date(y,m,0)}
  for(let d=new Date(s0.getFullYear(),s0.getMonth(),s0.getDate());d<=e0;d.setDate(d.getDate()+1))add(d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),String(d.getDate()),0,0)}
 if(kind==="month"&&(period==="year"||period==="picky")){const y=period==="year"?now.getFullYear():py;for(let m=0;m<12;m++)add(y*100+m+1,["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"][m],0,0)}
 sale.forEach(x=>{const d=new Date(x.t);const L=lines(x);const r=L.reduce((s,i)=>s+i.qty*i.price,0),p=L.reduce((s,i)=>s+i.qty*(i.price-i.cost),0);
  if(kind==="hour")add(d.getHours(),String(d.getHours()),r,p);else if(kind==="day")add(d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),String(d.getDate()),r,p);
  else add(d.getFullYear()*100+d.getMonth()+1,["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"][d.getMonth()]+(period==="all"?" "+String(d.getFullYear()).slice(2):""),r,p)});
 return{kind,list:[...B.values()].sort((a,b)=>a.k-b.k)}}
function colChart(list,h=190){const W=640,L=44,Bt=24,T=10,w=W-L-8,ih=h-Bt-T,max=Math.max(1,...list.map(o=>Math.max(o.r,o.p,0))),n=list.length,gw=w/Math.max(n,1),bw=Math.max(2,Math.min(26,gw*.38));
 let s=`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Mauzo na faida" style="width:100%;height:auto;display:block">`;
 for(let i=0;i<=3;i++){const y=T+ih-ih*i/3;s+=`<line x1="${L}" x2="${W-8}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L-4}" y="${y+4}" text-anchor="end" font-size="10" fill="var(--mut)">${short(max*i/3)}</text>`}
 const every=Math.ceil(n/16);
 list.forEach((o,i)=>{const cx=L+gw*i+gw/2,hr=ih*o.r/max,hp=ih*Math.max(o.p,0)/max;
  s+=`<rect x="${cx-bw}" y="${T+ih-hr}" width="${bw}" height="${hr}" rx="2" fill="var(--acc)"><title>${esc(o.l)}: mauzo ${tsh(o.r)}, faida ${tsh(o.p)}</title></rect><rect x="${cx}" y="${T+ih-hp}" width="${bw}" height="${hp}" rx="2" fill="var(--good)"><title>${esc(o.l)}: faida ${tsh(o.p)}</title></rect>`;
  if(i%every===0)s+=`<text x="${cx}" y="${h-8}" text-anchor="middle" font-size="10" fill="var(--mut)">${esc(o.l)}</text>`});
 return s+"</svg>"}
function hbars(items,fmt){const max=Math.max(1,...items.map(i=>i.v));return items.length?`<div class="hb">${items.map(i=>`<div><span>${esc(i.n)}</span><i style="width:${Math.max(2,i.v/max*100)}%"></i><b>${fmt(i.v)}</b></div>`).join("")}</div>`:'<p class="mut">Hakuna data katika kipindi hiki.</p>'}
function insights(t){const out=[],sales=t.s;if(!sales.length)return["Hakuna mauzo katika kipindi hiki."];
 const bp=byProduct(sales),bs=bySeller(sales),avg=t.rev/sales.length,days=new Set(sales.map(x=>new Date(x.t).toDateString())).size;
 out.push(`Mauzo ${sales.length}, wastani wa <b>${tsh(avg)}</b> kwa kila mauzo.`);
 if(bp[0])out.push(`Bidhaa inayoongoza: <b>${esc(bp[0].n)}</b> (${tsh(bp[0].r)}).`);
 const bpp=[...bp].sort((a,b)=>b.p-a.p);if(bpp[0])out.push(`Bidhaa yenye faida kubwa zaidi: <b>${esc(bpp[0].n)}</b> (${tsh(bpp[0].p)}).`);
 const neg=bp.filter(x=>x.p<0);if(neg.length)out.push(`<span class="bad">Bidhaa zinazouzwa kwa hasara: ${neg.slice(0,4).map(x=>esc(x.n)).join(", ")}</span>`);
 if(bs.length>1)out.push(`Muuzaji anayeongoza: <b>${esc(bs[0].n)}</b> (${tsh(bs[0].r)}).`);
 const wd=new Array(7).fill(0);sales.forEach(x=>wd[new Date(x.t).getDay()]+=1);const names=["Jumapili","Jumatatu","Jumanne","Jumatano","Alhamisi","Ijumaa","Jumamosi"],mx=Math.max(...wd);if(days>=3)out.push(`Siku yenye wateja wengi: <b>${names[wd.indexOf(mx)]}</b>.`);
 const sold=new Set(sales.flatMap(x=>x.items.map(i=>i.pid))),slow=products.filter(p=>!p.service&&p.stock>0&&!sold.has(p.id)).sort((a,b)=>b.stock*b.buy-a.stock*a.buy).slice(0,4);
 if(slow.length)out.push(`Hazijauzwa kipindi hiki (mtaji umelala): ${slow.map(p=>esc(p.name)).join(", ")}.`);
 const low=products.filter(p=>!p.service&&p.stock<=p.min);if(low.length)out.push(`<span class="warn">Bidhaa ${low.length} zinahitaji kuagizwa.</span>`);
 const marg=t.rev?t.gross/t.rev*100:0;out.push(`Faida ghafi ni <b>${marg.toFixed(1)}%</b> ya mauzo.`);return out}
window.chartsHTML=function(t){const bk=buckets(t),bp=byProduct(t.s).slice(0,10).map(o=>({n:o.n,v:o.r})),bs=bySeller(t.s).map(o=>({n:o.n,v:o.r}));
 const wd=new Array(7).fill(0),nm=["Jpili","Jtatu","Jnne","Jtano","Alh","Ijum","Jmosi"];t.s.forEach(x=>{wd[new Date(x.t).getDay()]+=lines(x).reduce((s,i)=>s+i.qty*i.price,0)});
 return `<h2>Uchambuzi wa mauzo</h2><div class="cart"><ul class="ins">${insights(t).map(x=>`<li>${x}</li>`).join("")}</ul></div>`+
  `<h2>Mauzo na faida ${bk.kind==="hour"?"kwa saa":bk.kind==="day"?"kwa siku":"kwa mwezi"}</h2><div class="cart">${colChart(bk.list)}<div class="mut"><span style="color:var(--acc)">■</span> Mauzo &nbsp; <span style="color:var(--good)">■</span> Faida ghafi</div></div>`+
  `<h2>Bidhaa 10 zinazoongoza (mauzo)</h2><div class="cart">${hbars(bp,tsh)}</div>`+
  (bs.length?`<h2>Mauzo kwa muuzaji</h2><div class="cart">${hbars(bs,tsh)}</div>`:"")+
  `<h2>Siku za wiki (mauzo)</h2><div class="cart">${hbars(wd.map((v,i)=>({n:nm[i],v})),tsh)}</div>`};
window.trendHTML=function(){const prev=period;period="week";const t=totals();const bk=buckets(t);period=prev;return `<h2>Mauzo ya siku 7 zilizopita</h2><div class="cart">${colChart(bk.list,150)}</div>`};

/* ================= PDF ================= */
const HW="278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
const BW="278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584".split(" ").map(Number);
const clean=s=>String(s??"").replace(/[−–—]/g,"-").replace(/…/g,"...").replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
const tw=(s,sz,b)=>{let w=0;for(const ch of clean(s)){const c=ch.charCodeAt(0);w+=(c>=32&&c<=126?(b?BW:HW)[c-32]:556)}return w*sz/1000};
function pesc(s){let o="";for(const ch of clean(s)){const c=ch.charCodeAt(0);if(ch==="\\"||ch==="("||ch===")")o+="\\"+ch;else if(c>=32&&c<=126)o+=ch;else if(c>=160&&c<=255)o+="\\"+c.toString(8).padStart(3,"0");else o+="?"}return o}
const rgb=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(x=>x.toFixed(3)).join(" ")};
class PDF{constructor(){this.W=595;this.H=842;this.m=40;this.pages=[];this.newPage()}
 newPage(){this.c=[];this.pages.push(this.c);this.y=this.m}
 Y(y){return(this.H-y).toFixed(2)}
 rect(x,y,w,h,fill){this.c.push(`${rgb(fill)} rg ${x.toFixed(2)} ${this.Y(y+h)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)}
 line(x1,y1,x2,y2,col="#c8d3e3",w=.6){this.c.push(`${rgb(col)} RG ${w} w ${x1.toFixed(2)} ${this.Y(y1)} m ${x2.toFixed(2)} ${this.Y(y2)} l S`)}
 text(s,x,y,sz=10,o={}){if(s===""||s==null)return;const b=!!o.bold;let X=x;if(o.align==="right")X=x-tw(s,sz,b);else if(o.align==="center")X=x-tw(s,sz,b)/2;
  this.c.push(`BT /${b?"F2":"F1"} ${sz} Tf ${rgb(o.color||"#17263d")} rg ${X.toFixed(2)} ${this.Y(y)} Td (${pesc(s)}) Tj ET`)}
 fit(s,w,sz,b){s=clean(s);if(tw(s,sz,b)<=w)return s;while(s.length>1&&tw(s+"...",sz,b)>w)s=s.slice(0,-1);return s+"..."}
 need(h){if(this.y+h>this.H-this.m-14)this.newPage()}
 h2(s){this.need(40);this.y+=14;this.text(s,this.m,this.y,12.5,{bold:true,color:"#1565d8"});this.line(this.m,this.y+4,this.W-this.m,this.y+4,"#1565d8",1);this.y+=12}
 table(cols,rows,o={}){const x0=this.m,tot=this.W-2*this.m,fw=cols.reduce((a,c)=>a+c.w,0),sc=tot/fw,rh=17;
  const head=()=>{this.rect(x0,this.y,tot,rh,"#e8f1ff");let x=x0;cols.forEach(c=>{const w=c.w*sc;this.text(c.h,c.r?x+w-5:x+5,this.y+12,9,{bold:true,align:c.r?"right":"left",color:"#17263d"});x+=w});this.y+=rh};
  this.need(rh*2+6);head();
  if(!rows.length){this.text("Hakuna data katika kipindi hiki.",x0+5,this.y+12,9,{color:"#586983"});this.y+=rh;return}
  rows.forEach((r,ri)=>{if(this.y+rh>this.H-this.m-14){this.newPage();head()}
   if(ri%2)this.rect(x0,this.y,tot,rh,"#f6f9fe");let x=x0;
   cols.forEach((c,ci)=>{const w=c.w*sc,v=r[ci],txt=typeof v==="object"&&v?v.t:v,col=typeof v==="object"&&v?v.c:"#17263d",b=!!(typeof v==="object"&&v&&v.b);
    this.text(c.r?txt:this.fit(txt,w-10,9,b),c.r?x+w-5:x+5,this.y+12,9,{align:c.r?"right":"left",color:col,bold:b});x+=w});
   this.y+=rh});
  this.line(x0,this.y,x0+tot,this.y);this.y+=4}
 bars(list,h=120){const x0=this.m,W=this.W-2*this.m,L=42;this.need(h+34);const top=this.y+6,ih=h-22,max=Math.max(1,...list.map(o=>Math.max(o.r,o.p,0))),gw=(W-L)/Math.max(list.length,1),bw=Math.max(1.5,Math.min(14,gw*.38));
  for(let i=0;i<=3;i++){const yy=top+ih-ih*i/3;this.line(x0+L,yy,x0+W,yy,"#dbe6f5",.4);this.text(short(max*i/3),x0+L-4,yy+3,7,{align:"right",color:"#586983"})}
  const every=Math.ceil(list.length/18);
  list.forEach((o,i)=>{const cx=x0+L+gw*i+gw/2,hr=ih*o.r/max,hp=ih*Math.max(o.p,0)/max;if(hr>0)this.rect(cx-bw,top+ih-hr,bw,hr,"#1565d8");if(hp>0)this.rect(cx,top+ih-hp,bw,hp,"#157a3d");if(i%every===0)this.text(o.l,cx,top+ih+11,7,{align:"center",color:"#586983"})});
  this.y=top+h-6;this.rect(x0+L,this.y+2,8,8,"#1565d8");this.text("Mauzo",x0+L+12,this.y+9,8);this.rect(x0+L+55,this.y+2,8,8,"#157a3d");this.text("Faida ghafi",x0+L+67,this.y+9,8);this.y+=16}
 build(title){const objs=[],n=this.pages.length;objs[1]="<< /Type /Catalog /Pages 2 0 R >>";
  objs[3]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";objs[4]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  const kids=[];this.pages.forEach((c,i)=>{const pn=5+i*2,cn=pn+1;kids.push(pn+" 0 R");
   const foot=`BT /F1 8 Tf ${rgb("#586983")} rg ${this.m} 24 Td (${pesc("Biashara Yangu POS")}) Tj ET BT /F1 8 Tf ${rgb("#586983")} rg ${(this.W-this.m-tw("Ukurasa "+(i+1)+" kati ya "+n,8)).toFixed(2)} 24 Td (${pesc("Ukurasa "+(i+1)+" kati ya "+n)}) Tj ET`;
   const s=c.join("\n")+"\n"+foot;objs[pn]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cn} 0 R >>`;objs[cn]=`<< /Length ${s.length} >>\nstream\n${s}\nendstream`});
  objs[2]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${n} >>`;const info=5+n*2;objs[info]=`<< /Title (${pesc(title)}) /Producer (Biashara Yangu POS) >>`;
  let out="%PDF-1.4\n";const off=[];for(let i=1;i<=info;i++){off[i]=out.length;out+=`${i} 0 obj\n${objs[i]}\nendobj\n`}
  const xr=out.length;out+=`xref\n0 ${info+1}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${info+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return new Blob([u],{type:"application/pdf"})}}
function periodLabel(){const mn=["Januari","Februari","Machi","Aprili","Mei","Juni","Julai","Agosti","Septemba","Oktoba","Novemba","Desemba"],n=new Date();
 return period==="day"?"Leo, "+n.toLocaleDateString("en-GB"):period==="week"?"Siku 7 zilizopita":period==="month"?mn[n.getMonth()]+" "+n.getFullYear():period==="pickm"?monthName(pm):period==="year"?"Mwaka "+n.getFullYear():period==="picky"?"Mwaka "+py:"Kipindi chote"}
function makePDF(){const t=totals(),p=new PDF,M=p.m,W=p.W,label=periodLabel(),biz=shop?shop.biz:"Biashara";
 p.rect(0,0,W,86,"#1565d8");p.text(biz,M,40,20,{bold:true,color:"#ffffff"});p.text("RIPOTI YA BIASHARA",M,60,11,{bold:true,color:"#ffc83d"});p.text(label+"  ·  Imetolewa "+new Date().toLocaleDateString("en-GB"),M,76,9,{color:"#dbe6f5"});p.y=104;
 const disc=t.s.reduce((a,x)=>a+num(x.disc),0),owed=customers.reduce((a,c)=>a+Math.max(balance(c),0),0),cardW=(W-2*M-16)/3;
 const cards=[["Mauzo",tsh(t.rev),"#17263d"],["Faida ghafi",tsh(t.gross),t.gross<0?"#c0291f":"#157a3d"],[t.net<0?"Hasara halisi":"Faida halisi",tsh(t.net),t.net<0?"#c0291f":"#157a3d"],["Gharama ya bidhaa",tsh(t.cost),"#17263d"],["Matumizi",tsh(t.exp),"#17263d"],["Hasara ya stoo",tsh(t.loss),t.loss?"#c0291f":"#17263d"],["Punguzo lililotolewa",tsh(disc),"#17263d"],["Madeni yanayodaiwa",tsh(owed),owed?"#935800":"#17263d"],["Idadi ya mauzo",String(t.s.length),"#17263d"]];
 cards.forEach((c,i)=>{const x=M+(i%3)*(cardW+8),y=p.y+Math.floor(i/3)*50;p.rect(x,y,cardW,42,"#f1f6fd");p.text(c[0],x+8,y+15,8.5,{color:"#586983"});p.text(c[1],x+8,y+34,13,{bold:true,color:c[2]})});
 p.y+=150;
 const bk=buckets(t);p.h2("Mauzo na faida "+(bk.kind==="hour"?"kwa saa":bk.kind==="day"?"kwa siku":"kwa mwezi"));p.bars(bk.list);
 p.h2("Mwezi kwa mwezi");p.table([{h:"Mwezi",w:120},{h:"Mauzo",w:100,r:1},{h:"Faida ghafi",w:100,r:1},{h:"Matumizi na hasara",w:110,r:1},{h:"Faida halisi",w:100,r:1}],byMonth(t).map(o=>[monthName(o.k),tsh(o.r),tsh(o.p),tsh(o.o),{t:tsh(o.p-o.o),c:o.p-o.o<0?"#c0291f":"#157a3d",b:1}]));
 p.h2("Mauzo kwa bidhaa");p.table([{h:"Bidhaa",w:200},{h:"Idadi",w:60,r:1},{h:"Mauzo",w:100,r:1},{h:"Faida / hasara",w:110,r:1}],byProduct(t.s).slice(0,25).map(o=>[o.n,qf(o.q),tsh(o.r),{t:tsh(o.p),c:o.p<0?"#c0291f":"#157a3d"}]));
 const bs=bySeller(t.s);if(bs.length){p.h2("Mauzo kwa muuzaji");p.table([{h:"Muuzaji",w:180},{h:"Mara",w:50,r:1},{h:"Mauzo",w:110,r:1},{h:"Faida / hasara",w:110,r:1}],bs.map(o=>[o.n,String(o.c),tsh(o.r),{t:tsh(o.p),c:o.p<0?"#c0291f":"#157a3d"}]))}
 const ex=new Map;t.m.filter(m=>m.type==="expense").forEach(m=>ex.set(m.label,(ex.get(m.label)||0)+num(m.amount)));
 p.h2("Matumizi kwa aina");p.table([{h:"Aina",w:260},{h:"Kiasi",w:120,r:1}],[...ex].sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,tsh(v)]));
 const goods=products.filter(x=>!x.service),val=goods.reduce((a,x)=>a+x.stock*x.buy,0),sv=goods.reduce((a,x)=>a+x.stock*x.sell,0);
 p.h2("Stoo sasa");p.table([{h:"Kipimo",w:240},{h:"Thamani",w:140,r:1}],[["Kwa bei ya kununua",tsh(val)],["Kwa bei ya kuuza",tsh(sv)],["Faida inayotarajiwa",tsh(sv-val)],["Bidhaa zinazohitaji kuagizwa",String(goods.filter(x=>x.stock<=x.min).length)]]);
 const debts=customers.filter(c=>balance(c)>0).sort((a,b)=>balance(b)-balance(a));
 if(debts.length){p.h2("Wateja wanaodaiwa");p.table([{h:"Mteja",w:200},{h:"Simu",w:110},{h:"Deni",w:110,r:1}],debts.slice(0,30).map(c=>[c.name,c.phone||"-",{t:tsh(balance(c)),c:"#935800",b:1}]))}
 p.h2("Uchambuzi");insights(t).forEach(s=>{p.need(16);p.text("- "+s.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&#39;/g,"'"),M,p.y+12,9);p.y+=15});
 return p.build("Ripoti ya "+biz+" - "+label)}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||SL())return;
 if(b.id==="pdf"){try{const bl=makePDF();saveBlob(bl,"ripoti-"+(shop?shop.biz:"biashara").replace(/[^A-Za-z0-9]+/g,"-")+"-"+periodLabel().replace(/[^A-Za-z0-9]+/g,"-")+".pdf");say("PDF inapakuliwa.")}catch(x){say("PDF haikutengenezwa.")}}
 if(b.id==="prt")window.print()});
window.makePDF=makePDF;window.periodLabel=periodLabel;

/* ================= iPHONE ================= */
const ua=navigator.userAgent,isIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),standalone=navigator.standalone||matchMedia("(display-mode: standalone)").matches;
const inApp=/FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|Snapchat|Twitter|TikTok/i.test(ua),isSafari=/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
const iosHTML=()=>`<div class="cart"><strong>Kuweka app kwenye iPhone</strong>${inApp?'<p class="bad">Umefungua kwenye kivinjari kidogo cha programu nyingine. Bonyeza nukta tatu au alama ya Safari, chagua <b>Open in Safari</b>, kisha endelea.</p>':""}<ol style="margin:4px 0 0;padding-left:20px"><li>Fungua kiungo hiki kwenye <b>Safari</b>.</li><li>Bonyeza kitufe cha <b>Share</b> (mraba wenye mshale wa juu) chini ya skrini.</li><li>Shuka na ubonyeze <b>Add to Home Screen</b> (Weka kwenye Skrini ya Nyumbani).</li><li>Bonyeza <b>Add</b> (Ongeza). Ikoni ya app itaonekana kwenye skrini.</li></ol>${!isSafari&&!inApp?'<p class="mut">Ukitumia Chrome ya iPhone, ikiwa hukuona chaguo hilo, tumia Safari.</p>':""}</div>`;
if(isIOS&&!standalone){$("iosg").innerHTML=iosHTML();$("akn").insertAdjacentHTML("afterbegin",'<div id="iosa">'+iosHTML()+"</div>")}

/* ================= KILA RENDER ================= */
window.after2=function(){applyRole();if(!SL()){startTeam();renderTeam()}};
if(typeof render==="function"&&$("app").hidden===false)render();
})();
