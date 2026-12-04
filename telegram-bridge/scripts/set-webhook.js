'use strict';
async function main(env=process.env, fetchImpl=fetch) {
 const token=env.TELEGRAM_BOT_TOKEN, secret=env.TELEGRAM_WEBHOOK_SECRET, base=String(env.TELEGRAM_WEBHOOK_URL||'').replace(/\/+$/,'');
 if(!token||!secret||!base) throw new Error('Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and TELEGRAM_WEBHOOK_URL');
 if(secret.length>256||!/^[A-Za-z0-9_-]+$/.test(secret)) throw new Error('TELEGRAM_WEBHOOK_SECRET must be 1-256 URL-safe characters');
 const r=await fetchImpl('https://api.telegram.org/bot'+token+'/setWebhook',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:base+'/api/telegram-relay',secret_token:secret,allowed_updates:['message','channel_post','edited_message','edited_channel_post'],drop_pending_updates:false})});
 const d=await r.json();if(!r.ok||!d.ok)throw new Error('Telegram setWebhook failed: '+(d.description||r.status));return d;
}
if(require.main===module) main().then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={main};
