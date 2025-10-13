const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    
    console.log('🔍 MongoDB URI:', mongoURI ? 'Found' : 'Not found');
    
    if (!mongoURI) {
      console.error('❌ MongoDB URI not found in environment variables');
      console.log('💡 Make sure .env file exists and contains MONGODB_URI');
      process.exit(1);
    }

    const conn = await mongoose.connect(mongoURI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.log('💡 To fix this:');
    console.log('   1. Check your MongoDB Atlas connection string');
    console.log('   2. Make sure your IP is whitelisted in MongoDB Atlas');
    console.log('   3. Verify your username and password are correct');
    process.exit(1);
  }
};

module.exports = connectDB;
