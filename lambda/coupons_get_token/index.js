const { DynamoDBClient, GetItemCommand } = require('@aws-sdk/client-dynamodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const TOKEN_EXPIRATION_SECONDS = 3600;
const REQUIRED_BCRYPT_ROUNDS = 12;
const DEFAULT_JWT_SECRET = '0HXc4w5NEzA61HkV';

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const createClient = () => new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test'
  }
});

const parseCredentials = (event = {}) => {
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

const createHandler = (
  client = createClient(),
  bcryptLibrary = bcrypt,
  jwtLibrary = jwt
) => async (event = {}) => {
  let credentials;
  try {
    credentials = parseCredentials(event);
  } catch (error) {
    return response(403, { message: 'Invalid username or password' });
  }

  const username = credentials && credentials.username;
  const password = credentials && credentials.password;
  if (!username || !password) {
    return response(403, { message: 'Invalid username or password' });
  }

  try {
    const result = await client.send(new GetItemCommand({
      TableName: process.env.USERS_TABLE || 'users',
      Key: { username: { S: username } },
      ConsistentRead: false
    }));

    const storedHash = result.Item && result.Item.password && result.Item.password.S;
    if (!storedHash || bcryptLibrary.getRounds(storedHash) !== REQUIRED_BCRYPT_ROUNDS) {
      return response(403, { message: 'Invalid username or password' });
    }

    const passwordMatches = await bcryptLibrary.compare(password, storedHash);
    if (!passwordMatches) {
      return response(403, { message: 'Invalid username or password' });
    }

    const token = jwtLibrary.sign(
      { sub: username, username },
      process.env.JWT_SECRET || DEFAULT_JWT_SECRET,
      { expiresIn: TOKEN_EXPIRATION_SECONDS }
    );

    return response(200, {
      token,
      expiresIn: TOKEN_EXPIRATION_SECONDS
    });
  } catch (error) {
    console.error('Unable to create token', error);
    return response(500, { message: 'Unable to create token' });
  }
};

exports.createHandler = createHandler;
exports.handler = createHandler();
