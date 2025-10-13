const axios = require('axios');

class CodeChefService {
  constructor() {
    this.baseURL = 'https://cp-rating-api.vercel.app';
    this.rateLimitDelay = 1000; // 1 second between requests
  }

  async fetchUserData(username) {
    try {
      console.log(`Fetching CodeChef data for username: ${username}`);
      
      const response = await axios.get(`${this.baseURL}/codechef/${username}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.data || response.data.error) {
        throw new Error('User not found on CodeChef');
      }

      console.log('CodeChef API Response received successfully');
      const data = response.data;
      
      // Extract basic info
      const rating = parseInt(data.rating) || 0;
      const stars = data.stars || 0;
      const globalRank = data.globalRank || 0;
      const countryRank = data.countryRank || 0;
      const country = data.country || '';
      const participation = data.participation || 0;
      const contests = data.contests || [];
      
      // Calculate solved problems (estimated based on rating and stars)
      const totalSolved = this.estimateProblemsSolved(rating, stars);
      
      // CodeChef difficulty breakdown (estimated)
      const solved = {
        easy: Math.floor(totalSolved * 0.5),
        medium: Math.floor(totalSolved * 0.3),
        hard: Math.floor(totalSolved * 0.2)
      };
      
      console.log('Processed data:', {
        username: data.username,
        rating,
        stars,
        totalSolved,
        globalRank,
        countryRank
      });

      return {
        username: data.username || username,
        rating,
        stars,
        rank: this.getRankFromStars(stars),
        totalSolved,
        solved,
        streak: 0, // CodeChef doesn't provide streak in API
        contestsParticipated: contests.length,
        participation,
        globalRank,
        countryRank,
        country,
        lastUpdated: new Date(),
        achievements: this.generateAchievements(rating, stars, totalSolved),
        profileData: {
          country,
          globalRank,
          countryRank,
          participation,
          contests: contests.slice(0, 10) // Last 10 contests
        }
      };
    } catch (error) {
      console.error('CodeChef service error:', error.message);
      throw new Error('Failed to fetch CodeChef data: ' + error.message);
    }
  }

  estimateProblemsSolved(rating, stars) {
    // Estimate based on rating and stars
    if (rating >= 3000) return Math.floor(rating / 10) + 500;
    if (rating >= 2500) return Math.floor(rating / 8) + 300;
    if (rating >= 2000) return Math.floor(rating / 6) + 200;
    if (rating >= 1500) return Math.floor(rating / 4) + 100;
    if (rating >= 1000) return Math.floor(rating / 3) + 50;
    return Math.floor(rating / 2) + 20;
  }

  getRankFromStars(stars) {
    if (stars >= 7) return '7 Star';
    if (stars >= 6) return '6 Star';
    if (stars >= 5) return '5 Star';
    if (stars >= 4) return '4 Star';
    if (stars >= 3) return '3 Star';
    if (stars >= 2) return '2 Star';
    if (stars >= 1) return '1 Star';
    return 'Unrated';
  }

  generateAchievements(rating, stars, totalSolved) {
    const achievements = [];
    
    // Star-based achievements
    if (stars >= 1) achievements.push('1 Star Coder');
    if (stars >= 2) achievements.push('2 Star Coder');
    if (stars >= 3) achievements.push('3 Star Coder');
    if (stars >= 4) achievements.push('4 Star Coder');
    if (stars >= 5) achievements.push('5 Star Coder');
    if (stars >= 6) achievements.push('6 Star Coder');
    if (stars >= 7) achievements.push('7 Star Coder');
    
    // Rating-based achievements
    if (rating >= 1000) achievements.push('Rising Coder');
    if (rating >= 1500) achievements.push('Skilled Coder');
    if (rating >= 2000) achievements.push('Expert Coder');
    if (rating >= 2500) achievements.push('Master Coder');
    if (rating >= 3000) achievements.push('Grandmaster');
    
    // Problem-solving achievements
    if (totalSolved >= 50) achievements.push('Problem Solver');
    if (totalSolved >= 100) achievements.push('Centurion');
    if (totalSolved >= 250) achievements.push('Code Master');
    if (totalSolved >= 500) achievements.push('Algorithm Expert');
    
    return achievements;
  }

  async fetchUserContests(username) {
    try {
      const contestsURL = `${this.baseURL}/users/${username}/contests`;
      
      const response = await axios.get(contestsURL, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const contests = [];

      $('.contest-table tbody tr').each((index, element) => {
        const contest = $(element);
        const name = contest.find('td').eq(0).text().trim();
        const rank = contest.find('td').eq(1).text().trim();
        const rating = contest.find('td').eq(2).text().trim();
        
        if (name) {
          contests.push({
            name,
            rank,
            rating
          });
        }
      });

      return contests;
    } catch (error) {
      console.error('CodeChef contests error:', error);
      return [];
    }
  }

  async getDetailedProfile(username) {
    try {
      const userData = await this.fetchUserData(username);
      
      // Get additional contest data from the API
      const response = await axios.get(`${this.baseURL}/codechef/${username}`);
      const data = response.data;
      
      return {
        ...userData,
        contestHistory: (data.contests || []).slice(0, 10).map(contest => ({
          name: contest.name || 'Contest',
          rank: contest.rank || 0,
          rating: contest.rating || 0,
          date: contest.date || new Date()
        })),
        ratingHistory: (data.contests || []).map(contest => ({
          contestName: contest.name || 'Contest',
          rating: contest.rating || 0,
          rank: contest.rank || 0,
          date: contest.date || new Date()
        }))
      };
    } catch (error) {
      console.error('Error getting detailed CodeChef profile:', error);
      throw error;
    }
  }
}

module.exports = new CodeChefService();






