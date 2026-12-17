import axios from "axios";
import { AssignmentFormData } from "../interface/AssignmentStaff_interface";
import { DEMO_MODE, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// Hien thi danh sách nhân viên
export const getAssignmentStaff = async () => {
  if (DEMO_MODE) return getDemoDb().assignments;
  try {
    const response = await api.get("/assignment-staff");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch staffs.");
    }
  }
};

// Tạo phân công nhân viên mới
export const createAssignmentStaff = async (data: AssignmentFormData) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const staff = db.staffs.find((s) => s.staffId === Number(data.staffId)) || db.staffs[0];
    const appointment = db.appointments.find((a) => a.id === Number(data.appointmentId)) || db.appointments[0];
    const department = db.departments.find((d) => d.departmentId === Number(data.departmentId)) || db.departments[0];
    const newAssign = {
      id: nextId(db.assignments),
      staff,
      appointment,
      department,
      assignedDate: data.assignedDate,
      note: data.note || "",
      status: "ASSIGNED",
    };
    db.assignments.unshift(newAssign);
    saveDemoDb(db);
    return newAssign;
  }
  try {
    const response = await api.post("/assignment-staff", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to create assignment staff.");
    }
  }
};

// Cập nhật phân công nhân viên
export const updateAssignmentStaff = async (
  id: number,
  data: AssignmentFormData
) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const staff = db.staffs.find((s) => s.staffId === Number(data.staffId));
    const appointment = db.appointments.find((a) => a.id === Number(data.appointmentId));
    const department = db.departments.find((d) => d.departmentId === Number(data.departmentId));
    db.assignments = db.assignments.map((a) =>
      a.id === id
        ? {
            ...a,
            staff: staff || a.staff,
            appointment: appointment || a.appointment,
            department: department || a.department,
            assignedDate: data.assignedDate || a.assignedDate,
            note: data.note ?? a.note,
          }
        : a
    );
    saveDemoDb(db);
    return db.assignments.find((a) => a.id === id);
  }
  try {
    const response = await api.put(`/assignment-staff/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to update assignment staff.");
    }
  }
};

// Xoá phân công nhân viên
export const deleteAssignmentStaff = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.assignments = db.assignments.filter((a) => a.id !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/assignment-staff/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to delete assignment staff.");
    }
  }
};

const updateDemoAssignStatus = (id: string, status: string) => {
  const db = getDemoDb();
  db.assignments = db.assignments.map((a) => (String(a.id) === String(id) ? { ...a, status } : a));
  saveDemoDb(db);
  return { message: status };
};

// Unassigned, // Chưa phân công
export const unassignApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "UNASSIGNED");
  try {
    const response = await api.put(`/assignment-staff/unassigned/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to unassign staff.");
    }
  }
}
// Assigning, // Đang phân công
export const assigningApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "ASSIGNING");
  try {
    const response = await api.put(`/assignment-staff/assigning/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to assigning staff.");
    }
  }
}
// Assigned, // Đã phân công
export const assignedApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "ASSIGNED");
  try {
    const response = await api.put(`/assignment-staff/assigned/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to assigned staff.");
    }
  }
}
// InProgress, // Đang thực hiện
  export const inProgressApi = async (id: string) => {
    if (DEMO_MODE) return updateDemoAssignStatus(id, "IN_PROGRESS");
    try {
      const response = await api.put(`/assignment-staff/in-progress/${id}`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to in-progress staff.");
      }
    }
  }
// Completed, // Hoàn thành
export const completeApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "COMPLETED");
  try {
    const response = await api.put(`/assignment-staff/completed/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to complete staff.");
    }
  }
}
// Cancelled, // Hủy phân công
  export const cancelApi = async (id: string) => {
    if (DEMO_MODE) return updateDemoAssignStatus(id, "CANCELLED");
    try {
      const response = await api.put(`/assignment-staff/cancelled/${id}`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to cancel staff.");
      }
    }
  }
// Approval, // Chờ phê duyệt
export const approvalApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "APPROVAL");
  try {
    const response = await api.put(`/assignment-staff/approval/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to approval staff.");
    }
  }
}
// Overdue, // Không hoàn thành (Quá thời hạn)

export const overdueApi = async (id: string) => {
  if (DEMO_MODE) return updateDemoAssignStatus(id, "OVERDUE");
  try {
    const response = await api.put(`/assignment-staff/overdue/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to overdue staff.");
    }
  }
}