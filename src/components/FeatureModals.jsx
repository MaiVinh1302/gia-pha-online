import { useState } from 'react';
import { X, Lock, Globe, Download, Printer, FolderPlus, ShieldCheck, Edit3 } from 'lucide-react';
import { downloadPng, downloadSvg } from '../utils/exportUtils';

export function EditTreeModal({ tree, onClose, onSave }) {
  const [name, setName] = useState(tree.name || '');
  const [bannerTitle, setBannerTitle] = useState(
    tree.exportSettings?.title || (tree.name || '').toUpperCase()
  );
  const [branch, setBranch] = useState(tree.branch || '');
  const [description, setDescription] = useState(tree.description || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      branch: branch.trim(),
      description: description.trim(),
      bannerTitle: (bannerTitle || name).trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-amber-700" />
            Chỉnh sửa tiêu đề dòng họ
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Tên phả đồ <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Phả đồ họ Nguyễn chi Cả"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Tiêu đề hiển thị (Website &amp; Cuốn thư)
            </label>
            <input
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              placeholder="Ví dụ: PHẢ ĐỒ HỌ NGUYỄN CHI CẢ"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Chi nhánh / Quê quán</label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="Ví dụ: Chi Cả — Nghệ An"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Mô tả dòng họ</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ví dụ: Gia phả lưu truyền các thế hệ..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateTreeModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name: name.trim(), branch: branch.trim(), description: description.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-amber-700" />
            Tạo gia phả mới
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Tên phả đồ <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Phả đồ họ Trần chi Nhì"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Chi nhánh / Quê quán</label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="Ví dụ: Nam Định"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
            >
              Tạo mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PrivacyModal({ tree, onClose, onSave }) {
  const [isPrivate, setIsPrivate] = useState(Boolean(tree.privacy?.isPrivate));
  const [passcode, setPasscode] = useState(tree.privacy?.passcode || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isPrivate && !passcode.trim()) return;
    onSave({ isPrivate, passcode: passcode.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700" />
            Quyền riêng tư &amp; Mã bảo mật
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsPrivate(false)}
              className={`p-3 rounded-xl border text-left cursor-pointer ${
                !isPrivate
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                  : 'border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              <Globe className="w-5 h-5 mb-1.5" />
              <div className="font-bold text-sm">Công khai</div>
              <div className="text-[11px] opacity-80">Mọi người đều xem được</div>
            </button>

            <button
              type="button"
              onClick={() => setIsPrivate(true)}
              className={`p-3 rounded-xl border text-left cursor-pointer ${
                isPrivate
                  ? 'border-amber-700 bg-amber-50 text-amber-950'
                  : 'border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              <Lock className="w-5 h-5 mb-1.5" />
              <div className="font-bold text-sm">Riêng tư</div>
              <div className="text-[11px] opacity-80">Cần nhập mã bảo mật</div>
            </button>
          </div>

          {isPrivate && (
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1">
                Mã bảo mật (Mật khẩu xem phả đồ) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Nhập mã bảo mật..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              />
              <p className="text-xs text-stone-500 mt-1.5">
                Chỉ những thành viên có mã bảo mật này mới xem được phả đồ ở chế độ Website dòng họ.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
            >
              Lưu cài đặt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ExportImageModal({ tree, onClose, onSaveSettings }) {
  const [opts, setOpts] = useState({
    title: tree.exportSettings?.title || tree.name.toUpperCase(),
    leftCouplet: tree.exportSettings?.leftCouplet || 'Tổ tiên công đức thiên niên thịnh',
    rightCouplet: tree.exportSettings?.rightCouplet || 'Tử hiếu tôn hiền vạn đại vinh',
    showScroll: tree.exportSettings?.showScroll ?? true,
    showDates: tree.exportSettings?.showDates ?? true,
    showRole: tree.exportSettings?.showRole ?? true,
  });

  const handlePrint = () => {
    onSaveSettings(opts);
    onClose();
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <Download className="w-4 h-4 text-amber-700" />
            Xuất file phả đồ &amp; In ấn
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Tiêu đề cuốn thư</label>
            <input
              value={opts.title}
              onChange={(e) => setOpts({ ...opts, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Câu đối trái</label>
              <input
                value={opts.leftCouplet}
                onChange={(e) => setOpts({ ...opts, leftCouplet: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Câu đối phải</label>
              <input
                value={opts.rightCouplet}
                onChange={(e) => setOpts({ ...opts, rightCouplet: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-sm text-stone-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={opts.showScroll}
                onChange={(e) => setOpts({ ...opts, showScroll: e.target.checked })}
              />
              Hiện cuốn thư &amp; câu đối
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={opts.showDates}
                onChange={(e) => setOpts({ ...opts, showDates: e.target.checked })}
              />
              Hiện năm sinh / mất
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={opts.showRole}
                onChange={(e) => setOpts({ ...opts, showRole: e.target.checked })}
              />
              Hiện chức danh
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                onSaveSettings(opts);
                downloadPng(tree, opts);
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Tải PNG
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveSettings(opts);
                downloadSvg(tree, opts);
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Tải SVG
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-sm font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              In / PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PasscodeGate({ treeName, expectedPasscode, onUnlock, onExit }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() === expectedPasscode) {
      onUnlock();
    } else {
      setError('Mã bảo mật không chính xác. Vui lòng thử lại.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[480px] rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
      <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
        <Lock className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold text-stone-900 mb-1">Phả đồ đang ở chế độ Riêng tư</h3>
      <p className="text-sm text-stone-600 mb-6 max-w-md">
        Nhập mã bảo mật để xem phả đồ <strong>{treeName}</strong>.
      </p>
      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-3">
        <input
          type="password"
          autoFocus
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError('');
          }}
          placeholder="Nhập mã bảo mật..."
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onExit}
            className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-sm font-semibold hover:bg-stone-50 cursor-pointer"
          >
            Quay lại
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
          >
            Mở khóa
          </button>
        </div>
      </form>
    </div>
  );
}
