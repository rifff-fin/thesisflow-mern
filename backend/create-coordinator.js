require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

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
      console.log(`Password: Use "admin123" if just created, or your set password`);
      
      // Ensure coordinator is verified
      existing.isVerified = true;
      await existing.save();
      console.log('✅ Coordinator verified!');
    } else {
      // Create coordinator
      const coordinator = await User.create({
        name: 'System Coordinator',
        email: 'coordinator@thesisflow.com',
        password: 'admin123',
        role: 'coordinator',
        isVerified: true,
        department: 'Computer Science and Engineering'
      });
      
      console.log('✅ Coordinator created successfully!');
      console.log('📧 Email: coordinator@thesisflow.com');
      console.log('🔑 Password: admin123');
      console.log('⚠️  Change password after first login!');
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });