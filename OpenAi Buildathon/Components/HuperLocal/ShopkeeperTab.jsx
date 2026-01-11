import React, { useState, useCallback } from 'react';
import { Plus, Mic, MicOff, TrendingUp, AlertTriangle, Package, Users, ChevronRight, Edit2, Minus, Check, X } from 'lucide-react';
import { saveData } from './database';

const TRANSLATIONS = {
  en: {
    myShop: 'My Shop',
    loginPrompt: 'Login as shopkeeper to manage your store',
    voiceOnboard: 'Voice Onboarding',
    speakProducts: 'Say your products...',
    example: 'Example: "I have milk, rice, paracetamol"',
    inventory: 'Inventory',
    addProduct: 'Add Product',
    lowStock: 'Low Stock',
    khata: 'Udhaar Khata',
    totalDue: 'Total Due',
    insights: 'AI Insights',
    todayProfit: "Today's Profit",
    peakHour: 'Peak Hour',
    topProducts: 'Top Products',
    vsYesterday: 'vs yesterday',
    listening: 'Listening...',
    voiceSale: 'Voice Sale Entry',
    speakSale: 'Say: "Ramesh ne 200 ka udhaar liya"',
    riskHigh: 'High Risk',
    riskMedium: 'Medium Risk',
    riskLow: 'Good'
  },
  hi: {
    myShop: 'मेरी दुकान',
    loginPrompt: 'अपनी दुकान manage करने के लिए login करें',
    voiceOnboard: 'आवाज़ से शुरू करें',
    speakProducts: 'अपने products बोलें...',
    example: 'जैसे: "मेरे पास दूध, चावल, पैरासिटामोल है"',
    inventory: 'स्टॉक',
    addProduct: 'Product जोड़ें',
    lowStock: 'कम स्टॉक',
    khata: 'उधार खाता',
    totalDue: 'कुल बकाया',
    insights: 'AI Insights',
    todayProfit: 'आज की कमाई',
    peakHour: 'Peak Hour',
    topProducts: 'Top Products',
    vsYesterday: 'कल से',
    listening: 'सुन रहा हूं...',
    voiceSale: 'आवाज़ से Sale Entry',
    speakSale: 'बोलें: "रमेश ने 200 का उधार लिया"',
    riskHigh: 'ज़्यादा Risk',
    riskMedium: 'Medium Risk',
    riskLow: 'अच्छा'
  },
  mr: {
    myShop: 'माझं दुकान',
    loginPrompt: 'दुकान manage करण्यासाठी login करा',
    voiceOnboard: 'आवाजाने सुरू करा',
    speakProducts: 'तुमचे products बोला...',
    example: 'जसे: "माझ्याकडे दूध, तांदूळ, पॅरासिटामोल आहे"',
    inventory: 'स्टॉक',
    addProduct: 'Product जोडा',
    lowStock: 'कमी स्टॉक',
    khata: 'उधार खाते',
    totalDue: 'एकूण बाकी',
    insights: 'AI Insights',
    todayProfit: 'आजची कमाई',
    peakHour: 'Peak Hour',
    topProducts: 'Top Products',
    vsYesterday: 'कालच्या तुलनेत',
    listening: 'ऐकत आहे...',
    voiceSale: 'आवाजाने Sale Entry',
    speakSale: 'बोला: "रमेशने 200 चं उधार घेतलं"',
    riskHigh: 'जास्त Risk',
    riskMedium: 'Medium Risk',
    riskLow: 'छान'
  }
};

