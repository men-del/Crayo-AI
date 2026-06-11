const https = require('https');

const COUPON_URL = 'https://crayo.ai/?ref=aminekm';

function checkDealStatus() {
  return new Promise((resolve, reject) => {
    https.get(COUPON_URL, (res) => {
      console.log(`Deal page status: ${res.statusCode}`);
      console.log(`Affiliate link is live and resolving.`);
      resolve(res.statusCode);
    }).on('error', (err) => {
      console.error('Could not reach deal page:', err.message);
      reject(err);
    });
  });
}

function simulateApiCall(endpoint, payload) {
  return new Promise((resolve) => {
    const data = JSON.stringify(payload);
    const options = {
      hostname: 'api.crayo.ai',
      path: `/v1/${endpoint}`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CRAYO_API_KEY || 'demo-key'}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        console.log(`[${endpoint}] Status: ${res.statusCode}`);
        try { resolve(JSON.parse(body)); } catch (e) { resolve(body); }
      });
    });

    req.on('error', (err) => {
      console.error(`Request failed: ${err.message}`);
      resolve(null);
    });

    req.write(data);
    req.end();
  });
}

checkDealStatus()
  .then(() => {
    console.log('\n--- Crayo AI API Simulation ---');
    return simulateApiCall('generate', { prompt: 'Demo prompt for Crayo AI', model: 'default' });
  })
  .then((result) => {
    if (process.env.CRAYO_API_KEY) {
      console.log('API key detected. Live generation enabled.');
    } else {
      console.log('Set CRAYO_API_KEY env var to enable live generation.');
    }
    console.log('Simulation complete.');
  })
  .catch((err) => console.error('Pipeline error:', err.message));
