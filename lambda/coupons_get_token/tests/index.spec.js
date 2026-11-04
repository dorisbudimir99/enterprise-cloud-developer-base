const jwt = require('jsonwebtoken');
const { createHandler } = require('../index.js');

const JWT_SECRET = '0HXc4w5NEzA61HkV';
const TESTER1_HASH = '$2a$12$wCqYSCDDoHdlUCI7rBBHO..c4KleiSzZqH8NXMHdLIcLsVxFmvG7C';

describe('Coupon get token', () => {
  test('returns a JWT and expiration for valid credentials', async () => {
    const client = {
      send: jest.fn().mockResolvedValue({
        Item: {
          username: { S: 'tester1' },
          password: { S: TESTER1_HASH }
        }
      })
    };

    const result = await createHandler(client)({
      body: JSON.stringify({
        username: 'tester1',
        password: 'Pc4RM0AMKy5aSGfD'
      })
    });

    const body = JSON.parse(result.body);
    expect(result.statusCode).toBe(200);
    expect(body.expiresIn).toBe(3600);
    expect(jwt.verify(body.token, JWT_SECRET)).toMatchObject({
      sub: 'tester1',
      username: 'tester1'
    });
    expect(client.send.mock.calls[0][0].input).toMatchObject({
      TableName: 'users',
      Key: { username: { S: 'tester1' } },
      ConsistentRead: false
    });
  });

  test('supports the direct sample event format', async () => {
    const client = {
      send: jest.fn().mockResolvedValue({
        Item: {
          username: { S: 'tester1' },
          password: { S: TESTER1_HASH }
        }
      })
    };

    const result = await createHandler(client)({
      username: 'tester1',
      password: 'Pc4RM0AMKy5aSGfD'
    });

    expect(result.statusCode).toBe(200);
  });

  test('returns 403 when the password is invalid', async () => {
    const client = {
      send: jest.fn().mockResolvedValue({
        Item: {
          username: { S: 'tester1' },
          password: { S: TESTER1_HASH }
        }
      })
    };

    const result = await createHandler(client)({
      username: 'tester1',
      password: 'wrong-password'
    });

    expect(result.statusCode).toBe(403);
  });

  test('returns 403 when the user does not exist', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const result = await createHandler(client)({
      username: 'missing-user',
      password: 'password'
    });

    expect(result.statusCode).toBe(403);
  });
});
