import { createClient } from '@aws-amplifygen3/backend-client-js';

const url = import.meta.env.AMPLIFY_BACKEND_URL;
const clave = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

export const backend = url && clave ? createClient(url, clave) : null;

if (!backend) {
  console.info('Sin backend de Amplify (falta AMPLIFY_BACKEND_URL).');
}