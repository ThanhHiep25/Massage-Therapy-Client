import React, { useState, useEffect } from 'react';
import { Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion'
import { resetPassword, sendResetPassword } from '../../service/apiAuth';

const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [step, setStep] = useState(1);
    const [timer, setTimer] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const navigation = useNavigate();

    const isValidEmail = (email: string) => {
        return /\S+@\S+\.\S+/.test(email);
    };

    const handleSendOtp = async () => {

        if (!email) {
            setError("Vui lòng nhập email.");
            return;
        }

        if (!isValidEmail(email)) {
            setError("Email không hợp lệ.");
            return;
        }

        setError(null);
        setSuccess(null);
        setLoading(true);

        try {
            await sendResetPassword(email);
            setStep(2);
            setTimer(180);
            setSuccess("OTP đã được gửi tới email của bạn.");
        } catch (error: any) {
            console.error("Error sending OTP:", error);
            setError(error.response?.data?.message || "Gửi OTP thất bại. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    const validatePassword = (password: string) => {
        if (!password) {
            return "Vui lòng nhập mật khẩu mới.";
        }
        // Ví dụ: Mật khẩu phải có ít nhất 8 ký tự, chứa chữ hoa, chữ thường và chữ số
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;
        if (!passwordRegex.test(password)) {
            return "Mật khẩu phải có ít nhất 8 ký tự, chứa chữ hoa, chữ thường và chữ số và kí tự đặc biệt.";
        }
        return null; // Không có lỗi
    };

      const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewPassword(e.target.value);
        setNewPasswordError(validatePassword(e.target.value));
    };


    const handleResetPassword = async () => {
        
        if (newPasswordError) {
            setError(newPasswordError);
            return;
        }
        setError(null);
        setSuccess(null);
        setLoading(true);

        try {
            const response = await resetPassword(email, otp, newPassword);
            const message = response.message || '';

            // Kiểm tra message để xác định trạng thái
            if (message.includes('OTP hết hạn')) {
                setError('OTP đã hết hạn. Vui lòng yêu cầu OTP mới.');
            } else if (message.includes('OTP không chính xác')) {
                setError('OTP không chính xác. Vui lòng kiểm tra lại.');
            } else if (message.includes('Đặt lại mật khẩu thành công')) {
                setSuccess('Đặt lại mật khẩu thành công!');
                resetForm();
                setTimeout(() => {
                    navigation('/login');
                }, 3000);
            } else {
                setError('Đặt lại mật khẩu thất bại. Vui lòng thử lại.');
            }
        } catch (error: any) {
            console.error('Error resetting password:', error);
            const message = error.response?.data?.message || 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.';

            if (message.includes('OTP hết hạn')) {
                setError('OTP đã hết hạn. Vui lòng yêu cầu OTP mới.');
            } else if (message.includes('OTP không chính xác')) {
                setError('OTP không chính xác. Vui lòng kiểm tra lại.');
            } else {
                setError(message);
            }
        } finally {
            setLoading(false);
        }
    };



    const resetForm = () => {
        setStep(1);
        setEmail('');
        setOtp('');
        setNewPassword('');
        setTimer(0);
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (step === 2 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setOtp('');
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 flex items-center justify-center">
            <div className="w-full max-w-md space-y-4">
                <button
                    type="button"
                    onClick={() => navigation(-1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Quay lại
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="w-full rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-7 shadow-sm space-y-4"
                >
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                            {step === 1 ? 'Quên mật khẩu' : 'Đặt lại mật khẩu'}
                        </h1>
                        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                            {step === 1
                                ? 'Nhập email đã đăng ký để nhận mã xác thực OTP'
                                : 'Nhập mã OTP và mật khẩu mới cho tài khoản của bạn'}
                        </p>
                    </div>

                    {error && <Alert severity="error">{error}</Alert>}
                    {success && <Alert severity="success">{success}</Alert>}

                    {step === 1 && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Email
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="admin@sparoyal.vn"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                                    disabled={loading}
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors"
                                onClick={handleSendOtp}
                                disabled={!email || loading}
                            >
                                {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                                        Mã OTP
                                    </label>
                                    <span className="text-xs font-mono font-medium text-rose-600 dark:text-rose-400">
                                        {timer > 0 ? formatTime(timer) : 'OTP đã hết hạn'}
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Nhập 6 số OTP"
                                    pattern="[0-9]{6}"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                    Mật khẩu mới
                                </label>
                                <div className="relative">
                                    <input
                                        placeholder="••••••••"
                                        type={showPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={handleNewPasswordChange}
                                        disabled={loading}
                                        className="w-full rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3.5 py-2.5 pr-10 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-3 flex items-center text-stone-400 hover:text-stone-600"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {newPasswordError && <p className="mt-1 text-xs text-rose-600">{newPasswordError}</p>}
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-[#1B4332] hover:bg-[#143326] py-2.5 text-sm font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors"
                                    onClick={handleResetPassword}
                                    disabled={!otp || !newPassword || timer === 0 || loading}
                                >
                                    {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
                                </button>

                                {timer === 0 && (
                                    <button
                                        type="submit"
                                        className="w-full rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/[0.07] py-2.5 text-sm font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] transition-colors"
                                        onClick={handleSendOtp}
                                        disabled={loading}
                                    >
                                        Gửi lại OTP
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default ForgotPassword;
