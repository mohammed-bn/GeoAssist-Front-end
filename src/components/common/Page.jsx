export default function Page({ title, actions, children }) {
  return (
    <main className="page">
      <header className="page-header">
        <h1>{title}</h1>
        {actions}
      </header>
      {children}
    </main>
  )
}
