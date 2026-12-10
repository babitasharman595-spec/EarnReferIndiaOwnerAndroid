/* Extracted from deployed owner panel HTML. Script block 1; attributes: type="module" */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.56.0/+esm';
const sb=createClient('https://ravksityhiteskvmwqmf.supabase.co','sb_publishable_zBAvuD0FfyAZsvSMFDWH3w_Q8IzEFQx',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TABS=['Overview','Customers','Workers','Business Model 1','Business Model 2','Business Model 3','Telegram & YouTube','Facebook & Video','Tools & Backup','AI Control Center'];
let user=null,cur='Overview';
const fmt=d=>d?new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'';
function tbl(rows,cols){if(!rows.length)return '<p class="muted">अभी कोई रिकॉर्ड नहीं है।</p>';return '<div class="scroll"><table><tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join('')+'</tr>').join('')+'</table></div>'}
async function rows(t,order='created_at'){const {data,error}=await sb.from(t).select('*').order(order,{ascending:false}).limit(200);if(error)throw error;return data||[]}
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
  v.innerHTML='<div class="tiles">'+L.map(l=>'<div class="tile"><span class="small">'+l[1]+'</span><strong>'+esc(data?.[l[0]]??'—')+'</strong></div>').join('')+'</div><p class="small" style="margin-top:14px">डेटा लाइव Supabase से आ रहा है। केवल Owner देख सकता है।</p><h2 class="section-title">Owner Operations</h2><div class="row"><button class="sec" data-tab="Registrations">Registration Approvals</button><button class="sec" data-tab="Leads">Leads</button><button class="sec" data-tab="Commissions">Commission Ledger</button><button class="sec" data-tab="Notes">Notes & Inquiries</button><button class="sec" data-tab="Channels">Telegram Channels</button></div><p class="status-note">नीचे के 9 मुख्य पेज और अलग Special AI Control Center Owner workspace का हिस्सा हैं।</p>';
 }else if(t==='Registrations'){
  const r=await rows('registration_requests');
  v.innerHTML=(r.length?r.map(x=>'<div class="item" data-id="'+esc(x.id)+'"><div><b>#'+esc(x.registration_number)+' · '+esc(x.full_name||'(नाम नहीं)')+'</b> <span class="pill '+esc(x.status)+'">'+esc(x.status)+'</span> <span class="pill">'+esc(x.account_type)+'</span>'+(x.assigned_login_id?' <span class="pill approved">'+esc(x.assigned_login_id)+'</span>':'')+'</div><div class="grid2 small"><div>Mobile: '+esc(x.mobile)+'</div><div>Email: '+esc(x.email)+'</div><div>City: '+esc(x.city)+'</div><div>Submitted: '+esc(fmt(x.created_at))+'</div>'+(x.reviewed_at?'<div>Reviewed: '+esc(fmt(x.reviewed_at))+'</div>':'')+'</div><label>Owner note</label><textarea data-note>'+esc(x.owner_notes)+'</textarea><div class="row"><button data-act="approved">Approve</button><button class="sec" data-act="limited_access">Limited access</button><button class="bad" data-act="rejected">Reject</button></div><div class="ok" data-msg></div></div>').join(''):'<p class="muted">अभी कोई रजिस्ट्रेशन रिक्वेस्ट नहीं है।</p>')+'<p class="small">नोट: Worker रिक्वेस्ट Approve करने पर Worker UID (ERI-…) अपने आप बनता है। Worker/Customer का लॉगिन खाता बनाना अगला चरण है।</p>';
 }else if(t==='Workers'){
  v.innerHTML=tbl(await rows('workers'),[['worker_uid','UID'],['name','Name'],['mobile','Mobile'],['email','Email'],['city','City'],['status','Status'],['referral_code','Referral']]);
 }else if(t==='Business Model 1'||t==='Business Model 2'||t==='Business Model 3'){
  const modelNo=Number(t.slice(-1)),start=(modelNo-1)*5+1;
  v.innerHTML='<h2>'+esc(t)+'</h2><p class="muted">इस बिज़नेस मॉडल के लिए 5 डिवाइस स्लॉट। वास्तविक डिवाइस कनेक्शन और निगरानी सत्यापन के बाद जोड़ी जाएगी।</p><div class="device-grid">'+Array.from({length:5},(_,i)=>'<div class="device"><strong>Device '+String(start+i).padStart(2,'0')+'</strong><span class="pill pending">Setup pending</span><p class="status-note">अभी कोई डिवाइस लिंक या सक्रिय घोषित नहीं है।</p></div>').join('')+'</div><p class="status-note">यह केवल Owner setup register है; डिवाइस नियंत्रण या MDM अभी सक्रिय नहीं है।</p>';
 }else if(t==='Telegram & YouTube'){
  v.innerHTML='<h2>Telegram & YouTube</h2><p class="muted">Official channels, content planning और channel health के लिए Owner workspace.</p><div class="launch-grid"><div class="launch"><strong>Telegram Channels</strong><p class="status-note">Existing official channel records नीचे Operations → Telegram Channels में देखें। Auto-post अभी बंद रहेगा।</p><button class="sec" data-tab="Channels">Open channel records</button></div><div class="launch"><strong>YouTube Studio</strong><p class="status-note">Channel management, uploads और analytics.</p><a href="https://studio.youtube.com/" target="_blank" rel="noopener noreferrer">Open YouTube Studio</a></div></div><p class="status-note">किसी भी public post या broadcast से पहले Owner approval जरूरी है।</p>';
 }else if(t==='Facebook & Video'){
  v.innerHTML='<h2>Facebook & Video Editing</h2><div class="launch-grid"><div class="launch"><strong>Meta Business Suite</strong><p class="status-note">Facebook Page, content calendar और insights.</p><a href="https://business.facebook.com/" target="_blank" rel="noopener noreferrer">Open Meta Business Suite</a></div><div class="launch"><strong>Video Editing Workspace</strong><p class="status-note">Editing tools को account और device compatibility जाँचकर जोड़ा जाएगा।</p><span class="pill pending">Tool connection pending</span></div></div><p class="status-note">यह पेज अभी सुरक्षित launch links और workflow register देता है; कोई video स्वतः publish नहीं होगा।</p>';
 }else if(t==='Tools & Backup'){
  v.innerHTML='<h2>Tools & Backup</h2><div class="launch-grid"><div class="launch"><strong>Screen sharing backup</strong><p class="status-note">Owner Google Meet में अपनी screen share कर सकता है; AI उपलब्ध screen context के आधार पर step-by-step मार्गदर्शन देगा।</p><a href="https://meet.google.com/" target="_blank" rel="noopener noreferrer">Open Google Meet</a></div><div class="launch"><strong>Dropbox Backup</strong><p class="status-note">Project files और backup folder तक पहुँच.</p><a href="https://www.dropbox.com/" target="_blank" rel="noopener noreferrer">Open Dropbox</a></div><div class="launch"><strong>Google Drive</strong><p class="status-note">Cloud file backup और recovery.</p><a href="https://drive.google.com/" target="_blank" rel="noopener noreferrer">Open Google Drive</a></div><div class="launch"><strong>Password Manager</strong><p class="status-note">Credentials को सुरक्षित vault में रखें; chat या source code में नहीं।</p><a href="https://vault.bitwarden.com/" target="_blank" rel="noopener noreferrer">Open Bitwarden</a></div></div><p class="status-note">Screen sharing से AI को फोन पर स्वतः click/control का अधिकार नहीं मिलता।</p>';
 }else if(t==='AI Control Center'){
  v.innerHTML='<h2>Special AI Control Center</h2><p class="muted">Owner यहाँ business, software, platform, marketing, reports और workflow पर AI से सवाल पूछ सकता है।</p><div class="ai-box"><label for="aiFeature">AI सहायता का प्रकार</label><select id="aiFeature"><option value="ai_work_center">AI Work Center</option><option value="daily_business_report">Daily Business Report</option><option value="referral_growth_analytics">Referral Growth Analytics</option><option value="campaign_content">Campaign & Content Assistant</option><option value="app_health">App Health & Error Assistant</option><option value="business_forecast">Business Planning & Forecast</option></select><label for="aiPrompt">अपना सवाल या काम लिखें</label><textarea id="aiPrompt" maxlength="6000" placeholder="उदाहरण: इस platform को कैसे चलाएँ? इस काम की अगली सुरक्षित step बताइए।"></textarea><div class="row"><button id="aiSubmit">Ask EarnRefer AI</button></div><div id="aiResult" class="ai-result" role="status" aria-live="polite">AI backend configuration और secure API connection सत्यापित होने पर जवाब यहाँ दिखेगा।</div></div><p class="status-note">AI execution server-side backend और configured provider पर निर्भर है। अभी यह interface है; live AI active होने का दावा नहीं है। Sensitive changes और public posting Owner approval के बिना नहीं होंगे।</p>';
 }else if(t==='Customers'){
  v.innerHTML=tbl(await rows('customers'),[['customer_uid','UID'],['name','Name'],['mobile','Mobile'],['email','Email'],['city','City'],['status','Status']]);
 }else if(t==='Leads'){
  v.innerHTML=tbl(await rows('leads'),[['id','ID'],['worker_id','Worker'],['customer_name','Customer'],['customer_mobile','Mobile'],['requirement','Requirement'],['status','Status']]);
 }else if(t==='Commissions'){
  v.innerHTML=tbl(await rows('commissions'),[['id','ID'],['worker_id','Worker'],['customer_id','Customer'],['amount','Amount'],['currency','Cur'],['status','Status']]);
 }else if(t==='Channels'){
  const r=await rows('project_channels','id');
  v.innerHTML=r.map(c=>'<div class="item"><b>'+esc(c.display_name)+'</b> <span class="small">('+esc(c.channel_key)+')</span><div class="small">'+esc(c.purpose)+'</div><a href="'+esc(c.telegram_url)+'" target="_blank" rel="noopener noreferrer">Open Telegram channel</a></div>').join('');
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
 if(btn.dataset.tab){show(btn.dataset.tab);return}
 if(btn.id==='aiSubmit'){
  const prompt=$('aiPrompt').value.trim(),feature=$('aiFeature').value,result=$('aiResult');
  if(!prompt){result.textContent='पहले अपना सवाल लिखें।';return}
  btn.disabled=true;result.textContent='Secure AI connection जाँचा जा रहा है…';
  try{
   const {data:{session}}=await sb.auth.getSession();
   if(!session?.access_token)throw new Error('Owner secure session उपलब्ध नहीं है। कृपया दोबारा login करें।');
   const response=await fetch('/api/ai/tasks',{method:'POST',headers:{'Authorization':'Bearer '+session.access_token,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({feature,prompt,source:'owner-control-center'})});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.message||payload.error||('AI service response '+response.status));
   result.textContent=payload.result||payload.answer||JSON.stringify(payload,null,2);
  }catch(err){result.textContent='AI अभी जवाब नहीं दे सका: '+(err.message||err)+'. Backend configured होने तक यह सुविधा बंद रहेगी।'}
  finally{btn.disabled=false}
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
let recoveryCooldownUntil=0,recoveryCooldownTimer=null;
function startRecoveryCooldown(seconds=60){
 recoveryCooldownUntil=Date.now()+Math.max(1,seconds)*1000;
 const b=$('recoverySendBtn');
 if(recoveryCooldownTimer)clearInterval(recoveryCooldownTimer);
 const tick=()=>{
  const left=Math.max(0,Math.ceil((recoveryCooldownUntil-Date.now())/1000));
  if(left>0){b.disabled=true;b.textContent='Resend in '+left+'s';}
  else{b.disabled=false;b.textContent='Resend Reset Link';clearInterval(recoveryCooldownTimer);recoveryCooldownTimer=null;}
 };
 tick();recoveryCooldownTimer=window.setInterval(tick,1000);
}
recoveryRequestForm.addEventListener('submit',async e=>{
 e.preventDefault();const b=$('recoverySendBtn');if(Date.now()<recoveryCooldownUntil)return;
 b.disabled=true;b.textContent='Sending…';recoveryMessage.className='';
 try{
  const redirectTo=(location.hostname==='localhost'||location.hostname==='127.0.0.1')
   ?'https://earnreferindia-owner-control-panel-6smir1l4y-earn-refer-india.vercel.app/'
   :location.origin+location.pathname;
  const {error}=await sb.auth.resetPasswordForEmail($('recoveryEmail').value.trim(),{redirectTo});if(error)throw error;
  recoveryMessage.className='success';recoveryMessage.textContent='Password Reset Link भेज दिया गया है। Inbox और Spam जाँचें। 60 सेकंड बाद जरूरत हो तो दोबारा भेजें।';
  startRecoveryCooldown(60);
 }catch(err){
  const message=err.message||'Reset Link नहीं भेजा जा सका।';
  recoveryMessage.className='err';recoveryMessage.textContent=message;
  const wait=message.match(/(\\d+)\\s*seconds?/i);
  if(wait)startRecoveryCooldown(Number(wait[1])+2);else{b.disabled=false;b.textContent='Resend Reset Link';}
 }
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

// Remember only the Owner email when the Owner explicitly opts in; never store the password.
try {
 const rememberedOwnerEmail=localStorage.getItem('eri-owner-email');
 if(rememberedOwnerEmail){$('email').value=rememberedOwnerEmail;$('rememberOwnerEmail').checked=true;}
} catch (_) {}
$('rememberOwnerEmail').addEventListener('change',()=>{
 try {
  if($('rememberOwnerEmail').checked){localStorage.setItem('eri-owner-email',$('email').value.trim());}
  else {localStorage.removeItem('eri-owner-email');}
 } catch (_) {}
});
$('email').addEventListener('change',()=>{
 try {if($('rememberOwnerEmail').checked){localStorage.setItem('eri-owner-email',$('email').value.trim());}} catch (_) {}
});
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('loginError').textContent='';$('loginBtn').disabled=true;$('loginBtn').textContent='Checking…';
 try{const {data,error}=await sb.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error)throw error;await enter(data.user)}catch(err){$('loginError').textContent=err.message||'Login failed'}finally{$('loginBtn').disabled=false;$('loginBtn').textContent='Secure Login'}});
$('logoutBtn').addEventListener('click',async()=>{await sb.auth.signOut();location.reload()});
const {data:{session}}=await sb.auth.getSession();
if(session){try{await enter(session.user)}catch(e){$('loginError').textContent=e.message}}
