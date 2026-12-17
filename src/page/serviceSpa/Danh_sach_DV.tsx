import { useState, useEffect } from "react";
import { Pagination } from "@mui/material";
import { getServiceSPA, deleteServiceSPA, activateServiceSPA, deactivateServiceSPA, exportServiceSPAToExcel, updateServiceSPA, getCategories } from "../../service/apiService";
import 'react-toastify/dist/ReactToastify.css';
import { toast, ToastContainer } from 'react-toastify';
import { AlarmClock, Ban, Edit, LayoutGrid, List, ShieldCheck, Trash2 } from "lucide-react";
import { motion } from 'framer-motion'
import { Category, ServiceFull, ServiceSPAFormUpdate } from "../../interface/ServiceSPA_interface";
import RenderNotFound from "../../components/notFound/renderNotFound";
import { useAuth } from "../../hooks/AuthContext";
import { FaFileExcel, FaLeaf } from "react-icons/fa";
import ServiceSpaDetailModal from "../../components/servicespa/ServiceSpaDetailModal";
import ServiceSpaEditModal from "../../components/servicespa/ServiceSpaEditModal";




const pageSize = 8;

/**
 * Trang danh sách dịch vụ
 * 
 * Hiển thị danh sách các dịch vụ đã được tạo. Cho phép người dùng xem chi tiết, xóa, ngừng kích hoạt, kích hoạt, chỉnh sửa và xuất Excel.
 * 
 * @returns {JSX.Element} 
 */
