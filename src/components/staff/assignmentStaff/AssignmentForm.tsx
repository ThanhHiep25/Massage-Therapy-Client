import DatePicker from "react-datepicker";
import { AssignmentFormData } from "../../../interface/AssignmentStaff_interface";
import { DepartmentResponse } from "../../../interface/Department_interface";

interface AssignmentFormProps {
    formData: AssignmentFormData;
    setFormData: (data: Partial<AssignmentFormData>) => void;
    handleCreate: () => void;
    holidays: string[];
    department: DepartmentResponse[];
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({ formData, setFormData, handleCreate, holidays, department }) => {
    const handleDateChange = (date: Date) => {
        const isoDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split("T")[0];
        setFormData({
            assignedDate: isoDate,
        });
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                        Ngày phân công
                    </label>
                    <DatePicker
                        selected={formData.assignedDate ? new Date(formData.assignedDate) : new Date()}
                        onChange={(date) => date && handleDateChange(date)}
                        dateFormat="yyyy-MM-dd"
                        wrapperClassName="w-full"
                        className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                        dayClassName={(date) => {
                            const dateStr = date.toISOString().split("T")[0];
                            return holidays.includes(dateStr) ? "bg-rose-100 text-rose-700 font-semibold" : "";
                        }}
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                        Chọn phòng trị liệu
                    </label>
                    <select
                        className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                        value={formData.departmentId}
                        onChange={(e) => setFormData({ ...formData, departmentId: Number(e.target.value) })}
                    >
                        <option value="">-- Chọn phòng --</option>
                        {department.map((item) => (
                            <option key={item.departmentId} value={item.departmentId}>
                                {item.departmentName}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                    Ghi chú <span className="text-stone-400 font-normal">(tuỳ chọn)</span>
                </label>
                <textarea
                    rows={2}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                    placeholder="Ghi chú chuẩn bị phòng hoặc lưu ý khách hàng..."
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                />
            </div>

            <div className="flex justify-end pt-2 border-t border-stone-100 dark:border-stone-800">
                <button
                    type="button"
                    onClick={handleCreate}
                    className="rounded-lg bg-[#1B4332] px-5 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
                >
                    Phân công
                </button>
            </div>
        </div>
    );
};

export default AssignmentForm;
