const express = require('express');
const User = require('../models/User');
const Problem = require('../models/Problem');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        platforms: user.platforms,
        totalProblemsSolved: user.totalProblemsSolved,
        overallStreak: user.overallStreak,
        globalAchievements: user.globalAchievements,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user'
    });
  }
});

// @route   PUT /api/users/:id/platforms
// @desc    Update user platform usernames
// @access  Private
router.put('/:id/platforms', auth, async (req, res) => {
  try {
    const { platforms } = req.body;
    
    if (!platforms) {
      return res.status(400).json({
        success: false,
        message: 'Platform data is required'
      });
    }

    // Validate platform names
    const validPlatforms = ['leetcode', 'gfg', 'codeforces', 'codechef'];
    const providedPlatforms = Object.keys(platforms);
    
    const invalidPlatforms = providedPlatforms.filter(
      platform => !validPlatforms.includes(platform)
    );
    
    if (invalidPlatforms.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid platforms: ${invalidPlatforms.join(', ')}`
      });
    }

    // Update platforms
    const updateData = {};
    providedPlatforms.forEach(platform => {
      if (platforms[platform].username !== undefined) {
        updateData[`platforms.${platform}.username`] = platforms[platform].username;
      }
    });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Platform usernames updated successfully',
      platforms: user.platforms
    });
  } catch (error) {
    console.error('Update platforms error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating platforms'
    });
  }
});

// @route   GET /api/users/:id/stats
// @desc    Get user statistics
// @access  Private
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Get user data first
    const user = await User.findById(userId).select('platforms totalProblemsSolved overallStreak');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get problem statistics (handle case when no problems exist)
    let problemStats = {};
    let dailyActivity = [];
    
    try {
      problemStats = await Problem.getUserStats(userId);
      dailyActivity = await Problem.getDailyActivity(userId, 365);
    } catch (error) {
      console.log('No problem data found for user:', userId);
      // This is normal for new users - return empty stats
      problemStats = { easy: 0, medium: 0, hard: 0 };
    }

    // Calculate platform-specific stats
    const platformStats = {};
    Object.keys(user.platforms).forEach(platform => {
      const platformData = user.platforms[platform];
      platformStats[platform] = {
        totalSolved: platformData.totalSolved || 0,
        streak: platformData.streak || 0,
        rating: platformData.rating || 0,
        rank: platformData.rank || 0,
        lastUpdated: platformData.lastUpdated
      };
    });

    res.json({
      success: true,
      stats: {
        totalProblemsSolved: user.totalProblemsSolved || 0,
        overallStreak: user.overallStreak || 0,
        platformStats,
        problemStats,
        dailyActivity
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
});

// @route   GET /api/users/:id/activity
// @desc    Get user activity calendar data
// @access  Private
router.get('/:id/activity', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    const { platform } = req.query;
    
    const filter = { userId: userId };
    if (platform) filter.platform = platform;
    
    const activity = await Problem.aggregate([
      { $match: filter },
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

    res.json({
      success: true,
      activity
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching activity'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user account
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Only allow users to delete their own account
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this account'
      });
    }

    // Soft delete - deactivate account
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    
    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting account'
    });
  }
});

module.exports = router;
