import axios from "axios";
import { StaffData } from "../interface/StaffData_interface";
import { Positions } from "../interface/Position_interface";
import { DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

/// Staffs - Nhân Viên -----------------------------------------------------------------------------------------------------------


// Lấy danh sách nhân viên
export const getEmployees = async () => {
  if (DEMO_MODE) return getDemoDb().staffs;
  try {
    const response = await api.get("/staffs");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch employees.");
    }
  }
};

// Lấy danh sách tài khoản nhân viên
export const getAuthStaff = async () => {
  if (DEMO_MODE) return getDemoDb().staffAccounts;
  try {
    const response = await api.get("/auth/staffs");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch positions.");
    }
  }
};

// Thêm nhân viên
export const addEmployee = async (data: StaffData) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const staffId = nextId(db.staffs);
    const pos = db.positions.find((p) => p.positionId === Number(data.positionId)) || db.positions[0];
    const newStaff = {
      staffId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address || "",
      position: pos ? { positionId: pos.positionId, positionName: pos.positionName } : undefined,
      status: "ACTIVE",
      startDate: data.startDate || new Date().toISOString().split("T")[0],
      imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop",
    };
    db.staffs.unshift(newStaff);
    saveDemoDb(db);
    return newStaff;
  }
  try {
    const response = await api.post("/staffs", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to add employee.");
    }
  }
};

// Xoá nhân viên
export const deleteEmployee = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.staffs = db.staffs.filter((s) => s.staffId !== id);
    saveDemoDb(db);
    return { message: "Đã xóa nhân viên (Demo)" };
  }
  try {
    const response = await api.delete(`/staffs/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to delete employee.");
    }
  }
};

// Cập nhật thông tin nhân viên
export const updateEmployee = async (id: number, data: StaffData) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const pos = db.positions.find((p) => p.positionId === Number(data.positionId));
    db.staffs = db.staffs.map((s) =>
      s.staffId === id
        ? {
            ...s,
            ...data,
            position: pos ? { positionId: pos.positionId, positionName: pos.positionName } : s.position,
          }
        : s
    );
    saveDemoDb(db);
    return db.staffs.find((s) => s.staffId === id);
  }
  try {
    const response = await api.put(`/staffs/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to update employee.");
    }
  }
};

// Xuất excel nhân viên
export const exportStaffToExcel = async () => {
  if (DEMO_MODE) {
    const staffs = getDemoDb().staffs;
    downloadDemoCsv(
      "Danh_sach_nhan_vien.xlsx",
      ["ID", "Họ tên", "Email", "SĐT", "Chức vụ", "Ngày vào làm", "Trạng thái"],
      staffs.map((s) => [s.staffId, s.name, s.email, s.phone, s.position?.positionName || "", s.startDate, s.status])
    );
    return;
  }
  try {
    const response = await api.get("/staffs/export/excel", {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;

    // Lấy ngày tháng năm hiện tại
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
    const day = String(now.getDate()).padStart(2, '0');

    // Tạo tên file kết hợp
    const filename = `Danh_sach_nhan_vien_${year}${month}${day}.xlsx`;
    link.setAttribute('download', filename);

    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);

  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to export employees.");
    }
  }
};

// Thêm nhân viên bằng maảng json
export const addEmployees = async (data: StaffData) => {
  if (DEMO_MODE) {
    const list = Array.isArray(data) ? data : [data];
    const results = [];
    for (const item of list) {
      results.push(await addEmployee(item));
    }
    return results;
  }
  try {
    const response = await api.post("/staffs/import-json", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to add employees.");
    }
  }
};

// Active nhân viên
export const activeEmp = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.staffs = db.staffs.map((s) => (s.staffId === id ? { ...s, status: "ACTIVE" } : s));
    saveDemoDb(db);
    return { message: "Activated" };
  }
  try {
    const response = await api.put(`/staffs/${id}/activate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to active employee.");
    }
  }
};

// Deactive nhân viên
export const deactiveEmp = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.staffs = db.staffs.map((s) => (s.staffId === id ? { ...s, status: "INACTIVE" } : s));
    saveDemoDb(db);
    return { message: "Deactivated" };
  }
  try {
    const response = await api.put(`/staffs/${id}/deactivate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to deactive employee.");
    }
  }
};

// Thêm nhân viên bằng file

export const addEmployeeByFile = async (formData: StaffData) => {
  if (DEMO_MODE) {
    return { message: "Import file thành công (Demo)" };
  }
  try {
    const response = await api.post("/staffs/import-file", formData);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to add employees.");
    }
  }
};

// Positions - Chức Vụ -----------------------------------------------------------------------------------------------------------
// Lấy danh sách chức vụ
export const getPositions = async () => {
  if (DEMO_MODE) return getDemoDb().positions;
  try {
    const response = await api.get("/positions");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch positions.");
    }
  }
};

// Thêm chức vụ
export const addPosition = async (data: Positions) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const newPos = { positionId: nextId(db.positions), ...data };
    db.positions.push(newPos);
    saveDemoDb(db);
    return newPos;
  }
  try {
    const response = await api.post("/positions", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to add position.");
    }
  }
};

// Xoá chức vụ
export const deletePosition = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.positions = db.positions.filter((p) => p.positionId !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/positions/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to delete position.");
    }
  }
};

// Cập nhật thông tin chức vụ
export const updatePosition = async (id: number, data: Positions) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.positions = db.positions.map((p) => (p.positionId === id ? { ...p, ...data } : p));
    saveDemoDb(db);
    return db.positions.find((p) => p.positionId === id);
  }
  try {
    const response = await api.put(`/positions/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to update position.");
    }
  }
};
