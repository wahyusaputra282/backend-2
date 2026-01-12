const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const memberRoutes = require('./routes/members');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// CORS Configuration
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
    : '*', // Allow all origins if not specified
  credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/astrea_members', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Member Service: Connected to MongoDB');
})
.catch((error) => {
  console.error('❌ Member Service: MongoDB connection error:', error);
  process.exit(1);
});

// Routes
app.use('/api/members', memberRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    service: 'member-service',
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`👥 Member Service running on port ${PORT}`);
});
