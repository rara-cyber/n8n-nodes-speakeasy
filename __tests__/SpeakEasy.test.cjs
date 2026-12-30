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

test('credential check sends one bodyless GET to the custom verification endpoint', async () => {
	const requests = [];
	const result = await check(async (options) => {
		requests.push(options);
		return { statusCode: 200, body: { valid: true } };
	});
	assert.equal(result.status, 'OK');
	assert.equal(requests.length, 1);
	const [options] = requests;
	assert.equal(options.method, 'GET');
	assert.equal(options.uri, 'https://example.invalid/custom/api/v1/auth/verify');
	assert.equal(options.headers.Authorization, `Bearer ${data.apiKey}`);
	assert.equal(options.followRedirect, false);
	assert.equal(options.body, undefined);
});

test('loopback servers can verify credentials over HTTP', async () => {
	for (const host of ['localhost', '127.0.0.1', '[::1]']) {
		const baseUrl = `http://${host}:8080`;
		const result = await check(
			async ({ uri }) => {
				assert.equal(uri, `${baseUrl}/api/v1/auth/verify`);
				return { statusCode: 200, body: { valid: true } };
			},
			{ ...data, baseUrl },
		);
		assert.equal(result.status, 'OK');
	}
});

test('HTTP 200 requires an explicit boolean true', async () => {
	for (const body of [null, data.apiKey, {}, { valid: false }, { valid: 'true' }, { valid: 1 }]) {
		const result = await check(async () => ({ statusCode: 200, body }));
		assert.equal(result.status, 'Error');
		assert.ok(!result.message.includes(data.apiKey));
	}
});

test('unrelated responses and transport failures never validate a key or expose it', async () => {
	for (const statusCode of [201, 302, 400, 401, 402, 403, 404, 429, 500, 503]) {
		const result = await check(async () => ({
			statusCode,
			body: { valid: true, error: { message: data.apiKey } },
		}));
		assert.equal(result.status, 'Error');
		assert.ok(!result.message.includes(data.apiKey));
		if (statusCode === 401) assert.match(result.message, /rejected/i);
		if (statusCode >= 500) assert.match(result.message, /try again/i);
	}
	const result = await check(async () => {
		throw new Error(data.apiKey);
	});
	assert.equal(result.status, 'Error');
	assert.ok(!result.message.includes(data.apiKey));
});
