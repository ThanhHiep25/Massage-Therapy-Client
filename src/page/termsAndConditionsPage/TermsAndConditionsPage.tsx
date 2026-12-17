import {
  CalendarIcon,
  Check,
  ChevronLeft,
  CreditCardIcon,
  HomeIcon,
  MailIcon,
  PhoneIcon,
  ShieldAlert,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

const TermsAndConditionsPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const sectionTitleClass =
    "text-lg font-semibold text-[#1B4332] dark:text-[#C5A059] mb-3 flex items-center gap-2";

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Quay lại
        </button>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-6 sm:p-10 shadow-sm space-y-8">
          <div className="border-b border-stone-200/80 dark:border-stone-800 pb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332]/10 text-[#1B4332] dark:bg-[#C5A059]/15 dark:text-[#C5A059]">
              <ShieldCheckIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                Chính sách và Điều khoản
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Quy định đặt lịch, thanh toán và bảo mật thông tin tại Spa Royal
              </p>
            </div>
          </div>

          <section>
            <h2 className={sectionTitleClass}>
              <CalendarIcon className="h-5 w-5" />
              Chính sách đặt lịch
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              <li>Đặt lịch dễ dàng qua website, ứng dụng di động, điện thoại hoặc trực tiếp tại spa.</li>
              <li>Vui lòng cung cấp thông tin cá nhân chính xác và lựa chọn dịch vụ mong muốn.</li>
              <li>Thời gian đặt lịch linh hoạt, tối thiểu trước 30 phút và tối đa 30 ngày.</li>
              <li>Xác nhận đặt lịch sẽ được gửi nhanh chóng qua email hoặc tin nhắn SMS.</li>
            </ul>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <ShieldAlert className="h-5 w-5" />
              Chính sách hủy lịch
            </h2>
            <div className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed space-y-2">
              <p>Chúng tôi hiểu rằng đôi khi bạn cần thay đổi kế hoạch. Vui lòng lưu ý:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Hủy lịch miễn phí trước 12 tiếng so với giờ hẹn.</li>
                <li>Hủy lịch trong vòng 12 tiếng sẽ áp dụng phí hủy là 30% giá trị dịch vụ.</li>
                <li>Khách hàng không đến (no-show) sẽ bị tính phí 100% giá trị dịch vụ.</li>
              </ul>
              <p>Để hủy lịch, vui lòng liên hệ với chúng tôi qua điện thoại hoặc email càng sớm càng tốt.</p>
            </div>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <CreditCardIcon className="h-5 w-5" />
              Chính sách thanh toán
            </h2>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              Chúng tôi chấp nhận đa dạng hình thức thanh toán để thuận tiện cho bạn: tiền mặt, các loại thẻ tín dụng (Visa, Mastercard, American Express), và chuyển khoản ngân hàng. Thanh toán sẽ được thực hiện sau khi bạn đã hoàn toàn hài lòng với dịch vụ của chúng tôi. Hóa đơn điện tử hoặc hóa đơn giấy sẽ được cung cấp theo yêu cầu.
            </p>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <UserIcon className="h-5 w-5" />
              Chính sách bảo mật thông tin
            </h2>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              Sự riêng tư của bạn là ưu tiên hàng đầu của chúng tôi. Mọi thông tin cá nhân bạn cung cấp sẽ được bảo mật tuyệt đối và chỉ được sử dụng cho mục đích nâng cao chất lượng dịch vụ và liên lạc với bạn. Chúng tôi cam kết không tiết lộ thông tin của bạn cho bất kỳ bên thứ ba nào ngoại trừ khi có yêu cầu pháp lý. Dữ liệu thanh toán của bạn được mã hóa an toàn.
            </p>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <UserIcon className="h-5 w-5" />
              Quyền và nghĩa vụ của khách hàng
            </h2>
            <div className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed space-y-3">
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-stone-100 mb-1.5">Quyền của bạn:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Được trải nghiệm dịch vụ massage và chăm sóc sức khỏe chất lượng cao.</li>
                  <li>Được tư vấn tận tình về các liệu trình và sản phẩm phù hợp.</li>
                  <li>Được phản hồi và khiếu nại về dịch vụ nếu có bất kỳ điều gì không hài lòng.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-stone-100 mb-1.5">Nghĩa vụ của bạn:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Cung cấp thông tin sức khỏe đầy đủ và chính xác (nếu được yêu cầu).</li>
                  <li>Tuân thủ lịch hẹn và thông báo trước nếu có thay đổi.</li>
                  <li>Thanh toán đầy đủ và đúng hạn các chi phí dịch vụ.</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <HomeIcon className="h-5 w-5" />
              Quyền và nghĩa vụ của spa
            </h2>
            <div className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed space-y-3">
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-stone-100 mb-1.5">Quyền của chúng tôi:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Từ chối phục vụ khách hàng có hành vi không phù hợp hoặc gây ảnh hưởng đến người khác.</li>
                  <li>Yêu cầu khách hàng thanh toán theo đúng bảng giá và chính sách.</li>
                  <li>Điều chỉnh lịch hẹn trong trường hợp cần thiết và thông báo trước cho khách hàng.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-stone-100 mb-1.5">Nghĩa vụ của chúng tôi:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Cung cấp dịch vụ chuyên nghiệp, an toàn và hiệu quả.</li>
                  <li>Đảm bảo vệ sinh và không gian thư giãn tại spa.</li>
                  <li>Giải quyết mọi thắc mắc và khiếu nại của khách hàng một cách công bằng và nhanh chóng.</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={sectionTitleClass}>
              <ShieldAlert className="h-5 w-5" />
              Thay đổi và cập nhật
            </h2>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              Chúng tôi có quyền cập nhật và điều chỉnh các chính sách và điều khoản này theo thời gian để phù hợp với tình hình hoạt động và quy định pháp luật. Mọi thay đổi sẽ được thông báo trên trang web và/hoặc qua email (nếu bạn đã đăng ký nhận thông tin). Việc bạn tiếp tục sử dụng dịch vụ sau khi các thay đổi có hiệu lực đồng nghĩa với việc bạn chấp nhận các điều khoản đã được cập nhật.
            </p>
          </section>

          <section className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-5">
            <h2 className={sectionTitleClass}>
              <Check className="h-5 w-5" />
              Liên hệ hỗ trợ
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mb-4">
              Nếu bạn có bất kỳ câu hỏi hoặc cần hỗ trợ liên quan đến chính sách và điều khoản, vui lòng liên hệ:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p className="flex items-center gap-2 text-stone-700 dark:text-stone-200">
                <PhoneIcon className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
                <span>Điện thoại:</span>
                <span className="font-mono font-semibold">0987654321</span>
              </p>
              <p className="flex items-center gap-2 text-stone-700 dark:text-stone-200">
                <MailIcon className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
                <span>Email:</span>
                <span className="font-semibold">contact.jaloo.1@gmail.com</span>
              </p>
              <p className="flex items-center gap-2 sm:col-span-2 text-stone-700 dark:text-stone-200">
                <HomeIcon className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059] shrink-0" />
                <span>Địa chỉ:</span>
                <span className="font-semibold">123 Đường Spa, Quận Relax, Thành phố Chill</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditionsPage;
