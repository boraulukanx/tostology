import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TablesPage = () => {
  const [activeOrders, setActiveOrders] = useState([]);
  const tables = [1, 2, 3, 4, 5, 6, 7]; // 7 Masa

  useEffect(() => {
    fetchActiveOrders();
  }, []);

  const fetchActiveOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders/active`);
      setActiveOrders(res.data);
    } catch (error) {
      console.error('Masa bilgileri alınamadı:', error);
    }
  };

  const getTableStatus = (tableId) => {
    const order = activeOrders.find(o => o.tableId === tableId);
    return order ? { status: 'occupied', total: order.totalAmount } : { status: 'empty', total: 0 };
  };

  return (
    <div className="page-container tables-page">
      <div className="header-section">
        <h2>🍽️ Masalar</h2>
        <button className="refresh-btn" onClick={fetchActiveOrders}>🔄 Yenile</button>
      </div>
      
      <div className="tables-grid">
        {tables.map(tableId => {
          const { status, total } = getTableStatus(tableId);
          return (
            <Link to={`/menu/${tableId}`} key={tableId} className={`table-card ${status}`}>
              <div className="table-icon">🪑</div>
              <h3>Masa {tableId}</h3>
              {status === 'occupied' ? (
                <div className="table-info">
                  <span className="badge occupied">Dolu</span>
                  <p className="table-total">{total} ₺</p>
                </div>
              ) : (
                <span className="badge empty">Boş</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default TablesPage;

