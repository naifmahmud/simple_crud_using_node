const express= require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors =require("cors");
const port = process.env.PORT || 3000;
const app= express();

app.use(express.json());
app.use(cors());


const uri = 'mongodb://localhost:27017'

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

app.get("/",(req,res)=>{
    res.send("mmy server is running")
})

async function run() {
    try{
        await client.connect();

        const userDB= client.db('userDB');
        const userCollection= userDB.collection('users')


        app.get('/users',async(req,res)=>{
          const cursor= userCollection.find();
          const result =await cursor.toArray();
          res.send(result);
        })

        app.get('/users/:id',async(req,res)=>{
          const id= req.params.id;
          console.log('need user with id',id);
          const query= {_id: new ObjectId(id)};
          const result= await userCollection.findOne(query);
          res.send(result);

        })
    

        // add database related api's
        app.post('/users',async(req,res)=>{
          // console.log('hitting the user post api');
          const newUser= req.body;
          console.log('userinfo:',newUser);
          const result= await userCollection.insertOne(newUser);
          res.send(result)
          
        })

        // update user
        app.patch('/users/:id',async(req,res)=>{
          const id= req.params.id;
          const updatedUser= req.body;
          console.log("to update",id,updatedUser);
          
          const query= {_id: new ObjectId(id)};
          const update={
            $set: {
              name: updatedUser.name,
              email: updatedUser.email
            }
          }
          const options={}
          const result= await userCollection.updateOne(query, update,options)
          res.send(result)
        })

        // user delete
        app.delete('/users/:id',async(req,res)=>{
          // console.log(req.params.id);
          const id= req.params.id;
          const query= {_id: new ObjectId(id)}
          const result = await userCollection.deleteOne(query);
          res.send(result);
        })


        await client.db("admin").command({ping:1});
    console.log("Pinged your deployment. You successfully connected to MongoDB!");        
    }
    finally{

    }
}
run().catch(console.dir);

app.listen(port,()=>{
    console.log(`my server is running on PORT: ${port}`);
    
})