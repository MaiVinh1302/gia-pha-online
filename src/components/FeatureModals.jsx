import { useState } from 'react';
import { X, Lock, Globe, Download, Printer, FolderPlus, ShieldCheck, Edit3, KeyRound, UserCheck, Eye, Trash2, Plus } from 'lucide-react';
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

export function RoleSwitchModal({ currentRole, accessControl, onClose, onSelectRole, onOpenSettings }) {
  const [targetRole, setTargetRole] = useState(currentRole);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const roles = [
    {
      id: 'viewer',
      label: 'Người xem (Chỉ đọc)',
      desc: 'Xem phả đồ, tìm kiếm và xem hồ sơ thành viên. Không thể sửa.',
      icon: Eye,
      needsPin: false,
    },
    {
      id: 'editor',
      label: 'Biên tập viên (Cập nhật)',
      desc: 'Thêm/sửa thành viên, thêm vợ/chồng/con, xuất file.',
      icon: Edit3,
      needsPin: true,
    },
    {
      id: 'admin',
      label: 'Quản trị viên (Trưởng tộc)',
      desc: 'Toàn quyền: tạo/xóa phả đồ, sửa tiêu đề, xóa thành viên, phân quyền.',
      icon: ShieldCheck,
      needsPin: true,
    },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (targetRole === 'viewer' || targetRole === currentRole) {
      onSelectRole(targetRole);
      return;
    }
    if (targetRole === 'editor') {
      if (pin.trim() === accessControl.editorPin || pin.trim() === accessControl.adminPin) {
        onSelectRole('editor');
      } else {
        setError('Mã PIN Biên tập viên không đúng (mặc định: 2026).');
      }
      return;
    }
    if (targetRole === 'admin') {
      if (pin.trim() === accessControl.adminPin) {
        onSelectRole('admin');
      } else {
        setError('Mã PIN Quản trị viên không đúng (mặc định: 1234).');
      }
    }
  };

  const selectedMeta = roles.find((r) => r.id === targetRole);

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-700" />
            Phân quyền &amp; Chế độ truy cập
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="space-y-2">
            {roles.map((r) => {
              const Icon = r.icon;
              const active = targetRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setTargetRole(r.id);
                    setError('');
                    setPin('');
                  }}
                  className={`w-full p-3 rounded-xl border text-left flex items-start gap-3 cursor-pointer transition ${
                    active
                      ? 'border-amber-600 bg-amber-50/80 ring-1 ring-amber-300'
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-amber-700' : 'text-stone-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-stone-900 flex items-center gap-2">
                      {r.label}
                      {currentRole === r.id && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                          Đang dùng
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">{r.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedMeta?.needsPin && targetRole !== currentRole && (
            <div className="pt-1">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Nhập mã PIN để kích hoạt quyền {selectedMeta.label}
              </label>
              <input
                type="password"
                autoFocus
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="Nhập mã PIN..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {error && <p className="text-xs text-red-600 mt-1 font-medium">{error}</p>}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
            {currentRole === 'admin' ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
              >
                Cài đặt mã PIN &amp; Danh sách ủy quyền
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-semibold cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PermissionsSettingsModal({ accessControl, onClose, onSave }) {
  const [adminPin, setAdminPin] = useState(accessControl.adminPin || '1234');
  const [editorPin, setEditorPin] = useState(accessControl.editorPin || '2026');
  const [defaultRole, setDefaultRole] = useState(accessControl.defaultRole || 'viewer');
  const [editors, setEditors] = useState(accessControl.authorizedEditors || []);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('editor');
  const [newNote, setNewNote] = useState('');

  const addAuthorized = () => {
    if (!newName.trim()) return;
    setEditors((prev) => [
      ...prev,
      {
        id: `auth_${Date.now()}`,
        name: newName.trim(),
        role: newRole,
        note: newNote.trim(),
      },
    ]);
    setNewName('');
    setNewNote('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!adminPin.trim() || !editorPin.trim()) return;
    onSave({
      adminPin: adminPin.trim(),
      editorPin: editorPin.trim(),
      defaultRole,
      authorizedEditors: editors,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-amber-700" />
            Quản lý phân quyền &amp; Mã PIN
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Mã PIN Quản trị viên</label>
              <input
                required
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Mã PIN Biên tập viên</label>
              <input
                required
                value={editorPin}
                onChange={(e) => setEditorPin(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Quyền mặc định khi mở app</label>
              <select
                value={defaultRole}
                onChange={(e) => setDefaultRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="viewer">Chỉ xem (An toàn)</option>
                <option value="editor">Biên tập viên</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </div>
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h4 className="text-sm font-bold text-stone-800 mb-2">Danh sách người được phân quyền</h4>
            <div className="space-y-2 mb-3">
              {editors.map((ed) => (
                <div
                  key={ed.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs"
                >
                  <div>
                    <span className="font-bold text-stone-900">{ed.name}</span>
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                      {ed.role === 'admin' ? 'Quản trị' : 'Biên tập'}
                    </span>
                    {ed.note && <div className="text-stone-500 mt-0.5">{ed.note}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditors((prev) => prev.filter((x) => x.id !== ed.id))}
                    className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Tên người được ủy quyền..."
                className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-stone-300 text-xs"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
              >
                <option value="editor">Biên tập viên</option>
                <option value="admin">Quản trị viên</option>
              </select>
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Ghi chú (VD: Chi 2)..."
                className="flex-1 min-w-[120px] px-3 py-2 rounded-xl border border-stone-300 text-xs"
              />
              <button
                type="button"
                onClick={addAuthorized}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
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
              Lưu phân quyền
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
