const axios = require('axios');
const fs    = require('fs-extra');
const path  = require('path');
const os    = require('os');

const CREDENTIALS_PATH = path.join(os.homedir(), '.insighta', 'credentials.json');
const API_BASE_URL     = process.env.API_BASE_URL || 'http://localhost:3000';

function getCredentials() {
  if (!fs.existsSync(CREDENTIALS_PATH)) return null;
  return fs.readJsonSync(CREDENTIALS_PATH);
}

function saveCredentials(data) {
  fs.ensureDirSync(path.dirname(CREDENTIALS_PATH));
  fs.writeJsonSync(CREDENTIALS_PATH, data, { spaces: 2 });
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'X-API-Version': '1' },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const creds = getCredentials();
  if (creds?.access_token) {
    config.headers.Authorization = `Bearer ${creds.access_token}`;
  }
  return config;
});

// Auto-refresh if token is expired
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      const creds = getCredentials();
      if (!creds?.refresh_token) {
        console.error('\nSession expired. Please run: insighta login');
        process.exit(1);
      }

      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refresh_token: creds.refresh_token,
        });

        const { access_token, refresh_token } = res.data;
        saveCredentials({ ...creds, access_token, refresh_token });

        original.headers.Authorization = `Bearer ${access_token}`;
        return api(original);
      } catch {
        console.error('\nSession expired. Please run: insighta login');
        process.exit(1);
      }
    }

    return Promise.reject(error);
  }
);

module.exports = { api, getCredentials, saveCredentials };