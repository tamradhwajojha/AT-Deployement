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

const CodeChefProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCodeChefProfile();
  }, [username]);

  const fetchCodeChefProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3002/api/platforms/codechef/profile/${username}`);
      const data = await response.json();
      
      if (data.success) {
        setProfileData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch CodeChef profile');
    } finally {
      setLoading(false);
    }
  };

  const getStarColor = (stars) => {
    if (stars >= 7) return 'text-red-600';
    if (stars >= 6) return 'text-red-500';
    if (stars >= 5) return 'text-orange-500';
    if (stars >= 4) return 'text-yellow-500';
    if (stars >= 3) return 'text-green-500';
    if (stars >= 2) return 'text-blue-500';
    if (stars >= 1) return 'text-purple-500';
    return 'text-gray-500';
  };

  const getStarSymbol = (stars) => {
    return '★'.repeat(stars) + '☆'.repeat(7 - stars);
  };

  // Chart data
  const difficultyData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        label: 'Problems Solved',
        data: [
          profileData?.solved?.easy || 0,
          profileData?.solved?.medium || 0,
          profileData?.solved?.hard || 0
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(251, 191, 36, 1)',
          'rgba(239, 68, 68, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const ratingHistoryData = {
    labels: profileData?.ratingHistory?.map((_, index) => `Contest ${index + 1}`) || [],
    datasets: [
      {
        label: 'Rating',
        data: profileData?.ratingHistory?.map(contest => contest.rating) || [],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const contestPerformanceData = {
    labels: profileData?.contestHistory?.map(contest => contest.name) || [],
    datasets: [
      {
        label: 'Rank',
        data: profileData?.contestHistory?.map(contest => contest.rank) || [],
        backgroundColor: 'rgba(168, 85, 247, 0.8)',
        borderColor: 'rgba(168, 85, 247, 1)',
        borderWidth: 2
      }
    ]
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading CodeChef profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Profile Not Found</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
          >
            ← Back to Dashboard
          </button>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">🍳</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{profileData?.username}</h1>
              <p className="text-gray-600">CodeChef Profile</p>
            </div>
          </div>
        </div>

        {/* Profile Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <h3 className="text-xl font-semibold mb-4">Profile Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`text-3xl font-bold ${getStarColor(profileData?.stars)}`}>
                  {getStarSymbol(profileData?.stars)}
                </div>
                <p className="text-sm text-gray-600">Stars</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{profileData?.rating}</div>
                <p className="text-sm text-gray-600">Rating</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{profileData?.totalSolved}</div>
                <p className="text-sm text-gray-600">Problems Solved</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{profileData?.contestsParticipated}</div>
                <p className="text-sm text-gray-600">Contests</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold mb-4">Rankings</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Global Rank:</span>
                <span className="font-semibold">#{profileData?.globalRank || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Country Rank:</span>
                <span className="font-semibold">#{profileData?.countryRank || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Country:</span>
                <span className="font-semibold">{profileData?.country || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Participation:</span>
                <span className="font-semibold">{profileData?.participation || 0}%</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <h3 className="text-xl font-semibold mb-4">Problems by Difficulty</h3>
            <div className="h-64">
              <Doughnut data={difficultyData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }} />
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold mb-4">Rating History</h3>
            <div className="h-64">
              <Line data={ratingHistoryData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }} />
            </div>
          </Card>
        </div>

        {/* Contest Performance */}
        {profileData?.contestHistory && profileData.contestHistory.length > 0 && (
          <Card className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Contest Performance</h3>
            <div className="h-64">
              <Bar data={contestPerformanceData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    reverse: true
                  }
                }
              }} />
            </div>
          </Card>
        )}

        {/* Achievements */}
        {profileData?.achievements && profileData.achievements.length > 0 && (
          <Card className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Achievements</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {profileData.achievements.map((achievement, index) => (
                <div key={index} className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-center text-sm font-medium">
                  🏆 {achievement}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent Contests */}
        {profileData?.contestHistory && profileData.contestHistory.length > 0 && (
          <Card>
            <h3 className="text-xl font-semibold mb-4">Recent Contests</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Contest</th>
                    <th className="text-left py-2">Rank</th>
                    <th className="text-left py-2">Rating</th>
                    <th className="text-left py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {profileData.contestHistory.slice(0, 10).map((contest, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">{contest.name}</td>
                      <td className="py-2">#{contest.rank}</td>
                      <td className="py-2">{contest.rating}</td>
                      <td className="py-2">{new Date(contest.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CodeChefProfilePage;
