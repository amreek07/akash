const { google } = require('googleapis');
const config = require('./config');

function createOAuth2Client() {
    const { clientId, clientSecret, refreshToken } = config.email.gmail;
    if (!clientId || !clientSecret || !refreshToken) {
        throw new Error(
            'Gmail API is not configured. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN.',
        );
    }

    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    return oauth2Client;
}

function getGmailClient() {
    return google.gmail({ version: 'v1', auth: createOAuth2Client() });
}

function encodeRawMessage({ from, to, subject, text, html }) {
    const boundary = `boundary_${Date.now()}`;
    const headers = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ];

    const textPart = [
        `--${boundary}`,
        'Content-Type: text/plain; charset="UTF-8"',
        'Content-Transfer-Encoding: 7bit',
        '',
        text || '',
    ].join('\r\n');

    const htmlPart = [
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: 7bit',
        '',
        html || text || '',
    ].join('\r\n');

    const raw = `${headers.join('\r\n')}\r\n\r\n${textPart}\r\n\r\n${htmlPart}\r\n\r\n--${boundary}--`;

    return Buffer.from(raw)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

const sendGmailMessage = async ({ to, subject, text, html }) => {
    const gmail = getGmailClient();
    const fromName = config.email.from || 'Coding Hubs Institute';
    const fromAddress = config.email.gmail.user;
    const from = fromAddress ? `"${fromName}" <${fromAddress}>` : fromName;

    const raw = encodeRawMessage({ from, to, subject, text, html });
    await gmail.users.messages.send({
        userId: 'me',
        requestBody: { raw },
    });
};

const verifyGmailConnection = async () => {
    try {
        if (config.nodeEnv === 'test') return;
        const oauth2Client = createOAuth2Client();
        const tokenResponse = await oauth2Client.getAccessToken();
        if (!tokenResponse?.token) {
            throw new Error('Unable to obtain a Gmail access token');
        }
        console.log('Connected to Gmail API');
    } catch (error) {
        console.error('Error connecting to Gmail API:', error.message || error);
    }
};

module.exports = {
    sendGmailMessage,
    verifyGmailConnection,
};
