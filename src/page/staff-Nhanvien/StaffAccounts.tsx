import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Ban, Edit3, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { ContentPasteOffOutlined, ContentPasteOutlined } from '@mui/icons-material';
import { Pagination } from '@mui/material'; // Import Pagination từ Material UI
import {
    activeCus, deactiveCus, deleteCustomer, updateCustomer, blockCustomer
} from '../../service/apiCustomer';
import { CustomerDataFull } from '../../interface/CustomerData_interface';
import RenderNotFound from '../../components/notFound/renderNotFound';
// import { FaFileExcel } from 'react-icons/fa';
import { useAuth } from '../../hooks/AuthContext';
import { getAuthStaff } from '../../service/apiStaff';
import CHangePassword_Profile from '../../components/profile/ChangePassword_Profile';
import { ChangePasswordData } from '../../interface/ChangePassword_interface';
import { changePassword } from '../../service/apiAuth';
import { FaLeaf } from 'react-icons/fa';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const STAFF = import.meta.env.VITE_CLOUDINARY_UPLOAD_STAFF;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`

const pageSize = 10;

const StaffAccounts: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [cus, setCus] = useState<CustomerDataFull[]>([]);
    const [editingRows, setEditingRows] = useState<{ [key: number]: Partial<CustomerDataFull & { imageFile?: File }> }>({});
    const [editMode, setEditMode] = useState<{ [key: number]: boolean }>({});
    //const [backupData, setBackupData] = useState<{ [key: number]: CustomerDataFull | undefined }>({});
    const [previewImages, setPreviewImages] = useState<{ [key: number]: string }>({});
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại

    useEffect(() => {
        setLoading(true);
        try {
            fetchCustomer();
        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Lấy danh sách khách hàng
    const fetchCustomer = async () => {
        try {
            const response = await getAuthStaff();
            const now = new Date();
            const sortedCus = response.sort((a: CustomerDataFull, b: CustomerDataFull) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
            })
            setCus(sortedCus.map((cus: CustomerDataFull) => ({
                ...cus,
                isNew: (now.getTime() - new Date(cus.createdAt).getTime()) / 1000 < 60,
            })));
        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    };


    // Chỉnh sửa thông tin khách hàng thay đổi giá trị
    const handleEditChange = (id: number, field: string, value: string | number | File | null) => {
        if (field === "status") return;
        setEditingRows((prev) => ({
            ...prev,
            [id]: {
                ...prev[id],
                [field]: value,
            },
        }));
    };

    // Chọn để chỉnh sửa thông tin khách hàng
    const handleEdit = (id: number) => {
        // setBackupData((prev) => ({ ...prev, [id]: cus.find(emp => emp.id === id) }));
        setEditMode((prev) => ({ ...prev, [id]: true }));
    };

    // Hủy chỉnh sửa thông tin khách hàng
    const handleCancelEdit = (id: number) => {
        setEditingRows((prev) => {
            const newRows = { ...prev };
            delete newRows[id];
            return newRows;
        });
        setEditMode((prev) => ({ ...prev, [id]: false }));
    };

    // Lưu thông tin khách hàng đã chỉnh sửa
    const handleSaveCus = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn cập nhật thông tin khách hàng này không?")) return;

        try {
            const updatedCus = cus.find((emp) => emp.id === id);
            if (!updatedCus) return;

            const updatedData = {
                ...updatedCus,
                ...editingRows[id],
            };

            // Nếu có ảnh mới thì upload lên Cloudinary trước
            if (editingRows[id]?.imageFile) {
                const formData = new FormData();
                formData.append("file", editingRows[id].imageFile);
                formData.append(UPLOAD_PRESET, STAFF);

                try {
                    const uploadResponse = await axios.post(
                        CLOUDINARY_URL,
                        formData
                    );

                    updatedData.imageUrl = uploadResponse.data.secure_url;
                } catch (error: unknown) {
                    console.error("Lỗi khi tải ảnh lên:", error);
                    toast.error("Lỗi khi tải ảnh lên, vui lòng thử lại.");
                    return;
                }
            }

            // Cập nhật thông tin khách hàng lên database
            await updateCustomer(id, updatedData);

            // Refresh danh sách khách hàng
            await fetchCustomer();

            // Xóa ảnh tạm khỏi state
            setEditingRows((prev) => {
                const newRows = { ...prev };
                delete newRows[id];
                return newRows;
            });

            setEditMode((prev) => ({ ...prev, [id]: false }));

            toast.success("Cập nhật thông tin nhân viên thành công!");

        } catch (error: unknown) {
            console.error("Lỗi khi cập nhật thông tin :", error);
            toast.error("Cập nhật thất bại!");
        }
    };



    // Xóa khách hàng
    const handleDeleted = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa tài khoản nhân viên này không?")) return;
        try {
            await deleteCustomer(id);
            setCus((prev) => prev.filter((emp) => emp.id !== id));
            await fetchCustomer();
            toast.success("Xóa tài khoản nhân viên thành công!");
        } catch (error: unknown) {
            console.error("Lỗi khi xóa nhân viên:", error);
            toast.error("Xóa nhân viên thất bại!");
        }
    };

    // block khách hàng
    const handleBlock = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn khóa tài khoản này không?")) return;
        try {
            const customer = cus.find((emp) => emp.id === id);
            if (customer?.status === "BLOCKED") {
                toast.warning("Tài khoản đã vô hiệu hóa không thể thực hiện thao tác này.");
                return;
            }
            await blockCustomer(id);
            setCus((prev) => prev.filter((emp) => emp.id !== id));
            await fetchCustomer();
            toast.success("Khóa tài khoản thành công!");
        } catch (error: unknown) {
            console.error("Lỗi khi khóa tài khoản:", error);
            toast.error("Khóa tài khoản thất bại!");
        }
    }

    // Lọc danh sách nhân viên theo tên và trạng thái
    const filteredCus = cus.filter((emp) => {
        return (
            emp.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (statusFilter === "" || emp.status === statusFilter)
        );
    });



    // Deactivate nhân viên
    const handleDeactivate = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn ngưng hoạt động tài khoản này?")) return;
        try {
            await deactiveCus(id);
            await fetchCustomer();
            toast.success("Ngưng hoạt động taig khoản thành công!");
        } catch (error: unknown) {
            console.error("Lỗi khi ngưng hoạt động tài khoản:", error);
            toast.error("Ngưng hoạt đọng thất bại!");
        }
    }

    // Activate nhân viên
    const handleActivate = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn kích hoạt tài khoản này không?")) return;
        try {
            await activeCus(id);
            await fetchCustomer();
            toast.success("Kích hoạt tài khoản thành công!");
        } catch (error: unknown) {
            console.error("Lỗi khi kích hoạt tài khoản:", error);
            toast.error("Kích hoạt thất bại!");
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, id: number) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // Kiểm tra kích thước ảnh
            if (file.size > 2048576) {
                toast.error("Ảnh quá lớn! Vui lòng chọn ảnh dưới 2MB.");
                return;
            }

            // Tạo URL tạm để xem trước ảnh
            const previewUrl = URL.createObjectURL(file);

            setPreviewImages((prev) => ({
                ...prev,
                [id]: previewUrl,
            }));

            // Lưu file vào editingRows (không upload ngay)
            setEditingRows((prev) => ({
                ...prev,
                [id]: { ...prev[id], imageFile: file }
            }));
        }
    };

    // Render danh sách khách hàng theo Page
    const paginatedServices = filteredCus.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );


    const handleChangePage = (_: React.ChangeEvent<unknown>, value: number) => {
        setCurrentPage(value);
    };

    // Đổi mật khẩu 
    // Đổi mật khẩu - Renamed to avoid conflict with imported function
    const handleChangePasswordInStaffAccounts = async (userId: number, oldPass: string, newPass: string): Promise<boolean> => {
        if (!window.confirm("Bạn có chắc chắn muốn đặt lại mật khẩu cho tài khoản này không?")) return false;
        try {
            const staffMember = cus.find((emp) => emp.id === userId);
            if (staffMember?.status === "BLOCKED") {
                toast.warning("Tài khoản đã vô hiệu hóa không thể thực hiện thao tác này.");
                return false;
            }
            const data: ChangePasswordData = {
                userId,
                oldPassword: oldPass,
                newPassword: newPass,
            };
            await changePassword(data); // Use the aliased API service function
            // fetchCustomer() is usually not needed after password change unless UI reflects it
            toast.success("Đặt lại mật khẩu tài khoản thành công!");
            return true; // Indicate success
        } catch (error: unknown) {
            console.error("Lỗi khi đặt lại mật khẩu tài khoản:", error);
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data?.message || "Đặt lại mật khẩu thất bại! Kiểm tra lại mật khẩu cũ.");
            } else {
                toast.error("Đặt lại mật khẩu thất bại!");
            }
            return false; // Indicate failure
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
                <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
                    Đang tải tài khoản nhân viên...
                </span>
            </div>
        );
    }
    return (
        <div className="w-full pb-16">
            <ToastContainer />
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Danh sách tài khoản nhân viên
                </h2>
            </div>
            <div className="mb-6 flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-56"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="ACTIVATE">Hoạt động</option>
                    <option value="DEACTIVATED">Không hoạt động</option>
                    <option value="BLOCKED">Đã bị khóa</option>
                </select>
            </div>

            {paginatedServices.length > 0 ? (
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {paginatedServices.map((cus) => (
                        <div key={cus.id} className="rounded-xl border border-stone-200/80 bg-white p-5 transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]">
                            <div className="text-center">
                                {editMode[cus.id] ? (
                                    <>
                                        <motion.img
                                            whileHover={{ scale: 1.1 }}
                                            src={previewImages[cus.id] || editingRows[cus.id]?.imageUrl || cus.imageUrl}
                                            alt="Ảnh"
                                            className="sm:w-24 sm:h-24 w-16 h-16 mx-auto rounded-full object-cover cursor-pointer outline outline-green-500"
                                            onClick={() => document.getElementById(`file-input-${cus.id}`)?.click()}
                                        />
                                        <input
                                            type="file"
                                            id={`file-input-${cus.id}`}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(e, cus.id)}
                                        />
                                        <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-justify">Họ và tên</label>
                                        <input
                                            className="w-full border p-2 rounded sm:text-sm text-[12px]"
                                            value={editingRows[cus.id]?.name ?? cus.name}
                                            onChange={(e) => handleEditChange(cus.id, "name", e.target.value)}
                                        />
                                        <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-justify">Email</label>
                                        <input
                                            className="w-full border p-2 rounded sm:text-sm text-[12px]"
                                            value={editingRows[cus.id]?.email ?? cus.email}
                                            onChange={(e) => handleEditChange(cus.id, "email", e.target.value)}
                                        />
                                        <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-justify">Số điện thoại</label>
                                        <input
                                            className="w-full border p-2 rounded  sm:text-sm text-[12px]"
                                            value={editingRows[cus.id]?.phone ?? cus.phone}
                                            onChange={(e) => handleEditChange(cus.id, "phone", e.target.value)}
                                        />
                                        <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-justify">Địa chỉ</label>
                                        <input
                                            className="w-full border p-2 rounded sm:text-sm text-[12px]"
                                            value={editingRows[cus.id]?.address ?? cus.address}
                                            onChange={(e) => handleEditChange(cus.id, "address", e.target.value)}
                                        />
                                        <label className="block text-gray-600 sm:text-sm text-[12px] m-1 text-justify">Vai trò</label>
                                        <select
                                            className="w-full border p-2 rounded sm:text-sm text-[12px]"
                                            value={editingRows[cus.id]?.role ?? cus.role ?? "staff"}
                                            onChange={(e) => handleEditChange(cus.id, "role", e.target.value)}
                                        >
                                            <option value="staff">Staff</option>
                                            <option value="admin">Admin</option>
                                        </select>

                                        <CHangePassword_Profile userId={cus.id} onSave={handleChangePasswordInStaffAccounts} />

                                    </>
                                ) : (
                                    <div className="text-left">
                                        <div className="flex items-center gap-3.5 pb-4 border-b border-stone-100 dark:border-stone-800">
                                            <img src={cus.imageUrl} alt="Ảnh" className="h-14 w-14 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0" />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">{cus.name}</p>
                                                <p className="text-xs uppercase tracking-wider text-[#9A7B3A] dark:text-[#C5A059]">{cus.role || 'staff'}</p>
                                            </div>
                                        </div>

                                        <div className="mt-3.5 space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
                                            <p className="truncate"><span className="text-stone-400">Email:</span> {cus.email}</p>
                                            <p className="tabular-nums"><span className="text-stone-400">SĐT:</span> {cus.phone}</p>
                                            <p className="truncate"><span className="text-stone-400">Địa chỉ:</span> {cus.address}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="mt-4 flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
                                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cus.status === "ACTIVATE" ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"}`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${cus.status === "ACTIVATE" ? "bg-emerald-500" : "bg-rose-500"}`} />
                                        {cus.status === "ACTIVATE"
                                            ? "Đang hoạt động"
                                            : cus.status === "BLOCKED"
                                                ? "Đã khóa"
                                                : "Ngừng hoạt động"}
                                    </span>

                                    <div className="flex items-center gap-1.5">
                                        {editMode[cus.id] ? (
                                            <>
                                                <button onClick={() => handleSaveCus(cus.id)} className="rounded-md bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#143326]">Lưu</button>
                                                <button onClick={() => handleCancelEdit(cus.id)} className="rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300">Hủy</button>
                                                {cus.status === "ACTIVATE" && user?.roles === "admin" && (
                                                    <button title="Ngừng hoạt động" onClick={() => handleDeactivate(cus.id)} className="rounded-md border border-stone-200 p-1.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700"><ContentPasteOffOutlined fontSize="small" /></button>
                                                )}
                                                {(cus.status === "DEACTIVATED" || cus.status === "BLOCKED") && (
                                                    <button title="Kích hoạt" onClick={() => handleActivate(cus.id)} className="rounded-md border border-stone-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-stone-700"><ContentPasteOutlined fontSize="small" /></button>
                                                )}
                                            </>
                                        ) : (
                                            <>
                                                <button title="Chỉnh sửa" onClick={() => handleEdit(cus.id)} className="rounded-md border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"><Edit3 className="w-3.5 h-3.5" /></button>
                                                {user?.roles === "admin" && (
                                                    <>
                                                        <button title="Khóa tài khoản" onClick={() => handleBlock(cus.id)} className="rounded-md border border-stone-200 p-1.5 text-amber-600 hover:bg-amber-50 dark:border-stone-700"><Ban className="w-3.5 h-3.5" /></button>
                                                        <button title="Xóa tài khoản" onClick={() => handleDeleted(cus.id)} className="rounded-md border border-stone-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700"><Trash2 className="w-3.5 h-3.5" /></button>
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                </div>
            ) : (
                <RenderNotFound />
            )}


            {/* Phân trang */}
            {filteredCus.length > pageSize && (
                <div className="flex justify-center mt-6">
                    <Pagination
                        count={Math.ceil(filteredCus.length / pageSize)}
                        page={currentPage}
                        onChange={handleChangePage}
                        color="primary"
                    />
                </div>
            )}

        </div>
    );
};

export default StaffAccounts;