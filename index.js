require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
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

    const assignmentsCollection = client
      .db("BhuGoalDB")
      .collection("assignments");

    // get api
    app.get("/assignments", async (req, res) => {
      const result = await assignmentsCollection.find().toArray();
      res.send(result);
    });

    // get a assignment
    app.get("/assignments/:id", async (req, res) => {
      const { id } = req.params;
      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.findOne(filter);
      res.send(result);
    });

    // post a new assignment
    app.post("/assignments", async (req, res) => {
      const assignmentsData = req.body;

      if (assignmentsData.dueDate) {
        assignmentsData.dueDate = new Date(assignmentsData.dueDate);
      }

      const result = await assignmentsCollection.insertOne(assignmentsData);
      res.send(result);
    });

    // update a assignment
    app.patch("/assignments/:id", async (req, res) => {
      const { id } = req.params;
      const updateData = req.body;

      if (updateData.dueDate) {
        updateData.dueDate = new Date(updateData.dueDate);
      }

      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.updateOne(filter, {
        $set: updateData,
      });
      res.send(result);
    });

    // delete a assignment
    app.delete("/assignments/:id", async (req, res) => {
      const { id } = req.params;

      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.deleteOne(filter);
      res.send(result);
    });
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
