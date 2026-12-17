import { AccountCircleOutlined, LogoutOutlined, SettingsOutlined } from '@mui/icons-material';
import { Avatar } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthContext';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { logout } from '../../service/apiAuth';
import { DEMO_MODE, resetDemoDb } from '../../mock/demoData';

const Bar: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { login, user, logoutContext } = useAuth();
    const navigation = useNavigate();

    const toggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
    };

    const handleLogin = () => {
        navigation('/login');
    };

    const handleRegister = () => {
        navigation('/register');
    };

    const handleProfile = () => {
        setIsMenuOpen(false);
        navigation('/profile');
    };

    const handleSettings = () => {
        setIsMenuOpen(false);
        navigation('/settings');
    };

    const handleLogout = async () => {
        try {
            await logout();
            logoutContext();
            setIsMenuOpen(false);
        } catch (error: unknown) {
            console.error('Logout error:', error);
        }
    };

    const handleSwitchRole = (role: 'admin' | 'staff') => {
        if (!user) return;
        const updatedUser = { ...user, roles: role, role };
        login(updatedUser);
        setIsMenuOpen(false);
    };

    const handleResetDemo = () => {
        resetDemoDb();
        setIsMenuOpen(false);
        window.location.reload();
    };

    useEffect(() => {
        if (!user) {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                login(JSON.parse(storedUser));
            }
        }
    }, [user, login]);

    return (
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-stone-200 bg-white/95 px-4 sm:px-6 backdrop-blur-sm dark:border-stone-800 dark:bg-[#0F1412]/95 text-stone-900 dark:text-stone-100">
            {/* Brand */}
            <button
                type="button"
                onClick={() => navigation('/')}
                className="flex items-center gap-2.5 text-left focus:outline-none"
            >
                <span className="text-[15px] font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                    SPA Royal
                </span>
            </button>

            {/* Right Controls */}
            {!user ? (
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleLogin}
                        className="rounded-md bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
                    >
                        Đăng nhập
                    </button>
                    <button
                        onClick={handleRegister}
                        className="rounded-md border border-stone-200 px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                        Đăng ký
                    </button>
                </div>
            ) : (
                <div className="relative">
                    <button
                        type="button"
                        onClick={toggleMenu}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 transition hover:bg-stone-100 dark:hover:bg-stone-800/70"
                    >
                        <Avatar
                            alt={user?.name || 'Admin'}
                            src={user?.imageUrl}
                            sx={{ width: 26, height: 26 }}
                        />
                        <span className="hidden sm:inline text-[13px] font-medium text-stone-700 dark:text-stone-200">
                            {user?.name || 'Quản trị viên'}
                        </span>
                        <ChevronDown className={`h-3.5 w-3.5 text-stone-400 transition-transform duration-150 ${isMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isMenuOpen && (
                        <div
                            className="absolute right-0 mt-1.5 w-52 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-lg ring-1 ring-black/5 dark:border-stone-800 dark:bg-stone-900"
                            style={{ zIndex: 1000 }}
                        >
                            <div className="border-b border-stone-100 px-3.5 py-2.5 dark:border-stone-800">
                                <p className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                                    {user?.name || 'Quản trị viên'}
                                </p>
                                <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                    {user?.email || 'admin@sparoyal.vn'}
                                </p>
                            </div>
                            <ul className="py-1 text-xs">
                                <li>
                                    <button
                                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                                        onClick={handleProfile}
                                    >
                                        <AccountCircleOutlined fontSize="small" className="text-stone-400" />
                                        <span>Thông tin cá nhân</span>
                                    </button>
                                </li>
                                <li>
                                    <button
                                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                                        onClick={handleSettings}
                                    >
                                        <SettingsOutlined fontSize="small" className="text-stone-400" />
                                        <span>Cài đặt</span>
                                    </button>
                                </li>
                                {DEMO_MODE && (
                                    <>
                                        <li className="mt-1 border-t border-stone-100 px-3.5 py-2 dark:border-stone-800">
                                            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-stone-400">
                                                Vai trò Demo
                                            </p>
                                            <div className="grid grid-cols-2 gap-1 rounded-md bg-stone-100 p-0.5 dark:bg-stone-800">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSwitchRole('admin')}
                                                    className={`rounded py-1 text-[11px] font-medium transition ${
                                                        user?.roles === 'admin'
                                                            ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white'
                                                            : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                                                    }`}
                                                >
                                                    Admin
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSwitchRole('staff')}
                                                    className={`rounded py-1 text-[11px] font-medium transition ${
                                                        user?.roles === 'staff'
                                                            ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white'
                                                            : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                                                    }`}
                                                >
                                                    Staff
                                                </button>
                                            </div>
                                        </li>
                                        <li>
                                            <button
                                                type="button"
                                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                                                onClick={handleResetDemo}
                                            >
                                                <RotateCcw className="h-4 w-4 text-stone-400" />
                                                <span>Khôi phục dữ liệu mẫu</span>
                                            </button>
                                        </li>
                                    </>
                                )}
                                <li className="mt-1 border-t border-stone-100 pt-1 dark:border-stone-800">
                                    <button
                                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                        onClick={handleLogout}
                                    >
                                        <LogoutOutlined fontSize="small" />
                                        <span>Đăng xuất</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
};

export default Bar;
