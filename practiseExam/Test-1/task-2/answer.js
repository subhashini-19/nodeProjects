// Create a transparent reverse HTTP proxy at /proxy.

// Example: GET /proxy?url=http://example.com should:

// Respond with the status code of that URL.

// Include the headers.

// Include the body.

// Reject requests if url param is missing → 400 Bad Request.

// Reject if the URL is not HTTP (no HTTPS).