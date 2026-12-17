import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  TrendingUp,
  Users,
  ChevronLeft,
  ChevronRight,
  Plus,
  ListChecks,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react';
import { getDemoDb } from '../../mock/demoData';

interface PageDetailProps {
  onNavigate?: (page: string, index: number) => void;
}

const heroSlides = [
  {
    url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1400&fit=crop',
    eyebrow: 'SPA ROYAL · TỔNG QUAN ĐIỀU HÀNH',
    title: 'Nghệ Thuật Trị Liệu & Tái Tạo Năng Lượng',
    subtitle: 'Không gian tĩnh lặng, kết hợp tinh hoa thảo dược phương Đông và kỹ thuật trị liệu hiện đại.',
  },
  {
    url: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=1400&fit=crop',
    eyebrow: 'HIMALAYA HOT STONE',
    title: 'Cân Bằng Thân – Tâm – Trí',
    subtitle: 'Liệu trình đá nóng Himalaya và tinh dầu nguyên chất cá nhân hóa theo từng thể trạng.',
  },
  {
    url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1400&fit=crop',
    eyebrow: 'SKIN & RADIANCE',
    title: 'Chăm Sóc Da Chuyên Sâu Chuẩn Y Khoa',
    subtitle: 'Phục hồi vẻ rạng rỡ tự nhiên với tinh chất Collagen 24K và công nghệ điện di lạnh.',
  },
];

const statusBadge = (status: string) => {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
    case 'PAID':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    case 'COMPLETED':
      return 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    default:
      return 'bg-stone-100 text-stone-600 border-stone-200';
  }
};

const statusLabel = (status: string) => {
  switch (status) {
    case 'SCHEDULED':
      return 'Chờ phục vụ';
    case 'PAID':
      return 'Đã thanh toán';
    case 'COMPLETED':
      return 'Hoàn thành';
    case 'CANCELLED':
      return 'Đã hủy';
    default:
      return status;
  }
};

