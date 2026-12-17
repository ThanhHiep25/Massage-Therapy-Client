import { Listbox } from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { StaffDataFull } from "../../../interface/StaffData_interface";

interface EmployeeListProps {
    employees: StaffDataFull[];
    formData: { staffId: number };
    setFormData: (data: { staffId: number }) => void;
    searchStaff: string;
    setSearchStaff: (value: string) => void;
}

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, formData, setFormData, searchStaff, setSearchStaff }) => {
    const filteredStaff = employees.filter((staff) =>
        staff.name.toLowerCase().includes(searchStaff.toLowerCase())
    );
    const selectedStaff = employees.find((e) => e.staffId === formData.staffId);

    return (
        <div className="flex flex-col gap-1.5 w-full">
            <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                Chọn nhân viên
            </label>
            <Listbox value={formData.staffId} onChange={(val) => setFormData({ ...formData, staffId: val })}>
                <div className="relative w-full">
                    <Listbox.Button className="flex w-full items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-left text-xs transition hover:border-stone-300 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900">
                        {selectedStaff ? (
                            <div className="flex items-center gap-3 min-w-0">
                                <img
                                    src={selectedStaff.imageUrl}
                                    alt={selectedStaff.name}
                                    className="h-9 w-9 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="font-medium text-stone-900 dark:text-stone-100 truncate">
                                        {selectedStaff.name}
                                    </p>
                                    <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                        {selectedStaff.position?.positionName || selectedStaff.email}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <span className="text-stone-400 py-1.5">Chọn nhân viên...</span>
                        )}
                        <ChevronDown className="h-4 w-4 text-stone-400 flex-shrink-0 ml-2" />
                    </Listbox.Button>

                    <Listbox.Options className="absolute z-20 mt-1.5 w-full rounded-lg border border-stone-200 bg-white max-h-64 overflow-y-auto shadow-lg dark:border-stone-700 dark:bg-stone-900">
                        <div className="sticky top-0 bg-white p-2 border-b border-stone-100 dark:bg-stone-900 dark:border-stone-800">
                            <input
                                type="text"
                                placeholder="Tìm nhân viên..."
                                value={searchStaff}
                                onChange={(e) => setSearchStaff(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-xs focus:outline-none focus:border-[#1B4332] dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                            />
                        </div>
                        {filteredStaff.length > 0 ? (
                            filteredStaff.map((staff) => (
                                <Listbox.Option
                                    key={staff.staffId}
                                    value={staff.staffId}
                                    className="cursor-pointer px-3 py-2 hover:bg-stone-100 dark:hover:bg-stone-800"
                                >
                                    <div className="flex items-center gap-3">
                                        <img src={staff.imageUrl} alt={staff.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-stone-800 dark:text-stone-100 truncate">{staff.name}</p>
                                            <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                                {staff.position?.positionName} · {staff.email}
                                            </p>
                                        </div>
                                    </div>
                                </Listbox.Option>
                            ))
                        ) : (
                            <div className="px-4 py-3 text-stone-400 text-xs text-center">Không tìm thấy nhân viên nào.</div>
                        )}
                    </Listbox.Options>
                </div>
            </Listbox>
        </div>
    );
};

export default EmployeeList;
