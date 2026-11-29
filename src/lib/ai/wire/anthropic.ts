import { mapDefined } from '@mary-ext/array-fns';

import * as v from 'valibot';

import { toAnthropicMessages } from './anthropic-messages';
import type { AiWireAdapter } from './format';

const messageSchema = v.object({
	content: v.array(
		v.object({
			text: v.optional(v.string()),
			type: v.string(),
		}),
	),
});

export const anthropicAdapter: AiWireAdapter = {
	buildBody({ maxTokens, messages, model, responseSchema, temperature }) {
		const { messages: conversation, system } = toAnthropicMessages(messages);

		return {
			max_tokens: maxTokens,
			messages: conversation,
			model: model,
			system: system,
			temperature: temperature,
			output_config: {
				format: {
					type: 'json_schema',
					schema: responseSchema.schema,
				},
			},
		};
	},
	readReply(body) {
		const parsed = v.safeParse(messageSchema, body);
		if (!parsed.success) {
			return undefined;
		}

		return mapDefined(parsed.output.content, (block) =>
			block.type === 'text' ? block.text : undefined,
		).join('');
	},
};
