const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['student', 'supervisor', 'coordinator'],
      required: [true, 'Role is required'],
    },
    // Additional fields for different roles
    studentId: {
      type: String,
      sparse: true,
    },
    department: {
      type: String,
    },
    // Profile picture
    profilePicture: {
      type: String, // Cloudinary URL
    },
    profilePicturePublicId: {
      type: String, // For Cloudinary deletion
    },
    // Profile fields
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    interests: [String],
    skills: [String],
    topics: [String], // Research topics (mainly for supervisors)
    // Supervisor-specific fields
    availability: {
      type: String,
      enum: ['available', 'limited', 'unavailable'],
      default: 'available',
    },
    maxSupervisees: {
      type: Number,
      default: 5, // Maximum number of students/groups a supervisor can handle
    },
    currentSupervisees: {
      type: Number,
      default: 0, // Current number of students/groups
    },
    wishlistCount: {
      type: Number,
      default: 0, // How many students have wishlisted this supervisor
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);