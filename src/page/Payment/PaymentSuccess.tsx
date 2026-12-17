import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ArrowLeft, XCircle } from "lucide-react";

const PaymentSuccess: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  const transactionStatus = queryParams.get("vnp_TransactionStatus");
  const transactionNo = queryParams.get("vnp_TransactionNo");
  const amount = queryParams.get("vnp_Amount");
  const orderInfo = queryParams.get("vnp_OrderInfo");
  const bankCode = queryParams.get("vnp_BankCode");
  const paymentTime = queryParams.get("vnp_PayDate");

  const formattedAmount = amount
    ? new Intl.NumberFormat("vi-VN").format(parseFloat(amount) / 100)
    : "0";

  const formattedDateTime = paymentTime ? new Date(paymentTime) : new Date();
  const isSuccess = transactionStatus === "00";

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-7 shadow-sm text-center">
        {isSuccess ? (
          <div className="space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Thanh toán thành công
              </p>
              <h1 className="mt-1 text-3xl font-mono font-semibold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
                {formattedAmount} ₫
              </h1>
            </div>

            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-4 text-left space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-stone-500 dark:text-stone-400">Thời gian</span>
                <span className="font-mono font-medium text-stone-800 dark:text-stone-200">
                  {formattedDateTime.toLocaleString("vi-VN")}
                </span>
              </div>
              {transactionNo && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-stone-500 dark:text-stone-400">Mã giao dịch</span>
                  <span className="rounded-md bg-[#1B4332]/10 dark:bg-[#C5A059]/15 px-2 py-0.5 font-mono font-medium text-[#1B4332] dark:text-[#C5A059]">
                    {transactionNo}
                  </span>
                </div>
              )}
              {orderInfo && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-stone-500 dark:text-stone-400">Thông tin</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-right">
                    {orderInfo}
                  </span>
                </div>
              )}
              {bankCode && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-stone-500 dark:text-stone-400">Ngân hàng</span>
                  <span className="font-mono font-medium text-stone-800 dark:text-stone-200">
                    {bankCode}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
              <XCircle className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
                Thanh toán chưa hoàn tất
              </h1>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Giao dịch thất bại hoặc đã bị hủy. Vui lòng thử lại.
              </p>
            </div>
          </div>
        )}

        <Link
          to="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
