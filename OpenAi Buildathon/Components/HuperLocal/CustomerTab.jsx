import React, { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Star, Phone, MessageCircle, Navigation, Mic, MicOff, Heart, Clock, Bike } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    findNearby: 'Find Nearby',
    searchPlaceholder: 'Search products or shops...',
    voiceSearch: 'Voice Search',
    listening: 'Listening...',
    nearbyShops: 'Nearby Shops',
    km: 'km away',
    call: 'Call',
    whatsapp: 'WhatsApp',
    navigate: 'Navigate',
    products: 'Products',
    delivery: 'Delivery',
    deliveryFee: '₹10 delivery',
    callShopBoy: 'Call Shop Boy',
    openNow: 'Open Now',
    searchResults: 'Search Results'
  },
  hi: {
    findNearby: 'पास में खोजें',
    searchPlaceholder: 'Products या दुकान खोजें...',
    voiceSearch: 'आवाज़ से खोजें',
    listening: 'सुन रहा हूं...',
    nearbyShops: 'पास की दुकानें',
    km: 'km दूर',
    call: 'कॉल',
    whatsapp: 'WhatsApp',
    navigate: 'रास्ता',
    products: 'Products',
    delivery: 'Delivery',
    deliveryFee: '₹10 delivery',
    callShopBoy: 'Shop Boy को बुलाएं',
    openNow: 'अभी खुला है',
    searchResults: 'खोज के नतीजे'
  },
  mr: {
    findNearby: 'जवळ शोधा',
    searchPlaceholder: 'Products किंवा दुकान शोधा...',
    voiceSearch: 'आवाजाने शोधा',
    listening: 'ऐकत आहे...',
    nearbyShops: 'जवळची दुकाने',
    km: 'km दूर',
    call: 'कॉल',
    whatsapp: 'WhatsApp',
    navigate: 'रस्ता',
    products: 'Products',
    delivery: 'Delivery',
    deliveryFee: '₹10 delivery',
    callShopBoy: 'Shop Boy ला बोलवा',
    openNow: 'आता उघडं आहे',
    searchResults: 'शोधाचे निकाल'
  }
};

