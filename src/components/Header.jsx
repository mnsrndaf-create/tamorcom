import React from 'react';
import { LayoutGrid, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ onHomeClick, onLoginClick, siteLogo }) => {
    const { user, signOut, loading: authLoading, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleDashboardRedirect = () => {
        if (isAdmin) {
            navigate('/admin-dashboard');
        } else {
            // This case should ideally not happen if only admin can log in.
            // But as a fallback, do nothing or redirect to home.
            navigate('/');
        }
    };

    return (
        <header className="wavy-header sticky top-0 z-40 text-white">
            <div className="max-w-full lg:max-w-7xl mx-auto w-full flex items-center justify-between px-4 py-3">
                {authLoading ? (
                    <div className="w-10 h-10 bg-white/20 animate-pulse rounded-full"></div>
                ) : user && isAdmin ? (
                    <div className="flex items-center gap-2">
                         <button onClick={handleDashboardRedirect} className="flex items-center gap-2 bg-blue-600/80 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm font-medium border border-white/20">
                            لوحة التحكم
                        </button>
                        <button onClick={signOut} className="flex items-center gap-2 bg-red-500/80 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm font-medium border border-white/20">
                            <LogOut size={16} />
                            خروج
                        </button>
                    </div>
                ) : (
                    <button onClick={onLoginClick} className="flex items-center justify-center w-10 h-10 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium border border-white/30 shadow-md">
                        <Shield size={20} />
                    </button>
                )}
            
                <button onClick={onHomeClick} className="flex flex-col items-center justify-center hover:text-yellow-300 transition-colors">
                    <LayoutGrid size={24} />
                    <span className="text-xs font-medium">الرئيسية</span>
                </button>
            
                <Link to="/" className="flex items-center justify-center">
                    {siteLogo ? (
                        <img src={siteLogo} alt="شعار الموقع" className="h-10 w-auto" />
                    ) : (
                        <img src="https://horizons-cdn.hostinger.com/e4607847-d795-4dfa-8f38-f98cfcf4a7e3/2dbf589db85a71af5baf839f70b4807d.png" alt="شعار تمور كوم" className="h-10 w-auto" />
                    )}
                </Link>
            </div>
        </header>
    );
};

export default Header;