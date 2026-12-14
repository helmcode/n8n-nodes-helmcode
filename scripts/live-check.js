// Live check: builds the model exactly as the node does and calls the Helmcode API.
// Run `npm run build` first, then: HELMCODE_API_KEY=... npm run test:live
// It makes about five small calls.
const assert = require('node:assert/strict');

const { HelmcodeChatModel } = require('../dist/nodes/HelmcodeChatModel/HelmcodeChatModel.node.js');
const { chatModelIds } = require('../dist/nodes/HelmcodeChatModel/models.js');

const apiKey = process.env.HELMCODE_API_KEY;
const url = process.env.HELMCODE_API_BASE || 'https://api.helmcode.com/v1';

// The smallest stand-in for what n8n hands to a chat model node.
function context(model, options) {
	return {
		getCredentials: async () => ({ apiKey, url }),
		getNodeParameter: (name, _index, fallback) => ({ model, options })[name] ?? fallback,
		getNode: () => ({ name: 'Helmcode Chat Model', type: 'helmcodeChatModel', typeVersion: 1 }),
		getExecutionCancelSignal: () => undefined,
		addInputData: () => ({ index: 0 }),
		addOutputData: () => {},
		logAiEvent: () => {},
		getNextRunIndex: () => 0,
		helpers: { getSecureEgressFilter: () => 'disabled' },
		logger: { debug() {}, info() {}, warn() {}, error() {} },
	};
}

async function main() {
	if (!apiKey) {
		console.log('Set HELMCODE_API_KEY.');
		process.exit(2);
	}
	const node = new HelmcodeChatModel();
	const results = [];
	const check = async (name, run) => {
		try {
			results.push([name, true, await run()]);
		} catch (error) {
			results.push([name, false, String(error.message || error).replaceAll(apiKey, '<key>').slice(0, 300)]);
		}
	};

	await check('model list', async () => {
		const response = await fetch(`${url}/models`, { headers: { Authorization: `Bearer ${apiKey}` } });
		const ids = chatModelIds(await response.json());
		assert.ok(ids.includes('glm5.3-flash') && !ids.includes('qwen3-embedding'), ids.join(', '));
		return ids.join(', ');
	});

	const supply = async (model, options) =>
		(await node.supplyData.call(context(model, options), 0)).response;

	await check('chat qwen3.6', async () => {
		const model = await supply('qwen3.6', { reasoningEffort: 'none', maxTokens: 50 });
		const answer = await model.invoke('Reply with the single word: ready');
		assert.match(String(answer.content).toLowerCase(), /ready/);
		assert.ok(answer.usage_metadata.total_tokens > 0);
		return `${answer.usage_metadata.total_tokens} tokens`;
	});

	await check('chat glm5.3-flash, streamed', async () => {
		const model = await supply('glm5.3-flash', { reasoningEffort: 'low', maxTokens: 200 });
		let text = '';
		let usage;
		for await (const chunk of await model.stream('Reply with the single word: ready')) {
			text += typeof chunk.content === 'string' ? chunk.content : '';
			usage = chunk.usage_metadata ?? usage;
		}
		assert.match(text.toLowerCase(), /ready/);
		assert.ok(usage && usage.total_tokens > 0, 'no usage in the stream');
		return `${usage.total_tokens} tokens`;
	});

	await check('tool call, as an AI Agent sends it', async () => {
		const model = await supply('deepseek-v4-flash', { reasoningEffort: 'none', maxTokens: 200 });
		const withTools = model.bindTools([
			{
				type: 'function',
				function: {
					name: 'get_weather',
					description: 'Get the weather in a city',
					parameters: { type: 'object', properties: { city: { type: 'string' } }, required: ['city'] },
				},
			},
		]);
		const answer = await withTools.invoke('What is the weather in Madrid? Use the tool.');
		assert.equal(answer.tool_calls[0].name, 'get_weather');
		assert.match(JSON.stringify(answer.tool_calls[0].args), /Madrid/);
		return JSON.stringify(answer.tool_calls[0].args);
	});

	await check('a wrong key fails with 401', async () => {
		const bad = new HelmcodeChatModel();
		const ctx = context('qwen3.6', { maxRetries: 0, maxTokens: 10 });
		ctx.getCredentials = async () => ({ apiKey: 'sk-not-a-real-key', url });
		const model = (await bad.supplyData.call(ctx, 0)).response;
		await assert.rejects(() => model.invoke('hi'), /401|auth|key/i);
		return 'rejected';
	});

	for (const [name, ok, detail] of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${detail}`);
	process.exit(results.every(([, ok]) => ok) ? 0 : 1);
}

main();
