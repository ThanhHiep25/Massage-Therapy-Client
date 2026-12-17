import { useState, useEffect, useCallback } from "react";
import { addEmployee, addPosition,  getPositions } from "../../service/apiStaff";
import { CloudUpload } from "lucide-react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from 'framer-motion'
import { Positions } from "../../interface/Position_interface"; // Giả sử bạn có interface này

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const STAFF = import.meta.env.VITE_CLOUDINARY_UPLOAD_STAFF;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`

const AddStaffForm: React.FC = () => {
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        address: "",
        imageUrl: "",
        description: "",
        startDate: "",
        positionId: "",
    });
    const [message, setMessage] = useState<string>("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [positions, setPositions] = useState<{ positionId: number; positionName: string }[]>([]);
    // --- State để lưu lỗi validation ---
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    // thêm postion mới
    const [positionName, setPositionName] = useState("");
    const [positionDescription, setPositionDescription] = useState("");

    useEffect(() => {
        fetchPositions();
    }, []);

    const fetchPositions = async () => {
        try {
            const response = await getPositions();
            if (Array.isArray(response)) {
                setPositions(response);
            } else {
                console.error("Dữ liệu từ API không hợp lệ:", response);
            }
        } catch (error) {
            console.error("Lỗi khi lấy danh sách chức vụ:", error);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2048576) { // 1MB
                setMessage("Ảnh tải lên quá lớn. Vui lòng chọn ảnh dưới 2MB.");
                toast.error("Ảnh tải lên quá lớn. Vui lòng chọn ảnh dưới 2MB.");
                setImageFile(null); // Xóa file nếu quá lớn
                setImagePreview(null); // Xóa preview
                e.target.value = ''; // Reset input file
                return;
            }
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
            setImageFile(file);
            setMessage("Ảnh đã được chọn. Ảnh sẽ được tải lên khi bạn nhấn 'Thêm mới'.");
        }
    };

    // --- Cập nhật formData và xóa lỗi khi người dùng nhập liệu ---
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Xóa lỗi của trường đang được chỉnh sửa
        if (errors[name]) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                [name]: "", // Xóa thông báo lỗi khi người dùng bắt đầu sửa
            }));
        }
    };

    // --- Hàm kiểm tra validation ---
    const validateField = useCallback((name: string, value: string): string => {
        value = value.trim();
        switch (name) {
            case 'name':
                if (!value) return "Vui lòng nhập họ và tên.";
                if (!/^[a-zA-Z\u00C0-\u1FFF\s]+$/.test(value)) return "Họ và tên chỉ được chứa chữ cái và khoảng trắng.";
                return "";
            case 'phone': // <<< CẬP NHẬT REGEX Ở ĐÂY
                if (!value) return "Vui lòng nhập số điện thoại.";
                // Regex mới: Bắt đầu bằng 0 và có tổng cộng 10 chữ số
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
            case 'startDate':
                if (!value) return "Vui lòng chọn ngày bắt đầu.";
                try {

                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const parts = value.split('-');
                    if (parts.length !== 3) return "Định dạng ngày không hợp lệ.";

                    const year = parseInt(parts[0], 10);
                    const month = parseInt(parts[1], 10) - 1;
                    const day = parseInt(parts[2], 10);

                    // Kiểm tra xem parse có thành công không
                    if (isNaN(year) || isNaN(month) || isNaN(day)) {
                        return "Định dạng ngày không hợp lệ.";
                    }

                    const selectedDate = new Date(year, month, day);
                    selectedDate.setHours(0, 0, 0, 0);

                    // So sánh ngày đã chọn với ngày hôm nay
                    if (selectedDate < today) {
                        return "Không thể chọn ngày đã qua.";
                    }
                } catch (error) {
                    // Xử lý nếu có lỗi khi parse Date
                    console.error("Lỗi parse ngày:", error);
                    return "Định dạng ngày không hợp lệ.";
                }
                return ""; // Hợp lệ 
            case 'positionId':
                if (!value) return "Vui lòng chọn chức vụ.";
                return "";
            default:
                return "";
        }
    }, []);

    // --- Xử lý khi một trường mất focus (onBlur) ---
    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        // Chỉ validate các trường cần thiết khi blur
        if (['name', 'phone', 'email', 'address', 'startDate', 'positionId'].includes(name)) {
            const errorMessage = validateField(name, value);
            setErrors((prevErrors) => ({
                ...prevErrors,
                [name]: errorMessage, 
            }));
        }
    };

    // --- Hàm kiểm tra validation cho toàn bộ form (khi submit) ---
    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};
        let isValid = true;

        // Kiểm tra từng trường bắt buộc bằng hàm validateField
        const fieldsToValidate: (keyof typeof formData)[] = ['name', 'phone', 'email', 'address', 'startDate', 'positionId'];

        fieldsToValidate.forEach(field => {
            const errorMessage = validateField(field, formData[field]);
            if (errorMessage) {
                newErrors[field] = errorMessage;
                isValid = false;
            }
        });


        setErrors(newErrors);
        return isValid;
    };

    // --- Xử lý khi submit form ---
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Chạy validation trước khi submit
        if (validateForm()) {

            // Nếu validation thành công
            setMessage("Đang xử lý..."); // Thông báo chờ
            try {
                let imageUrl = formData.imageUrl; // Giữ ảnh cũ nếu không có ảnh mới

                // Chỉ tải lên nếu có imageFile mới được chọn
                if (imageFile) {
                    const uploadFormData = new FormData();
                    uploadFormData.append("file", imageFile);
                    uploadFormData.append("upload_preset", UPLOAD_PRESET); // Sửa 'UPLOAD_PRESET' thành 'upload_preset'
                    uploadFormData.append("folder", STAFF); // Thêm folder nếu cần

                    const response = await axios.post(
                        CLOUDINARY_URL,
                        uploadFormData
                    );
                    imageUrl = response.data.secure_url;
                }

                // Đảm bảo positionId là number
                const payload = {
                    ...formData,
                    positionId: parseInt(formData.positionId, 10),
                    imageUrl: imageUrl // Sử dụng imageUrl đã được cập nhật
                };

                await addEmployee(payload);
                // Reset form và state sau khi thành công
                setFormData({ name: "", phone: "", email: "", address: "", imageUrl: "", description: "", startDate: "", positionId: "" });
                setImageFile(null);
                setImagePreview(null);
                setErrors({}); // Xóa lỗi
                setMessage(""); // Xóa thông báo chờ
                toast.success("Thêm nhân viên thành công!");

            } catch (error) {
                console.error("Error adding employee:", error);
                setMessage(""); // Xóa thông báo chờ
                toast.error("Thêm nhân viên thất bại!");
            }
        } else {
            // Nếu validation thất bại
            toast.error("Vui lòng kiểm tra lại thông tin đã nhập!");
        }
    };


    // Create Position
    const handleCreatePosition = async () => {
        if (positionName === "" ) {
            toast.error("Vui lòng nhập đầy đủ tên chức vụ!");
            return;
        }
        try {
            const newPosition: Positions = { positionName: positionName.trim(), description: positionDescription.trim() };
            await addPosition(newPosition);
            toast.success("Chức vụ mới được thêm thành công!");
            setPositionName("");
            setPositionDescription("");
            fetchPositions(); // Tải lại danh sách chức vụ
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data?.code === 1010) {
                toast.error("Chức vụ này đã tồn tại!");
            } else {
                toast.error("Có lỗi xảy ra khi thêm chức vụ.");
                console.error("Lỗi thêm chức vụ:", error);
            }
        }
    }

   

    return (
        <div className="w-full pb-16">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Thêm nhân viên mới
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Điền thông tin hồ sơ để thêm nhân sự vào hệ thống.
                </p>
            </div>

            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2/3: Main Employee Form */}
                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-6 space-y-6"
                >
                    <div>
                        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                            Thông tin cá nhân
                        </h3>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="name" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Họ và tên
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="Nguyễn Minh Anh"
                                    value={formData.name}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none ${errors.name ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                />
                                {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="phone" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Số điện thoại
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    placeholder="0901234567"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm tabular-nums focus:outline-none ${errors.phone ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                />
                                {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="nhanvien@sparoyal.vn"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none ${errors.email ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="address" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Địa chỉ
                                </label>
                                <input
                                    type="text"
                                    id="address"
                                    name="address"
                                    placeholder="Quận 1, TP.HCM"
                                    value={formData.address}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none ${errors.address ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                />
                                {errors.address && <p className="mt-1 text-xs text-rose-500">{errors.address}</p>}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                            Vị trí &amp; Công việc
                        </h3>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="positionId" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Chức vụ
                                </label>
                                <select
                                    id="positionId"
                                    name="positionId"
                                    value={formData.positionId}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none ${errors.positionId ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                >
                                    <option value="">-- Chọn chức vụ --</option>
                                    {positions.length > 0 ? (
                                        positions.map((position) => (
                                            <option key={position.positionId} value={position.positionId}>
                                                {position.positionName}
                                            </option>
                                        ))
                                    ) : (
                                        <option disabled>Đang tải hoặc không có chức vụ</option>
                                    )}
                                </select>
                                {errors.positionId && <p className="mt-1 text-xs text-rose-500">{errors.positionId}</p>}
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Ngày bắt đầu
                                </label>
                                <input
                                    type="date"
                                    id="startDate"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none ${errors.startDate ? 'border-rose-500' : 'border-stone-200 dark:border-stone-700 focus:border-[#1B4332]'} bg-white dark:bg-stone-900 text-stone-900 dark:text-white`}
                                />
                                {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate}</p>}
                            </div>
                        </div>

                        <div className="mt-4">
                            <label htmlFor="description" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Mô tả công việc <span className="text-stone-400 font-normal">(tuỳ chọn)</span>
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                placeholder="Kỹ năng chuyên môn, ca làm việc ưu tiên..."
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
                        <button
                            type="submit"
                            className="bg-[#1B4332] text-[#FAF8F5] text-xs font-medium py-2.5 px-6 rounded-lg hover:bg-[#143326] transition"
                        >
                            Thêm nhân viên
                        </button>
                    </div>
                </form>

                {/* Right 1/3: Avatar Upload + Quick Add Position */}
                <div className="space-y-6">
                    {/* Avatar Card */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
                            Ảnh đại diện
                        </h3>
                        <label
                            htmlFor="file-upload"
                            className={`flex flex-col items-center justify-center w-full h-40 p-4 border border-dashed rounded-lg cursor-pointer transition ${errors.image ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'} bg-stone-50/70 dark:bg-stone-900/50 hover:bg-stone-100 dark:hover:bg-stone-800`}
                        >
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Xem trước"
                                    className="w-28 h-28 object-cover rounded-full border border-stone-200 dark:border-stone-700"
                                />
                            ) : (
                                <>
                                    <CloudUpload className="w-7 h-7 text-stone-400" />
                                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 text-center">
                                        Chọn ảnh đại diện (dưới 2MB)
                                    </p>
                                </>
                            )}
                            <input
                                id="file-upload"
                                type="file"
                                name="avatar"
                                onChange={handleFileChange}
                                accept="image/png, image/jpeg, image/gif"
                                className="hidden"
                            />
                        </label>
                        {errors.image && <p className="mt-1.5 text-xs text-rose-500">{errors.image}</p>}
                        {message && !imagePreview && (
                            <p className={`mt-2 text-xs ${message.includes("lớn") ? 'text-rose-500' : 'text-stone-500'}`}>{message}</p>
                        )}
                    </div>

                    {/* Quick Add Position Card */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-1">
                            Tạo nhanh chức vụ
                        </h3>
                        <p className="text-xs text-stone-500 mb-4">
                            Thêm chức vụ mới nếu chưa có trong danh sách.
                        </p>
                        <div className="space-y-3">
                            <div>
                                <label htmlFor="positionName" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                                    Tên chức vụ
                                </label>
                                <input
                                    type="text"
                                    name="positionName"
                                    id="positionName"
                                    placeholder="VD: Chuyên viên trị liệu"
                                    value={positionName}
                                    onChange={(e) => setPositionName(e.target.value)}
                                    className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-white"
                                />
                            </div>
                            <div>
                                <label htmlFor="positionDescription" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                                    Mô tả <span className="text-stone-400 font-normal">(tuỳ chọn)</span>
                                </label>
                                <input
                                    type="text"
                                    name="positionDescription"
                                    id="positionDescription"
                                    value={positionDescription}
                                    onChange={(e) => setPositionDescription(e.target.value)}
                                    className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-white"
                                />
                            </div>
                            <button
                                type="button"
                                className="w-full border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 text-xs font-medium px-4 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-700 transition"
                                onClick={handleCreatePosition}
                            >
                                Thêm chức vụ
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddStaffForm;