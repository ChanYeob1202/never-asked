import express from 'express';
import app, { startLocalServer } from './server/index.js';

// Vercel detects Express when this root entry file imports express
// and default-exports the app from server/index.js.
void express;

if (!process.env.VERCEL) {
  await startLocalServer();
}

export default app;
