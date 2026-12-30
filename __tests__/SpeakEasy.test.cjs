// Run with node --test after building the node.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { SpeakEasy } = require('../dist/nodes/SpeakEasy/SpeakEasy.node.js');

const node = new SpeakEasy();
const [credential] = node.description.credentials;
const data = { apiKey: 'example-key', baseUrl: 'https://example.invalid/custom/' };

function check(request, values = data) {
	const verify = node.methods.credentialTest[credential.testedBy];
	return verify.call({ helpers: { request } }, { data: values });
}

test('incomplete credentials and insecure remote URLs send no requests', async () => {
	let requests = 0;
	for (const fields of [
		{ apiKey: '' },
		{ baseUrl: '' },
		{ baseUrl: 'http://example.invalid' },
		{ baseUrl: 'http://localhost.example.invalid' },
	]) {
		const result = await check(async () => requests++, { ...data, ...fields });
		assert.equal(result.status, 'Error');
	}
	assert.equal(requests, 0);
});

test('credential check stops after authentication, before any upload or audio job', async () => {
	const result = await check(async (options) => {
		assert.equal(options.method, 'POST');
		assert.equal(options.uri, 'https://example.invalid/custom/api/v1/uploads/sign');
		assert.equal(options.headers.Authorization, `Bearer ${data.apiKey}`);
		assert.equal(options.followRedirect, false);
		assert.deepEqual(options.body, { mode: 'credential-test' });
		return {
			statusCode: 400,
			body: {
				error: {
					type: 'invalid_request_error',
					message: "Invalid mode. Expected 'upload' or 'download'.",
				},
			},
		};
	});
	assert.equal(result.status, 'OK');
});

test('unrelated responses and transport failures never validate a key or expose it', async () => {
	for (const statusCode of [200, 302, 400, 401, 403, 404, 429, 500]) {
		const result = await check(async () => ({
			statusCode,
			body: { error: { type: 'invalid_request_error', message: data.apiKey } },
		}));
		assert.equal(result.status, 'Error');
		assert.ok(!result.message.includes(data.apiKey));
	}
	const result = await check(async () => {
		throw new Error(data.apiKey);
	});
	assert.equal(result.status, 'Error');
	assert.ok(!result.message.includes(data.apiKey));
});

test('a free tier limit is distinguished from a rejected key', async () => {
	const result = await check(async () => ({
		statusCode: 402,
		body: { error: { type: 'billing_error', code: 'free_tier_limit' } },
	}));
	assert.equal(result.status, 'Error');
	assert.match(result.message, /free|plan|usage/i);
});
