import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "./app";

//npx vitest run src/documents.test.ts

describe('documents api', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenA: string;
  let tokenB: string;
  let docId: string;

  async function registerAndLogin(email: string): Promise<string> {
    const password = 'password123';

    await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email, password },
    });

    const login = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {email, password},
    });

    return login.cookies.find((c) => c.name === 'token')!.value;
  };

  beforeAll(async () => {
    app = await buildApp();

    const stamp = Date.now();
    tokenA = await registerAndLogin(`a-${stamp}@example.com`);
    tokenB = await registerAndLogin(`b-${stamp}@example.com`);

    const created = await app.inject({
      method: 'POST',
      url: '/api/documents',
      cookies: {token: tokenA},
      payload: {title: 'Doc of A'},
    });

    docId = created.json().id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('owner can read own document', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/documents/${docId}`,
      cookies: {token: tokenA},
    });

    expect(response.statusCode).toBe(200);
  });

  it('other user cannot read the document', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/documents/${docId}`,
      cookies: {token: tokenB},
    });

    expect(response.statusCode).toBe(404);
  });

  it('request without cookie is rejected',async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/documents/${docId}`,
    });

    expect(response.statusCode).toBe(401);
  });

  it('document of A is not in the list of B', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/documents',
      cookies: {token: tokenB},
    });

    const {documents} = response.json();
    expect(documents.some((d: {id: string}) => d.id === docId)).toBe(false);
  });

  it('document of A is in the list of A', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/documents',
      cookies: {token: tokenA},
    });

    const {documents} = response.json();
    expect(documents.some((d: {id: string}) => d.id === docId)).toBe(true);
  });

})