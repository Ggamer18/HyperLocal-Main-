import React, { useState, useEffect } from 'react';
import { Phone, ArrowRight, Store, User, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const TRANSLATIONS = {
  en: {
    welcome: 'Welcome to HyperLocal',
    tagline: 'Your local kirana store, digitized',
    iAm: 'I am a...',
    shopkeeper: 'Shopkeeper',
    customer: 'Customer',
    shopkeeperDesc: 'I own a kirana store',
    customerDesc: 'I want to buy from stores',
    enterPhone: 'Enter your mobile number',
    sendOtp: 'Send OTP',
    enterOtp: 'Enter OTP',
    otpSent: 'OTP sent to',
    verify: 'Verify & Continue',
    demoOtp: 'Demo OTP: 999999',
    back: 'Back',
    features: {
      shopkeeper: [
        '📊 Track daily sales & profits',
        '📒 Manage udhaar khata',
        '🎤 Voice-based inventory',
        '📈 AI-powered insights'
      ],
      customer: [
        '🔍 Find products nearby',
        '⭐ Save favorite shops',
        '📱 Scan barcodes',
        '🤖 AI shopping assistant'
      ]
    }
  },
  hi: {
    welcome: 'HyperLocal में आपका स्वागत है',
    tagline: 'आपकी किराना दुकान, अब डिजिटल',
    iAm: 'मैं हूं...',
    shopkeeper: 'दुकानदार',
    customer: 'ग्राहक',
    shopkeeperDesc: 'मेरी किराना दुकान है',
    customerDesc: 'मुझे सामान खरीदना है',
    enterPhone: 'अपना मोबाइल नंबर डालें',
    sendOtp: 'OTP भेजें',
    enterOtp: 'OTP डालें',
    otpSent: 'OTP भेजा गया',
    verify: 'वेरीफाई करें और आगे बढ़ें',
    demoOtp: 'Demo OTP: 999999',
    back: 'वापस',
    features: {
      shopkeeper: [
        '📊 रोज की बिक्री और कमाई देखें',
        '📒 उधार खाता manage करें',
        '🎤 आवाज़ से inventory',
        '📈 AI insights'
      ],
      customer: [
        '🔍 पास में products खोजें',
        '⭐ पसंदीदा दुकानें save करें',
        '📱 Barcode scan करें',
        '🤖 AI shopping assistant'
      ]
    }
  },
  mr: {
    welcome: 'HyperLocal मध्ये स्वागत आहे',
    tagline: 'तुमचं किराणा दुकान, आता डिजिटल',
    iAm: 'मी आहे...',
    shopkeeper: 'दुकानदार',
    customer: 'ग्राहक',
    shopkeeperDesc: 'माझं किराणा दुकान आहे',
    customerDesc: 'मला सामान घ्यायचं आहे',
    enterPhone: 'तुमचा मोबाइल नंबर टाका',
    sendOtp: 'OTP पाठवा',
    enterOtp: 'OTP टाका',
    otpSent: 'OTP पाठवला',
    verify: 'व्हेरिफाय करा आणि पुढे जा',
    demoOtp: 'Demo OTP: 999999',
    back: 'मागे',
    features: {
      shopkeeper: [
        '📊 रोजची विक्री आणि नफा बघा',
        '📒 उधार खाते manage करा',
        '🎤 आवाजाने inventory',
        '📈 AI insights'
      ],
      customer: [
        '🔍 जवळ products शोधा',
        '⭐ आवडीची दुकाने save करा',
        '📱 Barcode scan करा',
        '🤖 AI shopping assistant'
      ]
    }
  }
};

const LANGUAGES = {
  en: { name: 'English', flag: '🇬🇧' },
  hi: { name: 'हिंदी', flag: '🇮🇳' },
  mr: { name: 'मराठी', flag: '🇮🇳' }
};

export default function Welcome() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('hi');
  const [step, setStep] = useState('role'); // role, phone, otp
  const [selectedRole, setSelectedRole] = useState(null);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const t = TRANSLATIONS[language];

  // Check if already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('hyperlocal_user');
    if (savedUser) {
      navigate(createPageUrl('HyperLocal'));
    }
  }, [navigate]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep('phone');
  };

  const handleSendOtp = () => {
    if (phone.length !== 10) {
      setError('Please enter valid 10-digit number');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    if (otp === '999999') {
      // Save user session
      const userData = {
        phone,
        role: selectedRole,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem('hyperlocal_user', JSON.stringify(userData));
      
      // Navigate to main app
      navigate(createPageUrl('HyperLocal'));
    } else {
      setError('Invalid OTP. Use 999999 for demo');
    }
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 flex flex-col"
      style={{ fontFamily: "'Inter', 'Noto Sans Devanagari', sans-serif" }}
    >
      {/* Language Switcher */}
      <div className="absolute top-4 right-4 flex bg-white rounded-lg shadow-sm p-1 text-xs z-10">
        {Object.entries(LANGUAGES).map(([code, { name }]) => (
          <button
            key={code}
            onClick={() => setLanguage(code)}
            className={`px-3 py-1.5 rounded-md transition-all ${
              language === code ? 'bg-[#FF6B35] text-white' : 'text-gray-600'
            }`}
          >
            {code === 'en' ? 'En' : code === 'hi' ? 'हि' : 'म'}
          </button>
        ))}
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo & Welcome */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-[#FF6B35] to-[#FF8F65] rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-4xl">🏪</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t.welcome}</h1>
            <p className="text-gray-500">{t.tagline}</p>
          </div>

          {/* Role Selection */}
          {step === 'role' && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-center text-gray-900 mb-6">{t.iAm}</h2>
              
              {/* Shopkeeper Card */}
              <button
                onClick={() => handleRoleSelect('shopkeeper')}
                className="w-full bg-white rounded-2xl border-2 border-gray-200 hover:border-[#FF6B35] p-6 transition-all hover:shadow-lg group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-3xl">🏪</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{t.shopkeeper}</h3>
                    <p className="text-sm text-gray-500 mb-3">{t.shopkeeperDesc}</p>
                    <div className="space-y-1">
                      {t.features.shopkeeper.map((feature, i) => (
                        <p key={i} className="text-xs text-gray-600">{feature}</p>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#FF6B35] group-hover:translate-x-1 transition-all" />
                </div>
              </button>

              {/* Customer Card */}
              <button
                onClick={() => handleRoleSelect('customer')}
                className="w-full bg-white rounded-2xl border-2 border-gray-200 hover:border-[#4CAF50] p-6 transition-all hover:shadow-lg group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-3xl">👤</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{t.customer}</h3>
                    <p className="text-sm text-gray-500 mb-3">{t.customerDesc}</p>
                    <div className="space-y-1">
                      {t.features.customer.map((feature, i) => (
                        <p key={i} className="text-xs text-gray-600">{feature}</p>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#4CAF50] group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            </div>
          )}

          {/* Phone Number */}
          {step === 'phone' && (
            <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6 animate-fade-in">
              <div className="text-center">
                <div className={`w-16 h-16 ${selectedRole === 'shopkeeper' ? 'bg-orange-100' : 'bg-green-100'} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <span className="text-3xl">{selectedRole === 'shopkeeper' ? '🏪' : '👤'}</span>
                </div>
                <h3 className="font-bold text-lg">
                  {selectedRole === 'shopkeeper' ? t.shopkeeper : t.customer}
                </h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.enterPhone}
                </label>
                <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#FF6B35]">
                  <span className="bg-gray-100 px-4 py-3 text-gray-600 font-medium">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="flex-1 px-4 py-3 text-lg focus:outline-none"
                    maxLength={10}
                    autoFocus
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <div className="flex gap-3">
                <button
                  onClick={() => { setStep('role'); setPhone(''); setError(''); }}
                  className="px-6 py-3 border-2 border-gray-200 rounded-xl font-medium text-gray-700"
                >
                  {t.back}
                </button>
                <button
                  onClick={handleSendOtp}
                  disabled={phone.length !== 10}
                  className="flex-1 bg-[#FF6B35] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {t.sendOtp}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* OTP Verification */}
          {step === 'otp' && (
            <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6 animate-fade-in">
              <div className="text-center">
                <div className={`w-16 h-16 ${selectedRole === 'shopkeeper' ? 'bg-orange-100' : 'bg-green-100'} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <Phone className="w-8 h-8 text-gray-700" />
                </div>
                <p className="text-sm text-gray-600">
                  {t.otpSent} <span className="font-bold">+91 {phone}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.enterOtp}
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-4 text-center text-2xl tracking-widest focus:outline-none focus:border-[#FF6B35]"
                  maxLength={6}
                  autoFocus
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                <p className="text-xs text-yellow-800 text-center">
                  💡 {t.demoOtp}
                </p>
              </div>

              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <div className="flex gap-3">
                <button
                  onClick={() => { setStep('phone'); setOtp(''); setError(''); }}
                  className="px-6 py-3 border-2 border-gray-200 rounded-xl font-medium text-gray-700"
                >
                  {t.back}
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 6}
                  className="flex-1 bg-[#FF6B35] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {t.verify}
                  <Check className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4 text-xs text-gray-500">
        Made with ❤️ for Indian Kirana Stores
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}