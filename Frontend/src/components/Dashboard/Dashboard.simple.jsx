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

    console.log('Dashboard rendering - user:', user);
    console.log('UserStats:', userStats);

    // Chart data for platform distribution (pie chart)
    const platformDistributionData = {
        labels: user?.platforms ? Object.keys(user.platforms).map(key => 
            key.charAt(0).toUpperCase() + key.slice(1)
        ) : [],
        datasets: [{
            data: user?.platforms ? Object.values(user.platforms).map(p => p.totalSolved || 0) : [],
            backgroundColor: [
                '#6366f1', // LeetCode - Blue
                '#f97316', // GFG - Orange  
                '#8b5cf6', // Codeforces - Purple
                '#ef4444'  // CodeChef - Red
            ],
            hoverOffset: 10,
            borderWidth: 2,
            borderColor: '#ffffff'
        }]
    };

    // Chart data for platform problems (bar chart)
    const platformProblemsData = {
        labels: user?.platforms ? Object.keys(user.platforms).map(key => 
            key.charAt(0).toUpperCase() + key.slice(1)
        ) : [],
        datasets: [{
            label: 'Problems Solved',
            data: user?.platforms ? Object.values(user.platforms).map(p => p.totalSolved || 0) : [],
            backgroundColor: [
                '#6366f1', // LeetCode - Blue
                '#f97316', // GFG - Orange  
                '#8b5cf6', // Codeforces - Purple
                '#ef4444'  // CodeChef - Red
            ],
            borderColor: [
                '#4f46e5',
                '#ea580c', 
                '#7c3aed',
                '#dc2626'
            ],
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    font: {
                        size: 12,
                        weight: 'bold'
                    }
                }
            }
        }
    };

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f3f4f6'
                },
                ticks: {
                    font: {
                        weight: 'bold'
                    }
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: {
                        weight: 'bold'
                    }
                }
            }
        }
    };

    return (
        <div className="space-y-8">
            <section className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-xl shadow-lg mb-8">
                <h2 className="text-3xl font-bold mb-2">Welcome, {user?.username || 'User'}!</h2>
                <p className="text-lg">Track your coding progress across all platforms.</p>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <SummaryStats user={user} userStats={userStats} />
                
                <Card className="flex flex-col items-center justify-center">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Platform Distribution</h3>
                    <div className="w-full h-64">
                        <Pie 
                            data={platformDistributionData} 
                            options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: {
                                        display: true,
                                        text: 'Problems by Platform',
                                        font: {
                                            size: 16,
                                            weight: 'bold'
                                        }
                                    }
                                }
                            }}
                        />
                    </div>
                </Card>
                
                <Card className="flex flex-col items-center justify-center">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Platform Problems</h3>
                    <div className="w-full h-64">
                        <Bar 
                            data={platformProblemsData} 
                            options={barChartOptions}
                        />
                    </div>
                </Card>
            </section>

            <section className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Platform Activity</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {user?.platforms ? Object.entries(user.platforms).map(([key, data]) => (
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
