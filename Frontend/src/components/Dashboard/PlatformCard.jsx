import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Card from '../UI/Card';

const PlatformCard = ({ platformKey, platformData }) => {
    const navigate = useNavigate();
    const { refreshUser } = useAuth();
    const [progress, setProgress] = useState(0);
    const [syncing, setSyncing] = useState(false);

    // ## NEW: Check if the platform is active (has a username) ##
    const isActive = platformData.username && platformData.username.trim() !== '';

    // Platform-specific colors and styling
    const getPlatformColors = (platform) => {
        switch (platform) {
            case 'leetcode':
                return {
                    primary: 'from-yellow-400 to-orange-500',
                    secondary: 'bg-yellow-100',
                    text: 'text-yellow-700',
                    progress: 'bg-gradient-to-r from-yellow-400 to-orange-500'
                };
            case 'codeforces':
                return {
                    primary: 'from-blue-500 to-purple-600',
                    secondary: 'bg-blue-100',
                    text: 'text-blue-700',
                    progress: 'bg-gradient-to-r from-blue-500 to-purple-600'
                };
            case 'gfg':
                return {
                    primary: 'from-green-500 to-emerald-600',
                    secondary: 'bg-green-100',
                    text: 'text-green-700',
                    progress: 'bg-gradient-to-r from-green-500 to-emerald-600'
                };
            case 'codechef':
                return {
                    primary: 'from-orange-500 to-red-500',
                    secondary: 'bg-orange-100',
                    text: 'text-orange-700',
                    progress: 'bg-gradient-to-r from-orange-500 to-red-500'
                };
            default:
                return {
                    primary: 'from-gray-400 to-gray-600',
                    secondary: 'bg-gray-100',
                    text: 'text-gray-700',
                    progress: 'bg-gradient-to-r from-gray-400 to-gray-600'
                };
        }
    };

    const colors = getPlatformColors(platformKey);

    // Get total problems for each platform
    const getTotalProblems = (platform) => {
        switch (platform) {
            case 'leetcode':
                return platformData.totalProblems || platformData.maxProblems || 2500; // Use API data or fallback
            case 'codeforces':
                return 7000; // Codeforces has ~7000 problems
            case 'gfg':
                return 2500; // GFG has ~2500 problems
            case 'codechef':
                return 3780; // CodeChef has 3780 problems
            default:
                return 1000;
        }
    };

    useEffect(() => {
        // Only animate the progress bar if the platform is active
        if (isActive) {
            const totalProblems = getTotalProblems(platformKey);
            const percentage = totalProblems > 0 ? (platformData.totalSolved / totalProblems) * 100 : 0;
            const timer = setTimeout(() => setProgress(percentage), 100);
            return () => clearTimeout(timer);
        }
    }, [platformData, isActive, platformKey]);

    // Navigate to platform details only if it's active
    const handleCardClick = () => {
        if (isActive) {
            if (platformKey === 'codeforces') {
                navigate(`/codeforces/${platformData.username}`);
            } else if (platformKey === 'leetcode') {
                navigate(`/leetcode/${platformData.username}`);
            } else if (platformKey === 'gfg') {
                navigate(`/gfg/${platformData.username}`);
            } else if (platformKey === 'codechef') {
                navigate(`/codechef/${platformData.username}`);
            } else {
                navigate(`/platform/${platformKey}`);
            }
        } else {
            // If inactive, navigate to settings to prompt user to add details
            navigate('/settings');
        }
    };

    // Handle sync functionality
    const handleSync = async (e) => {
        e.stopPropagation(); // Prevent card click
        if (syncing) return;
        
        setSyncing(true);
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`http://localhost:3002/api/platforms/sync/${platformKey}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            if (data.success) {
                // Refresh user data to show updated information
                await refreshUser();
                alert('Data synced successfully!');
            } else {
                alert(data.message || 'Failed to sync data');
            }
        } catch (error) {
            console.error('Sync error:', error);
            alert('Failed to sync data. Please try again.');
        } finally {
            setSyncing(false);
        }
    };

    return (
        <Card className={`cursor-pointer flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:scale-105 ${isActive ? 'border-l-4' : ''} ${isActive ? `border-l-${platformKey === 'leetcode' ? 'yellow' : platformKey === 'codeforces' ? 'blue' : platformKey === 'gfg' ? 'green' : 'orange'}-500` : ''}`} onClick={handleCardClick}>
            <div>
                <div className="flex items-center mb-3">
                    {platformData.logo ? (
                        <div className="relative">
                            <img src={platformData.logo} alt={`${platformData.name} Logo`} className="w-10 h-10 mr-3 rounded-full object-contain shadow-sm" />
                            {isActive && (
                                <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${colors.secondary} border-2 border-white flex items-center justify-center`}>
                                    <div className={`w-2 h-2 rounded-full ${colors.progress}`}></div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className={`w-10 h-10 mr-3 rounded-full ${colors.secondary} flex items-center justify-center shadow-sm`}>
                            <span className={`text-sm font-bold ${colors.text}`}>{platformData.name?.charAt(0) || '?'}</span>
                        </div>
                    )}
                    <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-800">{platformData.name}</h4>
                        {/* ## NEW: Conditionally show username or "add username" link ## */}
                        {isActive ? (
                             <p className={`text-sm font-medium ${colors.text}`}>@{platformData.username}</p>
                        ) : (
                            <Link to="/settings" className="text-sm text-blue-600 hover:underline font-medium">
                                Add Username
                            </Link>
                        )}
                    </div>
                    {isActive && (
                        <div className={`px-2 py-1 rounded-full text-xs font-semibold ${colors.secondary} ${colors.text}`}>
                            Active
                        </div>
                    )}
                </div>
            </div>

            {/* ## NEW: Conditionally show stats or placeholder text ## */}
            {isActive ? (
                <div className="space-y-3">
                    {/* Problems Solved with Progress */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-gray-700">Problems Solved</span>
                            <span className="text-sm font-bold text-gray-900">
                                {platformData.totalSolved}/{getTotalProblems(platformKey)}
                            </span>
                        </div>
                        
                        {/* Enhanced Progress Bar */}
                        <div className="relative">
                            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                <div 
                                    className={`h-3 rounded-full transition-all duration-1000 ease-out ${colors.progress} shadow-sm`}
                                    style={{ width: `${progress}%` }}
                                >
                                    <div className="h-full bg-white bg-opacity-20 rounded-full"></div>
                                </div>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-semibold text-gray-600">
                                    {Math.round(progress)}%
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Rating and Streak */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className={`${colors.secondary} rounded-lg p-2 text-center`}>
                            <p className="text-xs text-gray-600 mb-1">
                                {platformKey === 'leetcode' ? 'Ranking' : 'Rating'}
                            </p>
                            <p className={`text-sm font-bold ${colors.text}`}>
                                {platformKey === 'leetcode' 
                                    ? (platformData.rank ? `#${platformData.rank}` : 'Unrated')
                                    : (platformData.rating || 'N/A')
                                }
                            </p>
                        </div>
                        <div className={`${colors.secondary} rounded-lg p-2 text-center`}>
                            <p className="text-xs text-gray-600 mb-1">Streak</p>
                            <p className={`text-sm font-bold ${colors.text}`}>
                                {platformData.streak || 0} days
                            </p>
                        </div>
                    </div>
                    
                    {/* Sync Button */}
                    <button 
                        onClick={handleSync}
                        disabled={syncing}
                        className={`w-full mt-2 px-3 py-2 text-xs rounded-lg font-medium transition-all duration-200 ${
                            syncing 
                                ? 'bg-gray-400 text-white cursor-not-allowed' 
                                : `bg-gradient-to-r ${colors.primary} text-white hover:shadow-md transform hover:scale-105`
                        }`}
                    >
                        {syncing ? (
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                Syncing...
                            </div>
                        ) : (
                            'Sync Now'
                        )}
                    </button>
                </div>
            ) : (
                <div className="space-y-3 text-sm text-gray-400 mt-4">
                    <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gray-100 rounded-full flex items-center justify-center">
                            <span className="text-2xl">📊</span>
                        </div>
                        <p className="font-medium">No Data</p>
                        <p className="text-xs mt-1">Add your username to see progress</p>
                    </div>
                    <div className="space-y-1">
                        <p>Solved: 0</p>
                        <p>Rating: N/A</p>
                        <p>Streak: 0 days</p>
                    </div>
                    <p className="mt-2 text-xs text-center">Click to add your details on the Settings page.</p>
                </div>
            )}
        </Card>
    );
};

export default PlatformCard;