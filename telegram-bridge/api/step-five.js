'use strict';
const crypto=require('node:crypto');
const API='https://api.telegram.org/bot';
const MAX_TEXT=3500;
function ids(v){return new Set(String(v||'').split(',').map(x=>x.trim()).filter(x=>/^\d+$/.test(x)));}
function equalSecret(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length>0&&x.length===y.length&&crypto.timingSafeEqual(x,y);}
function quickKeyboard(){return {keyboard:[[{text:'How it works'},{text:'Referral help'}],[{text:'Contact support'},{text:'My progress'}]],resize_keyboard:true,one_time_keyboard:false};}
function createHandler(env=process.env,fetchImpl=fetch){
 const owners=ids(env.TELEGRAM_OWNER_IDS);
 async function tg(token,method,payload){const r=await fetchImpl(API+token+'/'+method,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error('Telegram API '+method+' failed');return d.result;}
 async function handleUpdate(update,token){
  if(update.chat_join_request){
   const j=update.chat_join_request, alert=String(env.OWNER_ALERT_CHAT_ID||'');
   if(!alert||!owners.size)return {ignored:true,reason:'owner_alert_not_configured'};
   const name=[j.from.first_name,j.from.last_name].filter(Boolean).join(' ').slice(0,100)||'Telegram user';
   await tg(token,'sendMessage',{chat_id:alert,text:'Join approval required\nChannel: '+String(j.chat.title||j.chat.id)+'\nApplicant: '+name+'\nUser ID: '+j.from.id,reply_markup:{inline_keyboard:[[{text:'Approve join',callback_data:'join:approve:'+j.chat.id+':'+j.from.id},{text:'Decline',callback_data:'join:decline:'+j.chat.id+':'+j.from.id}]]}});
   return {joinApproval:'pending_owner_review'};
  }
  if(update.callback_query){
   const c=update.callback_query,parts=String(c.data||'').split(':');
   if(parts.length!==4||parts[0]!=='join'||!owners.has(String(c.from.id))){await tg(token,'answerCallbackQuery',{callback_query_id:c.id,text:'Owner approval required'});return {ignored:true,reason:'not_authorized'};}
   const action=parts[1],chat_id=Number(parts[2]),user_id=Number(parts[3]);
   if(!Number.isSafeInteger(chat_id)||!Number.isSafeInteger(user_id)||!['approve','decline'].includes(action)){await tg(token,'answerCallbackQuery',{callback_query_id:c.id,text:'Invalid request'});return {ignored:true};}
   await tg(token,action==='approve'?'approveChatJoinRequest':'declineChatJoinRequest',{chat_id,user_id});
   await tg(token,'answerCallbackQuery',{callback_query_id:c.id,text:action==='approve'?'Join approved':'Join declined'});
   return {joinApproval:action==='approve'?'approved':'declined'};
  }
  const m=update.message||update.channel_post;
  if(!m||!m.chat||!m.from||m.from.is_bot)return {ignored:true};
  const text=String(m.text||'').trim(),chat_id=m.chat.id;
  if(m.new_chat_members&&m.new_chat_members.length){
   const names=m.new_chat_members.filter(x=>!x.is_bot).map(x=>x.first_name).slice(0,5);
   if(names.length)await tg(token,'sendMessage',{chat_id,text:(env.TELEGRAM_WELCOME_TEXT||'Welcome to EarnReferIndia, {name}! Choose an option below to get started.').replace('{name}',names.join(', ')).slice(0,MAX_TEXT),reply_markup:quickKeyboard()});
   return {welcomeSent:names.length>0};
  }
  if(text==='/start'||text==='/help'||text==='How it works'||text==='Referral help'||text==='Contact support'||text==='My progress'){
   const answers={
    '/start':env.TELEGRAM_WELCOME_TEXT||'Welcome to EarnReferIndia, {name}! Choose an option below to get started.',
    '/help':'Quick help: choose How it works, Referral help, Contact support or My progress.',
    'How it works':'Join the community, review the available platform options and follow the verified referral instructions. Never share OTPs or passwords.',
    'Referral help':'Choose your platform in the EarnReferIndia app. Verified referral links will be shown there when enabled.',
    'Contact support':'Please contact the official EarnReferIndia support team. Never send passwords, OTPs or payment PINs.',
    'My progress':'Open your authenticated EarnReferIndia Customer Panel to view your personal progress.'
   };
   await tg(token,'sendMessage',{chat_id,text:answers[text].replace('{name}',String(m.from.first_name||'there')).slice(0,MAX_TEXT),reply_markup:quickKeyboard()});
   return {quickReply:text};
  }
  if(text==='/pin'){
   if(!owners.has(String(m.from.id)))return {ignored:true,reason:'owner_only'};
   if(!m.reply_to_message)return {pin:false,reason:'reply_to_message_required'};
   await tg(token,'pinChatMessage',{chat_id,message_id:m.reply_to_message.message_id,disable_notification:true});
   return {pin:true};
  }
  return {ignored:true};
 }
 return async function(req,res){
  if(req.method!=='POST'){res.statusCode=405;res.setHeader('Allow','POST');return res.end('Method Not Allowed');}
  const secret=String(env.TELEGRAM_WEBHOOK_SECRET||'');
  if(!secret||!equalSecret(req.headers?.['x-telegram-bot-api-secret-token'],secret)){res.statusCode=401;return res.end('Unauthorized');}
  const token=String(env.TELEGRAM_BOT_TOKEN||'');
  if(!token){res.statusCode=503;return res.end('Bot is not configured');}
  try{
   let update=req.body;
   if(!update||typeof update!=='object'){let raw='';for await(const c of req)raw+=c;update=JSON.parse(raw||'{}');}
   const result=await handleUpdate(update,token);res.statusCode=200;return res.end(JSON.stringify({ok:true,...result}));
  }catch(e){res.statusCode=502;return res.end(JSON.stringify({ok:false,error:'telegram_operation_failed'}));}
 };
}
module.exports={createHandler,ids,equalSecret,quickKeyboard};
