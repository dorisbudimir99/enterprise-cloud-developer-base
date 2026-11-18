const sampleEvent = require('../../../samples/t4_sample_coupon_import_presigned_url_event.json');
const { createHandler } = require('../index.js');

describe('Coupon import presigned URL', () => {
  test('returns a URL restricted to the requested filename', async () => {
    const client = {};
    const signUrl = jest.fn().mockResolvedValue(
      `http://localhost:4566/coupons/${sampleEvent.filename}?signature=test`
    );
    const result = await createHandler(client, signUrl)({
      body: JSON.stringify(sampleEvent)
    });

    const body = JSON.parse(result.body);
    expect(result.statusCode).toBe(200);
    expect(body).toMatchObject({
      status: 'success',
      filename: sampleEvent.filename,
      expiresIn: 900
    });
    expect(body.url).toContain(sampleEvent.filename);
    expect(signUrl).toHaveBeenCalledTimes(1);
    expect(signUrl.mock.calls[0][1].input).toStrictEqual({
      Bucket: 'coupons',
      Key: sampleEvent.filename,
      ContentType: 'application/json'
    });
    expect(signUrl.mock.calls[0][2]).toStrictEqual({ expiresIn: 900 });
  });

  test('supports the supplied direct event format', async () => {
    const signUrl = jest.fn().mockResolvedValue('http://example.test/upload');
    const result = await createHandler({}, signUrl)(sampleEvent);

    expect(result.statusCode).toBe(200);
  });

  test('rejects filenames that could target another object path', async () => {
    const signUrl = jest.fn();
    const result = await createHandler({}, signUrl)({
      filename: '../another-file.json'
    });

    expect(result.statusCode).toBe(400);
    expect(signUrl).not.toHaveBeenCalled();
  });
});
