// IndexedDB Database Layer for HyperLocal
const DB_NAME = 'hyperlocal_db';
const DB_VERSION = 1;

let db = null;

// Demo Data
const DEMO_SHOPS = [
  {
    id: 'shop1',
    name: 'Sharma General Store',
    nameHi: 'शर्मा जनरल स्टोर',
    nameMr: 'शर्मा जनरल स्टोअर',
    lat: 19.0760,
    lng: 72.8777,
    phone: '9876543210',
    whatsapp: '9876543210',
    photo: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400',
    rating: 4.5,
    distance: 0.5,
    timing: '7 AM - 10 PM',
    owner: 'Ramesh Sharma'
  },
  {
    id: 'shop2',
    name: 'Patel Kirana Store',
    nameHi: 'पटेल किराना स्टोर',
    nameMr: 'पटेल किराणा स्टोअर',
    lat: 19.0850,
    lng: 72.8900,
    phone: '9876543211',
    whatsapp: '9876543211',
    photo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400',
    rating: 4.2,
    distance: 0.8,
    timing: '6 AM - 11 PM',
    owner: 'Suresh Patel'
  },
  {
    id: 'shop3',
    name: 'Gupta Medical Store',
    nameHi: 'गुप्ता मेडिकल स्टोर',
    nameMr: 'गुप्ता मेडिकल स्टोअर',
    lat: 19.0650,
    lng: 72.8650,
    phone: '9876543212',
    whatsapp: '9876543212',
    photo: 'https://images.unsplash.com/photo-1586015555751-63c29b9a0f98?w=400',
    rating: 4.8,
    distance: 1.2,
    timing: '8 AM - 9 PM',
    owner: 'Vikram Gupta'
  }
];

const DEMO_INVENTORY = [
  // Sharma General Store
  { id: 'inv1', shopId: 'shop1', product: 'दूध (Milk)', productEn: 'Milk', price: 28, stock: 50, barcode: '8901234567890', photo: '🥛', unit: 'packet', category: 'dairy' },
  { id: 'inv2', shopId: 'shop1', product: 'ब्रेड (Bread)', productEn: 'Bread', price: 35, stock: 25, barcode: '8901234567891', photo: '🍞', unit: 'packet', category: 'bakery' },
  { id: 'inv3', shopId: 'shop1', product: 'चावल (Rice)', productEn: 'Rice', price: 55, stock: 100, barcode: '8901234567892', photo: '🍚', unit: 'kg', category: 'grocery' },
  { id: 'inv4', shopId: 'shop1', product: 'आटा (Flour)', productEn: 'Flour', price: 45, stock: 80, barcode: '8901234567893', photo: '🌾', unit: 'kg', category: 'grocery' },
  { id: 'inv5', shopId: 'shop1', product: 'चीनी (Sugar)', productEn: 'Sugar', price: 42, stock: 60, barcode: '8901234567894', photo: '🧂', unit: 'kg', category: 'grocery' },
  { id: 'inv6', shopId: 'shop1', product: 'तेल (Oil)', productEn: 'Oil', price: 180, stock: 30, barcode: '8901234567895', photo: '🫒', unit: 'liter', category: 'grocery' },
  { id: 'inv7', shopId: 'shop1', product: 'दाल (Dal)', productEn: 'Dal', price: 120, stock: 45, barcode: '8901234567896', photo: '🫘', unit: 'kg', category: 'grocery' },
  
  // Patel Kirana Store
  { id: 'inv8', shopId: 'shop2', product: 'दूध (Milk)', productEn: 'Milk', price: 26, stock: 40, barcode: '8901234567890', photo: '🥛', unit: 'packet', category: 'dairy' },
  { id: 'inv9', shopId: 'shop2', product: 'चावल (Rice)', productEn: 'Rice', price: 45, stock: 150, barcode: '8901234567892', photo: '🍚', unit: 'kg', category: 'grocery' },
  { id: 'inv10', shopId: 'shop2', product: 'अंडे (Eggs)', productEn: 'Eggs', price: 72, stock: 200, barcode: '8901234567897', photo: '🥚', unit: 'dozen', category: 'dairy' },
  { id: 'inv11', shopId: 'shop2', product: 'बिस्किट (Biscuits)', productEn: 'Biscuits', price: 20, stock: 100, barcode: '8901234567898', photo: '🍪', unit: 'packet', category: 'snacks' },
  { id: 'inv12', shopId: 'shop2', product: 'साबुन (Soap)', productEn: 'Soap', price: 35, stock: 50, barcode: '8901234567899', photo: '🧼', unit: 'piece', category: 'personal' },
  { id: 'inv13', shopId: 'shop2', product: 'शैम्पू (Shampoo)', productEn: 'Shampoo', price: 85, stock: 30, barcode: '8901234567900', photo: '🧴', unit: 'bottle', category: 'personal' },
  
  // Gupta Medical Store
  { id: 'inv14', shopId: 'shop3', product: 'Paracetamol', productEn: 'Paracetamol', price: 15, stock: 500, barcode: '8901234567901', photo: '💊', unit: 'strip', category: 'medicine' },
  { id: 'inv15', shopId: 'shop3', product: 'Crocin', productEn: 'Crocin', price: 25, stock: 300, barcode: '8901234567902', photo: '💊', unit: 'strip', category: 'medicine' },
  { id: 'inv16', shopId: 'shop3', product: 'ORS', productEn: 'ORS', price: 20, stock: 200, barcode: '8901234567903', photo: '🧃', unit: 'packet', category: 'medicine' },
  { id: 'inv17', shopId: 'shop3', product: 'Band-Aid', productEn: 'Band-Aid', price: 40, stock: 100, barcode: '8901234567904', photo: '🩹', unit: 'pack', category: 'medical' },
  { id: 'inv18', shopId: 'shop3', product: 'Dettol', productEn: 'Dettol', price: 55, stock: 50, barcode: '8901234567905', photo: '🧴', unit: 'bottle', category: 'medical' },
  { id: 'inv19', shopId: 'shop3', product: 'Cotton', productEn: 'Cotton', price: 30, stock: 80, barcode: '8901234567906', photo: '☁️', unit: 'roll', category: 'medical' },
  { id: 'inv20', shopId: 'shop3', product: 'Mask', productEn: 'Mask', price: 10, stock: 500, barcode: '8901234567907', photo: '😷', unit: 'piece', category: 'medical' }
];

