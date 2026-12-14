import type {
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	ICredentialType,
	IHttpRequestOptions,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class HelmcodeApi implements ICredentialType {
	name = 'helmcodeApi';

	displayName = 'Helmcode API';

	documentationUrl = 'https://helmcode.com/docs/authentication';

	icon: Icon = { light: 'file:../icons/helmcode.svg', dark: 'file:../icons/helmcode.dark.svg' };

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create one in your Helmcode Dashboard at cloud.helmcode.com',
		},
		{
			displayName: 'Base URL',
			name: 'url',
			type: 'string',
			default: 'https://api.helmcode.com/v1',
			description:
				'Change it only for a dedicated or on-premise Helmcode deployment with its own URL',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.url}}',
			url: '/models',
		},
	};

	async authenticate(
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		requestOptions.headers ??= {};

		requestOptions.headers['Authorization'] = `Bearer ${credentials.apiKey}`;

		return requestOptions;
	}
}
