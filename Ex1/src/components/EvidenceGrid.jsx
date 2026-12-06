function EvidenceCard({ clip }) {
  return (
    <article className="evidence-card">
      <h3>{clip.title}</h3>
    </article>
  );
}

export function EvidenceGrid({ clips, page, pageSize = 6, onPageChange }) {
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const startIdx = (page - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);

  if (clips.length === 0) {
    return <p>Chưa có clip nào.</p>;
  }

  return (
    <div className="evidence-container">
      <div className="grid-layout">
        {visibleItems.map((clip) => (
          <EvidenceCard key={clip._id} clip={clip} />
        ))}
      </div>

      <nav className="pagination" aria-label="Phân trang clip">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Trước
        </button>

        <span>Trang {page}/{totalPages}</span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
        </button>
      </nav>
    </div>
  );
}