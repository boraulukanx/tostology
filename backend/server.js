const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Bağlantısı
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ HATA: MONGO_URI tanımlanmamış! Lütfen .env dosyasını kontrol edin.');
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB Bağlantısı Başarılı'))
  .catch((err) => console.error('❌ MongoDB Bağlantı Hatası:', err));

// --- MODELLER ---

// Ürün Modeli
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, default: 'Genel' }
});
const Product = mongoose.model('Product', productSchema);

// Sipariş (Masa) Modeli
const orderSchema = new mongoose.Schema({
  tableId: { type: Number, required: true }, // 1, 2, 3... 7
  items: [{
    name: String,
    price: Number,
    quantity: Number
  }],
  totalAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'completed'], default: 'active' }, // active: Açık Masa, completed: Ödenmiş
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});
const Order = mongoose.model('Order', orderSchema);


// --- ROTALAR ---

// 1. Tüm ürünleri getir
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Yeni ürün ekle
app.post('/api/products', async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. Ürün sil
app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Ürün silindi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Ürün güncelle
app.put('/api/products/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// --- SİPARİŞ & MASA ROTALARI ---

// 5. Tüm açık masaları getir (Anasayfa için)
app.get('/api/orders/active', async (req, res) => {
  try {
    const activeOrders = await Order.find({ status: 'active' });
    res.json(activeOrders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Belirli bir masanın açık siparişini getir
app.get('/api/orders/table/:tableId', async (req, res) => {
  try {
    const order = await Order.findOne({ tableId: req.params.tableId, status: 'active' });
    res.json(order || { items: [], totalAmount: 0 }); // Sipariş yoksa boş döndür
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 7. Masaya Sipariş Kaydet / Güncelle
app.post('/api/orders/save', async (req, res) => {
  const { tableId, items, totalAmount } = req.body;
  
  try {
    // Masanın açık siparişi var mı?
    let order = await Order.findOne({ tableId, status: 'active' });

    if (order) {
      // Varsa güncelle
      order.items = items;
      order.totalAmount = totalAmount;
      await order.save();
    } else {
      // Yoksa yeni oluştur
      order = new Order({ tableId, items, totalAmount, status: 'active' });
      await order.save();
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 8. Ödeme Al (Masayı Kapat)
app.post('/api/orders/pay', async (req, res) => {
  const { tableId } = req.body;
  try {
    const order = await Order.findOne({ tableId, status: 'active' });
    if (order) {
      order.status = 'completed';
      order.completedAt = new Date();
      await order.save();
      res.json({ message: 'Hesap kapatıldı', order });
    } else {
      res.status(404).json({ message: 'Açık sipariş bulunamadı' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 9. Geçmiş Siparişler (Dashboard)
app.get('/api/orders/history', async (req, res) => {
  try {
    const history = await Order.find({ status: 'completed' }).sort({ completedAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server çalışıyor: Port ${PORT}`);
});
