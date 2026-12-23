import { describe, expect, it } from "vitest";
import { buildApp } from "./app";

//npm test

describe('documents api', () => {
  it('returns 401 without auth cookie', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'GET',
      url: '/api/documents',
    });

    expect(response.statusCode).toBe(401);
    await app.close();
  });
});