export default function CustomerTab({ language, shops, inventory, wishlist, setWishlist }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);

  const t = TRANSLATIONS[language];

  // Sort shops by distance
  const sortedShops = [...shops].sort((a, b) => a.distance - b.distance);

  const startVoiceSearch = useCallback(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        performSearch(transcript);
      };

      recognition.start();
    }
  }, [language]);

  const performSearch = (query) => {
    const lowerQuery = query.toLowerCase();
    const results = [];
    
    inventory.forEach(item => {
      const matchesProduct = 
        item.product.toLowerCase().includes(lowerQuery) ||
        item.productEn.toLowerCase().includes(lowerQuery);
      
      if (matchesProduct) {
        const shop = shops.find(s => s.id === item.shopId);
        if (shop) {
          results.push({ ...item, shop });
        }
      }
    });
    
    // Sort by distance
    results.sort((a, b) => a.shop.distance - b.shop.distance);
    setSearchResults(results);
  };

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length > 1) {
      performSearch(query);
    } else {
      setSearchResults([]);
    }
  };

  const toggleWishlist = (item, type = 'product') => {
    const exists = wishlist.find(w => w.itemId === item.id);
    if (exists) {
      setWishlist(wishlist.filter(w => w.itemId !== item.id));
    } else {
      setWishlist([...wishlist, {
        id: `wish_${Date.now()}`,
        customerPhone: '9999999999',
        type,
        itemId: item.id,
        item: type === 'product' ? item.product : item.name,
        shop: item.shop?.name || item.name
      }]);
    }
  };

  const isInWishlist = (itemId) => wishlist.some(w => w.itemId === itemId);

  const getShopName = (shop, lang) => {
    if (lang === 'hi' && shop.nameHi) return shop.nameHi;
    if (lang === 'mr' && shop.nameMr) return shop.nameMr;
    return shop.name;
  };

  return (
    <div className="p-4 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <div className="flex items-center gap-2 bg-white rounded-2xl border border-gray-200 p-2">
          <Search className="w-5 h-5 text-gray-400 ml-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent py-2 focus:outline-none text-sm"
          />
          <button
            onClick={startVoiceSearch}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
        {isListening && (
          <p className="text-center text-sm text-[#FF6B35] mt-2 animate-pulse">{t.listening}</p>
        )}
      </div>

      {/* Quick Search Suggestions */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {['दूध 🥛', 'Rice 🍚', 'Medicine 💊', 'Bread 🍞', 'Oil 🫒'].map(item => (
          <button
            key={item}
            onClick={() => {
              setSearchQuery(item.split(' ')[0]);
              performSearch(item.split(' ')[0]);
            }}
            className="bg-gray-100 px-4 py-2 rounded-full text-sm whitespace-nowrap"
          >
            {item}
          </button>
        ))}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            🔍 {t.searchResults}
          </h3>
          {searchResults.map(result => (
            <div key={result.id} className="bg-white rounded-xl border border-gray-100 p-3">
              <div className="flex items-start gap-3">
                <span className="text-3xl">{result.photo}</span>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{result.product}</p>
                      <p className="text-lg font-bold text-[#FF6B35]">₹{result.price}/{result.unit}</p>
                    </div>
                    <button onClick={() => toggleWishlist(result)}>
                      <Heart className={`w-5 h-5 ${isInWishlist(result.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                    <MapPin className="w-4 h-4" />
                    <span>{result.shop.name}</span>
                    <span>•</span>
                    <span>{result.shop.distance} {t.km}</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <a 
                      href={`tel:${result.shop.phone}`}
                      className="flex-1 bg-[#4CAF50] text-white py-2 rounded-lg text-center text-sm flex items-center justify-center gap-1"
                    >
                      <Phone className="w-4 h-4" /> {t.call}
                    </a>
                    <a
                      href={`https://wa.me/91${result.shop.whatsapp}`}
                      className="flex-1 bg-[#25D366] text-white py-2 rounded-lg text-center text-sm flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-4 h-4" /> WA
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Nearby Shops */}
      {searchResults.length === 0 && (
        <div className="space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            📍 {t.nearbyShops}
          </h3>
          {sortedShops.map(shop => {
            const shopItems = inventory.filter(i => i.shopId === shop.id);
            return (
              <div 
                key={shop.id} 
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
                onClick={() => setSelectedShop(selectedShop?.id === shop.id ? null : shop)}
              >
                {/* Shop Header */}
                <div className="p-4">
                  <div className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={shop.photo} alt={shop.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-gray-900 truncate">{getShopName(shop, language)}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="ml-1">{shop.rating}</span>
                            </div>
                            <span>•</span>
                            <span>{shop.distance} km</span>
                          </div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleWishlist(shop, 'shop'); }}>
                          <Heart className={`w-5 h-5 ${isInWishlist(shop.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {t.openNow}
                        </span>
                        <span className="text-xs text-gray-500">{shop.timing}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-3">
                    <a 
                      href={`tel:${shop.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 bg-[#4CAF50] text-white py-2.5 rounded-xl text-center text-sm font-medium flex items-center justify-center gap-1"
                    >
                      <Phone className="w-4 h-4" /> {t.call}
                    </a>
                    <a
                      href={`https://wa.me/91${shop.whatsapp}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 bg-[#25D366] text-white py-2.5 rounded-xl text-center text-sm font-medium flex items-center justify-center gap-1"
                    >
                      💬 {t.whatsapp}
                    </a>
                    <a
                      href={`https://maps.google.com/?q=${shop.lat},${shop.lng}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-12 bg-blue-500 text-white py-2.5 rounded-xl flex items-center justify-center"
                    >
                      <Navigation className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Expanded Products */}
                {selectedShop?.id === shop.id && (
                  <div className="border-t border-gray-100 p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-sm">{t.products}</h5>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setShowDeliveryModal(true); }}
                        className="bg-[#FF6B35] text-white px-3 py-1 rounded-lg text-xs flex items-center gap-1"
                      >
                        <Bike className="w-3 h-3" /> {t.callShopBoy}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {shopItems.slice(0, 6).map(item => (
                        <div key={item.id} className="bg-white rounded-lg p-2 flex items-center gap-2">
                          <span className="text-xl">{item.photo}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs truncate">{item.product}</p>
                            <p className="text-sm font-bold text-[#FF6B35]">₹{item.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delivery Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-3xl p-6">
            <div className="text-center">
              <span className="text-5xl mb-4 block">🛵</span>
              <h3 className="text-xl font-bold mb-2">{t.callShopBoy}</h3>
              <p className="text-gray-500 mb-4">{t.deliveryFee}</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowDeliveryModal(false)}
                  className="flex-1 border border-gray-200 py-3 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <a 
                  href="tel:9999999999"
                  className="flex-1 bg-[#4CAF50] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" /> Call Now
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}