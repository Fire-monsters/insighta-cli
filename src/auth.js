require('dotenv').config();
const http    = require('http');
const open    = require('open');
const ora     = require('ora');
const chalk   = require('chalk');
const axios   = require('axios');
const fs      = require('fs-extra');
const path    = require('path');
const os      = require('os');
const { saveCredentials, getCredentials } = require('./api');

const API_BASE_URL     = process.env.API_BASE_URL || 'http://localhost:3000';
const CREDENTIALS_PATH = path.join(os.homedir(), '.insighta', 'credentials.json');
const CALLBACK_PORT    = 9876;

async function login() {
  const spinner = ora('Opening GitHub login in your browser...').start();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${CALLBACK_PORT}`);

    // Only handle /callback path
    if (!req.url.startsWith('/callback')) {
      res.end('Waiting...');
      return;
    }

    const access_token  = url.searchParams.get('access_token');
    const refresh_token = url.searchParams.get('refresh_token');
    const username      = url.searchParams.get('username');
    const role          = url.searchParams.get('role');
    const user_id       = url.searchParams.get('user_id');

    if (!access_token) {
      res.end('Login failed — no token received. Close this tab and try again.');
      spinner.fail(chalk.red('Login failed — no token received.'));
      server.close();
      return;
    }

    res.end(`
      <html><body style="font-family:sans-serif;text-align:center;padding:60px;background:#f0fdf4">
        <h2 style="color:#16a34a">✅ Login successful!</h2>
        <p>You can close this tab and return to your terminal.</p>
      </body></html>
    `);

    server.close();

    saveCredentials({
      access_token,
      refresh_token,
      user: { id: user_id, username, role },
    });

    spinner.succeed(chalk.green(`Logged in as @${username} (${role})`));
  });

  server.listen(CALLBACK_PORT, () => {
    // Pass cli=true so backend knows to redirect back to us
    const authUrl = `${API_BASE_URL}/auth/github?cli=true`;
    open(authUrl);
    spinner.text = 'Waiting for GitHub authentication...';
  });
}

async function logout() {
  const creds = getCredentials();
  if (!creds) {
    console.log(chalk.yellow('You are not logged in.'));
    return;
  }

  try {
    await axios.post(`${API_BASE_URL}/auth/logout`, {
      refresh_token: creds.refresh_token,
    });
  } catch {
    // Continue even if backend call fails
  }

  fs.removeSync(CREDENTIALS_PATH);
  console.log(chalk.green('Logged out successfully.'));
}

function whoami() {
  const creds = getCredentials();
  if (!creds?.user) {
    console.log(chalk.yellow('Not logged in. Run: insighta login'));
    return;
  }
  const { username, role } = creds.user;
  console.log(chalk.cyan(`Logged in as: @${username}`));
  console.log(chalk.cyan(`Role:         ${role}`));
}

module.exports = { login, logout, whoami };