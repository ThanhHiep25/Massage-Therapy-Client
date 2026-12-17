import { Calendar, Check, Clock, Trash2, X } from 'lucide-react';
import { AppointmentResponse } from '../../interface/Appointment_interface';
import { updateStatusCancel, updateStatusComplete, updateStatusScheduled } from '../../service/apiAppoinment';
import { toast } from 'react-toastify';
import { useEffect, useState } from 'react';
import { DEMO_MODE } from '../../mock/demoData';

interface Props {
  open: boolean;
  onClose: () => void;
  appointment: AppointmentResponse | null;
  onUpdateSuccess?: () => void;
}

const AppointmentDetailModal: React.FC<Props> = ({ open, onClose, appointment, onUpdateSuccess }) => {
  const [canCancel, setCanCancel] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  useEffect(() => {
    if (appointment) {
      const appointmentTime = new Date(appointment.appointmentDateTime);
      const now = new Date();
      const timeDifference = appointmentTime.getTime() - now.getTime();
      const oneHourInMilliseconds = 60 * 60 * 1000;

      setCanCancel(DEMO_MODE || (appointment.status !== 'SCHEDULED' && timeDifference > oneHourInMilliseconds));

      if (timeDifference > 0 && appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED' && appointment.status !== 'PAID') {
        const intervalId = setInterval(() => {
          const currentTime = new Date().getTime();
          const remainingTime = appointmentTime.getTime() - currentTime;

          if (remainingTime <= 0) {
            clearInterval(intervalId);
            setTimeLeft("Đã đến giờ hẹn");
            setCanCancel(DEMO_MODE);
          } else {
            const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);

            const updatedTimeDifference = appointmentTime.getTime() - new Date().getTime();
            setCanCancel(DEMO_MODE || (appointment.status !== 'SCHEDULED' && updatedTimeDifference > oneHourInMilliseconds));
          }
        }, 1000);

        return () => clearInterval(intervalId);
      } else {
        setTimeLeft(null);
      }
    }
  }, [appointment]);

  if (!open || !appointment) return null;

  const handleStatusScheduled = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xác nhận lịch hẹn này ?')) return;
    if (appointment.status === 'SCHEDULED') {
      toast.warning('Lịch hẹn này đã được xác nhận');
      return;
    }
    try {
      await updateStatusScheduled(id);
      toast.success('Xác nhận lịch hẹn thành công');
      onUpdateSuccess?.();
      onClose();
    } catch (error: unknown) {
      console.error('Lỗi xác nhận lịch hẹn', error);
      toast.error('Xác nhận thất bại');
    }
  };

  const handleStatusComplete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xác nhận hoàn thành lịch hẹn này ?')) return;
    try {
      await updateStatusComplete(id);
      toast.success('Hoàn thành dịch vụ thành công');
      onUpdateSuccess?.();
      onClose();
    } catch (error) {
      console.error('Lỗi hoàn thành dịch vụ', error);
      toast.error('Xác nhận thất bại');
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn hủy lịch hẹn này ?')) return;
    try {
      await updateStatusCancel(id);
      toast.success('Hủy lịch hẹn thành công');
      onUpdateSuccess?.();
      onClose();
    } catch (error) {
      console.error('Lỗi hủy lịch hẹn', error);
      toast.error('Hủy thất bại');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-xl dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 dark:border-stone-800">
          <div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
              Chi tiết lịch hẹn #{appointment.id}
            </h2>
            <p className="text-xs text-stone-500">Thông tin khách hàng và liệu trình đã đặt</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Customer & Schedule Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-900/50 text-xs">
            <div>
              <p className="text-stone-400">Khách hàng</p>
              <p className="mt-0.5 font-semibold text-stone-900 dark:text-stone-100">
                {appointment.userId?.name || appointment.gustName || 'Khách vãng lai'}
              </p>
            </div>
            <div>
              <p className="text-stone-400">Số điện thoại</p>
              <p className="mt-0.5 font-medium tabular-nums text-stone-800 dark:text-stone-200">
                {appointment.userId?.phone || 'Không có'}
              </p>
            </div>
            <div>
              <p className="text-stone-400">Email</p>
              <p className="mt-0.5 text-stone-700 dark:text-stone-300 truncate">
                {appointment.userId?.email || 'Không có'}
              </p>
            </div>
            <div>
              <p className="text-stone-400">Ngày giờ hẹn</p>
              <p className="mt-0.5 flex items-center gap-1.5 font-medium tabular-nums text-stone-900 dark:text-stone-100">
                <Calendar className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#C5A059]" />
                {new Date(appointment.appointmentDateTime).toLocaleString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          {/* Services List */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Dịch vụ đã chọn ({appointment.serviceIds.length})
              </h3>
              <span className="text-base font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                {appointment.totalPrice.toLocaleString('vi-VN')} ₫
              </span>
            </div>
            <div className="space-y-2.5">
              {appointment.serviceIds.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center gap-3.5 rounded-xl border border-stone-200/80 bg-white p-3 dark:border-stone-800 dark:bg-stone-900/40"
                >
                  <img
                    src={service.images[0]}
                    alt={service.name}
                    className="h-14 w-16 rounded-lg object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                      {service.name}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" /> {service.duration} phút
                      </span>
                      <span>· {service.serviceType}</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-stone-700 dark:text-stone-200 flex-shrink-0">
                    {service.price.toLocaleString('vi-VN')} ₫
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          {appointment.notes && (
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-3 text-xs dark:border-stone-800 dark:bg-stone-900/50">
              <span className="font-semibold text-stone-700 dark:text-stone-300">Ghi chú: </span>
              <span className="text-stone-600 dark:text-stone-400">{appointment.notes}</span>
            </div>
          )}

          {/* Countdown */}
          {timeLeft && (
            <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
              <span>Thời gian còn lại đến giờ hẹn</span>
              <span className="font-semibold tabular-nums">{timeLeft}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-100 px-6 py-4 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
          >
            Đóng
          </button>

          {appointment.status === 'PENDING' && (
            <button
              type="button"
              onClick={() => handleStatusScheduled(appointment.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
            >
              <Check className="h-4 w-4" />
              <span>Xác nhận lịch hẹn</span>
            </button>
          )}

          {appointment.status === 'SCHEDULED' && (
            <button
              type="button"
              onClick={() => handleStatusComplete(appointment.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
            >
              <Check className="h-4 w-4" />
              <span>Hoàn thành</span>
            </button>
          )}

          {appointment.status !== 'COMPLETED' &&
            appointment.status !== 'CANCELLED' &&
            appointment.status !== 'PAID' &&
            (canCancel ? (
              <button
                type="button"
                onClick={() => handleCancel(appointment.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
                <span>Hủy lịch hẹn</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-100 px-4 py-2 text-xs font-medium text-stone-400 cursor-not-allowed dark:border-stone-800 dark:bg-stone-900"
              >
                <Trash2 className="h-4 w-4" />
                <span>Không thể hủy</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetailModal;
