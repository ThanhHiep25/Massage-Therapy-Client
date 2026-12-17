import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { Tag } from "lucide-react";
import { addDiscountCode, getDiscountCodes } from "../../service/apiDiscountCode";
import { DiscountCodeRequest, DiscountCodeResponse } from "../../interface/DiscountCode_interface";

const DiscountCodePage: React.FC = () => {
  const [codes, setCodes] = useState<DiscountCodeResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<DiscountCodeRequest>({
    nameDiscount: "",
    code: "",
    discountAmount: 100000,
    discountDes: "",
    startDate: new Date().toISOString().split("T")[0],
    expiredDate: "2027-12-31",
  });

  const loadCodes = async () => {
    try {
      const data = await getDiscountCodes();
      setCodes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi tải mã giảm giá:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCodes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nameDiscount.trim() || !formData.code.trim()) {
      toast.warning("Vui lòng nhập tên chương trình và mã giảm giá.");
      return;
    }
    setSubmitting(true);
    try {
      await addDiscountCode({
        ...formData,
        code: formData.code.trim().toUpperCase(),
        discountAmount: Number(formData.discountAmount) || 0,
      });
      toast.success("Tạo mã giảm giá thành công!");
      setFormData({
        nameDiscount: "",
        code: "",
        discountAmount: 100000,
        discountDes: "",
        startDate: new Date().toISOString().split("T")[0],
        expiredDate: "2027-12-31",
      });
      await loadCodes();
    } catch (error) {
      console.error("Lỗi tạo mã giảm giá:", error);
      toast.error("Không thể tạo mã giảm giá.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải danh sách mã giảm giá...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full pb-16 space-y-6">
      <ToastContainer />
      <div>
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Quản lý mã giảm giá
        </h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Tạo và theo dõi các mã ưu đãi áp dụng khi thanh toán dịch vụ và đơn hàng.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2/3: Discount Codes List */}
        <div className="lg:col-span-2 overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
          <div className="border-b border-stone-100 px-5 py-3.5 dark:border-stone-800">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Danh sách mã đang có ({codes.length})
            </h3>
          </div>
          <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
            {codes.map((item) => (
              <div
                key={item.discountCodeId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-stone-50/60 dark:hover:bg-stone-800/30"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1B4332] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059]">
                      <Tag className="h-3 w-3" />
                      {item.code}
                    </span>
                    <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                      {item.nameDiscount}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    {item.discountDes || "Áp dụng cho hóa đơn tại SPA Royal"}
                  </p>
                  <p className="mt-1 text-[11px] tabular-nums text-stone-400">
                    Hiệu lực: {item.startDate} → {item.expiredDate}
                  </p>
                </div>

                <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 flex-shrink-0">
                  <span className="text-base font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                    -{item.discountAmount.toLocaleString("vi-VN")} ₫
                  </span>
                  <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {item.status || "ACTIVE"}
                  </span>
                </div>
              </div>
            ))}
            {codes.length === 0 && (
              <div className="px-5 py-10 text-center text-xs text-stone-400">
                Chưa có mã giảm giá nào.
              </div>
            )}
          </div>
        </div>

        {/* Right 1/3: Create Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
            Tạo mã giảm giá mới
          </h3>

          <div>
            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
              Tên chương trình
            </label>
            <input
              type="text"
              placeholder="VD: Ưu đãi cuối tuần"
              value={formData.nameDiscount}
              onChange={(e) => setFormData({ ...formData, nameDiscount: e.target.value })}
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                Mã code
              </label>
              <input
                type="text"
                placeholder="RELAX50"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-xs uppercase text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                Số tiền giảm (₫)
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={formData.discountAmount}
                onChange={(e) => setFormData({ ...formData, discountAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs tabular-nums text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                Ngày bắt đầu
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                Ngày hết hạn
              </label>
              <input
                type="date"
                value={formData.expiredDate}
                onChange={(e) => setFormData({ ...formData, expiredDate: e.target.value })}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
              Mô tả ưu đãi
            </label>
            <textarea
              rows={2}
              placeholder="Điều kiện áp dụng..."
              value={formData.discountDes}
              onChange={(e) => setFormData({ ...formData, discountDes: e.target.value })}
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326] disabled:bg-stone-400"
          >
            {submitting ? "Đang tạo..." : "Tạo mã giảm giá"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DiscountCodePage;
