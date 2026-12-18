'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {parseIds,parseNames,getTargets,safeEqual,createHandler}=require('../api/telegram-relay');
test('deduplicates allowlisted chat IDs',()=>assert.deepEqual(parseIds('-1,-2,-1'),['-1','-2']));
test('normalizes public Telegram channel usernames',()=>assert.deepEqual(parseNames('https://t.me/Earn_Refer_India,@EarnReferIndiaOffers63'),['@earn_refer_india','@earnreferindiaoffers63']));
test('routes both directions and blocks unknown chats',()=>{
 assert.deepEqual(getTargets('-1',['-1'],['-2']),['-2']);
 assert.deepEqual(getTargets('-2',['-1'],['-2']),['-1']);
 assert.deepEqual(getTargets('-9',['-1'],['-2']),[]);
});
test('validates webhook secrets safely',()=>{
 assert.equal(safeEqual('abc_123','abc_123'),true);
 assert.equal(safeEqual('abc_123','bad'),false);
});
test('rejects invalid secret config before forwarding',async()=>{
 const h=createHandler({TELEGRAM_WEBHOOK_SECRET:'x'.repeat(257)},async()=>{throw Error('unexpected fetch')});
 const req={method:'POST',url:'/',headers:{},async *[Symbol.asyncIterator](){yield '{}';}};
 const res={setHeader(){},end(body){this.body=body;}};
 await h(req,res);assert.equal(res.statusCode,503);
});
test('forwards an allowlisted BDG channel post intact to the configured destination',async()=>{
 let called;
 const h=createHandler({TELEGRAM_WEBHOOK_SECRET:'safe_secret_123',TELEGRAM_BOT_TOKEN:'test-token',BDG_SOURCE_CHANNELS:'@Earn_Refer_India,@EarnReferIndiaOffers63',BDG_DESTINATION_CHANNEL:'@bdgwinyes',SUPABASE_URL:'https://db.example',SUPABASE_SERVICE_ROLE_KEY:'service-test'},async(url,init)=>{
  if(url.includes('/rest/v1/telegram_relay_updates?on_conflict=')) return {ok:true,json:async()=>[{update_id:10}]};
  if(url.endsWith('/forwardMessage')) {called={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({ok:true,result:{message_id:777}})};}
  if(url.includes('/rest/v1/telegram_relay_updates?update_id=')) return {ok:true,json:async()=>({})};
  throw Error('unexpected URL '+url);
 });
 const req={method:'POST',url:'/api/webhook',headers:{'x-telegram-bot-api-secret-token':'safe_secret_123'},async *[Symbol.asyncIterator](){yield JSON.stringify({update_id:10,channel_post:{message_id:45,chat:{id:-100123,username:'Earn_Refer_India',title:'Official'},text:'BDG test'}});}};
 const res={setHeader(){},end(body){this.body=body;}};
 await h(req,res);
 assert.equal(res.statusCode,200);
 assert.equal(called.url,'https://api.telegram.org/bottest-token/forwardMessage');
 assert.deepEqual(called.body,{chat_id:'@bdgwinyes',from_chat_id:'-100123',message_id:45});
 assert.equal(JSON.parse(res.body).bdgForwarded,true);
});
test('ignores unapproved channel posts without forwarding',async()=>{
 let called=false;
 const h=createHandler({TELEGRAM_WEBHOOK_SECRET:'safe_secret_123',TELEGRAM_BOT_TOKEN:'test-token',BDG_SOURCE_CHANNELS:'@Earn_Refer_India',BDG_DESTINATION_CHANNEL:'@bdgwinyes'},async()=>{called=true;});
 const req={method:'POST',url:'/',headers:{'x-telegram-bot-api-secret-token':'safe_secret_123'},async *[Symbol.asyncIterator](){yield JSON.stringify({channel_post:{message_id:1,chat:{id:-9,username:'random'},text:'no'}});}};
 const res={setHeader(){},end(body){this.body=body;}};
 await h(req,res);
 assert.equal(called,false);
 assert.equal(res.statusCode,200);
});

test('requires durable storage before forwarding an allowlisted BDG post',async()=>{
 let forwarded=false;
 const h=createHandler({TELEGRAM_WEBHOOK_SECRET:'safe_secret_123',TELEGRAM_BOT_TOKEN:'test-token',BDG_SOURCE_CHANNELS:'@Earn_Refer_India',BDG_DESTINATION_CHANNEL:'@bdgwinyes'},async()=>{forwarded=true;});
 const req={method:'POST',url:'/',headers:{'x-telegram-bot-api-secret-token':'safe_secret_123'},async *[Symbol.asyncIterator](){yield JSON.stringify({update_id:11,channel_post:{message_id:5,chat:{id:-1001,username:'Earn_Refer_India'}}});}};
 const res={setHeader(){},end(body){this.body=body;}};
 await h(req,res);assert.equal(res.statusCode,503);assert.equal(forwarded,false);
});
test('duplicate update is acknowledged without a second Telegram forward',async()=>{
 let forwarded=false;
 const h=createHandler({TELEGRAM_WEBHOOK_SECRET:'safe_secret_123',TELEGRAM_BOT_TOKEN:'test-token',BDG_SOURCE_CHANNELS:'@Earn_Refer_India',BDG_DESTINATION_CHANNEL:'@bdgwinyes',SUPABASE_URL:'https://db.example',SUPABASE_SERVICE_ROLE_KEY:'service-test'},async(url)=>{
  if(url.includes('/rest/v1/telegram_relay_updates?on_conflict=')) return {ok:true,json:async()=>[]};
  if(url.endsWith('/forwardMessage')) forwarded=true;
  return {ok:true,json:async()=>({ok:true})};
 });
 const req={method:'POST',url:'/',headers:{'x-telegram-bot-api-secret-token':'safe_secret_123'},async *[Symbol.asyncIterator](){yield JSON.stringify({update_id:12,channel_post:{message_id:6,chat:{id:-1001,username:'Earn_Refer_India'}}});}};
 const res={setHeader(){},end(body){this.body=body;}};
 await h(req,res);assert.equal(res.statusCode,200);assert.equal(JSON.parse(res.body).duplicate,true);assert.equal(forwarded,false);
});
