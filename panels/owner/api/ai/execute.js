module.exports = async function handler(req, res) {
  // Load the ESM handler at runtime; Vercel compiles this API route as CommonJS.
  const { createAIExecuteHandler } = await import('../../lib/ai/execute-handler.mjs');
  const execute = createAIExecuteHandler();
  return execute(req, res);
};
