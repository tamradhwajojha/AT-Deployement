const axios = require('axios');

class LeetCodeService {
  constructor() {
    this.baseURL = 'https://cp-rating-api.vercel.app/leetcode';
    this.rateLimitDelay = 1000; // 1 second between requests
  }

  async fetchUserData(username) {
    try {
      const response = await axios.get(`${this.baseURL}/${username}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.data) {
        throw new Error('User not found');
      }

      const data = response.data;
      
      // Extract difficulty breakdown from submissions
      const difficultyBreakdown = {};
      if (data.submissions) {
        data.submissions.forEach(sub => {
          if (sub.difficulty !== 'All') {
            difficultyBreakdown[sub.difficulty.toLowerCase()] = {
              solved: sub.count,
              submissions: sub.submissions,
              accuracy: sub.count > 0 ? ((sub.count / sub.submissions) * 100).toFixed(1) : 0
            };
          }
        });
      }

      // Process topics by category
      const topicsByCategory = {
        fundamental: data.topics?.fundamental || [],
        intermediate: data.topics?.intermediate || [],
        advanced: data.topics?.advanced || []
      };

      // Calculate total problems by category
      const totalByCategory = {
        fundamental: topicsByCategory.fundamental.reduce((sum, topic) => sum + topic.problemsSolved, 0),
        intermediate: topicsByCategory.intermediate.reduce((sum, topic) => sum + topic.problemsSolved, 0),
        advanced: topicsByCategory.advanced.reduce((sum, topic) => sum + topic.problemsSolved, 0)
      };

      // Process languages data
      const languageStats = data.languages?.map(lang => ({
        name: lang.languageName,
        problemsSolved: lang.problemsSolved,
        percentage: data.problemsSolved > 0 ? ((lang.problemsSolved / data.problemsSolved) * 100).toFixed(1) : 0
      })) || [];

      // Get top topics
      const allTopics = [
        ...topicsByCategory.fundamental,
        ...topicsByCategory.intermediate,
        ...topicsByCategory.advanced
      ].sort((a, b) => b.problemsSolved - a.problemsSolved);

      const topTopics = allTopics.slice(0, 15);

      return {
        username: data.user || username,
        rating: data.rating || 0,
        rank: data.rank || 0, // Use actual ranking number from API
        totalSolved: data.problemsSolved || 0,
        totalProblems: data.totalProblems || 0,
        solved: {
          easy: difficultyBreakdown.easy?.solved || 0,
          medium: difficultyBreakdown.medium?.solved || 0,
          hard: difficultyBreakdown.hard?.solved || 0
        },
        submissions: {
          easy: difficultyBreakdown.easy?.submissions || 0,
          medium: difficultyBreakdown.medium?.submissions || 0,
          hard: difficultyBreakdown.hard?.submissions || 0,
          total: data.submissions?.find(sub => sub.difficulty === 'All')?.submissions || 0
        },
        accuracy: {
          easy: difficultyBreakdown.easy?.accuracy || 0,
          medium: difficultyBreakdown.medium?.accuracy || 0,
          hard: difficultyBreakdown.hard?.accuracy || 0,
          overall: data.problemsSolved > 0 && data.submissions?.find(sub => sub.difficulty === 'All')?.submissions > 0 
            ? ((data.problemsSolved / data.submissions.find(sub => sub.difficulty === 'All').submissions) * 100).toFixed(1) 
            : 0
        },
        streak: data.currentStreak || 0,
        contestsParticipated: data.contestCount || 0,
        lastUpdated: new Date(),
        achievements: this.generateAchievements(data),
        // Comprehensive profile data
        profileData: {
          realName: data.realName || '',
          country: data.country || '',
          company: data.company || '',
          school: data.school || '',
          ranking: data.rank || 0,
          avatar: data.avatar || '',
          totalProblems: data.totalProblems || 0
        },
        // Language statistics
        languages: languageStats,
        // Topic statistics
        topics: {
          byCategory: topicsByCategory,
          totalByCategory: totalByCategory,
          topTopics: topTopics,
          allTopics: allTopics
        },
        // Problem statistics
        problemStats: {
          byDifficulty: {
            easy: difficultyBreakdown.easy || { solved: 0, submissions: 0, accuracy: 0 },
            medium: difficultyBreakdown.medium || { solved: 0, submissions: 0, accuracy: 0 },
            hard: difficultyBreakdown.hard || { solved: 0, submissions: 0, accuracy: 0 }
          },
          byTopics: allTopics,
          byLanguages: languageStats
        },
        // Additional metrics
        metrics: {
          completionRate: data.totalProblems > 0 ? ((data.problemsSolved / data.totalProblems) * 100).toFixed(1) : 0,
          averageAccuracy: data.submissions?.find(sub => sub.difficulty === 'All')?.submissions > 0 
            ? ((data.problemsSolved / data.submissions.find(sub => sub.difficulty === 'All').submissions) * 100).toFixed(1) 
            : 0,
          mostUsedLanguage: languageStats.length > 0 ? languageStats[0] : null,
          strongestTopic: allTopics.length > 0 ? allTopics[0] : null
        }
      };
    } catch (error) {
      console.error('LeetCode service error:', error);
      throw new Error('Failed to fetch LeetCode data');
    }
  }

  generateAchievements(data) {
    const achievements = [];
    
    // Rating-based achievements
    if (data.rating >= 1200) achievements.push('Bronze');
    if (data.rating >= 1400) achievements.push('Silver');
    if (data.rating >= 1600) achievements.push('Gold');
    if (data.rating >= 1900) achievements.push('Platinum');
    if (data.rating >= 2100) achievements.push('Diamond');
    if (data.rating >= 2400) achievements.push('Master');
    
    // Problem-solving achievements
    if (data.totalSolved >= 100) achievements.push('Centurion');
    if (data.totalSolved >= 500) achievements.push('Problem Solver');
    if (data.totalSolved >= 1000) achievements.push('Code Master');
    
    // Streak achievements
    if (data.currentStreak >= 7) achievements.push('Week Warrior');
    if (data.currentStreak >= 30) achievements.push('Monthly Master');
    
    return achievements;
  }

  // Get detailed user profile for the frontend
  async getDetailedProfile(username) {
    try {
      const userData = await this.fetchUserData(username);
      
      return {
        ...userData,
        // Add any additional processing if needed
      };
    } catch (error) {
      console.error('Error getting detailed profile:', error);
      throw error;
    }
  }

  getRankFromRating(rating) {
    if (rating >= 2400) return 'Grandmaster';
    if (rating >= 2100) return 'Master';
    if (rating >= 1900) return 'Expert';
    if (rating >= 1600) return 'Specialist';
    if (rating >= 1400) return 'Advanced';
    if (rating >= 1200) return 'Intermediate';
    if (rating >= 1000) return 'Apprentice';
    return 'Newbie';
  }
}

module.exports = new LeetCodeService();




