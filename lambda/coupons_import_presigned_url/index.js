const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const URL_EXPIRATION_SECONDS = 900;

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const createClient = () => new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  requestChecksumCalculation: 'WHEN_REQUIRED',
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

const isValidFilename = (filename) =>
  typeof filename === 'string' && /^[A-Za-z0-9_-]+\.json$/.test(filename);

const createHandler = (
  client = createClient(),
  signUrl = getSignedUrl
) => async (event = {}) => {
  let request;
  try {
    request = parseEventBody(event);
  } catch (error) {
    return response(400, { message: 'Request body must contain valid JSON' });
  }

  if (!request || !isValidFilename(request.filename)) {
    return response(400, { message: 'A valid JSON filename is required' });
  }

  try {
    const command = new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME || 'coupons',
      Key: request.filename,
      ContentType: 'application/json'
    });
    const url = await signUrl(client, command, {
      expiresIn: URL_EXPIRATION_SECONDS
    });

    return response(200, {
      status: 'success',
      filename: request.filename,
      url,
      expiresIn: URL_EXPIRATION_SECONDS
    });
  } catch (error) {
    console.error('Unable to create presigned URL', error);
    return response(500, { message: 'Unable to create presigned URL' });
  }
};

exports.createHandler = createHandler;
exports.handler = createHandler();
