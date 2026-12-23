import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { authRoutes } from './routes/auth';
import { documentRoutes } from './routes/documents';

export async function buildApp() {
  const fastify = Fastify();
  await fastify.register(cors, {
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  await fastify.register(cookie);
  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
    cookie: {
      cookieName: 'token',
      signed: false,
    },
  });
  await fastify.register(authRoutes);
  await fastify.register(documentRoutes);

  return fastify;
}