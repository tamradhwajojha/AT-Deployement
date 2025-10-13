import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { addLogosToPlatforms } from '../utils/platformLogos';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check for existing token on app load
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (token) {
                    // Try API call first
                    try {
                        const response = await authAPI.getProfile();
                        if (response.success) {
                            const userWithLogos = {
                                ...response.user,
                                platforms: addLogosToPlatforms(response.user.platforms)
                            };
                            setUser(userWithLogos);
                            return;
                        }
                    } catch (apiError) {
                        console.log('API not available, using local storage fallback');
                    }
                    
                    // Fallback to local storage
                    const localUser = localStorage.getItem('user');
                    if (localUser) {
                        const parsedUser = JSON.parse(localUser);
                        const userWithLogos = {
                            ...parsedUser,
                            platforms: addLogosToPlatforms(parsedUser.platforms)
                        };
                        setUser(userWithLogos);
                    }
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                // Clear invalid tokens
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            // Try API first
            const response = await authAPI.login({ email, password });
            if (response.success) {
                const userWithLogos = {
                    ...response.user,
                    platforms: addLogosToPlatforms(response.user.platforms)
                };
                setUser(userWithLogos);
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                return { success: true };
            }
        } catch (apiError) {
            console.log('API not available, using mock authentication');
            
            // Mock authentication fallback
            if (email === 'test@example.com' && password === 'password') {
                const mockUser = {
                    id: '1',
                    username: 'testuser',
                    email: 'test@example.com',
                    platforms: {
                        leetcode: { username: 'tamradhwaj', totalSolved: 932 },
                        gfg: { username: 'hanu_30', totalSolved: 100 },
                        codeforces: { username: 'ayush118', totalSolved: 50 },
                        codechef: { username: 'potato167', totalSolved: 25 }
                    }
                };
                
                const userWithLogos = {
                    ...mockUser,
                    platforms: addLogosToPlatforms(mockUser.platforms)
                };
                
                setUser(userWithLogos);
                localStorage.setItem('authToken', 'mock-token');
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                return { success: true };
            } else {
                return { success: false, message: 'Invalid credentials. Use test@example.com / password' };
            }
        }
    };

    const register = async (userData) => {
        try {
            // Try API first
            const response = await authAPI.register(userData);
            if (response.success) {
                const userWithLogos = {
                    ...response.user,
                    platforms: addLogosToPlatforms(response.user.platforms)
                };
                setUser(userWithLogos);
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                return { success: true };
            }
        } catch (apiError) {
            console.log('API not available, using mock registration');
            
            // Mock registration fallback
            const mockUser = {
                id: Date.now().toString(),
                username: userData.username,
                email: userData.email,
                platforms: {}
            };
            
            const userWithLogos = {
                ...mockUser,
                platforms: addLogosToPlatforms(mockUser.platforms)
            };
            
            setUser(userWithLogos);
            localStorage.setItem('authToken', 'mock-token');
            localStorage.setItem('user', JSON.stringify(userWithLogos));
            return { success: true };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
    };

    const updateUser = async (userData) => {
        try {
            // Try API first
            const response = await authAPI.updateProfile(userData);
            if (response.success) {
                const userWithLogos = {
                    ...response.user,
                    platforms: addLogosToPlatforms(response.user.platforms)
                };
                setUser(userWithLogos);
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                return { success: true };
            }
        } catch (apiError) {
            console.log('API not available, using local storage update');
            
            // Local storage fallback
            const updatedUser = { ...user, ...userData };
            const userWithLogos = {
                ...updatedUser,
                platforms: addLogosToPlatforms(updatedUser.platforms)
            };
            setUser(userWithLogos);
            localStorage.setItem('user', JSON.stringify(userWithLogos));
            return { success: true };
        }
    };

    const refreshUser = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                try {
                    const response = await authAPI.getProfile();
                    if (response.success) {
                        const userWithLogos = {
                            ...response.user,
                            platforms: addLogosToPlatforms(response.user.platforms)
                        };
                        setUser(userWithLogos);
                        localStorage.setItem('user', JSON.stringify(userWithLogos));
                    }
                } catch (apiError) {
                    console.log('API not available for refresh, keeping current user');
                }
            }
        } catch (error) {
            console.error('Refresh failed:', error);
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        refreshUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};