const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  platforms: {
    leetcode: {
      username: { type: String, default: '' },
      rating: { type: Number, default: 0 },
      rank: { type: String, default: 'Unrated' },
      totalSolved: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now },
      solved: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 }
      },
      achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }]
    },
    gfg: {
      username: { type: String, default: '' },
      rating: { type: String, default: '0⭐' },
      rank: { type: String, default: 'Beginner' },
      totalSolved: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now },
      solved: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 }
      },
      achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }]
    },
    codeforces: {
      username: { type: String, default: '' },
      rating: { type: Number, default: 0 },
      rank: { type: String, default: 'Unrated' },
      totalSolved: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now },
      solved: {
        div2: { type: Number, default: 0 },
        div1: { type: Number, default: 0 }
      },
      achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }]
    },
    codechef: {
      username: { type: String, default: '' },
      rating: { type: String, default: '0⭐' },
      rank: { type: String, default: 'Beginner' },
      totalSolved: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now },
      solved: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 }
      },
      achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }]
    }
  },
  globalAchievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],
  totalProblemsSolved: { type: Number, default: 0 },
  overallStreak: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate total problems solved
userSchema.methods.calculateTotalProblems = function() {
  const platforms = this.platforms;
  let total = 0;
  
  Object.values(platforms).forEach(platform => {
    if (platform.solved) {
      Object.values(platform.solved).forEach(count => {
        if (typeof count === 'number') total += count;
      });
    }
  });
  
  this.totalProblemsSolved = total;
  return total;
};

// Update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

module.exports = mongoose.model('User', userSchema);







