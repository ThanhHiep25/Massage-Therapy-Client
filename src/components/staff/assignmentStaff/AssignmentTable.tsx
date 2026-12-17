import StatusDropdown from "./StatusDropdown";
import { AssignmentStaffData } from "../../../interface/AssignmentStaff_interface";
import { Edit, Save, Trash, X } from "lucide-react";
import { useState } from "react";
import { DepartmentResponse } from "../../../interface/Department_interface";


interface AssignmentTableProps {
    assignments: AssignmentStaffData[];
    editingId: number | null;
    setEditingId: (id: number | null) => void;
    editFormData: { assignedDate: string; departmentId: number; note: string }; // Include departmentId in editFormData
    setEditFormData: (data: { assignedDate: string; departmentId: number; note: string }) => void; // Include departmentId in setEditFormData
    handleDelete: (id: number) => void;
    handleUpdate: (id: number) => void;
    department: DepartmentResponse[]
}

const statuses = [
    { value: "Unassigned", label: "Chưa phân công", color: "text-orange-500" },
    { value: "Assigning", label: "Đang phân công", color: "text-yellow-500" },
    { value: "Assigned", label: "Đã phân công", color: "text-blue-500" },
    { value: "Completed", label: "Đã hoàn thành", color: "text-blue-500" },
    { value: "Approval", label: "Chờ phê duyệt", color: "text-red-500" },
    { value: "Overdue", label: "Quá thời hạn", color: "text-red-500" },
    { value: "Cancelled", label: "Đã hủy", color: "text-red-500" },
];

const AssignmentTable: React.FC<AssignmentTableProps> = ({
    assignments,
    editingId,
    setEditingId,
    editFormData,
    setEditFormData,
    handleDelete,
    handleUpdate,
    department
}) => {

    const [fillterItem, setFillterItem] = useState('');
    const [fillterStatus, setFillterStatus] = useState('');

    const filterAssignment = assignments.filter((assignment) => {
        const matchStaffName = assignment.staff.name.toLowerCase().includes(fillterItem.toLowerCase());

        const matchServiceName = assignment.appointment.serviceIds.some((service) =>
            service.name.toLowerCase().includes(fillterItem.toLowerCase())
        );

        const matchStatus = fillterStatus === "" || assignment.status === fillterStatus;

        return (matchStaffName || matchServiceName) && matchStatus;
    });


    return (
        <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                    type="text"
                    placeholder="Tìm theo tên nhân viên hoặc dịch vụ..."
                    value={fillterItem}
                    onChange={(e) => setFillterItem(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                />
                <select
                    className="rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100 sm:w-52"
                    value={fillterStatus}
                    onChange={(e) => setFillterStatus(e.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    {statuses.map((status) => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                </select>
            </div>

            {/* Table Card */}
            <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
                            <tr>
                                <th className="px-4 py-3 font-medium">ID</th>
                                <th className="px-4 py-3 font-medium">Nhân viên</th>
                                <th className="px-4 py-3 font-medium">Khách hàng</th>
                                <th className="px-4 py-3 font-medium">Dịch vụ</th>
                                <th className="px-4 py-3 font-medium">Ngày phân công</th>
                                <th className="px-4 py-3 font-medium">Phòng</th>
                                <th className="px-4 py-3 font-medium">Ghi chú</th>
                                <th className="px-4 py-3 font-medium text-center">Trạng thái</th>
                                <th className="px-4 py-3 font-medium text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80 text-stone-700 dark:text-stone-300">
                            {filterAssignment.map((item) => (
                                <tr key={item.id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                                    <td className="px-4 py-3 tabular-nums text-stone-400">#{item.id}</td>
                                    <td className="px-4 py-3 font-medium text-stone-900 dark:text-stone-100">{item.staff.name}</td>
                                    <td className="px-4 py-3">{item.appointment.gustName || item.appointment.userId?.name}</td>
                                    <td className="px-4 py-3 max-w-[200px] truncate">{item.appointment.serviceIds.map((service) => service.name).join(", ")}</td>
                                    <td className="px-4 py-3 tabular-nums">
                                {editingId === item.id ? (
                                    <input
                                        type="date"
                                        value={editFormData.assignedDate}
                                        onChange={(e) =>
                                            setEditFormData({ ...editFormData, assignedDate: e.target.value })
                                        }
                                        className="border rounded p-1 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                    />
                                ) : (
                                    item.assignedDate
                                )}
                            </td>
                            <td>
                                {editingId === item.id ? (
                                    <select
                                        value={editFormData.departmentId}
                                        onChange={(e) =>
                                            setEditFormData({ ...editFormData, departmentId: parseInt(e.target.value) })
                                        }
                                        className="border rounded p-1 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                    >
                                        <option value={0}>Chọn phòng</option>
                                        {department.map((dept) => (
                                            <option key={dept.departmentId} value={dept.departmentId}>
                                                {dept.departmentName}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    item.department?.departmentName
                                )}
                            </td>
                            <td>
                                {editingId === item.id ? (
                                    <input
                                        type="text"
                                        value={editFormData.note}
                                        onChange={(e) =>
                                            setEditFormData({ ...editFormData, note: e.target.value })
                                        }
                                        className="border rounded p-1 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                    />
                                ) : (
                                    item.note
                                )}
                            </td>
                            <td className="text-center">
                                <StatusDropdown
                                    currentStatus={item.status}
                                    itemId={item.id.toString()}
                                    onUpdated={() => assignments}
                                />

                            </td>
                            <td>
                                {editingId === item.id ? (
                                    <>
                                        <button
                                            className="text-green-600 mr-2 p-2 hover:bg-green-100 rounded-full"
                                            onClick={() => handleUpdate(item.id)}
                                        >
                                            <Save size={16} />
                                        </button>
                                        <button
                                            className="text-gray-500 p-2 hover:bg-gray-100 rounded-full"
                                            onClick={() => setEditingId(null)}
                                        >
                                            <X size={16} />
                                        </button>
                                    </>

                                ) : (
                                    <>
                                        <button
                                            className="text-blue-500 mr-2 p-2 hover:bg-blue-100 rounded-full"
                                            onClick={() => {
                                                setEditingId(item.id);
                                                setEditFormData({
                                                    assignedDate: item.assignedDate,
                                                    departmentId: item.department?.departmentId || 0, // Initialize departmentId in edit form
                                                    note: item.note || "",
                                                });
                                            }}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            className="text-red-500 p-2 hover:bg-red-100 rounded-full"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            <Trash size={16} />
                                        </button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssignmentTable;