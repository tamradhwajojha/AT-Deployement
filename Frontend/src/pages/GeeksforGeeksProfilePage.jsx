import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/UI/Card';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const GeeksforGeeksProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGFGProfile();
  }, [username]);

  const fetchGFGProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3002/api/platforms/gfg/profile/${username}`);
      const data = await response.json();
      
      if (data.success) {
        setProfileData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch GeeksforGeeks profile');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 5000) return 'text-purple-600';
    if (score >= 2500) return 'text-red-600';
    if (score >= 1000) return 'text-orange-500';
    if (score >= 500) return 'text-yellow-500';
    if (score >= 100) return 'text-green-500';
    return 'text-gray-500';
  };

  const getRankColor = (rank) => {
    if (rank <= 100) return 'text-red-600';
    if (rank <= 500) return 'text-orange-500';
    if (rank <= 1000) return 'text-yellow-500';
    if (rank <= 5000) return 'text-green-500';
    return 'text-gray-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading GeeksforGeeks profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn-primary px-4 py-2"
          >
            Back to Dashboard
          </button>
        </Card>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 mb-4">Profile Not Found</h2>
          <p className="text-gray-600 mb-4">The GeeksforGeeks profile could not be found.</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn-primary px-4 py-2"
          >
            Back to Dashboard
          </button>
        </Card>
      </div>
    );
  }

  // Chart data for problems by difficulty
  const difficultyData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        label: 'Problems Solved',
        data: [
          profileData.solved?.easy || 0,
          profileData.solved?.medium || 0,
          profileData.solved?.hard || 0
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Chart data for coding score by difficulty
  const scoreData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        label: 'Coding Score',
        data: [
          profileData.codingScore?.easy || 0,
          profileData.codingScore?.medium || 0,
          profileData.codingScore?.hard || 0
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Chart data for top topics
  const topicsData = {
    labels: profileData.topics?.topTopics?.slice(0, 10).map(topic => topic.topic) || [],
    datasets: [
      {
        label: 'Problems Solved',
        data: profileData.topics?.topTopics?.slice(0, 10).map(topic => topic.count) || [],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(14, 165, 233, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(168, 85, 247, 0.8)'
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(139, 92, 246)',
          'rgb(236, 72, 153)',
          'rgb(14, 165, 233)',
          'rgb(34, 197, 94)',
          'rgb(251, 146, 60)',
          'rgb(168, 85, 247)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Chart data for score history
  const scoreHistoryData = {
    labels: profileData.scoreHistory?.slice(0, 30).map(entry => 
      new Date(entry.date).toLocaleDateString()
    ) || [],
    datasets: [
      {
        label: 'Coding Score',
        data: profileData.scoreHistory?.slice(0, 30).map(entry => entry.score) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => navigate('/dashboard')}
            className="text-green-600 hover:text-green-800 mb-4"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">GeeksforGeeks Profile</h1>
          <p className="text-gray-600">Detailed analysis of {profileData.username}'s coding activity</p>
        </div>

        {/* Profile Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          {/* Basic Info */}
          <Card className="lg:col-span-2">
            <div className="flex items-center space-x-6">
              {profileData.profilePicture ? (
                <img 
                  src={profileData.profilePicture} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {profileData.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900">{profileData.username}</h2>
                {profileData.fullName && (
                  <p className="text-gray-600">{profileData.fullName}</p>
                )}
                {profileData.institute && (
                  <p className="text-gray-500 text-sm">{profileData.institute}</p>
                )}
                <div className="flex items-center space-x-4 mt-2">
                  <span className={`text-2xl font-bold ${getScoreColor(profileData.codingScore?.total || 0)}`}>
                    {profileData.codingScore?.total || 0}
                  </span>
                  <span className="text-lg font-semibold text-green-600">Coding Score</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Key Stats */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Problems Solved:</span>
                <span className="font-semibold text-green-600">{profileData.totalSolved}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Coding Score:</span>
                <span className="font-semibold text-blue-600">{profileData.codingScore?.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Accuracy:</span>
                <span className="font-semibold text-purple-600">{profileData.submissions?.accuracy || 0}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Overall Rank:</span>
                <span className={`font-semibold ${getRankColor(profileData.ranking?.overall || 0)}`}>
                  #{profileData.ranking?.overall?.toLocaleString() || 'N/A'}
                </span>
              </div>
            </div>
          </Card>

          {/* Streak Stats */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Streak Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Streak:</span>
                <span className="font-semibold text-orange-600">{profileData.streak?.current || 0} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Longest Streak:</span>
                <span className="font-semibold text-red-600">{profileData.streak?.longest || 0} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Institute Rank:</span>
                <span className="font-semibold text-blue-600">
                  #{profileData.ranking?.institute?.toLocaleString() || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Country Rank:</span>
                <span className="font-semibold text-green-600">
                  #{profileData.ranking?.country?.toLocaleString() || 'N/A'}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Comprehensive Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Problems by Difficulty */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Problems by Difficulty</h3>
            <Doughnut data={difficultyData} options={chartOptions} />
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{profileData.solved?.easy || 0}</div>
                <div className="text-sm text-gray-600">Easy</div>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{profileData.solved?.medium || 0}</div>
                <div className="text-sm text-gray-600">Medium</div>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{profileData.solved?.hard || 0}</div>
                <div className="text-sm text-gray-600">Hard</div>
              </div>
            </div>
          </Card>

          {/* Coding Score by Difficulty */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Coding Score by Difficulty</h3>
            <Bar data={scoreData} options={chartOptions} />
            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="font-medium">Easy Score:</span>
                <span className="font-semibold text-green-600">{profileData.codingScore?.easy || 0}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="font-medium">Medium Score:</span>
                <span className="font-semibold text-yellow-600">{profileData.codingScore?.medium || 0}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="font-medium">Hard Score:</span>
                <span className="font-semibold text-red-600">{profileData.codingScore?.hard || 0}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Topic Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Topics */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Problem Topics</h3>
            <Bar data={topicsData} options={chartOptions} />
            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
              {profileData.topics?.topTopics?.slice(0, 10).map((topic, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="font-medium text-sm">{topic.topic}</span>
                  <span className="text-sm font-semibold text-green-600">{topic.count}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Score History */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Score History</h3>
            <Line data={scoreHistoryData} options={chartOptions} />
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Score progression over time
              </p>
            </div>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Key Insights */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
            <div className="space-y-4">
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm font-medium text-green-800">Most Solved Topic</div>
                <div className="text-lg font-bold text-green-600">
                  {profileData.metrics?.mostSolvedTopic || 'N/A'}
                </div>
                <div className="text-sm text-green-600">
                  {profileData.metrics?.mostSolvedTopicCount || 0} problems
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm font-medium text-blue-800">Average Score per Problem</div>
                <div className="text-lg font-bold text-blue-600">
                  {profileData.metrics?.averageScore || 0}
                </div>
                <div className="text-sm text-blue-600">
                  Points per problem solved
                </div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="text-sm font-medium text-purple-800">Difficulty Distribution</div>
                <div className="text-sm text-purple-600">
                  Easy: {profileData.metrics?.difficultyDistribution?.easy || 0}% | 
                  Medium: {profileData.metrics?.difficultyDistribution?.medium || 0}% | 
                  Hard: {profileData.metrics?.difficultyDistribution?.hard || 0}%
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {profileData.recentActivity?.slice(0, 15).map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {activity.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        activity.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                        activity.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {activity.difficulty}
                      </span>
                      <span className="text-xs text-gray-500">{activity.topic}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(activity.solvedDate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Badges and Achievements */}
        {profileData.badges?.length > 0 && (
          <Card className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Badges & Achievements</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {profileData.badges.map((badge, index) => (
                <div key={index} className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                  <div className="text-2xl mb-2">🏆</div>
                  <p className="text-sm font-medium text-gray-900">{badge.name}</p>
                  <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Achievements */}
        {profileData.achievements?.length > 0 && (
          <Card className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {profileData.achievements.map((achievement, index) => (
                <div key={index} className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                  <div className="text-2xl mb-2">🎯</div>
                  <p className="text-sm font-medium text-gray-900">{achievement}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default GeeksforGeeksProfilePage;
