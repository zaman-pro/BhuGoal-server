require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const express = require("express");
const cors = require("cors");

const admin = require("firebase-admin");
const decoded = Buffer.from(
  process.env.FB_SERVICE_ACCOUNT_KEY,
  "base64"
).toString("utf-8");
const serviceAccount = JSON.parse(decoded);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// jwt verify middleware
const verifyJWT = async (req, res, next) => {
  const token = req?.headers?.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).send({ message: "Unauthorized Access" });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.tokenEmail = decoded.email;
    next();
  } catch (error) {
    console.error("Token verification failed", error);
    return res.status(401).send({ message: "Unauthorized Access" });
  }
};

async function run() {
  try {
    console.log("You successfully connected to MongoDB!");

    const database = client.db("BhuGoalDB");
    const assignmentsCollection = database.collection("assignments");
    const submissionsCollection = database.collection("submissions");

    // public: get all assignments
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

    // protected: get single assignment
    app.get("/assignments/:id", verifyJWT, async (req, res) => {
      const { id } = req.params;
      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.findOne(filter);
      res.send(result);
    });

    // protected: post new assignment
    app.post("/assignments", verifyJWT, async (req, res) => {
      const assignmentsData = req.body;

      if (assignmentsData.dueDate) {
        assignmentsData.dueDate = new Date(assignmentsData.dueDate);
      }

      const result = await assignmentsCollection.insertOne(assignmentsData);
      res.send(result);
    });

    // protected: update assignment
    app.patch("/assignments/:id", verifyJWT, async (req, res) => {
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

    // protected: delete assignment
    app.delete("/assignments/:id", verifyJWT, async (req, res) => {
      const { id } = req.params;

      const filter = { _id: new ObjectId(id) };
      const result = await assignmentsCollection.deleteOne(filter);
      res.send(result);
    });

    // protected: get all submissions
    app.get("/submissions", verifyJWT, async (req, res) => {
      const { assignmentId, userEmail, status } = req.query;

      // dynamic filter
      const filter = {};
      if (assignmentId) filter.assignmentId = assignmentId;
      if (userEmail) filter.userEmail = userEmail;
      if (status) filter.status = status;

      const result = await submissionsCollection.find(filter).toArray();
      res.send(result);
    });

    // protected: check if already submitted
    app.get(
      "/submissions/user/:email/assignment/:id",
      verifyJWT,
      async (req, res) => {
        const { email, id } = req.params;

        const filter = {
          userEmail: email,
          assignmentId: id,
        };

        const existing = await submissionsCollection.findOne(filter);
        res.send({ submitted: !!existing });
      }
    );

    // protected: get single submission
    app.get("/submissions/:id", verifyJWT, async (req, res) => {
      const { id } = req.params;
      const filter = { _id: new ObjectId(id) };
      const result = await submissionsCollection.findOne(filter);
      res.send(result);
    });

    // protected: post submission
    app.post("/submissions", verifyJWT, async (req, res) => {
      const submissionsData = req.body;

      const result = await submissionsCollection.insertOne(submissionsData);
      res.send(result);
    });

    // protected: update submission
    app.patch("/submissions/:id", verifyJWT, async (req, res) => {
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
