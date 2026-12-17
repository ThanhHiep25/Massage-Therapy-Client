import { useEffect, useState } from "react";
import { Sun, Moon, ChevronLeft } from "lucide-react";

const SettingsDetail: React.FC = () => {
  const [theme, setTheme] = useState<"light" | "dark">(
    localStorage.getItem("theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-xl space-y-4">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Quay lại
        </button>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-stone-200/80 dark:border-stone-800 pb-4">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              Cài đặt hệ thống
            </h1>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Tùy chỉnh ngôn ngữ hiển thị và giao diện sáng / tối
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-2">
                Ngôn ngữ
              </label>
              <select className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm text-stone-800 dark:text-stone-100 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none">
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-2">
                Giao diện
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                    theme === "light"
                      ? "border-[#1B4332] bg-[#1B4332] text-[#FAF8F5] dark:border-[#C5A059] dark:bg-[#C5A059] dark:text-[#0F1412]"
                      : "border-stone-200 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                  onClick={() => setTheme("light")}
                >
                  <Sun className="h-4 w-4" />
                  Sáng (Light)
                </button>

                <button
                  type="button"
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                    theme === "dark"
                      ? "border-[#1B4332] bg-[#1B4332] text-[#FAF8F5] dark:border-[#C5A059] dark:bg-[#C5A059] dark:text-[#0F1412]"
                      : "border-stone-200 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                  onClick={() => setTheme("dark")}
                >
                  <Moon className="h-4 w-4" />
                  Tối (Dark)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsDetail;