const PageDetail: React.FC<PageDetailProps> = ({ onNavigate }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const db = getDemoDb();

  const totalRevenue = db.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const activeServices = db.services.filter((s) => s.status === 'ACTIVE');
  const scheduledCount = db.appointments.filter((a) => a.status === 'SCHEDULED').length;
  const recentAppointments = db.appointments.slice(0, 5);
  const activeStaffs = db.staffs.filter((s) => s.status === 'ACTIVE').slice(0, 5);
  const recentPayments = db.payments.slice(0, 4);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % heroSlides.length);
  };

  const prevImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    const interval = setInterval(nextImage, 6000);
    return () => clearInterval(interval);
  }, []);

  const currentSlide = heroSlides[currentIndex];

  return (
    <div className="w-full space-y-6">
      {/* Compact Editorial Hero Banner */}
      <section className="relative h-[220px] sm:h-[260px] w-full overflow-hidden rounded-xl border border-stone-200/80 dark:border-stone-800">
        <img
          src={currentSlide.url}
          alt={currentSlide.title}
          className="h-full w-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1412]/85 via-[#0F1412]/40 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-[#FAF8F5]">
          <h2 className="max-w-2xl text-2xl sm:text-3xl font-semibold leading-tight tracking-tight">
            {currentSlide.title}
          </h2>
          <p className="mt-1.5 max-w-xl text-xs sm:text-sm text-stone-200/90 line-clamp-2">
            {currentSlide.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={prevImage}
          aria-label="Slide trước"
          className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={nextImage}
          aria-label="Slide tiếp theo"
          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="absolute bottom-5 right-6 flex items-center gap-1.5">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Chuyển tới ảnh ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === index ? 'w-5 bg-[#C5A059]' : 'w-1.5 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* KPI Overview Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200/80 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-[11px] font-medium uppercase tracking-wider">Lịch hẹn chờ phục vụ</span>
            <Calendar className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {scheduledCount}
          </p>
          <p className="mt-1 text-xs text-stone-500">Tổng {db.appointments.length} lịch hẹn</p>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-[11px] font-medium uppercase tracking-wider">Doanh thu dịch vụ</span>
            <TrendingUp className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {totalRevenue.toLocaleString('vi-VN')} <span className="text-sm font-normal text-stone-500">₫</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">{db.payments.length} giao dịch đã thanh toán</p>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-[11px] font-medium uppercase tracking-wider">Khách hàng</span>
            <Users className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {db.customers.length}
          </p>
          <p className="mt-1 text-xs text-stone-500">{db.staffs.length} chuyên viên trị liệu</p>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-[11px] font-medium uppercase tracking-wider">Liệu trình hoạt động</span>
            <Sparkles className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {activeServices.length}
          </p>
          <p className="mt-1 text-xs text-stone-500">{db.products.length} sản phẩm chăm sóc</p>
        </div>
      </section>

      {/* Quick Actions */}
      {onNavigate && (
        <section className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('themLH', 11)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Đặt lịch hẹn mới</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('danhsachLH', 12)}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Danh sách lịch hẹn</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('themDH', 15)}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Tạo đơn hàng</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tktc', 2)}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Báo cáo tài chính</span>
          </button>
        </section>
      )}

      {/* Operations Grid: Upcoming Appointments (2/3) + Active Staff (1/3) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Upcoming / Recent Appointments */}
        <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Lịch hẹn gần đây
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('danhsachLH', 12)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline dark:text-[#C5A059]"
              >
                <span>Xem tất cả</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
            {recentAppointments.map((app) => (
              <div
                key={app.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                    {app.userId?.name || app.gustName || 'Khách vãng lai'}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 truncate">
                    {app.serviceIds.map((s) => s.name).join(', ')}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 flex-shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium tabular-nums text-stone-900 dark:text-stone-100">
                      {app.totalPrice.toLocaleString('vi-VN')} ₫
                    </p>
                    <p className="text-[11px] tabular-nums text-stone-400">
                      {new Date(app.appointmentDateTime).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadge(app.status)}`}
                  >
                    {statusLabel(app.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Staff */}
        <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Chuyên viên sẵn sàng
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('danhsachNV', 5)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline dark:text-[#C5A059]"
              >
                <span>Nhân sự</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
            {activeStaffs.map((staff) => (
              <div key={staff.staffId} className="flex items-center gap-3 px-5 py-3">
                <img
                  src={staff.imageUrl}
                  alt={staff.name}
                  className="h-8 w-8 rounded-full object-cover border border-stone-200 dark:border-stone-700"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                    {staff.name}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                    {staff.position?.positionName || 'Chuyên viên'}
                  </p>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" title="Đang hoạt động" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Giao dịch thanh toán gần đây
          </h3>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('lsdv', 40)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline dark:text-[#C5A059]"
            >
              <span>Lịch sử thanh toán</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 divide-y divide-stone-100 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4 dark:divide-stone-800">
          {recentPayments.map((pay) => (
            <div key={pay.id} className="p-4 sm:p-5">
              <div className="flex items-center justify-between text-[11px] text-stone-400">
                <span className="font-mono">{pay.transactionId}</span>
                <span>{pay.paymentMethod}</span>
              </div>
              <p className="mt-2 text-base font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                {pay.amount.toLocaleString('vi-VN')} ₫
              </p>
              <p className="mt-1 text-xs text-stone-500 truncate">
                {pay.appointment?.userId?.name || pay.appointment?.gustName || 'Khách hàng'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Treatments */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-stone-200/80 pb-3 dark:border-stone-800">
          <div>
            <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
              Liệu trình được yêu thích nhất
            </h3>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('dichvuSPA', 10)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline dark:text-[#C5A059]"
            >
              <span>Tất cả dịch vụ</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {activeServices.slice(0, 3).map((srv) => (
            <article
              key={srv.id}
              className="group overflow-hidden rounded-xl border border-stone-200/80 bg-white transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                <img
                  src={srv.images[0]}
                  alt={srv.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-stone-500">
                  <span>{srv.serviceType}</span>
                  <span className="flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3" /> {srv.duration} phút
                  </span>
                </div>
                <h4 className="mt-2 text-base font-semibold text-stone-900 dark:text-stone-100">
                  {srv.name}
                </h4>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                  {srv.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-stone-800">
                  <span className="text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                    {srv.price.toLocaleString('vi-VN')} ₫
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {srv.steps.length} bước trị liệu
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PageDetail;
