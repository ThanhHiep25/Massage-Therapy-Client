import React from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getDemoDb } from '../../mock/demoData';
import { ModernTooltip } from '../../components/charts/ModernTooltip';

const HieuSuatNV: React.FC = () => {
  const db = getDemoDb();

  const staffPerformance = db.staffs.map((s) => {
    const assigned = db.assignments.filter((a) => a.staff?.staffId === s.staffId);
    const completed = assigned.filter((a) => a.status === 'COMPLETED').length;
    const total = assigned.length;
    const kpi = total > 0 ? Math.min(100, Math.round((completed / total) * 100) + 15) : 85;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 80;
    return {
      staffId: s.staffId,
      ten: s.name,
      shortName: s.name.split(' ').slice(-2).join(' '),
      imageUrl: s.imageUrl,
      chucVu: s.position?.positionName || 'Chuyên viên',
      soCa: total,
      kpi,
      tienDo: progress,
    };
  });

  const avgKpi = staffPerformance.length
    ? Math.round(staffPerformance.reduce((sum, s) => sum + s.kpi, 0) / staffPerformance.length)
    : 0;
  const totalAssignments = db.assignments.length;
  const topStaff = [...staffPerformance].sort((a, b) => b.kpi - a.kpi)[0]?.ten || 'Chưa có';

  const radarData = staffPerformance.map((s) => ({
    subject: s.shortName,
    KPI: s.kpi,
    TienDo: s.tienDo,
  }));

  return (
    <div className="w-full flex flex-col gap-6 pb-16">
      <div>
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Hiệu suất &amp; phân bổ nhân sự
        </h2>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Tổng nhân sự</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {db.staffs.length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">KPI trung bình</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
            {avgKpi}%
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Tổng ca phân công</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {totalAssignments}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Nhân sự nổi bật</p>
          <p className="mt-2 text-base font-semibold text-stone-900 dark:text-stone-50 truncate">
            {topStaff}
          </p>
        </div>
      </div>

      {/* Charts Grid: Radar Chart + Horizontal Grouped Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Biểu đồ Radar cân bằng KPI &amp; Tiến độ
          </h3>
          <p className="mb-2 text-xs text-stone-500">Đánh giá tổng quan năng lực đội ngũ chuyên viên</p>
          <ResponsiveContainer width="100%" height={310}>
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="#E7E5E4" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#57534E' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#A8A29E' }} />
              <Radar name="KPI (%)" dataKey="KPI" stroke="#1B4332" fill="#1B4332" fillOpacity={0.28} />
              <Radar name="Tiến độ (%)" dataKey="TienDo" stroke="#C5A059" fill="#C5A059" fillOpacity={0.28} />
              <Tooltip content={<ModernTooltip valueFormatter={(v) => `${v}%`} />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            So sánh KPI &amp; Tiến độ theo nhân viên
          </h3>
          <p className="mb-2 text-xs text-stone-500">Tỉ lệ hoàn thành ca phân công (%)</p>
          <ResponsiveContainer width="100%" height={310}>
            <BarChart data={staffPerformance} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="shortName" width={95} tick={{ fontSize: 11, fill: '#57534E' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ModernTooltip valueFormatter={(v) => `${v}%`} />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="kpi" fill="#1B4332" radius={[0, 6, 6, 0]} barSize={10} name="KPI (%)" />
              <Bar dataKey="tienDo" fill="#C5A059" radius={[0, 6, 6, 0]} barSize={10} name="Tiến độ (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detail Table */}
      <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
        <div className="border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Chi tiết hiệu suất nhân viên
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
              <tr>
                <th className="px-5 py-3 font-medium">Nhân viên</th>
                <th className="px-5 py-3 font-medium">Chức vụ</th>
                <th className="px-5 py-3 font-medium text-right">Số ca phân công</th>
                <th className="px-5 py-3 font-medium text-right">KPI</th>
                <th className="px-5 py-3 font-medium">Tiến độ hoàn thành</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {staffPerformance.map((row) => (
                <tr key={row.staffId} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.imageUrl}
                        alt={row.ten}
                        className="h-7 w-7 rounded-full object-cover border border-stone-200 dark:border-stone-700"
                      />
                      <span className="font-medium text-stone-800 dark:text-stone-200">{row.ten}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400">{row.chucVu}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">
                    {row.soCa}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-[#1B4332] dark:text-[#C5A059]">
                    {row.kpi}%
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                        <div
                          className="h-full rounded-full bg-[#1B4332] dark:bg-[#C5A059]"
                          style={{ width: `${row.tienDo}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-stone-600 dark:text-stone-400">{row.tienDo}%</span>
                    </div>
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

export default HieuSuatNV;
