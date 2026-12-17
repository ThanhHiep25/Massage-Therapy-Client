import { useCallback, useState } from "react";
import axios from "axios";
import { ChevronLeft, CloudUpload, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { registerStaff, verifyOtp } from "../../service/apiAuth";


const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const STAFF = import.meta.env.VITE_CLOUDINARY_UPLOAD_STAFF;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`

const RegisterForm: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    imageUrl: "",// Lưu avatar dưới dạng URL từ Cloudinary

  });
  const [message, setMessage] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [otp, setOtp] = useState<string>(""); // OTP state
  const [isOtpSent, setIsOtpSent] = useState<boolean>(false); // Trạng thái OTP đã gửi
  const [isOtpVerified, setIsOtpVerified] = useState<boolean>(false); // Trạng thái OTP đã xác thực
  const [isLoading, setIsLoading] = useState<boolean>(false); // Trạng thái xử lý
  const [imageFile, setImageFile] = useState<File | null>(null); // Lưu trữ file ảnh
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const navigation = useNavigate();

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

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value);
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
      case 'password':
        if (!trimmedValue) return "Vui lòng nhập mật khẩu.";
        if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/.test(trimmedValue)) {
          return "Mật khẩu phải có ít nhất 8 ký tự, chứa ít nhất một chữ hoa và một ký tự đặc biệt.";
        }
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
        setMessage("Ảnh tải lên quá lớn. Vui lòng chọn ảnh dưới 2MB.");
        toast.error("Ảnh tải lên quá lớn. Vui lòng chọn ảnh dưới 2MB.");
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
      toast.success("Ảnh đã được chọn. Ảnh sẽ được tải lên khi bạn nhấn 'Đăng ký'.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
        uploadFormData.append(UPLOAD_PRESET, STAFF);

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
      await registerStaff(userToRegister); // Gửi thông tin đăng ký
      setMessage("OTP đã được gửi đến email của bạn.");
      toast.success("OTP đã được gửi đến email của bạn.");
      setIsOtpSent(true); // OTP đã được gửi

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Kiểm tra nếu API trả về mã lỗi 1000
        if (error.response?.data?.code === 1011) {
          toast.warning("Email đã tồn tại")
          setIsOtpSent(false);
        } else {
          // Xử lý lỗi chung từ API
          setMessage(`Lỗi: ${error.response?.data?.message || "Có lỗi xảy ra."}`);
        }
      } else {
        // Xử lý lỗi không xác định
        setMessage("Đã xảy ra lỗi không xác định.");
      }
    }
    finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // const response = await verifyOtp(
      //   new URLSearchParams({
      //     email: formData.email,
      //     otp: otp,
      //   })
      // );

      const response = await verifyOtp(
        {
          email: formData.email,
          otp: otp,
        }
      );

      if (response.data.message === "OTP verified successfully") {
        setIsOtpVerified(true);
        setMessage(
          "OTP đã được xác thực thành công. Bạn có thể hoàn tất đăng ký."
        );
        toast.success("OTP đã được xác thực thành công. Bạn có thể hoàn tất đăng ký.");
        setTimeout(() => {
           navigation("/login");
        }, 2000);     
      } else {
        setMessage("OTP không hợp lệ hoặc đã hết hạn.");
        toast.error("OTP không hợp lệ hoặc đã hết hạn.");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setMessage(`Lỗi: ${error.response?.data?.message || error.message}`);
      } else {
        setMessage("Đã xảy ra lỗi không xác định.");
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 flex items-center justify-center">
      <ToastContainer />
      <div className="w-full max-w-md space-y-4">
        <button
          type="button"
          onClick={() => navigation(-1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Quay lại
        </button>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-7 shadow-sm"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="mb-4">
              <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                Đăng ký tài khoản
              </h1>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Điền thông tin để tạo tài khoản nhân viên Spa Royal
              </p>
            </div>

            {!isOtpSent ? (
              <>
                <div className="flex justify-center pb-2">
                  <label
                    htmlFor="file-upload"
                    className="relative flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-full cursor-pointer bg-[#FAF8F5] dark:bg-[#0F1412] hover:border-[#1B4332] dark:hover:border-[#C5A059] transition-colors overflow-hidden"
                  >
                    {!imagePreview ? (
                      <>
                        <CloudUpload className="h-5 w-5 text-stone-400" />
                        <p className="text-[11px] text-stone-500 mt-1">Tải ảnh</p>
                      </>
                    ) : (
                      <img src={imagePreview} alt="Xem trước" className="w-full h-full object-cover rounded-full" />
                    )}
                    <input id="file-upload" type="file" name="avatar" onChange={handleFileChange} accept="image/*" className="hidden" />
                  </label>
                </div>

                {message && <p className="text-center text-rose-600 text-xs">{message}</p>}

                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">Email</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="nhanvien@sparoyal.vn"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                    required
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">Họ và tên</label>
                    <input
                      name="name"
                      placeholder="Nguyễn Văn A"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                      required
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">Số điện thoại</label>
                    <input
                      name="phone"
                      type="text"
                      placeholder="09xxxxxxxx"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                      required
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 pr-10 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center text-stone-400 hover:text-stone-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? "Đang xử lý..." : "Đăng ký"}
                </button>
              </>
            ) : !isOtpVerified ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">Mã OTP</label>
                  <input
                    type="text"
                    placeholder="Nhập mã OTP"
                    value={otp}
                    onChange={handleOtpChange}
                    className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-stone-100 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                    required
                  />
                </div>
                <button
                  onClick={handleVerifyOtp}
                  className="w-full rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? "Đang xác thực..." : "Xác thực OTP"}
                </button>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  Đăng ký hoàn tất! Đang chuyển hướng...
                </p>
              </div>
            )}
          </form>

          <div className="mt-6 border-t border-stone-200/80 dark:border-stone-800 pt-4 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>Đã có tài khoản?</span>
            <button
              type="button"
              onClick={() => navigation("/login")}
              className="font-medium text-[#1B4332] dark:text-[#C5A059] hover:underline"
            >
              Đăng nhập
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterForm;


