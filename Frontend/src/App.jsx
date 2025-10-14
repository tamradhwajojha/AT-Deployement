import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import AuthModal from './components/Auth/AuthModal';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import SettingsPage from './pages/SettingsPage';
import PlatformDetailsPage from './pages/PlatformDetailsPage';
import CodeforcesProfilePage from './pages/CodeforcesProfilePage';
import LeetCodeProfilePage from './pages/LeetCodeProfilePage';
import GeeksforGeeksProfilePage from './pages/GeeksforGeeksProfilePage';
import CodeChefProfilePage from './pages/CodeChefProfilePage';

function App() {
    const { user, loading } = useAuth();

    // Show loading spinner while checking authentication
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-f0f2f5">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <AuthModal />;
    }

    return (
        <div className="min-h-screen flex flex-col bg-f0f2f5">
            <Navbar />
            <main className="flex-1 p-6 overflow-y-auto">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/platform/:platformKey" element={<PlatformDetailsPage />} />
                    <Route path="/codeforces/:username" element={<CodeforcesProfilePage />} />
                    <Route path="/leetcode/:username" element={<LeetCodeProfilePage />} />
                    <Route path="/gfg/:username" element={<GeeksforGeeksProfilePage />} />
                    <Route path="/codechef/:username" element={<CodeChefProfilePage />} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
            <Footer />
            <Analytics />
        </div>
    );
}

export default App;