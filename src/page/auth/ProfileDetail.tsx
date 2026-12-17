import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../hooks/AuthContext";
import { Snackbar, TextField } from "@mui/material";
import { ChevronLeft, Copy, FileText, Mail, MapPin, Phone, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProfileDetail: React.FC = () => {
  const { login, user } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [userData, setUserData] = useState(user);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  const handleCancel = () => {
    setEditMode(false);
    setUserData(user);
  };

  const handleSave = () => {
    if (userData) {
      login(userData);
    }
    setEditMode(false);
    localStorage.setItem("user", JSON.stringify(userData));
    setSnackbar({ open: true, message: 'Đã lưu thông tin!' });
  };

  const handleCopy = () => {
    const textToCopy = `${userData?.name}\n${userData?.email}\n${userData?.phone}\n${userData?.address}`;
    navigator.clipboard.writeText(textToCopy);
    setSnackbar({ open: true, message: 'Đã sao chép thông tin!' });
  };

  const handleShare = () => {
    try {
      const dataToShare = {
        idUser: userData?.id || '',
        imageUrl: userData?.imageUrl || '',
        name: userData?.name || '',
        email: userData?.email || '',
        phone: userData?.phone || '',
        address: userData?.address || '',
        description: userData?.description || '',
      };

      const encodedData = btoa(unescape(encodeURIComponent(JSON.stringify(dataToShare))));
      const shareLink = `${window.location.origin}/profile?data=${encodedData}`;

      navigator.clipboard.writeText(shareLink).then(() => {
        setSnackbar({ open: true, message: 'Đã sao chép link chia sẻ!' });
      }).catch(() => {
        setSnackbar({ open: true, message: 'Không thể sao chép link!' });
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Không xác định';
      setSnackbar({ open: true, message: `Lỗi: ${errorMessage}` });
    }
  };

  useEffect(() => {
    const encodedData = params.get('data');
    if (encodedData) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(escape(atob(encodedData))));
        setUserData(decodedData);
      } catch {
        setSnackbar({ open: true, message: 'Link chia sẻ không hợp lệ!' });
      }
    }
  }, [params]);

  useEffect(() => {
    if (!user) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        login(JSON.parse(storedUser));
      }
    } else {
      setUserData(user);
    }
  }, [user, login]);

  const displayName = userData?.name || params.get('name') || 'Người dùng';
  const displayEmail = userData?.email || params.get('email') || '—';
  const displayPhone = userData?.phone || params.get('phone') || '—';
  const displayAddress = userData?.address || params.get('address') || '—';
  const displayAvatar = userData?.imageUrl || params.get('imageUrl') || '';

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl space-y-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Quay lại
        </button>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6">
            <div className="flex items-center gap-4">
              <img
                src={displayAvatar}
                alt={displayName}
                className="h-20 w-20 rounded-full object-cover border-2 border-[#1B4332]/20 dark:border-[#C5A059]/30 bg-stone-100"
              />
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                  {displayName}
                </h1>
                <p className="mt-1 text-xs font-medium text-[#1B4332] dark:text-[#C5A059] uppercase tracking-wider">
                  {userData?.roles === 'admin' ? 'Quản trị viên' : 'Nhân viên Spa'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
                Sao chép
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-3 py-2 text-xs font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
                Chia sẻ
              </button>
            </div>
          </div>

          {editMode ? (
            <div className="mt-6 space-y-3">
              <TextField
                label="Tên"
                name="name"
                value={userData?.name || ''}
                onChange={(e) => setUserData((prev) => (prev ? { ...prev, name: e.target.value } : prev))}
                fullWidth
                size="small"
              />
              <TextField
                label="Email"
                name="email"
                value={userData?.email || ''}
                onChange={(e) => setUserData((prev) => (prev ? { ...prev, email: e.target.value } : prev))}
                fullWidth
                size="small"
              />
              <TextField
                label="Số điện thoại"
                name="phone"
                value={userData?.phone || ''}
                onChange={(e) => setUserData((prev) => (prev ? { ...prev, phone: e.target.value } : prev))}
                fullWidth
                size="small"
              />
              <TextField
                label="Địa chỉ"
                name="address"
                value={userData?.address || ''}
                onChange={(e) => setUserData((prev) => (prev ? { ...prev, address: e.target.value } : prev))}
                fullWidth
                size="small"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#143326] dark:bg-[#C5A059] dark:text-[#0F1412]"
                >
                  Lưu thay đổi
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-3">
                <Mail className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059] shrink-0" />
                <div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Email</p>
                  <p className="text-sm font-medium text-stone-800 dark:text-stone-100">{displayEmail}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-3">
                <Phone className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059] shrink-0" />
                <div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Số điện thoại</p>
                  <p className="text-sm font-mono font-medium text-stone-800 dark:text-stone-100">{displayPhone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-3">
                <MapPin className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059] shrink-0" />
                <div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Địa chỉ</p>
                  <p className="text-sm font-medium text-stone-800 dark:text-stone-100">{displayAddress}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 dark:border-stone-800 pt-5">
            <button
              type="button"
              onClick={() => navigate('/policy')}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Lưu ý & Điều khoản chính sách
            </button>
            {!editMode && (
              <button
                type="button"
                onClick={() => setEditMode(true)}
                className="rounded-lg bg-[#1B4332] hover:bg-[#143326] px-4 py-2 text-xs font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] transition-colors"
              >
                Chỉnh sửa hồ sơ
              </button>
            )}
          </div>
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      />
    </div>
  );
};

export default ProfileDetail;
