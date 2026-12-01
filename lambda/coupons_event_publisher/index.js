const { KinesisClient, PutRecordCommand } = require('@aws-sdk/client-kinesis');

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const createClient = () => new KinesisClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.KINESIS_ENDPOINT,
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

const createStreamMessage = (coupon) => ({
  event_id: coupon.event_id,
  event_type: coupon.event_type,
  coupon_id: coupon.coupon_id,
  title: coupon.title,
  description: coupon.description,
  coupon_code: coupon.coupon_code,
  start_date: coupon.start_date,
  end_date: coupon.end_date
});

const createHandler = (client = createClient()) => async (event = {}) => {
  let coupon;
  try {
    coupon = parseEventBody(event);
  } catch (error) {
    return response(400, { message: 'Request body must contain valid JSON' });
  }

  if (!coupon || !coupon.event_id || !coupon.coupon_id) {
    return response(400, { message: 'event_id and coupon_id are required' });
  }

  try {
    const message = createStreamMessage(coupon);
    await client.send(new PutRecordCommand({
      StreamName: process.env.STREAM_NAME || 'coupons',
      PartitionKey: coupon.coupon_id,
      Data: Buffer.from(JSON.stringify(message))
    }));

    return response(200, { status: 'success' });
  } catch (error) {
    console.error('Unable to publish coupon event', error);
    return response(500, { message: 'Unable to publish coupon event' });
  }
};

exports.createHandler = createHandler;
exports.createStreamMessage = createStreamMessage;
exports.handler = createHandler();
