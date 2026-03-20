import { Outlet } from 'react-router';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="11" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
            <circle cx="12" cy="6" r="1.2" fill="currentColor" />
            <circle cx="12" cy="18" r="1.2" fill="currentColor" />
            <circle cx="6" cy="12" r="1.2" fill="currentColor" />
            <circle cx="18" cy="12" r="1.2" fill="currentColor" />
            <circle cx="8.2" cy="8.2" r="1" fill="currentColor" />
            <circle cx="15.8" cy="8.2" r="1" fill="currentColor" />
            <circle cx="8.2" cy="15.8" r="1" fill="currentColor" />
            <circle cx="15.8" cy="15.8" r="1" fill="currentColor" />
          </svg>
          <h1>Speaker Grill Generator</h1>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
