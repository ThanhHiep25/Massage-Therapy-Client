import { Calendar, Trash2, UserRound } from "lucide-react";
import { AppointmentResponse } from "../../interface/Appointment_interface";
import { useAuth } from "../../hooks/AuthContext";

interface AppointmentCardProps {
  item: AppointmentResponse & { isNew?: boolean };
  statusMap: Record<string, { label: string; color: string }>;
  handleOpenModal: (appointment: AppointmentResponse) => void;
  handleOpenPaymentModal: (appointment: AppointmentResponse) => void;
  handleDeleted: (id: number) => void;
}

const getBadgeStyle = (status: string) => {
  switch (status) {
    case "SCHEDULED":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300";
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "COMPLETED":
      return "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300";
    case "CANCELLED":
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300";
    default:
      return "border-stone-200 bg-stone-100 text-stone-600";
  }
};

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  item,
  statusMap,
  handleOpenModal,
  handleDeleted,
  handleOpenPaymentModal,
}) => {
  const { user } = useAuth();

  return (
    <div className="flex flex-col justify-between rounded-xl border border-stone-200/80 bg-white p-5 transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]">
      <div>
        {/* Header: Customer + Status */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-3 min-w-0">
            {item.userId?.imageUrl ? (
              <img
                src={item.userId.imageUrl}
                alt="avatar"
                className="h-11 w-11 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-500 dark:border-stone-700 dark:bg-stone-800 flex-shrink-0">
                <UserRound className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                  {item.userId?.name || `${item.gustName} #${item.id}`}
                </p>
                {item.isNew && (
                  <span className="rounded-full bg-[#1B4332] px-2 py-0.5 text-[10px] font-medium text-white">
                    Mới
                  </span>
                )}
              </div>
              {item.userId?.email && (
                <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{item.userId.email}</p>
              )}
              {item.userId?.phone && (
                <p className="text-[11px] tabular-nums text-stone-400">{item.userId.phone}</p>
              )}
            </div>
          </div>

          <span
            className={`inline-flex flex-shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getBadgeStyle(
              item.status
            )}`}
          >
            {statusMap[item.status]?.label || item.status}
          </span>
        </div>

        {/* Appointment Date & Price */}
        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-stone-400" />
            {new Date(item.appointmentDateTime).toLocaleString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <span className="text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
            {item.totalPrice.toLocaleString("vi-VN")} ₫
          </span>
        </div>

        {/* Services */}
        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
            Dịch vụ đã chọn
          </p>
          <div className="space-y-1.5">
            {item.serviceIds.slice(0, 2).map((service) => (
              <div key={service.id} className="flex items-center gap-2.5">
                <img
                  src={service.images[0]}
                  alt={service.name}
                  className="h-7 w-7 rounded-md object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                />
                <span className="text-xs text-stone-700 dark:text-stone-300 truncate">
                  {service.name}
                </span>
              </div>
            ))}
            {item.serviceIds.length > 2 && (
              <p className="text-[11px] text-stone-400">
                + {item.serviceIds.length - 2} dịch vụ khác
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex items-center gap-2 pt-4 border-t border-stone-100 dark:border-stone-800">
        <button
          type="button"
          onClick={() => handleOpenModal(item)}
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          Chi tiết
        </button>

        {item.status !== "PAID" && item.status !== "CANCELLED" && item.status !== "PENDING" && (
          <button
            type="button"
            onClick={() => handleOpenPaymentModal(item)}
            className="flex-1 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-3 py-2 text-xs font-medium text-[#1B4332] transition hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] dark:hover:bg-[#C5A059] dark:hover:text-stone-900"
          >
            Thanh toán
          </button>
        )}

        {item.status !== "PAID" && item.status !== "COMPLETED" && item.status !== "SCHEDULED" && user?.roles === "admin" && (
          <button
            type="button"
            title="Xóa lịch hẹn"
            onClick={() => handleDeleted(item.id)}
            className="rounded-lg border border-stone-200 p-2 text-rose-600 transition hover:bg-rose-50 dark:border-stone-700 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
