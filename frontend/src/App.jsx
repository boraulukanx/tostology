import React from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import TablesPage from './pages/TablesPage';
import MenuPage from './pages/MenuPage';
import AdminPage from './pages/AdminPage';
import HistoryPage from './pages/HistoryPage';
import './App.css';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Anasayfada (/) değilsek Geri butonu göster
  const showBackButton = location.pathname !== '/';

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-left">
          {showBackButton && (
            <button className="back-btn" onClick={() => navigate(-1)}>
              ⬅ Geri
            </button>
          )}
          <div className="logo-container">
            <img src="/images/WhatsApp Image 2025-11-27 at 12.40.16.jpeg" alt="Tostology Logo" className="logo-img" />
            <span className="logo-text">Tostology</span>
          </div>
        </div>
        
        <div className="nav-links">
          <Link to="/" className="nav-item">🍽️ Masalar</Link>
          <Link to="/history" className="nav-item">📊 Geçmiş</Link>
          <Link to="/admin" className="nav-item">⚙️ Yönetim</Link>
        </div>
      </nav>
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={<TablesPage />} />
          <Route path="/menu/:tableId" element={<MenuPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
