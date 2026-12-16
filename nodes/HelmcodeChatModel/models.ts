/**
 * Helmcode's `/models` lists every model a key can call: language models, and also
 * embedding, rerank and speech models, which cannot chat. A chat model node only
 * offers the language models.
 */
const NOT_CHAT = /embed|rerank|whisper|kokoro|tts|speech|image/i;

export function isChatModelId(id: string): boolean {
	return id.length > 0 && !NOT_CHAT.test(id) && !id.endsWith('-test');
}

/** Suffixes of variants that are models in their own right. */
const PUBLIC_VARIANTS = new Set(['flash']);

/**
 * True for `<listed model>-<suffix>` when the suffix is not a public one. Such ids are
 * special builds of a model that is already in the list, so the list leaves them out.
 * This only tidies the list: what a key can call is decided by the API.
 */
function isUnlistedVariant(id: string, ids: string[]): boolean {
	return ids.some(
		(base) => id.startsWith(`${base}-`) && !PUBLIC_VARIANTS.has(id.slice(base.length + 1)),
	);
}

export function chatModelIds(payload: unknown): string[] {
	const data = (payload as { data?: Array<{ id?: unknown }> } | undefined)?.data;
	if (!Array.isArray(data)) return [];
	const ids = data
		.map((model) => (typeof model?.id === 'string' ? model.id : ''))
		.filter(isChatModelId);
	return ids
		.filter((id) => !isUnlistedVariant(id, ids))
		.sort((a, b) => a.localeCompare(b));
}

export type HelmcodeOptions = {
	temperature?: number;
	topP?: number;
	maxTokens?: number;
	reasoningEffort?: string;
	timeout?: number;
	maxRetries?: number;
};

/** The request settings for `supplyModel`, without the credentials. */
export function modelSettings(options: HelmcodeOptions) {
	const additionalParams: Record<string, unknown> = {};
	if (options.reasoningEffort) additionalParams.reasoning_effort = options.reasoningEffort;

	return {
		// Helmcode is used through Chat Completions.
		useResponsesApi: false,
		temperature: options.temperature,
		topP: options.topP,
		maxTokens: options.maxTokens && options.maxTokens > 0 ? options.maxTokens : undefined,
		timeout: options.timeout,
		maxRetries: options.maxRetries ?? 2,
		additionalParams: Object.keys(additionalParams).length > 0 ? additionalParams : undefined,
	};
}
