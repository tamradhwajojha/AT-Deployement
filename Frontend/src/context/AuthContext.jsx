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
                    // Add a small delay to ensure the app is fully loaded
                    await new Promise(resolve => setTimeout(resolve, 100));
                    const response = await authAPI.getProfile();
                    if (response.success) {
                        const userWithLogos = {
                            ...response.user,
                            platforms: addLogosToPlatforms(response.user.platforms)
                        };
                        setUser(userWithLogos);
                    }
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                // Only clear tokens if it's an auth error, not a network error
                if (error.response?.status === 401) {
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('user');
                }
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await authAPI.login({ email, password });
            if (response.success) {
                const userWithLogos = {
                    ...response.user,
                    platforms: addLogosToPlatforms(response.user.platforms)
                };
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                setUser(userWithLogos);
                return { success: true, message: response.message };
            }
            return { success: false, message: response.message };
        } catch (error) {
            console.error('Login error:', error);
            
            // Handle specific error cases
            if (error.response?.status === 401) {
                const errorMessage = error.response?.data?.message;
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
            } else if (error.response?.status === 404) {
                const errorMessage = error.response?.data?.message;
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
            } else if (error.code === 'NETWORK_ERROR' || !error.response) {
                return { 
                    success: false, 
                    message: 'Unable to connect to server. Please check your internet connection and try again.' 
                };
            } else {
                const message = error.response?.data?.message || 'Login failed. Please try again.';
                return { success: false, message };
            }
        }
    };

    const logout = async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    const signup = async (username, email, password) => {
        try {
            const response = await authAPI.register({ username, email, password });
            
            if (response.success) {
                return { success: true, message: response.message };
            } else {
                return { success: false, message: response.message };
            }
        } catch (error) {
            console.error('Signup error:', error);
            
            // Handle specific error cases
            if (error.response?.status === 400) {
                const errorMessage = error.response?.data?.message;
                
                if (errorMessage === 'User with this email or username already exists') {
                    return { 
                        success: false, 
                        message: 'An account with this email or username already exists. Please try a different email or username, or login if you already have an account.' 
                    };
                } else if (errorMessage === 'Please provide all required fields') {
                    return { 
                        success: false, 
                        message: 'Please fill in all required fields.' 
                    };
                } else {
                    return { 
                        success: false, 
                        message: errorMessage || 'Invalid registration data. Please check your information and try again.' 
                    };
                }
            } else if (error.code === 'NETWORK_ERROR' || !error.response) {
                return { 
                    success: false, 
                    message: 'Unable to connect to server. Please check your internet connection and try again.' 
                };
            } else {
                const message = error.response?.data?.message || 'Registration failed. Please try again.';
                return { success: false, message };
            }
        }
    };

    // Function to update user details
    const updateUser = async (newDetails) => {
        try {
            const response = await authAPI.updateProfile(newDetails);
            if (response.success) {
                const userWithLogos = {
                    ...response.user,
                    platforms: addLogosToPlatforms(response.user.platforms)
                };
                setUser(userWithLogos);
                localStorage.setItem('user', JSON.stringify(userWithLogos));
                return { success: true, message: response.message };
            }
            return { success: false, message: response.message };
        } catch (error) {
            const message = error.response?.data?.message || 'Update failed. Please try again.';
            return { success: false, message };
        }
    };

    // Function to refresh user data
    const refreshUser = async () => {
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
        } catch (error) {
            console.error('Failed to refresh user data:', error);
        }
    };

    const value = { 
        user, 
        loading, 
        login, 
        logout, 
        signup, 
        updateUser, 
        refreshUser 
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};