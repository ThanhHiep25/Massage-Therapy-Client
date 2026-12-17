import React, { useState, useEffect, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Download, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ModernTooltip } from '../../components/charts/ModernTooltip';
import { downloadDemoCsv, getDemoDb } from '../../mock/demoData';

type ViewMode = 'DAILY' | 'MONTHLY' | 'COMPARE';

const formatVnd = (v: number | string) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v) || 0);

const toMonthKey = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const toMonthLabel = (key: string) => {
  const [y, m] = key.split('-');
  return `Tháng ${Number(m)}/${y}`;
};

const toDayKey = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const toDayLabel = (key: string) => {
  const [, m, d] = key.split('-');
  return `${d}/${m}`;
};

const ThongKeTC: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('MONTHLY');
  const [fromDate, setFromDate] = useState<string>('2026-09-01');
  const [toDate, setToDate] = useState<string>('2026-12-31');
  const [monthA, setMonthA] = useState<string>('2026-11');
  const [monthB, setMonthB] = useState<string>('2026-12');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 120);
    return () => clearTimeout(timer);
  }, []);

  const db = getDemoDb();

  // Available months from all transactions
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const p of db.payments) set.add(toMonthKey(p.paymentDate));
    for (const o of db.paymentOrders) set.add(toMonthKey(o.paymentDate));
    return Array.from(set).sort();
  }, [db.payments, db.paymentOrders]);

  // Filtered transactions by From/To date
  const filteredPayments = useMemo(() => {
    return db.payments.filter((p) => {
      const day = toDayKey(p.paymentDate);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    });
  }, [db.payments, fromDate, toDate]);

  const filteredOrderPayments = useMemo(() => {
    return db.paymentOrders.filter((o) => {
      const day = toDayKey(o.paymentDate);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    });
  }, [db.paymentOrders, fromDate, toDate]);

  // Aggregate by Day or Month
  const seriesData = useMemo(() => {
    const map = new Map<string, { key: string; label: string; service: number; order: number; count: number }>();

    const addTx = (iso: string, amount: number, kind: 'service' | 'order') => {
      const key = viewMode === 'DAILY' ? toDayKey(iso) : toMonthKey(iso);
      const label = viewMode === 'DAILY' ? toDayLabel(key) : toMonthLabel(key);
      const cur = map.get(key) || { key, label, service: 0, order: 0, count: 0 };
      cur[kind] += Number(amount) || 0;
      cur.count += 1;
      map.set(key, cur);
    };

    for (const p of filteredPayments) addTx(p.paymentDate, p.amount, 'service');
    for (const o of filteredOrderPayments) addTx(o.paymentDate, o.amount, 'order');

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredPayments, filteredOrderPayments, viewMode]);

  // Totals in selected range
  const totalServiceRaw = filteredPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const totalOrderRaw = filteredOrderPayments.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  const grandTotal = totalServiceRaw + totalOrderRaw;

  const structureData = [
    { name: 'Dịch vụ Spa', value: totalServiceRaw },
    { name: 'Đơn hàng SP', value: totalOrderRaw },
  ];

  // Month-to-Month comparison data
  const compareStats = useMemo(() => {
    const calcMonth = (mKey: string) => {
      const srv = db.payments
        .filter((p) => toMonthKey(p.paymentDate) === mKey)
        .reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const ord = db.paymentOrders
        .filter((o) => toMonthKey(o.paymentDate) === mKey)
        .reduce((s, o) => s + (Number(o.amount) || 0), 0);
      const txCount =
        db.payments.filter((p) => toMonthKey(p.paymentDate) === mKey).length +
        db.paymentOrders.filter((o) => toMonthKey(o.paymentDate) === mKey).length;
      return { service: srv, order: ord, total: srv + ord, txCount };
    };

    const a = calcMonth(monthA);
    const b = calcMonth(monthB);
    const pct = (cur: number, prev: number) => {
      if (prev === 0) return cur > 0 ? 100 : 0;
      return ((cur - prev) / prev) * 100;
    };

    return {
      a,
      b,
      diffTotalPct: pct(b.total, a.total),
      diffServicePct: pct(b.service, a.service),
      diffOrderPct: pct(b.order, a.order),
      chartData: [
        { category: 'Dịch vụ Spa', [toMonthLabel(monthA)]: a.service, [toMonthLabel(monthB)]: b.service },
        { category: 'Đơn hàng SP', [toMonthLabel(monthA)]: a.order, [toMonthLabel(monthB)]: b.order },
        { category: 'Tổng cộng', [toMonthLabel(monthA)]: a.total, [toMonthLabel(monthB)]: b.total },
      ],
    };
  }, [db.payments, db.paymentOrders, monthA, monthB]);

  // Payment channel breakdown
  const allTx = [...filteredPayments, ...filteredOrderPayments];
  const vnpayTotal = allTx.filter((t) => t.paymentMethod === 'VNPAY').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const gpayTotal = allTx.filter((t) => t.paymentMethod === 'GOOGLE_PAY').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const channelTotal = vnpayTotal + gpayTotal || 1;

  const setQuickRange = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
  };

  const handleExportReport = () => {
    downloadDemoCsv(
      `Bao_cao_tai_chinh_${viewMode}_${fromDate}_${toDate}.csv`,
      ['Kỳ / Ngày', 'Doanh thu Dịch vụ (VNĐ)', 'Doanh thu Đơn hàng (VNĐ)', 'Tổng cộng (VNĐ)', 'Số giao dịch'],
      seriesData.map((row) => [row.label, row.service, row.order, row.service + row.order, row.count])
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải dữ liệu tài chính...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 pb-16">
      {/* Header + View Mode Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
            Báo cáo doanh thu &amp; giao dịch
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode */}
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-800 dark:bg-[#141B18]">
            {(
              [
                { id: 'DAILY', label: 'Theo ngày' },
                { id: 'MONTHLY', label: 'Theo tháng' },
                { id: 'COMPARE', label: 'So sánh tháng' },
              ] as { id: ViewMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewMode(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === opt.id
                    ? 'bg-[#1B4332] text-[#FAF8F5]'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất báo cáo</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Date Range (Daily/Monthly) OR Month Selectors (Compare) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
        {viewMode !== 'COMPARE' ? (
          <>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
                <span>Từ ngày</span>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-800 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                />
              </label>
              <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
                <span>Đến ngày</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-800 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setQuickRange('2026-12-01', '2026-12-31')}
                className="rounded-md border border-stone-200 px-2.5 py-1 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Tháng 12
              </button>
              <button
                type="button"
                onClick={() => setQuickRange('2026-11-01', '2026-11-30')}
                className="rounded-md border border-stone-200 px-2.5 py-1 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Tháng 11
              </button>
              <button
                type="button"
                onClick={() => setQuickRange('2026-09-01', '2026-12-31')}
                className="rounded-md border border-stone-200 px-2.5 py-1 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Toàn bộ
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
              <span>Tháng gốc:</span>
              <select
                value={monthA}
                onChange={(e) => setMonthA(e.target.value)}
                className="rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {toMonthLabel(m)}
                  </option>
                ))}
              </select>
            </label>
            <span className="text-stone-400">vs</span>
            <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
              <span>Tháng đối chiếu:</span>
              <select
                value={monthB}
                onChange={(e) => setMonthB(e.target.value)}
                className="rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {toMonthLabel(m)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {/* COMPARE MODE VIEW */}
      {viewMode === 'COMPARE' ? (
        <>
          {/* Comparison Delta Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: 'Tổng doanh thu',
                valA: compareStats.a.total,
                valB: compareStats.b.total,
                pct: compareStats.diffTotalPct,
              },
              {
                title: 'Doanh thu Dịch vụ',
                valA: compareStats.a.service,
                valB: compareStats.b.service,
                pct: compareStats.diffServicePct,
              },
              {
                title: 'Doanh thu Đơn hàng',
                valA: compareStats.a.order,
                valB: compareStats.b.order,
                pct: compareStats.diffOrderPct,
              },
            ].map((item) => {
              const isUp = item.pct >= 0;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                      {item.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                        isUp
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}
                    >
                      {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {isUp ? '+' : ''}
                      {item.pct.toFixed(1)}%
                    </span>
                  </div>
                  <p className="mt-2.5 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                    {item.valB.toLocaleString('vi-VN')} ₫
                  </p>
                  <p className="mt-1 text-xs text-stone-500 tabular-nums">
                    {toMonthLabel(monthA)}: {item.valA.toLocaleString('vi-VN')} ₫
                  </p>
                </div>
              );
            })}
          </div>

          {/* Comparison Bar Chart */}
          <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
            <h3 className="mb-1 text-sm font-semibold text-stone-900 dark:text-stone-100">
              Biểu đồ đối chiếu {toMonthLabel(monthA)} và {toMonthLabel(monthB)}
            </h3>
            <p className="mb-4 text-xs text-stone-500">So sánh trực tiếp từng hạng mục doanh thu</p>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={compareStats.chartData} barGap={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#78716C' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => v.toLocaleString()} tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ModernTooltip valueFormatter={(v) => formatVnd(v)} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey={toMonthLabel(monthA)} fill="#A8A29E" radius={[6, 6, 0, 0]} maxBarSize={48} />
                <Bar dataKey={toMonthLabel(monthB)} fill="#1B4332" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Thanh toán dịch vụ</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                {filteredPayments.length.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Doanh thu dịch vụ</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                {totalServiceRaw.toLocaleString('vi-VN')} <span className="text-sm font-normal text-stone-500">₫</span>
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Thanh toán đơn hàng</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                {filteredOrderPayments.length.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">Doanh thu đơn hàng</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                {totalOrderRaw.toLocaleString('vi-VN')} <span className="text-sm font-normal text-stone-500">₫</span>
              </p>
            </div>
          </div>

          {/* Row 1: Gradient Area Chart (2/3) + Donut Structure (1/3) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Xu hướng doanh thu {viewMode === 'DAILY' ? 'theo từng ngày' : 'theo từng tháng'}
                </h3>
                <p className="text-xs text-stone-500">
                  Từ {fromDate} đến {toDate}
                </p>
              </div>
              <ResponsiveContainer width="100%" height={290}>
                <AreaChart data={seriesData}>
                  <defs>
                    <linearGradient id="gradService" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B4332" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#1B4332" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradOrder" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A059" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#C5A059" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#78716C' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ModernTooltip valueFormatter={(v) => formatVnd(v)} />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="service" name="Dịch vụ Spa" stroke="#1B4332" strokeWidth={2.5} fill="url(#gradService)" />
                  <Area type="monotone" dataKey="order" name="Đơn hàng SP" stroke="#C5A059" strokeWidth={2.5} fill="url(#gradOrder)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18] flex flex-col">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Cơ cấu tổng doanh thu
              </h3>
              <p className="text-xs text-stone-500">Tỉ trọng Dịch vụ vs Sản phẩm</p>
              <div className="relative flex-1 min-h-[260px]">
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie
                      data={structureData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={64}
                      outerRadius={92}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      <Cell fill="#1B4332" />
                      <Cell fill="#C5A059" />
                    </Pie>
                    <Tooltip content={<ModernTooltip valueFormatter={(v) => formatVnd(v)} />} />
                    <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
                  <span className="text-[10px] uppercase tracking-wider text-stone-400">Tổng thu</span>
                  <span className="text-sm font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                    {(grandTotal / 1000000).toFixed(2)}M ₫
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Grouped Bar (2/3) + Payment Channels (1/3) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18]">
              <h3 className="mb-1 text-sm font-semibold text-stone-900 dark:text-stone-100">
                Đối chiếu doanh thu {viewMode === 'DAILY' ? 'từng ngày' : 'từng tháng'}
              </h3>
              <p className="mb-4 text-xs text-stone-500">Biểu đồ cột nhóm giữa doanh thu dịch vụ và đơn hàng</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={seriesData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#78716C' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => v.toLocaleString()} tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ModernTooltip valueFormatter={(v) => formatVnd(v)} />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="service" name="Dịch vụ Spa" fill="#1B4332" radius={[6, 6, 0, 0]} maxBarSize={38} />
                  <Bar dataKey="order" name="Đơn hàng SP" fill="#C5A059" radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-stone-800 dark:bg-[#141B18] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Kênh thanh toán
                </h3>
                <p className="text-xs text-stone-500">Phân bổ tổng giá trị giao dịch theo cổng</p>
              </div>

              <div className="my-6 space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-800 dark:text-stone-200">VNPay</span>
                    <span className="tabular-nums font-semibold text-[#1B4332] dark:text-[#C5A059]">
                      {vnpayTotal.toLocaleString('vi-VN')} ₫ ({((vnpayTotal / channelTotal) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className="h-full rounded-full bg-[#1B4332]"
                      style={{ width: `${(vnpayTotal / channelTotal) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-800 dark:text-stone-200">Google Pay</span>
                    <span className="tabular-nums font-semibold text-stone-700 dark:text-stone-300">
                      {gpayTotal.toLocaleString('vi-VN')} ₫ ({((gpayTotal / channelTotal) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className="h-full rounded-full bg-[#C5A059]"
                      style={{ width: `${(gpayTotal / channelTotal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-100 pt-3 text-xs text-stone-500 dark:border-stone-800">
                Tổng <span className="font-semibold tabular-nums text-stone-800 dark:text-stone-200">{allTx.length}</span> giao dịch trong kỳ
              </div>
            </div>
          </div>

          {/* Row 3: Unified Period Table */}
          <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
            <div className="border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Bảng chi tiết doanh thu {viewMode === 'DAILY' ? 'theo ngày' : 'theo tháng'}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
                  <tr>
                    <th className="px-5 py-3 font-medium">{viewMode === 'DAILY' ? 'Ngày' : 'Tháng'}</th>
                    <th className="px-5 py-3 font-medium text-right">Số giao dịch</th>
                    <th className="px-5 py-3 font-medium text-right">Dịch vụ Spa</th>
                    <th className="px-5 py-3 font-medium text-right">Đơn hàng SP</th>
                    <th className="px-5 py-3 font-medium text-right">Tổng cộng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                  {seriesData.map((row) => (
                    <tr key={row.key} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                      <td className="px-5 py-3 font-medium text-stone-800 dark:text-stone-200">{row.label}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-stone-600 dark:text-stone-400">
                        {row.count}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-stone-700 dark:text-stone-300">
                        {row.service.toLocaleString('vi-VN')} ₫
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-stone-700 dark:text-stone-300">
                        {row.order.toLocaleString('vi-VN')} ₫
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums font-semibold text-[#1B4332] dark:text-[#C5A059]">
                        {(row.service + row.order).toLocaleString('vi-VN')} ₫
                      </td>
                    </tr>
                  ))}
                  {seriesData.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-stone-400">
                        Không có giao dịch nào trong khoảng thời gian đã chọn.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThongKeTC;
