import React, { useState, useEffect } from 'react';
import { Pagination } from '@mui/material';
import { Search } from 'lucide-react';
import { getAllOrderPayment, totalOrderAmountPayment } from '../../service/apiPaymentOrder';
import { PaymentOrderResponse } from '../../interface/PaymentOrder_interface';

const pageSize = 6;
const OrderPaymentHistory: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [paymentHistory, setPaymentHistory] = useState<PaymentOrderResponse[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const fetchPaymentAll = async () => {
    try {
      const response = await getAllOrderPayment();
      const now = Date.now();
      const sortedAppointments = response.sort((a: { createdAt: string }, b: { createdAt: string }) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB.getTime() - dateA.getTime();
      });
      setPaymentHistory(sortedAppointments.map((appt: PaymentOrderResponse & { isNew?: boolean }) => ({
        ...appt,
        isNew: (now - new Date(appt.createdAt).getTime()) / 1000 < 60,
      })));
    } catch (error) {
      console.error('Error fetching payment history:', error);
    }
  };

  const fetchTotalAmountPayment = async () => {
    try {
      const response = await totalOrderAmountPayment();
      setTotalAmount(response);
    } catch (error) {
      console.error('Error fetching total amount:', error);
      return 0;
    }
  };

  useEffect(() => {
    setLoading(true);
    try {
      fetchPaymentAll();
      fetchTotalAmountPayment();
    } catch (error) {
      console.error('Lỗi khi tải lịch sử thanh toán:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1); // Reset về trang đầu tiên khi tìm kiếm
  };

  const filteredPaymentHistory = paymentHistory.filter((payment) => {
    const searchFields = [
      payment.transactionId,
      payment.order.guestName,
      payment.order.user?.name,
      payment.order.orderItems.map((od) => od.product.nameProduct).join(', '),
      payment.bankCode,
      payment.paymentMethod,
    ];
    const matchesSearch = searchFields.some((field) =>
      String(field || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesMethod = methodFilter === '' || payment.paymentMethod === methodFilter;
    return matchesSearch && matchesMethod;
  });

  // Phân trang lịch sử thanh toán đã lọc
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedPaymentHistory = filteredPaymentHistory.slice(startIndex, endIndex);

  const computedTotal =
    paymentHistory.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) ||
    Number(String(totalAmount).replace(/[^0-9.-]+/g, '')) ||
    0;
  const successCount = paymentHistory.filter((p) => p.status !== 'PENDING').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải lịch sử thanh toán...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full pb-16 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Lịch sử thanh toán đơn hàng
        </h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Theo dõi toàn bộ giao dịch thanh toán đơn hàng sản phẩm qua VNPay và Google Pay.
        </p>
      </div>

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng giao dịch</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {paymentHistory.length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng giá trị thanh toán</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
            {computedTotal.toLocaleString('vi-VN')} <span className="text-sm font-normal text-stone-500">₫</span>
          </p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Giao dịch thành công</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {successCount}
          </p>
        </div>
      </div>

      {/* Search & Method Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3">
        <div className="relative min-w-0">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Tìm kiếm mã giao dịch, khách hàng, sản phẩm..."
            className="w-full box-border rounded-lg border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
        <select
          value={methodFilter}
          onChange={(e) => { setMethodFilter(e.target.value); setCurrentPage(1); }}
          className="w-full box-border rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
        >
          <option value="">Tất cả phương thức</option>
          <option value="VNPAY">VNPay</option>
          <option value="GOOGLE_PAY">Google Pay</option>
        </select>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
              <tr>
                <th className="px-5 py-3 font-medium">Mã giao dịch</th>
                <th className="px-5 py-3 font-medium">Khách hàng</th>
                <th className="px-5 py-3 font-medium">Sản phẩm</th>
                <th className="px-5 py-3 font-medium">Ngày thanh toán</th>
                <th className="px-5 py-3 font-medium text-right">Số tiền</th>
                <th className="px-5 py-3 font-medium">Ngân hàng</th>
                <th className="px-5 py-3 font-medium">Phương thức</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {paginatedPaymentHistory.map((payment) => {
                const isPending = payment.status === 'PENDING';
                return (
                  <tr
                    key={payment.id}
                    className={isPending ? 'bg-rose-50/50 dark:bg-rose-950/20' : 'hover:bg-stone-50/60 dark:hover:bg-stone-800/30'}
                  >
                    <td className="px-5 py-3.5 font-mono text-stone-700 dark:text-stone-300">
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-stone-900 dark:text-stone-100">
                      {payment.order.guestName
                        ? `${payment.order.guestName} #${payment.id}`
                        : payment.order.user?.name || 'Khách hàng ẩn danh'}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400 max-w-[220px] truncate">
                      {payment.order.orderItems.map((od) => od.product.nameProduct).join(', ')}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-stone-600 dark:text-stone-400">
                      {new Date(payment.paymentDate).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-[#1B4332] dark:text-[#C5A059]">
                      {payment.amount.toLocaleString('vi-VN')} ₫
                    </td>
                    <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400">
                      {payment.bankCode || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                        {payment.paymentMethod}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          isPending
                            ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                        }`}
                      >
                        {isPending ? 'Chờ / Lỗi' : 'Thành công'}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {paginatedPaymentHistory.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-stone-400">
                    Không tìm thấy giao dịch nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Phân trang */}
      {
        filteredPaymentHistory.length > pageSize && (
          <div className="flex justify-center mt-2">
            <Pagination
              count={Math.ceil(filteredPaymentHistory.length / pageSize)}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
            />
          </div>
        )
      }

    </div>
  );
};

export default OrderPaymentHistory;