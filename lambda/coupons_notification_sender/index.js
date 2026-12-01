const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

const NOTIFICATION_SUBJECT = 'A new coupon is available';

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const createClient = () => new SNSClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.SNS_ENDPOINT,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test'
  }
});

const parseEventBody = (event = {}) => {
  if (event.body === undefined || event.body === null) {
    return event;
  }

  if (typeof event.body === 'object') {
    return event.body;
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  return JSON.parse(body);
};

const createNotificationMessage = (coupon) => [
  'Dear customer,',
  '',
  'We are glad to inform you that a new coupon is available in our system:',
  `Coupon code: ${coupon.coupon_code}`,
  `Title: ${coupon.title}`,
  `Description: ${coupon.description}`,
  '',
  'Enjoy,',
  'Ideal Trip Team'
].join('\n');

const createHandler = (client = createClient()) => async (event = {}) => {
  let coupon;
  try {
    coupon = parseEventBody(event);
  } catch (error) {
    return response(400, { message: 'Request body must contain valid JSON' });
  }

  if (!coupon || !coupon.coupon_id || !coupon.coupon_code || !coupon.title) {
    return response(400, { message: 'coupon_id, coupon_code, and title are required' });
  }

  try {
    await client.send(new PublishCommand({
      TopicArn: process.env.TOPIC_ARN || 'arn:aws:sns:us-east-1:000000000000:coupons',
      Subject: NOTIFICATION_SUBJECT,
      Message: createNotificationMessage(coupon),
      MessageAttributes: {
        coupon_id: {
          DataType: 'String',
          StringValue: coupon.coupon_id
        }
      }
    }));

    return response(200, { status: 'success' });
  } catch (error) {
    console.error('Unable to send coupon notification', error);
    return response(500, { message: 'Unable to send coupon notification' });
  }
};

exports.createHandler = createHandler;
exports.createNotificationMessage = createNotificationMessage;
exports.handler = createHandler();
