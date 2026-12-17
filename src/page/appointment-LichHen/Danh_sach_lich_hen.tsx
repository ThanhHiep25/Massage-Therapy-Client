import { useEffect, useState } from "react";
import { deleteAppointment, exportAppointmentToExcel, getAppointmentAll, updateStatusPaid } from "../../service/apiAppoinment";
import { AppointmentResponse } from '../../interface/Appointment_interface';
import { motion } from 'framer-motion'
import AppointmentDetailModal from "./AppointmentDetailModal";
import { toast, ToastContainer } from "react-toastify";
import AppointmentList from "../../components/appointment/AppointmentList";
import AppointmentFilters from "../../components/appointment/AppointmentFilters";
import AnonymousAppointmentList from "../../components/appointment/AnonymousAppointmentList";
import PaymentModal from "../Payment/PaymentModal";
import { FaFileExcel, FaLeaf } from "react-icons/fa";



const pageSize = 8;
const NEW_THRESHOLD_SECONDS = 300;
const AUTO_REFRESH_INTERVAL = 30000;

const AppoinmentList: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [appointment, setAppointment] = useState<AppointmentResponse[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"MEMBER" | "GUEST">("MEMBER");
  const [openModal, setOpenModal] = useState(false);
  const [openPaymentModal, setopenPaymentModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageAmonyus, setCurrentPageAmonyus] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchItemAmonyus, setSearchItemAmonyus] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [statusFilterAmonyus, setStatusFilterAmonyus] = useState("");

  const statusMap: Record<
    string,
    { label: string; color: string }
  > = {
    SCHEDULED: { label: "Đã đặt lịch", color: "sm:px-2 px-1 py-1 sm:text-sm text-[10px] text-white  rounded-full bg-blue-600/70" },
    COMPLETED: { label: "Hoàn thành", color: "sm:px-2 px-1 py-1 sm:text-sm text-[10px] text-white rounded-full bg-green-600/70" },
    CANCELLED: { label: "Đã hủy", color: "sm:px-2 px-1 py-1 sm:text-sm text-[10px] text-white rounded-full bg-red-500/70" },
    PENDING: { label: "Chờ xác nhận", color: "sm:px-2 px-1 py-1 sm:text-sm text-[10px] text-white rounded-full bg-yellow-500/70" },
    PAID: { label: "Đã thanh toán", color: 'sm:px-2 px-1 py-1 sm:text-sm text-[10px] text-white rounded-full bg-green-600/70' }
  };



  useEffect(() => {
    setLoading(true);
    try {
      fetchAppointment();
    } catch (error) {
      console.error("Không thể lấy danh sách lịch hẹn:", error);
    } finally {
      setLoading(false);
    }

  }, []);

  useEffect(() => {
    const intervalId = setInterval(fetchAppointment, AUTO_REFRESH_INTERVAL);
    return () => clearInterval(intervalId);
  }, [])

  const fetchAppointment = async () => {
    try {
      const response = await getAppointmentAll();
      const now = Date.now();
      const sortedAppointments = response.sort((a: { createdAt: string }, b: { createdAt: string }) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB.getTime() - dateA.getTime();
      });
      setAppointment(sortedAppointments.map((appt: AppointmentResponse & { isNew?: boolean }) => ({
        ...appt,
        isNew: (now - new Date(appt.createdAt).getTime()) / 2000 < NEW_THRESHOLD_SECONDS,
      })));

    } catch (error) {
      console.error("Không thể lấy danh sách lịch hẹn:", error);
    }
  };

  const filteredAppointment = appointment.filter((appoint) => {
    return (
      appoint.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (statusFilter === "" || appoint.status === statusFilter)
    );
  });

  const fillteredAppointmentAmonyus = appointment.filter((apt) => {
    return (apt.gustName?.toLowerCase().includes(searchItemAmonyus.toLowerCase())
      &&
      (statusFilterAmonyus === "" || apt.status === statusFilterAmonyus)
    )
  });


  // const paginatedAppointment = filteredAppointment.slice(
  //   (currentPage - 1) * pageSize,
  //   currentPage * pageSize
  // );

  // const paginatedAppointmentAmonyus = fillteredAppointmentAmonyus.slice(
  //   (currentPageAmonyus - 1) * pageSize,
  //   currentPageAmonyus * pageSize
  // );

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  const handlePageChangeAmonyus = (_: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPageAmonyus(value);
  };


  // Xem chi tiết
  const handleOpenModal = (appointment: AppointmentResponse) => {
    setSelectedAppointment(appointment);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedAppointment(null);
  };

  // Payment modal
  const handleOpenPaymentModal = (appointment: AppointmentResponse) => {
    setSelectedAppointment(appointment);
    setopenPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setopenPaymentModal(false);
    setSelectedAppointment(null);
  };


  const handleDeleted = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa lịch hẹn này ?')) return;

    try {
      await deleteAppointment(id)
      toast.success(`Xóa dịch vụ thành công`)
      fetchAppointment();
    } catch (error) {
      console.error(`Lỗi kích hoạt dịch vụ`, error);
      toast.error("Xác nhận thất bại")
    }
  }

  const handleUpdateAppointmentPaidStatus = async (id: number, name: string) => {
    if (!window.confirm('Bạn có chắc muốn xác nhận thanh toán lịch hẹn này ?')) return;

    try {
      await updateStatusPaid(id)
      toast.success(`Xác nhận thanh toán lịch hẹn ${name} thành công`)
      fetchAppointment();
    } catch (error) {
      console.error(`Lỗi kích hoạt dịch vụ`, error);
      toast.error("Xác nhận thất bại")
    }
  }

  // Xuất excel lịch hẹn
  const exportExcel = async () => {
    try {
      await exportAppointmentToExcel();
    } catch (error: unknown) {
      console.log('====================================');
      console.log("Lỗi khi xuat excel", error);
      console.log('====================================');
    }
  }


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải danh sách lịch hẹn...
        </span>
      </div>
    );
  }


  const totalAll = appointment.length;
  const scheduledTotal = appointment.filter((a) => a.status === "SCHEDULED").length;
  const paidTotal = appointment.filter((a) => a.status === "PAID" || a.status === "COMPLETED").length;
  const cancelledTotal = appointment.filter((a) => a.status === "CANCELLED").length;

  return (
    <div className="w-full pb-16 space-y-6">
      <ToastContainer />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Danh sách lịch hẹn
        </h2>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-[13px] font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
          onClick={exportExcel}
        >
          <FaFileExcel size={15} className="text-[#1B4332] dark:text-[#C5A059]" />
          <span>Xuất Excel</span>
        </button>
      </div>

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng lịch hẹn</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">{totalAll}</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Chờ phục vụ</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">{scheduledTotal}</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Hoàn thành / Thanh toán</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">{paidTotal}</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Đã hủy</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-rose-600 dark:text-rose-400">{cancelledTotal}</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-800 dark:bg-[#141B18]">
        <button
          type="button"
          onClick={() => setActiveTab("MEMBER")}
          className={`rounded-md px-4 py-2 text-xs font-medium transition ${
            activeTab === "MEMBER"
              ? "bg-[#1B4332] text-[#FAF8F5]"
              : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          }`}
        >
          Khách hàng thành viên ({filteredAppointment.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("GUEST")}
          className={`rounded-md px-4 py-2 text-xs font-medium transition ${
            activeTab === "GUEST"
              ? "bg-[#1B4332] text-[#FAF8F5]"
              : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          }`}
        >
          Khách hàng vãng lai ({fillteredAppointmentAmonyus.length})
        </button>
      </div>

      {activeTab === "MEMBER" ? (
        <div>
          <AppointmentFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
          />
          <AppointmentList
            appointments={filteredAppointment}
            statusMap={statusMap}
            handleOpenModal={handleOpenModal}
            handleOpenPaymentModal={handleOpenPaymentModal}
            handleDeleted={handleDeleted}
            currentPage={currentPage}
            pageSize={pageSize}
            handlePageChange={handlePageChange}
          />
        </div>
      ) : (
        <div>
          <AppointmentFilters
            searchTerm={searchItemAmonyus}
            setSearchTerm={setSearchItemAmonyus}
            statusFilter={statusFilterAmonyus}
            setStatusFilter={setStatusFilterAmonyus}
          />
          <AnonymousAppointmentList
            appointments={fillteredAppointmentAmonyus}
            statusMap={statusMap}
            handleOpenModal={handleOpenModal}
            handleOpenPaymentModal={handleOpenPaymentModal}
            handleDeleted={handleDeleted}
            currentPage={currentPageAmonyus}
            pageSize={pageSize}
            handlePageChange={handlePageChangeAmonyus}
          />
        </div>
      )}

      <AppointmentDetailModal
        open={openModal}
        onClose={handleCloseModal}
        appointment={selectedAppointment}
        onUpdateSuccess={fetchAppointment}
      />

      <PaymentModal
        open={openPaymentModal}
        onClose={handleClosePaymentModal}
        appointment={selectedAppointment}
        onUpdateSuccess={fetchAppointment}
        handleUpdateAppointmentPaidStatus={handleUpdateAppointmentPaidStatus}
      />

    </div>
  );
};

export default AppoinmentList;
