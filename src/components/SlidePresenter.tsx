'use client';

import React from 'react';
import { 
  ArrowRight, 
  Layers, 
  Cpu, 
  Settings, 
  TrendingUp, 
  BookOpen, 
  Coins, 
  Users, 
  Clock, 
  Zap, 
  GitCommit, 
  Award,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface SlidePresenterProps {
  currentSlide: number;
  totalSlides: number;
  onNext: () => void;
  onPrev: () => void;
}

export default function SlidePresenter({ currentSlide, totalSlides, onNext, onPrev }: SlidePresenterProps) {
  // Renders the visual representation of each slide (0 to 11)
  const renderSlideContent = () => {
    switch (currentSlide) {
      case 0:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl border border-indigo-500/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15),transparent_60%)] pointer-events-none" />
            <div className="flex items-center justify-center w-20 h-20 bg-indigo-500/10 rounded-full border border-indigo-500/30 mb-6 animate-pulse">
              <BookOpen className="w-10 h-10 text-indigo-400" />
            </div>
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300 bg-indigo-500/10 rounded-full border border-indigo-500/20 mb-3">
              Môn Học: MLN122 - FPT University
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 tracking-tight leading-tight max-w-2xl mb-4">
              LỚP HỌC ẢO KINH TẾ CHÍNH TRỊ MÁC - LÊNIN
            </h1>
            <p className="text-xl md:text-2xl font-bold text-slate-200 mb-6">
              Chuyên đề: Học thuyết Giá trị thặng dư
            </p>
            <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-700/50">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Giảng viên hướng dẫn ảo: <strong>Shizuku</strong></span>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">1</span>
                <h2 className="text-xl font-bold text-slate-100">Công thức chung của Tư bản</h2>
              </div>
              <p className="text-slate-400 text-sm mb-6">Mác chứng minh tiền chỉ biến thành tư bản khi nó được vận động theo công thức sinh lời đặc biệt:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* H - T - H */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all">
                  <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider block mb-2">Lưu thông Hàng hóa giản đơn</span>
                  <div className="flex items-center justify-center gap-3 py-4 text-2xl font-extrabold text-slate-200 bg-slate-950 rounded-lg border border-slate-800 mb-3">
                    <span>H</span> <ArrowRight className="w-5 h-5 text-slate-500" />
                    <span>T</span> <ArrowRight className="w-5 h-5 text-slate-500" />
                    <span>H</span>
                  </div>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>• Bắt đầu bằng <strong>Bán</strong> (H - T), kết thúc bằng <strong>Mua</strong> (T - H)</li>
                    <li>• Mục đích: Thu được <strong>Giá trị sử dụng</strong> để tiêu dùng</li>
                    <li>• Giới hạn: Có điểm dừng trong tiêu dùng</li>
                  </ul>
                </div>

                {/* T - H - T' */}
                <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-900/40 hover:border-indigo-800/40 transition-all">
                  <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider block mb-2">Lưu thông của Tư bản</span>
                  <div className="flex items-center justify-center gap-3 py-4 text-2xl font-extrabold text-indigo-300 bg-slate-950 rounded-lg border border-indigo-950 mb-3">
                    <span>T</span> <ArrowRight className="w-5 h-5 text-indigo-500" />
                    <span>H</span> <ArrowRight className="w-5 h-5 text-indigo-500" />
                    <span className="text-indigo-400">T'</span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p className="text-indigo-300 font-bold mb-1">Công thức: T' = T + ΔT (ΔT &gt; 0)</p>
                    <p>• Bắt đầu bằng <strong>Mua</strong> (T - H), kết thúc bằng <strong>Bán</strong> (H - T')</p>
                    <p>• Mục đích: Thu được <strong>Lượng giá trị tăng thêm (ΔT)</strong></p>
                    <p>• Giới hạn: Vận động vô hạn, không có điểm dừng</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-500 border-t border-slate-900 pt-3">
              *Ví dụ: Nông dân bán lúa mua quần áo (H-T-H) vs Doanh nghiệp bỏ 100M mua điện thoại bán thu 130M (T-H-T').
            </div>
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">2</span>
                <h2 className="text-xl font-bold text-slate-100">Hàng hóa Sức lao động</h2>
              </div>
              <p className="text-slate-400 text-sm mb-6">Phát hiện trung tâm của Mác: Sức lao động chỉ trở thành hàng hóa khi hội tụ đủ hai điều kiện lịch sử.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-bold text-slate-200">1. Tự do Thân thể</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Người lao động phải là người tự do, có quyền sở hữu năng lực lao động của mình và tự nguyện đem bán nó trong một thời hạn nhất định.
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-bold text-slate-200">2. Bị tước sạch Tư liệu SX</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Người lao động không có ruộng đất, máy móc, nguyên vật liệu. Họ buộc phải bán sức lao động để đổi lấy tiền mua sinh hoạt phí tồn tại.
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs text-slate-400">
              <strong className="text-indigo-400">Ví dụ thực tế:</strong> Lập trình viên mới ra trường không có máy chủ, không có vốn mở công ty phần mềm lớn, họ phải nộp hồ sơ xin việc và làm thuê tại các tập đoàn công nghệ lớn để nhận lương.
            </div>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">3</span>
                <h2 className="text-xl font-bold text-slate-100">Hai thuộc tính của Hàng hóa Sức lao động</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Giống như hàng hóa thông thường, nó có giá trị và giá trị sử dụng nhưng mang đặc tính xã hội sâu sắc.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-2">Giá trị sức lao động</span>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    Được đo bằng lượng thời gian lao động xã hội cần thiết để sản xuất ra các <strong>tư liệu sinh hoạt</strong> nuôi sống công nhân và gia đình họ.
                  </p>
                  <ul className="text-[11px] text-slate-400 space-y-1 border-t border-slate-800 pt-2">
                    <li>• Tiền ăn uống, mặc, nhà trọ sinh hoạt</li>
                    <li>• Chi phí chăm sóc sức khỏe, y tế, đi lại</li>
                    <li>• Chi phí đào tạo kỹ năng chuyên môn</li>
                    <li>• Chi phí nuôi con cái (tái sản xuất thế hệ tiếp)</li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-900/40">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-2">Giá trị sử dụng (Đặc biệt)</span>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    Là quá trình người lao động làm việc thực tế. Khi tiêu dùng sức lao động, nó tạo ra <strong>một giá trị mới lớn hơn</strong> giá trị của chính nó.
                  </p>
                  <div className="text-[11px] text-indigo-300 p-3 bg-slate-950 rounded-lg border border-indigo-900/50">
                    <strong className="block mb-1">Mấu chốt sinh m:</strong>
                    Sức lao động tạo giá trị mới &gt; Chi phí duy trì. Phần chênh lệch đó chính là nguồn gốc duy nhất sinh ra <strong>Giá trị thặng dư (m)</strong>.
                  </div>
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-900 pt-2">
              *Ví dụ: Nhu cầu duy trì sống 1 ngày cần 200k (ăn, mặc, phòng trọ), nhưng 1 ngày làm việc có thể tạo ra sản phẩm trị giá 500k.
            </div>
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">4</span>
                <h2 className="text-xl font-bold text-slate-100">Bản chất Giá trị Thặng dư (W = c + v + m)</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Công thức giáo trình chính thức về cơ cấu giá trị hàng hóa:</p>
              
              <div className="flex items-center justify-center py-4 bg-slate-900 rounded-xl border border-slate-800 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 mb-6">
                W = c + v + m
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="block text-indigo-400 font-bold text-lg">c</span>
                  <span className="text-xs text-slate-200">Tư bản Bất biến</span>
                  <span className="block text-[10px] text-slate-500 mt-1">Máy móc, nguyên liệu chuyển dịch giá trị</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="block text-indigo-400 font-bold text-lg">v</span>
                  <span className="text-xs text-slate-200">Tư bản Khả biến</span>
                  <span className="block text-[10px] text-slate-500 mt-1">Tiền lương trả công nhân làm thuê</span>
                </div>
                <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-900/50">
                  <span className="block text-pink-400 font-bold text-lg">m</span>
                  <span className="text-xs text-slate-200">Giá trị thặng dư</span>
                  <span className="block text-[10px] text-pink-300/50 mt-1">Lao động dôi ra bị chiếm đoạt</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <strong className="text-indigo-400">Ví dụ ngày lao động 8 giờ:</strong>
              <div className="flex gap-4 mt-2">
                <div className="flex-1 bg-slate-950 p-2 rounded border border-slate-800 text-center">
                  <span className="block font-bold text-indigo-300">4 Giờ đầu</span>
                  <span>Lao động tất yếu (Tạo ra lương v)</span>
                </div>
                <div className="flex-1 bg-indigo-950/20 p-2 rounded border border-indigo-900/30 text-center">
                  <span className="block font-bold text-pink-300">4 Giờ sau</span>
                  <span>Lao động thặng dư (Tạo ra m cho chủ)</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">5</span>
                <h2 className="text-xl font-bold text-slate-100">Tư bản Bất biến (c) và Tư bản Khả biến (v)</h2>
              </div>
              <p className="text-slate-400 text-sm mb-6">Mác chia tư bản thành hai bộ phận dựa trên vai trò khác nhau của chúng trong việc tạo ra giá trị mới:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-[10px] text-slate-400 font-bold">c</div>
                    <h3 className="text-sm font-bold text-slate-200">Tư bản Bất biến (Constant Capital)</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    Tư bản biến thành tư liệu sản xuất (máy móc, nhà xưởng, nguyên nhiên vật liệu).
                  </p>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400">
                    <span className="text-indigo-400 font-semibold">• Vai trò:</span> Điều kiện cần thiết. Giá trị chỉ chuyển dịch nguyên vẹn vào sản phẩm mà <strong>không thay đổi đại lượng</strong>.
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-900/40">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-900/40 flex items-center justify-center border border-indigo-800 text-[10px] text-indigo-300 font-bold">v</div>
                    <h3 className="text-sm font-bold text-slate-200">Tư bản Khả biến (Variable Capital)</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    Bộ phận tư bản biến thành sức lao động để trả lương cho công nhân.
                  </p>
                  <div className="bg-slate-950 p-3 rounded-lg border border-indigo-950 text-[11px] text-slate-300">
                    <span className="text-pink-400 font-semibold">• Vai trò:</span> Quyết định. Nhờ lao động sống, nó tái tạo giá trị mới lớn hơn bản thân nó, <strong>làm tăng lượng giá trị mới (v + m)</strong>.
                  </div>
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-900 pt-2">
              *Tư liệu sản xuất (c) như vải, chỉ, máy may chỉ bảo tồn giá trị; chỉ có sức lao động (v) mới tăng thêm giá trị sản phẩm.
            </div>
          </div>
        );

      case 6:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">6</span>
                <h2 className="text-xl font-bold text-slate-100">Bản chất của Tiền công (Wages)</h2>
              </div>
              <p className="text-slate-400 text-sm mb-6">Mác lột trần bản chất thật sự của tiền công dưới CNTB khác hoàn toàn với suy nghĩ thông thường:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-900 border border-red-950 text-slate-300">
                  <span className="text-xs text-red-400 font-bold uppercase tracking-wider block mb-2">Ảo tưởng thông thường</span>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    "Tiền công là giá trị của toàn bộ lao động mà người công nhân bỏ ra trong suốt ngày làm việc (ví dụ trả tiền cho cả 8 tiếng làm việc)."
                  </p>
                  <div className="mt-3 text-xs text-red-400/80 p-2 bg-red-950/20 rounded border border-red-900/25">
                    ✗ Che giấu sự bóc lột, làm tưởng là mua bán công bằng.
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-900/40 text-slate-300">
                  <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider block mb-2">Bản chất thực tế theo Mác</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "Tiền công chỉ là biểu hiện bằng tiền của giá trị sức lao động, tức là giá cả hàng hóa sức lao động chứ không phải giá trị toàn bộ ngày lao động."
                  </p>
                  <div className="mt-3 text-xs text-indigo-400 p-2 bg-slate-950 rounded border border-indigo-950">
                    ✓ Chỉ trả cho phần thời gian lao động tất yếu, phần thặng dư không công bị chiếm đoạt.
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs text-slate-400">
              <strong>Mác chỉ rõ:</strong> Tiền công tạo ra ảo tưởng rằng toàn bộ ngày lao động là lao động được trả công.
            </div>
          </div>
        );

      case 7:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">7</span>
                <h2 className="text-xl font-bold text-slate-100">Tuần hoàn & Chu chuyển của Tư bản</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Để sinh lời liên tục, tư bản phải liên tục lưu thông và trải qua các vòng tuần hoàn lặp đi lặp lại.</p>
              
              {/* Flow diagram */}
              <div className="flex flex-wrap items-center justify-center gap-2 p-4 bg-slate-900 rounded-xl border border-slate-800 mb-6 text-xs text-slate-300">
                <div className="px-2 py-1 bg-slate-950 rounded border border-slate-800 text-indigo-400 font-bold">T (Tiền)</div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <div className="px-2 py-1 bg-slate-950 rounded border border-slate-800">H (TLSX, SLD)</div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <div className="px-2 py-1 bg-indigo-950/40 rounded border border-indigo-900 text-pink-300 font-bold">SX (Sản xuất)</div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <div className="px-2 py-1 bg-slate-950 rounded border border-slate-800">H' (Hàng hóa mới)</div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <div className="px-2 py-1 bg-slate-950 rounded border border-slate-800 text-indigo-400 font-bold">T' (T + m)</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <h3 className="text-xs font-bold text-slate-200 mb-1">1. Ba giai đoạn tuần hoàn</h3>
                  <p className="text-[11px] text-slate-400">
                    - Lưu thông I (Mua TLSX, SLD)<br />
                    - Sản xuất (SX tạo ra sản phẩm mới H')<br />
                    - Lưu thông II (Bán H' lấy T')
                  </p>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <h3 className="text-xs font-bold text-slate-200 mb-1">2. Chu chuyển tư bản</h3>
                  <p className="text-[11px] text-slate-400">
                    Là tuần hoàn tư bản có tính chất định kỳ lặp lại.<br />
                    <strong>Công thức vòng chu chuyển: N = CH / ch</strong><br />
                    Tốc độ chu chuyển nhanh giúp tăng đáng kể m hàng năm.
                  </p>
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-900 pt-2">
              *Ví dụ: Vốn 1 tỷ quay được 12 vòng/năm (doanh nghiệp A) tạo ra m gấp đôi vốn quay 6 vòng/năm (doanh nghiệp B).
            </div>
          </div>
        );

      case 8:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">8</span>
                <h2 className="text-xl font-bold text-slate-100">Phương pháp sản xuất Giá trị Thặng dư Tuyệt đối</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Phương pháp bóc lột chủ yếu ở giai đoạn đầu của CNTB, dựa vào thời gian tuyệt đối.</p>
              
              <div className="p-5 bg-slate-900 rounded-xl border border-slate-800 mb-6">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Thời gian lao động tất yếu (không đổi)</span>
                  <span>Thời gian lao động thặng dư (kéo dài)</span>
                </div>
                
                {/* Visual Timeline Comparison */}
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-indigo-400 block mb-1">Ngày làm việc cũ (8 Giờ)</span>
                    <div className="h-6 w-full bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800 text-[10px] text-center font-bold text-slate-200">
                      <div className="bg-indigo-600/30 w-1/2 flex items-center justify-center border-r border-slate-800">Lao động tất yếu (4h)</div>
                      <div className="bg-pink-600/30 w-1/2 flex items-center justify-center">Lao động thặng dư (4h)</div>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-indigo-400 block mb-1">Ngày làm việc mới (10 Giờ)</span>
                    <div className="h-6 w-full bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800 text-[10px] text-center font-bold text-slate-200">
                      <div className="bg-indigo-600/30 w-[40%] flex items-center justify-center border-r border-slate-800">Lao động tất yếu (4h)</div>
                      <div className="bg-pink-600/60 w-[60%] flex items-center justify-center">Lao động thặng dư (6h) - Tăng thêm 2h</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-400 space-y-1">
                <p>• <strong>Cách thức:</strong> Kéo dài ngày lao động vượt quá thời gian lao động tất yếu.</p>
                <p>• <strong>Điều kiện:</strong> Thời gian lao động tất yếu không đổi.</p>
                <p>• <strong>Giới hạn:</strong> Bị giới hạn bởi thể chất người lao động và luật pháp xã hội.</p>
              </div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-900 pt-2">
              *Phương pháp này cũng có thể thực hiện thông qua việc tăng cường độ làm việc (ép công nhân tăng nhịp độ).
            </div>
          </div>
        );

      case 9:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">9</span>
                <h2 className="text-xl font-bold text-slate-100">Phương pháp sản xuất Giá trị Thặng dư Tương đối</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Phương pháp bóc lột tinh vi và phổ biến trong CNTB hiện đại dựa vào cải tiến công nghệ.</p>
              
              <div className="p-5 bg-slate-900 rounded-xl border border-slate-800 mb-6">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Thời gian tất yếu (rút ngắn)</span>
                  <span>Thời gian thặng dư (tự động kéo dài)</span>
                </div>
                
                {/* Visual Timeline Comparison */}
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-indigo-400 block mb-1">Ngày làm việc ban đầu (8 Giờ)</span>
                    <div className="h-6 w-full bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800 text-[10px] text-center font-bold text-slate-200">
                      <div className="bg-indigo-600/30 w-1/2 flex items-center justify-center border-r border-slate-800">Lao động tất yếu (4h)</div>
                      <div className="bg-pink-600/30 w-1/2 flex items-center justify-center">Lao động thặng dư (4h)</div>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-indigo-400 block mb-1">Tăng NSLĐ xã hội (Ngày làm việc vẫn 8 Giờ)</span>
                    <div className="h-6 w-full bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800 text-[10px] text-center font-bold text-slate-200">
                      <div className="bg-indigo-600/60 w-[37.5%] flex items-center justify-center border-r border-slate-800">Lao động tất yếu (3h)</div>
                      <div className="bg-pink-600/60 w-[62.5%] flex items-center justify-center">Lao động thặng dư (5h) - Tăng thêm 1h</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-400 space-y-1">
                <p>• <strong>Cách thức:</strong> Tăng năng suất lao động xã hội để giảm giá trị hàng sinh hoạt của công nhân.</p>
                <p>• <strong>Kết quả:</strong> Rút ngắn thời gian lao động tất yếu để kéo dài tương ứng thời gian lao động thặng dư.</p>
                <p>• <strong>Đặc điểm:</strong> Độ dài ngày lao động vẫn giữ nguyên không thay đổi.</p>
              </div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-900 pt-2">
              *Tăng năng suất lao động làm giảm giá trị của thức ăn, quần áo... dẫn đến hạ thấp giá trị sức lao động (tiền lương).
            </div>
          </div>
        );

      case 10:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">10</span>
                <h2 className="text-xl font-bold text-slate-100">Giá trị Thặng dư Siêu ngạch</h2>
              </div>
              <p className="text-slate-400 text-sm mb-6">Mác gọi giá trị thặng dư siêu ngạch là hình thức biến tướng của giá trị thặng dư tương đối, là động lực thúc đẩy phát triển công nghệ.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                  <h3 className="text-xs font-bold text-indigo-300 mb-2 uppercase">Bản chất</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Thu được do doanh nghiệp áp dụng công nghệ mới sớm nhất, có năng suất cá biệt cao hơn năng suất xã hội.
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    Từ đó làm cho <strong>giá trị cá biệt</strong> của sản phẩm thấp hơn <strong>giá trị xã hội</strong>, nhưng doanh nghiệp vẫn bán theo giá xã hội để thu chênh lệch.
                  </p>
                </div>
                <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-xl">
                  <h3 className="text-xs font-bold text-indigo-300 mb-2 uppercase">Ví dụ may mặc</h3>
                  <ul className="text-xs text-slate-400 space-y-2">
                    <li>• <strong>Nhà may thủ công (Xã hội):</strong><br />
                      Chi phí áo: 120.000đ. Bán: 150.000đ.
                    </li>
                    <li className="text-indigo-300 font-semibold">• <strong>Nhà may Robot (Cá biệt):</strong><br />
                      Chi phí áo: 80.000đ. Vẫn bán: 150.000đ.<br />
                      = Lãi siêu ngạch dôi ra 40.000đ/áo.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs text-slate-400">
              <strong>Động lực kỹ thuật:</strong> Khi các nhà máy khác bắt kịp công nghệ mới, giá trị thặng dư siêu ngạch sẽ biến mất và chuyển thành giá trị thặng dư tương đối của toàn xã hội.
            </div>
          </div>
        );

      case 11:
      default:
        return (
          <div className="flex flex-col justify-between h-full p-8 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm">12</span>
                <h2 className="text-xl font-bold text-slate-100">Tích lũy & Tổng kết công thức cốt lõi</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">Tích lũy tư bản là biến m thành tư bản mới. Giá trị thặng dư m biểu hiện thành Lợi nhuận (p), Lợi tức (z), Địa tô (g).</p>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="block text-indigo-400 font-semibold mb-1">Cơ cấu giá trị hàng hóa</span>
                  <div className="font-mono text-slate-200 bg-slate-950 p-2 rounded text-center border border-slate-800">
                    W = c + v + m
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="block text-indigo-400 font-semibold mb-1">Tỷ suất giá trị thặng dư</span>
                  <div className="font-mono text-slate-200 bg-slate-950 p-2 rounded text-center border border-slate-800">
                    m' = (m / v) x 100%
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="block text-indigo-400 font-semibold mb-1">Khối lượng giá trị thặng dư</span>
                  <div className="font-mono text-slate-200 bg-slate-950 p-2 rounded text-center border border-slate-800">
                    M = m' x V
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="block text-indigo-400 font-semibold mb-1">Tỷ suất lợi nhuận</span>
                  <div className="font-mono text-slate-200 bg-slate-950 p-2 rounded text-center border border-slate-800">
                    p' = p / (c + v) x 100%
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center bg-indigo-950/20 p-4 rounded-xl border border-indigo-950 text-xs text-slate-300 mt-4">
              <span>Đồng hành cùng giảng viên ảo Shizuku ôn tập tốt MLN122!</span>
              <Award className="w-5 h-5 text-amber-400 animate-bounce" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-[520px] justify-between">
      <div className="flex-1 overflow-hidden transition-all duration-300">
        {renderSlideContent()}
      </div>

      {/* Navigation Controller */}
      <div className="flex items-center justify-between mt-4 bg-slate-900/50 backdrop-blur px-6 py-3 rounded-xl border border-slate-800">
        <button
          onClick={onPrev}
          disabled={currentSlide === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <span className="text-xs font-medium text-slate-400">
          Slide <strong className="text-slate-200">{currentSlide + 1}</strong> / {totalSlides}
        </span>

        <button
          onClick={onNext}
          disabled={currentSlide === totalSlides - 1}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 border border-indigo-500 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <span>Tiếp theo</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
