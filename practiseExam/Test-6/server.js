const express = require('express')
const app = express();
const subscribersRouter = require('./routes/subscribers')


app.use(express.json());

app.use(( req, res, next)=>{
    console.log(`[ ${new Date().toISOString()} ${req.method} ${req.path}]`)
    next();
})

app.use('/subscribers', subscribersRouter)

app.get("/external", async (req, res) => {
    try {
      // Fetch data from external API
      const response = await fetch("https://jsonplaceholder.typicode.com/posts");
      const data = await response.json();
  
      // Take first 5 items
      const firstFive = data.slice(0, 5);
  
      res.json(firstFive);
    } catch (error) {
      console.error("Error fetching external API:", error.message);
      res.status(500).json({ error: "Failed to fetch external news" });
    }
  });


app.listen(3000)