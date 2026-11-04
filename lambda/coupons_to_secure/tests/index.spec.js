const jwt = require('jsonwebtoken');
const { createHandler } = require('../index.js');

const JWT_SECRET = '0HXc4w5NEzA61HkV';

describe('Coupon secure endpoint', () => {
  test('returns success for a valid bearer token', async () => {
    const token = jwt.sign(
      { sub: 'tester1', username: 'tester1' },
      JWT_SECRET,
      { expiresIn: 3600 }
    );

    const result = await createHandler()({
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toStrictEqual({
      message: 'Token is valid',
      username: 'tester1'
    });
  });

  test('returns 403 when the token is invalid', async () => {
    const result = await createHandler()({
      headers: { Authorization: 'Bearer invalid-token' }
    });

    expect(result.statusCode).toBe(403);
  });

  test('returns 403 when the token is missing', async () => {
    const result = await createHandler()({ headers: {} });

    expect(result.statusCode).toBe(403);
  });
});
