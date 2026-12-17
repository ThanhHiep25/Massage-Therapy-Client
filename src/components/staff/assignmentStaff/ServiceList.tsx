import { Listbox } from "@headlessui/react";
import { Calendar, ChevronDown } from "lucide-react";
import { AppointmentResponse } from "../../../interface/Appointment_interface";

interface AppointmentListProps {
  appointments: AppointmentResponse[];
  formData: { appointmentId?: number };
  setFormData: (data: { appointmentId?: number }) => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}

const AppointmentList: React.FC<AppointmentListProps> = ({
  appointments,
  formData,
  setFormData,
  searchTerm,
  setSearchTerm,
}) => {
  const filteredAppointments = appointments.filter(
    (appointment) =>
      appointment.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.gustName?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedAppt = appointments.find((appt) => appt.id === formData.appointmentId);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
        Chọn lịch hẹn
      </label>
      <Listbox value={formData.appointmentId} onChange={(val) => setFormData({ ...formData, appointmentId: val })}>
        <div className="relative w-full">
          <Listbox.Button className="flex w-full items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-left text-xs transition hover:border-stone-300 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900">
            {selectedAppt ? (
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B4332]/10 text-[#1B4332] dark:bg-[#C5A059]/15 dark:text-[#C5A059] flex-shrink-0">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-stone-900 dark:text-stone-100 truncate">
                    {selectedAppt.userId?.name || selectedAppt.gustName}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                    {new Date(selectedAppt.appointmentDateTime).toLocaleString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · {selectedAppt.serviceIds.map((s) => s.name).join(", ")}
                  </p>
                </div>
              </div>
            ) : (
              <span className="text-stone-400 py-1.5">Chọn lịch hẹn...</span>
            )}
            <ChevronDown className="h-4 w-4 text-stone-400 flex-shrink-0 ml-2" />
          </Listbox.Button>

          <Listbox.Options className="absolute z-20 mt-1.5 w-full rounded-lg border border-stone-200 bg-white max-h-64 overflow-y-auto shadow-lg dark:border-stone-700 dark:bg-stone-900">
            <div className="sticky top-0 bg-white p-2 border-b border-stone-100 dark:bg-stone-900 dark:border-stone-800">
              <input
                type="text"
                placeholder="Tìm theo tên khách hàng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-xs focus:outline-none focus:border-[#1B4332] dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => (
                <Listbox.Option
                  key={appointment.id}
                  value={appointment.id}
                  className="cursor-pointer px-3 py-2.5 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 flex-shrink-0">
                      <Calendar className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                          {appointment.userId?.name || appointment.gustName}
                        </p>
                        <span className="text-[10px] font-medium text-[#1B4332] dark:text-[#C5A059] flex-shrink-0">
                          {appointment.status === "SCHEDULED" ? "Chờ phục vụ" : appointment.status}
                        </span>
                      </div>
                      <p className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400">
                        {new Date(appointment.appointmentDateTime).toLocaleString("vi-VN")}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                        {appointment.serviceIds.map((s) => s.name).join(", ") || "Không có dịch vụ"}
                      </p>
                    </div>
                  </div>
                </Listbox.Option>
              ))
            ) : (
              <div className="px-4 py-3 text-stone-400 text-xs text-center">Không tìm thấy lịch hẹn nào.</div>
            )}
          </Listbox.Options>
        </div>
      </Listbox>
    </div>
  );
};

export default AppointmentList;
