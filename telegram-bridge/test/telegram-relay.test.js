'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {parseIds,getTargets,safeEqual,createHandler}=require('../api/telegram-relay');
test('deduplicates allowlisted chat IDs',()=>assert.deepEqual(parseIds('-1,-2,-1'),['-1','-2']));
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