export default function ShopkeeperTab({ language, user, shops, inventory, setInventory, khata, setKhata, analytics }) {
  const [isListening, setIsListening] = useState(false);
  const [voiceMode, setVoiceMode] = useState(null); // 'onboard' | 'sale'
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ product: '', price: '', stock: '' });
  const [activeSection, setActiveSection] = useState('overview'); // overview, inventory, khata

  const t = TRANSLATIONS[language];
  
  // Get current shop data (demo: first shop)
  const currentShop = shops[0];
  const shopInventory = inventory.filter(i => i.shopId === currentShop?.id);
  const shopKhata = khata.filter(k => k.shopId === currentShop?.id);
  const shopAnalytics = analytics.find(a => a.shopId === currentShop?.id);
  
  const lowStockItems = shopInventory.filter(i => i.stock < 10);
  const totalDue = shopKhata.reduce((sum, k) => sum + k.balance, 0);

  const startVoice = useCallback((mode) => {
    setVoiceMode(mode);
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => {
        setIsListening(false);
        setVoiceMode(null);
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        processVoiceInput(transcript, mode);
      };

      recognition.start();
    }
  }, [language]);

  const processVoiceInput = (transcript, mode) => {
    if (mode === 'onboard') {
      // Parse products from voice
      const products = transcript.split(',').map(p => p.trim());
      const newItems = products.map((p, i) => ({
        id: `inv_new_${Date.now()}_${i}`,
        shopId: currentShop.id,
        product: p,
        productEn: p,
        price: Math.floor(Math.random() * 100) + 20,
        stock: Math.floor(Math.random() * 50) + 10,
        photo: '📦',
        unit: 'piece',
        category: 'general'
      }));
      const updated = [...inventory, ...newItems];
      setInventory(updated);
      saveData('inventory', updated);
    } else if (mode === 'sale') {
      // Parse sale from voice (e.g., "Ramesh ne 200 ka udhaar liya")
      const amountMatch = transcript.match(/(\d+)/);
      if (amountMatch) {
        const amount = parseInt(amountMatch[1]);
        const nameMatch = transcript.match(/([a-zA-Z\u0900-\u097F]+)/);
        const customerName = nameMatch ? nameMatch[1] : 'Customer';
        
        // Add to khata
        const newEntry = {
          id: `khata_${Date.now()}`,
          shopId: currentShop.id,
          customerPhone: '9999999999',
          name: customerName,
          balance: amount,
          riskScore: amount > 1000 ? 'yellow' : 'green',
          transactions: [{ date: new Date().toISOString().split('T')[0], amount, type: 'credit', item: 'Voice entry' }]
        };
        const updated = [...khata, newEntry];
        setKhata(updated);
        saveData('khata', updated);
      }
    }
  };

  const handleAddProduct = () => {
    if (!newProduct.product || !newProduct.price) return;
    
    const item = {
      id: `inv_${Date.now()}`,
      shopId: currentShop.id,
      product: newProduct.product,
      productEn: newProduct.product,
      price: parseInt(newProduct.price),
      stock: parseInt(newProduct.stock) || 10,
      photo: '📦',
      unit: 'piece',
      category: 'general'
    };
    const updated = [...inventory, item];
    setInventory(updated);
    saveData('inventory', updated);
    setNewProduct({ product: '', price: '', stock: '' });
    setShowAddProduct(false);
  };

  const updateStock = (itemId, change) => {
    const updated = inventory.map(i => 
      i.id === itemId ? { ...i, stock: Math.max(0, i.stock + change) } : i
    );
    setInventory(updated);
    saveData('inventory', updated);
  };

  if (!user || user.role !== 'shopkeeper') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <span className="text-6xl mb-4">🏪</span>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t.myShop}</h2>
        <p className="text-gray-500 text-center">{t.loginPrompt}</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Shop Header */}
      <div className="bg-gradient-to-r from-[#FF6B35] to-[#FF8F65] rounded-2xl p-4 text-white">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-3xl">🏪</span>
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-lg">{currentShop?.name}</h2>
            <p className="text-white/80 text-sm">{currentShop?.timing}</p>
          </div>
        </div>
      </div>

      {/* Voice Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => startVoice('onboard')}
          className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
            isListening && voiceMode === 'onboard' 
              ? 'border-[#FF6B35] bg-orange-50' 
              : 'border-gray-200'
          }`}
        >
          {isListening && voiceMode === 'onboard' ? (
            <MicOff className="w-6 h-6 text-[#FF6B35] animate-pulse" />
          ) : (
            <Mic className="w-6 h-6 text-gray-600" />
          )}
          <span className="text-sm font-medium">{t.voiceOnboard}</span>
          <span className="text-xs text-gray-500">{isListening && voiceMode === 'onboard' ? t.listening : t.example}</span>
        </button>
        
        <button
          onClick={() => startVoice('sale')}
          className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
            isListening && voiceMode === 'sale' 
              ? 'border-[#4CAF50] bg-green-50' 
              : 'border-gray-200'
          }`}
        >
          {isListening && voiceMode === 'sale' ? (
            <MicOff className="w-6 h-6 text-[#4CAF50] animate-pulse" />
          ) : (
            <Mic className="w-6 h-6 text-gray-600" />
          )}
          <span className="text-sm font-medium">{t.voiceSale}</span>
          <span className="text-xs text-gray-500">{isListening && voiceMode === 'sale' ? t.listening : t.speakSale}</span>
        </button>
      </div>

      {/* AI Insights Card */}
      {shopAnalytics && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🤖</span>
            <h3 className="font-bold">{t.insights}</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-xl p-3">
              <p className="text-xs text-gray-500">{t.todayProfit}</p>
              <p className="text-2xl font-bold text-[#4CAF50]">₹{shopAnalytics.profit.toLocaleString()}</p>
              <p className={`text-xs ${shopAnalytics.profit > shopAnalytics.yesterdayProfit ? 'text-green-600' : 'text-red-600'}`}>
                {shopAnalytics.profit > shopAnalytics.yesterdayProfit ? '↑' : '↓'} 
                {Math.abs(Math.round((shopAnalytics.profit - shopAnalytics.yesterdayProfit) / shopAnalytics.yesterdayProfit * 100))}% {t.vsYesterday}
              </p>
            </div>
            
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-500">{t.peakHour}</p>
              <p className="text-xl font-bold text-blue-600">⏰ {shopAnalytics.peakHour}</p>
              <p className="text-xs text-gray-500">{shopAnalytics.transactions} sales</p>
            </div>
          </div>
          
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">{t.topProducts}</p>
            <div className="flex flex-wrap gap-2">
              {shopAnalytics.topProducts.map((p, i) => (
                <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <button 
          onClick={() => setActiveSection('inventory')}
          className="bg-white rounded-xl border border-gray-100 p-3 text-center"
        >
          <Package className="w-5 h-5 mx-auto text-gray-600" />
          <p className="text-lg font-bold mt-1">{shopInventory.length}</p>
          <p className="text-xs text-gray-500">{t.inventory}</p>
        </button>
        
        <button 
          onClick={() => setActiveSection('inventory')}
          className="bg-red-50 rounded-xl border border-red-100 p-3 text-center"
        >
          <AlertTriangle className="w-5 h-5 mx-auto text-red-500" />
          <p className="text-lg font-bold mt-1 text-red-600">{lowStockItems.length}</p>
          <p className="text-xs text-red-500">{t.lowStock}</p>
        </button>
        
        <button 
          onClick={() => setActiveSection('khata')}
          className="bg-orange-50 rounded-xl border border-orange-100 p-3 text-center"
        >
          <Users className="w-5 h-5 mx-auto text-[#FF6B35]" />
          <p className="text-lg font-bold mt-1 text-[#FF6B35]">₹{totalDue.toLocaleString()}</p>
          <p className="text-xs text-gray-500">{t.totalDue}</p>
        </button>
      </div>

      {/* Inventory Section */}
      <div className="bg-white rounded-2xl border border-gray-100">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-bold flex items-center gap-2">
            📦 {t.inventory}
          </h3>
          <button 
            onClick={() => setShowAddProduct(true)}
            className="bg-[#FF6B35] text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> {t.addProduct}
          </button>
        </div>
        
        {/* Add Product Form */}
        {showAddProduct && (
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <div className="grid grid-cols-3 gap-2 mb-3">
              <input
                type="text"
                placeholder="Product name"
                value={newProduct.product}
                onChange={(e) => setNewProduct({...newProduct, product: e.target.value})}
                className="col-span-3 border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="₹ Price"
                value={newProduct.price}
                onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Stock"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button onClick={handleAddProduct} className="flex-1 bg-[#4CAF50] text-white rounded-lg">
                  <Check className="w-4 h-4 mx-auto" />
                </button>
                <button onClick={() => setShowAddProduct(false)} className="flex-1 bg-gray-200 rounded-lg">
                  <X className="w-4 h-4 mx-auto" />
                </button>
              </div>
            </div>
          </div>
        )}
        
        <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
          {shopInventory.slice(0, 10).map(item => (
            <div key={item.id} className="p-3 flex items-center gap-3">
              <span className="text-2xl">{item.photo}</span>
              <div className="flex-1">
                <p className="font-medium text-sm">{item.product}</p>
                <p className="text-xs text-gray-500">₹{item.price}/{item.unit}</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => updateStock(item.id, -1)}
                  className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className={`min-w-[40px] text-center font-medium ${item.stock < 10 ? 'text-red-600' : ''}`}>
                  {item.stock}
                </span>
                <button 
                  onClick={() => updateStock(item.id, 1)}
                  className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Khata Section */}
      <div className="bg-white rounded-2xl border border-gray-100">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-bold flex items-center gap-2">
            📒 {t.khata}
          </h3>
          <span className="text-sm text-gray-500">{shopKhata.length} customers</span>
        </div>
        
        <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
          {shopKhata.map(entry => (
            <div key={entry.id} className="p-3 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                entry.riskScore === 'red' ? 'bg-red-100' :
                entry.riskScore === 'yellow' ? 'bg-yellow-100' : 'bg-green-100'
              }`}>
                <span className="text-lg">👤</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{entry.name}</p>
                <p className="text-xs text-gray-500">
                  {entry.transactions.length} transactions
                </p>
              </div>
              <div className="text-right">
                <p className={`font-bold ${entry.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {entry.balance > 0 ? `₹${entry.balance}` : '✓ Paid'}
                </p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  entry.riskScore === 'red' ? 'bg-red-100 text-red-700' :
                  entry.riskScore === 'yellow' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-green-100 text-green-700'
                }`}>
                  {entry.riskScore === 'red' ? t.riskHigh :
                   entry.riskScore === 'yellow' ? t.riskMedium : t.riskLow}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}