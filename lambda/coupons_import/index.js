const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const createClient = () => new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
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

const isValidCouponId = (couponId) =>
  typeof couponId === 'string' && /^[A-Za-z0-9_-]+$/.test(couponId);

const createHandler = (client = createClient()) => async (event = {}) => {
  let coupon;
  try {
    coupon = parseEventBody(event);
  } catch (error) {
    return response(400, { message: 'Request body must contain valid JSON' });
  }

  if (!coupon || !isValidCouponId(coupon.coupon_id)) {
    return response(400, { message: 'coupon_id is required' });
  }

  const filename = `${coupon.coupon_id}.json`;

  try {
    await client.send(new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME || 'coupons',
      Key: filename,
      Body: JSON.stringify(coupon),
      ContentType: 'application/json'
    }));

    return response(200, { status: 'success' });
  } catch (error) {
    console.error('Unable to import coupon', error);
    return response(500, { message: 'Unable to import coupon' });
  }
};

exports.createHandler = createHandler;
exports.handler = createHandler();
