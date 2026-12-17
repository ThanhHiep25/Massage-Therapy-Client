import { useState } from "react";
import { X } from "lucide-react";
import { auth, provider } from "../../configs/firebaseConfig";
import { signInWithPopup } from "firebase/auth";

const GoogleLoginModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      console.log("User Info:", result.user);
      onClose();
    } catch (error: unknown) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Đã xảy ra lỗi không xác định.");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] text-stone-900 dark:text-stone-100 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <h2 className="text-base font-semibold tracking-tight">Đăng nhập bằng Google</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition-colors"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-5 space-y-3">
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Sử dụng tài khoản Google đã liên kết để truy cập hệ thống Spa Royal.
          </p>
          <button
            type="button"
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-2.5 text-sm font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/0/09/IOS_Google_icon.png"
              alt="Google"
              className="w-5 h-5"
            />
            <span>Tiếp tục với Google</span>
          </button>
          {errorMessage && <p className="text-xs text-rose-600 dark:text-rose-400">{errorMessage}</p>}
        </div>

        <div className="flex justify-end pt-2 border-t border-stone-200/80 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default GoogleLoginModal;
