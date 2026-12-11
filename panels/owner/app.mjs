/* Extracted from deployed owner panel HTML. Script block 1; attributes: type="module" */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.56.0/+esm';
const sb=createClient('https://ravksityhiteskvmwqmf.supabase.co','sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TABS=['Overview','Registrations','Workers','Customers','Leads','Commissions','Notes','Channels','Deleted'];
let user=null,cur='Overview';
const fmt=d=>d?new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'';
function tbl(rows,cols){if(!rows.length)return '<p class="muted">अभी कोई रिकॉर्ड नहीं है।</p>';return '<div class="scroll"><table><tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join('')+'</tr>').join('')+'</table></div>'}
async function rows(t,order='created_at'){let q=sb.from(t).select('*');if(t==='workers'||t==='customers')q=q.is('deleted_at',null);const {data,error}=await q.order(order,{ascending:false}).limit(200);if(error)throw error;return data||[]}
async function enter(u){
 if(u.app_metadata?.role!=='owner'){await sb.auth.signOut();throw new Error('यह खाता Owner access के लिए अधिकृत नहीं है।')}
 const {data:p,error}=await sb.from('profiles').select('role,display_name').eq('id',u.id).single();
 if(error||p?.role!=='owner'){await sb.auth.signOut();throw new Error('Owner profile सत्यापित नहीं हो सका।')}
 user=u;$('hello').textContent=p.display_name||'Owner';
 $('login').classList.add('hidden');$('dash').classList.remove('hidden');$('logoutBtn').classList.remove('hidden');
 $('tabs').innerHTML=TABS.map(t=>'<button data-tab="'+t+'">'+t+'</button>').join('');
 show('Overview');
}
async function show(t){
 cur=t;document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
 const v=$('view');v.innerHTML='<p class="muted">लोड हो रहा है…</p>';
 try{
 if(t==='Overview'){
  const {data,error}=await sb.rpc('owner_dashboard_counts');if(error)throw error;
  const L=[['workers','Workers'],['customers','Customers'],['leads','Leads'],['commissions','Commissions'],['applications','Registration Requests'],['channels','Active Channels']];
  v.innerHTML='<div class="tiles">'+L.map(l=>'<div class="tile"><span class="small">'+l[1]+'</span><strong>'+esc(data?.[l[0]]??'—')+'</strong></div>').join('')+'</div><p class="small" style="margin-top:14px">डेटा लाइव Supabase से आ रहा है। केवल Owner देख सकता है।</p>';
 }else if(t==='Registrations'){
  const r=await rows('registration_requests');
  v.innerHTML=(r.length?r.map(x=>'<div class="item" data-id="'+esc(x.id)+'"><div><b>#'+esc(x.registration_number)+' · '+esc(x.full_name||'(नाम नहीं)')+'</b> <span class="pill '+esc(x.status)+'">'+esc(x.status)+'</span> <span class="pill">'+esc(x.account_type)+'</span>'+(x.assigned_login_id?' <span class="pill approved">'+esc(x.assigned_login_id)+'</span>':'')+'</div><div class="grid2 small"><div>Mobile: '+esc(x.mobile)+'</div><div>Email: '+esc(x.email)+'</div><div>City: '+esc(x.city)+'</div><div>Submitted: '+esc(fmt(x.created_at))+'</div>'+(x.reviewed_at?'<div>Reviewed: '+esc(fmt(x.reviewed_at))+'</div>':'')+'</div><label>Owner note</label><textarea data-note>'+esc(x.owner_notes)+'</textarea><div class="row"><button data-act="approved">Approve</button><button class="sec" data-act="limited_access">Limited access</button><button class="bad" data-act="rejected">Reject</button></div><div class="ok" data-msg></div></div>').join(''):'<p class="muted">अभी कोई रजिस्ट्रेशन रिक्वेस्ट नहीं है।</p>')+'<p class="small">नोट: Worker रिक्वेस्ट Approve करने पर Worker UID (ERI-…) अपने आप बनता है। Worker/Customer का लॉगिन खाता बनाना अगला चरण है।</p>';
 }else if(t==='Workers'){
  const r=await rows('workers');
  v.innerHTML=(r.length?r.map(x=>'<div class="item" data-entity="worker" data-id="'+esc(x.id)+'"><b>'+esc(x.worker_uid||'')+' · '+esc(x.name)+'</b><div class="grid2 small"><div>Mobile: '+esc(x.mobile)+'</div><div>Email: '+esc(x.email)+'</div><div>City: '+esc(x.city)+'</div><div>Status: '+esc(x.status)+'</div><div>Referral: '+esc(x.referral_code)+'</div></div><button class="bad" data-soft-delete>Remove Worker</button></div>').join(''):'<p class="muted">अभी कोई सक्रिय Worker नहीं है।</p>');
 }else if(t==='Customers'){
  const r=await rows('customers');
  v.innerHTML=(r.length?r.map(x=>'<div class="item" data-entity="customer" data-id="'+esc(x.id)+'"><b>'+esc(x.customer_uid||'')+' · '+esc(x.name)+'</b><div class="grid2 small"><div>Mobile: '+esc(x.mobile)+'</div><div>Email: '+esc(x.email)+'</div><div>City: '+esc(x.city)+'</div><div>Status: '+esc(x.status)+'</div></div><button class="bad" data-soft-delete>Remove Customer</button></div>').join(''):'<p class="muted">अभी कोई सक्रिय Customer नहीं है।</p>');
 }else if(t==='Leads'){
  v.innerHTML=tbl(await rows('leads'),[['id','ID'],['worker_id','Worker'],['customer_name','Customer'],['customer_mobile','Mobile'],['requirement','Requirement'],['status','Status']]);
 }else if(t==='Commissions'){
  v.innerHTML=tbl(await rows('commissions'),[['id','ID'],['worker_id','Worker'],['customer_id','Customer'],['amount','Amount'],['currency','Cur'],['status','Status']]);
 }else if(t==='Channels'){
  const r=await rows('project_channels','id');
  v.innerHTML=r.map(c=>'<div class="item"><b>'+esc(c.display_name)+'</b> <span class="small">('+esc(c.channel_key)+')</span><div class="small">'+esc(c.purpose)+'</div><a href="'+esc(c.telegram_url)+'" target="_blank" rel="noopener noreferrer">Open Telegram channel</a></div>').join('');
 }else if(t==='Deleted'){
  const {data:r,error}=await sb.rpc('owner_list_deleted_customer_workers');if(error)throw error;
  v.innerHTML=(r?.length?r.map(x=>'<div class="item" data-entity="'+esc(x.entity_type)+'" data-id="'+esc(x.entity_id)+'"><b>'+esc(x.display_name)+'</b> <span class="pill">Deleted '+esc(x.entity_type)+'</span><div class="small">Mobile: '+esc(x.mobile)+' · '+esc(x.email)+' · '+esc(fmt(x.deleted_at))+'</div><button data-restore>Restore</button></div>').join(''):'<p class="muted">Deleted list खाली है।</p>');
 }else if(t==='Notes'){
  const r=await rows('owner_notes');
  v.innerHTML='<h3>नया नोट / इन्क्वायरी सेव करें</h3><label>प्रकार</label><select id="nKind"><option value="note">Note</option><option value="inquiry">Inquiry</option></select><label>शीर्षक</label><input id="nTitle" maxlength="160"><label>विवरण</label><textarea id="nBody"></textarea><label>संपर्क (मोबाइल/ईमेल, वैकल्पिक)</label><input id="nContact" maxlength="120"><div class="row"><button data-save-note>Save</button></div><div class="ok" id="nMsg"></div><h3 style="margin-top:20px">सेव किए गए ('+r.length+')</h3>'+(r.length?r.map(n=>'<div class="item" data-nid="'+esc(n.id)+'"><b>'+esc(n.title)+'</b> <span class="pill">'+esc(n.kind)+'</span><div class="small">'+esc(fmt(n.created_at))+(n.contact?' · '+esc(n.contact):'')+'</div><p>'+esc(n.body)+'</p><button class="bad" data-del-note>Delete</button></div>').join(''):'<p class="muted">अभी कोई नोट नहीं है।</p>');
 }
 }catch(e){v.innerHTML='<p class="err">डेटा लोड नहीं हुआ: '+esc(e.message||e)+'</p>'}
}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)show(b.dataset.tab)});
$('view').addEventListener('click',async e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const item=btn.closest('.item');
 if(btn.dataset.softDelete&&item){
  if(!confirm('इस '+(item.dataset.entity==='worker'?'Worker':'Customer')+' को हटाएँ?'))return;
  btn.disabled=true;
  const {data,error}=await sb.rpc('owner_set_customer_worker_deleted',{p_entity_type:item.dataset.entity,p_entity_id:Number(item.dataset.id),p_deleted:true});
  if(error){btn.disabled=false;alert(error.message);return}
  if(data!==true){btn.disabled=false;alert('रिकॉर्ड नहीं मिला या पहले ही हटाया जा चुका है।');return}
  await show(item.dataset.entity==='worker'?'Workers':'Customers');
 }else if(btn.dataset.restore&&item){
  btn.disabled=true;
  const {data,error}=await sb.rpc('owner_set_customer_worker_deleted',{p_entity_type:item.dataset.entity,p_entity_id:Number(item.dataset.id),p_deleted:false});
  if(error){btn.disabled=false;alert(error.message);return}
  if(data!==true){btn.disabled=false;alert('रिकॉर्ड Restore नहीं हुआ।');return}
  await show('Deleted');
 }else if(btn.dataset.act&&item){
  const note=item.querySelector('[data-note]').value.trim(),msg=item.querySelector('[data-msg]');
  if(btn.dataset.act==='rejected'&&!confirm('इस रिक्वेस्ट को Reject करें?'))return;
  btn.disabled=true;
  if(btn.dataset.act==='approved'){
   if(note){await sb.from('registration_requests').update({owner_notes:note}).eq('id',item.dataset.id)}
   const {data:res,error:aerr}=await sb.rpc('approve_registration',{p_id:item.dataset.id});
   btn.disabled=false;
   if(aerr){msg.className='err';msg.textContent=aerr.message;return}
   await show('Registrations');
   if(res&&res.worker_uid)alert('Worker UID बना: '+res.worker_uid);
   return;
  }
  const {error}=await sb.from('registration_requests').update({status:btn.dataset.act,owner_notes:note||null,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',item.dataset.id);
  btn.disabled=false;
  if(error){msg.className='err';msg.textContent=error.message}else{show('Registrations')}
 }else if('saveNote' in btn.dataset){
  const title=$('nTitle').value.trim(),m=$('nMsg');
  if(!title){m.className='err';m.textContent='शीर्षक ज़रूरी है।';return}
  btn.disabled=true;
  const {error}=await sb.from('owner_notes').insert({kind:$('nKind').value,title,body:$('nBody').value.trim()||null,contact:$('nContact').value.trim()||null});
  btn.disabled=false;
  if(error){m.className='err';m.textContent=error.message}else{show('Notes')}
 }else if('delNote' in btn.dataset&&item){
  if(!confirm('यह नोट हमेशा के लिए हटाएँ?'))return;
  const {error}=await sb.from('owner_notes').delete().eq('id',item.dataset.nid);
  if(error)alert(error.message);else show('Notes');
 }
});

// Owner self-service password recovery. Existing owner role checks remain unchanged.
const recoveryBox=$('recoveryBox'),recoveryRequestForm=$('recoveryRequestForm'),recoverySetForm=$('recoverySetForm'),recoveryMessage=$('recoveryMessage');
function recoveryView(mode){
 $('loginForm').classList.toggle('hidden',mode!=='login');
 $('forgotPassword').classList.toggle('hidden',mode!=='login');
 recoveryBox.classList.toggle('hidden',mode==='login');
 recoveryRequestForm.classList.toggle('hidden',mode!=='request');
 recoverySetForm.classList.toggle('hidden',mode!=='set');
 recoveryMessage.textContent='';
}
$('forgotPassword').addEventListener('click',e=>{e.preventDefault();$('recoveryEmail').value=$('email').value.trim();recoveryView('request')});
$('backToLogin').addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'',location.pathname+location.search);recoveryView('login')});
recoveryRequestForm.addEventListener('submit',async e=>{
 e.preventDefault();const b=$('recoverySendBtn');b.disabled=true;b.textContent='Sending…';recoveryMessage.className='';
 try{const {error}=await sb.auth.resetPasswordForEmail($('recoveryEmail').value.trim(),{redirectTo:location.origin+location.pathname});if(error)throw error;
 recoveryMessage.className='success';recoveryMessage.textContent='यदि यह Owner Email मान्य है, तो Reset Link भेज दिया गया है। Inbox और Spam जाँचें。';
 }catch(err){recoveryMessage.className='err';recoveryMessage.textContent=err.message||'Reset Link नहीं भेजा जा सका।'}finally{b.disabled=false;b.textContent='Send Reset Link'}
});
recoverySetForm.addEventListener('submit',async e=>{
 e.preventDefault();const p=$('newOwnerPassword').value,c=$('confirmOwnerPassword').value,b=$('saveOwnerPassword');
 if(p.length<8){recoveryMessage.className='err';recoveryMessage.textContent='Password कम से कम 8 अक्षर का होना चाहिए।';return}
 if(p!==c){recoveryMessage.className='err';recoveryMessage.textContent='दोनों Password एक जैसे नहीं हैं।';return}
 b.disabled=true;b.textContent='Saving…';
 try{const {error}=await sb.auth.updateUser({password:p});if(error)throw error;
 recoveryMessage.className='success';recoveryMessage.textContent='Password सफलतापूर्वक बदल गया। अब नए Password से Login करें।';
 await sb.auth.signOut();history.replaceState(null,'',location.pathname+location.search);recoverySetForm.reset();window.setTimeout(()=>recoveryView('login'),1200);
 }catch(err){recoveryMessage.className='err';recoveryMessage.textContent=err.message||'Password अपडेट नहीं हुआ।'}finally{b.disabled=false;b.textContent='Save New Password'}
});
if(location.hash.includes('type=recovery'))recoveryView('set');

$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('loginError').textContent='';$('loginBtn').disabled=true;$('loginBtn').textContent='Checking…';
 try{const {data,error}=await sb.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error)throw error;await enter(data.user)}catch(err){$('loginError').textContent=err.message||'Login failed'}finally{$('loginBtn').disabled=false;$('loginBtn').textContent='Secure Login'}});
$('logoutBtn').addEventListener('click',async()=>{await sb.auth.signOut();location.reload()});
const {data:{session}}=await sb.auth.getSession();
if(session){try{await enter(session.user)}catch(e){$('loginError').textContent=e.message}}
