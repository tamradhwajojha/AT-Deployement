const axios = require('axios');

class GFGService {
  constructor() {
    this.baseURL = 'https://geeks-for-geeks-api.vercel.app';
    this.rateLimitDelay = 1000; // 1 second between requests
  }

  async fetchUserData(username) {
    try {
      console.log(`Fetching GFG data for username: ${username}`);
      
      const response = await axios.get(`${this.baseURL}/${username}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.data || response.data.error) {
        console.log('GFG API Error Response:', response.data);
        throw new Error('User not found on GeeksforGeeks');
      }

      console.log('GFG API Response received successfully');
      const data = response.data;
      
      // Extract basic info
      const userInfo = data.info || {};
      const solvedStats = data.solvedStats || {};
      
      // Calculate difficulty breakdown
      const difficultyBreakdown = {
        easy: solvedStats.easy?.count || 0,
        medium: solvedStats.medium?.count || 0,
        hard: solvedStats.hard?.count || 0
      };
      
      const totalSolved = difficultyBreakdown.easy + difficultyBreakdown.medium + difficultyBreakdown.hard;
      
      // Extract basic metrics
      const codingScore = userInfo.codingScore || 0;
      const currentStreak = userInfo.currentStreak || 0;
      const longestStreak = userInfo.maxStreak || 0;
      const instituteRank = userInfo.instituteRank || 0;
      
      console.log('Processed data:', {
        username: userInfo.userName,
        totalSolved,
        codingScore,
        currentStreak,
        instituteRank
      });

      return {
        username: userInfo.userName || username,
        fullName: userInfo.fullName || '',
        profilePicture: userInfo.profilePicture || '',
        institute: userInfo.institute || '',
        instituteRank: instituteRank,
        totalSolved: totalSolved,
        solved: {
          easy: difficultyBreakdown.easy,
          medium: difficultyBreakdown.medium,
          hard: difficultyBreakdown.hard
        },
        // Standard format for sync compatibility
        rating: codingScore,
        rank: instituteRank > 0 ? `#${instituteRank}` : 'Unranked',
        streak: currentStreak,
        // Additional GFG-specific data
        codingScore: {
          total: codingScore,
          easy: 0,
          medium: 0,
          hard: 0
        },
        streakDetails: {
          current: currentStreak,
          longest: longestStreak
        },
        ranking: {
          overall: 0,
          institute: instituteRank,
          country: userInfo.countryRank || 0
        },
        submissions: {
          total: totalSolved,
          accuracy: 100.0
        },
        lastUpdated: new Date(),
        achievements: this.generateAchievements({
          totalSolved,
          currentStreak,
          longestStreak,
          codingScore
        })
      };
    } catch (error) {
      console.error('GeeksforGeeks service error:', error.message);
      throw new Error('Failed to fetch GeeksforGeeks data: ' + error.message);
    }
  }

  generateAchievements(data) {
    const achievements = [];
    const { totalSolved, currentStreak, longestStreak, codingScore } = data;

    // Problem solving achievements
    if (totalSolved >= 50) achievements.push('Problem Solver');
    if (totalSolved >= 100) achievements.push('Centurion');
    if (totalSolved >= 250) achievements.push('Code Master');
    if (totalSolved >= 500) achievements.push('Algorithm Expert');
    if (totalSolved >= 1000) achievements.push('Coding Legend');

    // Streak achievements
    if (currentStreak >= 7) achievements.push('Week Warrior');
    if (currentStreak >= 30) achievements.push('Monthly Master');
    if (longestStreak >= 100) achievements.push('Streak Centurion');

    // Score achievements
    if (codingScore >= 1000) achievements.push('GFG Scholar');
    if (codingScore >= 2000) achievements.push('GFG Expert');
    if (codingScore >= 3000) achievements.push('GFG Grandmaster');

    return achievements;
  }

  async getDetailedProfile(username) {
    try {
      const userData = await this.fetchUserData(username);
      return userData;
    } catch (error) {
      console.error('Error getting detailed GFG profile:', error);
      throw error;
    }
  }
}

module.exports = new GFGService();