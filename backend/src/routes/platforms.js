const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const leetcodeService = require('../services/leetcodeService');
const codeforcesService = require('../services/codeforcesService');
const gfgService = require('../services/gfgService');
const codechefService = require('../services/codechefService');

const router = express.Router();

// @route   POST /api/platforms/sync/:platform
// @desc    Sync user data from external platform
// @access  Private
router.post('/sync/:platform', auth, async (req, res) => {
  try {
    const { platform } = req.params;
    const validPlatforms = ['leetcode', 'gfg', 'codeforces', 'codechef'];
    
    if (!validPlatforms.includes(platform)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid platform'
      });
    }

    const user = await User.findById(req.user._id);
    const platformUsername = user.platforms[platform].username;
    
    if (!platformUsername) {
      return res.status(400).json({
        success: false,
        message: `Please add your ${platform} username in settings first`
      });
    }

    let platformData;
    
    try {
      switch (platform) {
        case 'leetcode':
          platformData = await leetcodeService.fetchUserData(platformUsername);
          break;
        case 'codeforces':
          platformData = await codeforcesService.fetchUserData(platformUsername);
          break;
        case 'gfg':
          platformData = await gfgService.fetchUserData(platformUsername);
          break;
        case 'codechef':
          platformData = await codechefService.fetchUserData(platformUsername);
          break;
        default:
          throw new Error('Unsupported platform');
      }
    } catch (error) {
      console.error(`${platform} service error:`, error);
      return res.status(400).json({
        success: false,
        message: `Failed to fetch data from ${platform}. Please check your username.`
      });
    }

    // Update user's platform data
    const updateData = {
      [`platforms.${platform}.rating`]: platformData.rating,
      [`platforms.${platform}.rank`]: platformData.rank,
      [`platforms.${platform}.totalSolved`]: platformData.totalSolved,
      [`platforms.${platform}.streak`]: platformData.streak,
      [`platforms.${platform}.lastUpdated`]: new Date()
    };

    // Update solved problems breakdown if available
    if (platformData.solved) {
      Object.keys(platformData.solved).forEach(difficulty => {
        updateData[`platforms.${platform}.solved.${difficulty}`] = platformData.solved[difficulty];
      });
    }

    await User.findByIdAndUpdate(req.user._id, { $set: updateData });
    
    // Recalculate total problems solved
    const updatedUser = await User.findById(req.user._id);
    updatedUser.calculateTotalProblems();
    await updatedUser.save();

    res.json({
      success: true,
      message: `${platform} data synced successfully`,
      data: platformData
    });
  } catch (error) {
    console.error('Sync platform error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error syncing platform data'
    });
  }
});

// @route   GET /api/platforms/:platform/leaderboard
// @desc    Get platform leaderboard
// @access  Public
router.get('/:platform/leaderboard', async (req, res) => {
  try {
    const { platform } = req.params;
    const { limit = 10 } = req.query;
    
    const validPlatforms = ['leetcode', 'gfg', 'codeforces', 'codechef'];
    
    if (!validPlatforms.includes(platform)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid platform'
      });
    }

    const users = await User.find({
      [`platforms.${platform}.username`]: { $ne: '' },
      isActive: true
    })
    .select(`username platforms.${platform}`)
    .sort({ [`platforms.${platform}.totalSolved`]: -1 })
    .limit(parseInt(limit));

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      platformUsername: user.platforms[platform].username,
      totalSolved: user.platforms[platform].totalSolved,
      rating: user.platforms[platform].rating,
      rank: user.platforms[platform].rank
    }));

    res.json({
      success: true,
      platform,
      leaderboard
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching leaderboard'
    });
  }
});

// @route   GET /api/platforms/codeforces/profile/:username
// @desc    Get detailed Codeforces profile
// @access  Public
router.get('/codeforces/profile/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const detailedProfile = await codeforcesService.getDetailedProfile(username);
    
    res.json({
      success: true,
      data: detailedProfile
    });
  } catch (error) {
    console.error('Codeforces profile error:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to fetch Codeforces profile'
    });
  }
});

// @route   GET /api/platforms/leetcode/profile/:username
// @desc    Get detailed LeetCode profile
// @access  Public
router.get('/leetcode/profile/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const detailedProfile = await leetcodeService.getDetailedProfile(username);
    
    res.json({
      success: true,
      data: detailedProfile
    });
  } catch (error) {
    console.error('LeetCode profile error:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to fetch LeetCode profile'
    });
  }
});

// @route   GET /api/platforms/gfg/profile/:username
// @desc    Get detailed GeeksforGeeks profile
// @access  Public
router.get('/gfg/profile/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const detailedProfile = await gfgService.getDetailedProfile(username);
    
    res.json({
      success: true,
      data: detailedProfile
    });
  } catch (error) {
    console.error('GeeksforGeeks profile error:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to fetch GeeksforGeeks profile'
    });
  }
});

// @route   GET /api/platforms/codechef/profile/:username
// @desc    Get detailed CodeChef profile
// @access  Public
router.get('/codechef/profile/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const detailedProfile = await codechefService.getDetailedProfile(username);
    
    res.json({
      success: true,
      data: detailedProfile
    });
  } catch (error) {
    console.error('CodeChef profile error:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to fetch CodeChef profile'
    });
  }
});


// @route   GET /api/platforms/stats
// @desc    Get overall platform statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const stats = await User.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          totalProblemsSolved: { $sum: '$totalProblemsSolved' },
          leetcodeUsers: {
            $sum: {
              $cond: [
                { $ne: ['$platforms.leetcode.username', ''] },
                1,
                0
              ]
            }
          },
          codeforcesUsers: {
            $sum: {
              $cond: [
                { $ne: ['$platforms.codeforces.username', ''] },
                1,
                0
              ]
            }
          },
          gfgUsers: {
            $sum: {
              $cond: [
                { $ne: ['$platforms.gfg.username', ''] },
                1,
                0
              ]
            }
          },
          codechefUsers: {
            $sum: {
              $cond: [
                { $ne: ['$platforms.codechef.username', ''] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    res.json({
      success: true,
      stats: stats[0] || {
        totalUsers: 0,
        totalProblemsSolved: 0,
        leetcodeUsers: 0,
        codeforcesUsers: 0,
        gfgUsers: 0,
        codechefUsers: 0
      }
    });
  } catch (error) {
    console.error('Platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching platform statistics'
    });
  }
});

module.exports = router;




