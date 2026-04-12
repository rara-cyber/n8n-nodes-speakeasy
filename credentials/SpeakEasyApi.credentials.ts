import type { IAuthenticateGeneric, ICredentialType, INodeProperties, Icon } from 'n8n-workflow';

export class SpeakEasyApi implements ICredentialType {
	name = 'speakEasyApi';
	displayName = 'SpeakEasy API';
	documentationUrl = 'https://www.tryspeakeasy.io/docs/authentication';
	icon: Icon = 'file:../nodes/SpeakEasy/speakeasy.svg';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your SpeakEasy API key (starts with sk-se-)',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://www.tryspeakeasy.io',
			required: true,
			description: 'The base URL of your SpeakEasy instance',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};
}
