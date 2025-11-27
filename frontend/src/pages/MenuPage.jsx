import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MenuPage = () => {
  const { tableId } = useParams(); // URL'den masa numarasını al
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchProducts();
    if (tableId) {
      fetchTableOrder();
    }
  }, [tableId]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products`);
      setProducts(res.data);
    } catch (error) {
      console.error('Ürünler yüklenirken hata:', error);
    }
  };

  const fetchTableOrder = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders/table/${tableId}`);
      if (res.data && res.data.items) {
        setCart(res.data.items);
      }
    } catch (error) {
      console.error('Masa siparişi yüklenemedi:', error);
    }
  };

  // Sepete Ekle (Varsa adedi artır, yoksa ekle)
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.name === product.name);

    if (existingItem) {
      setCart(cart.map(item => 
        item.name === product.name ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { 
        name: product.name, 
        price: product.price, 
        quantity: 1 
      }]);
    }
  };

  const increaseQuantity = (itemName) => {
    setCart(cart.map(item => 
      item.name === itemName ? { ...item, quantity: item.quantity + 1 } : item
    ));
  };

  const decreaseQuantity = (itemName) => {
    const existingItem = cart.find(item => item.name === itemName);
    if (existingItem.quantity === 1) {
      setCart(cart.filter(item => item.name !== itemName));
    } else {
      setCart(cart.map(item => 
        item.name === itemName ? { ...item, quantity: item.quantity - 1 } : item
      ));
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Siparişi Veritabanına Kaydet (Masayı Kapatmadan)
  const saveOrder = async () => {
    try {
      await axios.post(`${API_URL}/api/orders/save`, {
        tableId,
        items: cart,
        totalAmount: calculateTotal()
      });
      alert('Sipariş kaydedildi! ✅');
      navigate('/'); // Masalar sayfasına dön
    } catch (error) {
      console.error('Kaydetme hatası:', error);
      alert('Hata oluştu!');
    }
  };

  // Ödemeyi Al (Masayı Kapat)
  const payOrder = async () => {
    if (window.confirm(`${calculateTotal()} ₺ tutarındaki ödemeyi onaylıyor musunuz? Masa kapanacak.`)) {
      try {
        // Önce son haliyle kaydet, sonra öde
        await axios.post(`${API_URL}/api/orders/save`, {
            tableId,
            items: cart,
            totalAmount: calculateTotal()
        });

        await axios.post(`${API_URL}/api/orders/pay`, { tableId });
        alert('Ödeme alındı, masa kapatıldı! 💵');
        navigate('/');
      } catch (error) {
        console.error('Ödeme hatası:', error);
        alert('Hata oluştu!');
      }
    }
  };

  return (
    <div className="page-container menu-page">
      <div className="products-section">
        <h2>📋 Menü - Masa {tableId}</h2>
        <div className="products-grid">
          {products.map(product => (
            <div key={product._id} className="product-card" onClick={() => addToCart(product)}>
              <div className="card-image">
                <img src={product.image} alt={product.name} onError={(e) => e.target.src = 'https://placehold.co/150x100?text=Resim+Yok'} />
              </div>
              <div className="card-info">
                <h3>{product.name}</h3>
                <p className="price">{product.price} ₺</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="cart-section">
        <h2>🧾 Masa {tableId} Adisyon</h2>
        <div className="cart-items">
          {cart.length === 0 ? (
            <p className="empty-cart">Henüz sipariş yok...</p>
          ) : (
            <ul>
              {cart.map((item, index) => (
                <li key={index} className="cart-item">
                  <div className="cart-item-info">
                    <span>{item.name}</span>
                    <small>{item.price} ₺ x {item.quantity} = <strong>{item.price * item.quantity} ₺</strong></small>
                  </div>
                  <div className="cart-controls">
                    <button className="qty-btn minus" onClick={(e) => { e.stopPropagation(); decreaseQuantity(item.name); }}>➖</button>
                    <span className="qty-val">{item.quantity}</span>
                    <button className="qty-btn plus" onClick={(e) => { e.stopPropagation(); increaseQuantity(item.name); }}>➕</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="cart-footer">
          <h3>Toplam: {calculateTotal()} ₺</h3>
          <div className="action-buttons">
            <button className="save-btn" onClick={saveOrder}>💾 Siparişi Kaydet</button>
            <button className="pay-btn" onClick={payOrder}>✅ Ödemeyi Al</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPage;
