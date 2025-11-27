import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders/history`);
      setHistory(res.data);
    } catch (error) {
      console.error('Geçmiş alınamadı:', error);
    }
  };

  const calculateTotalRevenue = () => {
    return history.reduce((acc, order) => acc + order.totalAmount, 0);
  };

  return (
    <div className="page-container history-page">
      <div className="dashboard-summary">
        <div className="summary-card">
          <h3>Toplam Ciro</h3>
          <p>{calculateTotalRevenue()} ₺</p>
        </div>
        <div className="summary-card">
          <h3>Toplam İşlem</h3>
          <p>{history.length} Adet</p>
        </div>
      </div>

      <div className="history-list-container">
        <h2>📅 Geçmiş İşlemler</h2>
        <table className="history-table">
          <thead>
            <tr>
              <th>Tarih</th>
              <th>Masa</th>
              <th>Tutar</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            {history.map(order => (
              <tr key={order._id}>
                <td>{new Date(order.completedAt).toLocaleString('tr-TR')}</td>
                <td>Masa {order.tableId}</td>
                <td className="price-cell">{order.totalAmount} ₺</td>
                <td><span className="badge completed">Ödendi</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryPage;