const DEMO_KHATA = [
  {
    id: 'khata1',
    shopId: 'shop1',
    customerPhone: '9988776655',
    name: 'Ramesh Kumar',
    balance: 450,
    riskScore: 'green',
    transactions: [
      { date: '2024-01-15', amount: 200, type: 'credit', item: 'दूध, ब्रेड' },
      { date: '2024-01-10', amount: -150, type: 'payment', item: 'Cash Payment' },
      { date: '2024-01-05', amount: 400, type: 'credit', item: 'चावल, आटा' }
    ]
  },
  {
    id: 'khata2',
    shopId: 'shop1',
    customerPhone: '9988776656',
    name: 'Suresh Yadav',
    balance: 1200,
    riskScore: 'yellow',
    transactions: [
      { date: '2024-01-14', amount: 500, type: 'credit', item: 'तेल, दाल' },
      { date: '2024-01-08', amount: 700, type: 'credit', item: 'राशन' }
    ]
  },
  {
    id: 'khata3',
    shopId: 'shop1',
    customerPhone: '9988776657',
    name: 'Priya Sharma',
    balance: 2500,
    riskScore: 'red',
    transactions: [
      { date: '2024-01-12', amount: 800, type: 'credit', item: 'Monthly ration' },
      { date: '2024-01-01', amount: 1700, type: 'credit', item: 'Diwali shopping' }
    ]
  },
  {
    id: 'khata4',
    shopId: 'shop2',
    customerPhone: '9988776658',
    name: 'Amit Singh',
    balance: 320,
    riskScore: 'green',
    transactions: [
      { date: '2024-01-13', amount: 320, type: 'credit', item: 'अंडे, बिस्किट' }
    ]
  },
  {
    id: 'khata5',
    shopId: 'shop2',
    customerPhone: '9988776659',
    name: 'Neha Patel',
    balance: 0,
    riskScore: 'green',
    transactions: [
      { date: '2024-01-11', amount: 200, type: 'credit', item: 'साबुन, शैम्पू' },
      { date: '2024-01-11', amount: -200, type: 'payment', item: 'UPI Payment' }
    ]
  }
];

