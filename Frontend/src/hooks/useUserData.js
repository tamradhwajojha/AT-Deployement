import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from './useAuth';

export const useUserData = () => {
    const { user, refreshUser } = useAuth();
    const [userStats, setUserStats] = useState(null);
    const [userActivity, setUserActivity] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch user statistics
    const fetchUserStats = async (userId) => {
        if (!userId) return;
        
        setLoading(true);
        setError(null);
        
        try {
            const response = await userAPI.getStats(userId);
            if (response.success) {
                setUserStats(response.stats);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch user statistics');
        } finally {
            setLoading(false);
        }
    };

    // Fetch user activity
    const fetchUserActivity = async (userId, platform = null) => {
        if (!userId) return;
        
        setLoading(true);
        setError(null);
        
        try {
            const response = await userAPI.getActivity(userId, platform);
            if (response.success) {
                setUserActivity(response.activity);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch user activity');
        } finally {
            setLoading(false);
        }
    };

    // Update user platforms
    const updateUserPlatforms = async (userId, platforms) => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await userAPI.updatePlatforms(userId, platforms);
            if (response.success) {
                // Refresh user data to get updated platform info
                await refreshUser();
                return { success: true, message: response.message };
            }
            return { success: false, message: response.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to update platforms';
            setError(message);
            return { success: false, message };
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch stats when user changes
    useEffect(() => {
        if (user?.id) {
            fetchUserStats(user.id);
        }
    }, [user?.id]);

    return {
        user,
        userStats,
        userActivity,
        loading,
        error,
        fetchUserStats,
        fetchUserActivity,
        updateUserPlatforms,
        refreshUser
    };
};
