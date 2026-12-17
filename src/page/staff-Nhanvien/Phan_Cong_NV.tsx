import { useEffect, useState } from "react";
import { getEmployees } from "../../service/apiStaff";
import { StaffDataFull } from "../../interface/StaffData_interface";

import { AssignmentFormData, AssignmentStaffData } from "../../interface/AssignmentStaff_interface";
import { createAssignmentStaff, deleteAssignmentStaff, getAssignmentStaff, updateAssignmentStaff } from "../../service/apiAssignmentStaff";
import "react-datepicker/dist/react-datepicker.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from 'framer-motion'
import EmployeeList from "../../components/staff/assignmentStaff/EmployeeList";
import ServiceList from "../../components/staff/assignmentStaff/ServiceList";
import AssignmentForm from "../../components/staff/assignmentStaff/AssignmentForm";
import AssignmentTable from "../../components/staff/assignmentStaff/AssignmentTable";
import Pagination from "../../components/staff/assignmentStaff/Pagination";
import { getAppointmentScheduled } from "../../service/apiAppoinment";
import { AppointmentResponse } from "../../interface/Appointment_interface";
import { getDepartments } from "../../service/apiDepartment";
import { DepartmentResponse } from "../../interface/Department_interface";
import Department from "../../components/staff/department/Department";
import { FaLeaf } from "react-icons/fa";


// Danh sách ngày lễ (chuẩn định dạng YYYY-MM-DD)
const holidays = ["2025-04-30", "2025-05-01", "2025-09-02"];
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];



/**
 * Component để phân công nhân viên
 * 
 * Trang này có 3 phần:
 * 1. Danh sách nhân viên
 * 2. Danh sách dịch vụ
 * 3. Form để tạo phân công mới
 * 
 * Sau khi tạo phân công, sẽ được thêm vào danh sách phân công
 * 
 * Nhấn vào nút "Xóa" để xóa phân công
 * Nhấn vào nút "Cập nhật" để cập nhật phân công
 * 
 * Có thể thay đổi kích thước trang và số lượng phân công trên 1 trang
 * 
 * @returns React component
 */
