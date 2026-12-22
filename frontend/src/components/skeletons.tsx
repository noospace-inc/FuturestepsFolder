export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading Future Step">
      {/* Hero Skeleton */}
      <div style={{ background: "linear-gradient(135deg, #eef6ff 0%, #dbeafe 100%)", paddingBlock: "48px 56px" }}>
        <div className="container">
          <div className="fs-skeleton-grid" style={{ alignItems: "center", gap: 32 }}>
            <div>
              <div className="fs-skeleton" style={{ width: 170, height: 28, borderRadius: 999, marginBottom: 18 }} />
              <div className="fs-skeleton" style={{ width: "85%", height: 48, marginBottom: 12 }} />
              <div className="fs-skeleton" style={{ width: "65%", height: 48, marginBottom: 18 }} />
              <div className="fs-skeleton" style={{ width: "90%", height: 18, marginBottom: 8 }} />
              <div className="fs-skeleton" style={{ width: "72%", height: 18, marginBottom: 26 }} />
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <div className="fs-skeleton" style={{ width: 190, height: 46, borderRadius: 999 }} />
                <div className="fs-skeleton" style={{ width: 155, height: 46, borderRadius: 999 }} />
              </div>
            </div>
            <div className="fs-skeleton" style={{ width: "100%", height: 340, borderRadius: 24 }} />
          </div>
        </div>
      </div>

      {/* Search Bar Skeleton */}
      <div className="container" style={{ marginTop: -24, marginBottom: 36 }}>
        <div className="fs-skeleton-card" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 12 }}>
          <div className="fs-skeleton" style={{ height: 44 }} />
          <div className="fs-skeleton" style={{ height: 44 }} />
          <div className="fs-skeleton" style={{ height: 44 }} />
          <div className="fs-skeleton" style={{ width: 110, height: 44, borderRadius: 999 }} />
        </div>
      </div>

      {/* Courses & Services Grid Skeleton */}
      <div className="container fs-skeleton-page">
        <div className="fs-skeleton" style={{ width: 260, height: 32, marginBottom: 20 }} />
        <div className="fs-skeleton-grid">
          {[0, 1, 2, 3].map((idx) => (
            <div className="fs-skeleton-card" key={idx}>
              <div className="fs-skeleton" style={{ width: "100%", height: 170, marginBottom: 14 }} />
              <div className="fs-skeleton" style={{ width: "65%", height: 18, marginBottom: 8 }} />
              <div className="fs-skeleton" style={{ width: "42%", height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container fs-skeleton-page" aria-busy="true" aria-label="Loading page">
      <div className="fs-skeleton" style={{ width: 160, height: 14, marginBottom: 14 }} />
      <div className="fs-skeleton" style={{ width: "58%", maxWidth: 480, height: 42, marginBottom: 14 }} />
      <div className="fs-skeleton" style={{ width: "78%", maxWidth: 640, height: 18, marginBottom: 32 }} />
      <div className="fs-skeleton-grid">
        {[0, 1, 2, 3].map((idx) => (
          <div className="fs-skeleton-card" key={idx}>
            <div className="fs-skeleton" style={{ width: "100%", height: 140, marginBottom: 14 }} />
            <div className="fs-skeleton" style={{ width: "70%", height: 18, marginBottom: 8 }} />
            <div className="fs-skeleton" style={{ width: "45%", height: 14 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DirectorySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading college directory">
      <div style={{ background: "#dce8f8", paddingBlock: "44px 48px" }}>
        <div className="container">
          <div className="fs-skeleton" style={{ width: 150, height: 14, marginBottom: 14 }} />
          <div className="fs-skeleton" style={{ width: "46%", maxWidth: 400, height: 44, marginBottom: 14 }} />
          <div className="fs-skeleton" style={{ width: "68%", maxWidth: 560, height: 18, marginBottom: 24 }} />
          <div className="fs-skeleton" style={{ width: 170, height: 44, borderRadius: 999 }} />
        </div>
      </div>

      <div className="container fs-skeleton-page">
        <div style={{ display: "flex", gap: 28, borderBottom: "1px solid #e2eaf4", paddingBottom: 12, marginBottom: 18 }}>
          <div className="fs-skeleton" style={{ width: 100, height: 22 }} />
          <div className="fs-skeleton" style={{ width: 80, height: 22 }} />
          <div className="fs-skeleton" style={{ width: 140, height: 22 }} />
        </div>
        <div className="fs-skeleton-table">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div className="fs-skeleton-row" key={row}>
              <div className="fs-skeleton" style={{ width: 28, height: 14 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="fs-skeleton" style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0 }} />
                <div className="fs-skeleton" style={{ width: "75%", height: 16 }} />
              </div>
              <div className="fs-skeleton" style={{ width: "70%", height: 14 }} />
              <div className="fs-skeleton" style={{ width: "80%", height: 14 }} />
              <div className="fs-skeleton" style={{ width: 64, height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CollegeDetailSkeleton() {
  return (
    <div className="container fs-skeleton-page" aria-busy="true" aria-label="Loading college profile">
      <div className="fs-skeleton-card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <div className="fs-skeleton" style={{ width: 48, height: 48, borderRadius: 12 }} />
          <div className="fs-skeleton" style={{ width: "55%", height: 28 }} />
        </div>
        <div className="fs-skeleton-grid">
          <div className="fs-skeleton" style={{ width: "100%", height: 240 }} />
          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
            <div className="fs-skeleton" style={{ width: "90%", height: 16 }} />
            <div className="fs-skeleton" style={{ width: "84%", height: 16 }} />
            <div className="fs-skeleton" style={{ width: "78%", height: 16 }} />
            <div className="fs-skeleton" style={{ width: 180, height: 42, marginTop: 10, borderRadius: 999 }} />
          </div>
        </div>
      </div>
      <div className="fs-skeleton-table">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16, paddingBlock: 8 }}>
            <div className="fs-skeleton" style={{ width: "70%", height: 16 }} />
            <div className="fs-skeleton" style={{ width: "90%", height: 16 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "256px minmax(0, 1fr)",
        background: "#eef6ff",
      }}
      aria-busy="true"
      aria-label="Loading admin dashboard"
    >
      <aside style={{ background: "#ffffff", borderRight: "1px solid #d7e5f7", padding: "22px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 26 }}>
          <div className="fs-skeleton" style={{ width: 36, height: 36, borderRadius: 10 }} />
          <div style={{ flex: 1 }}>
            <div className="fs-skeleton" style={{ width: "80%", height: 14, marginBottom: 6 }} />
            <div className="fs-skeleton" style={{ width: "55%", height: 10 }} />
          </div>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div className="fs-skeleton" key={i} style={{ width: "100%", height: 38, borderRadius: 10 }} />
          ))}
        </div>
      </aside>
      <div style={{ padding: "24px 28px", display: "grid", gap: 22, alignContent: "start" }}>
        <div className="fs-skeleton" style={{ width: 220, height: 28 }} />
        <div className="fs-skeleton-grid">
          {[0, 1, 2, 3].map((i) => (
            <div className="fs-skeleton-card" key={i}>
              <div className="fs-skeleton" style={{ width: "55%", height: 12, marginBottom: 12 }} />
              <div className="fs-skeleton" style={{ width: "40%", height: 32, marginBottom: 8 }} />
              <div className="fs-skeleton" style={{ width: "65%", height: 12 }} />
            </div>
          ))}
        </div>
        <div className="fs-skeleton-grid">
          <div className="fs-skeleton-card"><div className="fs-skeleton" style={{ width: "100%", height: 220 }} /></div>
          <div className="fs-skeleton-card"><div className="fs-skeleton" style={{ width: "100%", height: 220 }} /></div>
        </div>
      </div>
    </div>
  );
}
