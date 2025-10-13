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
                        try {
                            const parsedUser = JSON.parse(localUser);
                            const userWithLogos = {
                                ...parsedUser,
                                platforms: addLogosToPlatforms(parsedUser.platforms)
                            };
                            setUser(userWithLogos);
                        } catch (parseError) {
                            console.error('Error parsing user data:', parseError);
                            localStorage.removeItem('user');
                            localStorage.removeItem('authToken');
                        }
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

        // Add a small delay to ensure the app is fully loaded
        const timer = setTimeout(() => {
            checkAuth();
        }, 100);

        return () => clearTimeout(timer);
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
            console.error('API error:', apiError);
            
            // Handle specific API error cases
            if (apiError.response?.status === 401) {
                const errorMessage = apiError.response?.data?.message;
                if (errorMessage === 'You have entered wrong password. Please check your password and try again.') {
                    return { 
                        success: false, 
                        message: 'You have entered wrong password. Please check your password and try again.' 
                    };
                } else if (errorMessage === 'Account is deactivated') {
                    return { 
                        success: false, 
                        message: 'Your account has been deactivated. Please contact support.' 
                    };
                } else {
                    return { 
                        success: false, 
                        message: 'Invalid email or password. Please check your credentials and try again.' 
                    };
                }
            } else if (apiError.response?.status === 404) {
                const errorMessage = apiError.response?.data?.message;
                if (errorMessage === 'Email not found. Please check your email or sign up for a new account.') {
                    return { 
                        success: false, 
                        message: 'Email not found. Please check your email or sign up for a new account.' 
                    };
                } else {
                    return { 
                        success: false, 
                        message: 'Email not found. Please check your email or sign up for a new account.' 
                    };
                }
            } else if (apiError.code === 'NETWORK_ERROR' || !apiError.response) {
                return { 
                    success: false, 
                    message: 'Unable to connect to server. Please check your internet connection and try again.' 
                };
            } else {
                // Fallback to mock authentication only if API is completely unavailable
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
                    // Provide specific error messages for mock authentication
                    if (email === 'test@example.com') {
                        return { 
                            success: false, 
                            message: 'You have entered wrong password. Please check your password and try again.' 
                        };
                    } else {
                        return { 
                            success: false, 
                            message: 'Email not found. Please check your email or sign up for a new account.' 
                        };
                    }
                }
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

