import React, { useState, useEffect, useCallback } from 'react';
import { Store, User, Scan, Star, MessageCircle, Phone, Globe, X, Mic, Send, MicOff, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ShopkeeperTab from '@/components/hyperlocal/ShopkeeperTab';
import CustomerTab from '@/components/hyperlocal/CustomerTab';
import ScannerTab from '@/components/hyperlocal/ScannerTab';
import WishlistTab from '@/components/hyperlocal/WishlistTab';
import AIBotTab from '@/components/hyperlocal/AIBotTab';
import { initDB, getDemoData } from '@/components/hyperlocal/database';

const LANGUAGES = {
  en: { name: 'English', flag: '🇬🇧' },
  hi: { name: 'हिंदी', flag: '🇮🇳' },
  mr: { name: 'मराठी', flag: '🇮🇳' }
};

const TRANSLATIONS = {
  en: {
    shopkeeper: 'Shop',
    customer: 'Buy',
    scanner: 'Scan',
    wishlist: 'Saved',
    aiBot: 'Help',
    login: 'Login',
    aiGreeting: 'Namaste! How can I help you today?',
    typeMessage: 'Type or speak...',
    listening: 'Listening...'
  },
  hi: {
    shopkeeper: 'दुकान',
    customer: 'खरीदें',
    scanner: 'स्कैन',
    wishlist: 'सेव्ड',
    aiBot: 'मदद',
    login: 'लॉगिन',
    aiGreeting: 'नमस्ते! मैं आज आपकी कैसे मदद कर सकता हूं?',
    typeMessage: 'टाइप करें या बोलें...',
    listening: 'सुन रहा हूं...'
  },
  mr: {
    shopkeeper: 'दुकान',
    customer: 'खरेदी',
    scanner: 'स्कॅन',
    wishlist: 'सेव्ड',
    aiBot: 'मदत',
    login: 'लॉगिन',
    aiGreeting: 'नमस्कार! मी आज तुमची कशी मदत करू शकतो?',
    typeMessage: 'टाइप करा किंवा बोला...',
    listening: 'ऐकत आहे...'
  }
};

export default function HyperLocal() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('customer');
  const [language, setLanguage] = useState('hi');
  const [user, setUser] = useState(null);
  const [showAIOrb, setShowAIOrb] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [dbReady, setDbReady] = useState(false);
  const [shops, setShops] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [khata, setKhata] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [analytics, setAnalytics] = useState([]);

  const t = TRANSLATIONS[language];

  // Initialize database and load demo data
  useEffect(() => {
    const init = async () => {
      await initDB();
      const data = await getDemoData();
      setShops(data.shops);
      setInventory(data.inventory);
      setKhata(data.khata);
      setWishlist(data.wishlist);
      setAnalytics(data.analytics);
      setDbReady(true);
    };
    init();

    // Check for saved session
    const savedUser = localStorage.getItem('hyperlocal_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      // Set initial tab based on role
      if (userData.role === 'shopkeeper') {
        setActiveTab('shopkeeper');
      } else {
        setActiveTab('customer');
      }
    } else {
      // Redirect to welcome/login if not authenticated
      navigate(createPageUrl('Welcome'));
    }
  }, [navigate]);

  // Voice recognition
  const startListening = useCallback(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setAiInput(transcript);
      };
      recognition.onerror = () => setIsListening(false);

      recognition.start();
    } else {
      alert('Voice recognition not supported');
    }
  }, [language]);

  // AI Intent Processing (Offline-first)
  const processAIIntent = (message) => {
    const lowerMsg = message.toLowerCase();
    
    // Product search intents
    if (lowerMsg.includes('दूध') || lowerMsg.includes('milk') || lowerMsg.includes('दूध कुठे')) {
      return { intent: 'search_product', entities: { product: 'दूध (Milk)' }, response: 'आपके पास 3 दुकानों में दूध उपलब्ध है। सबसे नजदीक: Sharma General Store (500m)' };
    }
    if (lowerMsg.includes('paracetamol') || lowerMsg.includes('medicine') || lowerMsg.includes('दवाई')) {
      return { intent: 'search_product', entities: { product: 'Paracetamol' }, response: 'Paracetamol मिळेल Gupta Medical Store मध्ये - ₹15 per strip. Call करायचा का?' };
    }
    if (lowerMsg.includes('rice') || lowerMsg.includes('चावल') || lowerMsg.includes('तांदूळ')) {
      return { intent: 'search_product', entities: { product: 'Rice' }, response: '3 दुकानों में चावल है। Patel Kirana - ₹45/kg सबसे सस्ता है।' };
    }
    
    // Udhaar intents
    if (lowerMsg.includes('udhaar') || lowerMsg.includes('उधार') || lowerMsg.includes('credit')) {
      return { intent: 'add_udhaar', entities: {}, response: 'उधार entry करने के लिए बोलें: "रमेश ने 200 रुपये का उधार लिया"' };
    }
    
    // Profit intents
    if (lowerMsg.includes('profit') || lowerMsg.includes('कमाई') || lowerMsg.includes('नफा')) {
      return { intent: 'show_profit', entities: {}, response: '📊 आज की कमाई: ₹2,450\n📈 कल से 12% ज्यादा\n⏰ Peak hour: 6-8 PM' };
    }
    
    // Peak hour
    if (lowerMsg.includes('peak') || lowerMsg.includes('busy') || lowerMsg.includes('भीड़')) {
      return { intent: 'show_peak_hour', entities: {}, response: '⏰ आपकी दुकान 6-8 PM में सबसे busy रहती है। इस समय staff बढ़ाएं।' };
    }
    
    // Stock intents
    if (lowerMsg.includes('stock') || lowerMsg.includes('inventory') || lowerMsg.includes('माल')) {
      return { intent: 'show_stock', entities: {}, response: '⚠️ Low stock alerts:\n• दूध - 5 packets बचे\n• ब्रेड - 3 पैकेट बचे\n• अंडे - 10 बचे' };
    }

    // Default response
    return { 
      intent: 'general', 
      entities: {}, 
      response: language === 'hi' 
        ? 'मैं समझ गया। आप किसी product को search करना चाहते हैं, उधार entry करना चाहते हैं, या profit देखना चाहते हैं?'
        : language === 'mr'
        ? 'मला समजलं. तुम्हाला product शोधायचा आहे, उधार entry करायची आहे, किंवा नफा बघायचा आहे?'
        : 'I understand. Would you like to search for a product, add credit entry, or check profit?'
    };
  };

  const sendAIMessage = () => {
    if (!aiInput.trim()) return;
    
    const userMessage = { role: 'user', content: aiInput };
    const aiResult = processAIIntent(aiInput);
    const aiMessage = { role: 'ai', content: aiResult.response, intent: aiResult.intent };
    
    setAiMessages(prev => [...prev, userMessage, aiMessage]);
    setAiInput('');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hyperlocal_user');
    navigate(createPageUrl('Welcome'));
  };

  // Filter tabs based on user role
  const allTabs = [
    { id: 'shopkeeper', icon: Store, label: t.shopkeeper, emoji: '🏪', roles: ['shopkeeper'] },
    { id: 'customer', icon: User, label: t.customer, emoji: '👤', roles: ['customer'] },
    { id: 'scanner', icon: Scan, label: t.scanner, emoji: '📱', roles: ['customer', 'shopkeeper'] },
    { id: 'wishlist', icon: Star, label: t.wishlist, emoji: '⭐', roles: ['customer'] },
    { id: 'aiBot', icon: MessageCircle, label: t.aiBot, emoji: '💬', roles: ['customer', 'shopkeeper'] }
  ];
  
  const tabs = user ? allTabs.filter(tab => tab.roles.includes(user.role)) : [];

  const renderTab = () => {
    const props = { language, t, user, shops, setShops, inventory, setInventory, khata, setKhata, wishlist, setWishlist, analytics, setAnalytics };
    
    switch (activeTab) {
      case 'shopkeeper':
        return <ShopkeeperTab {...props} />;
      case 'customer':
        return <CustomerTab {...props} />;
      case 'scanner':
        return <ScannerTab {...props} />;
      case 'wishlist':
        return <WishlistTab {...props} />;
      case 'aiBot':
        return <AIBotTab {...props} aiMessages={aiMessages} setAiMessages={setAiMessages} processAIIntent={processAIIntent} />;
      default:
        return <CustomerTab {...props} />;
    }
  };

  if (!dbReady) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🏪</div>
          <p className="text-gray-600 font-medium">Loading HyperLocal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col" style={{ fontFamily: "'Inter', 'Noto Sans Devanagari', sans-serif" }}>
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏪</span>
          <span className="font-bold text-lg text-gray-900">HyperLocal</span>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="flex bg-gray-100 rounded-lg p-1 text-xs">
            {Object.entries(LANGUAGES).map(([code, { name }]) => (
              <button
                key={code}
                onClick={() => setLanguage(code)}
                className={`px-2 py-1 rounded-md transition-all ${
                  language === code ? 'bg-[#FF6B35] text-white' : 'text-gray-600'
                }`}
              >
                {code === 'en' ? 'En' : code === 'hi' ? 'हि' : 'म'}
              </button>
            ))}
          </div>
          
          {/* WhatsApp */}
          <a href="https://wa.me/919999999999" className="text-[#25D366] text-xl">
            💬
          </a>
          
          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-lg text-sm">
                <span>{user.role === 'shopkeeper' ? '🏪' : '👤'}</span>
                <span className="text-gray-700">{user.phone.slice(-4)}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderTab()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 z-40">
        <div className="flex justify-around items-center max-w-lg mx-auto">
          {tabs.map(({ id, label, emoji }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
                activeTab === id 
                  ? 'bg-[#FF6B35] text-white' 
                  : 'text-gray-500'
              }`}
            >
              <span className="text-xl">{emoji}</span>
              <span className="text-xs mt-0.5 font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Floating AI Orb */}
      <button
        onClick={() => setShowAIOrb(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-br from-[#FF6B35] to-[#FF8F65] rounded-full flex items-center justify-center shadow-lg z-50 animate-pulse"
      >
        <span className="text-2xl">🤖</span>
      </button>

      {/* AI Chat Modal */}
      {showAIOrb && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-3xl max-h-[80vh] flex flex-col animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                <span className="font-bold">AI Assistant</span>
              </div>
              <button onClick={() => setShowAIOrb(false)} className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {aiMessages.length === 0 && (
                <div className="bg-gray-100 rounded-2xl rounded-tl-none p-3 max-w-[85%]">
                  <p className="text-gray-700">{t.aiGreeting}</p>
                </div>
              )}
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] p-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-[#FF6B35] text-white ml-auto rounded-tr-none'
                      : 'bg-gray-100 text-gray-700 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
              ))}
            </div>
            
            {/* Input */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-center gap-2">
                <button
                  onClick={startListening}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendAIMessage()}
                  placeholder={isListening ? t.listening : t.typeMessage}
                  className="flex-1 bg-white border border-gray-200 rounded-full px-4 py-3 text-sm focus:outline-none focus:border-[#FF6B35]"
                />
                <button
                  onClick={sendAIMessage}
                  className="w-12 h-12 bg-[#FF6B35] text-white rounded-full flex items-center justify-center"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}