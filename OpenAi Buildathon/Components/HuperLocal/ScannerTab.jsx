import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Search, AlertCircle, Phone, MapPin, Keyboard } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    scanBarcode: 'Scan Barcode',
    pointCamera: 'Point camera at barcode',
    manualEntry: 'Enter barcode manually',
    enterBarcode: 'Enter barcode number',
    search: 'Search',
    productFound: 'Product Found!',
    availableAt: 'Available at',
    notFound: 'Product not found',
    tryAgain: 'Try scanning again or enter manually',
    emergency: 'Emergency Medicine?',
    findNearby: 'Find nearest medical store',
    scanning: 'Scanning...',
    cameraError: 'Camera not available',
    enableCamera: 'Enable camera to scan barcodes'
  },
  hi: {
    scanBarcode: 'बारकोड स्कैन करें',
    pointCamera: 'कैमरा बारकोड की तरफ करें',
    manualEntry: 'बारकोड manually डालें',
    enterBarcode: 'बारकोड नंबर डालें',
    search: 'खोजें',
    productFound: 'Product मिल गया!',
    availableAt: 'यहां मिलेगा',
    notFound: 'Product नहीं मिला',
    tryAgain: 'दोबारा scan करें या manually डालें',
    emergency: 'Emergency दवाई?',
    findNearby: 'पास का medical store खोजें',
    scanning: 'Scan हो रहा है...',
    cameraError: 'Camera उपलब्ध नहीं है',
    enableCamera: 'Barcode scan करने के लिए camera enable करें'
  },
  mr: {
    scanBarcode: 'बारकोड स्कॅन करा',
    pointCamera: 'कॅमेरा बारकोडकडे करा',
    manualEntry: 'बारकोड manually टाका',
    enterBarcode: 'बारकोड नंबर टाका',
    search: 'शोधा',
    productFound: 'Product सापडला!',
    availableAt: 'येथे मिळेल',
    notFound: 'Product सापडला नाही',
    tryAgain: 'पुन्हा scan करा किंवा manually टाका',
    emergency: 'Emergency औषध?',
    findNearby: 'जवळचं medical store शोधा',
    scanning: 'Scan होत आहे...',
    cameraError: 'Camera उपलब्ध नाही',
    enableCamera: 'Barcode scan करण्यासाठी camera enable करा'
  }
};

