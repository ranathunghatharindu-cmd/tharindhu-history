import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, collection, query, where, getDocs, addDoc, setDoc, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app), storage = getStorage(app), functions = getFunctions(app);
let currentUser=null, isAdmin=false, studentData=null;
const toast = msg => { $("toast").textContent=msg; $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),3000); };
$("year").textContent = new Date().getFullYear();
$("loginOpen").onclick=()=>$("loginModal").classList.remove("hidden");
document.querySelectorAll("[data-close]").forEach(x=>x.onclick=()=>$("loginModal").classList.add("hidden"));
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginError").textContent="";try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);}catch(err){$("loginError").textContent="Login අසාර්ථකයි. Email සහ Password පරීක්ෂා කරන්න."; }});
$("logout").onclick=()=>signOut(auth);
onAuthStateChanged(auth,async user=>{
 currentUser=user;
 if(!user){$("portal").classList.add("hidden");return;}
 try{
  const token=await user.getIdTokenResult(true); isAdmin=token.claims.admin===true;
  const snap=await getDoc(doc(db,"students",user.uid)); studentData=snap.exists()?snap.data():{};
  $("whoami").textContent=studentData.name||user.email;
  $("myName").value=studentData.name||"";$("mySchool").value=studentData.school||"";$("myDistrict").value=studentData.district||"";$("myId").value=studentData.studentId||"";
  $("myPhoto").src=studentData.photoURL||"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Crect width='100%25' height='100%25' rx='70' fill='%23e4edf9'/%3E%3Ctext x='50%25' y='55%25' text-anchor='middle' font-size='42' fill='%236b8bb8'%3E%3F%3C/text%3E%3C/svg%3E";
  document.querySelector(".admin-only").classList.toggle("hidden",!isAdmin);
  $("portal").classList.remove("hidden");$("loginModal").classList.add("hidden");
  await Promise.all([loadResults(),loadResources(),loadNotices()]); if(isAdmin) await loadStudents();
 }catch(err){toast("Profile එක ලබාගැනීමට නොහැකි වුණා.");}
});
document.querySelectorAll(".side-link").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".side-link").forEach(x=>x.classList.remove("active"));btn.classList.add("active");document.querySelectorAll(".tab-panel").forEach(x=>x.classList.add("hidden"));$("tab-"+btn.dataset.tab).classList.remove("hidden");});
$("photoInput").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>5*1024*1024){toast("5MB ට අඩු Image එකක් තෝරන්න.");return;}try{const path=`profilePhotos/${currentUser.uid}/${Date.now()}-${file.name}`;const r=ref(storage,path);await uploadBytes(r,file);const url=await getDownloadURL(r);await setDoc(doc(db,"students",currentUser.uid),{photoURL:url,updatedAt:serverTimestamp()},{merge:true});$("myPhoto").src=url;toast("Profile Photo සුරැකුණා.");}catch(err){toast("Photo Upload අසාර්ථකයි.");}});
async function loadResults(){const qy=query(collection(db,"results"),where("studentUid","==",currentUser.uid));const s=await getDocs(qy);$("myResults").innerHTML=s.empty?"<p class='muted'>තවම ප්‍රතිඵල එකතු කර නැත.</p>":s.docs.map(d=>{const x=d.data(),total=Number(x.mcq)+Number(x.structured)+Number(x.essay);return `<article class="result-item"><h3>${esc(x.exam||"විභාගය")}</h3><div class="result-metrics"><span>MCQ <b>${x.mcq}</b></span><span>Structured <b>${x.structured}</b></span><span>Essay <b>${x.essay}</b></span><span>Total <b>${total}</b></span></div></article>`}).join("");}
async function loadResources(){const s=await getDocs(query(collection(db,"resources"),orderBy("createdAt","desc")));$("resourceList").innerHTML=s.empty?"<p class='muted'>තවම සම්පත් එක් කර නැත.</p>":s.docs.map(d=>{const x=d.data();return `<article class="resource-item"><h3>${esc(x.title)}</h3><p class="muted">${esc(x.description||"")}</p>${x.fileURL?`<a class="btn btn-outline" href="${safeUrl(x.fileURL)}" target="_blank" rel="noopener">File බලන්න ↗</a>`:""} ${x.youtube?`<a class="btn btn-outline" href="${safeUrl(x.youtube)}" target="_blank" rel="noopener">YouTube ↗</a>`:""}</article>`}).join("");}
async function loadNotices(){const s=await getDocs(query(collection(db,"notices"),orderBy("createdAt","desc")));$("noticeList").innerHTML=s.empty?"<p class='muted'>නිවේදන නැත.</p>":s.docs.map(d=>{const x=d.data();return `<article class="notice-item"><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p></article>`}).join("");}
async function loadStudents(){const s=await getDocs(collection(db,"students"));$("studentList").innerHTML=s.empty?"සිසුන් නැත.":s.docs.map(d=>{const x=d.data();return `<div class="student-row"><span><b>${esc(x.name||"")}</b><br>${esc(x.email||"")} · ${esc(x.studentId||"")}</span><span>${esc(x.year||"")}</span></div>`}).join("");}
$("studentForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);try{const call=createStudentAccount;const result=await call({name:f.get("name"),email:f.get("email"),password:f.get("password"),school:f.get("school"),district:f.get("district"),year:f.get("year")});toast("Student account එක සෑදුවා. UID: "+result.data.uid);e.target.reset();await loadStudents();}catch(err){toast(err.message||"Account සෑදීම අසාර්ථකයි.");}});
const createStudentAccount=httpsCallable(functions,"createStudentAccount");
$("marksForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);try{await addDoc(collection(db,"results"),{studentUid:f.get("uid").trim(),exam:f.get("exam"),mcq:Number(f.get("mcq")),structured:Number(f.get("structured")),essay:Number(f.get("essay")),createdAt:serverTimestamp(),createdBy:currentUser.uid});toast("ලකුණු සුරැකුණා.");e.target.reset();}catch(err){toast("ලකුණු සුරැකීමට නොහැකි වුණා.");}});
$("noticeForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);try{await addDoc(collection(db,"notices"),{title:f.get("title"),body:f.get("body"),createdAt:serverTimestamp(),createdBy:currentUser.uid});toast("නිවේදනය පළ කළා.");e.target.reset();await loadNotices();}catch(err){toast("නිවේදනය පළ කිරීම අසාර්ථකයි.");}});
$("resourceForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);try{let fileURL="";const file=f.get("file");if(file&&file.size){if(file.size>20*1024*1024)throw Error("File එක 20MB ට අඩු විය යුතුයි.");const r=ref(storage,`resources/${currentUser.uid}/${Date.now()}-${file.name}`);await uploadBytes(r,file);fileURL=await getDownloadURL(r);}await addDoc(collection(db,"resources"),{title:f.get("title"),description:f.get("description"),fileURL,youtube:f.get("youtube"),createdAt:serverTimestamp(),createdBy:currentUser.uid});toast("සම්පත එක් කළා.");e.target.reset();await loadResources();}catch(err){toast(err.message||"Upload අසාර්ථකයි.");}});
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function safeUrl(v=""){try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)?u.href:"#";}catch{return "#";}}