const AssignmentStaff: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [employees, setEmployees] = useState<StaffDataFull[]>([]);
    const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
    const [department, setDepartment] = useState<DepartmentResponse[]>([]);
    const [assignments, setAssignments] = useState<AssignmentStaffData[]>([]);
    const [formData, setFormData] = useState<AssignmentFormData>({
        staffId: 0,
        appointmentId: 0,
        departmentId: 0,
        assignedDate: localDate,
        note: "",
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editFormData, setEditFormData] = useState<{
        assignedDate: string;
        departmentId: number;
        note: string;
    }>({
        assignedDate: "",
        departmentId: 0,
        note: "",
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [searchStaff, setSearchStaff] = useState("");

    useEffect(() => {
        setLoading(true);
        try {
            fetchEmployees();
            fetchServices();
            fetchAssignments();
            fetchDepartment();
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    }, []);


    // Lấy danh sách nhân viên
    const fetchEmployees = async () => {
        try {
            const response = await getEmployees();
            setEmployees(response);
        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    };

    // Lấy danh sách phân công nhân viên
    const fetchAssignments = async () => {
        try {
            const response = await getAssignmentStaff();
            setAssignments(response);
        } catch (error) {
            console.error("Error fetching assignments:", error);
        }
    };

    // Lấy danh sách phòng
    const fetchDepartment = async () => {
        try {
            const response = await getDepartments();
            setDepartment(response);
        } catch (error) {
            console.error("Error fetching assignments:", error);
        }
    }


    // Lấy danh sách dịch vụ
    const fetchServices = async () => {
        try {
            const response = await getAppointmentScheduled();
            setAppointments(response);
        } catch (error) {
            console.error("Lỗi tải danh sách dịch vụ:", error);
        }
    };

    // Tạo phân công nhân viên
    const handleCreate = async () => {
        if (formData.staffId === 0) {
            toast.warning("Vui lòng chọn nhân viên!");
            return;
        }
        if (formData.appointmentId === 0) {
            toast.warning("Vui lòng chọn dịch vụ!");
            return;
        }

        if (formData.departmentId === 0) {
            toast.warning("Vui lòng chọn phòng")
            return;
        }

        const assignedDate = new Date(formData.assignedDate);
        const today = new Date();
        assignedDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        if (assignedDate < today) {
            toast.warning("Ngày phân công phải là từ thời điểm hiện tại trở đi!");
            return;
        }

        try {

            const newAssignment = await createAssignmentStaff(formData);
            setAssignments((prev) => [...prev, newAssignment]);
            toast.success("Tạo phân công thành công!");
            setFormData({
                staffId: 0,
                appointmentId: 0,
                departmentId: 0,
                assignedDate: localDate,
                note: "",
            });
            setSearchTerm("");
            setSearchStaff("");
        }
        catch (error) {

            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 2001) {
                toast.warning("Nhân viên này đang được phân công cho dịch vụ khác!");
                return;
            }
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 2000) {
                toast.warning("Nhân viên đã đặt giới hạn cho phòng này!");
                return;
            }
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 404) {
                toast.warn("Bạn chưa chọn phòng!");
                return;
            }
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 1006) {
                toast.warning("Lịch hẹn này đã có phòng trước đó!");
                return;
            }

            toast.error("Phân công nhân viên thất bại!");
            console.error("Error creating assignment:", error);
        }

    };


    // Xóa phân công nhân viên
    const handleDelete = async (id: number) => {
        try {
            if (!window.confirm("Bạn có chắc chắn muốn xóa phân công này?")) return;
            await deleteAssignmentStaff(id);
            toast.success("Xóa phân công thành công!");
            setAssignments((prev) => prev.filter((item) => item.id !== id));
        }
        catch (error) {
            toast.error("Xóa phân công thất bại!");
            console.error("Error deleting assignment:", error);
        }
    };

    // Cập nhật thông tin phân công
    const handleUpdate = async (id: number) => {
        try {
            console.log('Bắt đầu handleUpdate cho ID:', id);
            console.log('editFormData khi update:', editFormData);
            await updateAssignmentStaff(id, {
                ...editFormData,
                staffId: assignments.find((a) => a.id === id)?.staff.staffId ?? 0,
                appointmentId: assignments.find((a) => a.id === id)?.appointment.id ?? 0,
                departmentId: editFormData.departmentId,
            });
            toast.success("Cập nhật thành công!");
            setEditingId(null);
            fetchAssignments();
        } catch (error) {
            toast.error("Cập nhật thất bại!");
            console.error("Error updating assignment:", error);
        }
    }

    // Tính số lượng trang tổng cộng
    const totalPages = Math.ceil(assignments.length / pageSize);

    // Cắt dữ liệu theo trang hiện tại
    const currentAssignments = assignments.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Thay đổi trang
    const handlePageChange = (pageNumber: number): void => {
        setCurrentPage(pageNumber);
    };

    // Thay đổi page size
    const handlePageSizeChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1); // Khi thay đổi kích thước trang, reset lại trang hiện tại
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
                <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
                    Đang tải dữ liệu phân công...
                </span>
            </div>
        );
    }

    return (
        <div className="w-full space-y-5 pb-16">
            <ToastContainer />
            <div>
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Phân công nhân viên
                </h2>
            </div>

            {formData.staffId > 0 &&
                (() => {
                    const existingCount = assignments.filter(
                        (a) =>
                            a.staff?.staffId === Number(formData.staffId) &&
                            a.assignedDate === formData.assignedDate &&
                            a.status !== "CANCELLED"
                    ).length;
                    if (existingCount === 0) return null;
                    const staffName =
                        employees.find((e) => e.staffId === Number(formData.staffId))?.name || "Nhân viên";
                    return (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                            Lưu ý: <strong>{staffName}</strong> đã có{" "}
                            <span className="font-semibold tabular-nums">{existingCount}</span> ca phân công trong ngày{" "}
                            <span className="tabular-nums">{formData.assignedDate}</span>.
                        </div>
                    );
                })()}

            {/* Top 2-Column Workspace: Create Assignment (2/3) + Quick Add Room (1/3) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 p-6 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 space-y-5">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                        Tạo phân công mới
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <EmployeeList
                            employees={employees}
                            formData={{ staffId: formData.staffId }}
                            setFormData={(data) =>
                                setFormData((prev) => ({ ...prev, ...data }))
                            }
                            searchStaff={searchStaff}
                            setSearchStaff={setSearchStaff}
                        />
                        <ServiceList
                            appointments={appointments}
                            formData={formData}
                            setFormData={(data) =>
                                setFormData((prev) => ({ ...prev, ...data }))
                            }
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                        />
                    </div>
                    <AssignmentForm
                        formData={formData}
                        setFormData={(data) =>
                            setFormData((prev) => ({ ...prev, ...data }))
                        }
                        handleCreate={handleCreate}
                        holidays={holidays}
                        department={department}
                    />
                </div>

                <div>
                    <Department onReload={fetchDepartment} />
                </div>
            </div>
            <AssignmentTable
                assignments={currentAssignments}
                editingId={editingId}
                setEditingId={setEditingId}
                editFormData={editFormData}
                setEditFormData={(data) =>
                    setEditFormData((prev) => ({ ...prev, ...data }))
                }
                handleDelete={handleDelete}
                handleUpdate={handleUpdate}
                department={department}
            />
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                handlePageChange={handlePageChange}
                pageSize={pageSize}
                handlePageSizeChange={handlePageSizeChange}
            />
        </div>
    );

}

export default AssignmentStaff;