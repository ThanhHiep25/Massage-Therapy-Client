import { useState } from "react";
import { addDepartment } from "../../../service/apiDepartment";
import { DepartmentIS } from "../../../interface/Department_interface";
import { toast } from "react-toastify";


/**
 * Component để thêm phòng
 * 
 * Có 2 phần:
 * 1. Phần nhập tên phòng
 * 2. Phần nhập mô tả
 * 
 * Nhấn vào nút "Thêm phòng" để thêm phòng
 * 
 * @returns React component
 */

interface Props {
    onReload: () => void;
}

const Department: React.FC<Props> = ({ onReload }) => {
    const [department, setDepartment] = useState('')
    const [description, setDescription] = useState('')



    const handleCreateDepartment = async () => {

        if (department === '') {
            toast.warning("Vui lòng nhập tên phòng!");
            return;
        }
        
        try {
            const newDepartment: DepartmentIS = {
                departmentName: department,
                description: description
            }
            await addDepartment(newDepartment);
            onReload();
            setDepartment('');
            setDescription('');
            toast.success("Thêm phòng thành công!");
        } catch (error: unknown) {
            if ((error as { response?: { data?: { code?: number } } })?.response?.data?.code === 1006) {
                toast.warning("Phòng này đã được tạo!");
                return;
            }

            toast.error("Đã xảy ra lỗi, vui lòng thử lại!");
        }
    }


    return (
        <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-1">
                Tạo nhanh phòng
            </h3>
            <p className="text-xs text-stone-500 mb-4">
                Thêm phòng trị liệu mới vào danh sách.
            </p>
            <div className="space-y-3">
                <div>
                    <label htmlFor="department" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                        Tên phòng <span className="text-stone-400 font-normal">(VD: 101-VIP)</span>
                    </label>
                    <input
                        type="text"
                        name="department"
                        id="department"
                        placeholder="Nhập tên phòng..."
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-xs focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="description" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                        Mô tả phòng <span className="text-stone-400 font-normal">(tuỳ chọn)</span>
                    </label>
                    <input
                        type="text"
                        name="description"
                        id="description"
                        placeholder="Mô tả ngắn..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-xs focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                    />
                </div>

                <button
                    type="button"
                    className="w-full border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 text-xs font-medium px-4 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-700 transition"
                    onClick={() => handleCreateDepartment()}
                >
                    Thêm phòng
                </button>
            </div>
        </div>
    )
}

export default Department