const ServiceList: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
    const [services, setServices] = useState<ServiceFull[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [currentPage, setCurrentPage] = useState(1); //State currenPage
    const [open, setOpen] = useState(false); // State để kiểm soát việc hiển thị Dialog
    const [selectedService, setSelectedService] = useState<ServiceFull | null>(null); // State để lưu thông tin dịch vụ được chọn
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priceFilter, setPriceFilter] = useState<string>(""); // Lọc theo khoảng giá
    const [editService, setEditService] = useState<ServiceFull | null>(null); // Dịch vụ đang chỉnh sửa
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false); // Kiểm soát hiển thị Dialog chỉnh sửa
    const [steps, setSteps] = useState(editService?.steps || []);


    useEffect(() => {
        setLoading(true);

        try {
            fetchServices();
            fetchCategory();
        } catch (error) {
            console.error("Lỗi tải danh sách dịch vụ:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (editService) {
            setSteps(editService.steps || []); // Lấy danh sách các bước từ dịch vụ đang chỉnh sửa
        }
    }, [editService]);


    // Tải danh sách dịch vụ
    const fetchServices = async () => {
        try {
            const response = await getServiceSPA(); // Thay thế bằng API thực tế
            const now = Date.now();
            const sortServices = response.sort((a: ServiceFull, b: ServiceFull) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
            })
            setServices(sortServices.map((ser: ServiceFull) => ({
                ...ser,
                isNew: (now - new Date(ser.createdAt).getTime()) / 1000 < 60,
            })));
        } catch (error) {
            console.error("Lỗi tải danh sách dịch vụ:", error);
        }
    };


    const fetchCategory = async () => {
        try {
            const response = await getCategories(); // Thay thế bằng API thực tế
            setCategories(response);
        } catch (error) {
            console.error("Lỗi tải danh sách dịch vụ:", error);
        }
    };

    const filteredSer = services.filter((ser) => {
        const matchesSearch = ser.name.toLowerCase().includes(searchTerm.toLowerCase());
        const isActive = ser.status === "ACTIVATE" || ser.status === "ACTIVE";
        const matchesStatus =
            statusFilter === "" ||
            (statusFilter === "ACTIVATE" ? isActive : !isActive);

        const priceRanges: { [key: string]: (price: number) => boolean } = {
            low: (price) => price < 100000,
            "low-medium": (price) => price >= 100000 && price <= 500000,
            medium: (price) => price > 500000 && price <= 1000000,
            "medium-high": (price) => price > 1000000 && price <= 5000000,
            high: (price) => price > 5000000,
        };

        const matchesPrice = priceFilter
            ? priceRanges[priceFilter]?.(ser.price) ?? true
            : true;

        return matchesSearch && matchesStatus && matchesPrice;
    });


    const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
        setCurrentPage(value);
    };


    // Render danh sách dịch vụ theo Page
    const paginatedServices = filteredSer.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Hiển thị Dialog
    const handleOpenDialog = (service: ServiceFull) => {
        setSelectedService(service);
        setOpen(true);
    };



    // Đóng Dialog
    const handleCloseDialog = () => {
        setOpen(false);
        setSelectedService(null); // Reset thông tin dịch vụ
    };

    const handleOpenEditDialog = (service: ServiceFull) => {
        setEditService(service);
        setIsEditDialogOpen(true);
    };

    const handleCloseEditDialog = () => {
        setEditService(null);
        setIsEditDialogOpen(false);
    };

    const handleStepChange = (index: number, description: string) => {
        setSteps((prev) =>
            prev.map((step, i) => (i === index ? { ...step, description } : step))
        );
    };

    const handleAddStep = () => {
        setSteps((prev) => [...prev, { stepId: 0, stepOrder: prev.length + 1, description: "" }]);
    };

    const handleRemoveStep = (index: number) => {
        setSteps((prev) => prev.filter((_, i) => i !== index));
    };

    //Delete service
    const handleDeleteService = async (serviceId: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa dịch vụ này không?")) return;
        try {
            await deleteServiceSPA(serviceId);
            toast.success('Xóa dịch vụ thành công.')
            fetchServices();
        } catch (error: unknown) {
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 1000) {
                toast.warning("Dịch vụ đang được đặt không thể xóa!");
            } else {
                console.error(`Lỗi xóa dịch vụ:`, error);
                toast.error("Xóa dịch vụ thất bại!");
            }
        }
    };

    // Activate service
    const handleActivateService = async (serviceId: number, name: string) => {
        if (!window.confirm("Bạn có chắc chắn muốn kích hoạt dịch vụ này không?")) return;
        try {
            await activateServiceSPA(serviceId);
            toast.success(`Kích hoạt dịch vụ ${name} thành công.`)
            fetchServices();
        } catch (error) {
            console.error(`Lỗi kích hoạt dịch vụ ${name}:`, error);
            toast.error("Ngừng kích hoạt thất bại!");
        }
    };

    // Deactivate service
    const handleDeactivateService = async (serviceId: number, name: string) => {
        if (!window.confirm("Bạn có chắc chắn muốn ngừng kích hoạt dịch vụ này không?")) return;
        try {
            await deactivateServiceSPA(serviceId);
            toast.success(`Ngừng kích hoạt dịch vụ ${name} thành công.`)
            fetchServices();
        } catch (error) {
            console.error(`Lỗi ngừng kích hoạt dịch vụ ${name}:`, error);
            toast.error("Ngừng kích hoạt thất bại!");
        }
    };


    // Update service
    const handleUpdateService = async (serviceId: number, dataToUpdate: ServiceSPAFormUpdate) => {
        try {
            console.log("Dữ liệu gửi lên API để cập nhật:", dataToUpdate); // LOG ĐỂ DEBUG
            await updateServiceSPA(serviceId, dataToUpdate);
            toast.success("Cập nhật dịch vụ thành công!");
            fetchServices(); // Tải lại danh sách dịch vụ
            handleCloseEditDialog(); // Đóng Dialog
        } catch (error: unknown) { // Bắt lỗi chi tiết hơn
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 999) {
                toast.warning("Dịch vụ đang được đặt không thể cập nhật!");
            }
        }
    };

    // Xuất excel lịch hẹn
    const exportExcel = async () => {
        try {
            await exportServiceSPAToExcel();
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
                    Đang tải danh sách dịch vụ...
                </span>
            </div>
        );
    }

    const activeServiceCount = services.filter((s) => s.status === "ACTIVATE" || s.status === "ACTIVE").length;
    const inactiveServiceCount = services.length - activeServiceCount;

    return (
        <div className="w-full pb-16">
            <ToastContainer />
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Danh sách dịch vụ
                </h2>
                <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-800 dark:bg-[#141B18]">
                        <button
                            type="button"
                            onClick={() => setViewMode("GRID")}
                            title="Xem dạng thẻ"
                            className={`rounded-md p-2 transition ${viewMode === "GRID" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("TABLE")}
                            title="Xem dạng bảng"
                            className={`rounded-md p-2 transition ${viewMode === "TABLE" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>
                    <button
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-[13px] font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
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
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng dịch vụ</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">{services.length}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Đang hoạt động</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">{activeServiceCount}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Ngừng hoạt động</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-stone-600 dark:text-stone-400">{inactiveServiceCount}</p>
                </div>
            </div>

            <div className="mb-6 flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên dịch vụ..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                <select
                    className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-48"
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="ACTIVATE">Đang hoạt động</option>
                    <option value="DEACTIVATED">Ngừng hoạt động</option>
                </select>
                <select
                    className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-52"
                    value={priceFilter}
                    onChange={(e) => { setPriceFilter(e.target.value); setCurrentPage(1); }}
                >
                    <option value="">Tất cả mức giá</option>
                    <option value="low">Dưới 100.000 ₫</option>
                    <option value="low-medium">100.000 – 500.000 ₫</option>
                    <option value="medium">500.000 – 1.000.000 ₫</option>
                    <option value="medium-high">1.000.000 – 5.000.000 ₫</option>
                    <option value="high">Trên 5.000.000 ₫</option>
                </select>
            </div>

            {paginatedServices.length > 0 ? (
                viewMode === "TABLE" ? (
                    <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Dịch vụ</th>
                                        <th className="px-5 py-3 font-medium">Loại</th>
                                        <th className="px-5 py-3 font-medium text-right">Thời lượng</th>
                                        <th className="px-5 py-3 font-medium text-right">Giá (VNĐ)</th>
                                        <th className="px-5 py-3 font-medium">Trạng thái</th>
                                        <th className="px-5 py-3 font-medium text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                                    {paginatedServices.map((service) => {
                                        const isActive = service.status === "ACTIVATE" || service.status === "ACTIVE";
                                        return (
                                            <tr key={service.id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <img src={service.images[0] || "https://via.placeholder.com/300"} alt={service.name} className="h-10 w-14 rounded-md object-cover border border-stone-200 dark:border-stone-700" />
                                                        <span className="font-medium text-stone-900 dark:text-stone-100">{service.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400">{service.serviceType}</td>
                                                <td className="px-5 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">{service.duration} phút</td>
                                                <td className="px-5 py-3.5 text-right tabular-nums font-medium text-[#1B4332] dark:text-[#C5A059]">{service.price.toLocaleString("vi-VN")} ₫</td>
                                                <td className="px-5 py-3.5">
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"}`}>
                                                        {isActive ? "Hoạt động" : "Ngừng"}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button onClick={() => handleOpenDialog(service)} className="rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200">Chi tiết</button>
                                                        {user?.roles === "admin" && (
                                                            <>
                                                                <button title="Chỉnh sửa" onClick={() => handleOpenEditDialog(service)} className="rounded-md border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300"><Edit className="w-3.5 h-3.5" /></button>
                                                                {isActive ? (
                                                                    <button title="Ngừng kích hoạt" onClick={() => handleDeactivateService(service.id, service.name)} className="rounded-md border border-stone-200 p-1.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700"><Ban className="w-3.5 h-3.5" /></button>
                                                                ) : (
                                                                    <button title="Kích hoạt" onClick={() => handleActivateService(service.id, service.name)} className="rounded-md border border-stone-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-stone-700"><ShieldCheck className="w-3.5 h-3.5" /></button>
                                                                )}
                                                                <button title="Xóa" onClick={() => handleDeleteService(service.id)} className="rounded-md border border-stone-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700"><Trash2 className="w-3.5 h-3.5" /></button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {paginatedServices.map((service) => {
                        const isActive = service.status === "ACTIVATE" || service.status === "ACTIVE";
                        return (
                        <div
                            key={service.id}
                            className="group overflow-hidden rounded-xl border border-stone-200/80 bg-white transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18] flex flex-col"
                        >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                                <img
                                    src={service.images[0] || "https://via.placeholder.com/300"}
                                    alt={service.name}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="p-4 flex flex-col flex-1 justify-between">
                                <div>
                                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-stone-500">
                                        <span>{service.serviceType}</span>
                                        <span className="flex items-center gap-1 tabular-nums">
                                            <AlarmClock className="w-3.5 h-3.5" /> {service.duration} phút
                                        </span>
                                    </div>
                                    <h3 className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100 line-clamp-2">
                                        {service.name}
                                    </h3>
                                </div>

                                <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                            {service.price.toLocaleString("vi-VN")} ₫
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                                            {isActive ? "Hoạt động" : "Ngừng"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            className="flex-1 rounded-lg bg-[#1B4332] px-4 py-2.5 text-[13px] font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
                                            onClick={() => handleOpenDialog(service)}
                                        >
                                            Xem chi tiết
                                        </button>
                                        {user?.roles === "admin" && (
                                            <>
                                                <button title="Chỉnh sửa" onClick={() => handleOpenEditDialog(service)} className="rounded-lg border border-stone-200 p-2.5 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300"><Edit className="w-4 h-4" /></button>
                                                {isActive ? (
                                                    <button title="Ngừng kích hoạt" onClick={() => handleDeactivateService(service.id, service.name)} className="rounded-lg border border-stone-200 p-2.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700"><Ban className="w-4 h-4" /></button>
                                                ) : (
                                                    <button title="Kích hoạt" onClick={() => handleActivateService(service.id, service.name)} className="rounded-lg border border-stone-200 p-2.5 text-emerald-600 hover:bg-emerald-50 dark:border-stone-700"><ShieldCheck className="w-4 h-4" /></button>
                                                )}
                                                <button title="Xóa" onClick={() => handleDeleteService(service.id)} className="rounded-lg border border-stone-200 p-2.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700"><Trash2 className="w-4 h-4" /></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
                )
            ) : (
                <RenderNotFound />
            )}

            {/* Phân trang */}
            {filteredSer.length > pageSize && (
                <div className="flex justify-center mt-6">
                    <Pagination
                        count={Math.ceil(filteredSer.length / pageSize)}
                        page={currentPage}
                        onChange={handlePageChange}
                        color="primary"
                    />
                </div>
            )}

            {/* Dialog xem chi tiết */}
            <ServiceSpaDetailModal open={open} handleCloseDialog={handleCloseDialog} selectedService={selectedService} />
            <ServiceSpaEditModal
                isEditDialogOpen={isEditDialogOpen}
                handleCloseEditDialog={handleCloseEditDialog}
                editService={editService}
                steps={steps}
                handleUpdateService={handleUpdateService}
                handleStepChange={handleStepChange}
                handleRemoveStep={handleRemoveStep}
                handleAddStep={handleAddStep}
                categories={categories}
            />

        </div>
    );
}

export default ServiceList;