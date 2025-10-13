const Achievement = require('../models/Achievement');

const achievements = [
  // LeetCode Achievements
  {
    name: "First Problem",
    description: "Solved your first problem on LeetCode",
    icon: "fas fa-play",
    color: "#22c55e",
    platform: "leetcode",
    criteria: {
      type: "problems_solved",
      value: 1,
      difficulty: "any"
    },
    rarity: "common",
    points: 10
  },
  {
    name: "100 Problems Club",
    description: "Solved 100 problems on LeetCode",
    icon: "fas fa-trophy",
    color: "#FFD700",
    platform: "leetcode",
    criteria: {
      type: "problems_solved",
      value: 100,
      difficulty: "any"
    },
    rarity: "uncommon",
    points: 50
  },
  {
    name: "500 Medium Problems",
    description: "Solved 500 medium problems on LeetCode",
    icon: "fas fa-medal",
    color: "#FFD700",
    platform: "leetcode",
    criteria: {
      type: "problems_solved",
      value: 500,
      difficulty: "medium"
    },
    rarity: "rare",
    points: 100
  },
  {
    name: "Expert Rank",
    description: "Achieved Expert rank on LeetCode",
    icon: "fas fa-star",
    color: "#8B5CF6",
    platform: "leetcode",
    criteria: {
      type: "rating",
      value: 1900,
      difficulty: "any"
    },
    rarity: "epic",
    points: 200
  },

  // Codeforces Achievements
  {
    name: "Newbie Conqueror",
    description: "Solved your first problem on Codeforces",
    icon: "fas fa-fist-raised",
    color: "#22C55E",
    platform: "codeforces",
    criteria: {
      type: "problems_solved",
      value: 1,
      difficulty: "any"
    },
    rarity: "common",
    points: 10
  },
  {
    name: "Specialist Rank",
    description: "Achieved Specialist rank on Codeforces",
    icon: "fas fa-award",
    color: "#3B82F6",
    platform: "codeforces",
    criteria: {
      type: "rating",
      value: 1600,
      difficulty: "any"
    },
    rarity: "uncommon",
    points: 75
  },
  {
    name: "Contest Master",
    description: "Participated in 10 contests on Codeforces",
    icon: "fas fa-crown",
    color: "#8B5CF6",
    platform: "codeforces",
    criteria: {
      type: "contests",
      value: 10,
      difficulty: "any"
    },
    rarity: "rare",
    points: 150
  },

  // GeeksforGeeks Achievements
  {
    name: "Data Structures Expert",
    description: "Solved 50 problems on GeeksforGeeks",
    icon: "fas fa-sitemap",
    color: "#C0C0C0",
    platform: "gfg",
    criteria: {
      type: "problems_solved",
      value: 50,
      difficulty: "any"
    },
    rarity: "uncommon",
    points: 40
  },
  {
    name: "Top Contributor",
    description: "Solved 200 problems on GeeksforGeeks",
    icon: "fas fa-user-tie",
    color: "#CD7F32",
    platform: "gfg",
    criteria: {
      type: "problems_solved",
      value: 200,
      difficulty: "any"
    },
    rarity: "rare",
    points: 80
  },

  // CodeChef Achievements
  {
    name: "Star Performer",
    description: "Solved 100 problems on CodeChef",
    icon: "fas fa-star-half-alt",
    color: "#CD7F32",
    platform: "codechef",
    criteria: {
      type: "problems_solved",
      value: 100,
      difficulty: "any"
    },
    rarity: "uncommon",
    points: 60
  },
  {
    name: "Long Challenge Winner",
    description: "Participated in 5 long challenges on CodeChef",
    icon: "fas fa-trophy",
    color: "#FFD700",
    platform: "codechef",
    criteria: {
      type: "contests",
      value: 5,
      difficulty: "any"
    },
    rarity: "rare",
    points: 120
  },

  // Global Achievements
  {
    name: "First 100 Problems",
    description: "Solved 100 problems across all platforms",
    icon: "fas fa-trophy",
    color: "#FFD700",
    platform: "global",
    criteria: {
      type: "problems_solved",
      value: 100,
      difficulty: "any"
    },
    rarity: "uncommon",
    points: 100
  },
  {
    name: "Year-Long Streak",
    description: "Maintained a coding streak for 365 consecutive days",
    icon: "fas fa-fire",
    color: "#EF4444",
    platform: "global",
    criteria: {
      type: "streak",
      value: 365,
      difficulty: "any"
    },
    rarity: "legendary",
    points: 500
  },
  {
    name: "Algorithm Ace",
    description: "Solved 1000 problems across all platforms",
    icon: "fas fa-brain",
    color: "#8B5CF6",
    platform: "global",
    criteria: {
      type: "problems_solved",
      value: 1000,
      difficulty: "any"
    },
    rarity: "epic",
    points: 300
  },
  {
    name: "Community Contributor",
    description: "Active on all four platforms",
    icon: "fas fa-users",
    color: "#3B82F6",
    platform: "global",
    criteria: {
      type: "problems_solved",
      value: 1,
      difficulty: "any"
    },
    rarity: "common",
    points: 25
  }
];

const seedAchievements = async () => {
  try {
    await Achievement.deleteMany({});
    await Achievement.insertMany(achievements);
    console.log('✅ Achievements seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding achievements:', error);
  }
};

module.exports = seedAchievements;







