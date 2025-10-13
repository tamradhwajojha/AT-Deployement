const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String,
    required: true,
    default: 'fas fa-trophy'
  },
  color: {
    type: String,
    required: true,
    default: '#FFD700'
  },
  platform: {
    type: String,
    enum: ['leetcode', 'gfg', 'codeforces', 'codechef', 'global'],
    required: true
  },
  criteria: {
    type: {
      type: String,
      enum: ['problems_solved', 'streak', 'rating', 'contests', 'time_spent', 'difficulty'],
      required: true
    },
    value: {
      type: Number,
      required: true
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'any'],
      default: 'any'
    },
    timeframe: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'all_time'],
      default: 'all_time'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  points: {
    type: Number,
    default: 10
  }
}, {
  timestamps: true
});

// Index for efficient queries
achievementSchema.index({ platform: 1, isActive: 1 });
achievementSchema.index({ 'criteria.type': 1, 'criteria.value': 1 });

// Static method to check if user qualifies for achievement
achievementSchema.statics.checkUserAchievement = async function(userId, achievementId) {
  const achievement = await this.findById(achievementId);
  if (!achievement || !achievement.isActive) return false;

  const Problem = mongoose.model('Problem');
  const User = mongoose.model('User');
  
  const user = await User.findById(userId);
  if (!user) return false;

  const { type, value, difficulty, timeframe } = achievement.criteria;
  let qualifies = false;

  switch (type) {
    case 'problems_solved':
      if (achievement.platform === 'global') {
        qualifies = user.totalProblemsSolved >= value;
      } else {
        const platformData = user.platforms[achievement.platform];
        if (difficulty === 'any') {
          qualifies = platformData.totalSolved >= value;
        } else {
          qualifies = platformData.solved[difficulty] >= value;
        }
      }
      break;

    case 'streak':
      if (achievement.platform === 'global') {
        qualifies = user.overallStreak >= value;
      } else {
        const platformData = user.platforms[achievement.platform];
        qualifies = platformData.streak >= value;
      }
      break;

    case 'rating':
      if (achievement.platform !== 'global') {
        const platformData = user.platforms[achievement.platform];
        const currentRating = typeof platformData.rating === 'string' 
          ? parseInt(platformData.rating.replace(/[^\d]/g, '')) 
          : platformData.rating;
        qualifies = currentRating >= value;
      }
      break;

    case 'time_spent':
      const timeFilter = { userId: mongoose.Types.ObjectId(userId) };
      if (achievement.platform !== 'global') {
        timeFilter.platform = achievement.platform;
      }
      if (difficulty !== 'any') {
        timeFilter.difficulty = difficulty;
      }
      
      const timeStats = await Problem.aggregate([
        { $match: timeFilter },
        { $group: { _id: null, totalTime: { $sum: '$timeSpent' } } }
      ]);
      
      qualifies = timeStats.length > 0 && timeStats[0].totalTime >= value;
      break;
  }

  return qualifies;
};

// Static method to get all achievements for a platform
achievementSchema.statics.getPlatformAchievements = function(platform) {
  return this.find({ 
    platform: platform, 
    isActive: true 
  }).sort({ 'criteria.value': 1 });
};

module.exports = mongoose.model('Achievement', achievementSchema);







