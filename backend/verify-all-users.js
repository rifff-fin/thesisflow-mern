require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    
    // Verify all users
    const result = await User.updateMany(
      { isVerified: false },
      { $set: { isVerified: true } }
    );
    
    console.log(`✅ Verified ${result.modifiedCount} users`);
    
    // Show all users
    const users = await User.find({}, 'name email role isVerified');
    console.log('\n📋 All Users:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - ${user.role} - Verified: ${user.isVerified}`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });