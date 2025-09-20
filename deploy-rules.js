const https = require('https');
const fs = require('fs');

// Read the rules file
const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

// Prepare the request data
const postData = JSON.stringify({
  source: {
    files: [{
      name: 'firestore.rules',
      content: rulesContent
    }]
  }
});

// Get access token using service account
const getAccessToken = () => {
  return new Promise((resolve, reject) => {
    const tokenData = JSON.stringify({
      "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
      "assertion": createJWT()
    });

    const options = {
      hostname: 'oauth2.googleapis.com',
      path: '/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(tokenData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          const response = JSON.parse(data);
          resolve(response.access_token);
        } else {
          reject(new Error(`Token request failed: ${res.statusCode} ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.write(tokenData);
    req.end();
  });
};

// Simple JWT creation (simplified for this use case)
const createJWT = () => {
  const header = Buffer.from(JSON.stringify({
    "alg": "RS256",
    "typ": "JWT"
  })).toString('base64url');

  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({
    "iss": process.env.FIREBASE_CLIENT_EMAIL,
    "scope": "https://www.googleapis.com/auth/firebase.rules",
    "aud": "https://oauth2.googleapis.com/token",
    "exp": now + 3600,
    "iat": now
  })).toString('base64url');

  // Note: This is a simplified version - in reality, you'd need to sign with the private key
  return `${header}.${payload}.signature`;
};

console.log('Rules content length:', rulesContent.length);
console.log('Project ID:', process.env.FIREBASE_PROJECT_ID);
