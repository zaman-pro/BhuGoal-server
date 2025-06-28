require("dotenv").config();

const { MongoClient, ServerApiVersion } = require("mongodb");
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = process.env.URI;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    console.log("You successfully connected to MongoDB!");
    const bhugoalCollection = client.db("BhuGoalDB").collection("assignments");
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("A11-BhuGoal-server-side Running");
});

app.listen(port, () => {
  console.log(`server port: ${port}`);
});
