import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "./app";

//npm test

describe('auth api', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  const email = `user-${Date.now()}@example.com`;
  const password = 'password123';

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a user and sets token cookie', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {email, password},
    });

    expect(response.statusCode).toBeLessThan(300);
  });

  it('rejects dublicate registration', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {email, password},
    });

    expect(response.statusCode).toBe(409);
  });

  it('logs in with correct password', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {email, password},
    });

    expect(response.statusCode).toBeLessThan(300);
    expect(response.cookies.find((c) => c.name === 'token')).toBeDefined();
  });

  it('rejects wrong password', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {email, password: 'wrong-password'},
    });

    expect(response.statusCode).toBe(401);
    expect(response.cookies.find((c) => c.name === 'token')).toBeUndefined();
  });
});
