import { useState, useEffect } from 'react';
import { X, Upload, Save, UserPlus } from 'lucide-react';
import { createEmptyMember } from '../data/familyStore';

export function QuickAddModal({ mode, targetMember, spouses = [], onClose, onConfirm }) {
  // mode: 'first' | 'spouse' | 'child'
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState(
    mode === 'spouse' && targetMember
      ? targetMember.gender === 'male'
        ? 'female'
        : 'male'
      : 'male'
  );
  const [selectedSpouseId, setSelectedSpouseId] = useState(spouses[0]?.id || '');

  const nextGeneration =
    mode === 'child' && targetMember ? (targetMember.generation || 1) + 1 : targetMember?.generation || 1;

  const titleMap = {
    first: 'Thêm người đầu tiên (Tổ khai canh)',
    spouse: targetMember?.gender === 'male' ? `Thêm vợ cho ${targetMember.fullName}` : `Thêm chồng cho ${targetMember?.fullName}`,
    child: `Thêm con cho ${targetMember?.fullName}`,
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    onConfirm({
      fullName: fullName.trim(),
      gender,
      otherParentId: selectedSpouseId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-amber-50/60">
          <h3 className="font-bold text-stone-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-amber-700" />
            {titleMap[mode]}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Giới tính</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                  gender === 'male'
                    ? 'border-sky-600 bg-sky-50 text-sky-800'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                Nam
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                  gender === 'female'
                    ? 'border-rose-600 bg-rose-50 text-rose-800'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                Nữ
              </button>
            </div>
          </div>

          {mode === 'child' && (
            <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-600 space-y-2">
              <div>
                <span className="font-semibold text-stone-800">Số đời tự tính:</span> Đời {nextGeneration}
              </div>
              {spouses.length > 1 ? (
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Chọn {targetMember?.gender === 'male' ? 'mẹ' : 'cha'} của con:
                  </label>
                  <select
                    value={selectedSpouseId}
                    onChange={(e) => setSelectedSpouseId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white"
                  >
                    {spouses.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                spouses[0] && (
                  <div>
                    <span className="font-semibold text-stone-800">Cặp cha mẹ:</span>{' '}
                    {targetMember.fullName} &amp; {spouses[0].fullName}
                  </div>
                )
              )}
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
              Thêm vào gia phả
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MemberDetailModal({ member, readOnly = false, onClose, onSave }) {
  const [form, setForm] = useState(() => createEmptyMember(member));

  useEffect(() => {
    setForm(createEmptyMember(member));
  }, [member]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, avatar: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-amber-50/60">
          <div>
            <h3 className="font-bold text-lg text-stone-900">
              {readOnly ? 'Hồ sơ thành viên' : 'Chỉnh sửa hồ sơ thành viên'}
            </h3>
            <p className="text-xs text-stone-500">Đời thứ {form.generation || 1}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {/* Avatar + Name row */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex items-center gap-3">
              {form.avatar ? (
                <img
                  src={form.avatar}
                  alt={form.fullName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-amber-300"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xl">
                  {form.fullName.trim().split(/\s+/).slice(-1)[0]?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              {!readOnly && (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Tải ảnh
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              )}
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Họ và tên *</label>
                <input
                  disabled={readOnly}
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Tên thường gọi / Tên húy</label>
                <input
                  disabled={readOnly}
                  value={form.nickname}
                  onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Giới tính</label>
              <select
                disabled={readOnly}
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white disabled:bg-stone-50"
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Thứ tự (trái → phải)</label>
              <input
                disabled={readOnly}
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) || 1 })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Ngày / Năm sinh</label>
              <input
                disabled={readOnly}
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                placeholder="VD: 1974"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Ngày / Năm mất</label>
              <input
                disabled={readOnly}
                value={form.deathDate}
                onChange={(e) => setForm({ ...form, deathDate: e.target.value })}
                placeholder="VD: 2016"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Chức danh / Vai trò</label>
              <input
                disabled={readOnly}
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="VD: Trưởng tộc"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Số điện thoại</label>
              <input
                disabled={readOnly}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Tình trạng hôn nhân</label>
              <input
                disabled={readOnly}
                value={form.maritalStatus}
                onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Học vấn</label>
              <input
                disabled={readOnly}
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Tôn giáo</label>
              <input
                disabled={readOnly}
                value={form.religion}
                onChange={(e) => setForm({ ...form, religion: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Nhóm máu</label>
              <input
                disabled={readOnly}
                value={form.bloodType}
                onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Địa chỉ</label>
            <input
              disabled={readOnly}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Tiểu sử / Ghi chú</label>
            <textarea
              disabled={readOnly}
              rows={3}
              value={form.biography}
              onChange={(e) => setForm({ ...form, biography: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm disabled:bg-stone-50"
            />
          </div>

          {!readOnly && (
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDeceased}
                  onChange={(e) => setForm({ ...form, isDeceased: e.target.checked })}
                  className="rounded border-stone-300 text-amber-700 focus:ring-amber-500"
                />
                Đã mất
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hideOnPublic}
                  onChange={(e) => setForm({ ...form, hideOnPublic: e.target.checked })}
                  className="rounded border-stone-300 text-amber-700 focus:ring-amber-500"
                />
                Ẩn trên website dòng họ (Chế độ công khai)
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-semibold cursor-pointer"
            >
              Đóng
            </button>
            {!readOnly && (
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Cập nhật
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
