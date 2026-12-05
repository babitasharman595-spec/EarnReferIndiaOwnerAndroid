/* Extracted from deployed customer panel HTML. Script block 1; attributes: none */
const SB_URL="https://ravksityhiteskvmwqmf.supabase.co", SB_KEY="sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx", ROLE="customer";
const db=supabase.createClient(SB_URL,SB_KEY);
let me=null,profile=null,worker=null,customer=null,active="Overview";
const $=id=>document.getElementById(id);
function msg(s){$("status").textContent=s}
async function login(){msg("जाँच हो रही है…");const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error){msg(error.message);return}await boot(data.user)}
async function logout(){await db.auth.signOut();location.reload()}
async function boot(user){me=user;const p=await db.from("profiles").select("*").eq("id",user.id).maybeSingle();if(p.error||!p.data||p.data.role!==ROLE){await db.auth.signOut();msg("इस पैनल के लिए अनुमति नहीं है।");return}profile=p.data;
if(ROLE==="worker"){const q=await db.from("workers").select("*").eq("auth_user_id",user.id).maybeSingle();worker=q.data}
if(ROLE==="customer"){const q=await db.from("customers").select("*").eq("auth_user_id",user.id).maybeSingle();if(q.error||!q.data){await db.auth.signOut();msg("Customer profile link नहीं मिला। कृपया Owner से जाँच करवाएँ।");return}customer=q.data}
$("login").classList.add("hidden");$("app").classList.remove("hidden");$("userbar").classList.remove("hidden");$("who").textContent=user.email;$("identity").textContent=profile.display_name||user.email;
const labels=["My Overview","My Profile","My Leads","My Commissions"];active=labels[0];$("tabs").innerHTML=labels.map((x,i)=>'<button class="'+(i===0?'active':'secondary')+'" onclick="show(\''+x+'\',this)">'+x+'</button>').join("");await show(active,$("tabs").firstChild)}
async function count(table,filters=[]){let q=db.from(table).select("*",{count:"exact",head:true});for(const [k,v] of filters)q=q.eq(k,v);const {count,error}=await q;return error?"—":count}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function table(rows,cols){if(!rows?.length)return '<p class="muted">अभी कोई रिकॉर्ड नहीं है।</p>';return '<div class="scroll"><table><tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join("")+'</tr>'+rows.map(r=>'<tr>'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join("")+'</tr>').join("")+'</table></div>'}
async function getRows(t,filters=[],limit=100){let q=db.from(t).select("*").order("created_at",{ascending:false}).limit(limit);for(const [k,v] of filters)q=q.eq(k,v);const {data,error}=await q;if(error)throw error;return data||[]}
async function show(label,btn){active=label;document.querySelectorAll(".tabs button").forEach(b=>{b.className=b===btn?"active":"secondary"});const v=$("view");v.innerHTML='<p class="muted">लोड हो रहा है…</p>';try{
if(ROLE==="owner"){
if(label==="Overview"){const vals=await Promise.all(["workers","customers","leads","commissions","registration_requests"].map(t=>count(t)));v.innerHTML='<div class="grid">'+["Workers","Customers","Leads","Commissions","Registration Requests"].map((n,i)=>'<div class="metric">'+n+'<b>'+vals[i]+'</b></div>').join("")+'</div><div class="notice">Owner panel का Backend live Supabase project से जुड़ा है।</div>'}
else if(label==="Registration Requests"){const rows=await getRows("registration_requests");v.innerHTML=table(rows,[["registration_number","Reg #"],["account_type","Type"],["full_name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"]]);}
else if(label==="Workers"){const rows=await getRows("workers");v.innerHTML=table(rows,[["worker_uid","Worker UID"],["name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"],["referral_code","Referral"]]);}
else if(label==="Customers"){const rows=await getRows("customers");v.innerHTML=table(rows,[["customer_uid","Customer UID"],["name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"]]);}
else if(label==="Leads"){const rows=await getRows("leads");v.innerHTML=table(rows,[["id","ID"],["worker_id","Worker"],["customer_name","Customer"],["customer_mobile","Mobile"],["requirement","Requirement"],["status","Status"]]);}
else if(label==="Commissions"){const rows=await getRows("commissions");v.innerHTML=table(rows,[["id","ID"],["worker_id","Worker"],["customer_id","Customer"],["amount","Amount"],["currency","Currency"],["status","Status"]]);}
else if(label==="Telegram Channels"){const rows=await getRows("project_channels");v.innerHTML=table(rows,[["display_name","Channel"],["channel_key","Key"],["telegram_url","Telegram Link"],["is_active","Active"]]);}
}else if(ROLE==="worker"){
if(label==="My Overview"){const wid=worker?.id;const vals=wid?await Promise.all([count("customers",[["worker_id",wid]]),count("leads",[["worker_id",wid]]),count("commissions",[["worker_id",wid]])]):[0,0,0];v.innerHTML='<div class="grid">'+["Customers","Leads","Commissions"].map((n,i)=>'<div class="metric">'+n+'<b>'+vals[i]+'</b></div>').join("")+'</div><div class="notice">स्थिति: '+esc(worker?.status||"Worker profile not linked")+' · Referral: '+esc(worker?.referral_code||"Pending")+'</div>'}
else if(label==="My Profile"){v.innerHTML=worker?table([worker],[["worker_uid","Worker UID"],["name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"],["referral_code","Referral"]]):"Worker profile अभी link नहीं है।"}
else if(label==="My Customers"){v.innerHTML=table(await getRows("customers",[["worker_id",worker?.id]]),[["customer_uid","UID"],["name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"]]);}
else if(label==="My Leads"){const rows=await getRows("leads",[["worker_id",worker?.id]]);v.innerHTML='<h3>मेरी Leads</h3>'+table(rows,[["id","ID"],["customer_name","Customer"],["customer_mobile","Mobile"],["requirement","Requirement"],["status","Status"]])+'<h3 style="margin-top:18px">नई Lead जोड़ें</h3><input id="ln" placeholder="Customer name"><input id="lm" placeholder="Mobile"><textarea id="lr" placeholder="Requirement"></textarea><button onclick="addLead()">Submit Lead</button><div id="actionmsg"></div>'}
else if(label==="My Commissions"){v.innerHTML=table(await getRows("commissions",[["worker_id",worker?.id]]),[["id","ID"],["amount","Amount"],["currency","Currency"],["status","Status"],["created_at","Date"]]);}
}else{
if(label==="My Overview"){const cid=customer?.id;const vals=cid?await Promise.all([count("leads",[["customer_id",cid]]),count("commissions",[["customer_id",cid]])]):[0,0];v.innerHTML='<div class="grid">'+["My Leads","My Commissions"].map((n,i)=>'<div class="metric">'+n+'<b>'+vals[i]+'</b></div>').join("")+'</div>'}
else if(label==="My Profile"){v.innerHTML=customer?table([customer],[["customer_uid","Customer UID"],["name","Name"],["mobile","Mobile"],["email","Email"],["city","City"],["status","Status"]]):"Customer profile अभी link नहीं है।"}
else if(label==="My Leads"){v.innerHTML=table(await getRows("leads",[["customer_id",customer?.id]]),[["id","ID"],["customer_name","Customer"],["requirement","Requirement"],["status","Status"],["created_at","Date"]]);}
else if(label==="My Commissions"){v.innerHTML=table(await getRows("commissions",[["customer_id",customer?.id]]),[["id","ID"],["amount","Amount"],["currency","Currency"],["status","Status"]]);}
}
}catch(e){v.innerHTML='<div class="notice">डेटा लोड नहीं हुआ: '+esc(e.message||e)+'</div>'}}
async function addLead(){const {error}=await db.from("leads").insert({worker_id:worker.id,customer_name:$("ln").value.trim(),customer_mobile:$("lm").value.trim(),requirement:$("lr").value.trim()});$("actionmsg").textContent=error?error.message:"Lead submit हो गई।";if(!error)show("My Leads",document.querySelector(".tabs button:nth-child(4)"))}
db.auth.getSession().then(({data})=>{if(data.session)boot(data.session.user)});

$("loginBtn").addEventListener("click", async () => {
  const button = $("loginBtn"); button.disabled = true;
  try { await login(); } catch (e) { msg("लॉगिन में समस्या: " + (e.message || e)); }
  finally { button.disabled = false; }
});
$("password").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("loginBtn").click(); } });
$("logoutBtn").addEventListener("click", async () => { try { await logout(); } catch (e) { msg("Logout में समस्या: " + (e.message || e)); } });
