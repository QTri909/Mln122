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
          <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-gradient-to-br from-primary-soft/30 via-white to-primary-soft/10 rounded-2xl border border-border shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,82,204,0.08),transparent_60%)] pointer-events-none" />
            <div className="flex items-center justify-center w-16 h-16 bg-primary-soft/50 rounded-full border border-primary/20 mb-4 animate-pulse">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary bg-primary-soft rounded-full border border-primary/10 mb-3">
              Môn Học: MLN122 - FPT University
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight leading-tight max-w-2xl mb-2">
              LỚP HỌC ẢO KINH TẾ CHÍNH TRỊ MÁC - LÊNIN
            </h1>
            <p className="text-lg md:text-xl font-bold text-primary mb-4">
              Chuyên đề: Học thuyết Giá trị thặng dư
            </p>
            <div className="flex items-center gap-2 text-muted text-xs bg-surface-muted px-4 py-2 rounded-xl border border-border">
              <Award className="w-4 h-4 text-warning" />
              <span>Giảng viên hướng dẫn ảo: <strong>Shizuku</strong></span>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm relative overflow-hidden">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">1</span>
                <h2 className="text-base font-bold text-foreground">Công thức chung của Tư bản</h2>
              </div>
              <p className="text-muted text-xs mb-4">Mác chứng minh tiền chỉ biến thành tư bản khi nó được vận động theo công thức sinh lời đặc biệt:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* H - T - H */}
                <div className="p-4 rounded-xl bg-surface-muted border border-border">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1">Lưu thông Hàng hóa giản đơn</span>
                  <div className="flex items-center justify-center gap-3 py-3 text-lg font-extrabold text-foreground bg-white rounded-lg border border-border mb-2">
                    <span>H</span> <ArrowRight className="w-4 h-4 text-muted" />
                    <span>T</span> <ArrowRight className="w-4 h-4 text-muted" />
                    <span>H</span>
                  </div>
                  <ul className="text-[11px] text-muted space-y-1">
                    <li>• Bắt đầu bằng <strong>Bán</strong> (H - T), kết thúc bằng <strong>Mua</strong> (T - H)</li>
                    <li>• Mục đích: Thu được <strong>Giá trị sử dụng</strong> để tiêu dùng</li>
                    <li>• Giới hạn: Có điểm dừng trong tiêu dùng</li>
                  </ul>
                </div>

                {/* T - H - T' */}
                <div className="p-4 rounded-xl bg-primary-soft/20 border border-primary/10">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1">Lưu thông của Tư bản</span>
                  <div className="flex items-center justify-center gap-3 py-3 text-lg font-extrabold text-primary bg-white rounded-lg border border-primary/20 mb-2">
                    <span>T</span> <ArrowRight className="w-4 h-4 text-primary" />
                    <span>H</span> <ArrowRight className="w-4 h-4 text-primary" />
                    <span className="text-primary-hover">T'</span>
                  </div>
                  <div className="text-[11px] text-muted space-y-1">
                    <p className="text-primary font-bold mb-0.5">T' = T + ΔT (ΔT &gt; 0)</p>
                    <p>• Bắt đầu bằng <strong>Mua</strong> (T - H), kết thúc bằng <strong>Bán</strong> (H - T')</p>
                    <p>• Mục đích: Thu được <strong>Giá trị tăng thêm (ΔT)</strong></p>
                    <p>• Giới hạn: Vận động vô hạn, không điểm dừng</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 text-[10px] text-muted border-t border-border pt-2">
              *Ví dụ: Nông dân bán lúa lấy tiền mua quần áo (H-T-H) vs Doanh nghiệp bỏ 100M mua điện thoại bán thu 130M (T-H-T').
            </div>
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">2</span>
                <h2 className="text-base font-bold text-foreground">Hàng hóa Sức lao động</h2>
              </div>
              <p className="text-muted text-xs mb-4">Phát hiện trung tâm của Mác: Sức lao động chỉ trở thành hàng hóa khi hội tụ đủ hai điều kiện lịch sử.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                <div className="p-4 rounded-xl bg-surface-muted border border-border">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Users className="w-4 h-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">1. Tự do Thân thể</h3>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Người lao động phải là người tự do, có quyền sở hữu năng lực lao động của mình và tự nguyện đem bán nó trong một thời hạn nhất định.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-surface-muted border border-border">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Layers className="w-4 h-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">2. Bị tước sạch Tư liệu SX</h3>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Người lao động không có ruộng đất, máy móc, nguyên vật liệu. Họ buộc phải bán sức lao động để đổi lấy tiền mua sinh hoạt phí tồn tại.
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-primary-soft/10 p-3 rounded-xl border border-primary/10 text-[10px] text-muted">
              <strong className="text-primary font-bold">Ví dụ thực tế:</strong> Lập trình viên mới ra trường không có máy chủ hay vốn lớn để mở công ty phần mềm, họ phải nộp hồ sơ xin việc để làm thuê tại tập đoàn để nhận lương.
            </div>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">3</span>
                <h2 className="text-base font-bold text-foreground">Hai thuộc tính của Hàng hóa Sức lao động</h2>
              </div>
              <p className="text-muted text-xs mb-3">Giống như hàng hóa thông thường, nó có giá trị và giá trị sử dụng nhưng mang đặc tính xã hội sâu sắc.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-surface-muted border border-border">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1.5">Giá trị sức lao động</span>
                  <p className="text-[11px] text-foreground leading-relaxed mb-2">
                    Được đo bằng lượng thời gian lao động xã hội cần thiết để sản xuất ra các <strong>tư liệu sinh hoạt</strong> nuôi sống công nhân và gia đình.
                  </p>
                  <ul className="text-[10px] text-muted space-y-1 border-t border-border pt-1.5">
                    <li>• Tiền ăn uống, mặc, nhà trọ sinh hoạt</li>
                    <li>• Chi phí chăm sóc sức khỏe, đi lại</li>
                    <li>• Chi phí đào tạo kỹ năng chuyên môn</li>
                    <li>• Chi phí nuôi con cái (tái sản xuất thế hệ tiếp)</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-primary-soft/20 border border-primary/10">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1.5">Giá trị sử dụng (Đặc biệt)</span>
                  <p className="text-[11px] text-foreground leading-relaxed mb-2">
                    Là quá trình người lao động làm việc. Khi tiêu dùng sức lao động, nó tạo ra <strong>một giá trị mới lớn hơn</strong> giá trị của chính nó.
                  </p>
                  <div className="text-[10px] text-primary p-2 bg-white rounded-lg border border-primary/20">
                    <strong className="block mb-0.5">Mấu chốt sinh m:</strong>
                    Sức lao động tạo giá trị mới &gt; Chi phí duy trì. Phần chênh lệch đó chính là nguồn gốc sinh ra <strong>Giá trị thặng dư (m)</strong>.
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-muted border-t border-border pt-2">
              *Ví dụ: Nhu cầu duy trì sống 1 ngày cần 200k (ăn, mặc, phòng trọ), nhưng 1 ngày làm việc có thể tạo ra sản phẩm trị giá 500k.
            </div>
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">4</span>
                <h2 className="text-base font-bold text-foreground">1. Khái niệm Giá trị Thặng dư (G = c + v + m)</h2>
              </div>
              <p className="text-muted text-xs mb-3">Công thức cơ cấu giá trị hàng hóa trong nền sản xuất tư bản chủ nghĩa:</p>
              
              <div className="flex items-center justify-center py-2.5 bg-surface-muted rounded-xl border border-border text-xl font-extrabold text-primary mb-4 font-mono">
                G = c + v + m
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-2.5 rounded-lg bg-surface-muted border border-border">
                  <span className="block text-primary font-bold text-sm">c</span>
                  <span className="text-[10px] font-bold text-foreground block">Tư bản bất biến</span>
                  <span className="block text-[9px] text-muted mt-0.5 leading-snug">Giá trị của tư liệu sản xuất (máy móc, nguyên liệu)</span>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-muted border border-border">
                  <span className="block text-primary font-bold text-sm">v</span>
                  <span className="text-[10px] font-bold text-foreground block">Tư bản khả biến</span>
                  <span className="block text-[9px] text-muted mt-0.5 leading-snug">Giá trị sức lao động (tiền lương trả công nhân)</span>
                </div>
                <div className="p-2.5 rounded-lg bg-primary-soft border border-primary/20">
                  <span className="block text-primary font-bold text-sm">m</span>
                  <span className="text-[10px] font-bold text-primary block">Giá trị thặng dư</span>
                  <span className="block text-[9px] text-primary/70 mt-0.5 leading-snug">Giá trị mới do công nhân tạo ra vượt quá giá trị sức lao động</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface-muted border border-border text-[10px] text-foreground">
              <strong className="text-primary font-bold">m là bộ phận giá trị dôi ra ngoài giá trị sức lao động do công nhân làm thuê tạo ra, thuộc về nhà tư bản.</strong>
              <div className="flex gap-3 mt-1.5">
                <div className="flex-1 bg-white p-1.5 rounded border border-border text-center">
                  <span className="block font-bold text-primary">Lao động tất yếu</span>
                  <span className="text-[9px] text-muted">Tái tạo giá trị sức lao động (v)</span>
                </div>
                <div className="flex-1 bg-primary-soft/30 p-1.5 rounded border border-primary/10 text-center">
                  <span className="block font-bold text-primary">Lao động thặng dư</span>
                  <span className="text-[9px] text-primary/80">Tạo ra giá trị thặng dư (m)</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">5</span>
                <h2 className="text-base font-bold text-foreground">Tư bản Bất biến (c) và Tư bản Khả biến (v)</h2>
              </div>
              <p className="text-muted text-xs mb-4">Mác chia tư bản thành hai bộ phận dựa trên vai trò khác nhau của chúng trong việc tạo ra giá trị mới:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-surface-muted border border-border">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-5 h-5 rounded-full bg-primary-soft flex items-center justify-center border border-primary/10 text-[9px] text-primary font-bold">c</div>
                    <h3 className="text-xs font-bold text-foreground">Tư bản Bất biến (Constant Capital)</h3>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed mb-2">
                    Tư bản biến thành tư liệu sản xuất (máy móc, nhà xưởng, nguyên vật liệu).
                  </p>
                  <div className="bg-white p-2 rounded-lg border border-border text-[10px] text-muted">
                    <span className="text-primary font-semibold">• Vai trò:</span> Điều kiện cần thiết. Giá trị chuyển dịch nguyên vẹn vào sản phẩm mà <strong>không thay đổi đại lượng</strong>.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-primary-soft/20 border border-primary/10">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[9px] text-white font-bold">v</div>
                    <h3 className="text-xs font-bold text-foreground">Tư bản Khả biến (Variable Capital)</h3>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed mb-2">
                    Bộ phận tư bản biến thành sức lao động để trả lương cho công nhân.
                  </p>
                  <div className="bg-white p-2 rounded-lg border border-primary/10 text-[10px] text-muted">
                    <span className="text-primary font-semibold">• Vai trò:</span> Quyết định. Lao động sống tạo ra giá trị mới lớn hơn bản thân nó, <strong>làm tăng lượng giá trị mới (v + m)</strong>.
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-muted border-t border-border pt-2">
              *Tư liệu sản xuất (c) như vải, chỉ, máy may chỉ bảo tồn giá trị; chỉ có sức lao động (v) mới tăng thêm giá trị sản phẩm.
            </div>
          </div>
        );

      case 6:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">6</span>
                <h2 className="text-base font-bold text-foreground">Bản chất của Tiền công (Wages)</h2>
              </div>
              <p className="text-muted text-xs mb-4">Mác lột trần bản chất thật sự của tiền công dưới CNTB khác hoàn toàn với suy nghĩ thông thường:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-surface-muted border border-accent-m/25 text-foreground">
                  <span className="text-[10px] text-accent-m font-bold uppercase tracking-wider block mb-1">Ảo tưởng thông thường</span>
                  <p className="text-[11px] text-muted leading-relaxed">
                    "Tiền công là giá trị của toàn bộ lao động mà người công nhân bỏ ra trong suốt ngày làm việc (ví dụ trả tiền cho cả 8 tiếng làm việc)."
                  </p>
                  <div className="mt-2 text-[10px] text-accent-m p-1.5 bg-accent-m/5 rounded border border-accent-m/10">
                    ✗ Che giấu sự bóc lột, lầm tưởng là mua bán công bằng.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-primary-soft/20 border border-primary/10 text-foreground">
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider block mb-1">Bản chất thực tế theo Mác</span>
                  <p className="text-[11px] text-muted leading-relaxed">
                    "Tiền công chỉ là biểu hiện bằng tiền của giá trị sức lao động, tức là giá cả hàng hóa sức lao động chứ không phải giá trị toàn bộ ngày lao động."
                  </p>
                  <div className="mt-2 text-[10px] text-primary p-1.5 bg-white rounded border border-primary/20">
                    ✓ Chỉ trả cho phần thời gian lao động tất yếu, phần thặng dư bị chiếm đoạt.
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-primary-soft/10 p-3 rounded-xl border border-primary/10 text-[10px] text-muted">
              <strong>Mác chỉ rõ:</strong> Tiền công tạo ra ảo tưởng rằng toàn bộ ngày lao động là lao động được trả công.
            </div>
          </div>
        );

      case 7:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">7</span>
                <h2 className="text-base font-bold text-foreground">Tuần hoàn & Chu chuyển của Tư bản</h2>
              </div>
              <p className="text-muted text-xs mb-3">Để sinh lời liên tục, tư bản phải liên tục lưu thông và trải qua các vòng tuần hoàn lặp đi lặp lại.</p>
              
              {/* Flow diagram */}
              <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-surface-muted rounded-xl border border-border mb-4 text-xs text-foreground font-semibold">
                <div className="px-2 py-0.5 bg-white rounded border border-border text-primary font-bold font-mono">T</div>
                <ArrowRight className="w-3.5 h-3.5 text-muted" />
                <div className="px-2 py-0.5 bg-white rounded border border-border font-mono">H (TLSX, SLD)</div>
                <ArrowRight className="w-3.5 h-3.5 text-muted" />
                <div className="px-2 py-0.5 bg-primary-soft rounded border border-primary/20 text-primary font-bold font-mono">SX</div>
                <ArrowRight className="w-3.5 h-3.5 text-muted" />
                <div className="px-2 py-0.5 bg-white rounded border border-border font-mono">H'</div>
                <ArrowRight className="w-3.5 h-3.5 text-muted" />
                <div className="px-2 py-0.5 bg-white rounded border border-border text-primary font-bold font-mono">T' (T + m)</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-surface-muted rounded-lg border border-border">
                  <h3 className="text-xs font-bold text-foreground mb-0.5">1. Ba giai đoạn tuần hoàn</h3>
                  <p className="text-[10px] text-muted leading-relaxed">
                    - Lưu thông I (Mua TLSX, SLD)<br />
                    - Sản xuất (SX tạo ra sản phẩm mới H')<br />
                    - Lưu thông II (Bán H' lấy T')
                  </p>
                </div>
                <div className="p-3 bg-surface-muted rounded-lg border border-border">
                  <h3 className="text-xs font-bold text-foreground mb-0.5">2. Chu chuyển tư bản</h3>
                  <p className="text-[10px] text-muted leading-relaxed">
                    Là tuần hoàn tư bản có tính chất định kỳ lặp lại.<br />
                    <strong>Vòng chu chuyển: N = CH / ch</strong><br />
                    Tốc độ chu chuyển nhanh giúp tăng đáng kể m hàng năm.
                  </p>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-muted border-t border-border pt-2">
              *Ví dụ: Vốn 1 tỷ quay được 12 vòng/năm (doanh nghiệp A) tạo ra m gấp đôi vốn quay 6 vòng/năm (doanh nghiệp B).
            </div>
          </div>
        );

      case 8:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">8</span>
                <h2 className="text-base font-bold text-foreground">Phương pháp sản xuất Giá trị Thặng dư Tuyệt đối</h2>
              </div>
              <p className="text-muted text-xs mb-3">Phương pháp bóc lột chủ yếu ở giai đoạn đầu của CNTB, dựa vào thời gian tuyệt đối.</p>
              
              <div className="p-4 bg-surface-muted rounded-xl border border-border mb-4">
                <div className="flex justify-between text-[10px] text-muted mb-1">
                  <span>Thời gian lao động tất yếu (không đổi)</span>
                  <span>Thời gian lao động thặng dư (kéo dài)</span>
                </div>
                
                {/* Visual Timeline Comparison */}
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] text-primary font-bold block mb-0.5">Ngày làm việc cũ (8 Giờ)</span>
                    <div className="h-5 w-full bg-white rounded overflow-hidden flex border border-border text-[9px] text-center font-bold">
                      <div className="bg-primary-soft w-1/2 flex items-center justify-center border-r border-border text-primary">Lao động tất yếu (4h)</div>
                      <div className="bg-primary-soft/30 w-1/2 flex items-center justify-center text-primary/80">Lao động thặng dư (4h)</div>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-primary font-bold block mb-0.5">Ngày làm việc mới (10 Giờ)</span>
                    <div className="h-5 w-full bg-white rounded overflow-hidden flex border border-border text-[9px] text-center font-bold">
                      <div className="bg-primary-soft w-[40%] flex items-center justify-center border-r border-border text-primary">Lao động tất yếu (4h)</div>
                      <div className="bg-primary-soft/75 w-[60%] flex items-center justify-center text-primary">Lao động thặng dư (6h) - Tăng thêm 2h</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-muted space-y-0.5">
                <p>• <strong>Cách thức:</strong> Kéo dài ngày lao động vượt quá thời gian lao động tất yếu.</p>
                <p>• <strong>Điều kiện:</strong> Thời gian lao động tất yếu không đổi.</p>
                <p>• <strong>Giới hạn:</strong> Giới hạn bởi thể chất người lao động và luật pháp.</p>
              </div>
            </div>
            <div className="text-[10px] text-muted border-t border-border pt-2">
              *Phương pháp này cũng có thể thực hiện thông qua việc tăng cường độ làm việc (ép công nhân tăng nhịp độ).
            </div>
          </div>
        );

      case 9:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">9</span>
                <h2 className="text-base font-bold text-foreground">Phương pháp sản xuất Giá trị Thặng dư Tương đối</h2>
              </div>
              <p className="text-muted text-xs mb-3">Phương pháp bóc lột tinh vi và phổ biến trong CNTB hiện đại dựa vào cải tiến công nghệ.</p>
              
              <div className="p-4 bg-surface-muted rounded-xl border border-border mb-4">
                <div className="flex justify-between text-[10px] text-muted mb-1">
                  <span>Thời gian tất yếu (rút ngắn)</span>
                  <span>Thời gian thặng dư (tự động kéo dài)</span>
                </div>
                
                {/* Visual Timeline Comparison */}
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] text-primary font-bold block mb-0.5">Ngày làm việc ban đầu (8 Giờ)</span>
                    <div className="h-5 w-full bg-white rounded overflow-hidden flex border border-border text-[9px] text-center font-bold">
                      <div className="bg-primary-soft w-1/2 flex items-center justify-center border-r border-border text-primary">Lao động tất yếu (4h)</div>
                      <div className="bg-primary-soft/30 w-1/2 flex items-center justify-center text-primary/80">Lao động thặng dư (4h)</div>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-primary font-bold block mb-0.5">Tăng NSLĐ xã hội (Ngày vẫn 8 Giờ)</span>
                    <div className="h-5 w-full bg-white rounded overflow-hidden flex border border-border text-[9px] text-center font-bold">
                      <div className="bg-primary-soft w-[37.5%] flex items-center justify-center border-r border-border text-primary">Lao động tất yếu (3h)</div>
                      <div className="bg-primary-soft/75 w-[62.5%] flex items-center justify-center text-primary">Lao động thặng dư (5h) - Tăng thêm 1h</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-muted space-y-0.5">
                <p>• <strong>Cách thức:</strong> Tăng năng suất lao động xã hội để giảm giá trị hàng sinh hoạt của công nhân.</p>
                <p>• <strong>Kết quả:</strong> Rút ngắn thời gian tất yếu để kéo dài tương ứng thời gian thặng dư.</p>
                <p>• <strong>Đặc điểm:</strong> Độ dài ngày lao động vẫn giữ nguyên không thay đổi.</p>
              </div>
            </div>
            <div className="text-[10px] text-muted border-t border-border pt-2">
              *Tăng năng suất lao động làm giảm giá trị của thức ăn, quần áo... dẫn đến hạ thấp giá trị sức lao động (tiền lương).
            </div>
          </div>
        );

      case 10:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">10</span>
                <h2 className="text-base font-bold text-foreground">Giá trị Thặng dư Siêu ngạch</h2>
              </div>
              <p className="text-muted text-xs mb-4">Mác gọi giá trị thặng dư siêu ngạch là hình thức biến tướng của giá trị thặng dư tương đối, là động lực thúc đẩy phát triển công nghệ.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-surface-muted rounded-xl border border-border">
                  <h3 className="text-xs font-bold text-primary mb-1 uppercase">Bản chất</h3>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Thu được do doanh nghiệp áp dụng công nghệ mới sớm nhất, có năng suất cá biệt cao hơn năng suất xã hội.
                  </p>
                  <p className="text-[11px] text-muted leading-relaxed mt-1.5">
                    Từ đó làm cho <strong>giá trị cá biệt</strong> thấp hơn <strong>giá trị xã hội</strong>, nhưng doanh nghiệp vẫn bán theo giá xã hội để thu chênh lệch.
                  </p>
                </div>
                <div className="p-4 bg-primary-soft/20 border border-primary/10 rounded-xl">
                  <h3 className="text-xs font-bold text-primary mb-1 uppercase">Ví dụ may mặc</h3>
                  <ul className="text-[11px] text-muted space-y-1.5">
                    <li>• <strong>Nhà may thủ công (Xã hội):</strong><br />
                      Chi phí: 120.000đ. Bán: 150.000đ.
                    </li>
                    <li className="text-primary font-semibold">• <strong>Nhà may Robot (Cá biệt):</strong><br />
                      Chi phí: 80.000đ. Vẫn bán: 150.000đ.<br />
                      = Lãi siêu ngạch dôi ra 40.000đ/áo.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="bg-primary-soft/10 p-3 rounded-xl border border-primary/10 text-[10px] text-muted">
              <strong>Động lực kỹ thuật:</strong> Khi các nhà máy khác bắt kịp công nghệ mới, giá trị thặng dư siêu ngạch sẽ biến mất và chuyển thành giá trị thặng dư tương đối của toàn xã hội.
            </div>
          </div>
        );

      case 11:
      default:
        return (
          <div className="flex flex-col justify-between h-full p-6 bg-white rounded-2xl border border-border shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-soft text-primary font-bold text-xs border border-primary/10">11</span>
                <h2 className="text-base font-bold text-foreground">Tích lũy & Tổng kết công thức cốt lõi</h2>
              </div>
              <p className="text-muted text-xs mb-3">Tích lũy tư bản là biến m thành tư bản mới. Giá trị thặng dư m biểu hiện thành Lợi nhuận (p), Lợi tức (z), Địa tô (g).</p>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-surface-muted rounded-lg border border-border">
                  <span className="block text-primary font-semibold mb-0.5">Cơ cấu giá trị hàng hóa</span>
                  <div className="font-mono text-foreground bg-white p-1.5 rounded text-center border border-border">
                    W = c + v + m
                  </div>
                </div>

                <div className="p-2.5 bg-surface-muted rounded-lg border border-border">
                  <span className="block text-primary font-semibold mb-0.5">Tỷ suất giá trị thặng dư</span>
                  <div className="font-mono text-foreground bg-white p-1.5 rounded text-center border border-border">
                    m' = (m / v) x 100%
                  </div>
                </div>

                <div className="p-2.5 bg-surface-muted rounded-lg border border-border">
                  <span className="block text-primary font-semibold mb-0.5">Khối lượng giá trị thặng dư</span>
                  <div className="font-mono text-foreground bg-white p-1.5 rounded text-center border border-border">
                    M = m' x V
                  </div>
                </div>

                <div className="p-2.5 bg-surface-muted rounded-lg border border-border">
                  <span className="block text-primary font-semibold mb-0.5">Tỷ suất lợi nhuận</span>
                  <div className="font-mono text-foreground bg-white p-1.5 rounded text-center border border-border">
                    p' = p / (c + v) x 100%
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center bg-primary-soft/30 p-3 rounded-xl border border-primary/10 text-xs text-primary mt-2">
              <span>Đồng hành cùng giảng viên ảo Shizuku ôn tập tốt MLN122!</span>
              <Award className="w-5 h-5 text-warning animate-bounce" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="flex-1 overflow-hidden transition-all duration-300">
        {renderSlideContent()}
      </div>

      {/* Navigation Controller */}
      <div className="flex items-center justify-between mt-3 bg-surface-muted px-6 py-2 rounded-xl border border-border shrink-0">
        <button
          onClick={onPrev}
          disabled={currentSlide === 0}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-border text-muted hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <span className="text-xs font-medium text-muted">
          Slide <strong className="text-foreground">{currentSlide + 1}</strong> / {totalSlides}
        </span>

        <button
          onClick={onNext}
          disabled={currentSlide === totalSlides - 1}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary border border-primary/10 text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <span>Tiếp theo</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
