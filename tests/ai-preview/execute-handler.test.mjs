import test from 'node:test';
import assert from 'node:assert/strict';
import { createAIExecuteHandler } from '../../lib/ai/execute-handler.mjs';
function response(status, body) { return { ok: status >= 200 && status < 300, status, json: async () => body }; }
function makeResponse() { return { statusCode: 200, headers: {}, status(code) { this.statusCode=code; return this; }, setHeader(k,v) { this.headers[k]=v; }, json(body) { this.body=body; return this; } }; }
test('blocks production before any network request', async () => {
  let calls=0; const handler=createAIExecuteHandler({fetchImpl:async()=>{calls++;},env:{VERCEL_ENV:'production'}}); const out=makeResponse();
  await handler({method:'POST',headers:{},body:{}},out); assert.equal(out.statusCode,403); assert.equal(out.body.error,'preview_only'); assert.equal(calls,0);
});
test('requires a bearer session', async () => {
  const handler=createAIExecuteHandler({env:{}}); const out=makeResponse();
  await handler({method:'POST',headers:{},body:{}},out); assert.equal(out.statusCode,401); assert.equal(out.body.error,'authentication_required');
});
test('verifies Supabase identity before calling AI Gateway', async () => {
  const calls=[]; const handler=createAIExecuteHandler({env:{VERCEL_ENV:'preview',SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'test-anon',AI_GATEWAY_API_KEY:'test-gateway',AI_GATEWAY_MODEL:'provider/model',EARNREFER_AI_ENABLED_FEATURES:'AI_WORK_CENTER'},fetchImpl:async(url,options)=>{
    calls.push({url,options});
    if(String(url).endsWith('/auth/v1/user')) return response(200,{id:'user-1',app_metadata:{role:'OWNER'}});
    return response(200,{id:'req-1',model:'provider/model',choices:[{message:{content:'नमस्ते, कार्य तैयार है।'}}],usage:{total_tokens:20}});
  }});
  const out=makeResponse(); await handler({method:'POST',headers:{authorization:'Bearer user-jwt'},body:{featureId:'AI_WORK_CENTER',prompt:'स्थिति बताइए',language:'hi'}},out);
  assert.equal(out.statusCode,200); assert.equal(out.body.status,'SUCCEEDED'); assert.equal(out.body.advisoryOnly,true); assert.equal(calls.length,2);
  assert.equal(calls[0].options.headers.Authorization,'Bearer user-jwt');
  assert.equal(calls[1].url,'https://ai-gateway.vercel.sh/v1/chat/completions');
});
test('fails closed when Owner has not enabled the feature', async () => {
  const handler=createAIExecuteHandler({env:{VERCEL_ENV:'preview',SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'anon'},fetchImpl:async()=>response(200,{id:'user-1',app_metadata:{role:'OWNER'}})});
  const out=makeResponse(); await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{featureId:'AI_WORK_CENTER',prompt:'start'}},out);
  assert.equal(out.statusCode,423); assert.equal(out.body.error,'feature_disabled_by_owner');
});
