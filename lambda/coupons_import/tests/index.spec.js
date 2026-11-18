const sampleCoupon = require('../../../samples/t4_sample_coupon_import_event.json');
const { createHandler } = require('../index.js');

describe('Coupon import', () => {
  test('creates a JSON object named with coupon_id', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const result = await createHandler(client)({
      body: JSON.stringify(sampleCoupon)
    });

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toStrictEqual({ status: 'success' });
    expect(client.send).toHaveBeenCalledTimes(1);
    expect(client.send.mock.calls[0][0].input).toMatchObject({
      Bucket: 'coupons',
      Key: `${sampleCoupon.coupon_id}.json`,
      ContentType: 'application/json'
    });
    expect(JSON.parse(client.send.mock.calls[0][0].input.Body)).toStrictEqual(sampleCoupon);
  });

  test('supports the supplied direct event format', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const result = await createHandler(client)(sampleCoupon);

    expect(result.statusCode).toBe(200);
  });

  test('returns 400 when coupon_id is missing', async () => {
    const client = { send: jest.fn() };
    const result = await createHandler(client)({ body: '{}' });

    expect(result.statusCode).toBe(400);
    expect(client.send).not.toHaveBeenCalled();
  });
});
