const inputEvent = require('../../../samples/t5_sample_stream_input_event.json');
const expectedMessage = require('../../../samples/t5_sample_stream_message.json');
const { createHandler } = require('../index.js');

describe('Coupon event publisher', () => {
  test('publishes the required coupon message to Kinesis', async () => {
    const client = { send: jest.fn().mockResolvedValue({ ShardId: 'shardId-000000000000' }) };
    const result = await createHandler(client)({
      body: JSON.stringify(inputEvent)
    });

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toStrictEqual({ status: 'success' });
    expect(client.send).toHaveBeenCalledTimes(1);

    const commandInput = client.send.mock.calls[0][0].input;
    expect(commandInput.StreamName).toBe('coupons');
    expect(commandInput.PartitionKey).toBe(inputEvent.coupon_id);
    expect(JSON.parse(Buffer.from(commandInput.Data).toString('utf8'))).toStrictEqual(expectedMessage);
  });

  test('supports the supplied direct event format', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const result = await createHandler(client)(inputEvent);

    expect(result.statusCode).toBe(200);
  });

  test('returns 400 when required identifiers are missing', async () => {
    const client = { send: jest.fn() };
    const result = await createHandler(client)({ body: '{}' });

    expect(result.statusCode).toBe(400);
    expect(client.send).not.toHaveBeenCalled();
  });
});
