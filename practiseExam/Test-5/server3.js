const express = require("express")
const app = express();
app.use(express.json())

let products = [];

let productId = 1;

app.get('/products' , (req, res)=>{
   return res.status(200).json(products);
})


app.post('/products', (req, res)=>{
   
    const { name, price } = req.body;
    if(!name || price === undefined){
      return res.status(400).json({error : "values missing"})
    }

    let validName = name.length >= 2;
    let validPrice = parseInt(price) > 0;
    if(!validName || !validPrice){
      return res.status(400).json({error : "values not as expected"})
    }

    const prodcut = {
        id : productId++,
        name : name,
        price : price
    }
    products.push(prodcut);
    res.status(201).json(prodcut)

})

app.put('/products/:id', (req, res)=>{

    const findID = products.find(p => p.id === parseInt(req.params.id))

    if(!findID){
   return res.status(404).json({error : 'Not found'})
}
findID.name = req.body.name ?? findID.name;
res.status(200).json(findID);


})


app.delete('/products/:id', (req, res)=>{
    const deleteIndex = products.findIndex(i => i.id=== parseInt(req.params.id))
    if(deleteIndex === -1){
        return res.status(404).json({error : 'Not found item to delete'})
    }
    const deletedItem  = products.splice(deleteIndex  , 1);
    res.status(204).send();
})

app.get("/external-news", async (req, res) => {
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
  
  app.listen(3000, () => console.log("Server running on http://localhost:3000"));
