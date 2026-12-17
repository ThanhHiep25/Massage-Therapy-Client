import { useState, useEffect, useCallback } from "react";
import { getEmployees, getPositions, updateEmployee, deleteEmployee, activeEmp, deactiveEmp, exportStaffToExcel } from "../../service/apiStaff";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Captions, CaptionsOff, DeleteIcon, Edit3, LayoutGrid, List } from "lucide-react";
import { motion } from 'framer-motion'
import { Position, StaffDataFull } from "../../interface/StaffData_interface";
import { Pagination } from "@mui/material";
import RenderNotFound from "../../components/notFound/renderNotFound";
import { FaFileExcel, FaLeaf } from "react-icons/fa";
import axios from "axios";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const STAFF = import.meta.env.VITE_CLOUDINARY_UPLOAD_STAFF;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`

const pageSize = 6;


const EmployeeList = () => {
  const [loading, setLoading] = useState(true);
  // const [errors, setErrors] = useState<{ [key: string]: string }>({}); // Original errors state, perhaps for a general form
  const [editingErrors, setEditingErrors] = useState<{ [staffId: number]: { [field: string]: string } }>({}); // Errors for specific editing rows
  const [employees, setEmployees] = useState<StaffDataFull[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [editingRows, setEditingRows] = useState<{ [key: number]: any }>({});
  const [editMode, setEditMode] = useState<{ [key: number]: boolean }>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState("");
  const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
  const [currentPage, setCurrentPage] = useState(1);
  const [previewImages, setPreviewImages] = useState<{ [key: number]: string }>({});


  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        await fetchEmployees();
        await fetchPositions();
      } catch (error: unknown) {
        console.error("Error fetching data:", error);
        toast.error("Lỗi tải dữ liệu ban đầu.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await getEmployees();
      setEmployees(response);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Lỗi tải danh sách nhân viên.");
    }
  };

  const fetchPositions = async () => {
    try {
      const response = await getPositions();
      setPositions(response);
    } catch (error) {
      console.error("Error fetching positions:", error);
      toast.error("Lỗi tải danh sách chức vụ.");
    }
  };

  // --- Hàm kiểm tra validation ( Reuse this as it is good) ---
  const validateField = useCallback((name: string, value: string): string => {
    value = String(value || "").trim(); // Ensure value is a string and trim
    switch (name) {
      case 'name':
        if (!value) return "Vui lòng nhập họ và tên.";
        if (!/^[a-zA-Z\u00C0-\u1FFF\s]+$/.test(value)) return "Họ và tên chỉ được chứa chữ cái và khoảng trắng.";
        return "";
      case 'phone':
        if (!value) return "Vui lòng nhập số điện thoại.";
        if (!/^0\d{9}$/.test(value)) {
          return "Số điện thoại phải bắt đầu bằng 0 và có đúng 10 chữ số.";
        }
        return "";
      case 'email':
        if (!value) return "Vui lòng nhập email.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Email không hợp lệ.";
        return "";
      case 'address':
        if (!value) return "Vui lòng nhập địa chỉ.";
        return "";
      default:
        return "";
    }
  }, []);


  const handleEditChange = async (staffId: number, field: string, value: string | number) => {
    if (field === "status") return;
    setEditingRows((prev) => ({
      ...prev,
      [staffId]: {
        ...prev[staffId],
        [field]: value,
      },
    }));
    // Clear error for this field when user types
    setEditingErrors(prevErrors => ({
      ...prevErrors,
      [staffId]: {
        ...prevErrors[staffId],
        [field]: ""
      }
    }));
    // No need to fetchEmployees here, it will be fetched on save or cancel
  };

  const handleEditBlur = (staffId: number, field: string, value: string | number) => {
    const errorMessage = validateField(field, String(value));
    setEditingErrors(prevErrors => ({
      ...prevErrors,
      [staffId]: {
        ...prevErrors[staffId],
        [field]: errorMessage
      }
    }));
  };


  const handleEdit = (staffId: number) => {
    setEditMode((prev) => ({ ...prev, [staffId]: true }));
    // Initialize editingRows with current employee data if not already set
    const employee = employees.find(emp => emp.staffId === staffId);
    if (employee) {
      setEditingRows(prev => ({
        ...prev,
        [staffId]: { ...employee, ...prev[staffId] } // Prioritize existing edits
      }));
    }
    // Clear any previous errors for this row
    setEditingErrors(prev => ({ ...prev, [staffId]: {} }));
  };


  const handleCancelEdit = (staffId: number) => {
    setEditingRows((prev) => {
      const newRows = { ...prev };
      delete newRows[staffId];
      return newRows;
    });
    setEditMode((prev) => ({ ...prev, [staffId]: false }));
    setPreviewImages(prev => {
      const newPreviews = { ...prev };
      delete newPreviews[staffId];
      return newPreviews;
    });
    // Clear errors for this row
    setEditingErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[staffId];
      return newErrors;
    });
  };


  const handleSaveEmployee = async (staffId: number) => {
    const employeeToUpdate = employees.find((emp) => emp.staffId === staffId);
    if (!employeeToUpdate) return;

    const currentEdits = editingRows[staffId] || {};
    const dataToValidate = {
      name: currentEdits.name ?? employeeToUpdate.name,
      email: currentEdits.email ?? employeeToUpdate.email,
      phone: currentEdits.phone ?? employeeToUpdate.phone,
      address: currentEdits.address ?? employeeToUpdate.address,
      positionId: currentEdits.positionId ?? employeeToUpdate.position?.positionId,
    };

    let formIsValid = true;
    const newErrorsForStaff: { [key: string]: string } = {};

    // Validate relevant fields
    (Object.keys(dataToValidate) as Array<keyof typeof dataToValidate>).forEach(field => {
      if (field === 'positionId') return; // positionId is a select, usually doesn't need this type of validation
      const errorMessage = validateField(field, String(dataToValidate[field]));
      if (errorMessage) {
        newErrorsForStaff[field] = errorMessage;
        formIsValid = false;
      }
    });
    if (!dataToValidate.positionId) { // Specific check for positionId
      newErrorsForStaff["positionId"] = "Vui lòng chọn chức vụ.";
      formIsValid = false;
    }


    setEditingErrors(prev => ({
      ...prev,
      [staffId]: newErrorsForStaff
    }));

    if (!formIsValid) {
      toast.error("Vui lòng kiểm tra lại thông tin đã nhập.");
      return;
    }

    if (!window.confirm("Bạn có chắc chắn muốn cập nhật thông tin nhân viên này không?")) return;

    try {
      const updatedData = {
        ...employeeToUpdate,
        ...currentEdits,
        positionId: currentEdits.positionId ?? employeeToUpdate.position?.positionId,
        position: { // Ensure position object is correctly structured if positionId changed
          ...employeeToUpdate.position,
          positionId: currentEdits.positionId ?? employeeToUpdate.position?.positionId,
          positionName: positions.find(p => p.positionId === (currentEdits.positionId ?? employeeToUpdate.position?.positionId))?.positionName || ""
        }
      };

      if (currentEdits.imageFile) {
        const formData = new FormData();
        formData.append("file", currentEdits.imageFile);
        formData.append(UPLOAD_PRESET, STAFF);

        try {
          const uploadResponse = await axios.post(CLOUDINARY_URL, formData);
          updatedData.imageUrl = uploadResponse.data.secure_url;
        } catch (error: unknown) {
          console.error("Lỗi khi tải ảnh lên:", error);
          toast.error("Lỗi khi tải ảnh lên, vui lòng thử lại.");
          return;
        }
      }

      await updateEmployee(staffId, updatedData);
      // Instead of locally updating, fetch fresh data to ensure consistency
      await fetchEmployees();

      setEditingRows((prev) => {
        const newRows = { ...prev };
        delete newRows[staffId];
        return newRows;
      });
      setEditMode((prev) => ({ ...prev, [staffId]: false }));
      setPreviewImages(prev => {
        const newPreviews = { ...prev };
        delete newPreviews[staffId];
        return newPreviews;
      });
      setEditingErrors(prev => { // Clear errors on successful save
        const newErrors = { ...prev };
        delete newErrors[staffId];
        return newErrors;
      });
      toast.success("Cập nhật thông tin nhân viên thành công!");
    } catch (error) {
      console.error("Lỗi khi cập nhật thông tin nhân viên:", error);
      toast.error("Cập nhật thất bại!");
    }
  };


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, staffId: number) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2048576) { // 2MB
        toast.error("Ảnh quá lớn! Vui lòng chọn ảnh dưới 2MB.");
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setPreviewImages((prev) => ({ ...prev, [staffId]: previewUrl }));
      setEditingRows((prev) => ({
        ...prev,
        [staffId]: { ...prev[staffId], imageFile: file }
      }));
    }
  };

  // Xóa nhân viên
  const handleDeleteEmployee = async (staffId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa nhân viên này không?")) return;
    try {
      const response = await deleteEmployee(staffId);
      setEmployees((prev) => prev.filter((emp) => emp.staffId !== staffId));
      return response;
      toast.success("Xóa nhân viên thành công!");
    } catch (error: unknown) {
      console.error("🔥 Lỗi toàn bộ:", error);

      if ((error as { response?: { data?: { code?: number } } }).response?.data?.code === 1006) {
        toast.error("Không thể xóa nhân viên này đang phụ trách lịch hẹn nào đó!");
      } else {
        const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(errorMessage || "Xóa nhân viên thất bại!");
      }
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesName = emp.name.toLowerCase().includes(searchTerm.toLowerCase());
    const isEmpActive = emp.status === "ACTIVE" || emp.status === "ACTIVATE";
    const matchesStatus =
      statusFilter === "" ||
      (statusFilter === "ACTIVE" ? isEmpActive : emp.status === statusFilter);
    const matchesPosition =
      positionFilter === "" || String(emp.position?.positionId || "") === positionFilter;
    return matchesName && matchesStatus && matchesPosition;
  });

  const activeCount = employees.filter((e) => e.status === "ACTIVE" || e.status === "ACTIVATE").length;
  const inactiveCount = employees.length - activeCount;

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  const handleDeactivate = async (staffId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn ngưng làm việc nhân viên này không?")) return;
    try {
      await deactiveEmp(staffId);
      await fetchEmployees();
      toast.success("Ngưng làm việc nhân viên thành công!");
    } catch (error) {
      console.error("Lỗi khi ngưng làm việc nhân viên:", error);
      toast.error("Ngưng làm việc thất bại!");
    }
  }

  const handleActivate = async (staffId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn kích hoạt nhân viên này không?")) return;
    try {
      await activeEmp(staffId);
      await fetchEmployees();
      toast.success("Kích hoạt nhân viên thành công!");
    } catch (error) {
      console.error("Lỗi khi kích hoạt nhân viên:", error);
      toast.error("Kích hoạt thất bại!");
    }
  }

  const exportExcel = async () => {
    try {
      await exportStaffToExcel();
      // Toast or notification for success can be added here
    } catch (error: unknown) {
      console.log("Lỗi khi xuat excel", error);
      toast.error("Xuất excel thất bại!");
    }
  }

  // The original handleBlur and validateForm are not used for inline editing,
  // but kept here if you have another form elsewhere.
  // --- Xử lý khi một trường mất focus (onBlur) ---
  // const handleBlur_original = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  //   const { name, value } = e.target;
  //   if (['name', 'phone', 'email', 'address', 'startDate', 'positionId'].includes(name)) {
  //     const errorMessage = validateField(name, value);
  //     setErrors((prevErrors) => ({ // This setErrors is for the global errors state
  //       ...prevErrors,
  //       [name]: errorMessage,
  //     }));
  //   }
  // };

  // --- Hàm kiểm tra validation cho toàn bộ form (khi submit) ---
  // const validateForm_original = (formDataToCheck: any): boolean => { // Added formDataToCheck parameter
  //   const newErrors: { [key: string]: string } = {};
  //   let isValid = true;
  //   const fieldsToValidate: (keyof typeof formDataToCheck)[] = ['name', 'phone', 'email', 'address']; // Removed startDate, positionId as they are selects or date pickers

  //   fieldsToValidate.forEach(field => {
  //     const errorMessage = validateField(field, formDataToCheck[field]);
  //     if (errorMessage) {
  //       newErrors[field] = errorMessage;
  //       isValid = false;
  //     }
  //   });
  //   // setErrors(newErrors); // This setErrors is for the global errors state
  //   return isValid;
  // };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
        <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Đang tải danh sách nhân viên...
        </span>
      </div>
    );
  }


  return (
    <div className="w-full pb-16 relative">
      <ToastContainer limit={3} />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
            Danh sách nhân viên
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-800 dark:bg-[#141B18]">
            <button
              type="button"
              onClick={() => setViewMode("GRID")}
              title="Xem dạng thẻ"
              className={`rounded-md p-1.5 transition ${viewMode === "GRID" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              title="Xem dạng bảng"
              className={`rounded-md p-1.5 transition ${viewMode === "TABLE" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
            onClick={exportExcel}
          >
            <FaFileExcel size={15} className="text-[#1B4332] dark:text-[#C5A059]" />
            <span>Xuất Excel</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Strip */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng nhân sự</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">{employees.length}</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Đang làm việc</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
          <p className="text-[11px] uppercase tracking-wider text-stone-500">Đã nghỉ việc</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-stone-600 dark:text-stone-400">{inactiveCount}</p>
        </div>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên..."
          className="w-full rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
        />
        <select
          className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-56"
          value={positionFilter}
          onChange={(e) => { setPositionFilter(e.target.value); setCurrentPage(1); }}
        >
          <option value="">Tất cả chức vụ</option>
          {positions.map((pos) => (
            <option key={pos.positionId} value={String(pos.positionId)}>
              {pos.positionName}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-48"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang làm việc</option>
          <option value="DEACTIVATED">Đã nghỉ việc</option>
        </select>
      </div>

      {employees.length > 0 ? (
        viewMode === "TABLE" ? (
          <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
                  <tr>
                    <th className="px-5 py-3 font-medium">Nhân viên</th>
                    <th className="px-5 py-3 font-medium">Chức vụ</th>
                    <th className="px-5 py-3 font-medium">Email / SĐT</th>
                    <th className="px-5 py-3 font-medium">Ngày vào</th>
                    <th className="px-5 py-3 font-medium">Trạng thái</th>
                    <th className="px-5 py-3 font-medium text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                  {paginatedEmployees.map((employee) => {
                    const isActive = employee.status === "ACTIVATE" || employee.status === "ACTIVE";
                    return (
                      <tr key={employee.staffId} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img src={employee.imageUrl} alt={employee.name} className="h-8 w-8 rounded-full object-cover border border-stone-200 dark:border-stone-700" />
                            <div>
                              <p className="font-medium text-stone-900 dark:text-stone-100">{employee.name}</p>
                              <p className="text-[11px] text-stone-400 truncate max-w-[180px]">{employee.address}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-stone-600 dark:text-stone-300">{employee.position?.positionName}</td>
                        <td className="px-5 py-3.5">
                          <p className="text-stone-700 dark:text-stone-300">{employee.email}</p>
                          <p className="tabular-nums text-[11px] text-stone-400">{employee.phone}</p>
                        </td>
                        <td className="px-5 py-3.5 tabular-nums text-stone-600 dark:text-stone-400">{employee.startDate}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"}`}>
                            {isActive ? "Đang làm việc" : "Đã nghỉ việc"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button title="Chỉnh sửa" onClick={() => { setViewMode("GRID"); handleEdit(employee.staffId); }} className="rounded-md border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300"><Edit3 className="w-3.5 h-3.5" /></button>
                            {isActive ? (
                              <button title="Ngừng làm việc" onClick={() => handleDeactivate(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700"><CaptionsOff className="w-3.5 h-3.5" /></button>
                            ) : (
                              <button title="Kích hoạt" onClick={() => handleActivate(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-stone-700"><Captions className="w-3.5 h-3.5" /></button>
                            )}
                            <button title="Xóa" onClick={() => handleDeleteEmployee(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700"><DeleteIcon className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredEmployees.length === 0 && (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-stone-400">Không tìm thấy nhân viên nào!</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedEmployees.map((employee) => {
            const isActive = employee.status === "ACTIVATE" || employee.status === "ACTIVE";
            return (
            <div key={employee.staffId} className="rounded-xl border border-stone-200/80 bg-white p-5 transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]">
              <div className="text-center">
                {editMode[employee.staffId] ? (
                  <>
                    <div className={`bg-emerald-400/20 rounded-t-xl  ${employee.status == 'DEACTIVATED' ? 'bg-red-400/20' : ''}`}>
                      <motion.img
                        whileHover={{ scale: 1.1 }}
                        src={previewImages[employee.staffId] || editingRows[employee.staffId]?.imageUrl || employee.imageUrl}
                        alt="Ảnh"
                        className="sm:w-24 sm:h-24 w-16 h-16 mx-auto rounded-full object-cover cursor-pointer outline outline-green-300"
                        onClick={() => document.getElementById(`file-input-${employee.staffId}`)?.click()}
                      />
                      <input
                        type="file"
                        id={`file-input-${employee.staffId}`}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, employee.staffId)}
                      />
                    </div>

                    <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-left">Họ và tên</label>
                    <input
                      name="name"
                      className="w-full border p-2 rounded sm:text-sm text-[12px]"
                      value={editingRows[employee.staffId]?.name ?? employee.name}
                      onChange={(e) => handleEditChange(employee.staffId, "name", e.target.value)}
                      onBlur={(e) => handleEditBlur(employee.staffId, "name", e.target.value)}
                    />
                    {editingErrors[employee.staffId]?.name && <p className="text-red-500 text-xs text-left mt-1">{editingErrors[employee.staffId].name}</p>}

                    <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-left">Email</label>
                    <input
                      name="email"
                      className="w-full border p-2 rounded mt-1 sm:text-sm text-[12px]"
                      value={editingRows[employee.staffId]?.email ?? employee.email}
                      onChange={(e) => handleEditChange(employee.staffId, "email", e.target.value)}
                      onBlur={(e) => handleEditBlur(employee.staffId, "email", e.target.value)}
                    />
                    {editingErrors[employee.staffId]?.email && <p className="text-red-500 text-xs text-left mt-1">{editingErrors[employee.staffId].email}</p>}

                    <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-left">Số điện thoại</label>
                    <input
                      name="phone"
                      className="w-full border p-2 rounded mt-1 sm:text-sm text-[12px]"
                      value={editingRows[employee.staffId]?.phone ?? employee.phone}
                      onChange={(e) => handleEditChange(employee.staffId, "phone", e.target.value)}
                      onBlur={(e) => handleEditBlur(employee.staffId, "phone", e.target.value)}
                    />
                    {editingErrors[employee.staffId]?.phone && <p className="text-red-500 text-xs text-left mt-1">{editingErrors[employee.staffId].phone}</p>}

                    <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-left">Địa chỉ</label>
                    <input
                      name="address"
                      className="w-full border p-2 rounded mt-1 sm:text-sm text-[12px]"
                      value={editingRows[employee.staffId]?.address ?? employee.address}
                      onChange={(e) => handleEditChange(employee.staffId, "address", e.target.value)}
                      onBlur={(e) => handleEditBlur(employee.staffId, "address", e.target.value)}
                    />
                    {editingErrors[employee.staffId]?.address && <p className="text-red-500 text-xs text-left mt-1">{editingErrors[employee.staffId].address}</p>}

                    <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-left">Chức vụ</label>
                    <select
                      name="positionId"
                      className="w-full mt-1 border p-2 rounded sm:text-sm text-[12px]"
                      value={editingRows[employee.staffId]?.positionId ?? employee.position?.positionId ?? ""}
                      onChange={(e) => handleEditChange(employee.staffId, "positionId", Number(e.target.value))}
                      onBlur={(e) => handleEditBlur(employee.staffId, "positionId", e.target.value)} // Can add validation for "required" if needed
                    >
                      <option value="" disabled>Chọn chức vụ</option>
                      {positions.map((pos) => (
                        <option key={pos.positionId} value={pos.positionId}>{pos.positionName}</option>
                      ))}
                    </select>
                    {editingErrors[employee.staffId]?.positionId && <p className="text-red-500 text-xs text-left mt-1">{editingErrors[employee.staffId].positionId}</p>}
                  </>
                ) : (
                  <div className="text-left">
                    <div className="flex items-center gap-3.5 pb-4 border-b border-stone-100 dark:border-stone-800">
                      <img src={employee.imageUrl} alt="Ảnh" className="h-14 w-14 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">{employee.name}</p>
                        <p className="text-xs text-[#9A7B3A] dark:text-[#C5A059] truncate">{employee.position?.positionName}</p>
                      </div>
                    </div>
                    <div className="mt-3.5 space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
                      <p className="truncate"><span className="text-stone-400">Email:</span> {employee.email}</p>
                      <p className="tabular-nums"><span className="text-stone-400">SĐT:</span> {employee.phone}</p>
                      <p className="tabular-nums"><span className="text-stone-400">Ngày vào:</span> {employee.startDate}</p>
                      <p className="truncate"><span className="text-stone-400">Địa chỉ:</span> {employee.address}</p>
                    </div>
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                    {isActive ? "Đang làm việc" : "Đã nghỉ việc"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {editMode[employee.staffId] ? (
                      <>
                        <button onClick={() => handleSaveEmployee(employee.staffId)} className="rounded-md bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#143326]">Lưu</button>
                        <button onClick={() => handleCancelEdit(employee.staffId)} className="rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300">Hủy</button>
                      </>
                    ) : (
                      <>
                        <button title="Chỉnh sửa" onClick={() => handleEdit(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"><Edit3 className="w-3.5 h-3.5" /></button>
                        {isActive ? (
                          <button title="Ngừng làm việc" onClick={() => handleDeactivate(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700 dark:hover:bg-amber-950/40"><CaptionsOff className="w-3.5 h-3.5" /></button>
                        ) : (
                          <button title="Kích hoạt" onClick={() => handleActivate(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-stone-700 dark:hover:bg-emerald-950/40"><Captions className="w-3.5 h-3.5" /></button>
                        )}
                        <button title="Xóa" onClick={() => handleDeleteEmployee(employee.staffId)} className="rounded-md border border-stone-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700 dark:hover:bg-rose-950/40"><DeleteIcon className="w-3.5 h-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            );
          })}
          {filteredEmployees.length === 0 &&
            <div className="text-center text-gray-400 col-span-full mt-10">Không tìm thấy nhân viên nào!
            </div>}
        </div>
        )
      ) : (
        <RenderNotFound />
      )}

      {
        filteredEmployees.length > pageSize && (
          <div className="flex justify-center mt-6">
            <Pagination
              count={Math.ceil(filteredEmployees.length / pageSize)}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
            />
          </div>
        )
      }
    </div>
  );
};

export default EmployeeList;