export default function Home() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: '48px', textAlign: 'center' }}>
      <h1>RG Automotive — API Server</h1>
      <p style={{ color: '#666', marginTop: '12px' }}>
        Endpoints disponibles :
      </p>
      <ul style={{ listStyle: 'none', marginTop: '24px', lineHeight: '2' }}>
        <li><code>POST /api/lead</code> — Formulaire dépôt-vente &amp; handoff widget</li>
        <li><code>POST /api/chat</code> — Agent RG Automotive (streaming SSE)</li>
      </ul>
    </main>
  );
}
