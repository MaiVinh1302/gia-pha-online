import { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  GitFork,
  Users,
  Globe,
  Shield,
  Plus,
  Lock,
  Unlock,
  Download,
  Upload,
  FileSpreadsheet,
  Search,
  Trash2,
  Edit3,
  BookOpen,
  CheckCircle2,
  Menu,
  X,
  KeyRound,
} from 'lucide-react';
import {
  DEFAULT_ACCESS_CONTROL,
  MAX_TREES,
  createEmptyMember,
  getTreeStats,
  loadStore,
  saveStore,
} from './data/familyStore';
import TreeCanvas from './components/TreeCanvas';
import { QuickAddModal, MemberDetailModal } from './components/MemberModals';
import {
  CreateTreeModal,
  EditTreeModal,
  ExportImageModal,
  PasscodeGate,
  PermissionsSettingsModal,
  PrivacyModal,
  RoleSwitchModal,
} from './components/FeatureModals';
import { exportTreeToExcel, importMembersFromExcel } from './utils/exportUtils';

export default function App() {
  const [store, setStore] = useState(() => loadStore());
  const [tab, setTab] = useState('tree'); // 'overview' | 'trees' | 'tree' | 'members' | 'public'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modals
  const [showCreateTree, setShowCreateTree] = useState(false);
  const [editingTree, setEditingTree] = useState(null);
  const [quickAdd, setQuickAdd] = useState(null); // { mode: 'first'|'spouse'|'child', targetMember }
  const [editingMember, setEditingMember] = useState(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showExportImg, setShowExportImg] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermSettings, setShowPermSettings] = useState(false);

  const [currentRole, setCurrentRole] = useState(() => {
    const initial = loadStore();
    return initial.accessControl?.defaultRole || 'viewer';
  });

  const canEditMembers = currentRole === 'admin' || currentRole === 'editor';
  const canManageTree = currentRole === 'admin';
  const accessControl = store.accessControl || DEFAULT_ACCESS_CONTROL;

  // Public view passcode unlock state
  const [unlockedTrees, setUnlockedTrees] = useState({});
  const [memberSearch, setMemberSearch] = useState('');
  const [toast, setToast] = useState('');

  const excelInputRef = useRef(null);
  const jsonInputRef = useRef(null);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const activeTree =
    store.trees.find((t) => t.id === store.activeTreeId) || store.trees[0];

  const updateActiveTree = (updater) => {
    setStore((prev) => ({
      ...prev,
      trees: prev.trees.map((t) =>
        t.id === activeTree.id
          ? { ...updater(t), updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  };

  const handleCreateTree = ({ name, branch, description }) => {
    if (store.trees.length >= MAX_TREES) {
      notify(`Mỗi tài khoản tạo tối đa ${MAX_TREES} phả đồ.`);
      return;
    }
    const newTree = {
      id: `tree_${Date.now()}`,
      name,
      branch,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      privacy: { isPrivate: false, passcode: '' },
      exportSettings: {
        title: name.toUpperCase(),
        leftCouplet: 'Tổ tiên công đức thiên niên thịnh',
        rightCouplet: 'Tử hiếu tôn hiền vạn đại vinh',
        showScroll: true,
        showDates: true,
        showRole: true,
      },
      members: {},
    };
    setStore((prev) => ({
      trees: [...prev.trees, newTree],
      activeTreeId: newTree.id,
    }));
    setShowCreateTree(false);
    setTab('tree');
    notify(`Đã tạo phả đồ "${name}"`);
  };

  const handleDeleteTree = (treeId) => {
    if (store.trees.length <= 1) {
      notify('Cần giữ lại ít nhất 1 phả đồ.');
      return;
    }
    if (!window.confirm('Bạn có chắc muốn xóa phả đồ này?')) return;
    setStore((prev) => {
      const remaining = prev.trees.filter((t) => t.id !== treeId);
      return {
        trees: remaining,
        activeTreeId:
          prev.activeTreeId === treeId ? remaining[0].id : prev.activeTreeId,
      };
    });
    notify('Đã xóa phả đồ.');
  };

  const handleQuickAddConfirm = ({ fullName, gender, otherParentId }) => {
    if (!quickAdd) return;
    const { mode, targetMember } = quickAdd;

    updateActiveTree((tree) => {
      const members = { ...tree.members };
      if (mode === 'first') {
        const m = createEmptyMember({
          fullName,
          gender,
          generation: 1,
          order: 1,
          isRoot: true,
        });
        members[m.id] = m;
      } else if (mode === 'spouse' && targetMember) {
        const sp = createEmptyMember({
          fullName,
          gender,
          generation: targetMember.generation || 1,
          order: 1,
          spouseIds: [targetMember.id],
          maritalStatus: 'Đã kết hôn',
        });
        members[sp.id] = sp;
        members[targetMember.id] = {
          ...members[targetMember.id],
          spouseIds: [...(members[targetMember.id].spouseIds || []), sp.id],
          maritalStatus: 'Đã kết hôn',
        };
      } else if (mode === 'child' && targetMember) {
        const existingChildren = Object.values(members).filter(
          (m) => m.fatherId === targetMember.id || m.motherId === targetMember.id
        );
        const isTargetFather = targetMember.gender === 'male';
        const child = createEmptyMember({
          fullName,
          gender,
          generation: (targetMember.generation || 1) + 1,
          order: existingChildren.length + 1,
          fatherId: isTargetFather ? targetMember.id : otherParentId || null,
          motherId: isTargetFather ? otherParentId || null : targetMember.id,
        });
        members[child.id] = child;
      }
      return { ...tree, members };
    });

    setQuickAdd(null);
    notify(`Đã thêm "${fullName}" vào gia phả.`);
  };

  const handleSaveMember = (updated) => {
    updateActiveTree((tree) => ({
      ...tree,
      members: { ...tree.members, [updated.id]: updated },
    }));
    setEditingMember(null);
    notify(`Đã cập nhật thông tin "${updated.fullName}".`);
  };

  const handleDeleteMember = (member) => {
    if (!window.confirm(`Xóa thành viên "${member.fullName}" khỏi phả đồ?`)) return;
    updateActiveTree((tree) => {
      const members = { ...tree.members };
      delete members[member.id];
      Object.keys(members).forEach((id) => {
        const m = members[id];
        const nextSpouses = (m.spouseIds || []).filter((sid) => sid !== member.id);
        members[id] = {
          ...m,
          spouseIds: nextSpouses,
          fatherId: m.fatherId === member.id ? null : m.fatherId,
          motherId: m.motherId === member.id ? null : m.motherId,
        };
      });
      return { ...tree, members };
    });
    notify(`Đã xóa "${member.fullName}".`);
  };

  const handleExcelImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importMembersFromExcel(file);
      const count = Object.keys(imported).length;
      if (count === 0) {
        notify('Không tìm thấy dữ liệu thành viên hợp lệ trong file.');
        return;
      }
      updateActiveTree((tree) => ({
        ...tree,
        members: imported,
      }));
      notify(`Đã nhập ${count} thành viên từ Excel.`);
    } catch {
      notify('Lỗi đọc file Excel. Vui lòng kiểm tra định dạng.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sao-luu-gia-pha-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã tải file sao lưu JSON.');
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed && Array.isArray(parsed.trees) && parsed.trees.length > 0) {
        setStore(parsed);
        notify('Khôi phục dữ liệu gia phả thành công.');
      } else {
        notify('File JSON không hợp lệ.');
      }
    } catch {
      notify('Không thể đọc file JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const totalMembersAll = store.trees.reduce(
    (sum, t) => sum + Object.keys(t.members || {}).length,
    0
  );

  const activeStats = activeTree ? getTreeStats(activeTree) : null;
  const membersArray = activeTree
    ? Object.values(activeTree.members || {})
        .filter((m) =>
          m.fullName.toLowerCase().includes(memberSearch.trim().toLowerCase())
        )
        .sort(
          (a, b) =>
            (a.generation || 1) - (b.generation || 1) ||
            (a.order || 1) - (b.order || 1)
        )
    : [];

  const isPublicLocked =
    tab === 'public' &&
    activeTree?.privacy?.isPrivate &&
    !unlockedTrees[activeTree.id];

  const navItems = [
    { group: 'Quản lý', id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
    { group: 'Quản lý', id: 'trees', label: 'Gia phả', icon: GitFork },
    { group: 'Quản lý', id: 'tree', label: 'Phả đồ tương tác', icon: BookOpen },
    { group: 'Quản lý', id: 'members', label: 'Thành viên', icon: Users },
    { group: 'Website', id: 'public', label: 'Website dòng họ', icon: Globe },
  ];

  return (
    <div className="min-h-screen flex bg-stone-50 text-stone-900">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-stone-900 text-stone-100 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-stone-800 flex items-center justify-between">
          <div>
            <div className="font-serif-vn font-bold text-lg text-amber-400">
              Gia Phả Việt
            </div>
            <div className="text-[11px] text-stone-400">
              Quản lý &amp; Lưu truyền Dòng Họ
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-stone-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Tree selector */}
        <div className="px-4 py-3 border-b border-stone-800">
          <label className="block text-[10px] uppercase tracking-wider text-stone-400 font-semibold mb-1.5">
            Phả đồ đang chọn
          </label>
          <select
            value={activeTree?.id || ''}
            onChange={(e) =>
              setStore((prev) => ({ ...prev, activeTreeId: e.target.value }))
            }
            className="w-full px-2.5 py-2 rounded-lg bg-stone-800 border border-stone-700 text-xs font-medium text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            {store.trees.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {['Quản lý', 'Website'].map((group) => (
            <div key={group}>
              <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                {group}
              </div>
              <div className="space-y-1">
                {navItems
                  .filter((i) => i.group === group)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setTab(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                          active
                            ? 'bg-amber-700 text-white shadow-sm'
                            : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}

          <div>
            <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
              Hệ thống
            </div>
            <div className="space-y-1">
              <button
                onClick={handleExportJson}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-stone-300 hover:bg-stone-800 hover:text-white cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Sao lưu JSON
              </button>
              {canManageTree && (
                <>
                  <button
                    onClick={() => jsonInputRef.current?.click()}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-stone-300 hover:bg-stone-800 hover:text-white cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Khôi phục JSON
                  </button>
                  <button
                    onClick={() => {
                      setShowPermSettings(true);
                      setSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-stone-300 hover:bg-stone-800 hover:text-white cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    Phân quyền &amp; Mã PIN
                  </button>
                </>
              )}
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-stone-800 text-[11px] text-stone-400">
          Dữ liệu tự động lưu trên trình duyệt (LocalStorage).
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="no-print bg-white border-b border-stone-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-stone-100 text-stone-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2">
              <div className="min-w-0">
                <h1 className="font-bold text-stone-900 truncate">
                  {activeTree?.name}
                </h1>
                <p className="text-xs text-stone-500 truncate">
                  {activeTree?.branch || 'Quản lý gia phả trực tuyến'}
                </p>
              </div>
              {activeTree && canManageTree && (
                <button
                  onClick={() => setEditingTree(activeTree)}
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-amber-700 transition cursor-pointer shrink-0"
                  title="Chỉnh sửa tiêu đề dòng họ"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRoleModal(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                currentRole === 'admin'
                  ? 'bg-amber-700 text-white border-amber-700'
                  : currentRole === 'editor'
                  ? 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
                  : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
              }`}
              title="Nhấn để chuyển vai trò / đăng nhập quyền chỉnh sửa"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {currentRole === 'admin'
                ? 'Quản trị viên'
                : currentRole === 'editor'
                ? 'Biên tập viên'
                : 'Chỉ xem'}
            </button>
            {activeTree?.privacy?.isPrivate ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                <Lock className="w-3 h-3" /> Riêng tư
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                <Unlock className="w-3 h-3" /> Công khai
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <div className="text-xs font-semibold text-stone-500">Số phả đồ</div>
                  <div className="text-2xl font-bold text-stone-900 mt-1">
                    {store.trees.length} / {MAX_TREES}
                  </div>
                  <div className="text-xs text-stone-500 mt-1">Quản lý nhiều chi nhánh</div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <div className="text-xs font-semibold text-stone-500">Tổng thành viên</div>
                  <div className="text-2xl font-bold text-amber-700 mt-1">{totalMembersAll}</div>
                  <div className="text-xs text-stone-500 mt-1">Trên toàn bộ phả đồ</div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <div className="text-xs font-semibold text-stone-500">Số đời (phả đồ hiện tại)</div>
                  <div className="text-2xl font-bold text-stone-900 mt-1">
                    {activeStats?.maxGeneration || 0} đời
                  </div>
                  <div className="text-xs text-stone-500 mt-1">Tự động tính theo thế hệ</div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <div className="text-xs font-semibold text-stone-500">Bảo mật phả đồ</div>
                  <div className="text-2xl font-bold text-stone-900 mt-1">
                    {activeTree?.privacy?.isPrivate ? 'Có mã khóa' : 'Công khai'}
                  </div>
                  <div className="text-xs text-stone-500 mt-1">Cài đặt riêng từng phả đồ</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-6">
                <h2 className="font-bold text-lg text-stone-900 mb-3">
                  Quy trình 8 bước tạo cây gia phả chuẩn
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-stone-700">
                  {[
                    '1. Chuẩn bị tên dòng họ, chi nhánh và thông tin cụ tổ đời cao nhất.',
                    '2. Tạo cây gia phả mới trong mục Gia phả (tối đa 5 phả đồ).',
                    '3. Mở Phả đồ tương tác và nhấn "Thêm người đầu tiên".',
                    '4. Nhấn biểu tượng bánh răng (⚙️) trên thẻ để Thêm vợ/chồng.',
                    '5. Khi đã có vợ/chồng, chọn Thêm con để tự động tính số đời.',
                    '6. Vào Xem chi tiết → Chỉnh sửa để cập nhật ảnh, tiểu sử và Thứ tự (1, 2, 3).',
                    '7. Bật chế độ Riêng tư và đặt mã bảo mật để bảo vệ thông tin.',
                    '8. Xuất phả đồ ra Excel, PNG, SVG hoặc in thành PDF.',
                  ].map((step) => (
                    <div key={step} className="flex items-start gap-2 bg-stone-50 p-3 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TREES LIST TAB */}
          {tab === 'trees' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Danh sách Gia phả</h2>
                  <p className="text-xs text-stone-500">
                    Tạo tối đa {MAX_TREES} phả đồ riêng biệt cho các chi nhánh dòng họ.
                  </p>
                </div>
                {canManageTree && (
                  <button
                    onClick={() => setShowCreateTree(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tạo gia phả
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {store.trees.map((t) => {
                  const st = getTreeStats(t);
                  const isActive = t.id === activeTree?.id;
                  return (
                    <div
                      key={t.id}
                      className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition ${
                        isActive ? 'border-amber-600 ring-2 ring-amber-100' : 'border-stone-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-stone-900">{t.name}</h3>
                          {t.privacy?.isPrivate ? (
                            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                          ) : (
                            <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        {t.branch && (
                          <div className="text-xs text-amber-800 font-medium mt-0.5">{t.branch}</div>
                        )}
                        <p className="text-xs text-stone-500 mt-2 line-clamp-2">
                          {t.description || 'Chưa có mô tả.'}
                        </p>
                        <div className="flex items-center gap-4 mt-4 text-xs text-stone-600">
                          <span>
                            <strong>{st.totalMembers}</strong> thành viên
                          </span>
                          <span>
                            <strong>{st.maxGeneration}</strong> đời
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-5 pt-3 border-t border-stone-100">
                        <button
                          onClick={() => {
                            setStore((prev) => ({ ...prev, activeTreeId: t.id }));
                            setTab('tree');
                          }}
                          className="flex-1 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
                        >
                          Phả đồ
                        </button>
                        {canManageTree && (
                          <>
                            <button
                              onClick={() => setEditingTree(t)}
                              className="p-2 rounded-xl text-stone-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                              title="Chỉnh sửa tiêu đề"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTree(t.id)}
                              className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Xóa phả đồ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INTERACTIVE TREE TAB */}
          {tab === 'tree' && activeTree && (
            <div className="space-y-4">
              {/* Toolbar */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-stone-200 px-4 py-3">
                <div className="text-sm text-stone-600">
                  <strong>{activeStats.totalMembers}</strong> thành viên •{' '}
                  <strong>{activeStats.maxGeneration}</strong> đời
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canManageTree && (
                    <button
                      onClick={() => setShowPrivacy(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5 text-amber-700" />
                      Riêng tư / Công khai
                    </button>
                  )}

                  {canEditMembers && (
                    <>
                      <button
                        onClick={() => excelInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-emerald-700" />
                        Nhập Excel
                      </button>
                      <input
                        ref={excelInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleExcelImport}
                        className="hidden"
                      />
                    </>
                  )}

                  <button
                    onClick={() => exportTreeToExcel(activeTree)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                    Xuất Excel
                  </button>

                  <button
                    onClick={() => setShowExportImg(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Xuất ảnh / PDF
                  </button>
                </div>
              </div>

              <TreeCanvas
                tree={activeTree}
                publicView={!canEditMembers}
                canDelete={canManageTree}
                onAddFirstMember={() => setQuickAdd({ mode: 'first', targetMember: null })}
                onAddSpouse={(m) => setQuickAdd({ mode: 'spouse', targetMember: m })}
                onAddChild={(m) => setQuickAdd({ mode: 'child', targetMember: m })}
                onViewMember={(m) => setEditingMember(m)}
                onDeleteMember={handleDeleteMember}
              />
            </div>
          )}

          {/* MEMBERS TABLE TAB */}
          {tab === 'members' && activeTree && (
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              <div className="p-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Tìm thành viên theo tên..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <button
                  onClick={() => exportTreeToExcel(activeTree)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Xuất danh sách Excel
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Họ và tên</th>
                      <th className="px-4 py-3">Đời</th>
                      <th className="px-4 py-3">Thứ tự</th>
                      <th className="px-4 py-3">Giới tính</th>
                      <th className="px-4 py-3">Sinh – Mất</th>
                      <th className="px-4 py-3">Vai trò</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {membersArray.map((m) => (
                      <tr key={m.id} className="hover:bg-stone-50/80">
                        <td className="px-4 py-3 font-semibold text-stone-900">{m.fullName}</td>
                        <td className="px-4 py-3">Đời {m.generation || 1}</td>
                        <td className="px-4 py-3">{m.order || 1}</td>
                        <td className="px-4 py-3">{m.gender === 'male' ? 'Nam' : 'Nữ'}</td>
                        <td className="px-4 py-3 text-stone-500">
                          {m.birthDate || '?'} – {m.isDeceased ? m.deathDate || '?' : 'Nay'}
                        </td>
                        <td className="px-4 py-3 text-amber-800">{m.role || '—'}</td>
                        <td className="px-4 py-3 text-right space-x-1">
                          <button
                            onClick={() => setEditingMember(m)}
                            className="p-1.5 rounded-lg hover:bg-stone-200/70 text-stone-600 cursor-pointer"
                            title={canEditMembers ? 'Chỉnh sửa' : 'Xem chi tiết'}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {canManageTree && (
                            <button
                              onClick={() => handleDeleteMember(m)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {membersArray.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                          Không có thành viên nào.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PUBLIC WEBSITE VIEW TAB */}
          {tab === 'public' && activeTree && (
            <div className="space-y-4">
              {isPublicLocked ? (
                <PasscodeGate
                  treeName={activeTree.name}
                  expectedPasscode={activeTree.privacy.passcode}
                  onUnlock={() =>
                    setUnlockedTrees((prev) => ({ ...prev, [activeTree.id]: true }))
                  }
                  onExit={() => setTab('tree')}
                />
              ) : (
                <>
                  <div className="relative bg-gradient-to-r from-red-900 via-red-800 to-red-900 text-amber-100 rounded-2xl p-6 text-center border-2 border-amber-500 shadow-sm">
                    {canManageTree && (
                      <button
                        onClick={() => setEditingTree(activeTree)}
                        className="no-print absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-amber-100 text-xs font-medium cursor-pointer"
                        title="Chỉnh sửa tiêu đề dòng họ"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Sửa tiêu đề
                      </button>
                    )}
                    <h2 className="font-serif-vn text-2xl font-bold tracking-wide">
                      {activeTree.exportSettings?.title || activeTree.name.toUpperCase()}
                    </h2>
                    <p className="text-xs text-amber-200/90 mt-1">
                      {activeTree.description}
                    </p>
                  </div>
                  <TreeCanvas
                    tree={activeTree}
                    publicView={true}
                    onViewMember={(m) => setEditingMember(m)}
                  />
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showCreateTree && (
        <CreateTreeModal
          onClose={() => setShowCreateTree(false)}
          onCreate={handleCreateTree}
        />
      )}

      {editingTree && (
        <EditTreeModal
          tree={editingTree}
          onClose={() => setEditingTree(null)}
          onSave={({ name, branch, description, bannerTitle }) => {
            setStore((prev) => ({
              ...prev,
              trees: prev.trees.map((t) =>
                t.id === editingTree.id
                  ? {
                      ...t,
                      name,
                      branch,
                      description,
                      updatedAt: new Date().toISOString(),
                      exportSettings: {
                        ...t.exportSettings,
                        title: bannerTitle,
                      },
                    }
                  : t
              ),
            }));
            setEditingTree(null);
            notify(`Đã cập nhật tiêu đề "${name}".`);
          }}
        />
      )}

      {quickAdd && (
        <QuickAddModal
          mode={quickAdd.mode}
          targetMember={quickAdd.targetMember}
          spouses={(quickAdd.targetMember?.spouseIds || [])
            .map((sid) => activeTree.members[sid])
            .filter(Boolean)}
          onClose={() => setQuickAdd(null)}
          onConfirm={handleQuickAddConfirm}
        />
      )}

      {editingMember && (
        <MemberDetailModal
          member={editingMember}
          readOnly={tab === 'public' || !canEditMembers}
          onClose={() => setEditingMember(null)}
          onSave={handleSaveMember}
        />
      )}

      {showPrivacy && activeTree && (
        <PrivacyModal
          tree={activeTree}
          onClose={() => setShowPrivacy(false)}
          onSave={(privacy) => {
            updateActiveTree((t) => ({ ...t, privacy }));
            setShowPrivacy(false);
            notify(
              privacy.isPrivate
                ? 'Đã bật chế độ Riêng tư kèm mã bảo mật.'
                : 'Đã chuyển phả đồ sang Công khai.'
            );
          }}
        />
      )}

      {showExportImg && activeTree && (
        <ExportImageModal
          tree={activeTree}
          onClose={() => setShowExportImg(false)}
          onSaveSettings={(exportSettings) =>
            updateActiveTree((t) => ({ ...t, exportSettings }))
          }
        />
      )}

      {showRoleModal && (
        <RoleSwitchModal
          currentRole={currentRole}
          accessControl={accessControl}
          onClose={() => setShowRoleModal(false)}
          onSelectRole={(role) => {
            setCurrentRole(role);
            setShowRoleModal(false);
            notify(
              role === 'admin'
                ? 'Đã chuyển sang quyền Quản trị viên.'
                : role === 'editor'
                ? 'Đã chuyển sang quyền Biên tập viên.'
                : 'Đã chuyển sang chế độ Chỉ xem.'
            );
          }}
          onOpenSettings={() => {
            setShowRoleModal(false);
            setShowPermSettings(true);
          }}
        />
      )}

      {showPermSettings && (
        <PermissionsSettingsModal
          accessControl={accessControl}
          onClose={() => setShowPermSettings(false)}
          onSave={(nextAccess) => {
            setStore((prev) => ({ ...prev, accessControl: nextAccess }));
            setShowPermSettings(false);
            notify('Đã cập nhật cài đặt phân quyền & mã PIN.');
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
