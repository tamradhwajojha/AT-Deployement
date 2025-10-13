const axios = require('axios');

class CodeforcesService {
  constructor() {
    this.baseURL = 'https://codeforces.com/api';
    this.rateLimitDelay = 1000; // 1 second between requests
  }

  async fetchUserData(username) {
    try {
      // Get user info
      const userResponse = await axios.get(`${this.baseURL}/user.info`, {
        params: { handles: username }
      });

      if (!userResponse.data.result || userResponse.data.result.length === 0) {
        throw new Error('User not found');
      }

      const user = userResponse.data.result[0];

      // Get user's submissions with pagination
      const submissions = await this.fetchAllSubmissions(username);
      
      // Calculate statistics
      const stats = this.calculateStats(submissions);
      
      // Get recent contests
      const contests = await this.fetchUserContests(username);

      return {
        username: user.handle,
        rating: user.rating || 0,
        rank: user.rank || 'Unrated',
        maxRating: user.maxRating || 0,
        totalSolved: stats.totalSolved,
        solved: stats.solvedByDifficulty,
        streak: stats.currentStreak,
        contestsParticipated: contests.length,
        lastUpdated: new Date(),
        achievements: this.generateAchievements(user, stats),
        // Additional detailed data
        profileData: {
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          country: user.country || '',
          city: user.city || '',
          organization: user.organization || '',
          contribution: user.contribution || 0,
          friendOfCount: user.friendOfCount || 0,
          lastOnlineTimeSeconds: user.lastOnlineTimeSeconds || 0,
          registrationTimeSeconds: user.registrationTimeSeconds || 0
        },
        recentActivity: stats.recentActivity,
        problemStats: stats.problemStats
      };
    } catch (error) {
      console.error('Codeforces service error:', error);
      throw new Error('Failed to fetch Codeforces data');
    }
  }

  async fetchAllSubmissions(username) {
    const allSubmissions = [];
    let from = 1;
    const count = 1000; // Max per request
    
    while (true) {
      try {
        const response = await axios.get(`${this.baseURL}/user.status`, {
          params: { 
            handle: username,
            from,
            count
          }
        });

        const submissions = response.data.result || [];
        if (submissions.length === 0) break;
        
        allSubmissions.push(...submissions);
        from += count;
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));
      } catch (error) {
        console.error('Error fetching submissions:', error);
        break;
      }
    }
    
    return allSubmissions;
  }

  calculateStats(submissions) {
    const solvedProblems = new Set();
    const solvedByDifficulty = { div2: 0, div1: 0, other: 0 };
    const submissionDates = [];
    const recentActivity = [];
    const problemStats = {
      byRating: {},
      byTags: {},
      byVerdict: {}
    };
    
    submissions.forEach(submission => {
      const submissionDate = new Date(submission.creationTimeSeconds * 1000);
      submissionDates.push(submissionDate);
      
      // Track recent activity (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      if (submissionDate >= thirtyDaysAgo) {
        recentActivity.push({
          date: submissionDate.toISOString().split('T')[0],
          verdict: submission.verdict,
          problemName: submission.problem.name,
          rating: submission.problem.rating || 0
        });
      }
      
      // Track verdicts
      problemStats.byVerdict[submission.verdict] = (problemStats.byVerdict[submission.verdict] || 0) + 1;
      
      // Track by tags
      if (submission.problem.tags) {
        submission.problem.tags.forEach(tag => {
          problemStats.byTags[tag] = (problemStats.byTags[tag] || 0) + 1;
        });
      }
      
      // Track by rating
      if (submission.problem.rating) {
        const ratingRange = Math.floor(submission.problem.rating / 100) * 100;
        problemStats.byRating[ratingRange] = (problemStats.byRating[ratingRange] || 0) + 1;
      }
      
      if (submission.verdict === 'OK') {
        const problemId = `${submission.problem.contestId}${submission.problem.index}`;
        solvedProblems.add(problemId);
        
        // Categorize by difficulty
        if (submission.problem.rating) {
          if (submission.problem.rating <= 1600) {
            solvedByDifficulty.div2++;
          } else if (submission.problem.rating <= 2400) {
            solvedByDifficulty.div1++;
          } else {
            solvedByDifficulty.other++;
          }
        }
      }
    });

    return {
      totalSolved: solvedProblems.size,
      solvedByDifficulty,
      currentStreak: this.calculateStreak(submissionDates),
      recentActivity: recentActivity.slice(0, 50), // Last 50 activities
      problemStats
    };
  }

  calculateStreak(submissionDates) {
    if (submissionDates.length === 0) return 0;
    
    // Sort dates in descending order
    const sortedDates = submissionDates.sort((a, b) => b - a);
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sortedDates.length; i++) {
      const submissionDate = new Date(sortedDates[i]);
      submissionDate.setHours(0, 0, 0, 0);
      
      const diffTime = currentDate - submissionDate;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  }

  async fetchUserContests(username) {
    try {
      const response = await axios.get(`${this.baseURL}/user.rating`, {
        params: { handle: username }
      });

      return response.data.result || [];
    } catch (error) {
      console.error('Codeforces contests error:', error);
      return [];
    }
  }

  async fetchUserSubmissions(username, from = 1, count = 1000) {
    try {
      const response = await axios.get(`${this.baseURL}/user.status`, {
        params: { 
          handle: username,
          from,
          count
        }
      });

      return response.data.result || [];
    } catch (error) {
      console.error('Codeforces submissions error:', error);
      return [];
    }
  }

  generateAchievements(user, stats) {
    const achievements = [];
    
    // Rating-based achievements
    if (user.rating >= 1200) achievements.push('Pupil');
    if (user.rating >= 1400) achievements.push('Specialist');
    if (user.rating >= 1600) achievements.push('Expert');
    if (user.rating >= 1900) achievements.push('Candidate Master');
    if (user.rating >= 2100) achievements.push('Master');
    if (user.rating >= 2300) achievements.push('International Master');
    if (user.rating >= 2400) achievements.push('Grandmaster');
    
    // Problem-solving achievements
    if (stats.totalSolved >= 100) achievements.push('Centurion');
    if (stats.totalSolved >= 500) achievements.push('Problem Solver');
    if (stats.totalSolved >= 1000) achievements.push('Code Master');
    
    // Streak achievements
    if (stats.currentStreak >= 7) achievements.push('Week Warrior');
    if (stats.currentStreak >= 30) achievements.push('Monthly Master');
    
    return achievements;
  }

  // Get detailed user profile for the frontend
  async getDetailedProfile(username) {
    try {
      const userData = await this.fetchUserData(username);
      
      // Get additional contest data
      const contests = await this.fetchUserContests(username);
      const recentContests = contests.slice(0, 10); // Last 10 contests
      
      return {
        ...userData,
        contestHistory: recentContests,
        ratingHistory: contests.map(contest => ({
          contestId: contest.contestId,
          contestName: contest.contestName,
          rating: contest.newRating,
          rank: contest.rank,
          date: new Date(contest.ratingUpdateTimeSeconds * 1000)
        }))
      };
    } catch (error) {
      console.error('Error getting detailed profile:', error);
      throw error;
    }
  }
}

module.exports = new CodeforcesService();




