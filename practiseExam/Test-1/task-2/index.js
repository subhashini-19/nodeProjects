const express = require('express');
const axios = require('axios');
const createError = require('http-errors');
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

app.get('/proxy', async (req, res, next) => {
  const url = req.query.url;
  if (!url) {
    return next(createError(400, 'Bad request: missing url'));
  }

  let targetUrl;
  try {
    targetUrl = new URL(url); // Validate URL
    if (targetUrl.protocol === 'https:') {
        return next(createError(400, 'Bad request: HTTPS URLs not allowed'));
      }
  } catch (error) {
    return next(createError(400, 'Bad request: invalid URL'));
  }

  // Reject HTTPS URLs
  
  try {
    const response = await axios.get(targetUrl.toString(), {
      responseType: 'stream', // Fixed typo (was respsoneType)
      timeout: 2500 ,
    });

    // Set status and headers
    res.status(response.status);
    for (const [key, value] of Object.entries(response.headers)) {
      res.setHeader(key, value);
    }

    // Stream data to client
    response.data.pipe(res);
  } catch (err) {
    if (err.response) {
      return next(createError(err.response.status, 'Upstream error'));
    } else if (err.code === 'ECONNABORTED') {
      return next(createError(504, 'Upstream timeout'));
    } else {
      return next(createError(502, 'Bad gateway'));
    }
  }
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  const logMessage = `${new Date().toISOString()} + ${req.method} + ${req.url} + ${status} + ${message}`;
  
  if (err.stack) {
    console.error(logMessage, err.stack);
  } else {
    console.error(logMessage);
  }

  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Reverse proxy running on port ${PORT}`);
});
