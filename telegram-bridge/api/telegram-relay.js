'use strict';
const crypto = require('node:crypto');
const MAX_BODY_BYTES = 1024 * 1024, MAX_TEXT_CHARS = 3500, MAX_TARGETS = 50;
function parseIds(value) { return [...new Set(String(value || '').split(',').map(x => x.trim()).filter(Boolean))].slice(0, MAX_TARGETS); }
function parseNames(value) { return [...new Set(String(value || '').split(',').map(x => x.trim().replace(/^https?:\/\/t\.me\//i, '@').toLowerCase()).filter(Boolean))].slice(0, MAX_TARGETS); }
function safeEqual(a,b) { const aa=Buffer.from(String(a||''),'utf8'), bb=Buffer.from(String(b||''),'utf8'); return aa.length===bb.length && aa.length>0 && crypto.timingSafeEqual(aa,bb); }
function getMessage(u) { return u?.message || u?.channel_post || u?.edited_message || u?.edited_channel_post || null; }
function getTargets(source, partner, eri) { const s=String(source); if(partner.includes(s)) return eri.filter(x=>x!==s); if(eri.includes(s)) return partner.filter(x=>x!==s); return []; }
function createHandler(env=process.env, fetchImpl=fetch) {
 return async function telegramRelay(req,res) {
  if(req.method==='GET' && req.url==='/api/telegram-relay'){res.statusCode=200;return res.end(JSON.stringify({service:'earnreferindia-telegram-bridge',status:'ready',configured:Boolean(env.TELEGRAM_BOT_TOKEN&&env.TELEGRAM_WEBHOOK_SECRET&&env.PARTNER_CHAT_IDS&&env.ERI_CHAT_IDS),bdgRelayConfigured:Boolean(env.TELEGRAM_BOT_TOKEN&&env.TELEGRAM_WEBHOOK_SECRET&&env.BDG_SOURCE_CHANNELS&&env.BDG_DESTINATION_CHANNEL)}));}
  if(req.method!=='POST'){res.statusCode=405;res.setHeader('Allow','GET, POST');return res.end('Method Not Allowed');}
  const secret=String(env.TELEGRAM_WEBHOOK_SECRET||'');
  if(!secret||secret.length>256||! /^[A-Za-z0-9_-]+$/.test(secret)){res.statusCode=503;return res.end('Webhook secret configuration invalid');}
  if(!safeEqual(req.headers['x-telegram-bot-api-secret-token'],secret)){res.statusCode=401;return res.end('Unauthorized');}
  const token=String(env.TELEGRAM_BOT_TOKEN||'');
  if(!token){res.statusCode=503;return res.end('Bot token is not configured');}
  let raw='';
  try {
   for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>MAX_BODY_BYTES){res.statusCode=413;return res.end('Payload Too Large');}}
   const update=JSON.parse(raw||'{}');
   const channelPost=update?.channel_post;
   if(channelPost?.chat?.id && channelPost?.message_id!=null) {
    const allowedNames=parseNames(env.BDG_SOURCE_CHANNELS);
    const sourceName=channelPost.chat.username ? '@'+String(channelPost.chat.username).toLowerCase() : '';
    const allowedIds=parseIds(env.BDG_SOURCE_CHAT_IDS);
    const sourceId=String(channelPost.chat.id);
    if(allowedNames.includes(sourceName)||allowedIds.includes(sourceId)) {
     const destination=String(env.BDG_DESTINATION_CHANNEL||'').trim();
     if(!destination){res.statusCode=503;return res.end('BDG destination is not configured');}
     const r=await fetchImpl('https://api.telegram.org/bot'+token+'/forwardMessage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:destination,from_chat_id:sourceId,message_id:channelPost.message_id})});
     const d=await r.json().catch(()=>({}));
     if(!r.ok||d.ok!==true){res.statusCode=502;return res.end(JSON.stringify({ok:false,error:'bdg_forward_failed',telegram_error_code:d.error_code||null}));}
     res.statusCode=200;return res.end(JSON.stringify({ok:true,bdgForwarded:true,destination,message_id:d.result?.message_id||null}));
    }
    res.statusCode=200;return res.end(JSON.stringify({ok:true,ignored:true,reason:'bdg_source_not_allowlisted'}));
   }
   const msg=getMessage(update);
   if(!msg||msg.from?.is_bot||typeof msg.text!=='string'||!msg.chat?.id){res.statusCode=200;return res.end(JSON.stringify({ok:true,ignored:true}));}
   const partner=parseIds(env.PARTNER_CHAT_IDS), eri=parseIds(env.ERI_CHAT_IDS);
   if(!partner.length||!eri.length){res.statusCode=503;return res.end('Bridge routes are not configured');}
   const targets=getTargets(msg.chat.id,partner,eri);
   if(!targets.length){res.statusCode=200;return res.end(JSON.stringify({ok:true,ignored:true,reason:'chat_not_allowlisted'}));}
   const source=String(msg.chat.title||msg.chat.username||msg.chat.id).slice(0,100);
   const from=String(msg.from?.username?'@'+msg.from.username:(msg.from?.first_name||'Telegram user')).slice(0,80);
   const relayText=('[EarnReferIndia Bridge · '+source+']\\n'+from+': '+msg.text.slice(0,MAX_TEXT_CHARS)).slice(0,3900);
   const results=await Promise.all(targets.map(async chat_id=>{
    const r=await fetchImpl('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id,text:relayText,disable_web_page_preview:true})});
    const d=await r.json().catch(()=>({}));return {ok:r.ok&&d.ok===true,error_code:d.error_code||null};
   }));
   const delivered=results.filter(x=>x.ok).length;res.statusCode=delivered===results.length?200:502;
   return res.end(JSON.stringify({ok:delivered===results.length,delivered,attempted:results.length}));
  } catch(e){res.statusCode=400;return res.end(JSON.stringify({ok:false,error:'invalid_update_or_relay_failure'}));}
 };
}
module.exports={createHandler,parseIds,parseNames,getTargets,safeEqual};
