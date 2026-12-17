import { XIcon } from 'lucide-react';
import { AppointmentResponse } from '../../interface/Appointment_interface';
import { useEffect, useState } from 'react';
import { createPayment, saveGooglePayPaymentInfo } from '../../service/apiPayment'; // Import hàm createPayment
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom';
import { Payment } from '@mui/icons-material';
import GooglePayButton from '@google-pay/button-react';
import { getDiscountCodeByCode } from '../../service/apiDiscountCode';
import { toast } from 'react-toastify';

interface Props {
    open: boolean;
    onClose: () => void;
    appointment: AppointmentResponse | null;
    onUpdateSuccess?: () => void;
    handleUpdateAppointmentPaidStatus: (appointmentId: number, appointmentName: string) => void;
}


const PaymentModal: React.FC<Props> = ({ open, onClose, appointment, onUpdateSuccess, handleUpdateAppointmentPaidStatus }) => {
    const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);
    const [discountError, setDiscountError] = useState("");
    const [isApplyingDiscount, setIsApplyingDiscount] = useState(false);
    const [discountCode, setDiscountCode] = useState("");
    const [isProcessingPayment, setIsProcessingPayment] = useState(false); // State để theo dõi trạng thái thanh toán
    const navigation = useNavigate();

    useEffect(() => {
        if (open) {
            setDiscountCode("");
            setDiscountedPrice(null);
            setDiscountError("");
        }
    }, [open]);

    if (!open || !appointment) return null;

    const handleApplyDiscount = async () => {
        setIsApplyingDiscount(true);
        setDiscountError("");

         if (!discountCode.trim()) {
            setDiscountedPrice(null);
            setIsApplyingDiscount(false);
            toast.error("Vui lòng nhập mã giảm giá");
            return; 

        }     
        const dcode = await getDiscountCodeByCode(discountCode);
        setTimeout(() => {
            if (dcode != '') {
                const discountAmount = appointment.totalPrice * Number(dcode.discountAmount / 100); // Giảm 10%
                setDiscountedPrice(appointment.totalPrice - discountAmount);
            } else if (discountCode !== "") {
                setDiscountError("Mã giảm giá không hợp lệ.");
                setDiscountedPrice(null);
            } else {
                setDiscountedPrice(null);
            }
            setIsApplyingDiscount(false);
        }, 500);
    };

    const handleProceedPayment = async () => {
        setIsProcessingPayment(true);
        try {
            const amountToPay = discountedPrice !== null ? discountedPrice : appointment.totalPrice;
            const paymentData = {
                appointmentId: appointment.id,
                amount: amountToPay,
            };
            const paymentResponse = await createPayment(paymentData);

            // Nếu API trả về URL thanh toán, chuyển hướng người dùng
            if (paymentResponse && paymentResponse.paymentUrl) {
                window.location.href = paymentResponse.paymentUrl;
                onClose(); // Đóng modal sau khi chuyển hướng
            } else {
                // Xử lý trường hợp không có URL thanh toán trong response
                console.error("Không nhận được URL thanh toán từ server:", paymentResponse);
                // Hiển thị thông báo lỗi cho người dùng
            }
        } catch (error: unknown) {
            console.error("Lỗi khi tạo yêu cầu thanh toán:", error);
            // Hiển thị thông báo lỗi cho người dùng (ví dụ: dùng toast)
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleGooglePaySuccess = async (paymentData: any) => {
        setIsProcessingPayment(true);
        try {
            const payload = {
                appointmentId: appointment?.id,
                amount: discountedPrice !== null ? discountedPrice : appointment?.totalPrice,
                paymentMethodToken: paymentData.paymentMethodData.tokenizationData.token,
                transactionId: paymentData.paymentMethodData.transactionId, // Có thể null
            };

            const response = await saveGooglePayPaymentInfo(payload);

            if (response.status === 200) {
                console.log('Thanh toán Google Pay thành công và thông tin đã được lưu.');
                onClose();
                if (onUpdateSuccess) {
                    onUpdateSuccess();
                }
                navigation(`/google-pay-success?status=googlepay_success&transactionId=${payload.transactionId || 'N/A'}&amount=${payload.amount}`);
            } else {
                console.error('Lỗi khi lưu thông tin thanh toán Google Pay:', response);
                // Chuyển hướng đến trang thất bại nếu API trả về lỗi
                navigation(`/google-pay-success?status=googlepay_failed&transactionId=${payload.transactionId || 'N/A'}&amount=${payload.amount}`);
            }
        } catch (error: unknown) {
            console.error('Lỗi trong quá trình xử lý thanh toán Google Pay:', error);
            // Chuyển hướng đến trang thất bại nếu có lỗi trong quá trình xử lý
            navigation(`/google-pay-success?status=googlepay_failed`);
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleGooglePayError = (error: unknown) => {
        console.error('Lỗi thanh toán Google Pay:', error);
        setIsProcessingPayment(false);
        // Chuyển hướng đến trang GooglePaySuccess với trạng thái thất bại
        navigation(`/google-pay-success?status=googlepay_failed`);
    };

    if (!open || !appointment) return null;

    const totalPriceToPay = discountedPrice !== null ? discountedPrice : appointment.totalPrice;


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-xl dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 dark:border-stone-800">
                    <div>
                        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                            Chi tiết thanh toán #{appointment.id}
                        </h2>
                        <p className="text-xs text-stone-500">Kiểm tra hóa đơn, áp dụng ưu đãi và chọn phương thức thanh toán</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
                    >
                        <XIcon className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Customer & Schedule Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-stone-200/80 bg-stone-50/70 p-4 text-xs dark:border-stone-800 dark:bg-stone-900/50">
                        <div>
                            <p className="text-stone-400">Khách hàng</p>
                            <p className="mt-0.5 font-semibold text-stone-900 dark:text-stone-100">
                                {appointment.userId?.name || appointment.gustName || "Khách vãng lai"}
                            </p>
                        </div>
                        <div>
                            <p className="text-stone-400">Số điện thoại</p>
                            <p className="mt-0.5 font-medium tabular-nums text-stone-800 dark:text-stone-200">
                                {appointment.userId?.phone || "Không có"}
                            </p>
                        </div>
                        <div>
                            <p className="text-stone-400">Email</p>
                            <p className="mt-0.5 text-stone-700 dark:text-stone-300 truncate">
                                {appointment.userId?.email || "Không có"}
                            </p>
                        </div>
                        <div>
                            <p className="text-stone-400">Ngày giờ hẹn</p>
                            <p className="mt-0.5 font-medium tabular-nums text-stone-900 dark:text-stone-100">
                                {new Date(appointment.appointmentDateTime).toLocaleString("vi-VN")}
                            </p>
                        </div>
                    </div>

                    {/* Services */}
                    <div>
                        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Dịch vụ thực hiện ({appointment.serviceIds.length})
                        </p>
                        <div className="space-y-2">
                            {appointment.serviceIds.map((service) => (
                                <div
                                    key={service.id}
                                    className="flex items-center gap-3.5 rounded-xl border border-stone-200/80 bg-white p-3 dark:border-stone-800 dark:bg-stone-900/40"
                                >
                                    <img
                                        src={service.images[0]}
                                        alt={service.name}
                                        className="h-12 w-14 rounded-lg object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                                            {service.name}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-stone-500">
                                            {service.duration} phút · {service.serviceType}
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold tabular-nums text-stone-700 dark:text-stone-200">
                                        {service.price.toLocaleString("vi-VN")} ₫
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {appointment.notes && (
                        <div className="rounded-lg border border-stone-200/80 bg-stone-50/70 px-3.5 py-2.5 text-xs dark:border-stone-800 dark:bg-stone-900/50">
                            <span className="font-semibold text-stone-700 dark:text-stone-300">Ghi chú: </span>
                            <span className="text-stone-600 dark:text-stone-400">{appointment.notes}</span>
                        </div>
                    )}

                    {/* Discount Code */}
                    <div className="rounded-xl border border-stone-200/80 bg-stone-50/50 p-4 dark:border-stone-800 dark:bg-stone-900/40">
                        <label htmlFor="discountCode" className="block text-xs font-semibold text-stone-700 dark:text-stone-200 mb-2">
                            Mã giảm giá <span className="font-normal text-stone-400">(Gợi ý demo: HELLO100, XMAS2026, VIP200K)</span>
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                id="discountCode"
                                placeholder="Nhập mã giảm giá..."
                                className="flex-1 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                                value={discountCode}
                                onChange={(e) => setDiscountCode(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={handleApplyDiscount}
                                disabled={isApplyingDiscount}
                                className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#143326] disabled:bg-stone-400"
                            >
                                {isApplyingDiscount ? "Đang áp dụng..." : "Áp dụng"}
                            </button>
                        </div>
                        {discountError && <p className="mt-1.5 text-xs text-rose-500">{discountError}</p>}
                    </div>

                    {/* Total Summary */}
                    <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                        <span className="text-xs font-medium text-stone-600 dark:text-stone-300">Tổng thanh toán</span>
                        <div className="text-right">
                            {discountedPrice !== null && (
                                <span className="mr-2 text-xs line-through tabular-nums text-stone-400">
                                    {appointment.totalPrice.toLocaleString("vi-VN")} ₫
                                </span>
                            )}
                            <span className="text-lg font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                {totalPriceToPay.toLocaleString("vi-VN")} ₫
                            </span>
                        </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Phương thức thanh toán
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => handleUpdateAppointmentPaidStatus(appointment.id, appointment.id.toString())}
                                className="flex items-center justify-center gap-2 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-4 py-2.5 text-xs font-medium text-[#1B4332] transition hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059]"
                            >
                                Tiền mặt tại quầy (Đã thanh toán)
                            </button>

                            <button
                                type="button"
                                onClick={handleProceedPayment}
                                disabled={isProcessingPayment}
                                className="flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-800 transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                            >
                                <Payment fontSize="small" className="text-[#1B4332] dark:text-[#C5A059]" />
                                <span>{isProcessingPayment ? "Đang tiến hành..." : "Thanh toán VNPay"}</span>
                            </button>
                        </div>

                        <div className="rounded-lg border border-stone-200/80 p-1.5 dark:border-stone-800">
                            <GooglePayButton
                                className="w-full flex items-center justify-center"
                                environment="TEST"
                                buttonSizeMode="fill"
                                buttonColor="white"
                                paymentRequest={{
                                    apiVersion: 2,
                                    apiVersionMinor: 0,
                                    allowedPaymentMethods: [
                                        {
                                            type: 'CARD',
                                            parameters: {
                                                allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
                                                allowedCardNetworks: ['AMEX', 'DISCOVER', 'JCB', 'MASTERCARD', 'VISA'],
                                            },
                                            tokenizationSpecification: {
                                                type: 'PAYMENT_GATEWAY',
                                                parameters: {
                                                    gateway: 'example',
                                                    gatewayMerchantId: 'exampleGatewayMerchantId',
                                                },
                                            },
                                        },
                                    ],
                                    merchantInfo: {
                                        merchantId: 'YOUR_GOOGLE_MERCHANT_ID',
                                        merchantName: 'NGUYEN HIEP - SPA ROYAL',
                                    },
                                    transactionInfo: {
                                        totalPriceStatus: 'FINAL',
                                        totalPrice: totalPriceToPay.toString(),
                                        currencyCode: 'VND',
                                        countryCode: 'VN',
                                    },
                                }}
                                onLoadPaymentData={handleGooglePaySuccess}
                                onError={handleGooglePayError}
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-stone-100 px-6 py-4 dark:border-stone-800">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PaymentModal