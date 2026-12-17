import { useCallback, useState } from "react";
import { addCustomerNoOTP } from "../../service/apiCustomer";
import axios from "axios";
import { CloudUpload } from "lucide-react";
import { motion } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CUSTOMER = import.meta.env.VITE_CLOUDINARY_UPLOAD_CUSTOMER;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`

const AddCustomerForm: React.FC = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "Na12345678!",
        address: "",
        description: "",
        imageUrl: "",// Lưu avatar dưới dạng URL từ Cloudinary

    });
    const [message, setMessage] = useState<string>("");
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [isLoading, setIsLoading] = useState<boolean>(false); // Trạng thái xử lý
    const [imageFile, setImageFile] = useState<File | null>(null); // Lưu trữ file ảnh
    const [imagePreview, setImagePreview] = useState<string | null>(null);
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
                [name]: "",
            }));
        }
    };

    // --- Hàm kiểm tra validation cho một trường cụ thể ---
    const validateField = useCallback((name: string, value: string): string => {
        const trimmedValue = value.trim();

        switch (name) {
            case 'name':
                if (!trimmedValue) return "Vui lòng nhập họ và tên.";
                if (!/^[a-zA-Z\u00C0-\u1FFF\s]+$/.test(trimmedValue)) return "Họ và tên chỉ được chứa chữ cái và khoảng trắng.";
                return "";
            case 'email':
                if (!trimmedValue) return "Vui lòng nhập email.";
                // Regex email cơ bản
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) return "Email không hợp lệ.";
                return "";
            case 'phone':
                if (!trimmedValue) return "Vui lòng nhập số điện thoại.";
                // Bắt đầu bằng 0, 10 chữ số
                if (!/^0\d{9}$/.test(trimmedValue)) return "Số điện thoại phải bắt đầu bằng 0 và có đúng 10 chữ số.";
                return "";
            default:
                return "";
        }
    }, []);

    // --- Xử lý khi một trường mất focus (onBlur) ---
    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (['name', 'email', 'phone', 'address', 'description'].includes(name)) {
            const errorMessage = validateField(name, value);
            setErrors((prevErrors) => ({
                ...prevErrors,
                [name]: errorMessage,
            }));
        }
        // Xử lý riêng cho password
        if (name === 'password') {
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

        // Danh sách các trường cần kiểm tra (có thể bỏ password nếu chấp nhận mặc định)
        const fieldsToValidate: (keyof typeof formData)[] = ['name', 'email', 'phone'];

        fieldsToValidate.forEach(field => {
            const value = formData[field];
            const errorMessage = validateField(field, value);
            if (errorMessage) {
                newErrors[field] = errorMessage;
                isValid = false;
            }
        });

        setErrors(newErrors);
        return isValid;
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // Kiểm tra kích thước ảnh
            if (file.size > 2048576) {
                toast.warning("Ảnh tải lên quá lớn. Vui lòng chọn ảnh dưới 2MB.");
                return;
            }

            // Tạo URL preview ảnh
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl); // Cập nhật URL preview
            setImageFile(file); // Cập nhật file ảnh

            // Xóa ảnh trước đó (nếu có)
            if (formData.imageUrl) {
                try {
                    const publicId = formData.imageUrl.split("/").pop()?.split(".")[0];
                    await axios.post(
                        `https://api.cloudinary.com/v1_1/dokp7ig0u/delete_by_token`,
                        { public_id: publicId }
                    );
                } catch (error) {
                    console.error("Lỗi khi xóa ảnh cũ:", error);
                }
            }

            setMessage(
                "Ảnh đã được chọn. Ảnh sẽ được tải lên khi bạn nhấn 'Đăng ký'."
            );
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");

        // --- Chạy validation trước khi submit ---
        if (!validateForm()) {
            toast.error("Vui lòng kiểm tra lại các thông tin đã nhập.");
            return;
        }

        setIsLoading(true);
        try {
            let imageUrl = formData.imageUrl;

            // Tải ảnh lên Cloudinary nếu có file
            if (imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append("file", imageFile);
                uploadFormData.append(UPLOAD_PRESET, CUSTOMER);

                const response = await axios.post(
                    CLOUDINARY_URL,
                    uploadFormData
                );
                imageUrl = response.data.secure_url; // Lấy URL ảnh
            }

            // Gửi thông tin đăng ký
            const userToRegister = {
                ...formData,
                imageUrl,
            };
            // Gửi yêu cầu đăng ký với thông tin avatar từ Cloudinary

            await addCustomerNoOTP(userToRegister); // Gửi thông tin đăng ký

            setIsLoading(false);
            setFormData({
                name: "",
                email: "",
                phone: "",
                password: "",
                address: "",
                description: "",
                imageUrl: "",
            });
            toast.success("Thêm mới khách hàng thành công !!")
            setImageFile(null);
            setImagePreview(null);
            setMessage("")

        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data?.code === 1011) {
                toast.warning("Email đã tồn tại");
                setFormData({ ...formData, email: "" })
            }
            else {
                toast.error("Đã xảy ra lỗi không xác định.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full pb-16">
            <ToastContainer />

            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Thêm khách hàng mới
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Điền thông tin hồ sơ để tạo tài khoản hội viên cho khách hàng.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2/3: Customer Details */}
                <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-6 space-y-5">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                        Thông tin khách hàng
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Họ và tên
                            </label>
                            <input
                                name="name"
                                placeholder="Nguyễn Thị Lan"
                                value={formData.name}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                                required
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Số điện thoại
                            </label>
                            <input
                                name="phone"
                                type="text"
                                placeholder="0988111222"
                                value={formData.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                                required
                            />
                            {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Email
                            </label>
                            <input
                                name="email"
                                type="email"
                                placeholder="khachhang@gmail.com"
                                value={formData.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                                required
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Hạng hội viên
                            </label>
                            <select
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                                required
                            >
                                <option value="">-- Chọn hạng hội viên --</option>
                                <option value="Đồng">Đồng</option>
                                <option value="Bạc">Bạc</option>
                                <option value="Vàng">Vàng</option>
                                <option value="Kim Cương">Kim Cương</option>
                                <option value="VIP">VIP</option>
                                <option value="VIP++">VIP ++</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Mật khẩu <span className="text-stone-400 font-normal">(Mặc định &quot;Na12345678!&quot; nếu để trống)</span>
                        </label>
                        <input
                            name="password"
                            type="password"
                            placeholder="Nhập mật khẩu hoặc để trống..."
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Địa chỉ
                        </label>
                        <textarea
                            name="address"
                            rows={2}
                            placeholder="Số nhà, đường, quận/huyện..."
                            value={formData.address}
                            onChange={handleChange}
                            className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white resize-none"
                            required
                        />
                    </div>

                    <div className="flex justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
                        <button
                            type="submit"
                            className={`px-6 py-2.5 rounded-lg text-xs font-medium text-[#FAF8F5] transition ${
                                isLoading ? "bg-stone-400 cursor-not-allowed" : "bg-[#1B4332] hover:bg-[#143326]"
                            }`}
                            disabled={isLoading}
                        >
                            {isLoading ? "Đang xử lý..." : "Thêm khách hàng"}
                        </button>
                    </div>
                </div>

                {/* Right 1/3: Membership Card Preview & Avatar Upload */}
                <div className="space-y-5">
                    <div className="rounded-xl border border-stone-200/80 bg-[#1B4332] p-5 text-[#FAF8F5]">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C5A059]">
                                SPA Royal Member
                            </span>
                            {formData.description && (
                                <span className="rounded-full border border-[#C5A059]/40 bg-[#C5A059]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#E5C98B]">
                                    {formData.description}
                                </span>
                            )}
                        </div>

                        <div className="mt-5 flex items-center gap-4">
                            <label
                                htmlFor="file-upload"
                                title="Chọn ảnh đại diện"
                                className="relative flex h-16 w-16 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border border-dashed border-white/40 bg-white/10 transition hover:bg-white/20"
                            >
                                {!imagePreview ? (
                                    <CloudUpload className="text-white/80" fontSize="medium" />
                                ) : (
                                    <img src={imagePreview} alt="Xem trước" className="h-full w-full rounded-full object-cover" />
                                )}
                                <input id="file-upload" type="file" name="avatar" onChange={handleFileChange} accept="image/*" className="hidden" />
                            </label>

                            <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">
                                    {formData.name || "Tên khách hàng"}
                                </p>
                                <p className="text-xs text-stone-300 tabular-nums truncate">
                                    {formData.phone || "Chưa có SĐT"}
                                </p>
                                <p className="text-[11px] text-stone-300/80 truncate">
                                    {formData.email || "Chưa có email"}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-stone-300">
                            <span className="truncate max-w-[180px]">{formData.address || "Chưa có địa chỉ"}</span>
                            <span className="tabular-nums flex-shrink-0">
                                {new Date().getDate()}/{new Date().getMonth() + 1}/{new Date().getFullYear()}
                            </span>
                        </div>

                        {message && <p className="mt-3 text-xs text-amber-300">{message}</p>}
                    </div>

                    <p className="text-xs text-stone-500 dark:text-stone-400 px-1">
                        Nhấn vào khung tròn trên thẻ hội viên để tải lên ảnh đại diện khách hàng.
                    </p>
                </div>
            </form>
        </div>
    );
}

export default AddCustomerForm;