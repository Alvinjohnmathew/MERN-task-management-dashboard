const mongoose = require('mongoose');

global.isMongoConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task-dashboard', {
      serverSelectionTimeoutMS: 3000 // Short timeout to fail fast if MongoDB is not running
    });
    
    global.isMongoConnected = true;
    console.log(`\x1b[32m[MongoDB Connected] Host: ${conn.connection.host}\x1b[0m`);
  } catch (error) {
    global.isMongoConnected = false;
    console.log('\n\x1b[33m================================================================');
    console.log('⚠️  [MONGODB WARNING] Local MongoDB service is not detected!');
    console.log('----------------------------------------------------------------');
    console.log('Your Express server is running, and Antigravity has activated a');
    console.log('DEVELOPMENT fallback to a JSON File Database for mock operation.');
    console.log('All dashboard actions (create, edit, drag-drop) will work!');
    console.log('\nTo use real MongoDB:');
    console.log('1. Start your local MongoDB server (mongod or service MongoDB start)');
    console.log('2. Or update MONGO_URI in backend/.env with a MongoDB Atlas URI');
    console.log('================================================================\x1b[0m\n');
  }
};

module.exports = connectDB;
