import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminPage = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: '',
    price: '',
    image: '',
    category: 'Tost'
  });
  const [editId, setEditId] = useState(null); // Düzenlenen ürünün ID'si

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products`);
      setProducts(res.data);
    } catch (error) {
      console.error('Hata:', error);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // Güncelleme İşlemi (PUT)
        await axios.put(`${API_URL}/api/products/${editId}`, form);
        setEditId(null); // Edit modundan çık
      } else {
        // Yeni Ekleme İşlemi (POST)
        await axios.post(`${API_URL}/api/products`, form);
      }
      
      fetchProducts();
      setForm({ name: '', price: '', image: '', category: 'Tost' }); // Formu temizle
    } catch (error) {
      alert('İşlem sırasında hata oluştu.');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category
    });
    setEditId(product._id);
    // Sayfanın başına kaydır
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setForm({ name: '', price: '', image: '', category: 'Tost' });
    setEditId(null);
  };

  const handleDelete = async (id) => {
    if(window.confirm('Silmek istediğine emin misin?')) {
      try {
        await axios.delete(`${API_URL}/api/products/${id}`);
        fetchProducts();
      } catch (error) {
        console.error('Silme hatası:', error);
      }
    }
  };

  return (
    <div className="page-container admin-page">
      <div className="admin-panel">
        <div className="admin-header">
          <h2>{editId ? '✏️ Ürünü Düzenle' : '✨ Yeni Ürün Ekle'}</h2>
          {editId && <button onClick={handleCancelEdit} className="cancel-btn">İptal</button>}
        </div>
        
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <input type="text" name="name" placeholder="Ürün Adı" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <input type="number" name="price" placeholder="Fiyat (TL)" value={form.price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <input type="text" name="image" placeholder="Resim URL" value={form.image} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="Tost">Tost</option>
              <option value="İçecek">İçecek</option>
              <option value="Tatlı">Tatlı</option>
            </select>
          </div>
          <button type="submit" className={editId ? 'update-btn' : 'add-btn'}>
            {editId ? 'Güncelle' : 'Kaydet'}
          </button>
        </form>
      </div>

      <div className="product-list-panel">
        <h2>📦 Mevcut Ürünler</h2>
        <ul className="admin-product-list">
          {products.map(p => (
            <li key={p._id}>
              <div className="product-info-group">
                <img src={p.image} alt={p.name} onError={(e) => e.target.src = 'https://placehold.co/50?text=Resim'} />
                <span>{p.name} - <strong>{p.price} ₺</strong></span>
              </div>
              <div className="product-actions">
                <button onClick={() => handleEdit(p)} className="edit-btn">Düzenle</button>
                <button onClick={() => handleDelete(p._id)} className="delete-btn">Sil</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminPage;
