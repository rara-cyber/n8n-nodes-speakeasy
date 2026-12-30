import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

export class SpeakEasy implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'SpeakEasy',
		name: 'speakEasy',
		icon: 'file:speakeasy.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Speech-to-Text and Text-to-Speech via the SpeakEasy API',
		defaults: { name: 'SpeakEasy' },
		usableAsTool: true,
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				displayName: 'SpeakEasy API',
				name: 'speakEasyApi',
				required: true,
				testedBy: 'speakEasyApiTest',
			},
		],
		properties: [
			// ------ Operation ------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'transcribe',
				options: [
					{
						name: 'Transcribe',
						value: 'transcribe',
						description: 'Convert audio to text (Speech-to-Text)',
						action: 'Transcribe audio to text',
					},
					{
						name: 'Synthesize',
						value: 'synthesize',
						description: 'Convert text to audio (Text-to-Speech)',
						action: 'Synthesize text to audio',
					},
				],
			},

			// ====== TRANSCRIBE fields ======
			{
				displayName: 'Input Type',
				name: 'inputType',
				type: 'options',
				default: 'binaryFile',
				options: [
					{ name: 'Binary File', value: 'binaryFile' },
					{ name: 'URL', value: 'url' },
				],
				displayOptions: { show: { operation: ['transcribe'] } },
				description: 'Whether to upload a binary file or provide a URL to the audio',
			},
			{
				displayName: 'Input Binary Field',
				name: 'binaryPropertyName',
				type: 'string',
				default: 'data',
				displayOptions: { show: { operation: ['transcribe'], inputType: ['binaryFile'] } },
				description: 'Name of the binary property containing the audio file',
			},
			{
				displayName: 'Audio URL',
				name: 'audioUrl',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['transcribe'], inputType: ['url'] } },
				description: 'URL to the audio file to transcribe',
				required: true,
			},
			{
				displayName: 'Response Format',
				name: 'responseFormat',
				type: 'options',
				default: 'json',
				displayOptions: { show: { operation: ['transcribe'] } },
				options: [
					{ name: 'JSON', value: 'json' },
					{ name: 'SRT', value: 'srt' },
					{ name: 'Text', value: 'text' },
					{ name: 'Verbose JSON', value: 'verbose_json' },
					{ name: 'VTT', value: 'vtt' },
				],
				description: 'The format of the transcription output',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['transcribe'] } },
				options: [
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						description: 'Language code (e.g. "en", "fr", "de") for improved accuracy',
					},
					{
						displayName: 'Model',
						name: 'model',
						type: 'string',
						default: '',
						description: 'Model to use for transcription',
					},
					{
						displayName: 'Prompt',
						name: 'prompt',
						type: 'string',
						default: '',
						description: 'Context or prompt to guide the transcription',
					},
					{
						displayName: 'Speaker Labels',
						name: 'speaker_labels',
						type: 'boolean',
						default: false,
						description: 'Whether to enable speaker diarization',
					},
					{
						displayName: 'Translate to English',
						name: 'translate',
						type: 'boolean',
						default: false,
						description: 'Whether to translate the audio to English',
					},
					{
						displayName: 'Word Timestamps',
						name: 'word_timestamps',
						type: 'boolean',
						default: false,
						description: 'Whether to include word-level timestamps',
					},
				],
			},

			// ====== SYNTHESIZE fields ======
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				required: true,
				displayOptions: { show: { operation: ['synthesize'] } },
				description: 'The text to convert to speech (max 4,096 characters)',
			},
			{
				displayName: 'Voice',
				name: 'voice',
				type: 'options',
				default: 'alloy',
				displayOptions: { show: { operation: ['synthesize'] } },
				options: [
					{ name: 'Adam', value: 'adam' },
					{ name: 'Alice (British)', value: 'alice' },
					{ name: 'Alloy', value: 'alloy' },
					{ name: 'Amelie (French)', value: 'amelie' },
					{ name: 'Ana (Portuguese)', value: 'ana' },
					{ name: 'Aoede', value: 'aoede' },
					{ name: 'Arjun (Hindi)', value: 'arjun' },
					{ name: 'Bella', value: 'bella' },
					{ name: 'Carlos (Spanish)', value: 'carlos' },
					{ name: 'Daniel (British)', value: 'daniel' },
					{ name: 'Echo', value: 'echo' },
					{ name: 'Emma (British)', value: 'emma' },
					{ name: 'Eric', value: 'eric' },
					{ name: 'Fable (British)', value: 'fable' },
					{ name: 'Fenrir', value: 'fenrir' },
					{ name: 'George (British)', value: 'george' },
					{ name: 'Giulia (Italian)', value: 'giulia' },
					{ name: 'Haruto (Japanese)', value: 'haruto' },
					{ name: 'Heart', value: 'heart' },
					{ name: 'Isabella (British)', value: 'isabella' },
					{ name: 'Jessica', value: 'jessica' },
					{ name: 'Kore', value: 'kore' },
					{ name: 'Lewis (British)', value: 'lewis' },
					{ name: 'Liam', value: 'liam' },
					{ name: 'Lily (British)', value: 'lily' },
					{ name: 'Luca (Italian)', value: 'luca' },
					{ name: 'Maria (Spanish)', value: 'maria' },
					{ name: 'Michael', value: 'michael' },
					{ name: 'Nicole', value: 'nicole' },
					{ name: 'Nova', value: 'nova' },
					{ name: 'Onyx', value: 'onyx' },
					{ name: 'Pedro (Portuguese)', value: 'pedro' },
					{ name: 'Pierre (French)', value: 'pierre' },
					{ name: 'Priya (Hindi)', value: 'priya' },
					{ name: 'Puck', value: 'puck' },
					{ name: 'River', value: 'river' },
					{ name: 'Sarah', value: 'sarah' },
					{ name: 'Shimmer', value: 'shimmer' },
					{ name: 'Sky', value: 'sky' },
					{ name: 'Xiaobei (Chinese)', value: 'xiaobei' },
					{ name: 'Yuki (Japanese)', value: 'yuki' },
					{ name: 'Yunjian (Chinese)', value: 'yunjian' },
				],
				description: 'The voice to use for speech synthesis',
			},
			{
				displayName: 'Output Binary Field',
				name: 'outputBinaryField',
				type: 'string',
				default: 'data',
				displayOptions: { show: { operation: ['synthesize'] } },
				description: 'Name of the binary property to store the generated audio',
			},
			{
				displayName: 'Additional Fields',
				name: 'synthesizeOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['synthesize'] } },
				options: [
					{
						displayName: 'Audio Format',
						name: 'response_format',
						type: 'options',
						default: 'mp3',
						options: [
							{ name: 'AAC', value: 'aac' },
							{ name: 'FLAC', value: 'flac' },
							{ name: 'MP3', value: 'mp3' },
							{ name: 'OGG', value: 'ogg' },
							{ name: 'OPUS', value: 'opus' },
							{ name: 'WAV', value: 'wav' },
						],
						description: 'The audio format of the output',
					},
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						description: 'Language code for the speech',
					},
					{
						displayName: 'Model',
						name: 'model',
						type: 'string',
						default: 'tts-1',
						description: 'Model to use for synthesis',
					},
					{
						displayName: 'Speed',
						name: 'speed',
						type: 'number',
						typeOptions: { minValue: 0.5, maxValue: 2.0, numberStepSize: 0.1 },
						default: 1,
						description: 'Speed multiplier (0.5 to 2.0)',
					},
				],
			},
		],
	};

	methods: INodeType['methods'] = {
		credentialTest: {
			async speakEasyApiTest({ data }) {
				const { apiKey, baseUrl } = data ?? {};
				if (typeof apiKey !== 'string' || !apiKey || typeof baseUrl !== 'string' || !baseUrl) {
					return { status: 'Error', message: 'Enter your SpeakEasy API key and base URL.' };
				}

				try {
					const url = new URL(baseUrl);
					const localHttp =
						url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
					if (url.protocol !== 'https:' && !localHttp) {
						return { status: 'Error', message: 'Use HTTPS to test a remote SpeakEasy API key.' };
					}
					url.pathname = `${url.pathname.replace(/\/$/, '')}/api/v1/uploads/sign`;

					// SpeakEasy authenticates before validating the mode. An unsupported mode
					// stops the request before it can sign an upload or consume audio credits.
					const { request } = this.helpers;
					const { statusCode, body } = await request({
						method: 'POST',
						uri: url.href,
						headers: { Authorization: `Bearer ${apiKey}` },
						body: { mode: 'credential-test' },
						json: true,
						followRedirect: false,
						resolveWithFullResponse: true,
						simple: false,
						timeout: 10000,
					});
					if (
						statusCode === 400 &&
						body?.error?.type === 'invalid_request_error' &&
						body.error.message === "Invalid mode. Expected 'upload' or 'download'."
					) {
						return { status: 'OK', message: 'SpeakEasy accepted the API key.' };
					}
					if (statusCode === 401) {
						return { status: 'Error', message: 'SpeakEasy rejected the API key.' };
					}
					if (
						statusCode === 402 &&
						body?.error?.type === 'billing_error' &&
						body.error.code === 'free_tier_limit'
					) {
						return {
							status: 'Error',
							message: 'API key accepted. Check your SpeakEasy usage or plan.',
						};
					}
					return { status: 'Error', message: 'Unexpected SpeakEasy response. Check the base URL.' };
				} catch {
					return { status: 'Error', message: 'Could not reach SpeakEasy. Check the base URL.' };
				}
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const operation = this.getNodeParameter('operation', 0) as string;
		const credentials = await this.getCredentials('speakEasyApi');
		const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				if (operation === 'transcribe') {
					const result = await executeTranscribe.call(this, i, baseUrl);
					returnData.push(result);
				} else if (operation === 'synthesize') {
					const result = await executeSynthesize.call(this, i, baseUrl);
					returnData.push(result);
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}

async function executeTranscribe(
	this: IExecuteFunctions,
	itemIndex: number,
	baseUrl: string,
): Promise<INodeExecutionData> {
	const inputType = this.getNodeParameter('inputType', itemIndex) as string;
	const responseFormat = this.getNodeParameter('responseFormat', itemIndex) as string;
	const additionalFields = this.getNodeParameter('additionalFields', itemIndex) as IDataObject;

	const formData: IDataObject = {};

	if (inputType === 'url') {
		formData.url = this.getNodeParameter('audioUrl', itemIndex) as string;
	}

	if (responseFormat !== 'json') {
		formData.response_format = responseFormat;
	}

	for (const [key, value] of Object.entries(additionalFields)) {
		if (value !== '' && value !== undefined && value !== null) {
			if (typeof value === 'boolean') {
				formData[key] = value ? 'true' : 'false';
			} else {
				formData[key] = value;
			}
		}
	}

	let response: any;

	if (inputType === 'binaryFile') {
		const binaryPropertyName = this.getNodeParameter('binaryPropertyName', itemIndex) as string;
		const binaryData = this.helpers.assertBinaryData(itemIndex, binaryPropertyName);
		const dataBuffer = await this.helpers.getBinaryDataBuffer(itemIndex, binaryPropertyName);

		response = await this.helpers.httpRequestWithAuthentication.call(this, 'speakEasyApi', {
			method: 'POST',
			url: `${baseUrl}/api/v1/audio/transcriptions`,
			headers: { 'Content-Type': 'multipart/form-data' },
			body: {
				...formData,
				file: {
					value: dataBuffer,
					options: {
						filename: binaryData.fileName || 'audio.mp3',
						contentType: binaryData.mimeType || 'audio/mpeg',
					},
				},
			},
		});
	} else {
		response = await this.helpers.httpRequestWithAuthentication.call(this, 'speakEasyApi', {
			method: 'POST',
			url: `${baseUrl}/api/v1/audio/transcriptions`,
			headers: { 'Content-Type': 'multipart/form-data' },
			body: formData,
		});
	}

	// Plain text / subtitle formats come back as a string
	if (typeof response === 'string') {
		return { json: { text: response }, pairedItem: { item: itemIndex } };
	}

	return { json: response as IDataObject, pairedItem: { item: itemIndex } };
}

async function executeSynthesize(
	this: IExecuteFunctions,
	itemIndex: number,
	baseUrl: string,
): Promise<INodeExecutionData> {
	const text = this.getNodeParameter('text', itemIndex) as string;
	const voice = this.getNodeParameter('voice', itemIndex) as string;
	const outputBinaryField = this.getNodeParameter('outputBinaryField', itemIndex) as string;
	const options = this.getNodeParameter('synthesizeOptions', itemIndex) as IDataObject;

	const body: IDataObject = { input: text, voice };

	if (options.response_format) body.response_format = options.response_format;
	if (options.model) body.model = options.model;
	if (options.language) body.language = options.language;
	if (options.speed !== undefined && options.speed !== 1) body.speed = options.speed;

	const audioFormat = (options.response_format as string) || 'mp3';
	const mimeTypes: Record<string, string> = {
		mp3: 'audio/mpeg',
		wav: 'audio/wav',
		flac: 'audio/flac',
		aac: 'audio/aac',
		ogg: 'audio/ogg',
		opus: 'audio/opus',
	};

	const response = await this.helpers.httpRequestWithAuthentication.call(this, 'speakEasyApi', {
		method: 'POST',
		url: `${baseUrl}/api/v1/audio/speech`,
		headers: { 'Content-Type': 'application/json' },
		body,
		encoding: 'arraybuffer',
		returnFullResponse: true,
	});

	const binaryData = await this.helpers.prepareBinaryData(
		Buffer.from(response.body as ArrayBuffer),
		`speech.${audioFormat}`,
		mimeTypes[audioFormat] || 'audio/mpeg',
	);

	return {
		json: {
			voice,
			format: audioFormat,
			characters: text.length,
		},
		binary: { [outputBinaryField]: binaryData },
		pairedItem: { item: itemIndex },
	};
}
