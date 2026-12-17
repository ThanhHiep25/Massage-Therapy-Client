import React from "react";
import { useLocation, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

const GooglePaySuccess: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const transactionId = queryParams.get("transactionId");
  const amount = queryParams.get("amount");
  const status = queryParams.get("status");

  const formattedAmount = amount
    ? `${new Intl.NumberFormat("vi-VN").format(parseFloat(amount))} ₫`
    : "";

  const isSuccess = status === "googlepay_success";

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
                Thanh toán Google Pay thành công
              </p>
              {formattedAmount && (
                <h1 className="mt-1 text-3xl font-mono font-semibold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
                  {formattedAmount}
                </h1>
              )}
            </div>

            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-4 text-xs">
              {transactionId ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-stone-500 dark:text-stone-400">Mã giao dịch</span>
                  <span className="rounded-md bg-[#1B4332]/10 dark:bg-[#C5A059]/15 px-2 py-0.5 font-mono font-medium text-[#1B4332] dark:text-[#C5A059]">
                    {transactionId}
                  </span>
                </div>
              ) : (
                <p className="text-stone-600 dark:text-stone-300">
                  Giao dịch Google Pay của bạn đã được xác nhận.
                </p>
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
                Thanh toán Google Pay thất bại
              </h1>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Vui lòng kiểm tra lại phương thức thanh toán và thử lại.
              </p>
              {transactionId && (
                <p className="mt-2 text-xs font-mono text-stone-500">
                  Mã tham khảo: {transactionId}
                </p>
              )}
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

export default GooglePaySuccess;
