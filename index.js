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

    // assignments collection
    const assignmentsCollection = client
      .db("BhuGoalDB")
      .collection("assignments");

    // submission collection
    const submissionsCollection = client
      .db("BhuGoalDB")
      .collection("submissions");

    // get all assignments api
    app.get("/assignments", async (req, res) => {
      const { difficultyLevel, search } = req.query;

      const query = {};

      if (difficultyLevel) {
        query.difficultyLevel = difficultyLevel;
      }

      if (search) {
        query.title = { $regex: search, $options: "i" };
      }

      const result = await assignmentsCollection.find(query).toArray();
      res.send(result);
    });

    // get single assignment api
    app.get("/assignments/:id", async (req, res) => {
      const { id } = req.params;
      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.findOne(filter);
      res.send(result);
    });

    // post a new assignment api
    app.post("/assignments", async (req, res) => {
      const assignmentsData = req.body;

      if (assignmentsData.dueDate) {
        assignmentsData.dueDate = new Date(assignmentsData.dueDate);
      }

      const result = await assignmentsCollection.insertOne(assignmentsData);
      res.send(result);
    });

    // update a assignment api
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

    // delete a assignment api
    app.delete("/assignments/:id", async (req, res) => {
      const { id } = req.params;

      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.deleteOne(filter);
      res.send(result);
    });

    // !submissions related api

    // get all submissions api
    app.get("/submissions", async (req, res) => {
      const { assignmentId, userEmail, status } = req.query;

      // dynamic filter
      const filter = {};
      if (assignmentId) filter.assignmentId = assignmentId;
      if (userEmail) filter.userEmail = userEmail;
      if (status) filter.status = status;

      const result = await submissionsCollection.find(filter).toArray();
      res.send(result);
    });
    // get isSubmitted optimize
    app.get("/submissions/user/:email/assignment/:id", async (req, res) => {
      const { email, id } = req.params;

      const filter = {
        userEmail: email,
        assignmentId: id,
      };

      const existing = await submissionsCollection.findOne(filter);

      res.send({ submitted: !!existing });
    });

    // get single submission api
    app.get("/submissions/:id", async (req, res) => {
      const { id } = req.params;
      const filter = { _id: new ObjectId(id) };
      const result = await submissionsCollection.findOne(filter);
      res.send(result);
    });

    // post a submission api
    app.post("/submissions", async (req, res) => {
      const submissionsData = req.body;

      const result = await submissionsCollection.insertOne(submissionsData);
      res.send(result);
    });

    // patch a submission api
    app.patch("/submissions/:id", async (req, res) => {
      const { id } = req.params;
      const updateData = req.body;

      const filter = { _id: new ObjectId(id) };

      const updateDoc = {
        $set: { ...updateData },
      };

      const result = await submissionsCollection.updateOne(filter, updateDoc);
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
