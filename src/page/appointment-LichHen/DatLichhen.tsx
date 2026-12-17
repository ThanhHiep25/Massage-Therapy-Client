import { useEffect, useState } from "react";
import { Listbox, Transition } from "@headlessui/react";
import { createAppointment } from "../../service/apiAppoinment";
import { Fragment } from "react";
import { getCustomers } from "../../service/apiCustomer";
import { getServiceSPA } from "../../service/apiService";
import { CheckIcon } from "lucide-react";
import { motion } from 'framer-motion'
import { CustomerDataFull } from "../../interface/CustomerData_interface";
import { ServiceFull } from "../../interface/ServiceSPA_interface";
import { AppointmentForm } from "../../interface/Appointment_interface";
import { DEMO_MODE } from "../../mock/demoData";



const BookingPage = () => {
    const [customers, setCustomers] = useState<CustomerDataFull[]>([]);
    const [services, setServices] = useState<ServiceFull[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<CustomerDataFull | null>(null);
    const [selectedServices, setSelectedServices] = useState<number[]>([]);
    const [notes, setNotes] = useState("");
    const [searchCus, setSearchCus] = useState('');
    const [searchSrv, setSearchSrv] = useState('');
    const [appointmentDate, setAppointmentDate] = useState<string>(""); // yyyy-mm-dd
    const [timeSlot, setTimeSlot] = useState<string>(""); // e.g. "09:00", "14:30"

    const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([
        "08:00", "09:00", "10:00", "11:00",
        "13:00", "14:00", "15:00", "16:00", "17:00"
    ]);


    useEffect(() => {
        const fetchData = async () => {
            const cus = await getCustomers();
            const srv = await getServiceSPA();
            setCustomers(cus);
            setServices(srv);
        };
        fetchData();
    }, []);

    useEffect(() => {
        const updateAvailableTimeSlots = () => {
            const allPossibleSlots = [
                "08:00", "09:00", "10:00", "11:00",
                "13:00", "14:00", "15:00", "16:00", "17:00",
                ...(DEMO_MODE ? ["18:00", "19:00", "20:00"] : [])
            ];

            if (!appointmentDate) {
                setAvailableTimeSlots([]);
                if (timeSlot) setTimeSlot("");
                return;
            }

            if (DEMO_MODE) {
                setAvailableTimeSlots(allPossibleSlots);
                return;
            }

            const todayFullDate = new Date();
            todayFullDate.setHours(0, 0, 0, 0);

            const selectedFullDate = new Date(appointmentDate + "T00:00:00");

            if (isNaN(selectedFullDate.getTime())) {
                console.error("Lỗi: appointmentDate không hợp lệ:", appointmentDate);
                setAvailableTimeSlots([]);
                if (timeSlot) setTimeSlot("");
                return;
            }

            let newAvailableSlots: string[] = [];

            if (selectedFullDate.getTime() < todayFullDate.getTime()) {
                // Ngày đã chọn là ngày trong quá khứ
                newAvailableSlots = [];
            } else if (selectedFullDate.getTime() === todayFullDate.getTime()) {
                // Ngày đã chọn là ngày hôm nay
                const now = new Date();
                const currentHour = now.getHours();
                const currentMinute = now.getMinutes();

                newAvailableSlots = allPossibleSlots.filter(slot => {
                    const [slotHourStr, slotMinuteStr] = slot.split(":");
                    const slotHour = parseInt(slotHourStr, 10);
                    const slotMinute = parseInt(slotMinuteStr, 10);

                    // Thời gian đặt hẹn phải cách thời gian hiện tại ít nhất 1 tiếng
                    const minBookingHour = currentHour + 1;

                    if (slotHour < minBookingHour) {
                        return false;
                    }
                    // Nếu giờ slot bằng giờ tối thiểu, phút của slot phải lớn hơn phút hiện tại
                    if (slotHour === minBookingHour && slotMinute <= currentMinute) {
                        return false;
                    }
                    return true;
                });
            } else {
                // Ngày đã chọn là ngày trong tương lai
                newAvailableSlots = allPossibleSlots;
            }

            setAvailableTimeSlots(newAvailableSlots);

            // Reset lại timeSlot nếu nó không còn trong danh sách khả dụng mới
            // hoặc nếu danh sách khả dụng rỗng và timeSlot đang có giá trị.
            if (timeSlot && !newAvailableSlots.includes(timeSlot)) {
                setTimeSlot("");
            } else if (newAvailableSlots.length === 0 && timeSlot) {
                // Trường hợp newAvailableSlots rỗng (ví dụ chọn ngày quá khứ) và timeSlot vẫn còn giá trị cũ
                setTimeSlot("");
            }
        };

        updateAvailableTimeSlots();
    }, [appointmentDate, timeSlot]);


    const searchCustomer = customers.filter((cus) => {
        return (
            cus.name.toLowerCase().includes(searchCus.toLowerCase())
        );
    })

    const handleToggleService = (id: number) => {
        if (selectedServices.includes(id)) {
            setSelectedServices((prev) => prev.filter((s) => s !== id));
        } else {
            setSelectedServices((prev) => [...prev, id]);
        }
    };

    // search service
    const filteredServices = services.filter((ser) => {
        return (
            ser.name.toLowerCase().includes(searchSrv.toLowerCase())
        );
    })


    const handleSubmit = async () => {

        if (!appointmentDate || !timeSlot) {
            alert("Vui lòng chọn ngày và khung giờ.");
            return;
        }

        if (!selectedCustomer && selectedServices.length === 0) {
            alert("Vui lòng chọn ít nhất một dịch vụ.");
            return;
        }

        const appointmentDateTime = `${appointmentDate}T${timeSlot}:00`;

        const totalPrice = services
            .filter((s) => selectedServices.includes(s.id))
            .reduce((sum, s) => sum + s.price, 0);

        const payload: AppointmentForm = {
            appointmentDateTime,
            totalPrice,
            notes,
            serviceIds: selectedServices,
        };

        // Nếu có khách hàng -> thêm userId
        if (selectedCustomer) {
            payload.userId = selectedCustomer.id;
        }

        try {
            await createAppointment(payload);
            alert("Đặt lịch thành công!");
            // Reset form
            setSelectedCustomer(null);
            setSelectedServices([]);
            setAppointmentDate("");
            setTimeSlot("");
            setNotes("");
        } catch (error: unknown) {
            if (error instanceof Error) {
                alert(error.message || "Đặt lịch thất bại.");
            } else {
                alert("Đặt lịch thất bại.");
            }
        }
    };

    const totalSelectedPrice = services
        .filter((s) => selectedServices.includes(s.id))
        .reduce((sum, s) => sum + s.price, 0);

    return (
        <div className="w-full pb-16">
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Đặt lịch hẹn
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Chọn khách hàng, liệu trình và khung giờ phục vụ.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2/3: Customer & Services */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Customer Select Card */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <label className="block text-sm font-semibold text-stone-900 dark:text-stone-100 mb-1">
                            Khách hàng
                        </label>
                        <p className="text-xs text-stone-500 mb-3">
                            Có thể để trống nếu là khách vãng lai đặt trực tiếp tại quầy.
                        </p>
                        <Listbox value={selectedCustomer} onChange={setSelectedCustomer}>
                            <div className="relative">
                                <Listbox.Button className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 text-left text-sm transition hover:border-stone-300 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
                                    {selectedCustomer ? (
                                        <div className="flex items-center gap-3.5">
                                            <img
                                                src={selectedCustomer.imageUrl}
                                                alt={selectedCustomer.name}
                                                className="h-11 w-11 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-stone-900 dark:text-stone-100 truncate">{selectedCustomer.name}</p>
                                                    {selectedCustomer.description && (
                                                        <span className="rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-2 py-0.5 text-[10px] font-medium text-[#9A7B3A] dark:text-[#C5A059]">
                                                            {selectedCustomer.description}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                                                    {selectedCustomer.email} · {selectedCustomer.phone}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-stone-400 text-xs">Chọn khách hàng (hoặc bỏ qua nếu khách vãng lai)...</span>
                                    )}
                                </Listbox.Button>
                                <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                                    <Listbox.Options className="absolute mt-1.5 max-h-64 overflow-auto w-full bg-white border border-stone-200 rounded-lg shadow-lg z-20 dark:bg-stone-900 dark:border-stone-700">
                                        <div className="sticky top-0 bg-white p-2 border-b border-stone-100 dark:bg-stone-900 dark:border-stone-800">
                                            <input
                                                type="text"
                                                placeholder="Tìm khách hàng theo tên..."
                                                value={searchCus}
                                                onChange={(e) => setSearchCus(e.target.value)}
                                                className="w-full px-3 py-1.5 border border-stone-200 rounded-md text-xs focus:outline-none focus:border-[#1B4332] dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                                            />
                                        </div>
                                        {searchCustomer.map((cus) => (
                                            <Listbox.Option
                                                key={cus.id}
                                                value={cus}
                                                className={({ active }) =>
                                                    `cursor-pointer select-none relative px-3.5 py-2.5 ${active ? "bg-stone-100 dark:bg-stone-800" : ""}`
                                                }
                                            >
                                                {({ selected }) => (
                                                    <div className="flex items-center gap-3 pr-6">
                                                        <img src={cus.imageUrl} alt={cus.name} className="w-9 h-9 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0" />
                                                        <div className="min-w-0 flex-1">
                                                            <p className={`text-xs text-stone-900 dark:text-stone-100 truncate ${selected ? "font-semibold" : "font-medium"}`}>
                                                                {cus.name}
                                                            </p>
                                                            <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                                                {cus.email} · {cus.description}
                                                            </p>
                                                        </div>
                                                        {selected && <CheckIcon className="w-4 h-4 text-[#1B4332] dark:text-[#C5A059] absolute right-3" />}
                                                    </div>
                                                )}
                                            </Listbox.Option>
                                        ))}
                                    </Listbox.Options>
                                </Transition>
                            </div>
                        </Listbox>
                    </div>

                    {/* Services Selection Card */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                            <div>
                                <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    Chọn liệu trình dịch vụ
                                </h3>
                                <p className="text-xs text-stone-500">Đã chọn {selectedServices.length} dịch vụ</p>
                            </div>
                            <input
                                type="text"
                                className="w-full sm:w-64 px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-xs focus:outline-none focus:border-[#1B4332] bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white"
                                placeholder="Tìm theo tên dịch vụ..."
                                value={searchSrv}
                                onChange={(e) => setSearchSrv(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[460px] overflow-y-auto pr-1">
                            {filteredServices.map((service) => {
                                const isChecked = selectedServices.includes(service.id);
                                return (
                                    <div
                                        key={service.id}
                                        onClick={() => handleToggleService(service.id)}
                                        className={`cursor-pointer rounded-xl border p-3 transition flex gap-3 ${
                                            isChecked
                                                ? 'border-[#1B4332] bg-[#1B4332]/5 dark:border-[#C5A059] dark:bg-[#C5A059]/10'
                                                : 'border-stone-200/80 bg-white hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900/50'
                                        }`}
                                    >
                                        <img
                                            src={service.images[0]}
                                            alt={service.name}
                                            className="h-20 w-24 rounded-lg object-cover flex-shrink-0"
                                        />
                                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 line-clamp-2">
                                                        {service.name}
                                                    </p>
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => {}}
                                                        className="mt-0.5 h-4 w-4 accent-[#1B4332] flex-shrink-0"
                                                    />
                                                </div>
                                                <p className="mt-1 text-[11px] text-stone-500">
                                                    {service.serviceType} · {service.duration} phút
                                                </p>
                                            </div>
                                            <p className="text-xs font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                                {service.price.toLocaleString("vi-VN")} ₫
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right 1/3: Booking Summary & Date/Time */}
                <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5 space-y-5 lg:sticky lg:top-4">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                        Chi tiết lịch hẹn
                    </h3>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Ngày hẹn
                        </label>
                        <input
                            type="date"
                            value={appointmentDate}
                            onChange={(e) => setAppointmentDate(e.target.value)}
                            min={DEMO_MODE ? undefined : new Date().toISOString().split("T")[0]}
                            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Khung giờ {!appointmentDate && <span className="text-stone-400 font-normal">(Chọn ngày trước)</span>}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {availableTimeSlots.map((slot) => (
                                <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setTimeSlot(slot)}
                                    disabled={!appointmentDate}
                                    className={`py-2 px-2 border rounded-lg text-xs font-medium tabular-nums transition ${
                                        timeSlot === slot
                                            ? "border-[#1B4332] bg-[#1B4332] text-[#FAF8F5]"
                                            : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                                    } ${!appointmentDate ? "opacity-45 cursor-not-allowed" : ""}`}
                                >
                                    {slot}
                                </button>
                            ))}
                        </div>
                        {appointmentDate && availableTimeSlots.length === 0 && (
                            <p className="mt-2 text-xs text-rose-500">
                                Khung giờ ngày hôm nay đã hết. Vui lòng chọn ngày hẹn khác.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Ghi chú <span className="text-stone-400 font-normal">(dị ứng, yêu cầu phòng...)</span>
                        </label>
                        <textarea
                            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Nhập ghi chú nếu có..."
                        />
                    </div>

                    <div className="border-t border-stone-100 pt-4 dark:border-stone-800 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-stone-500">Tổng thanh toán dự kiến</span>
                            <span className="text-lg font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                {totalSelectedPrice.toLocaleString("vi-VN")} ₫
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            className="w-full rounded-lg bg-[#1B4332] px-4 py-2.5 text-[13px] font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
                        >
                            Đặt lịch hẹn
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;
