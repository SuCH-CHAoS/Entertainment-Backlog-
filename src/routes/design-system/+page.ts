import { dev } from '$app/env';

// Only this development review route needs client state. Its server load rejects production access.
export const csr = dev;
export const prerender = false;
