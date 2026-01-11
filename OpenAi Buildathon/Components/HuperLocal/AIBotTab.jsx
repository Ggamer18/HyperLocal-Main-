import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Search, Package, TrendingUp, Clock, MapPin, Sparkles } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    aiAssistant: 'AI Assistant',
    greeting: 'Namaste! I am your HyperLocal AI assistant. I can help you with:',
    features: [
      'Find products near you',
      'Add udhaar/credit entries',
      'Check your profits',
      'Find peak hours',
      'Manage inventory'
    ],
    typeMessage: 'Type or speak your question...',
    listening: 'Listening...',
    quickActions: 'Quick Actions',
    searchProduct: 'Search Product',
    addUdhaar: 'Add Udhaar',
    checkProfit: 'Check Profit',
    findShop: 'Find Shop',
    offlineMode: 'Offline Mode Active',
    onlineMode: 'Online - AI Enhanced'
  },
  hi: {
    aiAssistant: 'AI Assistant',
    greeting: 'नमस्ते! मैं आपका HyperLocal AI assistant हूं। मैं आपकी मदद कर सकता हूं:',
    features: [
      'पास में products खोजना',
      'उधार entry करना',
      'अपनी कमाई देखना',
      'Peak hours जानना',
      'Inventory manage करना'
    ],
    typeMessage: 'अपना सवाल टाइप करें या बोलें...',
    listening: 'सुन रहा हूं...',
    quickActions: 'जल्दी से करें',
    searchProduct: 'Product खोजें',
    addUdhaar: 'उधार जोड़ें',
    checkProfit: 'कमाई देखें',
    findShop: 'दुकान खोजें',
    offlineMode: 'Offline Mode चालू है',
    onlineMode: 'Online - AI Enhanced'
  },
  mr: {
    aiAssistant: 'AI Assistant',
    greeting: 'नमस्कार! मी तुमचा HyperLocal AI assistant आहे. मी तुम्हाला मदत करू शकतो:',
    features: [
      'जवळ products शोधणे',
      'उधार entry करणे',
      'तुमचा नफा बघणे',
      'Peak hours जाणून घेणे',
      'Inventory manage करणे'
    ],
    typeMessage: 'तुमचा प्रश्न टाइप करा किंवा बोला...',
    listening: 'ऐकत आहे...',
    quickActions: 'पटकन करा',
    searchProduct: 'Product शोधा',
    addUdhaar: 'उधार जोडा',
    checkProfit: 'नफा बघा',
    findShop: 'दुकान शोधा',
    offlineMode: 'Offline Mode चालू आहे',
    onlineMode: 'Online - AI Enhanced'
  }
};

const QUICK_PROMPTS = {
  en: {
    searchProduct: 'Where can I find milk nearby?',
    addUdhaar: 'Ramesh took 200 rupees credit',
    checkProfit: 'Show me today\'s profit',
    findShop: 'Find nearest medical store'
  },
  hi: {
    searchProduct: 'पास में दूध कहां मिलेगा?',
    addUdhaar: 'रमेश ने 200 रुपये का उधार लिया',
    checkProfit: 'आज की कमाई दिखाओ',
    findShop: 'पास का medical store खोजो'
  },
  mr: {
    searchProduct: 'जवळ दूध कुठे मिळेल?',
    addUdhaar: 'रमेशने 200 रुपये उधार घेतले',
    checkProfit: 'आजचा नफा दाखवा',
    findShop: 'जवळचं medical store शोधा'
  }
};

export default function AIBotTab({ language, aiMessages, setAiMessages, processAIIntent }) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const messagesEndRef = useRef(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const prompts = QUICK_PROMPTS[language] || QUICK_PROMPTS.en;

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  const startVoice = useCallback(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        sendMessage(transcript);
      };
      recognition.onerror = () => setIsListening(false);

      recognition.start();
    } else {
      alert('Voice recognition not supported');
    }
  }, [language]);

  const sendMessage = (messageText) => {
    const text = messageText || input;
    if (!text.trim()) return;

    const userMessage = { role: 'user', content: text };
    const aiResult = processAIIntent(text);
    const aiMessage = { 
      role: 'ai', 
      content: aiResult.response, 
      intent: aiResult.intent,
      entities: aiResult.entities 
    };

    setAiMessages(prev => [...prev, userMessage, aiMessage]);
    setInput('');
  };

  const handleQuickAction = (action) => {
    const promptText = prompts[action];
    setInput(promptText);
    sendMessage(promptText);
  };

  const getIntentIcon = (intent) => {
    switch (intent) {
      case 'search_product': return <Search className="w-4 h-4" />;
      case 'add_udhaar': return <Package className="w-4 h-4" />;
      case 'show_profit': return <TrendingUp className="w-4 h-4" />;
      case 'show_peak_hour': return <Clock className="w-4 h-4" />;
      case 'show_stock': return <Package className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#FF6B35] to-[#FF8F65] rounded-xl flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h2 className="font-bold">{t.aiAssistant}</h2>
              <p className={`text-xs flex items-center gap-1 ${isOnline ? 'text-green-600' : 'text-gray-500'}`}>
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                {isOnline ? t.onlineMode : t.offlineMode}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Welcome Message */}
        {aiMessages.length === 0 && (
          <div className="space-y-4">
            <div className="bg-gray-100 rounded-2xl rounded-tl-none p-4 max-w-[90%]">
              <p className="text-gray-700 mb-3">{t.greeting}</p>
              <ul className="space-y-2">
                {t.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-[#FF6B35]">✓</span> {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Actions */}
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">{t.quickActions}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleQuickAction('searchProduct')}
                  className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-2 text-left"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Search className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium">{t.searchProduct}</span>
                </button>
                
                <button
                  onClick={() => handleQuickAction('addUdhaar')}
                  className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-2 text-left"
                >
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-orange-600" />
                  </div>
                  <span className="text-sm font-medium">{t.addUdhaar}</span>
                </button>
                
                <button
                  onClick={() => handleQuickAction('checkProfit')}
                  className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-2 text-left"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <span className="text-sm font-medium">{t.checkProfit}</span>
                </button>
                
                <button
                  onClick={() => handleQuickAction('findShop')}
                  className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-2 text-left"
                >
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium">{t.findShop}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {aiMessages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl ${
                msg.role === 'user'
                  ? 'bg-[#FF6B35] text-white rounded-tr-none'
                  : 'bg-gray-100 text-gray-700 rounded-tl-none'
              }`}
            >
              {msg.role === 'ai' && msg.intent && (
                <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                  {getIntentIcon(msg.intent)}
                  <span>{msg.intent.replace(/_/g, ' ')}</span>
                </div>
              )}
              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <div className="flex items-center gap-2">
          <button
            onClick={startVoice}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={isListening ? t.listening : t.typeMessage}
            className="flex-1 bg-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/30"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim()}
            className="w-12 h-12 bg-[#FF6B35] text-white rounded-xl flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}