import React, { useEffect, useState } from 'react';
import {
    Dashboard,
    People,
    NaturePeople,
    Spa,
    PendingActions,
    History,
    ShoppingBagOutlined,
    ProductionQuantityLimits,
    HomeOutlined,
} from '@mui/icons-material';
import { useAuth } from '../../hooks/AuthContext';
import Details from '../home/Details';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, Tag } from 'lucide-react';
import { FaLeaf } from 'react-icons/fa';
import { DEMO_MODE } from '../../mock/demoData';

const MenuDrawer: React.FC = () => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState<string>(() => {
        return localStorage.getItem('currentPage') || 'home';
    });
    const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 768 : true
    );

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setDrawerOpen(false);
            } else {
                setDrawerOpen(true);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    const [open, setOpen] = useState<{ [key: string]: boolean }>({
        dashboard: true,
        employees: false,
        customers: false,
        services: false,
        appointments: false,
        products: false,
        orders: false,
        history: false,
    });

    const { user } = useAuth();
    const handleToggle = (menu: string) => {
        setOpen((prevState) => ({ ...prevState, [menu]: !prevState[menu] }));
    };

    const toggleDrawer = () => setDrawerOpen(!drawerOpen);
    const handleNavigation = (page: string, index: number) => {
        if (window.innerWidth < 768) {
            setDrawerOpen(false);
        }
        setCurrentPage(page);
        setActiveIndex(index);
        localStorage.setItem('currentPage', page);
    };

    const navItemClass = (isActive: boolean) =>
        `flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-all duration-150 ${
            isActive
                ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800/70 dark:hover:text-white'
        }`;

    const sectionBtnClass =
        'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-stone-800 transition hover:bg-stone-200/60 dark:text-stone-200 dark:hover:bg-stone-800/60';

    return (
        <div className="relative flex w-full flex-1 overflow-hidden bg-[#FAF8F5] text-stone-900 dark:bg-[#0F1412] dark:text-stone-100">
            {DEMO_MODE || user?.roles === 'staff' || user?.roles === 'admin' ? (
                <>
                    {/* Mobile Backdrop */}
                    {drawerOpen && (
                        <div
                            onClick={() => setDrawerOpen(false)}
                            className="fixed inset-0 top-14 z-40 bg-black/40 backdrop-blur-[1px] md:hidden"
                        />
                    )}

                    {/* Sidebar */}
                    <aside
                        className={`fixed top-14 bottom-0 left-0 z-50 flex flex-shrink-0 flex-col border-r border-stone-200/80 bg-[#F3EFEA] transition-all duration-300 dark:border-stone-800 dark:bg-[#141B18] md:static md:z-auto md:bg-[#F3EFEA]/75 ${
                            drawerOpen
                                ? 'w-72 translate-x-0'
                                : 'w-72 -translate-x-full md:w-0 md:translate-x-0 md:border-r-0 md:overflow-hidden'
                        }`}
                        style={{ height: 'calc(100vh - 56px)' }}
                    >
                        {/* Collapse Button */}
                        <div className="flex items-center justify-between px-3 py-2.5 border-b border-stone-200/60 dark:border-stone-800/60">
                            <span className="px-2 text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                                Điều hướng
                            </span>
                            <button
                                onClick={toggleDrawer}
                                title={drawerOpen ? 'Thu gọn menu' : 'Mở menu'}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200/80 bg-white/80 text-stone-600 shadow-sm transition hover:bg-white hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                            >
                                <PanelLeftClose className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Nav Links */}
                        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                            {/* Trang chủ */}
                            <button
                                className={navItemClass(currentPage === 'home')}
                                onClick={() => handleNavigation('home', 0)}
                            >
                                <HomeOutlined fontSize="small" className="mr-2.5 opacity-80" />
                                <span>Tổng quan Spa</span>
                            </button>

                            {/* Dashboard */}
                            {(DEMO_MODE || user?.roles === 'staff' || user?.roles === 'admin') && (
                                <div>
                                    <button onClick={() => handleToggle('dashboard')} className={sectionBtnClass}>
                                        <span className="flex items-center gap-2.5">
                                            <Dashboard fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                            <span>Thống kê &amp; Báo cáo</span>
                                        </span>
                                        {open.dashboard ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                    </button>
                                    {open.dashboard && (
                                        <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                            <button className={navItemClass(activeIndex === 2)} onClick={() => handleNavigation('tktc', 2)}>
                                                Tài chính
                                            </button>
                                            <button className={navItemClass(activeIndex === 33)} onClick={() => handleNavigation('dichvutk', 33)}>
                                                Dịch vụ
                                            </button>
                                            <button className={navItemClass(activeIndex === 34)} onClick={() => handleNavigation('hsnv', 34)}>
                                                Hiệu suất nhân viên
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Quản lý nhân viên */}
                            {(DEMO_MODE || user?.roles === 'admin') && (
                                <div>
                                    <button onClick={() => handleToggle('employees')} className={sectionBtnClass}>
                                        <span className="flex items-center gap-2.5">
                                            <People fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                            <span>Nhân sự</span>
                                        </span>
                                        {open.employees ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                    </button>
                                    {open.employees && (
                                        <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                            <button className={navItemClass(activeIndex === 4)} onClick={() => handleNavigation('themNV', 4)}>
                                                Thêm nhân viên mới
                                            </button>
                                            <button className={navItemClass(activeIndex === 5)} onClick={() => handleNavigation('danhsachNV', 5)}>
                                                Danh sách nhân viên
                                            </button>
                                            <button className={navItemClass(activeIndex === 21)} onClick={() => handleNavigation('danhsachTaiKhoanNV', 21)}>
                                                Tài khoản nhân viên
                                            </button>
                                            <button className={navItemClass(activeIndex === 6)} onClick={() => handleNavigation('phancongNV', 6)}>
                                                Phân công nhân viên
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Quản lý khách hàng */}
                            {(DEMO_MODE || user?.roles === 'staff' || user?.roles === 'admin') && (
                                <div>
                                    <button onClick={() => handleToggle('customers')} className={sectionBtnClass}>
                                        <span className="flex items-center gap-2.5">
                                            <NaturePeople fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                            <span>Khách hàng</span>
                                        </span>
                                        {open.customers ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                    </button>
                                    {open.customers && (
                                        <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                            <button className={navItemClass(activeIndex === 7)} onClick={() => handleNavigation('themKH', 7)}>
                                                Thêm khách hàng mới
                                            </button>
                                            <button className={navItemClass(activeIndex === 8)} onClick={() => handleNavigation('danhsachKH', 8)}>
                                                Danh sách khách hàng
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Quản lý dịch vụ */}
                            <div>
                                <button onClick={() => handleToggle('services')} className={sectionBtnClass}>
                                    <span className="flex items-center gap-2.5">
                                        <Spa fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                        <span>Dịch vụ Spa</span>
                                    </span>
                                    {open.services ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                </button>
                                {open.services && (
                                    <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                        {(DEMO_MODE || user?.roles === 'admin') && (
                                            <button className={navItemClass(activeIndex === 9)} onClick={() => handleNavigation('themSPA', 9)}>
                                                Thêm dịch vụ mới
                                            </button>
                                        )}
                                        <button className={navItemClass(activeIndex === 10)} onClick={() => handleNavigation('dichvuSPA', 10)}>
                                            Danh sách dịch vụ
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Quản lý lịch hẹn */}
                            <div>
                                <button onClick={() => handleToggle('appointments')} className={sectionBtnClass}>
                                    <span className="flex items-center gap-2.5">
                                        <PendingActions fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                        <span>Lịch hẹn</span>
                                    </span>
                                    {open.appointments ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                </button>
                                {open.appointments && (
                                    <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                        <button className={navItemClass(activeIndex === 11)} onClick={() => handleNavigation('themLH', 11)}>
                                            Đặt lịch hẹn
                                        </button>
                                        <button className={navItemClass(activeIndex === 12)} onClick={() => handleNavigation('danhsachLH', 12)}>
                                            Danh sách lịch hẹn
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Quản lý sản phẩm */}
                            <div>
                                <button onClick={() => handleToggle('products')} className={sectionBtnClass}>
                                    <span className="flex items-center gap-2.5">
                                        <ProductionQuantityLimits fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                        <span>Sản phẩm</span>
                                    </span>
                                    {open.products ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                </button>
                                {open.products && (
                                    <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                        {(DEMO_MODE || user?.roles === 'admin') && (
                                            <button className={navItemClass(activeIndex === 13)} onClick={() => handleNavigation('themSP', 13)}>
                                                Thêm sản phẩm
                                            </button>
                                        )}
                                        <button className={navItemClass(activeIndex === 14)} onClick={() => handleNavigation('danhsachSP', 14)}>
                                            Danh sách sản phẩm
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Quản lý đơn hàng */}
                            <div>
                                <button onClick={() => handleToggle('orders')} className={sectionBtnClass}>
                                    <span className="flex items-center gap-2.5">
                                        <ShoppingBagOutlined fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                        <span>Đơn hàng</span>
                                    </span>
                                    {open.orders ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                </button>
                                {open.orders && (
                                    <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                        <button className={navItemClass(activeIndex === 15)} onClick={() => handleNavigation('themDH', 15)}>
                                            Giỏ hàng
                                        </button>
                                        <button className={navItemClass(activeIndex === 16)} onClick={() => handleNavigation('danhsachDH', 16)}>
                                            Danh sách đơn hàng
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Lịch sử */}
                            <div>
                                <button onClick={() => handleToggle('history')} className={sectionBtnClass}>
                                    <span className="flex items-center gap-2.5">
                                        <History fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                        <span>Lịch sử giao dịch</span>
                                    </span>
                                    {open.history ? <ChevronDown className="h-4 w-4 text-stone-400" /> : <ChevronRight className="h-4 w-4 text-stone-400" />}
                                </button>
                                {open.history && (
                                    <div className="ml-4 mt-1 space-y-1 border-l border-stone-300/70 pl-3 dark:border-stone-700">
                                        <button className={navItemClass(activeIndex === 40)} onClick={() => handleNavigation('lsdv', 40)}>
                                            Thanh toán dịch vụ
                                        </button>
                                        <button className={navItemClass(activeIndex === 41)} onClick={() => handleNavigation('lsdh', 41)}>
                                            Thanh toán đơn hàng
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Mã giảm giá */}
                            <button
                                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                                    activeIndex === 42 || currentPage === 'giamgia'
                                        ? 'bg-[#1B4332] text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412]'
                                        : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800/70'
                                }`}
                                onClick={() => handleNavigation('giamgia', 42)}
                            >
                                <Tag className={`h-4 w-4 ${activeIndex === 42 || currentPage === 'giamgia' ? 'text-current' : 'text-[#1B4332] dark:text-[#C5A059]'}`} />
                                <span>Mã giảm giá</span>
                            </button>
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="flex flex-1 min-w-0 flex-col overflow-hidden">
                        {!drawerOpen && (
                            <div className="flex items-center gap-2 border-b border-stone-200/70 dark:border-stone-800/70 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-2 sm:px-6">
                                <button
                                    type="button"
                                    onClick={toggleDrawer}
                                    title="Mở menu"
                                    className="inline-flex items-center gap-2 rounded-lg border border-stone-200/80 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
                                >
                                    <PanelLeftOpen className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
                                    <span>Menu</span>
                                </button>
                            </div>
                        )}
                        <div className="flex-1 overflow-y-auto">
                            <Details currentPage={currentPage} onNavigate={handleNavigation} />
                        </div>
                    </main>
                </>
            ) : (
                <div className="flex h-[70vh] w-full items-center justify-center">
                    <FaLeaf className="mr-2 text-emerald-600 size-6" />
                    <span className="text-stone-600 text-base">Bạn không có quyền truy cập trang này</span>
                </div>
            )}
        </div>
    );
};

export default MenuDrawer;
