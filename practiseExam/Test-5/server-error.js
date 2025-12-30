const express = require("express");
const app = express();

app.use(express.json());

// ✅ Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ✅ Example route that can throw validation error
app.post("/users", (req, res, next) => {
  const { name, email } = req.body;

  if (!name || !email) {
    const err = new Error("Name and email are required");
    err.status = 422; // Unprocessable Entity
    return next(err);
  }

  res.status(201).json({ message: "User created" });
});

// ✅ 404 handler (for unknown routes)
app.use((req, res, next) => {
  const err = new Error("Not Found");
  err.status = 404;
  next(err);
});

// ✅ Global error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;

  // log with timestamp
  console.error(`[${new Date().toISOString()}] ${status} - ${err.message}`);

  // send proper response
  if (status === 400) {
    return res.status(400).json({ error: "Bad Request", details: err.message });
  }
  if (status === 404) {
    return res.status(404).json({ error: "Not Found" });
  }
  if (status === 422) {
    return res.status(422).json({ error: "Unprocessable Entity", details: err.message });
  }

  // default 500
  res.status(500).json({ error: "Internal Server Error" });
});

// ✅ Start server
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
