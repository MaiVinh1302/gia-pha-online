import * as XLSX from 'xlsx';
import { CARD_W, CARD_H, computeTreeLayout } from './treeLayout';
import { createEmptyMember } from '../data/familyStore';

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildTreeSvgString(tree, options = {}) {
  const {
    title = tree.exportSettings?.title || tree.name.toUpperCase(),
    leftCouplet = tree.exportSettings?.leftCouplet || '',
    rightCouplet = tree.exportSettings?.rightCouplet || '',
    showScroll = tree.exportSettings?.showScroll ?? true,
    showDates = tree.exportSettings?.showDates ?? true,
    showRole = tree.exportSettings?.showRole ?? true,
    publicOnly = false,
  } = options;

  const layout = computeTreeLayout(tree.members, { publicOnly });
  const headerOffset = showScroll ? 115 : 30;
  const sideMargin = showScroll && (leftCouplet || rightCouplet) ? 70 : 20;
  const totalW = layout.width + sideMargin * 2;
  const totalH = layout.height + headerOffset + 40;

  const lines = [];
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">`
  );
  lines.push(`<defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fdf8ef" />
      <stop offset="100%" stop-color="#f7eedc" />
    </linearGradient>
    <linearGradient id="scrollGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#991b1b" />
      <stop offset="50%" stop-color="#b91c1c" />
      <stop offset="100%" stop-color="#991b1b" />
    </linearGradient>
  </defs>`);

  lines.push(`<rect width="${totalW}" height="${totalH}" fill="url(#bgGrad)" />`);
  lines.push(
    `<rect x="14" y="14" width="${totalW - 28}" height="${totalH - 28}" fill="none" stroke="#b45309" stroke-width="2" rx="10" />`
  );
  lines.push(
    `<rect x="20" y="20" width="${totalW - 40}" height="${totalH - 40}" fill="none" stroke="#d97706" stroke-width="0.8" stroke-dasharray="4 3" rx="8" />`
  );

  if (showScroll) {
    const scrollW = Math.min(540, totalW - 140);
    const scrollX = (totalW - scrollW) / 2;
    lines.push(
      `<rect x="${scrollX}" y="34" width="${scrollW}" height="56" rx="12" fill="url(#scrollGrad)" stroke="#f59e0b" stroke-width="2" />`
    );
    lines.push(
      `<text x="${totalW / 2}" y="68" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="bold" fill="#fef3c7">${escapeXml(
        title
      )}</text>`
    );

    if (leftCouplet) {
      lines.push(
        `<rect x="30" y="110" width="38" height="${Math.min(340, totalH - 160)}" rx="6" fill="#991b1b" stroke="#f59e0b" stroke-width="1.5" />`
      );
      const words = leftCouplet.split(/\s+/);
      words.slice(0, 9).forEach((w, idx) => {
        lines.push(
          `<text x="49" y="${138 + idx * 30}" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="#fef3c7">${escapeXml(
            w
          )}</text>`
        );
      });
    }
    if (rightCouplet) {
      const rx = totalW - 68;
      lines.push(
        `<rect x="${rx}" y="110" width="38" height="${Math.min(340, totalH - 160)}" rx="6" fill="#991b1b" stroke="#f59e0b" stroke-width="1.5" />`
      );
      const words = rightCouplet.split(/\s+/);
      words.slice(0, 9).forEach((w, idx) => {
        lines.push(
          `<text x="${rx + 19}" y="${138 + idx * 30}" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="#fef3c7">${escapeXml(
            w
          )}</text>`
        );
      });
    }
  }

  lines.push(`<g transform="translate(${sideMargin}, ${headerOffset})">`);

  // Parent-child links
  layout.parentChildLinks.forEach((l) => {
    const d = `M ${l.parentX} ${l.parentY} L ${l.parentX} ${l.busY} L ${l.childX} ${l.busY} L ${l.childX} ${l.childY}`;
    lines.push(`<path d="${d}" fill="none" stroke="#92400e" stroke-width="2" />`);
  });

  // Spouse links
  layout.spouseLinks.forEach((l) => {
    lines.push(
      `<line x1="${l.fromX}" y1="${l.y - 2}" x2="${l.toX}" y2="${l.y - 2}" stroke="#dc2626" stroke-width="1.8" />`
    );
    lines.push(
      `<line x1="${l.fromX}" y1="${l.y + 2}" x2="${l.toX}" y2="${l.y + 2}" stroke="#dc2626" stroke-width="1.8" />`
    );
  });

  // Member cards
  layout.nodes.forEach(({ member: m, x, y }) => {
    const isMale = m.gender === 'male';
    const border = isMale ? '#0369a1' : '#be185d';
    const headerBg = isMale ? '#e0f2fe' : '#fce7f3';
    const cardBg = m.isDeceased ? '#fafaf9' : '#ffffff';

    lines.push(
      `<rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="10" fill="${cardBg}" stroke="${border}" stroke-width="1.8" />`
    );
    lines.push(
      `<rect x="${x + 1}" y="${y + 1}" width="${CARD_W - 2}" height="24" rx="9" fill="${headerBg}" />`
    );
    lines.push(
      `<text x="${x + 10}" y="${y + 17}" font-family="sans-serif" font-size="10.5" font-weight="bold" fill="${border}">Đời ${
        m.generation || 1
      } • ${isMale ? 'Nam' : 'Nữ'}</text>`
    );

    lines.push(
      `<text x="${x + CARD_W / 2}" y="${y + 46}" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1c1917">${escapeXml(
        m.fullName
      )}</text>`
    );

    if (showDates) {
      const dateStr =
        m.birthDate || m.deathDate
          ? `${m.birthDate || '?'} – ${m.isDeceased ? m.deathDate || '?' : 'Nay'}`
          : m.isDeceased
          ? 'Đã mất'
          : '';
      if (dateStr) {
        lines.push(
          `<text x="${x + CARD_W / 2}" y="${y + 65}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#57534e">${escapeXml(
            dateStr
          )}</text>`
        );
      }
    }

    if (showRole && m.role) {
      lines.push(
        `<text x="${x + CARD_W / 2}" y="${y + 82}" text-anchor="middle" font-family="sans-serif" font-size="10.5" font-style="italic" fill="#92400e">${escapeXml(
          m.role
        )}</text>`
      );
    }
  });

  lines.push('</g></svg>');
  return { svg: lines.join('\n'), width: totalW, height: totalH };
}

