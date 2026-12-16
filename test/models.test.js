// Offline tests on the built files: run `npm run build` first.
const test = require('node:test');
const assert = require('node:assert/strict');

const { chatModelIds, isChatModelId, modelSettings } = require('../dist/nodes/HelmcodeChatModel/models.js');
const { HelmcodeChatModel } = require('../dist/nodes/HelmcodeChatModel/HelmcodeChatModel.node.js');
const { HelmcodeApi } = require('../dist/credentials/HelmcodeApi.credentials.js');

test('only language models are offered', () => {
	const payload = {
		data: ['qwen3.8-test', 'qwen4-35b-a3b', 'deepseek-v4-flash', 'glm5.3-flash', 'kokoro', 'rerank', 'gemma4', 'qwen3.6', 'qwen3-embedding', 'whisper', 'glm5.3'].map((id) => ({ id })),
	};
	assert.deepEqual(chatModelIds(payload), ['deepseek-v4-flash', 'gemma4', 'glm5.3', 'glm5.3-flash', 'qwen3.6', 'qwen4-35b-a3b']);
	assert.deepEqual(chatModelIds({}), []);
	assert.deepEqual(chatModelIds(undefined), []);
	assert.equal(isChatModelId(''), false);
});

test('variants of a listed model are hidden unless they are public', () => {
	const list = (...ids) => chatModelIds({ data: ids.map((id) => ({ id })) });
	assert.deepEqual(list('gemma4', 'gemma4-internal'), ['gemma4']);
	assert.deepEqual(list('gemma4-internal', 'gemma4'), ['gemma4']);
	assert.deepEqual(list('glm5.3', 'glm5.3-flash', 'glm5.3-flash-internal'), ['glm5.3', 'glm5.3-flash']);
	assert.deepEqual(list('deepseek-v4-flash', 'qwen4-35b-a3b'), ['deepseek-v4-flash', 'qwen4-35b-a3b']);
});

test('requests use Chat Completions and pass reasoning effort only when set', () => {
	assert.equal(modelSettings({}).useResponsesApi, false);
	assert.equal(modelSettings({}).additionalParams, undefined);
	assert.equal(modelSettings({}).maxTokens, undefined);
	assert.deepEqual(modelSettings({ reasoningEffort: 'max' }).additionalParams, { reasoning_effort: 'max' });
	assert.equal(modelSettings({ maxTokens: 512, temperature: 0.2 }).maxTokens, 512);
});

test('the node and the credential are wired together', () => {
	const node = new HelmcodeChatModel();
	const credential = new HelmcodeApi();
	assert.equal(node.description.credentials[0].name, credential.name);
	assert.deepEqual(node.description.outputs, ['ai_languageModel']);
	const url = credential.properties.find((p) => p.name === 'url');
	assert.equal(url.default, 'https://api.helmcode.com/v1');
	assert.equal(credential.test.request.url, '/models');
});

test('the key goes in the Authorization header', async () => {
	const options = await new HelmcodeApi().authenticate({ apiKey: 'sk-test' }, { url: '/models' });
	assert.equal(options.headers.Authorization, 'Bearer sk-test');
});
