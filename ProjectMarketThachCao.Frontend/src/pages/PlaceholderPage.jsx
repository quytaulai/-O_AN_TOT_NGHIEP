export default function PlaceholderPage({ title }) {
  return (
    <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center', flex: 1 }}>
      <div style={{ 
        maxWidth: '500px', margin: '0 auto', padding: '3rem', 
        backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)'
      }}>
        <div style={{ 
          width: '64px', height: '64px', backgroundColor: 'var(--color-primary-light)', 
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem auto'
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20"></path>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
        </div>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-text-main)' }}>{title}</h1>
        <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
          Giao diện này đang trong quá trình thiết kế và kết nối API. 
          Vui lòng chọn một tính năng khác hoặc quay lại sau nhé!
        </p>
      </div>
    </div>
  );
}
