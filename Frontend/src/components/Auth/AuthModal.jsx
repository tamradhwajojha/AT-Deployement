import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

const AuthModal = () => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [message, setMessage] = useState({ text: '', isError: false });
    const [loading, setLoading] = useState(false);
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showSignupPassword, setShowSignupPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { login, signup } = useAuth();
    const { showSuccess, showError } = useToast();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', isError: false });
        
        const email = e.target.loginEmail.value;
        const password = e.target.loginPassword.value;
        
        // Basic validation
        if (!email || !password) {
            setMessage({ text: 'Please enter both email and password.', isError: true });
            setLoading(false);
            return;
        }
        
        if (!email.includes('@')) {
            setMessage({ text: 'Please enter a valid email address.', isError: true });
            setLoading(false);
            return;
        }
        
        try {
            const result = await login(email, password);
            if (result.success) {
                // Show success toast
                showSuccess('Welcome back! Login successful!', 2500);
                // Clear any existing messages
                setMessage({ text: '', isError: false });
            } else {
                // Show error toast and form message
                showError(result.message, 4000);
                setMessage({ text: result.message, isError: true });
            }
        } catch (error) {
            console.error('Login error:', error);
            const errorMessage = 'An unexpected error occurred. Please try again.';
            showError(errorMessage, 4000);
            setMessage({ text: errorMessage, isError: true });
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', isError: false });
        
        const username = e.target.signupUsername.value;
        const email = e.target.signupEmail.value;
        const password = e.target.signupPassword.value;
        const confirmPassword = e.target.confirmPassword.value;

        // Basic validation
        if (!username || !email || !password || !confirmPassword) {
            setMessage({ text: 'Please fill in all fields.', isError: true });
            setLoading(false);
            return;
        }

        if (username.length < 3) {
            setMessage({ text: 'Username must be at least 3 characters long.', isError: true });
            setLoading(false);
            return;
        }

        if (!email.includes('@')) {
            setMessage({ text: 'Please enter a valid email address.', isError: true });
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setMessage({ text: 'Password must be at least 6 characters long.', isError: true });
            setLoading(false);
            return;
        }

        if (password !== confirmPassword) {
            setMessage({ text: 'Passwords do not match.', isError: true });
            setLoading(false);
            return;
        }

        try {
            const result = await signup(username, email, password);
            
            if (result.success) {
                // Show success toast
                showSuccess('Account created! Welcome!', 2500);
                setMessage({ text: result.message, isError: false });
                setIsLoginView(true); // Switch to login view after successful signup
            } else {
                // Show error toast and form message
                showError(result.message, 4000);
                setMessage({ text: result.message, isError: true });
            }
        } catch (error) {
            console.error('Signup error caught in form:', error);
            const errorMessage = 'An unexpected error occurred. Please try again.';
            showError(errorMessage, 4000);
            setMessage({ text: errorMessage, isError: true });
        } finally {
            setLoading(false);
        }
    };

    const activeTabClasses = "border-indigo-500 text-indigo-600";
    const inactiveTabClasses = "border-transparent text-gray-600";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md mx-4 transform transition-all duration-300 scale-100">
                <h2 className="text-3xl font-bold text-gray-800 mb-6">Welcome</h2>
                <div className="flex mb-6 border-b border-gray-200">
                    <button onClick={() => setIsLoginView(true)} className={`flex-1 py-3 text-center text-lg font-semibold hover:border-indigo-500 focus:outline-none transition-colors duration-200 ${isLoginView ? activeTabClasses : inactiveTabClasses}`}>
                        Login
                    </button>
                    <button onClick={() => setIsLoginView(false)} className={`flex-1 py-3 text-center text-lg font-semibold hover:border-indigo-500 focus:outline-none transition-colors duration-200 ${!isLoginView ? activeTabClasses : inactiveTabClasses}`}>
                        Sign Up
                    </button>
                </div>

                {isLoginView ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label htmlFor="loginEmail" className="block text-gray-700 text-sm font-medium mb-2">Email</label>
                            <input type="email" id="loginEmail" name="loginEmail" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200" placeholder="Enter your email" autoComplete="username" required />
                        </div>
                        <div>
                            <label htmlFor="loginPassword" className="block text-gray-700 text-sm font-medium mb-2">Password</label>
                            <div className="relative">
                                <input 
                                    type={showLoginPassword ? "text" : "password"} 
                                    id="loginPassword" 
                                    name="loginPassword" 
                                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200" 
                                    placeholder="Enter your password" 
                                    autoComplete="current-password" 
                                    required 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                >
                                    {showLoginPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-white font-bold rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                        
                        {/* Help text */}
                        <p className="text-xs text-gray-500 text-center mt-2">
                            Don't have an account? 
                            <button 
                                type="button" 
                                onClick={() => setIsLoginView(false)}
                                className="text-indigo-600 hover:text-indigo-800 ml-1 underline"
                            >
                                Sign up here
                            </button>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleSignup} className="space-y-4">
                        <div>
                            <label htmlFor="signupUsername" className="block text-gray-700 text-sm font-medium mb-2">Username</label>
                            <input type="text" id="signupUsername" name="signupUsername" className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Choose a username" autoComplete="username" required />
                        </div>
                        <div>
                            <label htmlFor="signupEmail" className="block text-gray-700 text-sm font-medium mb-2">Email</label>
                            <input type="email" id="signupEmail" name="signupEmail" className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Enter your email" autoComplete="email" required />
                        </div>
                        <div>
                            <label htmlFor="signupPassword" className="block text-gray-700 text-sm font-medium mb-2">Password</label>
                            <div className="relative">
                                <input 
                                    type={showSignupPassword ? "text" : "password"} 
                                    id="signupPassword" 
                                    name="signupPassword" 
                                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200" 
                                    placeholder="Create a password" 
                                    autoComplete="new-password" 
                                    required 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                >
                                    {showSignupPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className="block text-gray-700 text-sm font-medium mb-2">Confirm Password</label>
                            <div className="relative">
                                <input 
                                    type={showConfirmPassword ? "text" : "password"} 
                                    id="confirmPassword" 
                                    name="confirmPassword" 
                                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200" 
                                    placeholder="Confirm your password" 
                                    autoComplete="new-password" 
                                    required 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                >
                                    {showConfirmPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-white font-bold rounded-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? 'Creating Account...' : 'Sign Up'}
                        </button>
                        
                        {/* Help text */}
                        <p className="text-xs text-gray-500 text-center mt-2">
                            Already have an account? 
                            <button 
                                type="button" 
                                onClick={() => setIsLoginView(true)}
                                className="text-indigo-600 hover:text-indigo-800 ml-1 underline"
                            >
                                Login here
                            </button>
                        </p>
                    </form>
                )}

                {message.text && (
                    <div className={`mt-4 p-3 rounded-lg border ${
                        message.isError 
                            ? 'bg-red-50 border-red-200 text-red-700' 
                            : 'bg-green-50 border-green-200 text-green-700'
                    }`}>
                        <div className="flex items-center justify-center space-x-2">
                            {message.isError ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            )}
                            <span className="text-sm font-medium">{message.text}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AuthModal;