const DEMO_WISHLIST = [
  { id: 'wish1', customerPhone: '9988776655', type: 'product', itemId: 'inv1', item: 'दूध (Milk)', shop: 'Sharma General Store' },
  { id: 'wish2', customerPhone: '9988776655', type: 'shop', itemId: 'shop2', item: 'Patel Kirana Store' },
  { id: 'wish3', customerPhone: '9988776656', type: 'product', itemId: 'inv14', item: 'Paracetamol', shop: 'Gupta Medical Store' }
];

const DEMO_ANALYTICS = [
  {
    id: 'ana1',
    shopId: 'shop1',
    date: new Date().toISOString().split('T')[0],
    totalSales: 4850,
    profit: 2450,
    peakHour: '18:00-20:00',
    topProducts: ['दूध', 'चावल', 'आटा'],
    transactions: 45,
    yesterdayProfit: 2180,
    weeklyAvg: 2300
  },
  {
    id: 'ana2',
    shopId: 'shop2',
    date: new Date().toISOString().split('T')[0],
    totalSales: 3200,
    profit: 1600,
    peakHour: '17:00-19:00',
    topProducts: ['चावल', 'अंडे', 'बिस्किट'],
    transactions: 32,
    yesterdayProfit: 1450,
    weeklyAvg: 1520
  },
  {
    id: 'ana3',
    shopId: 'shop3',
    date: new Date().toISOString().split('T')[0],
    totalSales: 2100,
    profit: 950,
    peakHour: '10:00-12:00',
    topProducts: ['Paracetamol', 'Crocin', 'ORS'],
    transactions: 28,
    yesterdayProfit: 880,
    weeklyAvg: 900
  }
];

export const initDB = () => {
  return new Promise((resolve, reject) => {
    // For React environment, we'll use in-memory storage with localStorage backup
    try {
      // Initialize demo data in localStorage if not present
      if (!localStorage.getItem('hyperlocal_shops')) {
        localStorage.setItem('hyperlocal_shops', JSON.stringify(DEMO_SHOPS));
      }
      if (!localStorage.getItem('hyperlocal_inventory')) {
        localStorage.setItem('hyperlocal_inventory', JSON.stringify(DEMO_INVENTORY));
      }
      if (!localStorage.getItem('hyperlocal_khata')) {
        localStorage.setItem('hyperlocal_khata', JSON.stringify(DEMO_KHATA));
      }
      if (!localStorage.getItem('hyperlocal_wishlist')) {
        localStorage.setItem('hyperlocal_wishlist', JSON.stringify(DEMO_WISHLIST));
      }
      if (!localStorage.getItem('hyperlocal_analytics')) {
        localStorage.setItem('hyperlocal_analytics', JSON.stringify(DEMO_ANALYTICS));
      }
      resolve(true);
    } catch (error) {
      console.error('Error initializing storage:', error);
      resolve(true); // Still resolve to allow app to work
    }
  });
};

export const getDemoData = async () => {
  return {
    shops: JSON.parse(localStorage.getItem('hyperlocal_shops') || JSON.stringify(DEMO_SHOPS)),
    inventory: JSON.parse(localStorage.getItem('hyperlocal_inventory') || JSON.stringify(DEMO_INVENTORY)),
    khata: JSON.parse(localStorage.getItem('hyperlocal_khata') || JSON.stringify(DEMO_KHATA)),
    wishlist: JSON.parse(localStorage.getItem('hyperlocal_wishlist') || JSON.stringify(DEMO_WISHLIST)),
    analytics: JSON.parse(localStorage.getItem('hyperlocal_analytics') || JSON.stringify(DEMO_ANALYTICS))
  };
};

export const saveData = (key, data) => {
  localStorage.setItem(`hyperlocal_${key}`, JSON.stringify(data));
};

export const getData = (key) => {
  return JSON.parse(localStorage.getItem(`hyperlocal_${key}`) || '[]');
};

export const addItem = (key, item) => {
  const data = getData(key);
  data.push({ ...item, id: `${key}_${Date.now()}` });
  saveData(key, data);
  return data;
};

export const updateItem = (key, id, updates) => {
  const data = getData(key);
  const index = data.findIndex(item => item.id === id);
  if (index !== -1) {
    data[index] = { ...data[index], ...updates };
    saveData(key, data);
  }
  return data;
};

export const deleteItem = (key, id) => {
  const data = getData(key);
  const filtered = data.filter(item => item.id !== id);
  saveData(key, filtered);
  return filtered;
};

export { DEMO_SHOPS, DEMO_INVENTORY, DEMO_KHATA, DEMO_WISHLIST, DEMO_ANALYTICS };