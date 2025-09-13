// server.js
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin'); // Import Firebase Admin SDK

const app = express();
const PORT = process.env.PORT || 5000;

// Firebase admin sdk
var serviceAccount = require("./fit2101-8fb1e-firebase-adminsdk-weo18-d9134a74f5.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Middleware
app.use(cors());
app.use(express.json());

app.post('/setAdmin', async (req, res) => {
  // get the user id
  const { uid } = req.body;
  try {
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    res.send({ message: 'User set as admin' });
  } catch (error) {
    console.error("Error setting admin claim:", error);
    res.status(500).send("Internal Server Error");
  }
});

// Route to create a new user
app.post('/createUser', async (req, res) => {
  const { email, password } = req.body;

  try {
    const userRecord = await admin.auth().createUser({
      email,
      emailVerified: false,
      password,
      disabled: false,
    });

    console.log('Successfully created new user:', userRecord.uid);
    res.status(201).send({ uid: userRecord.uid, email });
  } catch (error) {
    console.error('Error creating new user:', error);
    res.status(400).send({ error: error.message });
  }
});

// Route to delete a user
app.delete('/deleteUser', async (req, res) => {
  const { uid } = req.body; // Get the user ID from the request body

  try {
    // Delete user from Firebase Authentication
    await admin.auth().deleteUser(uid);

    res.send({ message: 'User deleted successfully' });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).send("Internal Server Error");
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});