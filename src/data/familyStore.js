const STORAGE_KEY = 'gia_pha_viet_online_v1';

export const MAX_TREES = 5;

export const DEFAULT_ACCESS_CONTROL = {
  adminPin: '1234',
  editorPin: '2026',
  defaultRole: 'viewer', // 'viewer' | 'editor' | 'admin'
  authorizedEditors: [
    { id: 'auth_1', name: 'Trưởng tộc (Quản trị)', role: 'admin', note: 'Toàn quyền quản lý & phân quyền' },
    { id: 'auth_2', name: 'Thư ký dòng họ', role: 'editor', note: 'Thêm & cập nhật thông tin thành viên' },
  ],
};

export function createEmptyMember(overrides = {}) {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    fullName: '',
    nickname: '',
    gender: 'male',
    generation: 1,
    order: 1,
    isRoot: false,
    spouseIds: [],
    fatherId: null,
    motherId: null,
    role: '',
    birthDate: '',
    deathDate: '',
    isDeceased: false,
    phone: '',
    address: '',
    maritalStatus: '',
    education: '',
    religion: '',
    bloodType: '',
    biography: '',
    avatar: '',
    hideOnPublic: false,
    ...overrides,
  };
}

export function createSampleTree() {
  const treeId = 'tree_nguyen_chi_ca';
  const m1 = createEmptyMember({
    id: 'm_1',
    fullName: 'Nguyễn Phúc Khang',
    nickname: 'Cụ Tổ Khai Canh',
    gender: 'male',
    generation: 1,
    order: 1,
    isRoot: true,
    spouseIds: ['m_2'],
    role: 'Thủy Tổ Chi Cả',
    birthDate: '1915',
    deathDate: '1988',
    isDeceased: true,
    address: 'Xã Đại An, Nghệ An',
    maritalStatus: 'Đã kết hôn',
    biography: 'Người khởi lập chi Cả họ Nguyễn, có công khai khẩn và dựng nhà thờ họ năm 1954.',
  });
  const m2 = createEmptyMember({
    id: 'm_2',
    fullName: 'Trần Thị Sen',
    nickname: 'Cụ Bà',
    gender: 'female',
    generation: 1,
    order: 1,
    spouseIds: ['m_1'],
    role: 'Tổ Mẫu',
    birthDate: '1919',
    deathDate: '1995',
    isDeceased: true,
    maritalStatus: 'Đã kết hôn',
  });
  const m3 = createEmptyMember({
    id: 'm_3',
    fullName: 'Nguyễn Văn Minh',
    gender: 'male',
    generation: 2,
    order: 1,
    fatherId: 'm_1',
    motherId: 'm_2',
    spouseIds: ['m_4'],
    role: 'Trưởng nam đời 2',
    birthDate: '1945',
    deathDate: '2016',
    isDeceased: true,
    education: 'Đại học Sư phạm',
    maritalStatus: 'Đã kết hôn',
  });
  const m4 = createEmptyMember({
    id: 'm_4',
    fullName: 'Lê Thị Hoa',
    gender: 'female',
    generation: 2,
    order: 1,
    spouseIds: ['m_3'],
    birthDate: '1948',
    isDeceased: false,
    phone: '0912 345 678',
    address: 'TP. Vinh, Nghệ An',
    maritalStatus: 'Góa',
  });
  const m5 = createEmptyMember({
    id: 'm_5',
    fullName: 'Nguyễn Thị Lan',
    gender: 'female',
    generation: 2,
    order: 2,
    fatherId: 'm_1',
    motherId: 'm_2',
    spouseIds: [],
    role: 'Thứ nữ đời 2',
    birthDate: '1950',
    isDeceased: false,
    address: 'Hà Nội',
    maritalStatus: 'Đã kết hôn',
  });
  const m6 = createEmptyMember({
    id: 'm_6',
    fullName: 'Nguyễn Hoàng Nam',
    gender: 'male',
    generation: 3,
    order: 1,
    fatherId: 'm_3',
    motherId: 'm_4',
    spouseIds: ['m_7'],
    role: 'Trưởng tộc hiện tại',
    birthDate: '1974',
    isDeceased: false,
    phone: '0988 112 233',
    address: 'Cầu Giấy, Hà Nội',
    education: 'Thạc sĩ Xây dựng',
    maritalStatus: 'Đã kết hôn',
    biography: 'Người phụ trách số hóa gia phả dòng họ năm 2026.',
  });
  const m7 = createEmptyMember({
    id: 'm_7',
    fullName: 'Phạm Thu Trang',
    gender: 'female',
    generation: 3,
    order: 1,
    spouseIds: ['m_6'],
    birthDate: '1978',
    isDeceased: false,
    education: 'Cử nhân Kinh tế',
    maritalStatus: 'Đã kết hôn',
  });
  const m8 = createEmptyMember({
    id: 'm_8',
    fullName: 'Nguyễn Minh Quân',
    gender: 'male',
    generation: 4,
    order: 1,
    fatherId: 'm_6',
    motherId: 'm_7',
    spouseIds: [],
    birthDate: '2003',
    isDeceased: false,
    education: 'Sinh viên Bách Khoa',
    maritalStatus: 'Độc thân',
  });
  const m9 = createEmptyMember({
    id: 'm_9',
    fullName: 'Nguyễn Bảo Ngọc',
    gender: 'female',
    generation: 4,
    order: 2,
    fatherId: 'm_6',
    motherId: 'm_7',
    spouseIds: [],
    birthDate: '2008',
    isDeceased: false,
    maritalStatus: 'Độc thân',
  });

  return {
    id: treeId,
    name: 'Phả đồ họ Nguyễn chi Cả',
    branch: 'Chi Cả — Nghệ An',
    description: 'Gia phả lưu truyền các thế hệ họ Nguyễn chi Cả từ năm 1915 đến nay.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    privacy: {
      isPrivate: false,
      passcode: '',
    },
    exportSettings: {
      title: 'PHẢ ĐỒ HỌ NGUYỄN CHI CẢ',
      leftCouplet: 'Tổ tiên công đức thiên niên thịnh',
      rightCouplet: 'Tử hiếu tôn hiền vạn đại vinh',
      showScroll: true,
      showDates: true,
      showRole: true,
    },
    members: {
      [m1.id]: m1,
      [m2.id]: m2,
      [m3.id]: m3,
      [m4.id]: m4,
      [m5.id]: m5,
      [m6.id]: m6,
      [m7.id]: m7,
      [m8.id]: m8,
      [m9.id]: m9,
    },
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.trees)) {
        return {
          ...parsed,
          accessControl: {
            ...DEFAULT_ACCESS_CONTROL,
            ...(parsed.accessControl || {}),
          },
        };
      }
    }
  } catch {
    // Fallback to initial sample
  }
  const sample = createSampleTree();
  const initial = {
    trees: [sample],
    activeTreeId: sample.id,
    accessControl: { ...DEFAULT_ACCESS_CONTROL },
  };
  saveStore(initial);
  return initial;
}

export function saveStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save family tree store:', err);
  }
}

export function getTreeStats(tree) {
  const list = Object.values(tree.members || {});
  const maxGen = list.reduce((max, m) => Math.max(max, m.generation || 1), 0);
  const living = list.filter((m) => !m.isDeceased).length;
  return {
    totalMembers: list.length,
    maxGeneration: maxGen,
    livingCount: living,
    deceasedCount: list.length - living,
  };
}
