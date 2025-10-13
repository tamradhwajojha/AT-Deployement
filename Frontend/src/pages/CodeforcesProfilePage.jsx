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

const CodeforcesProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCodeforcesProfile();
  }, [username]);

  const fetchCodeforcesProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3002/api/platforms/codeforces/profile/${username}`);
      const data = await response.json();
      
      if (data.success) {
        setProfileData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch Codeforces profile');
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 2400) return 'text-red-600';
    if (rating >= 2100) return 'text-red-500';
    if (rating >= 1900) return 'text-orange-500';
    if (rating >= 1600) return 'text-yellow-500';
    if (rating >= 1400) return 'text-green-500';
    if (rating >= 1200) return 'text-blue-500';
    return 'text-gray-500';
  };

  const getRankColor = (rank) => {
    if (rank.includes('Grandmaster')) return 'text-red-600';
    if (rank.includes('Master')) return 'text-orange-500';
    if (rank.includes('Expert')) return 'text-blue-500';
    if (rank.includes('Specialist')) return 'text-green-500';
    if (rank.includes('Pupil')) return 'text-gray-500';
    return 'text-gray-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Codeforces profile...</p>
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
          <p className="text-gray-600 mb-4">The Codeforces profile could not be found.</p>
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

  // Chart data for rating history
  const ratingHistoryData = {
    labels: profileData.ratingHistory?.slice(-10).map(contest => 
      new Date(contest.date).toLocaleDateString()
    ) || [],
    datasets: [
      {
        label: 'Rating',
        data: profileData.ratingHistory?.slice(-10).map(contest => contest.rating) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.1
      }
    ]
  };

  // Chart data for problems by difficulty
  const difficultyData = {
    labels: ['Div 2', 'Div 1', 'Other'],
    datasets: [
      {
        data: [
          profileData.solved?.div2 || 0,
          profileData.solved?.div1 || 0,
          profileData.solved?.other || 0
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(168, 85, 247, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(59, 130, 246)',
          'rgb(168, 85, 247)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Chart data for verdicts
  const verdictData = {
    labels: Object.keys(profileData.problemStats?.byVerdict || {}),
    datasets: [
      {
        label: 'Submissions',
        data: Object.values(profileData.problemStats?.byVerdict || {}),
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(156, 163, 175, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(239, 68, 68)',
          'rgb(245, 158, 11)',
          'rgb(156, 163, 175)'
        ],
        borderWidth: 2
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg mr-4">
                {profileData.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  {profileData.username}
                </h1>
                <p className="text-xl text-gray-600">Codeforces Profile Analysis</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Progress Overview */}
          <div className="lg:col-span-1 space-y-6">
            {/* Overall Progress */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <div className="text-center">
                <div className="relative w-48 h-48 mx-auto mb-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#dbeafe"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#3b82f6"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - (profileData.rating || 0) / 3000)}`}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-4xl font-bold text-gray-800">
                      {profileData.rating || 0}
                    </div>
                    <div className="text-lg text-gray-500">
                      Rating
                    </div>
                    <div className="flex items-center text-blue-600 mt-2">
                      <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {profileData.rank || 'Unrated'}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-600">Problems Solved</span>
                    <span className="font-semibold text-blue-600">{profileData.totalSolved || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-600">Current Streak</span>
                    <span className="font-semibold text-blue-600">{profileData.streak || 0} days</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-600">Contests</span>
                    <span className="font-semibold text-blue-600">{profileData.contestsParticipated || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-600">Max Rating</span>
                    <span className="font-semibold text-blue-600">{profileData.maxRating || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Difficulty Breakdown */}
            <div className="space-y-4">
              {/* Div 2 Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Div 2</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.div2 || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      problems
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${Math.min(((profileData.solved?.div2 || 0) / 100) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.div2 || 0) / 100) * 100)}% of target
                </div>
              </div>

              {/* Div 1 Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Div 1</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.div1 || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      problems
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${Math.min(((profileData.solved?.div1 || 0) / 50) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.div1 || 0) / 50) * 100)}% of target
                </div>
              </div>

              {/* Other Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Other</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.other || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      problems
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${Math.min(((profileData.solved?.other || 0) / 30) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.other || 0) / 30) * 100)}% of target
              </div>
              </div>
            </div>
        </div>

          {/* Right Column - Charts and Analytics */}
          <div className="lg:col-span-2 space-y-8">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Rating History - Enhanced */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Rating History</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Progress
                  </div>
                </div>
                <div className="h-64">
            <Line data={ratingHistoryData} options={chartOptions} />
                </div>
                
                {/* Rating Stats Summary */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">{profileData.rating || 0}</div>
                      <div className="text-xs text-blue-800">Current Rating</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">{profileData.maxRating || 0}</div>
                      <div className="text-xs text-green-800">Max Rating</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {profileData.ratingHistory?.length || 0}
                      </div>
                      <div className="text-xs text-purple-800">Contests</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Problems by Difficulty - Enhanced */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Problems by Difficulty</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                    Distribution
                  </div>
                </div>
                <div className="h-64">
            <Doughnut data={difficultyData} options={chartOptions} />
                </div>
                
                {/* Difficulty Stats */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <span className="font-medium text-gray-700">Div 2</span>
                      </div>
                      <span className="font-semibold text-green-600">{profileData.solved?.div2 || 0}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                        <span className="font-medium text-gray-700">Div 1</span>
                      </div>
                      <span className="font-semibold text-blue-600">{profileData.solved?.div1 || 0}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                        <span className="font-medium text-gray-700">Other</span>
                      </div>
                      <span className="font-semibold text-purple-600">{profileData.solved?.other || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity - Enhanced */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Recent Activity</h3>
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  Activity
                </div>
        </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
                {profileData.recentActivity?.slice(0, 15).map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl hover:shadow-md transition-all duration-300">
                  <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-lg mr-2">
                          {activity.verdict === 'OK' ? '✅' : '❌'}
                        </span>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {activity.problemName}
                    </p>
                      </div>
                    <p className="text-xs text-gray-500">{activity.date}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      activity.verdict === 'OK' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {activity.verdict}
                    </span>
                    {activity.rating > 0 && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {activity.rating}
                        </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
              
              {/* Activity Summary */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">
                      {profileData.recentActivity?.filter(a => a.verdict === 'OK').length || 0}
                    </div>
                    <div className="text-xs text-green-800">Recent Solved</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">
                      {profileData.recentActivity?.length || 0}
                    </div>
                    <div className="text-xs text-blue-800">Total Activity</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verdict Distribution - Enhanced */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Submission Verdicts</h3>
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Analysis
                </div>
              </div>
              
              <div className="h-64 mb-6">
            <Bar data={verdictData} options={chartOptions} />
        </div>

              {/* Verdict Stats */}
              <div className="space-y-3">
                {Object.entries(profileData.problemStats?.byVerdict || {}).map(([verdict, count], index) => {
                  const colors = ['bg-green-50', 'bg-red-50', 'bg-yellow-50', 'bg-gray-50'];
                  const textColors = ['text-green-600', 'text-red-600', 'text-yellow-600', 'text-gray-600'];
                  const icons = ['✅', '❌', '⚠️', '❓'];
                  
                  return (
                    <div key={index} className={`flex items-center justify-between p-3 ${colors[index]} rounded-lg`}>
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{icons[index]}</span>
                        <span className="font-medium text-gray-700">{verdict}</span>
                      </div>
                      <span className={`font-semibold ${textColors[index]}`}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Achievements - Enhanced */}
        {profileData.achievements?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Achievements</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Badges
                  </div>
                </div>
                
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {profileData.achievements.map((achievement, index) => {
                    const trophyIcons = ['🏆', '🥇', '🥈', '🥉', '🎖️', '🏅', '⭐', '💎'];
                    return (
                      <div key={index} className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border border-yellow-200 hover:shadow-md transition-all duration-300">
                        <div className="text-3xl mb-2">{trophyIcons[index % trophyIcons.length]}</div>
                  <p className="text-sm font-medium text-gray-900">{achievement}</p>
                      </div>
                    );
                  })}
                </div>
            </div>
        )}

            {/* Contest History - Enhanced */}
        {profileData.contestHistory?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Recent Contests</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    History
                  </div>
                </div>
                
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-blue-50 to-purple-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating Change
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {profileData.contestHistory.slice(0, 10).map((contest, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            <div className="flex items-center">
                              <span className="text-lg mr-2">🏆</span>
                        {contest.contestName}
                            </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        {contest.rank}
                            </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                          contest.newRating > contest.oldRating 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                        }`}>
                          {contest.newRating > contest.oldRating ? '+' : ''}
                          {contest.newRating - contest.oldRating}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(contest.ratingUpdateTimeSeconds * 1000).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
                
                {/* Contest Summary */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">{profileData.contestHistory?.length || 0}</div>
                      <div className="text-xs text-blue-800">Total Contests</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">
                        {profileData.contestHistory?.filter(c => c.newRating > c.oldRating).length || 0}
                      </div>
                      <div className="text-xs text-green-800">Rating Gains</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {Math.round(profileData.contestHistory?.reduce((sum, c) => sum + (c.newRating - c.oldRating), 0) / (profileData.contestHistory?.length || 1)) || 0}
                      </div>
                      <div className="text-xs text-purple-800">Avg. Change</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeforcesProfilePage;