export function downloadSvg(tree, options) {
  const { svg } = buildTreeSvgString(tree, options);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${slugify(tree.name)}.svg`);
}

export function downloadPng(tree, options) {
  const { svg, width, height } = buildTreeSvgString(tree, options);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    canvas.toBlob((pngBlob) => {
      if (pngBlob) {
        triggerDownload(pngBlob, `${slugify(tree.name)}.png`);
      }
    }, 'image/png');
  };
  img.src = url;
}

export function exportTreeToExcel(tree) {
  const rows = Object.values(tree.members || {})
    .sort((a, b) => (a.generation || 1) - (b.generation || 1) || (a.order || 1) - (b.order || 1))
    .map((m) => {
      const father = m.fatherId ? tree.members[m.fatherId]?.fullName || '' : '';
      const mother = m.motherId ? tree.members[m.motherId]?.fullName || '' : '';
      const spouses = (m.spouseIds || [])
        .map((sid) => tree.members[sid]?.fullName)
        .filter(Boolean)
        .join(', ');
      return {
        ID: m.id,
        'Họ và tên': m.fullName,
        'Tên thường gọi': m.nickname || '',
        'Giới tính': m.gender === 'male' ? 'Nam' : 'Nữ',
        Đời: m.generation || 1,
        'Thứ tự': m.order || 1,
        'Là tổ gốc': m.isRoot ? 'Có' : '',
        Cha: father,
        Mẹ: mother,
        'Vợ/Chồng': spouses,
        'Chức danh / Vai trò': m.role || '',
        'Ngày sinh': m.birthDate || '',
        'Ngày mất': m.deathDate || '',
        'Đã mất': m.isDeceased ? 'Có' : 'Không',
        'Điện thoại': m.phone || '',
        'Địa chỉ': m.address || '',
        'Học vấn': m.education || '',
        'Tiểu sử': m.biography || '',
      };
    });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'ThanhVien');
  XLSX.writeFile(wb, `${slugify(tree.name)}.xlsx`);
}

export async function importMembersFromExcel(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);

  const members = {};
  const byName = {};

  // Pass 1: create members
  rows.forEach((r, idx) => {
    const fullName = String(r['Họ và tên'] || r['HoTen'] || r.fullName || '').trim();
    if (!fullName) return;
    const id = String(r.ID || `imp_${Date.now()}_${idx}`);
    const genderRaw = String(r['Giới tính'] || r.gender || 'Nam').toLowerCase();
    const isFemale = genderRaw.includes('nữ') || genderRaw.includes('nu') || genderRaw === 'female';
    const member = createEmptyMember({
      id,
      fullName,
      nickname: String(r['Tên thường gọi'] || ''),
      gender: isFemale ? 'female' : 'male',
      generation: Number(r['Đời'] || r.generation || 1) || 1,
      order: Number(r['Thứ tự'] || r.order || 1) || 1,
      isRoot: String(r['Là tổ gốc'] || '').toLowerCase() === 'có' || idx === 0,
      role: String(r['Chức danh / Vai trò'] || ''),
      birthDate: String(r['Ngày sinh'] || ''),
      deathDate: String(r['Ngày mất'] || ''),
      isDeceased: String(r['Đã mất'] || '').toLowerCase() === 'có',
      phone: String(r['Điện thoại'] || ''),
      address: String(r['Địa chỉ'] || ''),
      education: String(r['Học vấn'] || ''),
      biography: String(r['Tiểu sử'] || ''),
    });
    members[id] = member;
    byName[fullName.toLowerCase()] = member;
  });

  // Pass 2: link father, mother, spouses by name
  rows.forEach((r) => {
    const fullName = String(r['Họ và tên'] || r['HoTen'] || r.fullName || '').trim();
    const m = byName[fullName.toLowerCase()];
    if (!m) return;
    const fatherName = String(r['Cha'] || '').trim().toLowerCase();
    const motherName = String(r['Mẹ'] || '').trim().toLowerCase();
    if (fatherName && byName[fatherName]) m.fatherId = byName[fatherName].id;
    if (motherName && byName[motherName]) m.motherId = byName[motherName].id;
    const spouseNames = String(r['Vợ/Chồng'] || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    spouseNames.forEach((sn) => {
      const sp = byName[sn];
      if (sp && !m.spouseIds.includes(sp.id)) {
        m.spouseIds.push(sp.id);
        if (!sp.spouseIds.includes(m.id)) sp.spouseIds.push(m.id);
      }
    });
  });

  return members;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function slugify(str) {
  return String(str || 'gia-pha')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .toLowerCase();
}
