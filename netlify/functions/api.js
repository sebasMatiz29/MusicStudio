import serverless from 'serverless-http';
import { createApp } from '../../src/infrastructure/http/app.js';

export const handler = serverless(createApp());
