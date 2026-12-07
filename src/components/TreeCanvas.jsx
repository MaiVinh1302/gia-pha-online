import { useState, useRef } from 'react';
import {
  Settings,
  UserPlus,
  Heart,
  Baby,
  Eye,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  EyeOff,
} from 'lucide-react';
import { CARD_W, CARD_H, computeTreeLayout } from '../utils/treeLayout';

export default function TreeCanvas({
  tree,
  publicView = false,
  canDelete = true,
  onAddFirstMember,
  onAddSpouse,
  onAddChild,
  onViewMember,
  onDeleteMember,
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [openMenuId, setOpenMenuId] = useState(null);

  const membersList = Object.values(tree.members || {});
  const layout = computeTreeLayout(tree.members, { publicOnly: publicView });

  const handleMouseDown = (e) => {
    if (e.target.closest('[data-card]')) return;
    setOpenMenuId(null);
    setDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey || true) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setZoom((z) => Math.min(2, Math.max(0.35, Number((z + delta).toFixed(2)))));
    }
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 24, y: 24 });
  };

  if (membersList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[540px] rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
          <UserPlus className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-stone-800 mb-2">
          Phả đồ "{tree.name}" chưa có thành viên nào
        </h3>
        <p className="text-stone-600 max-w-md mb-6 text-sm">
          Bắt đầu bằng việc thêm tổ khai canh hoặc cụ tổ đời cao nhất mà dòng họ còn lưu giữ thông tin.
        </p>
        {!publicView && (
          <button
            onClick={onAddFirstMember}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold shadow-sm transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Thêm người đầu tiên
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl border border-amber-200 bg-[#fdf9f0] overflow-hidden shadow-inner">
      {/* Zoom controls */}
      <div className="no-print absolute bottom-4 right-4 z-20 flex items-center gap-1 bg-white/95 backdrop-blur border border-stone-200 rounded-xl p-1 shadow-md">
        <button
          onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.15).toFixed(2))))}
          className="p-2 hover:bg-stone-100 rounded-lg text-stone-700 cursor-pointer"
          title="Thu nhỏ"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="px-2 text-xs font-semibold text-stone-600 min-w-[46px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
          className="p-2 hover:bg-stone-100 rounded-lg text-stone-700 cursor-pointer"
          title="Phóng to"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={resetView}
          className="p-2 hover:bg-stone-100 rounded-lg text-stone-700 cursor-pointer"
          title="Đưa về mặc định"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Hint bar */}
      <div className="no-print absolute top-3 left-3 z-10 text-xs text-stone-500 bg-white/85 backdrop-blur px-3 py-1.5 rounded-lg border border-stone-200/80">
        Kéo chuột để di chuyển • Cuộn chuột để phóng to/thu nhỏ • Nhấn biểu tượng ⚙️ trên thẻ để thao tác
      </div>

      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`w-full h-[600px] overflow-hidden select-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: layout.width,
            height: layout.height,
          }}
          className="relative"
        >
          {/* SVG Connectors */}
          <svg
            width={layout.width}
            height={layout.height}
            className="absolute inset-0 pointer-events-none"
          >
            {layout.parentChildLinks.map((l, idx) => (
              <path
                key={`pc-${idx}`}
                d={`M ${l.parentX} ${l.parentY} L ${l.parentX} ${l.busY} L ${l.childX} ${l.busY} L ${l.childX} ${l.childY}`}
                fill="none"
                stroke="#92400e"
                strokeWidth="2"
              />
            ))}
            {layout.spouseLinks.map((l, idx) => (
              <g key={`sp-${idx}`}>
                <line
                  x1={l.fromX}
                  y1={l.y - 2}
                  x2={l.toX}
                  y2={l.y - 2}
                  stroke="#dc2626"
                  strokeWidth="1.8"
                />
                <line
                  x1={l.fromX}
                  y1={l.y + 2}
                  x2={l.toX}
                  y2={l.y + 2}
                  stroke="#dc2626"
                  strokeWidth="1.8"
                />
              </g>
            ))}
          </svg>

          {/* Member Cards */}
          {layout.nodes.map(({ member: m, x, y }) => {
            const isMale = m.gender === 'male';
            const hasSpouse = (m.spouseIds || []).length > 0;
            const menuOpen = openMenuId === m.id;

            return (
              <div
                key={m.id}
                data-card
                style={{ left: x, top: y, width: CARD_W, height: CARD_H }}
                className={`absolute rounded-xl border-2 shadow-sm transition-shadow hover:shadow-md ${
                  isMale
                    ? 'border-sky-600 bg-white'
                    : 'border-rose-500 bg-white'
                } ${m.isDeceased ? 'bg-stone-50/95' : ''}`}
              >
                {/* Header strip */}
                <div
                  className={`flex items-center justify-between px-2.5 py-1 rounded-t-[10px] text-[11px] font-bold ${
                    isMale
                      ? 'bg-sky-50 text-sky-800'
                      : 'bg-rose-50 text-rose-800'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    Đời {m.generation || 1} • {isMale ? 'Nam' : 'Nữ'}
                    {m.hideOnPublic && !publicView && (
                      <EyeOff className="w-3 h-3 text-stone-400" title="Ẩn trên website" />
                    )}
                  </span>

                  {!publicView && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(menuOpen ? null : m.id);
                      }}
                      className="no-print p-0.5 rounded hover:bg-black/10 text-stone-600 cursor-pointer"
                      title="Thao tác thành viên"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Body */}
                <div
                  onClick={() => onViewMember(m)}
                  className="px-2.5 py-2 flex items-center gap-2.5 cursor-pointer"
                >
                  {m.avatar ? (
                    <img
                      src={m.avatar}
                      alt={m.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                        isMale
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {m.fullName.trim().split(/\s+/).slice(-1)[0]?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[13px] text-stone-900 truncate">
                      {m.fullName}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">
                      {m.birthDate || m.deathDate
                        ? `${m.birthDate || '?'} – ${m.isDeceased ? m.deathDate || '?' : 'Nay'}`
                        : m.isDeceased
                        ? 'Đã mất'
                        : 'Còn sống'}
                    </div>
                    {m.role && (
                      <div className="text-[10.5px] text-amber-800 font-medium truncate">
                        {m.role}
                      </div>
                    )}
                  </div>
                </div>

                {/* Gear context menu */}
                {menuOpen && !publicView && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="no-print absolute right-1 top-7 z-30 w-48 rounded-xl bg-white border border-stone-200 shadow-xl py-1.5 text-xs font-medium text-stone-700"
                  >
                    <button
                      onClick={() => {
                        setOpenMenuId(null);
                        onViewMember(m);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-stone-500" />
                      Xem chi tiết / Chỉnh sửa
                    </button>
                    <button
                      onClick={() => {
                        setOpenMenuId(null);
                        onAddSpouse(m);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      {m.gender === 'male' ? 'Thêm vợ' : 'Thêm chồng'}
                    </button>
                    {hasSpouse ? (
                      <button
                        onClick={() => {
                          setOpenMenuId(null);
                          onAddChild(m);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                      >
                        <Baby className="w-3.5 h-3.5 text-emerald-600" />
                        Thêm con
                      </button>
                    ) : (
                      <div
                        className="px-3 py-2 text-stone-400 flex items-center gap-2 cursor-not-allowed"
                        title="Cần thêm vợ/chồng trước khi thêm con"
                      >
                        <Baby className="w-3.5 h-3.5" />
                        Thêm con (cần vợ/chồng)
                      </div>
                    )}
                    {canDelete && (
                      <>
                        <div className="my-1 border-t border-stone-100" />
                        <button
                          onClick={() => {
                            setOpenMenuId(null);
                            onDeleteMember(m);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa thành viên
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
