import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-8 shadow-sm text-center space-y-4">
        <p className="text-5xl font-mono font-semibold tracking-tight text-[#1B4332] dark:text-[#C5A059]">
          404
        </p>
        <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          Không tìm thấy trang
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Đường dẫn này không tồn tại hoặc đã được di chuyển.
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Trở về trang chủ
        </button>
      </div>
    </div>
  );
};

export default NotFound;
