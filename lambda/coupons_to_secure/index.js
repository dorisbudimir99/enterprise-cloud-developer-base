const jwt = require('jsonwebtoken');

const DEFAULT_JWT_SECRET = '0HXc4w5NEzA61HkV';

const response = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const getToken = (event = {}) => {
  const headers = event.headers || {};
  const authorization = headers.Authorization || headers.authorization || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
};

const createHandler = (jwtLibrary = jwt) => async (event = {}) => {
  const token = getToken(event);
  if (!token) {
    return response(403, { message: 'Forbidden' });
  }

  try {
    const decoded = jwtLibrary.verify(
      token,
      process.env.JWT_SECRET || DEFAULT_JWT_SECRET
    );

    return response(200, {
      message: 'Token is valid',
      username: decoded.username || decoded.sub
    });
  } catch (error) {
    return response(403, { message: 'Forbidden' });
  }
};

exports.createHandler = createHandler;
exports.handler = createHandler();
