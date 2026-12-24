import crypto from 'crypto';
import type { Request, Response } from 'express';
import {
  computeSignatureV3,
  iyzicoWebhookSignature,
} from '../src/middleware/webhookSignature';

const body = {
  token: 'tok',
  status: 'SUCCESS',
  iyziEventType: 'CHECKOUT_FORM_AUTH',
  iyziPaymentId: 123,
  paymentConversationId: 'conv',
};

function check(headers: Record<string, string>, payload: object = body): number {
  let status = 200;
  const res = {
    status: (c: number) => ((status = c), res),
    json: () => res,
  } as unknown as Response;
  const req = { body: payload, header: (n: string) => headers[n] } as unknown as Request;
  iyzicoWebhookSignature(req, res, () => undefined);
  return status;
}

test('imza iyzico dökümanındaki sırayla hesaplanır', () => {
  const expected = crypto
    .createHmac('sha256', 'gizli')
    .update('gizliCHECKOUT_FORM_AUTH123tokconvSUCCESS')
    .digest('hex');
  expect(computeSignatureV3(body, 'gizli')).toBe(expected);
});

test('imzasız, yanlış imzalı ve değiştirilmiş bildirim reddedilir', () => {
  const good = computeSignatureV3(body, 'test');
  expect(check({ 'x-iyz-signature-v3': good })).toBe(200);
  expect(check({ 'x-iyz-signature-v3': good.toUpperCase() })).toBe(200);
  expect(check({})).toBe(401);
  expect(check({ 'x-iyz-signature-v3': 'a'.repeat(64) })).toBe(401);
  expect(check({ 'x-iyz-signature-v3': good }, { ...body, token: 'baska' })).toBe(401);
});

test('kullandığımız iyzico kaynakları kütüphanede gerçekten var', () => {
  const Iyzipay = jest.requireActual('iyzipay');
  const client = new Iyzipay({ apiKey: 'a', secretKey: 'b', uri: 'http://localhost' });
  expect(typeof client.checkoutFormInitialize.create).toBe('function');
  expect(typeof client.checkoutFormAuth.retrieve).toBe('function');
});
