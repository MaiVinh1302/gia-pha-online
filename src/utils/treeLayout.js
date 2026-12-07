export const CARD_W = 184;
export const CARD_H = 98;
export const SPOUSE_GAP = 26;
export const SIBLING_GAP = 36;
export const GEN_GAP = 74;
export const CANVAS_PAD = 60;

/**
 * Computes a clean hierarchical layout for a family tree.
 * Supports multiple spouses and sorts siblings by `order` ascending (left to right).
 */
export function computeTreeLayout(membersMap, { publicOnly = false } = {}) {
  const allMembers = Object.values(membersMap || {}).filter(
    (m) => !publicOnly || !m.hideOnPublic
  );
  if (allMembers.length === 0) {
    return {
      nodes: [],
      spouseLinks: [],
      parentChildLinks: [],
      width: 600,
      height: 400,
    };
  }

  const visibleById = Object.fromEntries(allMembers.map((m) => [m.id, m]));

  // Find root bloodline member: explicitly isRoot, or lowest generation with no parents
  let root =
    allMembers.find((m) => m.isRoot) ||
    allMembers
      .filter((m) => !m.fatherId && !m.motherId)
      .sort((a, b) => (a.generation || 1) - (b.generation || 1) || (a.order || 1) - (b.order || 1))[0] ||
    allMembers[0];

  const visited = new Set();

  function getBloodChildren(member) {
    return allMembers
      .filter(
        (m) =>
          (m.fatherId === member.id || m.motherId === member.id) &&
          !visited.has(m.id)
      )
      .sort((a, b) => (a.order || 1) - (b.order || 1) || a.fullName.localeCompare(b.fullName));
  }

  function buildUnit(member) {
    visited.add(member.id);
    const spouses = (member.spouseIds || [])
      .map((sid) => visibleById[sid])
      .filter((s) => s && !visited.has(s.id));
    spouses.forEach((s) => visited.add(s.id));

    const children = getBloodChildren(member).map((child) => buildUnit(child));

    const coupleWidth =
      (1 + spouses.length) * CARD_W + spouses.length * SPOUSE_GAP;
    const childrenWidth =
      children.length > 0
        ? children.reduce((sum, c) => sum + c.subtreeWidth, 0) +
          (children.length - 1) * SIBLING_GAP
        : 0;

    return {
      member,
      spouses,
      children,
      coupleWidth,
      childrenWidth,
      subtreeWidth: Math.max(coupleWidth, childrenWidth),
    };
  }

  const rootUnit = buildUnit(root);

  const nodes = [];
  const spouseLinks = [];
  const parentChildLinks = [];
  let maxRight = 0;
  let maxBottom = 0;

  function assignPositions(unit, startX, y) {
    const coupleStartX = startX + (unit.subtreeWidth - unit.coupleWidth) / 2;

    const primaryNode = {
      member: unit.member,
      x: coupleStartX,
      y,
      isSpouse: false,
    };
    nodes.push(primaryNode);

    const spouseNodes = unit.spouses.map((sp, idx) => {
      const sx = coupleStartX + (idx + 1) * (CARD_W + SPOUSE_GAP);
      const sNode = { member: sp, x: sx, y, isSpouse: true };
      nodes.push(sNode);
      spouseLinks.push({
        fromX: coupleStartX + idx * (CARD_W + SPOUSE_GAP) + CARD_W,
        toX: sx,
        y: y + CARD_H / 2,
        primaryId: unit.member.id,
        spouseId: sp.id,
      });
      return sNode;
    });

    maxRight = Math.max(maxRight, coupleStartX + unit.coupleWidth);
    maxBottom = Math.max(maxBottom, y + CARD_H);

    if (unit.children.length > 0) {
      const childY = y + CARD_H + GEN_GAP;
      let curX = startX + (unit.subtreeWidth - unit.childrenWidth) / 2;

      unit.children.forEach((childUnit) => {
        const childPos = assignPositions(childUnit, curX, childY);
        // Determine anchor X from parent couple: midpoint between primary and matching spouse if present
        const otherParentId =
          childUnit.member.fatherId === unit.member.id
            ? childUnit.member.motherId
            : childUnit.member.fatherId;
        const matchingSpouse = spouseNodes.find((sn) => sn.member.id === otherParentId);

        const anchorX = matchingSpouse
          ? (primaryNode.x + CARD_W / 2 + matchingSpouse.x + CARD_W / 2) / 2
          : primaryNode.x + CARD_W / 2;

        parentChildLinks.push({
          parentX: anchorX,
          parentY: matchingSpouse ? y + CARD_H / 2 : y + CARD_H,
          childX: childPos.x + CARD_W / 2,
          childY,
          busY: y + CARD_H + GEN_GAP / 2,
        });

        curX += childUnit.subtreeWidth + SIBLING_GAP;
      });
    }

    return primaryNode;
  }

  assignPositions(rootUnit, CANVAS_PAD, CANVAS_PAD);

  return {
    nodes,
    spouseLinks,
    parentChildLinks,
    width: Math.max(680, maxRight + CANVAS_PAD),
    height: Math.max(440, maxBottom + CANVAS_PAD),
  };
}
