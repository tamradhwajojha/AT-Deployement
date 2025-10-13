const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  platform: {
    type: String,
    required: true,
    enum: ['leetcode', 'gfg', 'codeforces', 'codechef']
  },
  problemId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard', 'div1', 'div2']
  },
  solvedAt: {
    type: Date,
    required: true,
    default: Date.now
  },
  timeSpent: {
    type: Number, // in minutes
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  rating: {
    type: Number,
    default: 0
  },
  contestId: {
    type: String,
    default: null
  },
  submissionId: {
    type: String,
    default: null
  },
  isCorrect: {
    type: Boolean,
    default: true
  },
  language: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
problemSchema.index({ userId: 1, platform: 1 });
problemSchema.index({ userId: 1, solvedAt: -1 });
problemSchema.index({ platform: 1, difficulty: 1 });

// Static method to get user's problem statistics
problemSchema.statics.getUserStats = async function(userId, platform = null) {
  const matchStage = { userId: new mongoose.Types.ObjectId(userId) };
  if (platform) matchStage.platform = platform;

  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$difficulty',
        count: { $sum: 1 },
        totalTime: { $sum: '$timeSpent' }
      }
    }
  ]);

  return stats;
};

// Static method to get user's daily activity
problemSchema.statics.getDailyActivity = async function(userId, days = 365) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const activity = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        solvedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$solvedAt' },
          month: { $month: '$solvedAt' },
          day: { $dayOfMonth: '$solvedAt' }
        },
        problemsSolved: { $sum: 1 },
        totalTime: { $sum: '$timeSpent' }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  return activity;
};

module.exports = mongoose.model('Problem', problemSchema);
