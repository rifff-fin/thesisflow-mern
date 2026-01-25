const mongoose = require('mongoose');
const ThesisGroup = require('../models/ThesisGroup');
const User = require('../models/User');
require('dotenv').config();

const assignCoordinatorToAllGroups = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the coordinator
    const coordinator = await User.findOne({ role: 'coordinator' });
    
    if (!coordinator) {
      console.log('No coordinator found in the system');
      process.exit(1);
    }

    console.log(`Found coordinator: ${coordinator.name} (${coordinator.email})`);

    // Update all groups to include the coordinator
    const result = await ThesisGroup.updateMany(
      { coordinator: { $exists: false } },
      { $set: { coordinator: coordinator._id } }
    );

    console.log(`Updated ${result.modifiedCount} groups with coordinator`);

    // Also update groups where coordinator is null
    const result2 = await ThesisGroup.updateMany(
      { coordinator: null },
      { $set: { coordinator: coordinator._id } }
    );

    console.log(`Updated ${result2.modifiedCount} additional groups with coordinator`);

    const totalGroups = await ThesisGroup.countDocuments();
    console.log(`Total groups in system: ${totalGroups}`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

assignCoordinatorToAllGroups();