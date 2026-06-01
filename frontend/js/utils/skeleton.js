// ═══════════════════════════════════════════════════════════
// Skeleton Loader Generator
// ═══════════════════════════════════════════════════════════

export function createProductCardSkeleton() {
  return `
    <div class="product-card">
      <div class="skeleton skeleton-image"></div>
      <div class="product-card__info">
        <div class="skeleton skeleton-text-sm" style="width:40%"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text" style="width:50%"></div>
        <div class="skeleton skeleton-text-sm" style="width:30%"></div>
      </div>
    </div>
  `;
}

export function createProductGridSkeleton(count = 8) {
  return Array(count).fill(createProductCardSkeleton()).join('');
}

export function createTableRowSkeleton(cols = 5) {
  const cells = Array(cols)
    .fill('<td><div class="skeleton skeleton-text"></div></td>')
    .join('');
  return `<tr>${cells}</tr>`;
}

export function createTableSkeleton(rows = 5, cols = 5) {
  return Array(rows).fill(createTableRowSkeleton(cols)).join('');
}

export function createDashboardCardSkeleton() {
  return `
    <div class="card" style="padding: var(--space-6);">
      <div class="skeleton skeleton-text-sm" style="width:40%"></div>
      <div class="skeleton skeleton-title" style="width:50%; margin-top: var(--space-3)"></div>
      <div class="skeleton skeleton-text" style="width:30%; margin-top: var(--space-2)"></div>
    </div>
  `;
}
