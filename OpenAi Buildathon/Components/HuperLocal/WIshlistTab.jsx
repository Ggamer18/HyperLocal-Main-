import React, { useState } from 'react';
import { Heart, Bell, Trash2, Phone, Gift, Star, ChevronRight, Check } from 'lucide-react';
import { saveData } from './database';

const TRANSLATIONS = {
  en: {
    wishlist: 'My Wishlist',
    savedProducts: 'Saved Products',
    savedShops: 'Saved Shops',
    noItems: 'No items saved yet',
    startSaving: 'Start saving products and shops you like',
    notifyStock: 'Notify when back in stock',
    remove: 'Remove',
    loyalty: 'Loyalty Rewards',
    buyGet: 'Buy 10 Get 1 FREE',
    progress: 'purchases made',
    almostThere: 'Almost there!',
    claimed: 'Claimed!',
    claimReward: 'Claim Reward'
  },
  hi: {
    wishlist: 'मेरी Wishlist',
    savedProducts: 'Save किए Products',
    savedShops: 'Save की दुकानें',
    noItems: 'अभी कुछ save नहीं किया',
    startSaving: 'पसंद के products और दुकानें save करें',
    notifyStock: 'Stock आने पर बताएं',
    remove: 'हटाएं',
    loyalty: 'Loyalty Rewards',
    buyGet: '10 खरीदें 1 FREE पाएं',
    progress: 'खरीदी हुई',
    almostThere: 'बस थोड़ा और!',
    claimed: 'Claim हो गया!',
    claimReward: 'Reward लें'
  },
  mr: {
    wishlist: 'माझी Wishlist',
    savedProducts: 'Save केलेले Products',
    savedShops: 'Save केलेली दुकाने',
    noItems: 'अजून काही save केलं नाही',
    startSaving: 'आवडीचे products आणि दुकाने save करा',
    notifyStock: 'Stock आल्यावर कळवा',
    remove: 'काढा',
    loyalty: 'Loyalty Rewards',
    buyGet: '10 घ्या 1 FREE मिळवा',
    progress: 'खरेदी केली',
    almostThere: 'जवळजवळ झालं!',
    claimed: 'Claim झालं!',
    claimReward: 'Reward घ्या'
  }
};

export default function WishlistTab({ language, wishlist, setWishlist, shops, inventory }) {
  const [activeTab, setActiveTab] = useState('products');
  const [notifyEnabled, setNotifyEnabled] = useState({});
  const [loyaltyProgress, setLoyaltyProgress] = useState(7); // Demo: 7 out of 10
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const t = TRANSLATIONS[language];

  const products = wishlist.filter(w => w.type === 'product');
  const savedShops = wishlist.filter(w => w.type === 'shop');

  const removeItem = (id) => {
    const updated = wishlist.filter(w => w.id !== id);
    setWishlist(updated);
    saveData('wishlist', updated);
  };

  const toggleNotify = (id) => {
    setNotifyEnabled(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const claimReward = () => {
    setRewardClaimed(true);
    setTimeout(() => {
      setLoyaltyProgress(0);
      setRewardClaimed(false);
    }, 3000);
  };

  const getProductDetails = (itemId) => {
    return inventory.find(i => i.id === itemId);
  };

  const getShopDetails = (itemId) => {
    return shops.find(s => s.id === itemId);
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center">
        <span className="text-4xl mb-2 block">⭐</span>
        <h2 className="text-xl font-bold">{t.wishlist}</h2>
      </div>

      {/* Loyalty Card */}
      <div className="bg-gradient-to-r from-[#FF6B35] to-[#FF8F65] rounded-2xl p-4 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Gift className="w-6 h-6" />
          <div>
            <h3 className="font-bold">{t.loyalty}</h3>
            <p className="text-sm text-white/80">{t.buyGet}</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="bg-white/20 rounded-full h-3 mb-2">
          <div 
            className="bg-white rounded-full h-full transition-all duration-500"
            style={{ width: `${(loyaltyProgress / 10) * 100}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <p className="text-sm">
            <span className="font-bold">{loyaltyProgress}/10</span> {t.progress}
          </p>
          {loyaltyProgress >= 10 ? (
            rewardClaimed ? (
              <span className="bg-white text-[#FF6B35] px-4 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1">
                <Check className="w-4 h-4" /> {t.claimed}
              </span>
            ) : (
              <button 
                onClick={claimReward}
                className="bg-white text-[#FF6B35] px-4 py-1.5 rounded-lg text-sm font-bold"
              >
                🎁 {t.claimReward}
              </button>
            )
          ) : loyaltyProgress >= 7 ? (
            <span className="text-sm text-white/80">{t.almostThere} 🔥</span>
          ) : null}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'products' ? 'bg-white shadow-sm' : 'text-gray-600'
          }`}
        >
          📦 {t.savedProducts} ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('shops')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'shops' ? 'bg-white shadow-sm' : 'text-gray-600'
          }`}
        >
          🏪 {t.savedShops} ({savedShops.length})
        </button>
      </div>

      {/* Content */}
      {activeTab === 'products' ? (
        products.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl mb-4 block">💝</span>
            <p className="text-gray-500">{t.noItems}</p>
            <p className="text-sm text-gray-400 mt-1">{t.startSaving}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map(item => {
              const product = getProductDetails(item.itemId);
              return (
                <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{product?.photo || '📦'}</span>
                    <div className="flex-1">
                      <h4 className="font-medium">{item.item}</h4>
                      <p className="text-sm text-gray-500">{item.shop}</p>
                      {product && (
                        <p className="text-lg font-bold text-[#FF6B35] mt-1">₹{product.price}/{product.unit}</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {/* Notify Button */}
                  <button
                    onClick={() => toggleNotify(item.id)}
                    className={`mt-3 w-full py-2 rounded-lg text-sm flex items-center justify-center gap-2 transition-all ${
                      notifyEnabled[item.id]
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <Bell className={`w-4 h-4 ${notifyEnabled[item.id] ? 'fill-green-700' : ''}`} />
                    {notifyEnabled[item.id] ? '🔔 Notification On' : t.notifyStock}
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : (
        savedShops.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl mb-4 block">🏪</span>
            <p className="text-gray-500">{t.noItems}</p>
            <p className="text-sm text-gray-400 mt-1">{t.startSaving}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedShops.map(item => {
              const shop = getShopDetails(item.itemId);
              return (
                <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden">
                      {shop?.photo ? (
                        <img src={shop.photo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🏪</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{item.item}</h4>
                      {shop && (
                        <>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span>{shop.rating}</span>
                            <span>•</span>
                            <span>{shop.distance} km</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{shop.timing}</p>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {/* Action Buttons */}
                  {shop && (
                    <div className="flex gap-2 mt-3">
                      <a 
                        href={`tel:${shop.phone}`}
                        className="flex-1 bg-[#4CAF50] text-white py-2 rounded-lg text-center text-sm flex items-center justify-center gap-1"
                      >
                        <Phone className="w-4 h-4" /> Call
                      </a>
                      <a
                        href={`https://wa.me/91${shop.whatsapp}`}
                        className="flex-1 bg-[#25D366] text-white py-2 rounded-lg text-center text-sm flex items-center justify-center gap-1"
                      >
                        💬 WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}