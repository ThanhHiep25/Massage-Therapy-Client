import axios from "axios";
import { DEMO_MODE, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
    //baseURL: "https://massage-therapy-production.up.railway.app/api",
    baseURL: import.meta.env.VITE_URL_SERVER,
    withCredentials: true, // Đảm bảo gửi cookie tự động
  });


  /// Payment - Thanh Toán -----------------------------------------------------------------------------------------------------------
export const createPayment = async (data: any) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const app = db.appointments.find((a) => a.id === Number(data.appointmentId)) || db.appointments[0];
    const now = new Date().toISOString();
    const newPayment = {
      id: nextId(db.payments),
      paymentMethod: "VNPAY",
      appointment: {
        id: app?.id || 1,
        gustName: app?.gustName || null,
        userId: null,
        appointmentDateTime: app?.appointmentDateTime || now,
        totalPrice: Number(data.amount) || app?.totalPrice || 550000,
        serviceIds: (app?.serviceIds || []).map((s) => ({ id: s.id, name: s.name })),
      },
      transactionId: `VNP_DEMO_${Date.now()}`,
      bankCode: "NCB",
      amount: Number(data.amount) || app?.totalPrice || 550000,
      paymentDate: now,
      status: "SUCCESS",
      createdAt: now,
      updatedAt: now,
    };
    db.payments.unshift(newPayment);
    if (app) {
      db.appointments = db.appointments.map((a) => (a.id === app.id ? { ...a, status: "PAID" } : a));
    }
    saveDemoDb(db);
    return { paymentUrl: "/payment-success", transaction: newPayment };
  }
  try {
    const response = await api.post("/payments/vnpay", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to create payment.");
    }
  } 
} 

// Google Pay
export const saveGooglePayPaymentInfo = async (payload: any) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const newPayment = {
      id: nextId(db.payments),
      paymentMethod: "GOOGLE_PAY",
      appointment: {
        id: Number(payload?.appointmentId) || 1,
        gustName: "Khách hàng Google Pay (Demo)",
        userId: null,
        appointmentDateTime: now,
        totalPrice: Number(payload?.amount) || 550000,
        serviceIds: [],
      },
      transactionId: `GPAY_DEMO_${Date.now()}`,
      bankCode: "VISA",
      amount: Number(payload?.amount) || 550000,
      paymentDate: now,
      status: "SUCCESS",
      createdAt: now,
      updatedAt: now,
    };
    db.payments.unshift(newPayment);
    saveDemoDb(db);
    return { status: 200, data: newPayment };
  }
  try {
    const response = await api.post("/google-pay/save-payment-info", payload);
    return response; // Return the entire response to check status
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to save Google Pay payment info.");
    }
  }
};


// Lay giao dich theo id
export const getTransactionById = async (id: number) => {
  if (DEMO_MODE) return getDemoDb().payments.find((p) => p.id === id) || null;
  try {
    const response = await api.get(`/payments/vnpay/transaction/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get transaction.");
    }
  } 
}



// Lay danh sach giao dich
export const getAllPayment = async () => {
  if (DEMO_MODE) return getDemoDb().payments;
  try {
    const response = await api.get("/payments/vnpay/transactions");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get transactions.");
    }
  } 
}

// Lay tong so tien khách hàng đã thanh toán
export const totalAmountPayment = async () => {
  if (DEMO_MODE) {
    const total = getDemoDb().payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return total.toLocaleString("en-US");
  }
  try {
    const response = await api.get("/payments/amount/total");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}

// Lay tong số lượng thanh toán
export const totalPayment = async () => {
  if (DEMO_MODE) return getDemoDb().payments.length;
  try {
    const response = await api.get("/payments/vnpay/total");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}

// Thống kê doanh thu tháng
export const revenueMonthly = async () => {
  if (DEMO_MODE) {
    const payments = getDemoDb().payments;
    const byMonth = new Map<string, { month: number; year: number; total: number }>();
    for (const p of payments) {
      const d = new Date(p.paymentDate);
      const month = d.getMonth() + 1;
      const year = d.getFullYear();
      const key = `${year}-${month}`;
      const cur = byMonth.get(key) || { month, year, total: 0 };
      cur.total += Number(p.amount) || 0;
      byMonth.set(key, cur);
    }
    return Array.from(byMonth.values())
      .sort((a, b) => a.year - b.year || a.month - b.month)
      .map((item) => ({
        month: item.month,
        year: item.year,
        totalRevenue: item.total.toLocaleString("en-US"),
      }));
  }
  try {
    const response = await api.get("/payments/revenue/monthly");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}