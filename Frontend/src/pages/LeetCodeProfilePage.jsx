import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_CONFIG } from '../config/api';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

const LeetCodeProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chart data preparation
  const getDifficultyChartData = () => ({
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [{
      data: [
        profileData?.solved?.easy || 0,
        profileData?.solved?.medium || 0,
        profileData?.solved?.hard || 0
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',
        'rgba(234, 179, 8, 0.8)',
        'rgba(239, 68, 68, 0.8)'
      ],
      borderColor: [
        'rgba(34, 197, 94, 1)',
        'rgba(234, 179, 8, 1)',
        'rgba(239, 68, 68, 1)'
      ],
      borderWidth: 2,
      hoverOffset: 4
    }]
  });

  const getLanguageChartData = () => ({
    labels: profileData?.languages?.slice(0, 5).map(lang => lang.name) || [],
    datasets: [{
      data: profileData?.languages?.slice(0, 5).map(lang => lang.problemsSolved) || [],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(139, 92, 246, 0.8)'
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
        'rgba(139, 92, 246, 1)'
      ],
      borderWidth: 2
    }]
  });

  const getTopicChartData = () => ({
    labels: profileData?.topics?.topTopics?.slice(0, 6).map(topic => topic.tagName) || [],
    datasets: [{
      label: 'Problems Solved',
      data: profileData?.topics?.topTopics?.slice(0, 6).map(topic => topic.problemsSolved) || [],
      backgroundColor: 'rgba(249, 115, 22, 0.8)',
      borderColor: 'rgba(249, 115, 22, 1)',
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }]
  });

  const getCategoryChartData = () => ({
    labels: ['Fundamental', 'Intermediate', 'Advanced'],
    datasets: [{
      data: [
        profileData?.topics?.totalByCategory?.fundamental || 0,
        profileData?.topics?.totalByCategory?.intermediate || 0,
        profileData?.topics?.totalByCategory?.advanced || 0
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',
        'rgba(234, 179, 8, 0.8)',
        'rgba(239, 68, 68, 0.8)'
      ],
      borderColor: [
        'rgba(34, 197, 94, 1)',
        'rgba(234, 179, 8, 1)',
        'rgba(239, 68, 68, 1)'
      ],
      borderWidth: 2
    }]
  });

  const getProgressChartData = () => {
    const total = profileData?.totalProblems || 1;
    const solved = profileData?.totalSolved || 0;
    return {
      labels: ['Solved', 'Remaining'],
      datasets: [{
        data: [solved, total - solved],
        backgroundColor: [
          'rgba(249, 115, 22, 0.8)',
          'rgba(156, 163, 175, 0.8)'
        ],
        borderColor: [
          'rgba(249, 115, 22, 1)',
          'rgba(156, 163, 175, 1)'
        ],
        borderWidth: 2
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(249, 115, 22, 1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 2000
    }
  };

  const barChartOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          color: '#6b7280'
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#6b7280'
        }
      }
    }
  };

  console.log('LeetCode Profile Page - Username:', username);
  console.log('Loading state:', loading);
  console.log('Error state:', error);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        console.log('Fetching profile data for:', username);
        setLoading(true);
        const response = await fetch(`${API_CONFIG.BASE_URL}/platforms/leetcode/profile/${username}`);
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error('Failed to fetch profile data');
        }
        
        const data = await response.json();
        console.log('LeetCode API Response:', data);
        
        if (data.success) {
          setProfileData(data.data);
        } else {
          throw new Error(data.message || 'Failed to fetch profile data');
        }
      } catch (err) {
        console.error('Error fetching LeetCode profile:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchProfileData();
    }
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading LeetCode profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No profile data found</h2>
          <p className="text-gray-600 mb-4">Unable to load LeetCode profile for {username}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  console.log('Rendering LeetCode profile page for:', username);
  console.log('Profile data:', profileData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <div className="container mx-auto px-2 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-orange-600 hover:text-orange-800 mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              {profileData.profileData?.avatar && (
                <img 
                  src={profileData.profileData.avatar} 
                  alt={profileData.username}
                  className="w-20 h-20 rounded-full border-4 border-orange-200 shadow-lg mr-4"
                />
              )}
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  {profileData.username}
                </h1>
                <p className="text-xl text-gray-600">LeetCode Profile Analysis</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Column - Progress Overview */}
          <div className="xl:col-span-1 space-y-6">
            {/* Overall Progress */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-orange-100">
              <div className="text-center">
                <div className="relative w-48 h-48 mx-auto mb-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#fed7aa"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#f97316"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - (profileData.totalSolved || 0) / (profileData.totalProblems || 1))}`}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-4xl font-bold text-gray-800">
                      {profileData.totalSolved || 0}
                    </div>
                    <div className="text-lg text-gray-500">
                      /{profileData.totalProblems || 0}
                    </div>
                    <div className="flex items-center text-orange-600 mt-2">
                      <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Solved
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-600">Global Ranking</span>
                    <span className="font-semibold text-orange-600">#{profileData.rank || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-600">Completion Rate</span>
                    <span className="font-semibold text-orange-600">{profileData.metrics?.completionRate || '0'}%</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-600">Average Accuracy</span>
                    <span className="font-semibold text-orange-600">{profileData.metrics?.averageAccuracy || '0'}%</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-600">Current Streak</span>
                    <span className="font-semibold text-orange-600">{profileData.streak || 0} days</span>
                  </div>
                </div>

                {/* Enhanced Progress Insights */}
                <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Progress Insights
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Problems Remaining</span>
                      <span className="font-medium text-orange-600">
                        {(profileData.totalProblems || 0) - (profileData.totalSolved || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Daily Goal (5 problems)</span>
                      <span className="font-medium text-green-600">
                        {Math.ceil(((profileData.totalProblems || 0) - (profileData.totalSolved || 0)) / 5)} days
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Estimated Completion</span>
                      <span className="font-medium text-blue-600">
                        {Math.ceil(((profileData.totalProblems || 0) - (profileData.totalSolved || 0)) / 5)} days
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive Progress Chart */}
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3 text-center">Overall Progress</h4>
                  <div className="h-48">
                    <Doughnut 
                      data={getProgressChartData()} 
                      options={chartOptions}
                    />
                  </div>
                </div>

                {/* Motivational Quote */}
                <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-l-4 border-green-400">
                  <p className="text-sm text-gray-700 italic">
                    "Every problem solved is a step closer to mastery! 🚀"
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats Sidebar */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg">
                  <span className="text-sm text-gray-600">Today's Goal</span>
                  <span className="text-sm font-semibold text-blue-600">5/5</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-green-50 rounded-lg">
                  <span className="text-sm text-gray-600">This Week</span>
                  <span className="text-sm font-semibold text-green-600">23</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-purple-50 rounded-lg">
                  <span className="text-sm text-gray-600">This Month</span>
                  <span className="text-sm font-semibold text-purple-600">89</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-orange-50 rounded-lg">
                  <span className="text-sm text-gray-600">Best Streak</span>
                  <span className="text-sm font-semibold text-orange-600">45 days</span>
                </div>
              </div>
            </div>

            {/* Recent Achievements */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Recent Achievements
              </h3>
              <div className="space-y-3">
                <div className="flex items-center p-2 bg-yellow-50 rounded-lg">
                  <span className="text-yellow-600 mr-2">🏆</span>
                  <span className="text-sm text-gray-700">Solved 1000+ problems</span>
                </div>
                <div className="flex items-center p-2 bg-red-50 rounded-lg">
                  <span className="text-red-600 mr-2">🔥</span>
                  <span className="text-sm text-gray-700">Hard problem master</span>
                </div>
                <div className="flex items-center p-2 bg-blue-50 rounded-lg">
                  <span className="text-blue-600 mr-2">🌐</span>
                  <span className="text-sm text-gray-700">Multi-language expert</span>
                </div>
                <div className="flex items-center p-2 bg-green-50 rounded-lg">
                  <span className="text-green-600 mr-2">⚡</span>
                  <span className="text-sm text-gray-700">Consistent coder</span>
                </div>
              </div>
            </div>

            {/* Learning Path */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Learning Path
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                  <span className="text-sm text-gray-700">Arrays & Strings</span>
                  <span className="text-sm font-semibold text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                  <span className="text-sm text-gray-700">Linked Lists</span>
                  <span className="text-sm font-semibold text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-lg">
                  <span className="text-sm text-gray-700">Dynamic Programming</span>
                  <span className="text-sm font-semibold text-yellow-600">In Progress</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">Graph Algorithms</span>
                  <span className="text-sm font-semibold text-gray-600">Next</span>
                </div>
              </div>
            </div>

            {/* Performance Insights */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                Performance Insights
              </h3>
              <div className="space-y-4">
                <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Accuracy Rate</span>
                    <span className="text-sm font-bold text-blue-600">87%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '87%' }}></div>
                  </div>
                </div>
                
                <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Speed Score</span>
                    <span className="text-sm font-bold text-green-600">92%</span>
                  </div>
                  <div className="w-full bg-green-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>
                
                <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Consistency</span>
                    <span className="text-sm font-bold text-purple-600">78%</span>
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Difficulty Breakdown */}
            <div className="space-y-4">
              {/* Easy Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Easy</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.easy || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      /{Math.floor((profileData.totalProblems || 0) * 0.4)}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${((profileData.solved?.easy || 0) / Math.floor((profileData.totalProblems || 0) * 0.4)) * 100}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.easy || 0) / Math.floor((profileData.totalProblems || 0) * 0.4)) * 100)}% Complete
                </div>
              </div>

              {/* Medium Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-yellow-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Medium</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.medium || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      /{Math.floor((profileData.totalProblems || 0) * 0.4)}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${((profileData.solved?.medium || 0) / Math.floor((profileData.totalProblems || 0) * 0.4)) * 100}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.medium || 0) / Math.floor((profileData.totalProblems || 0) * 0.4)) * 100)}% Complete
                </div>
              </div>

              {/* Hard Card */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-red-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-gray-800">Hard</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">
                      {profileData.solved?.hard || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      /{Math.floor((profileData.totalProblems || 0) * 0.2)}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${((profileData.solved?.hard || 0) / Math.floor((profileData.totalProblems || 0) * 0.2)) * 100}%` 
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {Math.round(((profileData.solved?.hard || 0) / Math.floor((profileData.totalProblems || 0) * 0.2)) * 100)}% Complete
                </div>

                {/* Enhanced Hard Card Content */}
                <div className="mt-4 p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Expert Level</span>
                    <span className="font-medium text-red-600">
                      {Math.round(((profileData.solved?.hard || 0) / Math.floor((profileData.totalProblems || 0) * 0.2)) * 100)}%
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {((profileData.solved?.hard || 0) / Math.floor((profileData.totalProblems || 0) * 0.2)) * 100 > 50 ? 
                      "🔥 You're crushing the hard problems!" : 
                      "💪 Keep pushing through the challenges!"
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Charts and Analytics */}
          <div className="xl:col-span-3 space-y-8">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Problems by Difficulty */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  Problems by Difficulty
                </h3>
                
                <div className="space-y-4">
                  {/* Easy Problems */}
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                        <span className="font-semibold text-green-800">Easy Problems</span>
                      </div>
                      <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">{profileData.solved?.easy || 0}</div>
                        <div className="text-sm text-green-600">solved</div>
                      </div>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.solved?.easy || 0) / Math.max(profileData.solved?.easy || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-green-700 mt-1">
                      {profileData.solved?.easy > 100 ? "🌟 Excellent foundation!" : "📚 Building strong basics!"}
                    </div>
                  </div>

                  {/* Medium Problems */}
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                        <span className="font-semibold text-yellow-800">Medium Problems</span>
                  </div>
                      <div className="text-right">
                    <div className="text-2xl font-bold text-yellow-600">{profileData.solved?.medium || 0}</div>
                        <div className="text-sm text-yellow-600">solved</div>
                      </div>
                    </div>
                    <div className="w-full bg-yellow-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.solved?.medium || 0) / Math.max(profileData.solved?.medium || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-yellow-700 mt-1">
                      {profileData.solved?.medium > 200 ? "🚀 Advanced problem solver!" : "⚡ Growing your skills!"}
                    </div>
                  </div>

                  {/* Hard Problems */}
                  <div className="p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl border border-red-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                        <span className="font-semibold text-red-800">Hard Problems</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-red-600">{profileData.solved?.hard || 0}</div>
                        <div className="text-sm text-red-600">solved</div>
                      </div>
                    </div>
                    <div className="w-full bg-red-200 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.solved?.hard || 0) / Math.max(profileData.solved?.hard || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-red-700 mt-1">
                      {profileData.solved?.hard > 50 ? "🏆 Expert level achieved!" : "💪 Mastering the toughest challenges!"}
                    </div>
                  </div>
                  </div>

                {/* Interactive Difficulty Chart */}
                <div className="mt-4 p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3 text-center">Difficulty Distribution</h4>
                  <div className="h-64">
                    <Doughnut 
                      data={getDifficultyChartData()} 
                      options={chartOptions}
                    />
                  </div>
                  </div>

                {/* Difficulty Summary */}
                <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-800">
                      Total: {profileData.totalSolved || 0} Problems Solved
                    </div>
                    <div className="text-sm text-gray-600">
                      {profileData.solved?.easy > profileData.solved?.medium ? 
                        "🎯 Strong foundation with easy problems" :
                        profileData.solved?.medium > profileData.solved?.hard ?
                        "⚖️ Balanced approach to learning" :
                        "🔥 Dominating the hard problems!"
                      }
                    </div>
                  </div>
                </div>
              </div>

              {/* Programming Languages */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Programming Languages
                </h3>
                
                <div className="space-y-4">
                  {profileData.languages?.slice(0, 3).map((lang, index) => (
                    <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                            {lang.name?.charAt(0) || '?'}
                          </div>
                          <span className="font-semibold text-blue-800">{lang.name || 'Unknown'}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">{lang.problemsSolved || 0}</div>
                          <div className="text-sm text-blue-600">problems</div>
                        </div>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                          style={{ 
                            width: `${Math.min((lang.percentage || 0), 100)}%` 
                          }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-blue-700">{lang.percentage || 0}% of total</span>
                        <span className="text-blue-600 font-medium">
                          {lang.problemsSolved > 100 ? "🔥 Expert level!" : 
                           lang.problemsSolved > 50 ? "⚡ Intermediate!" : 
                           "📚 Getting started!"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Interactive Language Chart */}
                <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3 text-center">Language Usage</h4>
                  <div className="h-64">
                    <Pie 
                      data={getLanguageChartData()} 
                      options={chartOptions}
                    />
                  </div>
                </div>

                {/* Language Mastery Summary */}
                <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-800">
                      Language Mastery
                    </div>
                    <div className="text-sm text-gray-600">
                      {profileData.languages?.[0]?.problemsSolved > 500 ? 
                        "🏆 Master of " + (profileData.languages?.[0]?.name || "programming") :
                        "🚀 Building expertise in " + (profileData.languages?.[0]?.name || "coding")
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Topics */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
                Top Problem Topics
              </h3>
              
              <div className="space-y-4">
                {profileData.topics?.topTopics?.slice(0, 5).map((topic, index) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-orange-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                          {index + 1}
                        </div>
                        <span className="font-semibold text-orange-800">{topic.tagName || 'Unknown Topic'}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-orange-600">{topic.problemsSolved || 0}</div>
                        <div className="text-sm text-orange-600">problems</div>
                      </div>
                    </div>
                    <div className="w-full bg-orange-200 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((topic.problemsSolved || 0) / Math.max(profileData.topics?.topTopics?.[0]?.problemsSolved || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-orange-700">
                        {topic.problemsSolved > 100 ? "🔥 Expert level!" : 
                         topic.problemsSolved > 50 ? "⚡ Strong skills!" : 
                         "📚 Building knowledge!"}
                      </span>
                      <span className="text-orange-600 font-medium">
                        Rank #{index + 1}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Topic Chart */}
              <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 text-center">Top Topics Performance</h4>
                <div className="h-64">
                  <Bar 
                    data={getTopicChartData()} 
                    options={barChartOptions}
                  />
                </div>
              </div>

              {/* Topic Mastery Summary */}
              <div className="mt-4 p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800">
                    Topic Mastery
                  </div>
                  <div className="text-sm text-gray-600">
                    {profileData.topics?.topTopics?.[0]?.problemsSolved > 100 ? 
                      "🏆 Master of " + (profileData.topics?.topTopics?.[0]?.tagName || "problem solving") :
                      "🚀 Excelling in " + (profileData.topics?.topTopics?.[0]?.tagName || "coding challenges")
                    }
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Programming Languages Analysis */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  Language Breakdown
                </h3>
                <div className="space-y-4">
                  {profileData.languages?.slice(0, 5).map((lang, index) => (
                    <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                      <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full mr-3 flex items-center justify-center text-white font-bold text-sm" style={{
                          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index]
                          }}>
                            {lang.name?.charAt(0) || '?'}
                          </div>
                          <span className="text-gray-700 font-semibold">{lang.name}</span>
                      </div>
                      <div className="text-right">
                          <div className="text-xl font-bold text-gray-800">{lang.problemsSolved}</div>
                        <div className="text-sm text-gray-500">{lang.percentage}%</div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all duration-1000"
                          style={{ 
                            width: `${Math.min(lang.percentage, 100)}%`,
                            backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index]
                          }}
                        ></div>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {lang.problemsSolved > 200 ? "🔥 Language expert!" : 
                         lang.problemsSolved > 100 ? "⚡ Strong skills!" : 
                         "📚 Building proficiency!"}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Language Diversity Score */}
                <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-800">
                      Language Diversity
                    </div>
                    <div className="text-sm text-gray-600">
                      {profileData.languages?.length > 3 ? 
                        "🌟 Multi-language expert!" :
                        profileData.languages?.length > 1 ?
                        "⚖️ Balanced language skills!" :
                        "🎯 Focused expertise!"
                      }
                    </div>
                  </div>
                </div>
              </div>

              {/* Topics by Category */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  Topics by Category
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                          📚
                        </div>
                        <span className="text-green-800 font-semibold">Fundamental</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{profileData.topics?.totalByCategory?.fundamental || 0}</div>
                        <div className="text-sm text-green-600">problems</div>
                      </div>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.topics?.totalByCategory?.fundamental || 0) / Math.max(profileData.topics?.totalByCategory?.fundamental || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-green-700 mt-1">
                      {profileData.topics?.totalByCategory?.fundamental > 500 ? "🏆 Master of fundamentals!" : 
                       profileData.topics?.totalByCategory?.fundamental > 200 ? "⚡ Strong foundation!" : 
                       "📚 Building core skills!"}
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                          ⚡
                        </div>
                        <span className="text-yellow-800 font-semibold">Intermediate</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-yellow-600">{profileData.topics?.totalByCategory?.intermediate || 0}</div>
                        <div className="text-sm text-yellow-600">problems</div>
                      </div>
                    </div>
                    <div className="w-full bg-yellow-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.topics?.totalByCategory?.intermediate || 0) / Math.max(profileData.topics?.totalByCategory?.intermediate || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-yellow-700 mt-1">
                      {profileData.topics?.totalByCategory?.intermediate > 300 ? "🚀 Advanced problem solver!" : 
                       profileData.topics?.totalByCategory?.intermediate > 100 ? "⚡ Growing skills!" : 
                       "📚 Building intermediate skills!"}
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl border border-red-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                          🔥
                        </div>
                        <span className="text-red-800 font-semibold">Advanced</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-red-600">{profileData.topics?.totalByCategory?.advanced || 0}</div>
                        <div className="text-sm text-red-600">problems</div>
                      </div>
                    </div>
                    <div className="w-full bg-red-200 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.min(((profileData.topics?.totalByCategory?.advanced || 0) / Math.max(profileData.topics?.totalByCategory?.advanced || 1, 1)) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-sm text-red-700 mt-1">
                      {profileData.topics?.totalByCategory?.advanced > 100 ? "🏆 Expert level achieved!" : 
                       profileData.topics?.totalByCategory?.advanced > 50 ? "🔥 Mastering advanced topics!" : 
                       "💪 Tackling the toughest challenges!"}
                    </div>
                  </div>
                </div>

                {/* Interactive Category Chart */}
                <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3 text-center">Category Distribution</h4>
                  <div className="h-64">
                    <Doughnut 
                      data={getCategoryChartData()} 
                      options={chartOptions}
                    />
                  </div>
                </div>

                {/* Category Mastery Summary */}
                <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-800">
                      Category Mastery
                  </div>
                    <div className="text-sm text-gray-600">
                      {profileData.topics?.totalByCategory?.advanced > 100 ? 
                        "🏆 Expert across all categories!" :
                        profileData.topics?.totalByCategory?.intermediate > 200 ?
                        "⚖️ Balanced skill development!" :
                        "🎯 Strong fundamental focus!"
                      }
                  </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Analytics Dashboard */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <svg className="w-6 h-6 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                Interactive Analytics Dashboard
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Submission Statistics */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800">Submission Statistics</h4>
                  <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{profileData.submissions?.easy || 0}</div>
                  <div className="text-sm text-green-800">Easy Submissions</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{profileData.submissions?.medium || 0}</div>
                  <div className="text-sm text-yellow-800">Medium Submissions</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{profileData.submissions?.hard || 0}</div>
                  <div className="text-sm text-red-800">Hard Submissions</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{profileData.submissions?.total || 0}</div>
                  <div className="text-sm text-orange-800">Total Submissions</div>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800">Performance Metrics</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Success Rate</span>
                        <span className="font-bold text-blue-600">
                          {profileData.metrics?.successRate || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                          style={{ width: `${profileData.metrics?.successRate || 0}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Average Time</span>
                        <span className="font-bold text-green-600">
                          {profileData.metrics?.averageTime || 'N/A'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Contest Rating</span>
                        <span className="font-bold text-purple-600">
                          {profileData.contestRating || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Achievement Badges */}
              <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Achievement Badges</h4>
                <div className="flex flex-wrap gap-3">
                  {profileData.totalSolved > 1000 && (
                    <div className="flex items-center bg-yellow-100 px-3 py-2 rounded-full">
                      <span className="text-yellow-600 mr-2">🏆</span>
                      <span className="text-yellow-800 font-medium">Problem Solver</span>
                    </div>
                  )}
                  {profileData.solved?.hard > 100 && (
                    <div className="flex items-center bg-red-100 px-3 py-2 rounded-full">
                      <span className="text-red-600 mr-2">🔥</span>
                      <span className="text-red-800 font-medium">Hard Problem Master</span>
                    </div>
                  )}
                  {profileData.languages?.length > 3 && (
                    <div className="flex items-center bg-blue-100 px-3 py-2 rounded-full">
                      <span className="text-blue-600 mr-2">🌐</span>
                      <span className="text-blue-800 font-medium">Multi-Language Expert</span>
                    </div>
                  )}
                  {profileData.streak > 30 && (
                    <div className="flex items-center bg-green-100 px-3 py-2 rounded-full">
                      <span className="text-green-600 mr-2">⚡</span>
                      <span className="text-green-800 font-medium">Consistent Coder</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeetCodeProfilePage;