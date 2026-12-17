import React, { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { getAppointmentByServiceSPA } from '../../service/apiAppoinment';
import { getCountServiceSPAByCategory } from '../../service/apiService';
import { totalAmountPayment } from '../../service/apiPayment';
import { ModernTooltip } from '../../components/charts/ModernTooltip';
import { getDemoDb } from '../../mock/demoData';

interface ServiceUsageData {
  [key: string]: {
    count: number;
    totalPrice: number;
  };
}

interface CategoryCountData {
  [key: string]: number;
}

const DichVuTK: React.FC = () => {
  const [serviceUsage, setServiceUsage] = useState<ServiceUsageData>({});
  const [categoryCounts, setCategoryCounts] = useState<CategoryCountData>({});
  const colors = ['#1B4332', '#C5A059', '#2D6A4F', '#8C6D32', '#52796F', '#D4A373', '#354F52', '#A3B18A'];
  const [totalRevenueAmount, setTotalRevenueAmount] = useState<string>('0');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [usage, cats, totalAmount] = await Promise.all([
          getAppointmentByServiceSPA(),
          getCountServiceSPAByCategory(),
          totalAmountPayment(),
        ]);
        setServiceUsage(usage || {});
        setCategoryCounts(cats || {});
        setTotalRevenueAmount(String(totalAmount || '0'));
      } catch (error: unknown) {
        console.error('Lỗi tải dữ liệu dịch vụ:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const db = getDemoDb();
  const activeServicesCount = db.services.filter((s) => s.status === 'ACTIVE').length;

  const pieChartData = Object.entries(serviceUsage).map(([name, data]) => ({
    name,
    value: data.count,
    revenue: data.totalPrice,
  }));

  const horizontalRevenueData = Object.entries(serviceUsage)
    .map(([name, data]) => ({
      name: name.length > 22 ? name.slice(0, 22) + '…' : name,
      fullName: name,
      revenue: data.totalPrice,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const barChartData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const totalBookings = pieChartData.reduce((s, i) => s + i.value, 0);
  const totalServiceRevenue =
    Object.values(serviceUsage).reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0) ||
    Number(String(totalRevenueAmount).replace(/[^0-9.-]+/g, '')) ||
    1;
  const topService = horizontalRevenueData[0]?.fullName || 'Chưa có';
  const avgPerBooking = totalBookings > 0 ? Math.round(totalServiceRevenue / totalBookings) : 0;

  // Appointment status breakdown
  const statusItems = [
    { label: 'Chờ phục vụ', count: db.appointments.filter((a) => a.status === 'SCHEDULED').length, color: '#C5A059' },
    { label: 'Đã thanh toán', count: db.appointments.filter((a) => a.status === 'PAID').length, color: '#1B4332' },
    { label: 'Hoàn thành', count: db.appointments.filter((a) => a.status === 'COMPLETED').length, color: '#2D6A4F' },
    { label: 'Đã hủy', count: db.appointments.filter((a) => a.status === 'CANCELLED').length, color: '#E11D48' },
  ];
  const totalApps = db.appointments.length || 1;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải thống kê dịch vụ...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 pb-16">
      <div>
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Thống kê dịch vụ &amp; danh mục
        </h2>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Dịch vụ đang mở</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {activeServicesCount}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Tổng lượt đặt</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {totalBookings}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Giá trị TB / lượt</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
            {avgPerBooking.toLocaleString('vi-VN')} <span className="text-sm font-normal text-stone-500">₫</span>
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Dịch vụ nổi bật nhất</p>
          <p className="mt-2 text-sm font-semibold text-stone-900 dark:text-stone-50 line-clamp-2">
            {topService}
          </p>
        </div>
      </div>

      {/* Row 1: Donut with center metric + Horizontal Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18] flex flex-col">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Phân bố dịch vụ theo lượt đặt
          </h3>
          <p className="mb-2 text-xs text-stone-500">Tỉ lệ khách hàng lựa chọn từng liệu trình</p>
          <div className="relative flex-1">
            <ResponsiveContainer width="100%" height={330}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={66}
                  outerRadius={104}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {pieChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ModernTooltip valueFormatter={(v) => `${v} lượt`} />} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-14">
              <span className="text-[10px] uppercase tracking-wider text-stone-400">Tổng lượt</span>
              <span className="text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                {totalBookings}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Xếp hạng doanh thu theo dịch vụ
          </h3>
          <p className="mb-3 text-xs text-stone-500">Sắp xếp từ cao đến thấp (VNĐ)</p>
          <ResponsiveContainer width="100%" height={330}>
            <BarChart data={horizontalRevenueData} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                tick={{ fontSize: 11, fill: '#78716C' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: '#57534E' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={
                  <ModernTooltip
                    valueFormatter={(v) =>
                      new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v) || 0)
                    }
                  />
                }
              />
              <Bar dataKey="revenue" name="Doanh thu" fill="#C5A059" radius={[0, 6, 6, 0]} barSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Category Distribution (2/3) + Appointment Status Breakdown (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <h3 className="mb-3 text-sm font-semibold text-stone-900 dark:text-stone-100">
            Số lượng dịch vụ theo danh mục
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ModernTooltip valueFormatter={(v) => `${v} dịch vụ`} />} />
              <Bar dataKey="value" fill="#1B4332" radius={[6, 6, 0, 0]} maxBarSize={48} name="Số lượng dịch vụ" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Trạng thái lịch hẹn
            </h3>
            <p className="text-xs text-stone-500">Tỉ lệ hoàn thành &amp; hủy lịch</p>
          </div>

          <div className="my-4 space-y-3.5">
            {statusItems.map((st) => (
              <div key={st.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-stone-700 dark:text-stone-300">{st.label}</span>
                  <span className="tabular-nums font-medium text-stone-900 dark:text-stone-100">
                    {st.count} ({((st.count / totalApps) * 100).toFixed(0)}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(st.count / totalApps) * 100}%`, backgroundColor: st.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-100 pt-3 text-xs text-stone-500 dark:border-stone-800">
            Tổng cộng <span className="font-semibold tabular-nums text-stone-800 dark:text-stone-200">{db.appointments.length}</span> lịch hẹn
          </div>
        </div>
      </div>

      {/* Detail Table */}
      <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
        <div className="border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Chi tiết dịch vụ theo lượt đặt và doanh thu
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
              <tr>
                <th className="px-5 py-3 font-medium">Tên dịch vụ</th>
                <th className="px-5 py-3 font-medium text-right">Lượt đặt</th>
                <th className="px-5 py-3 font-medium text-right">Doanh thu (VNĐ)</th>
                <th className="px-5 py-3 font-medium text-right">Tỉ trọng doanh thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {Object.entries(serviceUsage).map(([name, data], index) => (
                <tr key={index} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                  <td className="px-5 py-3.5 font-medium text-stone-800 dark:text-stone-200">{name}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">
                    {data.count}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">
                    {data.totalPrice.toLocaleString('vi-VN')} ₫
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-medium text-[#1B4332] dark:text-[#C5A059]">
                    {((Number(data.totalPrice) / totalServiceRevenue) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DichVuTK;