export default function ScannerTab({ language, shops, inventory }) {
  const [isScanning, setIsScanning] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const t = TRANSLATIONS[language];

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsScanning(true);
        setCameraError(false);
        
        // Start barcode detection if available
        if ('BarcodeDetector' in window) {
          const barcodeDetector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
          detectBarcode(barcodeDetector);
        } else {
          // Simulate barcode detection after 3 seconds for demo
          setTimeout(() => {
            searchBarcode('8901234567890');
          }, 3000);
        }
      }
    } catch (error) {
      console.error('Camera error:', error);
      setCameraError(true);
    }
  };

  const detectBarcode = async (detector) => {
    if (!videoRef.current || !isScanning) return;
    
    try {
      const barcodes = await detector.detect(videoRef.current);
      if (barcodes.length > 0) {
        searchBarcode(barcodes[0].rawValue);
        stopCamera();
        return;
      }
    } catch (error) {
      console.error('Detection error:', error);
    }
    
    if (isScanning) {
      requestAnimationFrame(() => detectBarcode(detector));
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const searchBarcode = (barcode) => {
    const found = inventory.find(item => item.barcode === barcode);
    
    if (found) {
      const shop = shops.find(s => s.id === found.shopId);
      const otherShops = inventory
        .filter(i => i.barcode === barcode && i.shopId !== found.shopId)
        .map(i => shops.find(s => s.id === i.shopId))
        .filter(Boolean);
      
      setSearchResult({
        found: true,
        product: found,
        shop,
        otherShops
      });
    } else {
      setSearchResult({ found: false });
    }
  };

  const handleManualSearch = () => {
    if (manualBarcode.length >= 8) {
      searchBarcode(manualBarcode);
    }
  };

  const findMedicalStore = () => {
    const medicalShop = shops.find(s => s.name.toLowerCase().includes('medical'));
    if (medicalShop) {
      setSearchResult({
        found: true,
        isEmergency: true,
        shop: medicalShop
      });
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="p-4 space-y-4">
      {/* Scanner Header */}
      <div className="text-center">
        <span className="text-5xl mb-2 block">📱</span>
        <h2 className="text-xl font-bold">{t.scanBarcode}</h2>
        <p className="text-gray-500 text-sm">{t.pointCamera}</p>
      </div>

      {/* Camera View */}
      {!searchResult && (
        <div className="relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden bg-gray-900">
          {isScanning ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              {/* Scan overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-[#FF6B35] rounded-xl relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#FF6B35] rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#FF6B35] rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#FF6B35] rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#FF6B35] rounded-br-xl" />
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-[#FF6B35] animate-pulse" />
                </div>
              </div>
              <button
                onClick={stopCamera}
                className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5 text-white" />
              </button>
              <p className="absolute bottom-4 left-0 right-0 text-center text-white text-sm">
                {t.scanning}
              </p>
            </>
          ) : cameraError ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-white p-6">
              <AlertCircle className="w-12 h-12 mb-4 text-[#FF6B35]" />
              <p className="font-medium mb-2">{t.cameraError}</p>
              <p className="text-sm text-gray-400 text-center">{t.enableCamera}</p>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white">
              <Camera className="w-16 h-16 mb-4 text-gray-500" />
              <button
                onClick={startCamera}
                className="bg-[#FF6B35] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
              >
                <Camera className="w-5 h-5" />
                {t.scanBarcode}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Manual Input Toggle */}
      {!searchResult && (
        <button
          onClick={() => setShowManualInput(!showManualInput)}
          className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-600 flex items-center justify-center gap-2"
        >
          <Keyboard className="w-5 h-5" />
          {t.manualEntry}
        </button>
      )}

      {/* Manual Barcode Input */}
      {showManualInput && !searchResult && (
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value.replace(/\D/g, ''))}
              placeholder={t.enterBarcode}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-[#FF6B35]"
              maxLength={13}
            />
            <button
              onClick={handleManualSearch}
              disabled={manualBarcode.length < 8}
              className="bg-[#FF6B35] text-white px-4 rounded-lg disabled:opacity-50"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
          {/* Demo barcodes */}
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">Try demo barcodes:</p>
            <div className="flex flex-wrap gap-2">
              {['8901234567890', '8901234567901', '8901234567892'].map(code => (
                <button
                  key={code}
                  onClick={() => { setManualBarcode(code); searchBarcode(code); }}
                  className="bg-white border border-gray-200 px-3 py-1 rounded-full text-xs"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Result */}
      {searchResult && (
        <div className="space-y-4">
          {searchResult.found ? (
            <>
              {searchResult.isEmergency ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
                  <span className="text-4xl mb-2 block">🏥</span>
                  <h3 className="font-bold text-lg mb-2">{t.emergency}</h3>
                  <p className="text-gray-600">{searchResult.shop.name}</p>
                  <p className="text-sm text-gray-500 flex items-center justify-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" /> {searchResult.shop.distance} km
                  </p>
                  <a
                    href={`tel:${searchResult.shop.phone}`}
                    className="mt-4 bg-red-500 text-white py-3 px-6 rounded-xl font-bold inline-flex items-center gap-2"
                  >
                    <Phone className="w-5 h-5" /> Call Now
                  </a>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                  <div className="text-center mb-4">
                    <span className="text-4xl">{searchResult.product.photo}</span>
                    <h3 className="font-bold text-lg mt-2">{searchResult.product.product}</h3>
                    <p className="text-2xl font-bold text-[#4CAF50]">₹{searchResult.product.price}/{searchResult.product.unit}</p>
                    <p className="text-green-600 text-sm mt-1">✓ {t.productFound}</p>
                  </div>
                  
                  <div className="bg-white rounded-xl p-3">
                    <p className="text-sm text-gray-500 mb-2">{t.availableAt}</p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden">
                        <img src={searchResult.shop.photo} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{searchResult.shop.name}</p>
                        <p className="text-sm text-gray-500">{searchResult.shop.distance} km away</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <a 
                        href={`tel:${searchResult.shop.phone}`}
                        className="flex-1 bg-[#4CAF50] text-white py-2.5 rounded-xl text-center font-medium flex items-center justify-center gap-1"
                      >
                        <Phone className="w-4 h-4" /> Call
                      </a>
                      <a
                        href={`https://maps.google.com/?q=${searchResult.shop.lat},${searchResult.shop.lng}`}
                        className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl text-center font-medium flex items-center justify-center gap-1"
                      >
                        <MapPin className="w-4 h-4" /> Navigate
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <span className="text-4xl mb-2 block">🔍</span>
              <h3 className="font-bold text-lg">{t.notFound}</h3>
              <p className="text-gray-500 text-sm mt-1">{t.tryAgain}</p>
            </div>
          )}
          
          <button
            onClick={() => { setSearchResult(null); setManualBarcode(''); }}
            className="w-full py-3 border border-gray-200 rounded-xl font-medium"
          >
            Scan Another
          </button>
        </div>
      )}

      {/* Emergency Medicine Button */}
      {!searchResult && (
        <button
          onClick={findMedicalStore}
          className="w-full bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4"
        >
          <span className="text-3xl">🏥</span>
          <div className="flex-1 text-left">
            <p className="font-bold text-red-700">{t.emergency}</p>
            <p className="text-sm text-red-600">{t.findNearby}</p>
          </div>
          <AlertCircle className="w-6 h-6 text-red-500" />
        </button>
      )}
    </div>
  );
}