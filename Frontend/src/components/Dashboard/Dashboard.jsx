import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useUserData } from '../../hooks/useUserData';
import SummaryStats from './SummaryStats';
import PlatformCard from './PlatformCard';
import Card from '../UI/Card';
import { Pie, Bar } from 'react-chartjs-2';

const Dashboard = () => {
    const { user } = useAuth();
    const { userStats, loading, error } = useUserData();

    // Use real API data if available, fallback to user data
    const problemDistributionData = {
        labels: userStats?.platformStats ? 
            Object.keys(userStats.platformStats).map(key => key.charAt(0).toUpperCase() + key.slice(1)) :
            (user.platforms ? Object.values(user.platforms).map(p => p.name) : []),
        datasets: [{
            data: userStats?.platformStats ? 
                Object.values(userStats.platformStats).map(p => p.totalSolved) :
                (user.platforms ? Object.values(user.platforms).map(p => p.totalSolved) : []),
            backgroundColor: ['#6366f1', '#f97316', '#8b5cf6', '#ef4444'],
            hoverOffset: 10,
        }]
    };

    // Platform comparison data
    const platformComparisonData = {
        labels: user.platforms ? Object.keys(user.platforms).map(key => {
            const platform = user.platforms[key];
            return platform.name || key.charAt(0).toUpperCase() + key.slice(1);
        }) : [],
        datasets: [{
            label: 'Problems Solved',
            data: user.platforms ? Object.values(user.platforms).map(platform => platform.totalSolved || 0) : [],
            backgroundColor: [
                '#fbbf24', // LeetCode - Yellow
                '#3b82f6', // Codeforces - Blue  
                '#10b981', // GeeksforGeeks - Green
                '#f97316'  // CodeChef - Orange
            ],
            borderColor: [
                '#f59e0b', // LeetCode - Darker Yellow
                '#2563eb', // Codeforces - Darker Blue
                '#059669', // GeeksforGeeks - Darker Green
                '#ea580c'  // CodeChef - Darker Orange
            ],
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
        }]
    };

    const difficultyData = {
        labels: ['Easy', 'Medium', 'Hard'],
        datasets: [{
            label: 'Problems Solved',
            data: userStats?.problemStats ? [
                userStats.problemStats.easy || 0,
                userStats.problemStats.medium || 0,
                userStats.problemStats.hard || 0
            ] : [
                user.totalSolvedDifficulty?.easy || 0,
                user.totalSolvedDifficulty?.medium || 0,
                user.totalSolvedDifficulty?.hard || 0
            ],
            backgroundColor: ['#22c55e', '#f97316', '#ef4444'],
            borderRadius: 5,
        }]
    };
    
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top', },
            title: { display: true, text: 'Overall Difficulty Breakdown' }
        },
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Loading dashboard data...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h3 className="text-red-800 font-semibold mb-2">Error Loading Data</h3>
                    <p className="text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            <section className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white p-8 rounded-2xl shadow-2xl mb-8">
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-16 -translate-x-16"></div>
                <div className="absolute top-1/2 left-1/2 w-24 h-24 bg-white/5 rounded-full -translate-x-12 -translate-y-12"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                                Welcome back, {user.username}! 👋
                            </h2>
                            <p className="text-xl text-blue-100 mb-4">Track your coding progress across all platforms</p>
                            <div className="flex items-center space-x-6">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                                    <span className="text-sm font-medium">Live Updates</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                                    <span className="text-sm font-medium">Real-time Sync</span>
                                </div>
                            </div>
                        </div>
                        <div className="hidden md:block">
                            <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                                <span className="text-4xl">🚀</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <SummaryStats user={user} userStats={userStats} />
                <Card className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-100 border-l-4 border-purple-500 hover:shadow-xl transition-all duration-300 hover:scale-105">
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-purple-200 to-pink-300 rounded-full -translate-y-14 translate-x-14 opacity-20"></div>
                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-pink-200 to-rose-300 rounded-full translate-y-10 -translate-x-10 opacity-20"></div>
                    
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Problem Distribution</h3>
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white text-lg">📈</span>
                            </div>
                        </div>
                        
                        {/* Enhanced Chart Container */}
                        <div className="w-full h-48 bg-white/70 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white/50 mb-4">
                            <Pie 
                                data={problemDistributionData} 
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                            labels: {
                                                usePointStyle: true,
                                                padding: 15,
                                                font: {
                                                    size: 11,
                                                    weight: 'bold'
                                                }
                                            }
                                        }, 
                                        tooltip: {
                                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                            titleColor: 'white',
                                            bodyColor: 'white',
                                            borderColor: 'rgba(255, 255, 255, 0.2)',
                                            borderWidth: 1,
                                            cornerRadius: 8,
                                            callbacks: {
                                                title: function(context) {
                                                    return context[0].label;
                                                },
                                                label: function(context) {
                                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                                    const percentage = ((context.parsed / total) * 100).toFixed(1);
                                                    return `${context.parsed} problems (${percentage}%)`;
                                                }
                                            }
                                        }
                                    },
                                    animation: {
                                        duration: 2000,
                                        easing: 'easeInOutQuart'
                                    }
                                }}
                            />
                        </div>
                        
                        {/* Platform Statistics Grid */}
                        <div className="grid grid-cols-2 gap-3">
                            {user.platforms && Object.entries(user.platforms).map(([key, platform], index) => {
                                const totalProblems = user.platforms ? Object.values(user.platforms).reduce((sum, p) => sum + (p.totalSolved || 0), 0) : 0;
                                const percentage = totalProblems > 0 ? ((platform.totalSolved || 0) / totalProblems * 100).toFixed(1) : 0;
                                
                                const colors = [
                                    { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', accent: 'bg-yellow-500' },
                                    { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200', accent: 'bg-blue-500' },
                                    { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', accent: 'bg-green-500' },
                                    { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200', accent: 'bg-orange-500' }
                                ];
                                
                                const icons = ['💛', '💙', '💚', '🧡'];
                                const colorSet = colors[index] || colors[0];
                                
                                return (
                                    <div key={key} className={`${colorSet.bg} ${colorSet.border} border rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center space-x-2">
                                                <span className="text-sm">{icons[index]}</span>
                                                <span className={`text-xs font-bold ${colorSet.text}`}>{platform.name}</span>
                                            </div>
                                            <span className={`text-xs font-bold ${colorSet.text}`}>{percentage}%</span>
                                        </div>
                                        
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-bold text-gray-800">{platform.totalSolved || 0}</span>
                                                <span className="text-xs text-gray-600">problems</span>
                                            </div>
                                            
                                            {/* Progress Bar */}
                                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                                <div 
                                                    className={`h-2 rounded-full ${colorSet.accent} transition-all duration-1000 ease-out`}
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        {/* Performance Insights - Compact Version */}
                        <div className="mt-4 bg-white/50 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-white/50">
                            <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center">
                                <span className="mr-2">📊</span>
                                Performance Insights
                            </h4>
                            
                            <div className="grid grid-cols-2 gap-3">
                                <div className="text-center bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-2 border border-green-200">
                                    <div className="text-lg font-bold text-green-600">
                                        {user.platforms ? Math.max(...Object.values(user.platforms).map(p => p.streak || 0)) : 0}
                                    </div>
                                    <div className="text-xs text-green-800">Best Streak</div>
                                </div>
                                <div className="text-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-2 border border-blue-200">
                                    <div className="text-lg font-bold text-blue-600">
                                        {user.platforms ? Math.max(...Object.values(user.platforms).map(p => p.rating || 0)) : 0}
                                    </div>
                                    <div className="text-xs text-blue-800">Highest Rating</div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Total Problems Solved Summary */}
                        <div className="mt-4 bg-white/50 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-white/50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                                        <span className="text-white text-sm">🎯</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Total Problems</p>
                                        <p className="text-lg font-bold text-gray-800">
                                            {user.platforms ? Object.values(user.platforms).reduce((sum, p) => sum + (p.totalSolved || 0), 0) : 0}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-600">Across</p>
                                    <p className="text-sm font-bold text-purple-600">
                                        {user.platforms ? Object.keys(user.platforms).length : 0} Platforms
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        {/* Compact Activity Indicator */}
                        <div className="mt-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-2 border border-blue-200">
                            <div className="flex items-center justify-center space-x-4 text-xs">
                                <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-gray-600">Active</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <span className="text-lg">⚡</span>
                                    <span className="text-gray-600">Synced</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <span className="text-lg">🎯</span>
                                    <span className="text-gray-600">Live</span>
                                </div>
                            </div>
                        </div>
                        
                        {/* Quick Stats Footer */}
                        <div className="mt-2 bg-white/30 backdrop-blur-sm rounded-lg p-2 border border-white/40">
                            <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center space-x-1">
                                    <span className="text-sm">📈</span>
                                    <span className="text-gray-600">Growth Rate</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <span className="text-sm">🔥</span>
                                    <span className="text-gray-600">Hot Streak</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <span className="text-sm">💪</span>
                                    <span className="text-gray-600">Consistent</span>
                                </div>
                            </div>
                        </div>
                        
                        {/* Micro Status Bar */}
                        <div className="mt-1 flex items-center justify-center space-x-3 text-xs text-gray-500">
                            <span>•</span>
                            <span>Updated</span>
                            <span>•</span>
                            <span>Real-time</span>
                            <span>•</span>
                        </div>
                    </div>
                </Card>
                <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-100 border-l-4 border-emerald-500 hover:shadow-xl transition-all duration-300 hover:scale-105">
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-200 to-teal-300 rounded-full -translate-y-12 translate-x-12 opacity-20"></div>
                    <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-teal-200 to-cyan-300 rounded-full translate-y-8 -translate-x-8 opacity-20"></div>
                    
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Platform Rankings</h3>
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white text-lg">🏆</span>
                            </div>
                        </div>
                        
                        {/* Platform Rankings */}
                        <div className="space-y-3 mb-6">
                            {user.platforms && Object.entries(user.platforms)
                                .map(([key, platform]) => ({
                                    key,
                                    platform,
                                    rating: platform.rating || 0,
                                    rank: platform.rank || 0,
                                    totalSolved: platform.totalSolved || 0,
                                    streak: platform.streak || 0
                                }))
                                .sort((a, b) => {
                                    // Sort by rating (higher is better), then by totalSolved, then by streak
                                    if (a.rating !== b.rating) return b.rating - a.rating;
                                    if (a.totalSolved !== b.totalSolved) return b.totalSolved - a.totalSolved;
                                    return b.streak - a.streak;
                                })
                                .map(({ key, platform, rating, rank, totalSolved, streak }, index) => {
                                    const colors = [
                                        { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', accent: 'bg-yellow-500' },
                                        { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200', accent: 'bg-blue-500' },
                                        { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', accent: 'bg-green-500' },
                                        { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200', accent: 'bg-orange-500' }
                                    ];
                                    const icons = ['💛', '💙', '💚', '🧡'];
                                    const colorSet = colors[index] || colors[0];
                                    
                                    return (
                                        <div key={key} className={`${colorSet.bg} ${colorSet.border} border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200`}>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center space-x-3">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-lg">{icons[index]}</span>
                                                        <span className={`font-bold ${colorSet.text}`}>{platform.name}</span>
                                                    </div>
                                                    <div className={`px-2 py-1 rounded-full text-xs font-bold ${colorSet.accent} text-white`}>
                                                        #{index + 1}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-bold text-gray-800">{totalSolved}</div>
                                                    <div className="text-xs text-gray-600">problems</div>
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-3 gap-3 text-center">
                                                <div className="bg-white/50 rounded-lg p-2">
                                                    <div className="text-xs text-gray-600 mb-1">Rating</div>
                                                    <div className={`text-sm font-bold ${colorSet.text}`}>
                                                        {rating > 0 ? rating : 'N/A'}
                                                    </div>
                                                </div>
                                                <div className="bg-white/50 rounded-lg p-2">
                                                    <div className="text-xs text-gray-600 mb-1">Rank</div>
                                                    <div className={`text-sm font-bold ${colorSet.text}`}>
                                                        {rank > 0 ? `#${rank}` : 'N/A'}
                                                    </div>
                                                </div>
                                                <div className="bg-white/50 rounded-lg p-2">
                                                    <div className="text-xs text-gray-600 mb-1">Streak</div>
                                                    <div className={`text-sm font-bold ${colorSet.text}`}>
                                                        {streak} days
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                        
                        {/* Performance Summary */}
                        <div className="mb-4">
                            <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center">
                                <span className="mr-2">📊</span>
                                Performance Summary
                            </h4>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-white/50">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-emerald-600">
                                            {user.platforms ? Math.max(...Object.values(user.platforms).map(p => p.rating || 0)) : 0}
                                        </div>
                                        <div className="text-xs text-gray-600">Highest Rating</div>
                                    </div>
                                </div>
                                <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-white/50">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-blue-600">
                                            {user.platforms ? Math.max(...Object.values(user.platforms).map(p => p.streak || 0)) : 0}
                                        </div>
                                        <div className="text-xs text-gray-600">Best Streak</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Top Platform Indicator */}
                        <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-white/50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                                        <span className="text-white text-sm">👑</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Top Platform</p>
                                        <p className="text-lg font-bold text-gray-800">
                                            {user.platforms ? Object.entries(user.platforms)
                                                .sort(([,a], [,b]) => (b.rating || 0) - (a.rating || 0))[0]?.[1]?.name || 'N/A' : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-600">Rating</p>
                                    <p className="text-sm font-bold text-emerald-600">
                                        {user.platforms ? Math.max(...Object.values(user.platforms).map(p => p.rating || 0)) : 0}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </section>

            <section className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Platform Activity</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {user.platforms ? Object.entries(user.platforms).map(([key, data]) => (
                        <PlatformCard key={key} platformKey={key} platformData={data} />
                    )) : (
                        <div className="col-span-full text-center text-gray-500">
                            <p>No platforms configured yet. Go to Settings to add your coding platform usernames.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Dashboard;