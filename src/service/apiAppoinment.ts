import axios from "axios";
import { AppointmentForm } from "../interface/Appointment_interface";
import { DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// thêm lịch hẹn
export const createAppointment = (data: AppointmentForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const cus = db.customers.find((c) => c.id === Number(data.userId));
    const matchedServices = db.services
      .filter((s) => data.serviceIds.includes(s.id))
      .map((s) => ({
        ...s,
        steps: s.steps.map((st, idx) => ({
          stepId: st.stepId ?? idx + 1,
          stepOrder: st.stepOrder,
          description: st.description,
        })),
      }));
    const newApp = {
      id: nextId(db.appointments),
      userId: cus
        ? {
            id: cus.id,
            username: cus.email.split("@")[0],
            email: cus.email,
            phone: cus.phone,
            name: cus.name,
            address: cus.address || "",
            imageUrl: cus.imageUrl || "",
            description: cus.description,
            role: cus.role || "user",
            status: cus.status,
          }
        : undefined,
      gustName: cus ? undefined : "Khách vãng lai (Demo)",
      appointmentDateTime: data.appointmentDateTime,
      totalPrice: data.totalPrice || matchedServices.reduce((sum, s) => sum + s.price, 0),
      notes: data.notes || "",
      status: "SCHEDULED",
      serviceIds: matchedServices,
      createdAt: new Date().toISOString(),
    };
    db.appointments.unshift(newApp);
    saveDemoDb(db);
    return Promise.resolve({ data: newApp });
  }
  try {
    return api.post("/appointments/create", data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// Get danh sách lịch hẹn
export const getAppointmentAll = async () => {
  if (DEMO_MODE) return getDemoDb().appointments;
  try {
    const response = await api.get("/appointments/");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// Get lịch hẹn theo id
export const getAppointmentById = async (id: number) => {
  if (DEMO_MODE) return getDemoDb().appointments.find((a) => a.id === id) || null;
  try {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

//Get tất cả lịch hẹn theo trạng thái SCHEDULED
export const getAppointmentScheduled = async () => {
  if (DEMO_MODE) return getDemoDb().appointments.filter((a) => a.status === "SCHEDULED");
  try {
    const response = await api.get("/appointments/status/SCHEDULED");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

 // Xuất Excel danh sách lịch hẹn
 export const exportAppointmentToExcel = async () => {
  if (DEMO_MODE) {
    const apps = getDemoDb().appointments;
    downloadDemoCsv(
      "Danh_sach_lich_hen.xlsx",
      ["ID", "Khách hàng", "Ngày giờ hẹn", "Tổng tiền (VND)", "Trạng thái", "Ghi chú"],
      apps.map((a) => [a.id, a.userId?.name || a.gustName || "Khách vãng lai", a.appointmentDateTime, a.totalPrice, a.status, a.notes])
    );
    return;
  }
  try {
    const response = await api.get("/appointments/export/excel", {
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
    const filename = `Danh_sach_lich_hen_${year}${month}${day}.xlsx`;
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

// Xóa lịch hẹn
export const deleteAppointment = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.filter((a) => a.id !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// cập nhật lịch hẹn
export const updateAppointment = async (id: number, data: AppointmentForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.map((a) =>
      a.id === id ? { ...a, appointmentDateTime: data.appointmentDateTime, notes: data.notes, totalPrice: data.totalPrice } : a
    );
    saveDemoDb(db);
    return db.appointments.find((a) => a.id === id);
  }
  try {
    const response = await api.put(`/appointments/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// thay doi trang thai da dat lich
export const updateStatusScheduled = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.map((a) => (a.id === id ? { ...a, status: "SCHEDULED" } : a));
    saveDemoDb(db);
    return { message: "SCHEDULED" };
  }
  try {
    const response = await api.put(`/appointments/${id}/scheduled`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// thay đổi trạng thái complete
export const updateStatusComplete = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.map((a) => (a.id === id ? { ...a, status: "COMPLETED" } : a));
    saveDemoDb(db);
    return { message: "COMPLETED" };
  }
  try {
    const response = await api.put(`/appointments/${id}/complete`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// thay đổi trạng thái paid
export const updateStatusPaid = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.map((a) => (a.id === id ? { ...a, status: "PAID" } : a));
    saveDemoDb(db);
    return { message: "PAID" };
  }
  try {
    const response = await api.put(`/appointments/${id}/paid`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// huy lich hen
export const updateStatusCancel = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.appointments = db.appointments.map((a) => (a.id === id ? { ...a, status: "CANCELLED" } : a));
    saveDemoDb(db);
    return { message: "CANCELLED" };
  }
  try {
    const response = await api.put(`/appointments/${id}/cancel`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};


// Thống kê từng dịch vụ theo lịch hẹn
export const getAppointmentByServiceSPA = async () => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const stats: Record<string, { count: number; totalPrice: number }> = {};
    for (const app of db.appointments) {
      if (app.status === "CANCELLED") continue;
      for (const srv of app.serviceIds) {
        if (!stats[srv.name]) {
          stats[srv.name] = { count: 0, totalPrice: 0 };
        }
        stats[srv.name].count += 1;
        stats[srv.name].totalPrice += srv.price;
      }
    }
    return stats;
  }
  try {
    const response = await api.get('/appointments/service-usage-price');
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// Thống kê thổng lịch hẹn
export const getTotalAppointments = async () => {
  if (DEMO_MODE) return getDemoDb().appointments.length;
  try {
    const response = await api.get('/appointments/count-all');
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

