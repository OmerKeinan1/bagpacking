import { createClient } from './generated/client.gen';

// Configure the API client with the base URL
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = createClient({
  baseUrl: apiUrl,
});
