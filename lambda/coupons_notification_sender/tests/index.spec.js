const fs = require('fs');
const path = require('path');
const inputEvent = require('../../../samples/t5_sample_notification_input_event.json');
const { createHandler } = require('../index.js');

const template = fs.readFileSync(
  path.join(__dirname, '../../../samples/t5_sample_notification_message.txt'),
  'utf8'
);

const expectedMessage = template
  .replace('<coupon-code>', inputEvent.coupon_code)
  .replace('<title>', inputEvent.title)
  .replace('<description>', inputEvent.description)
  .trim()
  .replace(/\r\n/g, '\n');

describe('Coupon notification sender', () => {
  test('publishes the required email notification to SNS', async () => {
    const client = { send: jest.fn().mockResolvedValue({ MessageId: 'message-1' }) };
    const result = await createHandler(client)({
      body: JSON.stringify(inputEvent)
    });

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toStrictEqual({ status: 'success' });
    expect(client.send).toHaveBeenCalledTimes(1);

    const commandInput = client.send.mock.calls[0][0].input;
    expect(commandInput).toMatchObject({
      TopicArn: 'arn:aws:sns:us-east-1:000000000000:coupons',
      Subject: 'A new coupon is available',
      MessageAttributes: {
        coupon_id: {
          DataType: 'String',
          StringValue: inputEvent.coupon_id
        }
      }
    });
    expect(commandInput.Message).toBe(expectedMessage);
  });

  test('supports the supplied direct event format', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const result = await createHandler(client)(inputEvent);

    expect(result.statusCode).toBe(200);
  });

  test('returns 400 when required coupon fields are missing', async () => {
    const client = { send: jest.fn() };
    const result = await createHandler(client)({ body: '{}' });

    expect(result.statusCode).toBe(400);
    expect(client.send).not.toHaveBeenCalled();
  });
});
