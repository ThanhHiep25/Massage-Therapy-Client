import { Search } from "lucide-react";

interface AppointmentFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
}

const AppointmentFilters: React.FC<AppointmentFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3 mb-5">
      <div className="relative min-w-0">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          className="w-full box-border rounded-lg border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
          placeholder="Tìm kiếm theo tên khách hàng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <select
        className="w-full box-border rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="">Tất cả trạng thái</option>
        <option value="SCHEDULED">Đã đặt lịch</option>
        <option value="COMPLETED">Hoàn thành</option>
        <option value="CANCELLED">Đã hủy</option>
        <option value="PENDING">Chờ xác nhận</option>
        <option value="PAID">Đã thanh toán</option>
      </select>
    </div>
  );
};

export default AppointmentFilters;
