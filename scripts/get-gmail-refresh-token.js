/**
 * One-time helper to create a Gmail OAuth refresh token.
 *
 * Setup:
 * 1. Google Cloud Console → create a project
 * 2. Enable "Gmail API"
 * 3. Create OAuth client (Desktop app)
 * 4. Put Client ID / Secret in .env as GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET
 * 5. Run: node scripts/get-gmail-refresh-token.js
 * 6. Open the printed URL, sign in, allow access, paste the code here
 * 7. Copy the refresh_token into GMAIL_REFRESH_TOKEN in .env
 */

const http = require('http');
const { URL } = require('url');
const { google } = require('googleapis');
const config = require('../src/config/config');

const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];
const REDIRECT_URI = 'http://localhost:3333/oauth2callback';

async function main() {
    const clientId = config.email.gmail.clientId;
    const clientSecret = config.email.gmail.clientSecret;

    if (!clientId || !clientSecret) {
        console.error('Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET in .env first.');
        process.exit(1);
    }

    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: SCOPES,
    });

    console.log('\nOpen this URL in your browser:\n');
    console.log(authUrl);
    console.log('\nWaiting for Google redirect on', REDIRECT_URI, '...\n');

    const code = await new Promise((resolve, reject) => {
        const server = http.createServer(async (req, res) => {
            try {
                const url = new URL(req.url, REDIRECT_URI);
                if (url.pathname !== '/oauth2callback') {
                    res.writeHead(404);
                    res.end('Not found');
                    return;
                }
                const authCode = url.searchParams.get('code');
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end('<h2>Gmail auth complete. You can close this tab.</h2>');
                server.close();
                if (!authCode) reject(new Error('No code returned from Google'));
                else resolve(authCode);
            } catch (error) {
                reject(error);
            }
        });
        server.listen(3333);
    });

    const { tokens } = await oauth2Client.getToken(code);
    console.log('\nAdd these to your .env:\n');
    console.log(`GMAIL_REFRESH_TOKEN=${tokens.refresh_token || '(none returned — revoke app access and retry with prompt=consent)'}`);
    if (tokens.access_token) {
        console.log('# access token is short-lived; refresh token is what the app needs');
    }
    console.log('');
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
