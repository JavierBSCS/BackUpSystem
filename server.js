// server.js - FIXED VERSION
const express = require('express');
const bodyParser = require('body-parser');
const { MongoClient } = require('mongodb');
const session = require('express-session');
const path = require('path');
require('dotenv').config();
const mongoose = require("mongoose");



// ROUTES
const passwordRoute = require('./routes/password');
const indexRoute = require('./routes/index');
const usersRoute = require('./routes/users');


// MIDDLEWARE
const requireLogin = require('./middleware/requireLogin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ================================
// VIEW ENGINE & STATIC FILES
// ================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views')); // Make sure this is set
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json()); // Add this for JSON parsing

// ================================
// SESSION CONFIG
// ================================
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      secure: false,
      maxAge: 15 * 60 * 1000
    }
  })
);

// Make logged-in user available in templates
app.use((req, res, next) => {
  res.locals.user = req.session?.user || null;
  next();
});

// ================================
// DEBUG MIDDLEWARE - ADD THIS
// ================================
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});




// 5️⃣ USERS ROUTES
app.use('/users', usersRoute);

// 6️⃣ OTHER ROUTES
app.use('/password', passwordRoute);


// 7️⃣ INDEX ROUTE
app.use('/', indexRoute);

// ================================
// SITEMAP
// ================================
app.get('/sitemap.xml', (req, res) => {
  const filePath = path.join(__dirname, 'sitemap.xml');
  res.type('application/xml');
  res.sendFile(filePath);
});

// ================================
// MONGO SETUP
// ================================
const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
const client = new MongoClient(uri);

app.locals.client = client;
app.locals.dbName = process.env.DB_NAME || "ecommerceDB";

// ================================
// 404 HANDLER (ADD THIS)
// ================================
app.use((req, res) => {
  res.status(404).render('404', { title: "Page Not Found", user: res.locals.user });
});

// ================================
// 500 ERROR HANDLER
// ================================
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.stack);
  res.status(500).render('500', { title: "Server Error", user: res.locals.user });
});

// ================================
// MONGOOSE CONNECT
// ================================
mongoose.connect(uri, { dbName: process.env.DB_NAME || "ecommerceDB" })
  .then(() => console.log("✅ Mongoose connected"))
  .catch(err => console.error("❌ Mongoose error:", err));

// ================================
// START SERVER
// ================================
async function main() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas");

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
  }
}

main();