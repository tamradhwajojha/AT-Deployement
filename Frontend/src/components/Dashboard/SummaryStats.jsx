import React from 'react';
import Card from '../UI/Card';
import { useCountAnimation } from '../../hooks/useCountAnimation';

const SummaryStats = ({ user, userStats }) => {
    // Calculate total problems solved from all platforms
    const totalProblemsSolved = user.platforms ? 
        Object.values(user.platforms).reduce((sum, platform) => sum + (platform.totalSolved || 0), 0) : 0;
    
    // Get streak from GFG platform (or first available platform with streak)
    const overallStreak = user.platforms?.gfg?.streak || 
                         user.platforms?.leetcode?.streak || 
                         user.platforms?.codeforces?.streak || 
                         user.platforms?.codechef?.streak || 0;
    
    const platformCount = user.platforms ? Object.keys(user.platforms).length : 0;
    const achievementCount = user.globalAchievements?.length || 0;

    // Animated counting for total problems solved
    const { count: animatedProblems, isAnimating: problemsAnimating } = useCountAnimation(totalProblemsSolved, 2500);
    
    // Animated counting for streak (shorter duration)
    const { count: animatedStreak, isAnimating: streakAnimating } = useCountAnimation(overallStreak, 1500);

    return (
        <Card className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 border-l-4 border-blue-500 hover:shadow-xl transition-all duration-300 hover:scale-105">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200 to-indigo-300 rounded-full -translate-y-16 translate-x-16 opacity-20"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-200 to-purple-300 rounded-full translate-y-12 -translate-x-12 opacity-20"></div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">Overall Progress</h3>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                        <span className="text-white text-xl">📊</span>
                    </div>
                </div>
                
                <div className="space-y-6">
                    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Total Problems Solved</p>
                                <p className={`text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent transition-all duration-300 ${problemsAnimating ? 'scale-110' : 'scale-100'}`}>
                                    {animatedProblems.toLocaleString()}
                                    {problemsAnimating && <span className="text-blue-400 ml-1">⚡</span>}
                                </p>
                            </div>
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-white text-2xl">🎯</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Current Streak</p>
                                <p className={`text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent transition-all duration-300 ${streakAnimating ? 'scale-110' : 'scale-100'}`}>
                                    {animatedStreak} days
                                    {streakAnimating && <span className="text-green-400 ml-1">🔥</span>}
                                </p>
                            </div>
                            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-white text-2xl">🔥</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Coding Level Assessment */}
                <div className="mt-6 bg-white/50 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white/50">
                    <p className="font-semibold text-gray-700 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                        Your Coding Level
                    </p>
                    
                    {/* Level Progress Bar */}
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-600">Overall Progress</span>
                            <span className="text-sm font-bold text-blue-600">
                                {Math.min(Math.floor(totalProblemsSolved / 10), 100)}%
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                            <div 
                                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${Math.min(Math.floor(totalProblemsSolved / 10), 100)}%` }}
                            ></div>
                        </div>
                    </div>
                    
                    {/* Level Badge */}
                    <div className="text-center mb-4">
                        {(() => {
                            const level = Math.floor(totalProblemsSolved / 50);
                            const levels = [
                                { name: 'Beginner', icon: '🌱', color: 'text-green-600', bg: 'bg-green-100' },
                                { name: 'Intermediate', icon: '⚡', color: 'text-yellow-600', bg: 'bg-yellow-100' },
                                { name: 'Advanced', icon: '🚀', color: 'text-blue-600', bg: 'bg-blue-100' },
                                { name: 'Expert', icon: '💎', color: 'text-purple-600', bg: 'bg-purple-100' },
                                { name: 'Master', icon: '👑', color: 'text-orange-600', bg: 'bg-orange-100' },
                                { name: 'Grandmaster', icon: '🏆', color: 'text-red-600', bg: 'bg-red-100' },
                                { name: 'Legend', icon: '🌟', color: 'text-pink-600', bg: 'bg-pink-100' }
                            ];
                            const currentLevel = levels[Math.min(level, levels.length - 1)];
                            const nextLevel = levels[Math.min(level + 1, levels.length - 1)];
                            
                            return (
                                <div className={`${currentLevel.bg} rounded-lg p-3 border-2 border-dashed border-gray-300`}>
                                    <div className="flex items-center justify-center space-x-2 mb-2">
                                        <span className="text-2xl">{currentLevel.icon}</span>
                                        <span className={`text-lg font-bold ${currentLevel.color}`}>{currentLevel.name}</span>
                                    </div>
                                    <div className="text-xs text-gray-600">
                                        {level < levels.length - 1 ? `Next: ${nextLevel.name}` : 'Maximum Level Achieved!'}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                    
                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="text-center bg-white/70 rounded-lg p-2">
                            <p className="text-lg font-bold text-blue-600">{platformCount}</p>
                            <p className="text-xs text-gray-600">Platforms</p>
                        </div>
                        <div className="text-center bg-white/70 rounded-lg p-2">
                            <p className="text-lg font-bold text-purple-600">{achievementCount}</p>
                            <p className="text-xs text-gray-600">Achievements</p>
                        </div>
                    </div>
                </div>
                
                {/* Platform-Specific Rankings */}
                <div className="mt-4 bg-white/50 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white/50">
                    <p className="font-semibold text-gray-700 mb-3 flex items-center">
                        <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                        Platform Rankings
                    </p>
                    
                    <div className="space-y-2">
                        {user.platforms && Object.entries(user.platforms).map(([key, platform], index) => {
                            const getPlatformLevel = (platformName, rating, problemsSolved) => {
                                const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master', 'Grandmaster', 'Legend'];
                                const icons = ['🌱', '⚡', '🚀', '💎', '👑', '🏆', '🌟'];
                                const colors = ['text-green-600', 'text-yellow-600', 'text-blue-600', 'text-purple-600', 'text-orange-600', 'text-red-600', 'text-pink-600'];
                                
                                let levelIndex = 0;
                                
                                if (platformName.toLowerCase().includes('leetcode')) {
                                    if (rating >= 2400) levelIndex = 6; // Legend
                                    else if (rating >= 2100) levelIndex = 5; // Grandmaster
                                    else if (rating >= 1900) levelIndex = 4; // Master
                                    else if (rating >= 1600) levelIndex = 3; // Expert
                                    else if (rating >= 1400) levelIndex = 2; // Advanced
                                    else if (rating >= 1200) levelIndex = 1; // Intermediate
                                    else levelIndex = 0; // Beginner
                                } else if (platformName.toLowerCase().includes('codeforces')) {
                                    if (rating >= 2400) levelIndex = 6; // Legend
                                    else if (rating >= 2100) levelIndex = 5; // Grandmaster
                                    else if (rating >= 1900) levelIndex = 4; // Master
                                    else if (rating >= 1600) levelIndex = 3; // Expert
                                    else if (rating >= 1400) levelIndex = 2; // Advanced
                                    else if (rating >= 1200) levelIndex = 1; // Intermediate
                                    else levelIndex = 0; // Beginner
                                } else {
                                    // For other platforms, use problems solved
                                    if (problemsSolved >= 1000) levelIndex = 6;
                                    else if (problemsSolved >= 500) levelIndex = 5;
                                    else if (problemsSolved >= 200) levelIndex = 4;
                                    else if (problemsSolved >= 100) levelIndex = 3;
                                    else if (problemsSolved >= 50) levelIndex = 2;
                                    else if (problemsSolved >= 10) levelIndex = 1;
                                    else levelIndex = 0;
                                }
                                
                                return {
                                    level: levels[levelIndex],
                                    icon: icons[levelIndex],
                                    color: colors[levelIndex]
                                };
                            };
                            
                            const platformLevel = getPlatformLevel(platform.name, platform.rating, platform.totalSolved);
                            
                            return (
                                <div key={key} className="flex items-center justify-between bg-white/70 rounded-lg p-2 hover:bg-white/90 transition-colors">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm">{platformLevel.icon}</span>
                                        <span className="text-sm font-medium text-gray-700">{platform.name}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`text-xs font-bold ${platformLevel.color}`}>
                                            {platformLevel.level}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {platform.totalSolved || 0}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default SummaryStats;