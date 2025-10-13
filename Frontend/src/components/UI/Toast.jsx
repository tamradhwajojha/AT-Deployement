import React, { useState, useEffect } from 'react';

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(() => onClose(), 300); // Wait for animation to complete
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(() => onClose(), 300);
    };

    const getToastStyles = () => {
        switch (type) {
            case 'success':
                return 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 text-green-900';
            case 'error':
                return 'bg-gradient-to-r from-red-50 to-rose-50 border-red-300 text-red-900';
            case 'info':
                return 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300 text-blue-900';
            case 'warning':
                return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300 text-yellow-900';
            default:
                return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300 text-gray-900';
        }
    };

    const getIcon = () => {
        const iconClass = "w-5 h-5";
        const iconColor = type === 'success' ? 'text-green-600' : 
                         type === 'error' ? 'text-red-600' : 
                         type === 'info' ? 'text-blue-600' : 
                         type === 'warning' ? 'text-yellow-600' : 'text-gray-600';
        
        switch (type) {
            case 'success':
                return (
                    <svg className={`${iconClass} ${iconColor}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                );
            case 'error':
                return (
                    <svg className={`${iconClass} ${iconColor}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                );
            case 'info':
                return (
                    <svg className={`${iconClass} ${iconColor}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                );
            case 'warning':
                return (
                    <svg className={`${iconClass} ${iconColor}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                );
            default:
                return null;
        }
    };

    return (
        <div className={`fixed top-6 right-6 z-50 transform transition-all duration-500 ease-in-out ${
            isVisible ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'
        }`}>
            <div className={`max-w-md w-full shadow-2xl rounded-xl pointer-events-auto ring-1 ring-black ring-opacity-10 overflow-hidden border-2 ${getToastStyles()}`}>
                <div className="p-5">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                type === 'success' ? 'bg-green-100' : 
                                type === 'error' ? 'bg-red-100' : 
                                type === 'info' ? 'bg-blue-100' : 
                                type === 'warning' ? 'bg-yellow-100' : 'bg-gray-100'
                            }`}>
                                {getIcon()}
                            </div>
                        </div>
                        <div className="ml-4 flex-1">
                            <p className="text-sm font-semibold leading-5">
                                {message}
                            </p>
                        </div>
                        <div className="ml-4 flex-shrink-0">
                            <button
                                className="rounded-full p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
                                onClick={handleClose}
                            >
                                <span className="sr-only">Close</span>
                                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Toast;
