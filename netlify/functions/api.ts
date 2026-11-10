import serverless from 'serverless-http';
import { createApp } from '../../server/src/app/createApp.js';

const app = createApp();

// Export the serverless HTTP handler for Netlify Functions
export const handler = serverless(app);
