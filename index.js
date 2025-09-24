const functions = require('@google-cloud/functions-framework');
const express = require('express');
const { Storage } = require('@google-cloud/storage');

const app = express();
app.use(express.json());

// Initialize client with key.json in current directory
const storage = new Storage({ keyFilename: 'key.json' });
// const storage = new Storage();
// Match Flask constant
const BUCKET_NAME = 'dynamicteam'; // change if needed

app.post('/generate-signed-url', async (req, res) => {
  try {
    const { blob_name: blobName, method = 'GET', expires_in: expiresIn = 3600 } = req.body || {};

    if (!blobName) {
      return res.status(400).json({ error: 'blob_name is required' });
    }

    const bucket = storage.bucket(BUCKET_NAME);
    const file = bucket.file(blobName);

    const options = {
      version: 'v4',
      action: method,
      expires: Date.now() + Number(expiresIn) * 1000,
    };

    const [url] = await file.getSignedUrl(options);
    return res.json({ signed_url: url });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to generate signed URL', details: err.message });
  }
});

// Register Express app as a Cloud Function
functions.http('signUrlApp', app);
