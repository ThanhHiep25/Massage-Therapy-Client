import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/AuthContext";
import { motion } from 'framer-motion'
import { Eye, EyeOff,  LoaderCircle } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { loginUser } from "../../service/apiAuth";
import { DEMO_ADMIN_USER, DEMO_MODE } from "../../mock/demoData";
import { ChevronLeft } from "lucide-react";

const LoginForm: React.FC = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigate();
  const { login } = useAuth(); // Lấy hàm login từ context

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [e.target.name]: e.target.value });

    // Xử lý riêng cho password
    if (name === 'password') {
      const errorMessage = validateField(name, value);
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: errorMessage,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true); // Hiện trạng thái đang tải
    if (!formData.email || !formData.password) {
      toast.error("Vui lòng nhập tài khoản hoặc mật khẩu!");
      setIsLoading(false); // Tắt trạng thái đang tải
      return;
    }
    if (!DEMO_MODE && !validateForm()) {
      toast.error("Vui lòng kiểm tra lại các thông tin đã nhập.");
      setIsLoading(false);
      return;
    }
    try {
      const response = await loginUser(formData);
      login(response.data.user);
      navigation("/");
    } catch (error: unknown) {

      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message;
        if (errorMessage === "Blocked") {
          toast.warning("Tài khoản của bạn đã bị khóa!");
        } else if (errorMessage === "User not found") {
          toast.error("Email không tồn tại!");
        } else if (errorMessage === "Invalid username or password!") {
          toast.error("Sai email hoặc mật khẩu!");
        } else if (error.response?.data?.code === 1001) {
          toast.error("Sai mật khẩu!");
        } else {
          toast.error("Đã xảy ra lỗi, vui lòng thử lại!");
        }
      }
    } finally {
      setIsLoading(false); // Tắt trạng thái đang tải
    }
  };


  // --- Hàm kiểm tra validation cho một trường cụ thể ---
  const validateField = useCallback((name: string, value: string): string => {
    const trimmedValue = value.trim();

    switch (name) {
      case 'email':
        if (!trimmedValue) return "Vui lòng nhập email.";
        // Regex email cơ bản
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) return "Email không hợp lệ.";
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
    if (['email', 'password'].includes(name)) {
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
    const fieldsToValidate: (keyof typeof formData)[] = ['email', 'password'];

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
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              Đăng nhập Spa Royal
            </h1>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Hệ thống quản trị lịch hẹn, nhân sự và liệu trình spa
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="admin@sparoyal.vn"
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 pr-10 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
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

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => navigation("/forgot-password")}
                className="text-xs font-medium text-[#1B4332] dark:text-[#C5A059] hover:underline"
              >
                Quên mật khẩu?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Đăng nhập"}
            </button>
          </form>

          {DEMO_MODE && (
            <button
              type="button"
              onClick={() => {
                login(DEMO_ADMIN_USER);
                navigation("/");
              }}
              className="mt-3 w-full rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/[0.07] py-2.5 text-sm font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] transition-colors"
            >
              Đăng nhập nhanh Demo Admin
            </button>
          )}

          <div className="mt-6 border-t border-stone-200/80 dark:border-stone-800 pt-4 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>Chưa có tài khoản?</span>
            <button
              type="button"
              onClick={() => navigation("/register")}
              className="font-medium text-[#1B4332] dark:text-[#C5A059] hover:underline"
            >
              Đăng ký tài khoản
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginForm;
