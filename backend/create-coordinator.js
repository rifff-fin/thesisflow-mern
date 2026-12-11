require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const password = process.env.COORDINATOR_PASSWORD;
if (!password || password.length < 8) {
  console.error('❌ Set COORDINATOR_PASSWORD (at least 8 characters) in backend/.env first');
  process.exit(1);
}

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    
    // Check if coordinator exists
    const existing = await User.findOne({ 
      email: 'coordinator@thesisflow.com' 
    });
    
    if (existing) {
      console.log('⚠️  Coordinator already exists!');
      console.log(`Email: ${existing.email}`);
      
      // Ensure coordinator is verified
      existing.isVerified = true;
      await existing.save();
      console.log('✅ Coordinator verified!');
    } else {
      // Create coordinator
      const coordinator = await User.create({
        name: 'System Coordinator',
        email: 'coordinator@thesisflow.com',
        password,
        role: 'coordinator',
        isVerified: true,
        department: 'Computer Science and Engineering'
      });
      
      console.log('✅ Coordinator created successfully!');
      console.log('📧 Email: coordinator@thesisflow.com');
      console.log('🔑 Password: the COORDINATOR_PASSWORD from your .env');
      console.log('⚠️  Change password after first login!');
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });