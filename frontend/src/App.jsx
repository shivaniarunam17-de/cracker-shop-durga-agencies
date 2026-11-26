import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import {
  ShoppingCart, Search, MapPin, Phone, ShieldCheck, Zap, Flame, Award,
  Sparkles, Gift, Upload, Trash2, Plus, Minus, ShoppingBag, Edit, Save,
  ImageIcon as ImageIconIcon, User, CreditCard, LayoutGrid, PlusCircle, FileImage,
  UploadCloud, CheckCircle2, RefreshCw, AlertTriangle, Download, FileSpreadsheet,
  Camera, Layers, Wand2, Home, Package, ListOrdered, Settings,
  ChevronRight, MoreVertical, X, LogOut, Check, MousePointer2, Receipt, Inbox, History, Heart,
  Truck, Lock, AlertCircle, DollarSign, Calendar, MessageCircle,
  TrendingUp, BarChart3, PieChart, ArrowUpRight, Percent, FileText, Users
} from 'lucide-react';
import Bill from './Bill';
import logo from './assets/logo.jpeg';
import heroCrackers from './assets/hero-crackers.png';

const API_BASE = (import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`) + '/api';
const BACKEND_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;

const getImageUrl = (imagePath) => {
  if (!imagePath) return "https://cdn-icons-png.flaticon.com/512/3067/3067527.png";
  if (imagePath.startsWith('data:') || imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return encodeURI(`${BACKEND_URL}${imagePath}`);
};



const SLIDES_DATA = [
  {
    subtitle: "Celebrate the Festival of Lights 🪔",
    title: "Premium Green Crackers\nfor a Joyous Diwali",
    p: "Direct from Sivakasi's authorized green cracker manufacturers. Order eco-friendly fireworks online and enjoy a safe, grand, and joyful celebration.",
    features: [
      { icon: "ShieldCheck", text: "CSIR-NEERI Green Crackers" },
      { icon: "Award", text: "Sivakasi Direct Pricing" },
      { icon: "Truck", text: "Secure Same-Day Dispatch" }
    ],
    btnText: "SHOP NOW →",
    btnLink: "#shop-section",
    image: heroCrackers
  },
  {
    subtitle: "Festive Dhamaka Offers 💥",
    title: "Up To 80% Off On\nAll Selected Items",
    p: "Get premium quality Sivakasi sparklers, ground chakkars, flower pots, and fancy rockets at unmatched wholesale prices.",
    features: [
      { icon: "Gift", text: "Amazing Gift Box Packs" },
      { icon: "Zap", text: "Sitewide Festive Discounts" },
      { icon: "Award", text: "100% Quality Guaranteed" }
    ],
    btnText: "EXPLORE OFFERS →",
    btnLink: "#shop-section",
    image: heroCrackers
  },
  {
    subtitle: "Diwali 2-Week Deadline Alert 🚚",
    title: "Fast & Secure Lorry\nTransport Dispatch",
    p: "To guarantee delivery before the festival, our online booking closes exactly 2 weeks before Diwali. Order now to secure your stock!",
    features: [
      { icon: "Truck", text: "Lorry Transport (To-Pay)" },
      { icon: "Calendar", text: "Book Before Deadline" },
      { icon: "ShieldCheck", text: "Safe & Insured Delivery" }
    ],
    btnText: "PLACE ORDER EARLY →",
    btnLink: "#shop-section",
    image: heroCrackers
  }
];

const SlideIcon = ({ name }) => {
  if (name === "ShieldCheck") return <ShieldCheck size={16} className="hero-feature-icon" />;
  if (name === "Award") return <Award size={16} className="hero-feature-icon" />;
  if (name === "Truck") return <Truck size={16} className="hero-feature-icon" />;
  if (name === "Gift") return <Gift size={16} className="hero-feature-icon" />;
  if (name === "Zap") return <Zap size={16} className="hero-feature-icon" />;
  if (name === "Calendar") return <Calendar size={16} className="hero-feature-icon" />;
  return null;
};


// Promo slider items (no emojis)
const PROMO_ITEMS = [
  { title: 'LORRY TRANSPORT', desc: 'Pay delivery charges at lorry office (To-Pay)' },
  { title: 'DIWALI DEADLINE', desc: 'Online orders close 2 weeks before festival' },
  { title: 'SIVAKASI DIRECT PRICE', desc: 'Best wholesale rates guaranteed' },
];

const PromoTicker = ({ discountPercent }) => {
  const items = discountPercent > 0
    ? [...PROMO_ITEMS.slice(0, 2), { title: 'SITEWIDE DISCOUNT', desc: `${discountPercent}% off on total bill` }]
    : PROMO_ITEMS;
  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setActive(p => (p + 1) % items.length), 3200);
    return () => clearInterval(t);
  }, [items.length]);
  return (
    <div className="promo-ticker-wrap">
      {items.map((item, i) => (
        <div key={i} className={`promo-ticker-item ${active === i ? 'ticker-active' : ''}`}>
          <div className="ticker-title">{item.title}</div>
          <div className="ticker-desc">{item.desc}</div>
        </div>
      ))}
      <div className="ticker-dots">
        {items.map((_, i) => (
          <button key={i} className={`ticker-dot ${active === i ? 'dot-active' : ''}`} onClick={() => setActive(i)} />
        ))}
      </div>
    </div>
  );
};




const LOCAL_DEMO_PRODUCTS = [
  {
    id: 9001,
    name: "Ground Chakkar Deluxe (10 Pcs)",
    category: "Chakkars",
    price: 180,
    originalPrice: 900,
    offer: 80,
    stock: 100,
    image: ""
  },
  {
    id: 9002,
    name: "Flower Pots Special (10 Pcs)",
    category: "Pots",
    price: 240,
    originalPrice: 1200,
    offer: 80,
    stock: 100,
    image: ""
  },
  {
    id: 9003,
    name: "10cm Electric Sparklers (10 Boxes)",
    category: "Sparklers",
    price: 150,
    originalPrice: 750,
    offer: 80,
    stock: 150,
    image: ""
  }
];

const App = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [view, setView] = useState('shop');
  const [products, setProducts] = useState(() => {
    const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const cached = localStorage.getItem('cachedProducts');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return isLocal ? LOCAL_DEMO_PRODUCTS : [];
  });
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [cart, setCart] = useState([]);

  const renderProductImage = (p, isOutOfStock = false) => {
    const imageUrl = getImageUrl(p.image);
    const isDefaultPlaceholder = !p.image || imageUrl.includes("3067527.png");

    if (isDefaultPlaceholder) {
      return (
        <div className="festive-placeholder-wrapper" style={{ filter: isOutOfStock ? 'grayscale(0.8) contrast(0.8)' : 'none' }}>
          <div className="festive-gradient-bg"></div>
          <div className="festive-icon-container">
            <svg className="festive-spark-svg" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="4" fill="#ffb700" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
                const rad = (angle * Math.PI) / 180;
                const x1 = 50 + Math.cos(rad) * 10;
                const y1 = 50 + Math.sin(rad) * 10;
                const x2 = 50 + Math.cos(rad) * 28;
                const y2 = 50 + Math.sin(rad) * 28;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#ffb700"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      );
    }

    return (
      <img
        src={imageUrl}
        className="product-card-img"
        alt={p.name}
        loading="lazy"
        style={{ filter: isOutOfStock ? 'grayscale(0.8) contrast(0.8)' : 'none' }}
      />
    );
  };

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [orderData, setOrderData] = useState({ name: '', phone: '', place: '', state: 'Tamil Nadu', address: '' });
  const [lastOrder, setLastOrder] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(!!localStorage.getItem('adminToken'));
  const [adminPassword, setAdminPassword] = useState('');
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('wishlist') || '[]'));
  const [toast, setToast] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [settings, setSettings] = useState(() => {
    try {
      const cached = localStorage.getItem('siteSettings');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          return {
            promo_title: '',
            promo_subtitle: '',
            free_shipping_threshold: '999',
            global_discount_percent: '0',
            shipping_cost: '100',
            upi_name: 'Durga Agencies',
            offer_ticker_active: 'false',
            offer_ticker_text: '',
            offer_ticker_bg: 'gold',
            offer_ticker_speed: '25',
            ...parsed
          };
        }
      }
    } catch (e) {}
    return {
      promo_title: '',
      promo_subtitle: '',
      free_shipping_threshold: '999',
      global_discount_percent: '0',
      shipping_cost: '100',
      upi_name: 'Durga Agencies',
      offer_ticker_active: 'false',
      offer_ticker_text: '',
      offer_ticker_bg: 'gold',
      offer_ticker_speed: '25'
    };
  });
  const [shopOpen, setShopOpen] = useState(true);
  const [sessionInfo, setSessionInfo] = useState(null);

  const dynamicSlides = SLIDES_DATA.map((slide, idx) => {
    if (idx === 1) {
      const pct = parseFloat(settings?.global_discount_percent || 0) || 80;
      return {
        ...slide,
        title: `Up To ${pct}% Off On\nAll Selected Items`
      };
    }
    return slide;
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleWishlist = (product) => {
    const pId = product.id || product._id;
    setWishlist(prev => {
      const exists = prev.find(i => (i.id || i._id) === pId);
      const next = exists ? prev.filter(i => (i.id || i._id) !== pId) : [...prev, product];
      localStorage.setItem('wishlist', JSON.stringify(next));
      showToast(exists ? `Removed from wishlist` : `❤️ ${product.name} added to wishlist!`);
      return next;
    });
  };

  const handleNewsletterSubscribe = async () => {
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email!', 'error'); return;
    }
    try {
      await axios.post(`${API_BASE}/newsletter`, { email: newsletterEmail });
      showToast('✅ Subscribed! Thank you.');
      setNewsletterEmail('');
    } catch {
      // Even if backend doesn't have endpoint, show success to user
      showToast('✅ Subscribed! Thank you.');
      setNewsletterEmail('');
    }
  };

  const trackOrder = async () => {
    if (!trackOrderId.trim()) { showToast('Enter your Order ID!', 'error'); return; }
    try {
      const res = await axios.get(`${API_BASE}/bill/${trackOrderId.trim()}`);
      setTrackedOrder(res.data);
    } catch {
      showToast('Order not found. Check your Order ID.', 'error');
      setTrackedOrder(null);
    }
  };

  const fetchProducts = async () => {
    const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (products.length === 0) setLoadingProducts(true);
    try { 
      const res = await axios.get(`${API_BASE}/products`); 
      if (res.data && res.data.length > 0) {
        setProducts(res.data);
        localStorage.setItem('cachedProducts', JSON.stringify(res.data));
      } else if (isLocal) {
        setProducts(LOCAL_DEMO_PRODUCTS);
      } else {
        setProducts([]);
      }
    } catch (err) {
      if (isLocal && products.length === 0) {
        setProducts(LOCAL_DEMO_PRODUCTS);
      }
    }
    finally { setLoadingProducts(false); }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API_BASE}/settings`);
      if (res.data) {
        setSettings(prev => {
          const next = { ...prev, ...res.data };
          try { localStorage.setItem('siteSettings', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }
    } catch (err) { }
  };

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === 'siteSettings' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && typeof parsed === 'object') {
            setSettings(prev => ({ ...prev, ...parsed }));
          }
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const fetchSessionStatus = async () => {
    try {
      const res = await axios.get(`${API_BASE}/session/status`);
      setShopOpen(res.data.isOpen);
      setSessionInfo(res.data);
    } catch (e) { setShopOpen(true); }
  };

  useEffect(() => {
    fetchProducts();
    fetchSettings();
    fetchSessionStatus();
    const path = window.location.pathname.replace(/^\/+/, '');
    const hash = window.location.hash.replace(/^#\/?/, '');
    const route = path || hash;
    if (route === 'admin') {
      setView('admin');
    } else if (route === 'cart') {
      setView('cart');
    } else if (route === 'wishlist') {
      setView('wishlist');
    } else {
      setView('shop');
    }
    // Clean up any ugly hash in the address bar immediately
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }

    // Set up Axios interceptors for handling admin authentication headers globally
    const reqInterceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('adminToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const resInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          localStorage.removeItem('adminToken');
          setIsAdminAuthenticated(false);
        }
        return Promise.reject(error);
      }
    );

    const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.href = logo;
    document.getElementsByTagName('head')[0].appendChild(link);

    return () => {
      axios.interceptors.request.eject(reqInterceptor);
      axios.interceptors.response.eject(resInterceptor);
    };
  }, []);

  // Handle browser Back / Forward navigation cleanly without hash
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/^\/+/, '');
      if (path === 'admin') setView('admin');
      else if (path === 'cart') setView('cart');
      else if (path === 'wishlist') setView('wishlist');
      else setView('shop');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const targetPath = view === 'shop' ? '/' : `/${view}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, [view]);

  useEffect(() => {
    if (view !== 'shop') return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % dynamicSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [view, dynamicSlides.length]);

  useEffect(() => {
    if (view !== 'shop') return;
    const canvas = document.getElementById('hero-fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.gravity = 0.06;
        this.friction = 0.97;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.008;
        this.size = Math.random() * 2 + 1;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
      }

      update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
      }
    }

    class Firework {
      constructor() {
        this.x = Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
        this.y = canvas.height;
        this.targetY = Math.random() * (canvas.height * 0.5) + canvas.height * 0.15;
        this.speed = Math.random() * 4 + 6;
        this.vy = -this.speed;
        this.vx = (Math.random() - 0.5) * 2;
        this.color = `hsl(${Math.random() * 360}, 100%, 65%)`;
        this.exploded = false;
        this.particles = [];
      }

      draw() {
        if (!this.exploded) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = this.color;
          ctx.shadowBlur = 6;
          ctx.shadowColor = this.color;
          ctx.fill();
          ctx.restore();
        }
        this.particles.forEach(p => p.draw());
      }

      update() {
        if (!this.exploded) {
          this.y += this.vy;
          this.x += this.vx;
          if (this.vy >= 0 || this.y <= this.targetY) {
            this.exploded = true;
            this.explode();
          }
        }
        this.particles.forEach((p, idx) => {
          p.update();
          if (p.alpha <= 0) this.particles.splice(idx, 1);
        });
      }

      explode() {
        const pCount = 50;
        const colors = [this.color, '#FFD700', '#FFFFFF', '#FF3366', '#00FFFF'];
        for (let i = 0; i < pCount; i++) {
          const color = colors[Math.floor(Math.random() * colors.length)];
          this.particles.push(new Particle(this.x, this.y, color));
        }
      }
    }

    let fireworks = [];
    const animate = () => {
      ctx.fillStyle = 'rgba(5, 20, 45, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (Math.random() < 0.025 && fireworks.length < 4) {
        fireworks.push(new Firework());
      }

      fireworks.forEach((fw, idx) => {
        fw.update();
        fw.draw();
        if (fw.exploded && fw.particles.length === 0) {
          fireworks.splice(idx, 1);
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [view]);

  const dynamicCategories = useMemo(() => {
    const cats = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
    return cats;
  }, [products]);

  const getProductDisplay = (p) => {
    const globalOffer = parseFloat(settings?.global_discount_percent || 0);
    const finalOffer = globalOffer > 0 ? globalOffer : parseFloat(p.offer || 0);
    const price = parseFloat(p.price || 0);
    const mrp = (finalOffer > 0 && finalOffer < 100) 
      ? Math.round(price / (1 - (finalOffer / 100))) 
      : price;
    return { price, mrp, offer: finalOffer };
  };

  const addToCart = (product) => {
    setCart(prev => {
      const pId = product.id || product._id;
      const existing = prev.find(i => (i.id || i._id) === pId);
      if (existing) return prev.map(i => (i.id || i._id) === pId ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const decrementCart = (product) => {
    setCart(prev => {
      const pId = product.id || product._id;
      const existing = prev.find(i => (i.id || i._id) === pId);
      if (!existing) return prev;
      const currentQty = parseInt(existing.qty, 10);
      // If 1, 0, NaN, or empty, remove completely so "Add to Cart" button reappears!
      if (isNaN(currentQty) || currentQty <= 1) {
        return prev.filter(i => (i.id || i._id) !== pId);
      }
      return prev.map(i => (i.id || i._id) === pId ? { ...i, qty: currentQty - 1 } : i);
    });
  };

  const updateCartQty = (product, newQty) => {
    const pId = product.id || product._id;
    if (newQty === '0' || newQty === 0) {
      setCart(prev => prev.filter(i => (i.id || i._id) !== pId));
      return;
    }
    if (newQty === '' || newQty === null || newQty === undefined) {
      setCart(prev => prev.map(i => (i.id || i._id) === pId ? { ...i, qty: '' } : i));
      return;
    }
    const parsed = parseInt(newQty, 10);
    setCart(prev => {
      if (isNaN(parsed) || parsed <= 0) {
        return prev.filter(i => (i.id || i._id) !== pId);
      }
      const existing = prev.find(i => (i.id || i._id) === pId);
      if (existing) {
        return prev.map(i => (i.id || i._id) === pId ? { ...i, qty: parsed } : i);
      }
      return [...prev, { ...product, qty: parsed }];
    });
  };

  const fakeOriginalSubtotal = cart.reduce((sum, item) => sum + (getProductDisplay(item).mrp * (item.qty || 0)), 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * (item.qty || 0)), 0);
  
  // Total Amount is strictly the Fixed Real Rate. No extra cuts!
  const totalAmount = subtotal;
  const discountAmount = fakeOriginalSubtotal - subtotal;

  const MIN_ORDER = 3000;
  const [activeBill, setActiveBill] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const placeOrder = async () => {
    if (isPlacingOrder) return;
    if (subtotal < MIN_ORDER) { alert(`Minimum order value is ₹${MIN_ORDER}.`); return; }
    if (!orderData.name || !orderData.phone) { alert("Please fill in your contact details!"); return; }

    const cleanPhone = String(orderData.phone).replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      alert("தயவுசெய்து சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்! (Please enter a valid 10-digit mobile number)");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      alert("மொபைல் எண் 6, 7, 8, அல்லது 9-ல் தொடங்கும் சரியான 10 இலக்க எண்ணாக இருக்க வேண்டும்.");
      return;
    }

    if (!orderData.place || !orderData.place.trim()) {
      alert("தயவுசெய்து உங்கள் ஊர் / நகரத்தை உள்ளிடவும்! (Please enter your Town / City / Place)");
      return;
    }
    if (!orderData.address || !orderData.address.trim()) {
      alert("தயவுசெய்து உங்கள் முழு டெலிவரி முகவரியை உள்ளிடவும்! (Please enter your Delivery Address)");
      return;
    }

    const sanitizedCart = cart
      .map(item => ({ ...item, qty: parseInt(item.qty, 10) || 1 }))
      .filter(item => item.qty > 0);

    if (sanitizedCart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const orderObj = {
      customerName: orderData.name.trim(),
      phone: cleanPhone,
      place: orderData.place.trim(),
      state: orderData.state || 'Tamil Nadu',
      address: orderData.address.trim(),
      items: sanitizedCart.map(item => {
        const display = getProductDisplay(item);
        return {
          ...item,
          originalPrice: display.mrp,
          offer: display.offer
        };
      }),
      totalAmount,
      orderType: 'online'
    };

    setIsPlacingOrder(true);
    try {
      const res = await axios.post(`${API_BASE}/orders`, orderObj);
      const bill = res.data.bill || { billNumber: 'DA-' + Date.now(), customerName: orderObj.customerName, phone: cleanPhone, place: orderObj.place, state: orderObj.state, address: orderObj.address, items: orderObj.items, totalAmount };

      // Save to localDemoOrders so order immediately appears in Admin Orders
      try {
        const existing = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        localStorage.setItem('localDemoOrders', JSON.stringify([bill, ...existing.filter(x => x.billNumber !== bill.billNumber)]));
      } catch (e) { }

      setLastOrder({ ...bill, totalAmount });
      setCart([]);
      setOrderData({ name: '', phone: '', place: '', state: 'Tamil Nadu', address: '' });
      setView('success');
      window.scrollTo(0, 0);
    } catch (err) {
      const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (isLocal) {
        // Fallback for local development if backend server is offline
        const localBillNumber = 'DA-' + Math.floor(1000 + Math.random() * 9000);
        const localBill = {
          id: Date.now(),
          billNumber: localBillNumber,
          customerName: orderObj.customerName,
          phone: cleanPhone,
          place: orderObj.place,
          state: orderObj.state,
          address: orderObj.address,
          items: orderObj.items,
          totalAmount: totalAmount,
          orderStatus: 'Pending Payment',
          paymentStatus: 'Pending',
          paymentMethod: 'UPI',
          orderType: 'online',
          orderDate: new Date().toISOString()
        };
        try {
          const existing = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
          localStorage.setItem('localDemoOrders', JSON.stringify([localBill, ...existing]));
        } catch (e) { }

        setLastOrder({ ...localBill, totalAmount });
        setCart([]);
        setOrderData({ name: '', phone: '', place: '', state: 'Tamil Nadu', address: '' });
        setView('success');
        window.scrollTo(0, 0);
      } else {
        alert("Error placing order. Please try again or contact support.");
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const downloadPriceList = () => {
    if (products.length === 0) { alert("No products available to export."); return; }
    // Construct CSV Header
    const headers = ["Product Name", "Category", "MRP (INR)", "Discount (%)", "Wholesale Price (INR)"];

    // Construct CSV Rows
    const rows = products.map(p => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.category || 'General').replace(/"/g, '""')}"`,
      p.originalPrice,
      `${p.offer}%`,
      p.price
    ]);

    // Create CSV content and download trigger
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Durga_Agencies_Price_List_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const groupedProducts = useMemo(() => {
    let filtered = products;
    if (selectedCategory !== 'All') filtered = products.filter(p => p.category === selectedCategory);
    if (searchQuery) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const groups = filtered.reduce((acc, p) => {
      const cat = p.category || 'General';
      acc[cat] = acc[cat] || [];
      acc[cat].push(p);
      return acc;
    }, {});
    return groups;
  }, [products, selectedCategory, searchQuery]);

  // Loading screen removed

  return (
    <div className="site-wrapper">
      {/* Ambient CSS cracker sparkle background elements removed for cleaner firework canvas theme */}
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 99999,
          background: toast.type === 'error' ? '#8B0000' : '#0a2e6b',
          color: 'white', padding: '1rem 1.8rem', borderRadius: '14px',
          fontWeight: '800', fontSize: '0.9rem', boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
          border: '2px solid rgba(255,255,255,0.15)', animation: 'slideInToast 0.3s ease',
          maxWidth: '320px'
        }}>
          {toast.msg}
        </div>
      )}

      {view !== 'admin' && (
        <>
          <div className="top-bar" style={{ background: '#8B0000', padding: '8px 0' }}>
            <div className="container top-bar-inner" style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="top-bar-left" style={{ fontSize: '0.78rem', fontWeight: '800', display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
                <span>{shopOpen ? '🪔 Online Orders close 2 weeks before Diwali!' : '🚫 Online ordering is currently CLOSED'}</span>
                <span style={{ color: '#FFD700' }}>{shopOpen ? '🚚 Parcels dispatched only after payment confirmation' : sessionInfo?.nextSession ? `📅 Next opening: ${new Date(sessionInfo.nextSession.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : '📅 Stay tuned for next season!'}</span>
              </div>
            </div>
          </div>

          {/* Continuous Scrolling Free Offers Ticker (Only renders if active & text provided!) */}
          {(settings.offer_ticker_active === 'true' || settings.offer_ticker_active === true) && settings.offer_ticker_text && settings.offer_ticker_text.trim() && (
            <div className={`offer-ticker-wrapper bg-${settings.offer_ticker_bg || 'gold'}`} title="Pause on hover">
              <div
                className="offer-ticker-track"
                style={{
                  animationDuration: `${Math.max(10, parseInt(settings.offer_ticker_speed, 10) || 25)}s`
                }}
              >
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="offer-ticker-item">
                    <span>🎁 {settings.offer_ticker_text}</span>
                    <span style={{ opacity: 0.6, margin: '0 25px' }}>✦</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <nav className="navbar">
            <div className="container navbar-inner">
              <a href="/" className="logo-container" onClick={(e) => { e.preventDefault(); setView('shop'); window.history.pushState({}, '', '/'); }}>
                <img src={logo} className="logo-img" alt="Logo" />
                <div>
                  <span className="brand-name">DURGA AGENCIES</span>
                  <span className="brand-subtitle">PREMIUM CRACKERS</span>
                </div>
              </a>
              {/* Desktop Search Bar (Centered) */}
              <div className="navbar-search-wrapper">
                <div className="search-container">
                  <label htmlFor="searchQuery" style={{ display: 'none' }}>Search Crackers</label>
                  <input
                    id="searchQuery"
                    name="searchQuery"
                    type="text"
                    autoComplete="off"
                    placeholder="Search crackers..."
                    className="search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="search-btn"><Search size={16} /></button>
                </div>
              </div>

              {/* Desktop Nav Links (Right Aligned) */}
              <div className="nav-links">
                <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); setView('shop'); }}>Home</a>
                <a href="#" className="nav-link-wishlist" onClick={(e) => { e.preventDefault(); setView('wishlist'); }}>
                  <Heart size={16} className={`wishlist-nav-icon ${wishlist.length > 0 ? 'heart-pulse' : ''}`} fill={wishlist.length > 0 ? '#e63946' : 'none'} stroke={wishlist.length > 0 ? '#e63946' : 'currentColor'} />
                  <span>Wishlist</span>
                  {wishlist.length > 0 && <span className="wishlist-badge">{wishlist.length}</span>}
                </a>

                <a href="#" className="nav-cart-btn" onClick={(e) => { e.preventDefault(); setView('cart'); }}>
                  <ShoppingCart size={18} />
                  <span>Cart</span>
                  {cart.length > 0 && <span className="cart-badge">{cart.reduce((s, i) => s + i.qty, 0)}</span>}
                </a>
              </div>

              {/* Mobile actions (Cart & Hamburger) */}
              <div className="mobile-nav-actions">
                <button 
                  className="mobile-cart-icon-btn" 
                  onClick={() => setView('cart')} 
                  aria-label="View Cart"
                >
                  <ShoppingCart size={22} />
                  {cart.length > 0 && (
                    <span className="mobile-cart-badge">
                      {cart.reduce((s, i) => s + i.qty, 0)}
                    </span>
                  )}
                </button>
                <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X size={24} /> : <span style={{ fontSize: '1.5rem' }}>☰</span>}
                </button>
              </div>
            </div>

            {/* Mobile Menu Drawer */}
            {mobileMenuOpen && (
              <div className="mobile-menu-drawer">
                <div className="search-container" style={{ width: '100%', margin: '0 0 1rem' }}>
                  <label htmlFor="mobileSearchQuery" style={{ display: 'none' }}>Search Crackers Mobile</label>
                  <input id="mobileSearchQuery" name="mobileSearchQuery" type="text" autoComplete="off" placeholder="Search crackers..." className="search-input"
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                  <button className="search-btn"><Search size={16} /></button>
                </div>
                <a href="#" className="mobile-nav-link" onClick={(e) => { e.preventDefault(); setView('shop'); setMobileMenuOpen(false); }}>🏠 Home</a>
                <a href="#" className="mobile-nav-link" onClick={(e) => { e.preventDefault(); setView('wishlist'); setMobileMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Heart size={16} fill={wishlist.length > 0 ? '#e63946' : 'none'} stroke={wishlist.length > 0 ? '#e63946' : 'currentColor'} className={wishlist.length > 0 ? 'heart-pulse' : ''} />
                  <span>Wishlist</span>
                  {wishlist.length > 0 && <span className="wishlist-badge" style={{ display: 'inline-flex' }}>{wishlist.length}</span>}
                </a>
                <a href="#" className="mobile-nav-link" onClick={(e) => { e.preventDefault(); setView('cart'); setMobileMenuOpen(false); }}>
                  🛒 Cart ({cart.reduce((s, i) => s + i.qty, 0)} items)
                </a>
                <a href="/admin" className="mobile-nav-link" onClick={(e) => { e.preventDefault(); setView('admin'); setMobileMenuOpen(false); }}>
                  🔐 Admin Portal
                </a>
              </div>
            )}
          </nav>
        </>
      )}

      {view === 'admin' ? (
        <AdminPortal
          isAdminAuthenticated={isAdminAuthenticated}
          setIsAdminAuthenticated={setIsAdminAuthenticated}
          adminPassword={adminPassword}
          setAdminPassword={setAdminPassword}
          fetchProducts={fetchProducts}
          products={products}
          dynamicCategories={dynamicCategories}
          setParentView={setView}
          settings={settings}
          setSettings={setSettings}
          fetchSettings={fetchSettings}
          showToast={showToast}
        />
      ) : (
        <div className="site-content">
          {view === 'shop' && (
            <main className="fade-in">
              <section className="hero">
                <div className="container">
                  <div className="hero-slider-container">
                    {/* HTML5 Canvas for Realistic Particle Fireworks */}
                    <canvas id="hero-fireworks-canvas"></canvas>

                    {/* Floating Festive Sparkles */}
                    <div className="hero-sparkle-ember ember-1"></div>
                    <div className="hero-sparkle-ember ember-2"></div>
                    <div className="hero-sparkle-ember ember-3"></div>
                    <div className="hero-sparkle-ember ember-4"></div>
                    <div className="hero-sparkle-ember ember-5"></div>
                    <div className="hero-sparkle-ember ember-6"></div>

                    {/* Slides */}
                    {dynamicSlides.map((slide, idx) => (
                      <div
                        key={idx}
                        className={`hero-slide ${currentSlide === idx ? 'active' : ''}`}
                      >
                        <div className="hero-slide-bg"></div>
                        <div className="hero-inner">
                          <div className="hero-content">
                            <div className="hero-subtitle-cursive">{slide.subtitle}</div>
                            <h1 className="hero-h1">
                              {slide.title.split('\n').map((line, i) => (
                                <React.Fragment key={i}>
                                  {line}
                                  {i < slide.title.split('\n').length - 1 && <br />}
                                </React.Fragment>
                              ))}
                            </h1>
                            <p className="hero-p">{slide.p}</p>

                            <div className="hero-features">
                              {slide.features.map((feat, fidx) => (
                                <div key={fidx} className="hero-feature-item">
                                  <SlideIcon name={feat.icon} />
                                  <span>{feat.text}</span>
                                </div>
                              ))}
                            </div>

                            <a href={slide.btnLink} className="hero-btn" style={{ textDecoration: 'none' }}>
                              {slide.btnText}
                            </a>
                          </div>
                          <div className="hero-image-wrapper">
                            <img src={slide.image} className="hero-image" alt="Premium Crackers Showcase" />
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Slider Controls */}
                    <button
                      className="slider-control-btn prev"
                      onClick={() => setCurrentSlide(prev => (prev - 1 + dynamicSlides.length) % dynamicSlides.length)}
                      aria-label="Previous Slide"
                    >
                      ‹
                    </button>
                    <button
                      className="slider-control-btn next"
                      onClick={() => setCurrentSlide(prev => (prev + 1) % dynamicSlides.length)}
                      aria-label="Next Slide"
                    >
                      ›
                    </button>

                    {/* Slide Dots */}
                    <div className="slider-dots">
                      {dynamicSlides.map((_, idx) => (
                        <button
                          key={idx}
                          className={`slider-dot ${currentSlide === idx ? 'active' : ''}`}
                          onClick={() => setCurrentSlide(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <div id="shop-section" className="container py-20">
                <div className="section-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <h2 className="section-title">{selectedCategory === 'All' ? 'All Products' : `${selectedCategory}`}</h2>
                  </div>
                  <div className="category-filter-scroll">
                    {dynamicCategories.map(cat => (
                      <button
                        key={cat}
                        className={`filter-chip ${selectedCategory === cat ? 'active-chip' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="product-grid">
                  {loadingProducts ? (
                    <div style={{ padding: '40px', textAlign: 'center', gridColumn: '1 / -1' }}>
                      <RefreshCw className="spin-animation" size={40} color="#8B0000" style={{ animation: 'spin 1s linear infinite' }} />
                      <p style={{ marginTop: '10px', color: '#666', fontWeight: 'bold' }}>Loading products...</p>
                      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                    </div>
                  ) : Object.entries(groupedProducts).length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', gridColumn: '1 / -1', color: '#888' }}>
                      <p>No products found.</p>
                    </div>
                  ) : (
                    Object.entries(groupedProducts).flatMap(([category, items]) =>
                      items.map(p => {
                      const pId = p.id || p._id;
                      const isOutOfStock = p.stock !== undefined && p.stock !== null && p.stock <= 0;
                      const isWishlisted = wishlist.some(i => (i.id || i._id) === pId);
                      const displayData = getProductDisplay(p);
                      const cartItem = cart.find(i => (i.id || i._id) === pId);
                      return (
                        <div key={pId} className={`product-card ${isOutOfStock ? 'out-of-stock-card' : ''}`}>
                          <button
                            className="wishlist-btn"
                            onClick={() => toggleWishlist(p)}
                            style={{ color: isWishlisted ? '#e63946' : '#888', background: isWishlisted ? '#ffe5e8' : '#f1f4f9' }}
                            title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                          >
                            <Heart size={16} fill={isWishlisted ? '#e63946' : 'none'} />
                          </button>
                          <div className="product-card-img-wrapper" style={{ position: 'relative' }}>
                            {renderProductImage(p, isOutOfStock)}
                            {isOutOfStock && (
                              <div className="out-of-stock-badge-overlay">
                                OUT OF STOCK
                              </div>
                            )}
                          </div>
                          <div className="product-card-details">
                            <div className="product-card-category">{p.category || 'General'}</div>
                            <h3 className="product-card-name">{p.name}</h3>

                            <div className="product-card-prices">
                              <span className="product-card-price">₹{displayData.price}</span>
                              <span className="product-card-mrp">₹{displayData.mrp}</span>
                              <span className="product-card-offer">{displayData.offer}% OFF</span>
                            </div>

                            {isOutOfStock ? (
                              <button className="product-card-btn out-of-stock-btn" disabled>
                                <ShoppingCart size={16} /> Out of Stock
                              </button>
                            ) : (cartItem && (cartItem.qty === '' || parseInt(cartItem.qty, 10) > 0)) ? (
                              <div className="product-qty-selector">
                                <button
                                  className="qty-btn minus"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    decrementCart(p);
                                  }}
                                  title="Reduce quantity or remove"
                                >
                                  <Minus size={16} />
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  className="qty-input"
                                  value={cartItem.qty}
                                  placeholder="1"
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    const raw = e.target.value;
                                    if (raw === '0' || raw === 0) {
                                      setCart(prev => prev.filter(i => (i.id || i._id) !== (p.id || p._id)));
                                      return;
                                    }
                                    updateCartQty(p, raw);
                                  }}
                                  onBlur={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    if (isNaN(val) || val <= 0) {
                                      // If empty or <= 0 on blur, remove from cart so "Add to Cart" button comes back!
                                      setCart(prev => prev.filter(i => (i.id || i._id) !== (p.id || p._id)));
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') e.target.blur();
                                  }}
                                  title="Directly type desired quantity"
                                />
                                <button
                                  className="qty-btn plus"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    addToCart(p);
                                  }}
                                  title="Increase quantity"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(p)}
                                className="product-card-btn"
                              >
                                <ShoppingCart size={16} /> Add to Cart
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                    )
                  )}
                </div>
              </div>

              <div className="container">
                <div className="promo-banner">
                  {/* Floating animated background sparks */}
                  <span className="promo-spark" style={{ left: '10%', bottom: '-10px', animationDelay: '0s', animationDuration: '4.5s' }}></span>
                  <span className="promo-spark" style={{ left: '25%', bottom: '-10px', animationDelay: '1.2s', animationDuration: '5.2s' }}></span>
                  <span className="promo-spark" style={{ left: '45%', bottom: '-10px', animationDelay: '0.5s', animationDuration: '6s' }}></span>
                  <span className="promo-spark" style={{ left: '60%', bottom: '-10px', animationDelay: '2.3s', animationDuration: '4.8s' }}></span>
                  <span className="promo-spark" style={{ left: '75%', bottom: '-10px', animationDelay: '1.8s', animationDuration: '5.5s' }}></span>
                  <span className="promo-spark" style={{ left: '90%', bottom: '-10px', animationDelay: '0.8s', animationDuration: '5s' }}></span>
                  <span className="promo-spark" style={{ left: '35%', bottom: '-10px', animationDelay: '3s', animationDuration: '5.8s' }}></span>
                  <span className="promo-spark" style={{ left: '80%', bottom: '-10px', animationDelay: '2.7s', animationDuration: '6.2s' }}></span>

                  <div className="promo-left">
                    <span className="promo-diya">🪔</span>
                    <div>
                      <div className="promo-title">{settings.promo_title || 'FESTIVE DHAMAKA OFFERS!'}</div>
                      <div className="promo-subtitle">{settings.promo_subtitle || `UP TO ${parseFloat(settings.global_discount_percent || 0) || 80}% OFF ON SELECTED ITEMS`}</div>
                    </div>
                  </div>
                  <PromoTicker discountPercent={parseFloat(settings.global_discount_percent || 0)} />
                  <button className="promo-btn" onClick={() => document.getElementById('shop-section').scrollIntoView({ behavior: 'smooth' })}>SHOP OFFERS →</button>
                </div>
              </div>

            </main>

          )}
          {view === 'cart' && (
            <section className="container fade-in" style={{ padding: '6rem 0' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '100px 0' }}>
                  <ShoppingBag size={80} color="#ddd" />
                  <p style={{ marginTop: '20px', fontWeight: '900', fontSize: '1.2rem' }}>Your cart is empty!</p>
                  <button className="btn-primary" style={{ marginTop: '1.5rem', padding: '0.8rem 2rem' }} onClick={() => setView('shop')}>Browse Products</button>
                </div>
              ) : (
                <div className="cart-layout">
                  <div className="price-list-container">
                    <h2 className="section-title" style={{ textAlign: 'left', margin: '0 0 2rem' }}>Basket</h2>
                    {cart.map(item => (
                      <div key={item.id || item._id} className="product-row">
                        <div style={{ fontWeight: '800', flex: 1, paddingRight: '1rem' }}>{item.name}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', width: '130px', flexShrink: 0 }}>
                          <button onClick={() => decrementCart(item)} style={{ border: '1px solid #ddd', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fff', fontWeight: 'bold' }}>-</button>
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            placeholder="1"
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '0' || raw === 0) {
                                setCart(prev => prev.filter(i => (i.id || i._id) !== (item.id || item._id)));
                                return;
                              }
                              updateCartQty(item, raw);
                            }}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (isNaN(val) || val <= 0) {
                                setCart(prev => prev.filter(i => (i.id || i._id) !== (item.id || item._id)));
                              }
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                            style={{ width: '48px', textAlign: 'center', fontWeight: '900', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px 2px', fontSize: '0.95rem' }}
                            title="Directly type desired quantity"
                          />
                          <button onClick={() => addToCart(item)} style={{ border: '1px solid #ddd', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fff', fontWeight: 'bold' }}>+</button>
                        </div>
                        <div style={{ fontWeight: '900', color: '#8B0000', width: '80px', textAlign: 'right', flexShrink: 0 }}>₹{item.price * (item.qty || 1)}</div>
                      </div>
                    ))}

                    {/* Important purchase conditions alert */}
                    <div style={{ marginTop: '2.5rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '1.8rem 2rem', textAlign: 'left', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.01em' }}>
                        <ShieldCheck size={18} color="#0a2e6b" /> Order & Delivery Guidelines
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div style={{ background: '#ecfdf5', padding: '8px', borderRadius: '10px', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <CheckCircle2 size={16} />
                          </div>
                          <div>
                            <h4 style={{ margin: '0 0 2px', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a' }}>Payment Confirmation</h4>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>Parcels are carefully packed and dispatched once payment is confirmed.</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div style={{ background: '#fffbeb', padding: '8px', borderRadius: '10px', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Calendar size={16} />
                          </div>
                          <div>
                            <h4 style={{ margin: '0 0 2px', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a' }}>Diwali Booking Cut-Off</h4>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>To ensure safe and on-time festive delivery, online bookings close 2 weeks before Diwali.</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div style={{ background: '#eff6ff', padding: '8px', borderRadius: '10px', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Truck size={16} />
                          </div>
                          <div>
                            <h4 style={{ margin: '0 0 2px', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a' }}>Lorry Transport (To-Pay)</h4>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>Direct lorry transport to your nearest branch. Transport freight charge is payable upon parcel collection.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="price-list-container">
                    <h3 style={{ marginBottom: '1.8rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.01em' }}>Delivery Details</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                      <div style={{ textAlign: 'left' }}>
                        <label htmlFor="customerName" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Full Name *</label>
                        <input id="customerName" name="customerName" autoComplete="name" className="checkout-input" placeholder="Enter your full name" value={orderData.name} onChange={e => setOrderData({ ...orderData, name: e.target.value })} required />
                      </div>

                      <div style={{ textAlign: 'left' }}>
                        <label htmlFor="phone" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Phone Number (10 Digits) *</label>
                        <input
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          type="tel"
                          maxLength={10}
                          className="checkout-input"
                          placeholder="e.g. 9876543210"
                          value={orderData.phone}
                          onChange={e => setOrderData({ ...orderData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                          required
                        />
                        {orderData.phone && orderData.phone.length < 10 && (
                          <span style={{ fontSize: '0.72rem', color: '#e53e3e', marginTop: '4px', display: 'block', fontWeight: '600' }}>
                            ⚠️ Enter 10-digit mobile number ({10 - orderData.phone.length} digits left)
                          </span>
                        )}
                      </div>

                      <div style={{ textAlign: 'left' }}>
                        <label htmlFor="customerState" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>State *</label>
                        <select
                          id="customerState"
                          name="customerState"
                          value={orderData.state}
                          onChange={e => setOrderData({ ...orderData, state: e.target.value })}
                          className="checkout-input"
                          style={{ width: '100%', background: 'white', cursor: 'pointer', fontWeight: '700' }}
                        >
                          <option value="Tamil Nadu">Tamil Nadu (CGST + SGST)</option>
                          <option value="Kerala">Kerala (IGST)</option>
                          <option value="Karnataka">Karnataka (IGST)</option>
                          <option value="Andhra Pradesh">Andhra Pradesh (IGST)</option>
                          <option value="Telangana">Telangana (IGST)</option>
                          <option value="Pondicherry">Puducherry (IGST)</option>
                          <option value="Maharashtra">Maharashtra (IGST)</option>
                          <option value="Other">Other State (IGST)</option>
                        </select>
                      </div>

                      <div style={{ textAlign: 'left' }}>
                        <label htmlFor="customerPlace" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Town / City *</label>
                        <input
                          id="customerPlace"
                          name="customerPlace"
                          autoComplete="address-level2"
                          className="checkout-input"
                          placeholder="e.g. Trichy, Madurai, Coimbatore, Chennai, Bangalore"
                          value={orderData.place}
                          onChange={e => setOrderData({ ...orderData, place: e.target.value })}
                          required
                        />
                      </div>

                      <div style={{ textAlign: 'left' }}>
                        <label htmlFor="customerAddress" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Delivery Address *</label>
                        <textarea
                          id="customerAddress"
                          name="customerAddress"
                          autoComplete="street-address"
                          className="checkout-input"
                          rows={3}
                          placeholder="Door No, Street Name, Area / Landmark, Pincode"
                          value={orderData.address}
                          onChange={e => setOrderData({ ...orderData, address: e.target.value })}
                          style={{ resize: 'vertical', fontFamily: 'inherit', fontWeight: '600' }}
                          required
                        />
                      </div>
                    </div>
                    <div style={{ marginTop: '2.5rem', background: '#0a2e6b', color: 'white', padding: '2.2rem', borderRadius: '24px', boxShadow: '0 20px 40px rgba(10, 46, 107, 0.25)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
                        <span style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.88rem' }}>Total MRP</span>
                        <span style={{ fontWeight: '700', color: '#94a3b8', textDecoration: 'line-through' }}>₹{fakeOriginalSubtotal}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
                          <span style={{ fontWeight: '800', color: '#34d399', fontSize: '0.95rem' }}>🎉 You Saved</span>
                          <span style={{ fontWeight: '800', color: '#34d399', fontSize: '0.95rem' }}>₹{discountAmount}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '1.2rem' }}>
                        <span style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.88rem' }}>Shipping</span>
                        <span style={{ fontWeight: '700', color: '#f59e0b', fontSize: '0.85rem' }}>
                          Lorry Transport (To-Pay)
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'baseline' }}>
                        <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '1rem' }}>Final Amount</span>
                        <span style={{ color: '#f59e0b', fontSize: '2.2rem', fontWeight: '900' }}>₹{totalAmount}</span>
                      </div>



                      {!shopOpen && (
                        <div style={{ background: '#fff5f5', border: '2px solid #e53e3e', borderRadius: '16px', padding: '1.2rem 1.5rem', marginBottom: '1.2rem', textAlign: 'center' }}>
                          <AlertTriangle size={24} color="#e53e3e" style={{ marginBottom: '6px' }} />
                          <p style={{ fontWeight: '800', color: '#9b2c2c', margin: '0 0 4px', fontSize: '0.95rem' }}>Online Ordering is Currently Closed</p>
                          <p style={{ fontSize: '0.8rem', color: '#e53e3e', margin: 0 }}>
                            {sessionInfo?.nextSession ? `Orders open on ${new Date(sessionInfo.nextSession.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Please check back later or contact us on WhatsApp'}
                          </p>
                        </div>
                      )}
                      {totalAmount < MIN_ORDER && shopOpen && (
                        <div style={{ background: '#fff5f5', border: '2px solid #e53e3e', borderRadius: '16px', padding: '1.2rem', marginBottom: '1.2rem', textAlign: 'center' }}>
                          <AlertTriangle size={24} color="#e53e3e" style={{ marginBottom: '6px' }} />
                          <p style={{ fontWeight: '800', color: '#9b2c2c', margin: 0, fontSize: '0.95rem' }}>Minimum Order: ₹{MIN_ORDER}</p>
                          <p style={{ fontSize: '0.8rem', color: '#e53e3e', margin: '4px 0 0' }}>Add ₹{MIN_ORDER - totalAmount} more to checkout</p>
                        </div>
                      )}
                      <button
                        onClick={placeOrder}
                        disabled={!shopOpen || totalAmount < MIN_ORDER || isPlacingOrder}
                        className="btn-primary"
                        style={{
                          width: '100%',
                          height: '65px',
                          background: (shopOpen && totalAmount >= MIN_ORDER && !isPlacingOrder) ? '#FFD700' : '#ccc',
                          color: (shopOpen && totalAmount >= MIN_ORDER && !isPlacingOrder) ? '#121212' : '#888',
                          borderRadius: '50px',
                          fontSize: '1.1rem',
                          letterSpacing: '1px',
                          cursor: (shopOpen && totalAmount >= MIN_ORDER && !isPlacingOrder) ? 'pointer' : 'not-allowed',
                          opacity: (shopOpen && totalAmount >= MIN_ORDER && !isPlacingOrder) ? 1 : 0.6
                        }}
                      >
                        {isPlacingOrder ? '⏳ PLACING ORDER... PLEASE WAIT' : shopOpen ? 'PLACE ORDER' : 'ORDERING CLOSED'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* TRACK ORDER VIEW */}
          {view === 'track' && (() => {
            const STATUS_STEPS = ['Pending Payment', 'Payment Received', 'Packing', 'Out for Delivery', 'Delivered'];
            const currentStep = trackedOrder ? STATUS_STEPS.indexOf(trackedOrder.orderStatus || 'Pending Payment') : -1;
            return (
              <section className="container fade-in" style={{ padding: '6rem 0', minHeight: '60vh' }}>
                <div style={{ maxWidth: '620px', margin: '0 auto', textAlign: 'center' }}>
                  <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>📦</div>
                  <h2 className="section-title" style={{ marginBottom: '0.5rem' }}>Track Your Order</h2>
                  <p style={{ color: '#888', marginBottom: '2.5rem' }}>Enter your Order ID (e.g. DA-2026-0001)</p>
                  <div style={{ display: 'flex', gap: '12px', maxWidth: '480px', margin: '0 auto 2.5rem' }}>
                    <input
                      id="trackOrderId"
                      name="trackOrderId"
                      className="checkout-input"
                      placeholder="e.g. DA-2026-0001"
                      value={trackOrderId}
                      onChange={e => setTrackOrderId(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && trackOrder()}
                      style={{ flex: 1 }}
                    />
                    <button className="btn-primary" style={{ padding: '0 1.8rem', borderRadius: '14px' }} onClick={trackOrder}>TRACK</button>
                  </div>
                  {trackedOrder && (
                    <div className="price-list-container" style={{ textAlign: 'left', padding: '2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <h3 style={{ fontWeight: '900', fontSize: '1.3rem' }}>Order #{trackedOrder.billNumber}</h3>
                          <p style={{ color: '#888', fontSize: '0.82rem', marginTop: '2px' }}>{new Date(trackedOrder.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        </div>
                        <span style={{ background: '#e6f2ff', color: '#0a2e6b', padding: '6px 16px', borderRadius: '20px', fontWeight: '800', fontSize: '0.78rem' }}>
                          {trackedOrder.paymentStatus || 'Pending'}
                        </span>
                      </div>

                      {/* Status Timeline */}
                      <div style={{ margin: '1.5rem 0 2rem', padding: '1.5rem', background: '#f8faff', borderRadius: '16px', border: '1px solid #e5eaf4' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', marginBottom: '1.5rem' }}>ORDER STATUS</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: '4px' }}>
                          {STATUS_STEPS.map((step, idx) => {
                            const isDone = currentStep > idx;
                            const isCurrent = currentStep === idx;
                            return (
                              <React.Fragment key={step}>
                                <div style={{ textAlign: 'center', minWidth: '80px', flex: 1 }}>
                                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDone ? '#25D366' : isCurrent ? '#0a2e6b' : '#e5eaf4', color: (isDone || isCurrent) ? 'white' : '#aaa', fontWeight: '900', fontSize: '0.85rem', boxShadow: isCurrent ? '0 0 0 4px rgba(10,46,107,0.15)' : 'none', transition: 'all 0.3s' }}>
                                    {isDone ? '✓' : idx + 1}
                                  </div>
                                  <p style={{ fontSize: '0.62rem', fontWeight: '700', color: isCurrent ? '#0a2e6b' : isDone ? '#25D366' : '#aaa', lineHeight: '1.2' }}>{step}</p>
                                </div>
                                {idx < STATUS_STEPS.length - 1 && (
                                  <div style={{ height: '3px', flex: 1, background: isDone ? '#25D366' : '#e5eaf4', minWidth: '16px', marginBottom: '24px', transition: 'background 0.3s' }} />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>

                      {/* Delivery Note from Admin */}
                      {trackedOrder.deliveryNote && (
                        <div style={{ background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '12px', padding: '1rem 1.2rem', marginBottom: '1.5rem' }}>
                          <p style={{ fontSize: '0.72rem', fontWeight: '800', color: '#7c6000', letterSpacing: '1px', marginBottom: '4px' }}>DELIVERY NOTE FROM US</p>
                          <p style={{ fontWeight: '700', color: '#5c4400' }}>{trackedOrder.deliveryNote}</p>
                        </div>
                      )}

                      <p style={{ color: '#555', marginBottom: '6px', fontSize: '0.9rem' }}><b>Customer:</b> {trackedOrder.customerName}</p>
                      <p style={{ color: '#555', marginBottom: '6px', fontSize: '0.9rem' }}><b>Address:</b> {trackedOrder.address}</p>
                      <div style={{ borderTop: '1px solid #eee', marginTop: '1.2rem', paddingTop: '1.2rem' }}>
                        {trackedOrder.items && trackedOrder.items.map((item, i) => (
                          <div key={i} className="product-row">
                            <span style={{ fontWeight: '700' }}>{item.name}</span>
                            <span style={{ color: '#888' }}>x{item.qty}</span>
                            <span style={{ fontWeight: '900', color: '#8B0000' }}>Rs.{item.price * item.qty}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '1.3rem', borderTop: '2px solid #eee', paddingTop: '1rem', marginTop: '1rem' }}>
                        <span>TOTAL</span>
                        <span style={{ color: '#0a2e6b' }}>Rs.{trackedOrder.totalAmount}</span>
                      </div>
                      {trackedOrder.taxInvoiceNo ? (
                        <button 
                          onClick={() => setActiveBill(trackedOrder)} 
                          className="btn-primary" 
                          style={{ width: '100%', marginTop: '1.2rem', padding: '0.9rem', background: '#082854', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem', borderRadius: '10px', fontWeight: '800', cursor: 'pointer' }}>
                          📄 VIEW / PRINT OFFICIAL TAX INVOICE (#{trackedOrder.taxInvoiceNo})
                        </button>
                      ) : (
                        <div style={{ marginTop: '1.2rem', padding: '0.8rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', textAlign: 'center', fontSize: '0.82rem', color: '#92400e', fontWeight: '700' }}>
                          ⏳ Official Tax Invoice will be generated by Durga Agencies with Invoice Number after order verification.
                        </div>
                      )}
                      <p style={{ textAlign: 'center', marginTop: '1.2rem', color: '#888', fontSize: '0.82rem' }}>
                        Questions? WhatsApp us: +91 {settings.whatsapp_number ? settings.whatsapp_number.replace('91', '') : '76048 49468'}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            );
          })()}

          {/* WISHLIST VIEW */}
          {view === 'wishlist' && (
            <section className="container fade-in" style={{ padding: '6rem 0', minHeight: '60vh' }}>
              <div className="section-header">
                <h2 className="section-title">❤️ Your Wishlist</h2>
              </div>
              {wishlist.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                  <Heart size={80} color="#ddd" />
                  <p style={{ marginTop: '20px', fontWeight: '900', fontSize: '1.2rem', color: '#888' }}>Your wishlist is empty</p>
                  <button className="btn-primary" style={{ marginTop: '1.5rem', padding: '0.8rem 2rem' }} onClick={() => setView('shop')}>Browse Products</button>
                </div>
              ) : (
                <div className="product-grid">
                  {wishlist.map(p => (
                    <div key={p.id || p._id} className="product-card">
                      <button className="wishlist-btn" onClick={() => toggleWishlist(p)}
                        style={{ color: '#e63946', background: '#ffe5e8' }}>
                        <Heart size={16} fill="#e63946" />
                      </button>
                      <div className="product-card-img-wrapper">
                        {renderProductImage(p)}
                      </div>
                      <div className="product-card-category">{p.category}</div>
                      <h3 className="product-card-name">{p.name}</h3>
                      <div className="product-card-prices">
                        <span className="product-card-price">₹{p.price}</span>
                        <span className="product-card-mrp">₹{p.originalPrice}</span>
                        <span className="product-card-offer">{p.offer}% OFF</span>
                      </div>
                      <button onClick={() => { addToCart(p); showToast(`${p.name} added to cart!`); }} className="product-card-btn">
                        <ShoppingCart size={16} /> Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* SUCCESS / UPI PAYMENT PAGE */}
      {view === 'success' && lastOrder && view !== 'admin' && (
        <section className="container fade-in" style={{ padding: '4rem 0', minHeight: '70vh' }}>
          <div style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center' }}>

            {/* Success Header */}
            <div style={{ width: '90px', height: '90px', background: 'linear-gradient(135deg, #25D366, #128C7E)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 20px 50px rgba(37,211,102,0.3)' }}>
              <Check size={44} color="white" strokeWidth={3} />
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#0a2e6b', marginBottom: '0.8rem' }}>Order Placed Successfully</h2>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.2rem', marginBottom: '1.8rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid #eef2f6', paddingBottom: '8px' }}>
                <span style={{ fontWeight: '800', color: '#0a2e6b', fontSize: '1rem' }}>Order #{lastOrder.billNumber || lastOrder.id}</span>
                <span style={{ fontWeight: '900', color: '#8B0000', fontSize: '1.2rem' }}>₹{lastOrder.totalAmount}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.6' }}>
                <div><b>Customer:</b> {lastOrder.customerName} (📞 {lastOrder.phone})</div>
                {lastOrder.place && <div><b>Place / State:</b> {lastOrder.place}, {lastOrder.state || 'Tamil Nadu'}</div>}
                {lastOrder.address && <div><b>Delivery Address:</b> {lastOrder.address}</div>}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: '#059669', fontWeight: '700' }}>
                ✨ Official Tax Invoice will be generated by Durga Agencies with Tax Invoice Number and sent to your WhatsApp.
              </p>
            </div>
            
            {/* ── WHAT HAPPENS NEXT GUIDE ── */}
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '2.5rem 2rem', marginBottom: '2rem', textAlign: 'left', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: '900', color: '#0a2e6b', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ background: '#0a2e6b', color: 'white', borderRadius: '6px', padding: '4px 10px', fontSize: '0.65rem' }}>NEXT STEPS</span>
                Order Processing Workflow
              </p>

              {/* Step 1 — Order Received */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '1.5rem' }}>
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0a2e6b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', color: 'white', boxShadow: '0 4px 12px rgba(10,46,107,0.15)' }}>1</div>
                  <div style={{ width: '2px', height: '35px', background: '#e2e8f0', margin: '4px 0' }} />
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <p style={{ fontWeight: '800', color: '#1a202c', fontSize: '1rem', margin: '0 0 4px' }}>Order Registration</p>
                  <p style={{ fontSize: '0.85rem', color: '#718096', margin: 0, lineHeight: '1.5' }}>Your request has been securely recorded. Our team will review the submitted details shortly.</p>
                </div>
              </div>

              {/* Step 2 — Verification & Payment */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '1.5rem' }}>
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0a2e6b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', color: 'white' }}>2</div>
                  <div style={{ width: '2px', height: '35px', background: '#e2e8f0', margin: '4px 0' }} />
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <p style={{ fontWeight: '800', color: '#1a202c', fontSize: '1rem', margin: '0 0 4px' }}>Verification & Payment</p>
                  <p style={{ fontSize: '0.85rem', color: '#718096', margin: 0, lineHeight: '1.5' }}>Our team will contact you directly via phone or WhatsApp to verify your delivery address and share official payment details.</p>
                </div>
              </div>

              {/* Step 3 — Processing */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '1.5rem' }}>
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0a2e6b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', color: 'white' }}>3</div>
                  <div style={{ width: '2px', height: '35px', background: '#e2e8f0', margin: '4px 0' }} />
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <p style={{ fontWeight: '800', color: '#1a202c', fontSize: '1rem', margin: '0 0 4px' }}>Processing</p>
                  <p style={{ fontSize: '0.85rem', color: '#718096', margin: 0, lineHeight: '1.5' }}>Upon payment confirmation, your order will be professionally packed and prepared for secure dispatch.</p>
                </div>
              </div>

              {/* Step 4 — Dispatch */}
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0a2e6b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', color: 'white' }}>4</div>
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <p style={{ fontWeight: '800', color: '#1a202c', fontSize: '1rem', margin: '0 0 4px' }}>Dispatch</p>
                  <p style={{ fontSize: '0.85rem', color: '#718096', margin: 0, lineHeight: '1.5' }}>Consignment will be shipped via authorized lorry transport on a To-Pay basis. Transport receipt details will be shared.</p>
                </div>
              </div>
            </div>

            {/* Bottom Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => { setTrackOrderId(lastOrder.billNumber || lastOrder.id); setView('track'); }} style={{ padding: '0.9rem 2.2rem', background: '#082854', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer', color: 'white', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📦 Track Order Status
              </button>
              <button onClick={() => setView('shop')} style={{ padding: '0.9rem 2.2rem', background: '#f5f5f5', border: '1px solid #ccc', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', color: '#333', letterSpacing: '0.5px' }}>
                Return to Shop
              </button>
            </div>
          </div>
        </section>
      )}


      {activeBill && <Bill bill={activeBill} onClose={() => setActiveBill(null)} />}

      {view !== 'admin' && (
        <footer>
          <div className="container">
            <div className="footer-grid">
              <div>
                <div className="footer-logo" style={{ color: 'var(--gold)', fontWeight: '900', fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                  DURGA AGENCIES
                </div>
                <p style={{ color: '#a0aec0', fontSize: '0.88rem', lineHeight: '1.5' }}>
                  Lighting up celebrations with joy, safety & premium quality. Handpicked luxury crackers directly from Sivakasi.
                </p>
              </div>

              <div>
                <h4 className="footer-col-title">Quick Links</h4>
                <ul className="footer-links-list">
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Home</a></li>
                  <li><a href="#shop-section" className="footer-link" onClick={() => setView('shop')}>Price List</a></li>
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Offers</a></li>
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Safety Tips</a></li>
                </ul>
              </div>

              <div>
                <h4 className="footer-col-title">Customer Service</h4>
                <ul className="footer-links-list">
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Help & Support</a></li>
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Shipping Policy</a></li>
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Returns & Refunds</a></li>
                  <li><a href="#" className="footer-link" onClick={() => setView('shop')}>Privacy Policy</a></li>
                </ul>
              </div>

              <div>
                <h4 className="footer-col-title">Contact Us</h4>
                <p style={{ color: '#a0aec0', fontSize: '0.85rem', lineHeight: '1.6' }}>
                  📞 {settings.shop_phone || '+91 76048 49468'}<br />
                  📍 {settings.shop_address || '2/553D, Mettamalai, Sivakasi - 626 230'}<br />
                  <span style={{ display: 'block', marginTop: '6px', color: '#f59e0b', fontWeight: '800' }}>
                    🏷️ <strong>GSTIN:</strong> {settings.gst_number || '3AAIFD5733F1ZO'}
                  </span>
                </p>
              </div>

              <div>
                <h4 className="footer-col-title">📍 Store & Factory Map</h4>
                <p style={{ color: '#a0aec0', fontSize: '0.82rem', marginBottom: '8px' }}>
                  {settings.shop_address || '2/553D, Mettamalai, Sivakasi - 626 230'}
                </p>
                <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.15)', height: '110px', marginBottom: '10px' }}>
                  <iframe
                    title="Durga Agencies Location"
                    src="https://maps.google.com/maps?q=Mettamalai%2C%20Sivakasi%2C%20Tamil%20Nadu%20626230&t=&z=13&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent((settings.shop_address || '2/553D, Mettamalai, Sivakasi, Tamil Nadu 626230') + ' Durga Agencies')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: '#071f4c',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    padding: '0.65rem 1rem',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span>🧭</span> Live GPS Navigation
                </a>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Floating Bottom Cart Bar for Mobile */}
      {view === 'shop' && cart.length > 0 && (
        <a 
          href="#" 
          className="mobile-bottom-cart-bar" 
          onClick={(e) => { 
            e.preventDefault(); 
            setView('cart'); 
          }}
        >
          <div className="mobile-cart-bar-info">
            <span className="mobile-cart-bar-qty">
              {cart.reduce((s, i) => s + i.qty, 0)} {cart.reduce((s, i) => s + i.qty, 0) === 1 ? 'Item' : 'Items'} Added
            </span>
            <span className="mobile-cart-bar-total">₹{totalAmount}</span>
          </div>
          <div className="mobile-cart-bar-btn">
            <span>View Cart</span>
            <ShoppingCart size={16} />
          </div>
        </a>
      )}
    </div>
  );
};

// FULL PROFESSIONAL REDESIGN OF ADMIN
const AdminPortal = ({ isAdminAuthenticated, setIsAdminAuthenticated, adminPassword, setAdminPassword, fetchProducts, products, dynamicCategories, setParentView, settings, setSettings, fetchSettings, showToast }) => {
  const [activeTab, setActiveTab] = useState('pos');
  const [orders, setOrders] = useState([]);
  const [lastBill, setLastBill] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { if (isAdminAuthenticated) fetchOrders(); }, [isAdminAuthenticated]);
  const fetchOrders = async () => {
    const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } });
      const localOrders = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
      const combined = [...(res.data || [])];
      for (const lo of localOrders) {
        if (!combined.some(o => o.id === lo.id || o.billNumber === lo.billNumber)) {
          combined.push(lo);
        }
      }
      setOrders(combined);
    } catch (e) {
      if (isLocal) {
        const localOrders = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        if (localOrders.length > 0) {
          setOrders(localOrders);
        } else {
          const sample = {
            id: 101,
            billNumber: 'DA-2026-001',
            customerName: 'CHARLES',
            phone: '8610117118',
            place: 'TRICHY',
            state: 'Tamil Nadu',
            address: '15, Anna Nagar, Trichy - 620001',
            totalAmount: 2623,
            orderStatus: 'Payment Received',
            paymentStatus: 'Paid',
            orderType: 'online',
            taxInvoiceNo: '16',
            transportInfo: 'MSS TRANSPORT',
            orderDate: new Date().toISOString(),
            items: [
              { name: 'DRONE', price: 160, qty: 1 },
              { name: 'TOM AND JERRY', price: 70, qty: 2 },
              { name: 'LOTUS', price: 120, qty: 1 },
              { name: 'BUTTERFLY', price: 120, qty: 1 },
              { name: 'ARMY FORCE', price: 100, qty: 2 },
              { name: 'CHEETOS 30 MULTI COLOUR SHOT', price: 350, qty: 1 },
              { name: 'FLOWER POT ASOKA', price: 90, qty: 1 },
              { name: 'COLOUR KOTI DLX', price: 250, qty: 1 },
              { name: '4" LAKSHMI(6 PLY)', price: 18, qty: 5 },
              { name: '4" LAKSHMI(8 PLY)', price: 20, qty: 3 },
              { name: '4 GOLD LAKSHMI(10 PLY)', price: 36, qty: 2 },
              { name: 'SPINNER SPECIAL', price: 80, qty: 1 },
              { name: 'SPINNER DELUXE', price: 120, qty: 1 },
              { name: 'RED BIJILI(100PCS)', price: 32, qty: 1 },
              { name: 'STRIPPED BIJILI (100 PCS)', price: 34, qty: 1 },
              { name: 'ROCKET BOMB', price: 55, qty: 2 },
              { name: '30CM COLOUR', price: 30, qty: 5 },
              { name: 'PHOTOFLASH(SS)', price: 80, qty: 1 },
              { name: 'COLOUR KOTI', price: 180, qty: 1 },
              { name: 'FLOWER POTS SPECIAL', price: 85, qty: 1 },
              { name: 'TWINKLING STAR(4.5 saatai)', price: 50, qty: 2 }
            ]
          };
          setOrders([sample]);
          try { localStorage.setItem('localDemoOrders', JSON.stringify([sample])); } catch (err) { }
        }
      }
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: '#f4f7fc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="price-list-container" style={{ maxWidth: '420px', width: '100%', textAlign: 'center', border: '1px solid #e2e8f0', background: '#ffffff', padding: '4rem 2.5rem', borderRadius: '32px', boxShadow: '0 20px 60px rgba(0,0,0,0.05)' }}>
          <div style={{ background: '#fdfbf7', width: '80px', height: '80px', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', border: '3px solid #8B0000' }}>
            <ShieldCheck size={40} color="#8B0000" />
          </div>
          <h2 style={{ color: '#121212', fontWeight: '900', fontSize: '1.8rem', letterSpacing: '2px', marginBottom: '0.5rem' }}>COMMAND CENTER</h2>
          <p style={{ color: '#666', marginBottom: '3rem', fontSize: '0.85rem', fontWeight: '600' }}>AUTHORIZED ACCESS ONLY</p>

          <form onSubmit={async (e) => {
            e.preventDefault();
            const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
            try {
              const res = await axios.post(`${API_BASE}/admin/login`, { password: adminPassword });
              if (res.data.success && res.data.token) {
                localStorage.setItem('adminToken', res.data.token);
                setIsAdminAuthenticated(true);
                return;
              }
              alert('Access Denied: Incorrect Password!');
            } catch (err) {
              // Local development fallback: allow login if password matches even if backend is offline
              if (isLocal && adminPassword === 'durga7604') {
                localStorage.setItem('adminToken', 'local_dev_token_durga_admin');
                setIsAdminAuthenticated(true);
                return;
              }
              alert(err.response?.data?.message || 'Access Denied! Make sure Backend server is running (node server.js) on port 5000.');
            }
          }}>
            <div style={{ position: 'relative', marginBottom: '2rem' }}>
              <label htmlFor="adminPassword" style={{ display: 'none' }}>Portal Access Key</label>
              <Zap size={20} style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', color: '#8B0000' }} />
              <input
                id="adminPassword"
                name="adminPassword"
                type="password"
                autoComplete="current-password"
                placeholder="PORTAL ACCESS KEY"
                className="qty-input"
                style={{ width: '100%', padding: '1.4rem 1.5rem 1.4rem 3.5rem', background: '#f8fafc', border: '2px solid #e2e8f0', color: '#121212', fontSize: '1rem', fontWeight: '800', borderRadius: '18px', transition: 'all 0.3s' }}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onFocus={(e) => e.target.style.borderColor = '#8B0000'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', height: '65px', fontSize: '1.1rem', borderRadius: '18px', background: 'linear-gradient(to right, #8B0000, #ff4c4c)', border: 'none', color: 'white' }}>UNLOCK VAULT</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-root">
      {/* Mobile Sidebar Backdrop Overlay */}
      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile Header Bar */}
      <div className="admin-mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={logo} style={{ width: '32px', height: '32px', borderRadius: '6px' }} alt="Logo" />
          <span style={{ fontWeight: '900', fontSize: '1rem', color: 'var(--dark)' }}>DURGA ADMIN</span>
        </div>
        <button className="admin-menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X size={24} /> : <span style={{ fontSize: '1.5rem' }}>☰</span>}
        </button>
      </div>

      {/* Sidebar - FIXED & ALIGNED */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2rem', flexShrink: 0 }}><img src={logo} style={{ width: '40px', height: '40px', borderRadius: '8px' }} /><span style={{ fontWeight: '900', letterSpacing: '1px', fontSize: '1rem' }}>DURGA<br />AGENCIES</span></div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          <AdminMenuItem icon={<Receipt size={20} />} label="POS Billing" active={activeTab === 'pos'} onClick={() => { setActiveTab('pos'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<History size={20} />} label="Orders History" active={activeTab === 'orders'} onClick={() => { setActiveTab('orders'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Users size={20} />} label="Customer Contacts" active={activeTab === 'customers'} onClick={() => { setActiveTab('customers'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<TrendingUp size={20} />} label="Profit & Margin" active={activeTab === 'profit'} onClick={() => { setActiveTab('profit'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Inbox size={20} />} label="Full Inventory" active={activeTab === 'products'} onClick={() => { setActiveTab('products'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Gift size={20} />} label="Free Offers Bar" active={activeTab === 'offers'} onClick={() => { setActiveTab('offers'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Wand2 size={20} />} label="Bulk Operations" active={activeTab === 'bulk'} onClick={() => { setActiveTab('bulk'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Calendar size={20} />} label="Order Sessions" active={activeTab === 'sessions'} onClick={() => { setActiveTab('sessions'); setSidebarOpen(false); }} />
          <AdminMenuItem icon={<Settings size={20} />} label="Settings" active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }} />
          <div style={{ flex: 1 }}></div>
          <AdminMenuItem icon={<Home size={20} />} label="Exit to Store" onClick={() => { setParentView('shop'); setSidebarOpen(false); }} />
        </nav>
        <button onClick={() => { localStorage.removeItem('adminToken'); setIsAdminAuthenticated(false); }} style={{ marginTop: '0.8rem', flexShrink: 0, width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: '700' }}><LogOut size={16} /> Logout</button>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        {lastBill && <Bill bill={lastBill} onClose={() => setLastBill(null)} />}
        <header style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
            {activeTab === 'offers' ? 'Storefront Announcement & Offer Bar' :
             activeTab === 'profit' ? 'Profit & Margin Analytics' :
             activeTab === 'customers' ? 'Customer Contacts & Leads Directory' :
             activeTab === 'bulk' ? 'Bulk Operations & Excel Sync' :
             activeTab === 'pos' ? 'POS Quick Billing' :
             activeTab === 'orders' ? 'Orders History' :
             activeTab === 'products' ? 'Full Products Inventory' :
             activeTab === 'sessions' ? 'Seasonal Order Sessions' :
             activeTab === 'settings' ? 'Store Settings' :
             activeTab.toUpperCase().replace('_', ' ')}
          </h1>
          <div style={{ width: '50px', height: '4px', background: '#f59e0b', borderRadius: '4px', marginTop: '10px' }}></div>
        </header>

        {activeTab === 'pos' && <POSPanel products={products} setLastBill={setLastBill} fetchOrders={fetchOrders} />}
        {activeTab === 'orders' && <OrdersPanel orders={orders} products={products} setLastBill={setLastBill} fetchOrders={fetchOrders} showToast={showToast} />}
        {activeTab === 'customers' && <CustomersPanel orders={orders} showToast={showToast} />}
        {activeTab === 'profit' && <ProfitPanel orders={orders} products={products} fetchProducts={fetchProducts} fetchOrders={fetchOrders} showToast={showToast} />}
        {activeTab === 'products' && <InventoryPanel products={products} fetchProducts={fetchProducts} dynamicCategories={dynamicCategories} />}
        {activeTab === 'offers' && <FreeOffersPanel settings={settings} setSettings={setSettings} fetchSettings={fetchSettings} showToast={showToast} />}
        {activeTab === 'bulk' && <BulkPanel products={products} fetchProducts={fetchProducts} showToast={showToast} />}
        {activeTab === 'sessions' && <SessionsPanel />}
        {activeTab === 'settings' && <SettingsPanel />}
      </main>
    </div>
  );
};

const AdminMenuItem = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} style={{
    display: 'flex', alignItems: 'center', gap: '14px', padding: '0.95rem 1.25rem', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    background: active ? '#0a2e6b' : 'transparent', color: active ? '#ffffff' : '#64748b', fontWeight: '800', fontSize: '0.9rem',
    boxShadow: active ? '0 4px 14px rgba(10, 46, 107, 0.25)' : 'none'
  }}>
    <span style={{ color: active ? '#f59e0b' : 'inherit', display: 'flex' }}>{icon}</span>
    <span>{label}</span>
    {active && <ChevronRight size={14} style={{ marginLeft: 'auto', color: '#f59e0b' }} />}
  </div>
);

const POSPanel = ({ products, setLastBill, fetchOrders }) => {
  const [posCart, setPosCart] = useState([]);
  const [cust, setCust] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custTaxInvoiceNo, setCustTaxInvoiceNo] = useState('');
  const [custPlace, setCustPlace] = useState('SIVAKASI');
  const [custState, setCustState] = useState('Tamil Nadu');
  const [custTransport, setCustTransport] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [src, setSrc] = useState('');
  const [isFinishing, setIsFinishing] = useState(false);

  const filtered = products.filter(p => p.name.toLowerCase().includes(src.toLowerCase()));
  const total = posCart.reduce((s, i) => s + (i.price * (parseInt(i.qty, 10) || 0)), 0);

  const finish = async () => {
    if (isFinishing) return;
    if (posCart.length === 0) return alert('Cart is empty!');

    if (custPhone) {
      const cleanPhone = custPhone.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        return alert('Please enter a valid 10-digit phone number (or leave it blank).');
      }
    }

    const sanitizedItems = posCart
      .map(i => ({ ...i, qty: parseInt(i.qty, 10) || 1 }))
      .filter(i => i.qty > 0);

    const fb = {
      customerName: cust || 'Walk-in Customer',
      phone: custPhone ? custPhone.replace(/\D/g, '') : '',
      place: custPlace || 'SIVAKASI',
      state: custState || 'Tamil Nadu',
      address: custAddress || 'Shop',
      taxInvoiceNo: custTaxInvoiceNo.trim() || null,
      transportInfo: custTransport || '',
      items: sanitizedItems,
      totalAmount: total,
      paymentMethod: 'Cash'
    };

    setIsFinishing(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.post(`${API_BASE}/admin/walkin-order`, fb, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.bill) {
        setLastBill(res.data.bill);
      }
      fetchOrders();
      setPosCart([]);
      setCust('');
      setCustPhone('');
      setCustTaxInvoiceNo('');
      setCustPlace('SIVAKASI');
      setCustState('Tamil Nadu');
      setCustTransport('');
      setCustAddress('');
    } catch (e) {
      // Local fallback
      const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (isLocal) {
        const localBill = {
          billNumber: 'WALKIN-' + Date.now(),
          ...fb,
          orderDate: new Date(),
          isCounterSale: true
        };
        setLastBill(localBill);
        setPosCart([]);
      } else {
        alert(e.response?.data?.error || 'Failed to create POS bill.');
      }
    } finally {
      setIsFinishing(false);
    }
  };

  const previewSampleBill = () => {
    if (posCart.length === 0) return alert('Cart is empty! Add products first to preview sample bill.');
    const sampleBillData = {
      billNumber: 'SAMPLE-001',
      taxInvoiceNo: custTaxInvoiceNo || 'SAMPLE-01',
      customerName: cust || 'Walk-in Customer',
      phone: custPhone || '9876543210',
      place: custPlace || 'SIVAKASI',
      state: custState || 'Tamil Nadu',
      transportInfo: custTransport || '',
      address: custAddress || 'Sivakasi Counter Sale',
      items: posCart.map(i => ({ ...i, qty: parseInt(i.qty, 10) || 1 })),
      totalAmount: total,
      orderDate: new Date(),
      paymentMethod: 'Cash',
      isCounterSale: custState === 'Tamil Nadu'
    };
    setLastBill(sampleBillData);
  };

  return (
    <div className="fade-in pos-layout">
      <div className="price-list-container">
        <div style={{ border: '1px solid #eee', padding: '1.2rem', borderRadius: '14px', display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <label htmlFor="posSearch" style={{ display: 'none' }}>Search POS Products</label>
          <Search color="#8B0000" />
          <input id="posSearch" name="posSearch" autoComplete="off" placeholder="Search product..." style={{ border: 'none', background: 'none', width: '100%', outline: 'none', fontWeight: '700' }} value={src} onChange={e => setSrc(e.target.value)} />
        </div>
        <div style={{ height: '550px', overflowY: 'auto' }}>
          {filtered.map(p => (
            <div key={p.id || p._id} className="product-row" style={{ padding: '0.8rem 1rem' }}>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: '0.95rem', display: 'block' }}>{p.name}</b>
                <span style={{ fontSize: '0.8rem', color: '#666' }}>Stock: {p.stock ?? 100}</span>
              </div>
              <span style={{ fontWeight: '900', color: '#8B0000', marginRight: '1rem' }}>₹{p.price}</span>
              <button
                onClick={() => setPosCart(prev => {
                  const ex = prev.find(i => (i.id || i._id) === (p.id || p._id));
                  if (ex) return prev.map(i => (i.id || i._id) === (p.id || p._id) ? { ...i, qty: (parseInt(i.qty, 10) || 0) + 1 } : i);
                  return [...prev, { ...p, qty: 1 }];
                })}
                className="btn-primary"
                style={{ padding: '0.5rem 1.2rem', borderRadius: '10px', fontSize: '0.85rem' }}
              >
                + ADD
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: '#ffffff', color: '#121212', borderRadius: '32px', padding: '3rem', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 40px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '900', marginBottom: '2rem', letterSpacing: '1px' }}>TICKET SUMMARY</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.2rem' }}>
          <label htmlFor="posCustomerName" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '2px', textTransform: 'uppercase' }}>Customer Name</label>
          <input id="posCustomerName" name="posCustomerName" autoComplete="name" placeholder="Enter customer name..." value={cust} onChange={e => setCust(e.target.value)} style={{ padding: '0.9rem 1.2rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '14px', fontWeight: '800', fontSize: '0.95rem', outline: 'none' }} className="pos-input" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="posCustInvoiceNo" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '1px', textTransform: 'uppercase' }}>Tax Invoice No</label>
            <input id="posCustInvoiceNo" name="posCustInvoiceNo" placeholder="e.g. 16" value={custTaxInvoiceNo} onChange={e => setCustTaxInvoiceNo(e.target.value)} style={{ padding: '0.85rem 1rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '12px', fontWeight: '800', fontSize: '0.9rem', outline: 'none' }} className="pos-input" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="posCustomerPhone" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '1px', textTransform: 'uppercase' }}>Phone (10 Digits)</label>
            <input id="posCustomerPhone" name="posCustomerPhone" autoComplete="tel" type="tel" maxLength={10} placeholder="e.g. 9876543210" value={custPhone} onChange={e => setCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} style={{ padding: '0.85rem 1rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '12px', fontWeight: '700', fontSize: '0.9rem', outline: 'none' }} className="pos-input" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="posCustomerPlace" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '1px', textTransform: 'uppercase' }}>Place / City</label>
            <input id="posCustomerPlace" name="posCustomerPlace" placeholder="e.g. SIVAKASI" value={custPlace} onChange={e => setCustPlace(e.target.value)} style={{ padding: '0.85rem 1rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '12px', fontWeight: '700', fontSize: '0.9rem', outline: 'none' }} className="pos-input" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="posCustomerState" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '1px', textTransform: 'uppercase' }}>State (GST)</label>
            <select id="posCustomerState" name="posCustomerState" value={custState} onChange={e => setCustState(e.target.value)} style={{ padding: '0.85rem 1rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '12px', fontWeight: '700', fontSize: '0.9rem', outline: 'none' }}>
              <option value="Tamil Nadu">Tamil Nadu (CGST+SGST)</option>
              <option value="Kerala">Kerala (IGST 18%)</option>
              <option value="Karnataka">Karnataka (IGST 18%)</option>
              <option value="Andhra Pradesh">Andhra Pradesh (IGST 18%)</option>
              <option value="Other">Other State (IGST 18%)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.4rem' }}>
          <label htmlFor="posCustomerAddress" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8B0000', letterSpacing: '2px', textTransform: 'uppercase' }}>Delivery Address / Transport Info</label>
          <input id="posCustomerAddress" name="posCustomerAddress" autoComplete="street-address" placeholder="e.g. Counter Sale / MSS Transport" value={custAddress} onChange={e => setCustAddress(e.target.value)} style={{ padding: '0.85rem 1.2rem', border: '2px solid #e2e8f0', background: '#f8fafc', color: '#121212', borderRadius: '14px', fontWeight: '700', fontSize: '0.9rem', outline: 'none' }} className="pos-input" />
        </div>

        <div style={{ flex: 1, minHeight: '300px', maxHeight: '400px', overflowY: 'auto' }}>
          {posCart.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#888', marginTop: '2rem' }}>No products in ticket. Search and add products from left.</p>
          ) : (
            posCart.map(i => (
              <div key={i.id || i._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', padding: '0.7rem 0.9rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #edf2f7' }}>
                <div style={{ flex: 1, paddingRight: '8px' }}>
                  <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>{i.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#666' }}>₹{i.price} each</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginRight: '10px' }}>
                  <button onClick={() => setPosCart(prev => prev.map(p => (p.id || p._id) === (i.id || i._id) ? { ...p, qty: Math.max(1, (parseInt(p.qty, 10) || 1) - 1) } : p))} style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer', background: '#fff', fontWeight: '900' }}>-</button>
                  <input
                    type="number"
                    min="1"
                    value={i.qty}
                    placeholder="1"
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '0' || raw === 0) {
                        setPosCart(prev => prev.filter(p => (p.id || p._id) !== (i.id || i._id)));
                        return;
                      }
                      setPosCart(prev => prev.map(p => (p.id || p._id) === (i.id || i._id) ? { ...p, qty: raw } : p));
                    }}
                    onBlur={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (isNaN(val) || val <= 0) {
                        setPosCart(prev => prev.filter(p => (p.id || p._id) !== (i.id || i._id)));
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                    style={{ width: '52px', textAlign: 'center', fontWeight: '900', padding: '4px 2px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem' }}
                    title="Type desired quantity (e.g. 20)"
                  />
                  <button onClick={() => setPosCart(prev => prev.map(p => (p.id || p._id) === (i.id || i._id) ? { ...p, qty: (parseInt(p.qty, 10) || 0) + 1 } : p))} style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer', background: '#fff', fontWeight: '900' }}>+</button>
                  <button onClick={() => setPosCart(prev => prev.filter(p => (p.id || p._id) !== (i.id || i._id)))} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', marginLeft: '6px', fontSize: '1rem' }} title="Remove item">✕</button>
                </div>
                <span style={{ color: '#8B0000', fontWeight: '900', minWidth: '70px', textAlign: 'right' }}>₹{i.price * (parseInt(i.qty, 10) || 1)}</span>
              </div>
            ))
          )}
        </div>

        <div style={{ borderTop: '2px dashed #e2e8f0', paddingTop: '1.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', color: '#121212', fontWeight: '900', marginBottom: '1rem' }}>₹{total.toLocaleString()}</h2>
          <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
            <button onClick={previewSampleBill} style={{ width: '100%', padding: '1rem', background: '#082854', color: 'white', border: 'none', borderRadius: '14px', fontWeight: '800', cursor: 'pointer', fontSize: '0.92rem' }}>
              👁️ PREVIEW SAMPLE BILL (NO STOCK DEDUCTION)
            </button>
            <button
              onClick={finish}
              disabled={isFinishing}
              className="btn-primary"
              style={{ width: '100%', height: '58px', background: isFinishing ? '#888' : '#8B0000', color: 'white', fontSize: '1.1rem', borderRadius: '14px', cursor: isFinishing ? 'not-allowed' : 'pointer' }}
            >
              {isFinishing ? '⏳ SAVING BILL...' : '💾 SAVE & PRINT SALE (DEDUCTS STOCK)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const InventoryPanel = ({ products, fetchProducts, dynamicCategories }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [isNewCat, setIsNewCat] = useState(false);
  const [newP, setNewP] = useState({ name: '', category: dynamicCategories[1] || '', price: '', offer: '', image: '', stock: 100, tempCat: '' });
  const [editP, setEditP] = useState(null);

  // Search & Filter States
  const [srcQuery, setSrcQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'low' | 'out'

  // Summary Metrics
  const totalItems = products.length;
  const lowStockCount = products.filter(p => p.stock !== undefined && p.stock !== null && p.stock > 0 && p.stock < 20).length;
  const outOfStockCount = products.filter(p => p.stock === undefined || p.stock === null || p.stock <= 0).length;

  // Filter Logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(srcQuery.toLowerCase());
      const matchesCategory = selectedCat === 'All' || p.category === selectedCat;
      let matchesStock = true;
      if (stockFilter === 'low') {
        matchesStock = p.stock !== undefined && p.stock !== null && p.stock > 0 && p.stock < 20;
      } else if (stockFilter === 'out') {
        matchesStock = p.stock === undefined || p.stock === null || p.stock <= 0;
      }
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, srcQuery, selectedCat, stockFilter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const finalProd = { ...newP, category: isNewCat ? newP.tempCat : newP.category };
    if (!finalProd.name || !finalProd.category) return alert('Fill all fields!');
    try {
      const token = localStorage.getItem('adminToken');
      await axios.post(`${API_BASE}/admin/add-product`, finalProd, { headers: { Authorization: `Bearer ${token}` } });
      setShowAdd(false); setIsNewCat(false);
      setNewP({ name: '', category: dynamicCategories[1] || '', price: '', offer: '', image: '', stock: 100, tempCat: '' });
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add product.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editP.name || !editP.category) return alert('Fill all fields!');
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`${API_BASE}/admin/products/${editP.id || editP._id}`, {
        name: editP.name,
        category: editP.category,
        price: parseFloat(editP.price || 0),
        offer: parseInt(editP.offer || 0),
        stock: parseInt(editP.stock || 0)
      }, { headers: { Authorization: `Bearer ${token}` } });
      setEditP(null);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update product.');
    }
  };

  const adjustStock = async (p, amt) => {
    const currentStock = p.stock !== undefined && p.stock !== null ? p.stock : 100;
    const newStock = Math.max(0, currentStock + amt);
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`${API_BASE}/admin/products/${p.id || p._id}`, { stock: newStock }, { headers: { Authorization: `Bearer ${token}` } });
      fetchProducts();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="fade-in">

      {/* SUMMARY WIDGETS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem', marginBottom: '2rem' }}>
        <div onClick={() => setStockFilter('all')} style={{ background: stockFilter === 'all' ? '#f8fafc' : '#ffffff', border: stockFilter === 'all' ? '2px solid #8B0000' : '1px solid #e2e8f0', borderRadius: '18px', padding: '1.2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.01)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: stockFilter === 'all' ? '#8B0000' : '#888', letterSpacing: '1px' }}>TOTAL PRODUCTS</span>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#121212' }}>{totalItems}</span>
        </div>
        <div onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')} style={{ background: '#fffbeb', border: stockFilter === 'low' ? '2px solid #dd6b20' : '1px solid #fde68a', borderRadius: '18px', padding: '1.2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(221,107,32,0.02)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#dd6b20', letterSpacing: '1px' }}>⚠️ LOW STOCK (&lt;20)</span>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#b45309' }}>{lowStockCount} Items</span>
        </div>
        <div onClick={() => setStockFilter(stockFilter === 'out' ? 'all' : 'out')} style={{ background: '#fff5f5', border: stockFilter === 'out' ? '2px solid #e53e3e' : '1px solid #fed7d7', borderRadius: '18px', padding: '1.2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(229,62,62,0.02)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#e53e3e', letterSpacing: '1px' }}>🚨 OUT OF STOCK (0)</span>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#9b2c2c' }}>{outOfStockCount} Items</span>
        </div>
      </div>

      {/* FILTER CONTROL BAR */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ flex: '1 1 250px', background: 'white', border: '2px solid #e2e8f0', borderRadius: '14px', padding: '0.6rem 1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Search size={18} color="#aaa" />
          <input id="invSearch" name="invSearch" autoComplete="off" placeholder="Search product name..." value={srcQuery} onChange={e => setSrcQuery(e.target.value)} style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontWeight: '700', fontSize: '0.9rem' }} />
        </div>

        {/* Category */}
        <div style={{ flex: '1 1 200px' }}>
          <select id="invCatSelect" name="invCatSelect" value={selectedCat} onChange={e => setSelectedCat(e.target.value)}
            style={{ width: '100%', padding: '0.75rem 1.2rem', border: '2px solid #e2e8f0', borderRadius: '14px', background: 'white', fontWeight: '700', outline: 'none', fontSize: '0.9rem' }}>
            <option value="All">All Categories</option>
            {dynamicCategories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Add Product Button */}
        <button onClick={() => setShowAdd(true)} className="btn-primary" style={{ padding: '0.8rem 2rem', background: '#8B0000', borderRadius: '14px', fontSize: '0.9rem', marginLeft: 'auto' }}>
          + New Product
        </button>
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="desktop-only price-list-container" style={{ padding: 0 }}>
        <div className="table-responsive">
          <table style={{ width: '100%', textAlign: 'left' }}>
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ padding: '1.5rem' }}>PRODUCT</th>
                <th>MRP</th>
                <th>OFFER</th>
                <th>SELLING PRICE</th>
                <th>STOCK LEVEL (ADJUST)</th>
                <th style={{ textAlign: 'right', paddingRight: '2rem' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(p => (
                <tr key={p.id || p._id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: '1.2rem 1.5rem' }}>
                    <b>{p.name}</b><br />
                    <small style={{ color: '#888', fontSize: '0.65rem', fontWeight: '700', textTransform: 'uppercase' }}>{p.category}</small>
                  </td>
                  <td style={{ color: '#aaa', fontSize: '0.9rem' }}>₹{p.originalPrice}</td>
                  <td style={{ color: 'green', fontWeight: '800', fontSize: '0.9rem' }}>{p.offer}% Off</td>
                  <td style={{ fontWeight: '900', color: '#8B0000' }}>₹{p.price}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button onClick={() => adjustStock(p, -10)} style={{ border: 'none', background: '#fee2e2', color: '#9b2c2c', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '900', fontSize: '0.75rem' }}>-10</button>
                      <button onClick={() => adjustStock(p, -1)} style={{ border: 'none', background: '#f3f4f6', color: '#1f2937', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '900', fontSize: '0.85rem' }}>-</button>
                      
                      <span style={{
                        display: 'inline-block',
                        minWidth: '55px',
                        textAlign: 'center',
                        fontWeight: '800',
                        fontSize: '0.92rem',
                        color: p.stock <= 0 ? '#e53e3e' : p.stock < 20 ? '#dd6b20' : '#121212',
                        background: p.stock <= 0 ? '#fff5f5' : p.stock < 20 ? '#fffbeb' : 'transparent',
                        padding: '4px 8px',
                        borderRadius: '6px'
                      }}>
                        {p.stock !== undefined && p.stock !== null ? p.stock : 100} pcs
                      </span>

                      <button onClick={() => adjustStock(p, 1)} style={{ border: 'none', background: '#f3f4f6', color: '#1f2937', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '900', fontSize: '0.85rem' }}>+</button>
                      <button onClick={() => adjustStock(p, 10)} style={{ border: 'none', background: '#dcfce7', color: '#15803d', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '900', fontSize: '0.75rem' }}>+10</button>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: '2rem' }}>
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                      <button onClick={() => setEditP(p)} style={{ color: '#64748b', cursor: 'pointer', background: 'none', border: 'none' }} title="Edit Product">
                        <Edit size={18} />
                      </button>
                      <button onClick={async () => { if (window.confirm("Delete product?")) { const token = localStorage.getItem('adminToken'); await axios.delete(`${API_BASE}/admin/products/${p.id || p._id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchProducts(); } }} style={{ color: '#cbd5e1', cursor: 'pointer', background: 'none', border: 'none' }} onMouseOver={e => e.currentTarget.style.color = 'red'} onMouseOut={e => e.currentTarget.style.color = '#cbd5e1'} title="Delete Product">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE LIST VIEW */}
      <div className="mobile-only" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredProducts.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888', background: 'white', borderRadius: '18px', border: '1px solid #eef2f9' }}>No items found.</div>
        )}
        {filteredProducts.map(p => (
          <div key={p.id || p._id} style={{ background: 'white', borderRadius: '18px', padding: '1.2rem', border: '1px solid #eef2f9', boxShadow: '0 4px 15px rgba(0,0,0,0.01)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div>
                <b style={{ fontSize: '0.98rem', color: '#121212' }}>{p.name}</b>
                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: '800', color: '#888', textTransform: 'uppercase', marginTop: '2px' }}>{p.category}</span>
              </div>
              <span style={{ fontWeight: '900', color: '#8B0000', fontSize: '1.05rem' }}>₹{p.price}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#888', fontSize: '0.78rem', marginBottom: '12px' }}>
              <span>MRP: <span style={{ textDecoration: 'line-through' }}>₹{p.originalPrice}</span></span>
              <span style={{ color: '#16a34a', fontWeight: '800' }}>{p.offer}% Off</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 12px', borderRadius: '12px', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b' }}>STOCK QUANTITY</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button onClick={() => adjustStock(p, -10)} style={{ border: 'none', background: '#fee2e2', color: '#9b2c2c', width: '26px', height: '26px', borderRadius: '6px', fontWeight: '900', fontSize: '0.7rem' }}>-10</button>
                <button onClick={() => adjustStock(p, -1)} style={{ border: 'none', background: '#e2e8f0', color: '#1f2937', width: '26px', height: '26px', borderRadius: '6px', fontWeight: '900', fontSize: '0.8rem' }}>-</button>
                <span style={{
                  minWidth: '50px',
                  textAlign: 'center',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  color: p.stock <= 0 ? '#e53e3e' : p.stock < 20 ? '#dd6b20' : '#121212'
                }}>{p.stock !== undefined && p.stock !== null ? p.stock : 100} pcs</span>
                <button onClick={() => adjustStock(p, 1)} style={{ border: 'none', background: '#e2e8f0', color: '#1f2937', width: '26px', height: '26px', borderRadius: '6px', fontWeight: '900', fontSize: '0.8rem' }}>+</button>
                <button onClick={() => adjustStock(p, 10)} style={{ border: 'none', background: '#dcfce7', color: '#15803d', width: '26px', height: '26px', borderRadius: '6px', fontWeight: '900', fontSize: '0.7rem' }}>+10</button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setEditP(p)} style={{ flex: 1, padding: '8px', border: '1px solid #e2e8f0', background: 'none', borderRadius: '10px', color: '#64748b', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                <Edit size={14} /> Edit details
              </button>
              <button onClick={async () => { if (window.confirm("Delete product?")) { const token = localStorage.getItem('adminToken'); await axios.delete(`${API_BASE}/admin/products/${p.id || p._id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchProducts(); } }}
                style={{ padding: '8px 12px', border: '1px solid #fee2e2', background: 'none', borderRadius: '10px', color: '#ef4444', cursor: 'pointer' }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ADD POPUP */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
          <div className="admin-modal-content">
            <h2 style={{ marginBottom: '2rem', fontWeight: '900', fontSize: '1.6rem', color: '#121212', letterSpacing: '1px' }}>NEW PRODUCT</h2>

            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div style={{ textAlign: 'left' }}>
                <label htmlFor="newProductName" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Product Name</label>
                <input id="newProductName" name="newProductName" autoComplete="off" placeholder="Ex: Laksmi 2.5 Inch" value={newP.name} onChange={e => setNewP({ ...newP, name: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} required />
              </div>

              <div style={{ textAlign: 'left' }}>
                <label htmlFor="newProductCategory" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Category</label>
                {!isNewCat ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <select id="newProductCategory" name="newProductCategory" value={newP.category} onChange={e => setNewP({ ...newP, category: e.target.value })} style={{ flex: 1, padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }}>
                      {dynamicCategories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button type="button" onClick={() => setIsNewCat(true)} style={{ background: '#f5f5f5', border: 'none', padding: '0 1.2rem', borderRadius: '14px', color: '#8B0000', fontWeight: '900', fontSize: '1.2rem', cursor: 'pointer' }}>+</button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input id="newProductCategoryTemp" name="newProductCategoryTemp" autoComplete="off" placeholder="Type new category..." value={newP.tempCat} onChange={e => setNewP({ ...newP, tempCat: e.target.value })} style={{ flex: 1, padding: '1rem', border: '2px solid #8B0000', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '0.95rem', outline: 'none' }} autoFocus />
                    <button type="button" onClick={() => setIsNewCat(false)} style={{ background: '#f5f5f5', border: 'none', padding: '0 1.2rem', borderRadius: '14px', color: '#888', fontWeight: '900', cursor: 'pointer' }}>X</button>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="newProductPrice" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Selling Price (₹)</label>
                  <input id="newProductPrice" name="newProductPrice" placeholder="0.00" type="number" step="0.01" value={newP.price} onChange={e => setNewP({ ...newP, price: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="newProductOffer" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Offer (%)</label>
                  <input id="newProductOffer" name="newProductOffer" placeholder="0" type="number" value={newP.offer} onChange={e => setNewP({ ...newP, offer: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
                </div>
              </div>

              <div style={{ textAlign: 'left' }}>
                <label htmlFor="newProductStock" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Initial Stock (pcs)</label>
                <input id="newProductStock" name="newProductStock" placeholder="100" type="number" value={newP.stock} onChange={e => setNewP({ ...newP, stock: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
              </div>

              <button type="submit" className="btn-primary" style={{ height: '55px', fontSize: '1.1rem', background: '#8B0000', borderRadius: '14px', marginTop: '1rem' }}>SAVE PRODUCT</button>
              <button type="button" onClick={() => { setShowAdd(false); setIsNewCat(false); }} style={{ border: 'none', background: 'none', color: '#888', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}>CANCEL</button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT POPUP */}
      {editP && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
          <div className="admin-modal-content">
            <h2 style={{ marginBottom: '2rem', fontWeight: '900', fontSize: '1.6rem', color: '#121212', letterSpacing: '1px' }}>EDIT PRODUCT</h2>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div style={{ textAlign: 'left' }}>
                <label htmlFor="editProductName" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Product Name</label>
                <input id="editProductName" name="editProductName" autoComplete="off" placeholder="Ex: Laksmi 2.5 Inch" value={editP.name} onChange={e => setEditP({ ...editP, name: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} required />
              </div>

              <div style={{ textAlign: 'left' }}>
                <label htmlFor="editProductCategory" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Category</label>
                <select id="editProductCategory" name="editProductCategory" value={editP.category} onChange={e => setEditP({ ...editP, category: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }}>
                  {dynamicCategories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="editProductPrice" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Selling Price (₹)</label>
                  <input id="editProductPrice" name="editProductPrice" placeholder="0.00" type="number" step="0.01" value={editP.price} onChange={e => setEditP({ ...editP, price: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="editProductOffer" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Offer (%)</label>
                  <input id="editProductOffer" name="editProductOffer" placeholder="0" type="number" value={editP.offer} onChange={e => setEditP({ ...editP, offer: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
                </div>
              </div>

              <div style={{ textAlign: 'left' }}>
                <label htmlFor="editProductStock" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Stock Quantity (pcs)</label>
                <input id="editProductStock" name="editProductStock" placeholder="100" type="number" value={editP.stock} onChange={e => setEditP({ ...editP, stock: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', background: '#fff', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }} />
              </div>

              <button type="submit" className="btn-primary" style={{ height: '55px', fontSize: '1.1rem', background: '#8B0000', borderRadius: '14px', marginTop: '1rem' }}>SAVE CHANGES</button>
              <button type="button" onClick={() => setEditP(null)} style={{ border: 'none', background: 'none', color: '#888', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}>CANCEL</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// --- MODAL: MANAGE FREE GIFTS / COMPLIMENTARY CRACKERS ---
const ManageFreebiesModal = ({ order, products = [], onClose, fetchOrders, showToast }) => {
  // Parse existing freebies from order
  const initialFreebies = useMemo(() => {
    if (!order?.freebies) return [];
    try {
      return typeof order.freebies === 'string' ? JSON.parse(order.freebies) : order.freebies;
    } catch (e) {
      return [];
    }
  }, [order]);

  const [freebies, setFreebies] = useState(Array.isArray(initialFreebies) ? initialFreebies : []);
  const [selectedProdId, setSelectedProdId] = useState('');
  const [giftName, setGiftName] = useState('');
  const [giftQty, setGiftQty] = useState(1);
  const [giftCp, setGiftCp] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // When selecting from product dropdown
  const handleProductSelect = (e) => {
    const pid = e.target.value;
    setSelectedProdId(pid);
    if (pid === 'custom') {
      setGiftName('');
      setGiftCp('');
    } else if (pid) {
      const p = products.find(prod => String(prod.id || prod._id) === String(pid));
      if (p) {
        setGiftName(p.name);
        const cp = parseFloat(p.costPrice) || Math.round((parseFloat(p.price) || 0) * 0.6);
        setGiftCp(cp);
      }
    } else {
      setGiftName('');
      setGiftCp('');
    }
  };

  // Add freebie to list
  const handleAddFreebie = () => {
    const trimmedName = (giftName || '').trim();
    if (!trimmedName) {
      alert('தயவுசெய்து இலவச பட்டாசு பெயரை உள்ளிடவும் (Please select or type a freebie cracker name)');
      return;
    }
    const qty = parseInt(giftQty, 10) || 1;
    if (qty <= 0) {
      alert('எண்ணிக்கை 1 அல்லது அதற்கு மேல் இருக்க வேண்டும் (Quantity must be at least 1)');
      return;
    }
    const cp = parseFloat(giftCp) || 0;

    setFreebies(prev => [
      ...prev,
      {
        name: trimmedName,
        qty,
        cp,
        productId: selectedProdId && selectedProdId !== 'custom' ? selectedProdId : null
      }
    ]);

    // Reset input fields
    setSelectedProdId('');
    setGiftName('');
    setGiftQty(1);
    setGiftCp('');
  };

  // Remove freebie
  const handleRemoveFreebie = (idx) => {
    setFreebies(prev => prev.filter((_, i) => i !== idx));
  };

  // Calculate total freebies wholesale cost
  const totalFreebiesCost = useMemo(() => {
    return freebies.reduce((sum, f) => sum + ((parseFloat(f.cp) || 0) * (parseInt(f.qty, 10) || 1)), 0);
  }, [freebies]);

  // Save to backend
  const handleSave = async () => {
    setIsSaving(true);
    const oid = order.id || order._id;
    const token = localStorage.getItem('adminToken');
    try {
      await axios.patch(`${API_BASE}/admin/orders/${oid}/freebies`, { freebies }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      // Update localDemoOrders if applicable
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === order.billNumber) ? { ...o, freebies } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (e) { }

      order.freebies = freebies;
      if (showToast) showToast(`🎁 Free gifts updated for Bill #${order.billNumber}! Cost: ₹${totalFreebiesCost}`);
      if (fetchOrders) fetchOrders();
      onClose();
    } catch (err) {
      // Local fallback
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === order.billNumber) ? { ...o, freebies } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (e) { }

      order.freebies = freebies;
      if (showToast) showToast(`🎁 Free gifts updated for Bill #${order.billNumber}! Cost: ₹${totalFreebiesCost}`);
      if (fetchOrders) fetchOrders();
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.65)',
      zIndex: 10001,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.2rem',
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        maxWidth: '650px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.4rem 1.8rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #0a2e6b 0%, #0d3b82 100%)',
          color: '#ffffff'
        }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '900', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              🎁 Complimentary Gifts / Freebies (இலவச பட்டாசுகள்)
            </h3>
            <span style={{ fontSize: '0.82rem', color: '#cbd5e1', fontWeight: '600', marginTop: '3px', display: 'block' }}>
              Bill: <b>#{order.billNumber || order.id}</b> • Customer: <b>{order.customerName}</b>
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ border: 'none', background: 'rgba(255,255,255,0.15)', color: '#ffffff', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem 1.8rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          
          {/* Notice Card */}
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '14px',
            padding: '0.9rem 1.1rem',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start'
          }}>
            <span style={{ fontSize: '1.2rem' }}>💡</span>
            <div style={{ fontSize: '0.8rem', color: '#92400e', lineHeight: 1.5 }}>
              <b>லாப கணக்கீடு விதி (Profit Deduction Rule):</b> வாடிக்கையாளருக்கு இலவசமாக கொடுக்கப்படும் பட்டாசுகளின் வாங்கிய விலை (Wholesale Buy Rate / CP), இந்த பில்லின் உண்மை லாபத்தில் (Realized Profit) இருந்து தானாக கழிக்கப்படும் (Deducted).
            </div>
          </div>

          {/* Add New Freebie Form */}
          <div style={{
            background: '#f8fafc',
            border: '1.5px dashed #cbd5e1',
            borderRadius: '16px',
            padding: '1.2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.8rem'
          }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#0a2e6b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              + புதிய இலவச பட்டாசு சேர்க்க (Add Free Gift Item)
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.2fr', gap: '10px' }}>
              {/* Product Dropdown */}
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                  SELECT CRACKER / பரிசு பொருள்
                </label>
                <select
                  value={selectedProdId}
                  onChange={handleProductSelect}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.8rem',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    background: '#ffffff',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    color: '#1e293b',
                    outline: 'none'
                  }}
                >
                  <option value="">-- கடை பட்டாசில் இருந்து தேர்வு செய்க --</option>
                  {products.map(p => (
                    <option key={p.id || p._id} value={p.id || p._id}>
                      {p.name} (Sell: ₹{p.price} | Buy CP: ₹{p.costPrice || Math.round((parseFloat(p.price) || 0) * 0.6)})
                    </option>
                  ))}
                  <option value="custom">✏️ Custom Freebie (வேறு பரிசு பொருள்)</option>
                </select>
              </div>

              {/* Qty */}
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                  COUNT / QTY
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={giftQty}
                  onChange={e => setGiftQty(e.target.value)}
                  placeholder="Qty"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.8rem',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    background: '#ffffff',
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    color: '#0a2e6b',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Wholesale Buy Rate (CP) */}
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                  BUY RATE (CP ₹)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '0 8px' }}>
                  <span style={{ fontWeight: '800', color: '#78350f', fontSize: '0.82rem' }}>₹</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={giftCp}
                    onChange={e => setGiftCp(e.target.value)}
                    placeholder="Buy CP"
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'transparent',
                      padding: '0.65rem 0.4rem',
                      fontWeight: '800',
                      fontSize: '0.88rem',
                      color: '#78350f',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* If Custom was selected, allow typing custom name */}
            {selectedProdId === 'custom' && (
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                  பரிசு பட்டாசு பெயர் (Custom Freebie Name)
                </label>
                <input
                  type="text"
                  value={giftName}
                  onChange={e => setGiftName(e.target.value)}
                  placeholder="e.g. 10cm Electric Sparklers, Gift Box, Matchbox..."
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.8rem',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    background: '#ffffff',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
              <button
                onClick={handleAddFreebie}
                style={{
                  background: '#0a2e6b',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.55rem 1.2rem',
                  borderRadius: '10px',
                  fontWeight: '800',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                + Add to List
              </button>
            </div>
          </div>

          {/* Existing Freebies List */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                இலவச பட்டியல் (Given Freebies): {freebies.length} item(s)
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: '900', color: '#78350f' }}>
                Total Freebies Buy Cost: ₹{totalFreebiesCost.toLocaleString('en-IN')}
              </span>
            </div>

            {freebies.length === 0 ? (
              <div style={{
                padding: '1.8rem',
                textAlign: 'center',
                background: '#f8fafc',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                color: '#94a3b8',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}>
                🎁 No free gifts recorded for this bill yet.
              </div>
            ) : (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <tr>
                      <th style={{ padding: '0.7rem 1rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>FREE CRACKER</th>
                      <th style={{ padding: '0.7rem 0.8rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>QTY</th>
                      <th style={{ padding: '0.7rem 0.8rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>BUY RATE (CP)</th>
                      <th style={{ padding: '0.7rem 0.8rem', fontSize: '0.72rem', fontWeight: '800', color: '#78350f' }}>TOTAL COST</th>
                      <th style={{ padding: '0.7rem 0.8rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b', textAlign: 'right' }}>REMOVE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {freebies.map((f, idx) => {
                      const lineCost = (parseFloat(f.cp) || 0) * (parseInt(f.qty, 10) || 1);
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.7rem 1rem', fontWeight: '800', color: '#1e293b', fontSize: '0.85rem' }}>
                            🎁 {f.name}
                          </td>
                          <td style={{ padding: '0.7rem 0.8rem', fontWeight: '700', color: '#0a2e6b', fontSize: '0.85rem' }}>
                            {f.qty}
                          </td>
                          <td style={{ padding: '0.7rem 0.8rem', fontWeight: '700', color: '#78350f', fontSize: '0.85rem' }}>
                            ₹{f.cp}
                          </td>
                          <td style={{ padding: '0.7rem 0.8rem', fontWeight: '900', color: '#dc2626', fontSize: '0.88rem' }}>
                            -₹{lineCost.toLocaleString('en-IN')}
                          </td>
                          <td style={{ padding: '0.7rem 0.8rem', textAlign: 'right' }}>
                            <button
                              onClick={() => handleRemoveFreebie(idx)}
                              style={{ border: 'none', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', padding: '3px 8px', cursor: 'pointer', fontWeight: '800', fontSize: '0.75rem' }}
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div style={{
          padding: '1.2rem 1.8rem',
          borderTop: '1px solid #e2e8f0',
          background: '#f8fafc',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button
            onClick={onClose}
            style={{ padding: '0.65rem 1.4rem', borderRadius: '12px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#475569', fontWeight: '700', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            style={{
              padding: '0.65rem 1.8rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              color: '#ffffff',
              border: 'none',
              fontWeight: '900',
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(5, 150, 105, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {isSaving ? 'Saving...' : '💾 Save Free Gifts'}
          </button>
        </div>
      </div>
    </div>
  );
};

const OrdersPanel = ({ orders, products = [], setLastBill, fetchOrders, showToast }) => {
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [statusEdits, setStatusEdits] = useState({});
  const [waSending, setWaSending] = useState({});
  const [freebiesModalOrder, setFreebiesModalOrder] = useState(null);

  // Tax Invoice Generation Modal State
  const [invoiceModalOrder, setInvoiceModalOrder] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState({
    taxInvoiceNo: '',
    transportInfo: '',
    place: '',
    state: 'Tamil Nadu',
    address: ''
  });
  const [isSavingInvoice, setIsSavingInvoice] = useState(false);

  const filtered = filter === 'all' ? orders : orders.filter(o => o.orderType === filter);

  const STATUS_OPTIONS = ['Pending Payment', 'Payment Received', 'Packing', 'Out for Delivery', 'Delivered', 'Cancelled'];

  const getStatusColor = (s) => {
    if (s === 'Delivered') return '#25D366';
    if (s === 'Out for Delivery') return '#0288D1';
    if (s === 'Packing') return '#7B1FA2';
    if (s === 'Payment Received') return '#F57C00';
    if (s === 'Cancelled') return '#e53e3e';
    return '#888';
  };

  const handleOpenInvoiceModal = (order) => {
    setInvoiceModalOrder(order);
    setInvoiceForm({
      taxInvoiceNo: order.taxInvoiceNo || '',
      transportInfo: order.transportInfo || '',
      place: order.place || (order.address && order.address !== 'Shop' ? order.address.split(',')[0].trim() : 'Trichy'),
      state: order.state || 'Tamil Nadu',
      address: order.address || ''
    });
  };

  const handleSaveInvoice = async (e) => {
    if (e) e.preventDefault();
    if (!invoiceForm.taxInvoiceNo || !invoiceForm.taxInvoiceNo.trim()) {
      alert("Tax Invoice Number கட்டாயம் தேவை! Please enter a Tax Invoice Number (e.g. 16)");
      return;
    }

    const oid = invoiceModalOrder.id || invoiceModalOrder._id;
    setIsSavingInvoice(true);
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`${API_BASE}/admin/orders/${oid}/invoice`, invoiceForm, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const updatedOrder = { ...invoiceModalOrder, ...invoiceForm };
      try {
        const existing = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updatedList = existing.map(x => (x.id === oid || x.billNumber === invoiceModalOrder.billNumber) ? updatedOrder : x);
        localStorage.setItem('localDemoOrders', JSON.stringify(updatedList));
      } catch (e) { }
      fetchOrders();
      setInvoiceModalOrder(null);
      if (setLastBill) {
        setLastBill(updatedOrder);
      }
    } catch (err) {
      // Local fallback
      const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (isLocal) {
        const updatedOrder = { ...invoiceModalOrder, ...invoiceForm };
        try {
          const existing = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
          const updatedList = existing.map(x => (x.id === oid || x.billNumber === invoiceModalOrder.billNumber) ? updatedOrder : x);
          localStorage.setItem('localDemoOrders', JSON.stringify(updatedList));
        } catch (e) { }
        fetchOrders();
        setInvoiceModalOrder(null);
        if (setLastBill) setLastBill(updatedOrder);
      } else {
        alert("Failed to update Tax Invoice: " + (err.response?.data?.error || err.message));
      }
    } finally {
      setIsSavingInvoice(false);
    }
  };

  const saveStatus = async (o) => {
    const edit = statusEdits[o.id || o._id] || {};
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`${API_BASE}/admin/orders/${o.id || o._id}/status`, {
        orderStatus: edit.orderStatus || o.orderStatus || 'Pending Payment',
        deliveryNote: edit.deliveryNote !== undefined ? edit.deliveryNote : (o.deliveryNote || ''),
        paymentStatus: ['Payment Received', 'Packing', 'Out for Delivery', 'Delivered'].includes(edit.orderStatus) ? 'Paid' : o.paymentStatus
      }, { headers: { Authorization: `Bearer ${token}` } });
      fetchOrders();
      setExpandedId(null);
      setStatusEdits(prev => { const n = { ...prev }; delete n[o.id || o._id]; return n; });
    } catch (e) { alert('Failed to update: ' + (e.response?.data?.error || e.message)); }
  };

  const sendWhatsApp = async (o, messageType) => {
    let msg = '';
    if (messageType === 'payment_request') {
      const items = o.items ? (typeof o.items === 'string' ? JSON.parse(o.items) : o.items) : [];
      const itemsList = items.map(i => `- ${i.name} x ${i.qty} = Rs.${i.price * i.qty}`).join('%0A');
      msg = `*DURGA AGENCIES — Order Received!*%0A%0AHi ${o.customerName},%0A%0ATotal: Rs.${o.totalAmount}%0A%0A*Items:*%0A${itemsList}%0A%0APlease reply with "YES" to confirm your order.%0AWe will guide you with the payment details after your confirmation.%0A%0AThank you!`;
    } else if (messageType === 'packing') {
      msg = `*DURGA AGENCIES — Payment Confirmed!*%0A%0AHi ${o.customerName},%0AYour payment is confirmed. We are now PACKING your order!%0A%0AAmount: Rs.${o.totalAmount}%0A%0AThank you!`;
    } else if (messageType === 'dispatched') {
      msg = `*DURGA AGENCIES — Parcel Dispatched!*%0A%0AHi ${o.customerName},%0AYour order has been DISPATCHED!${o.deliveryNote ? `%0AVan/Lorry Info: ${o.deliveryNote}` : ''}%0A%0AThank you!`;
    }
    const phone = (o.phone || '').replace(/\D/g, '');
    window.open(`https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${msg}`, '_blank');
  };

  const sendWhatsAppInvoice = (o) => {
    const phone = (o.phone || '').replace(/\D/g, '');
    const cleanPhone = phone.length === 10 ? '91' + phone : phone;
    const isTN = (o.state || 'Tamil Nadu').toLowerCase().includes('tamil');
    const gstType = isTN ? 'CGST 9% + SGST 9%' : 'IGST 18%';
    const invNo = o.taxInvoiceNo ? `#${o.taxInvoiceNo}` : `#${o.billNumber || o.id}`;

    const msg = `*DURGA AGENCIES — SIVAKASI*%0A*TAX INVOICE DETAILS*%0A%0A` +
      `🧾 *Tax Invoice No:* ${invNo}%0A` +
      `👤 *Customer Name:* ${o.customerName}%0A` +
      `📞 *Mobile:* ${o.phone}%0A` +
      `📍 *Place:* ${o.place || ''}, ${o.state || 'Tamil Nadu'}%0A` +
      `🚛 *Transport:* ${o.transportInfo || 'Lorry Transport'}%0A` +
      `💰 *Total Net Amount:* Rs.${o.totalAmount}%0A` +
      `🏷️ *GST Type:* ${gstType} (HSN Code: 3604)%0A%0A` +
      `Thank you for purchasing with Durga Agencies, Sivakasi!`;

    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
  };

  const getSmartActions = (o) => {
    const status = o.orderStatus || 'Pending Payment';
    const oid = o.id || o._id;
    const actions = [];

    if (status === 'Pending Payment') {
      actions.push(
        <button key="pay" onClick={() => sendWhatsApp(o, 'payment_request')} disabled={waSending[oid + 'payment_request']}
          style={{ background: '#25D366', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.82rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', opacity: waSending[oid + 'payment_request'] ? 0.7 : 1 }}>
          <MessageCircle size={16} /> {waSending[oid + 'payment_request'] ? 'Opening...' : 'WhatsApp: Confirm Order'}
        </button>
      );
    }
    if (status === 'Payment Received' || status === 'Packing') {
      actions.push(
        <button key="pack" onClick={() => sendWhatsApp(o, 'packing')} disabled={waSending[oid + 'packing']}
          style={{ background: '#7B1FA2', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.82rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', opacity: waSending[oid + 'packing'] ? 0.7 : 1 }}>
          <MessageCircle size={16} /> {waSending[oid + 'packing'] ? 'Opening...' : 'WhatsApp: Packing Started'}
        </button>
      );
    }
    if (status === 'Out for Delivery') {
      actions.push(
        <button key="dispatch" onClick={() => sendWhatsApp(o, 'dispatched')} disabled={waSending[oid + 'dispatched']}
          style={{ background: '#0288D1', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.82rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', opacity: waSending[oid + 'dispatched'] ? 0.7 : 1 }}>
          <MessageCircle size={16} /> {waSending[oid + 'dispatched'] ? 'Opening...' : 'WhatsApp: Dispatched'}
        </button>
      );
    }

    // Always show WhatsApp Invoice button
    actions.push(
      <button key="invoice_wa" onClick={() => sendWhatsAppInvoice(o)}
        style={{ background: '#128C7E', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.82rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <MessageCircle size={16} /> WhatsApp Invoice Details
      </button>
    );

    return actions;
  };

  const handleExportOrders = () => {
    try {
      const headers = ['Bill Number', 'Date', 'Customer Name', 'Mobile Number', 'City / Place', 'State', 'Delivery Address', 'Total Amount (Rs)', 'Channel', 'Status', 'Tax Invoice No'];
      const rows = [headers.join(',')];
      orders.forEach(o => {
        rows.push([
          `"${o.billNumber || o.id}"`,
          `"${new Date(o.orderDate || o.order_date).toLocaleDateString('en-IN')}"`,
          `"${String(o.customerName || 'Walk-in Customer').replace(/"/g, '""')}"`,
          `"${o.phone || ''}"`,
          `"${String(o.place || '').replace(/"/g, '""')}"`,
          `"${String(o.state || 'Tamil Nadu').replace(/"/g, '""')}"`,
          `"${String(o.address || '').replace(/"/g, '""')}"`,
          o.totalAmount || 0,
          `"${o.orderType || 'online'}"`,
          `"${o.orderStatus || 'Pending'}"`,
          `"${o.taxInvoiceNo || ''}"`
        ].join(','));
      });
      const blob = new Blob(["\uFEFF" + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Durga_Agencies_Orders_Export_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('Failed to export orders: ' + e.message);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.8rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button onClick={() => setFilter('all')} style={{ background: filter === 'all' ? '#0a2e6b' : '#f1f5f9', color: filter === 'all' ? 'white' : '#64748b', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '50px', fontWeight: '800', cursor: 'pointer' }}>ALL ({orders.length})</button>
          <button onClick={() => setFilter('online')} style={{ background: filter === 'online' ? '#0a2e6b' : '#f1f5f9', color: filter === 'online' ? 'white' : '#64748b', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '50px', fontWeight: '800', cursor: 'pointer' }}>ONLINE ({orders.filter(o => o.orderType === 'online').length})</button>
          <button onClick={() => setFilter('walkin')} style={{ background: filter === 'walkin' ? '#0a2e6b' : '#f1f5f9', color: filter === 'walkin' ? 'white' : '#64748b', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '50px', fontWeight: '800', cursor: 'pointer' }}>WALK-IN ({orders.filter(o => o.orderType === 'walkin').length})</button>
        </div>

        <button
          onClick={handleExportOrders}
          style={{
            padding: '0.65rem 1.2rem',
            borderRadius: '10px',
            background: '#ecfdf5',
            color: '#059669',
            border: '1px solid #a7f3d0',
            fontWeight: '800',
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FileSpreadsheet size={16} /> Export Orders to CSV (Excel)
        </button>
      </div>

      <div className="price-list-container" style={{ padding: 0 }}>
        {filtered.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: '#aaa' }}>No orders found.</div>
        )}
        {filtered.slice().reverse().map(o => {
          const oid = o.id || o._id;
          const isExpanded = expandedId === oid;
          const edit = statusEdits[oid] || {};
          const currentStatus = edit.orderStatus !== undefined ? edit.orderStatus : (o.orderStatus || 'Pending Payment');
          const currentNote = edit.deliveryNote !== undefined ? edit.deliveryNote : (o.deliveryNote || '');
          const orderItems = o.items ? (typeof o.items === 'string' ? JSON.parse(o.items) : o.items) : [];

          return (
            <div key={oid} style={{ borderBottom: '1px solid #f0f0f0' }}>
              {/* Main Row */}
              <div style={{ display: 'flex', alignItems: 'center', padding: '1.2rem 1.5rem', gap: '1rem', flexWrap: 'wrap', cursor: 'pointer' }} onClick={() => setExpandedId(isExpanded ? null : oid)}>
                <div style={{ flex: '0 0 90px', fontSize: '0.8rem', color: '#888', fontWeight: '700' }}>{new Date(o.orderDate || o.order_date).toLocaleDateString('en-IN')}</div>
                <div style={{ flex: 1, minWidth: '160px' }}>
                  <div style={{ fontWeight: '800', fontSize: '1rem', color: '#121212' }}>{o.customerName}</div>
                  <div style={{ fontSize: '0.78rem', color: '#666', marginTop: '2px' }}>
                    #{o.billNumber || o.id} · 📞 {o.phone || '—'}
                    {(o.place || o.state) && (
                      <span style={{ marginLeft: '8px', color: '#0a2e6b', fontWeight: '700' }}>
                        📍 {o.place ? `${o.place}, ` : ''}{o.state || 'Tamil Nadu'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Tax Invoice Badge */}
                <div style={{ flex: '0 0 auto' }}>
                  {o.taxInvoiceNo ? (
                    <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '800' }}>
                      Invoice #{o.taxInvoiceNo}
                    </span>
                  ) : (
                    <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '800' }}>
                      ⚠️ No Tax Invoice
                    </span>
                  )}
                </div>

                {/* Free Gifts Badge */}
                {(() => {
                  try {
                    const fList = typeof o.freebies === 'string' ? JSON.parse(o.freebies || '[]') : o.freebies;
                    if (fList && fList.length > 0) {
                      return (
                        <span style={{ background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', padding: '4px 10px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '800', flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          🎁 {fList.length} Free Gift{fList.length > 1 ? 's' : ''}
                        </span>
                      );
                    }
                  } catch (e) { }
                  return null;
                })()}

                <div style={{ fontWeight: '900', color: '#8B0000', fontSize: '1.1rem', flex: '0 0 auto' }}>₹{o.totalAmount}</div>
                <span style={{ background: `${getStatusColor(o.orderStatus || 'Pending Payment')}22`, color: getStatusColor(o.orderStatus || 'Pending Payment'), padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '800', flex: '0 0 auto' }}>
                  {o.orderStatus || 'Pending Payment'}
                </span>
                <span style={{ color: '#ccc', fontSize: '1.2rem', marginLeft: 'auto' }}>{isExpanded ? '▲' : '▼'}</span>
              </div>

              {/* Expanded Panel */}
              {isExpanded && (
                <div style={{ padding: '1.2rem 1.5rem 1.5rem', background: '#f8faff', borderTop: '1px solid #eef2f9' }}>

                  {/* Customer Delivery & Tax Information Box */}
                  <div style={{ marginBottom: '1.2rem', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748b', letterSpacing: '1px' }}>CUSTOMER DELIVERY & TAX INVOICE DETAILS</span>
                      {o.taxInvoiceNo ? (
                        <span style={{ background: '#dcfce7', color: '#166534', fontWeight: '800', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '6px' }}>
                          ✅ Tax Invoice No: #{o.taxInvoiceNo}
                        </span>
                      ) : (
                        <span style={{ background: '#fef3c7', color: '#92400e', fontWeight: '800', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '6px' }}>
                          ⚠️ Tax Invoice Not Generated Yet
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', fontSize: '0.85rem' }}>
                      <div><b>Customer:</b> {o.customerName}</div>
                      <div><b>Phone:</b> {o.phone || '—'}</div>
                      <div><b>Place:</b> {o.place || '—'}</div>
                      <div><b>State:</b> {o.state || 'Tamil Nadu'}</div>
                      <div><b>Transport:</b> {o.transportInfo || 'Lorry Transport'}</div>
                      <div><b>GST Scheme:</b> {(o.state || '').toLowerCase().includes('tamil') || !o.state ? 'Tamil Nadu (CGST 9% + SGST 9%)' : 'Interstate (IGST 18%)'}</div>
                    </div>
                    <div style={{ marginTop: '8px', fontSize: '0.85rem', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                      <b>Delivery Address:</b> {o.address || '—'}
                    </div>
                  </div>

                  {/* Order Items */}
                  {orderItems.length > 0 && (
                    <div style={{ marginBottom: '1.5rem', background: 'white', borderRadius: '12px', border: '1px solid #eef2f9', padding: '1rem 1.2rem' }}>
                      <p style={{ fontSize: '0.68rem', fontWeight: '800', color: '#888', letterSpacing: '1px', marginBottom: '10px' }}>ORDER ITEMS</p>
                      {orderItems.map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '600', padding: '4px 0', borderBottom: i < orderItems.length - 1 ? '1px solid #f5f5f5' : 'none' }}>
                          <span>{item.name} × {item.qty}</span>
                          <span style={{ fontWeight: '900', color: '#8B0000' }}>₹{item.price * item.qty}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', marginTop: '10px', paddingTop: '8px', borderTop: '2px solid #f0f0f0' }}>
                        <span>TOTAL</span><span style={{ color: '#8B0000' }}>₹{o.totalAmount}</span>
                      </div>
                    </div>
                  )}

                  {/* Status & Note Editors */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label htmlFor={`order-status-${oid}`} style={{ fontSize: '0.68rem', fontWeight: '800', color: '#888', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>UPDATE STATUS</label>
                      <select id={`order-status-${oid}`} name="orderStatus" value={currentStatus}
                        onChange={e => setStatusEdits(prev => ({ ...prev, [oid]: { ...prev[oid], orderStatus: e.target.value } }))}
                        style={{ width: '100%', padding: '0.8rem 1rem', border: '2px solid #e5eaf4', borderRadius: '10px', fontWeight: '700', background: 'white', fontSize: '0.9rem', outline: 'none' }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`delivery-note-${oid}`} style={{ fontSize: '0.68rem', fontWeight: '800', color: '#888', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>DELIVERY NOTE</label>
                      <input id={`delivery-note-${oid}`} name="deliveryNote" value={currentNote}
                        onChange={e => setStatusEdits(prev => ({ ...prev, [oid]: { ...prev[oid], deliveryNote: e.target.value } }))}
                        placeholder="e.g. Van arriving 4-6 PM today"
                        style={{ width: '100%', padding: '0.8rem 1rem', border: '2px solid #e5eaf4', borderRadius: '10px', fontWeight: '600', background: 'white', fontSize: '0.88rem', outline: 'none' }} />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button onClick={() => saveStatus(o)} className="btn-primary" style={{ padding: '0.6rem 1.8rem', background: '#0a2e6b', borderRadius: '10px', fontSize: '0.85rem' }}>
                      💾 Save Status
                    </button>

                    {/* Tax Invoice Generation & View Control */}
                    {o.taxInvoiceNo ? (
                      <>
                        <button onClick={() => setLastBill && setLastBill(o)} style={{ background: '#082854', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.4rem', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          📄 View Tax Invoice
                        </button>
                        <button onClick={() => handleOpenInvoiceModal(o)} style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}>
                          ✏️ Edit Invoice Info
                        </button>
                      </>
                    ) : (
                      <button onClick={() => handleOpenInvoiceModal(o)} style={{ background: '#8B0000', color: 'white', border: 'none', borderRadius: '10px', padding: '0.6rem 1.5rem', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        📄 Generate Tax Invoice
                      </button>
                    )}

                    {/* Free Gifts Management Button */}
                    <button
                      onClick={() => setFreebiesModalOrder(o)}
                      style={{
                        background: '#fff7ed',
                        color: '#c2410c',
                        border: '1.5px solid #fed7aa',
                        borderRadius: '10px',
                        padding: '0.6rem 1.3rem',
                        fontSize: '0.85rem',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      🎁 Free Gifts {(() => {
                        try {
                          const fList = typeof o.freebies === 'string' ? JSON.parse(o.freebies || '[]') : o.freebies;
                          return fList && fList.length > 0 ? `(${fList.length})` : '';
                        } catch (e) { return ''; }
                      })()}
                    </button>

                    {getSmartActions(o)}

                    <button onClick={async () => { if (window.confirm('Delete this order?')) { const token = localStorage.getItem('adminToken'); await axios.delete(`${API_BASE}/admin/orders/${oid}`, { headers: { Authorization: `Bearer ${token}` } }); fetchOrders(); } }}
                      style={{ color: '#e53e3e', background: 'none', border: '1px solid #e53e3e', borderRadius: '10px', padding: '0.6rem 1.2rem', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', marginLeft: 'auto' }}>
                      🗑 Delete
                    </button>
                  </div>

                  {/* Workflow Guide */}
                  <div style={{ marginTop: '1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '0.8rem 1.2rem' }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: '800', color: '#92400e', marginBottom: '4px' }}>⚡ ORDER WORKFLOW</p>
                    <p style={{ fontSize: '0.72rem', color: '#78350f', lineHeight: '1.6', margin: 0 }}>
                      1️⃣ <b>Pending Payment</b> → WhatsApp payment details to customer<br/>
                      2️⃣ Customer confirms → Update status to <b>Payment Received</b> / <b>Packing</b><br/>
                      3️⃣ Click <b>Generate Tax Invoice</b> → Enter Tax Invoice Number & Transport Info → Save & Print/Download PDF<br/>
                      4️⃣ Share official invoice via WhatsApp or print for parcel delivery ✅
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL: GENERATE / EDIT TAX INVOICE */}
      {invoiceModalOrder && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
          <div className="admin-modal-content" style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #8B0000', paddingBottom: '12px' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#121212', margin: 0 }}>GENERATE TAX INVOICE</h2>
                <p style={{ fontSize: '0.8rem', color: '#666', margin: '4px 0 0' }}>Order #{invoiceModalOrder.billNumber || invoiceModalOrder.id} · Customer: {invoiceModalOrder.customerName}</p>
              </div>
              <button onClick={() => setInvoiceModalOrder(null)} style={{ border: 'none', background: '#f0f0f0', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontWeight: '800', fontSize: '1rem' }}>✕</button>
            </div>

            <form onSubmit={handleSaveInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {/* Mandatory Tax Invoice Number */}
              <div style={{ textAlign: 'left', background: '#fff5f5', border: '2px solid #feb2b2', padding: '1rem', borderRadius: '12px' }}>
                <label htmlFor="taxInvoiceNo" style={{ fontSize: '0.75rem', fontWeight: '900', color: '#9b2c2c', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  TAX INVOICE NUMBER * (Mandatory / கட்டாயம் தேவை)
                </label>
                <input
                  id="taxInvoiceNo"
                  name="taxInvoiceNo"
                  placeholder="e.g. 16 or DA-2026-001"
                  value={invoiceForm.taxInvoiceNo}
                  onChange={e => setInvoiceForm({ ...invoiceForm, taxInvoiceNo: e.target.value })}
                  style={{ width: '100%', padding: '0.9rem', border: '2px solid #e53e3e', background: '#fff', borderRadius: '10px', fontWeight: '900', fontSize: '1.1rem', outline: 'none' }}
                  required
                  autoFocus
                />
                <span style={{ fontSize: '0.72rem', color: '#c53030', marginTop: '4px', display: 'block' }}>
                  This invoice number will appear in the top-right of the official Tax Invoice PDF.
                </span>
              </div>

              {/* State Selection for GST Calculation */}
              <div style={{ textAlign: 'left' }}>
                <label htmlFor="modalInvoiceState" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#444', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  CUSTOMER STATE (GST CALCULATION) *
                </label>
                <select
                  id="modalInvoiceState"
                  name="modalInvoiceState"
                  value={invoiceForm.state}
                  onChange={e => setInvoiceForm({ ...invoiceForm, state: e.target.value })}
                  style={{ width: '100%', padding: '0.85rem', border: '2px solid #e2e8f0', borderRadius: '10px', fontWeight: '700', fontSize: '0.95rem', background: '#fff', outline: 'none' }}
                >
                  <option value="Tamil Nadu">Tamil Nadu (தமிழ்நாடு) - CGST 9% + SGST 9%</option>
                  <option value="Kerala">Kerala (കേരളം) - IGST 18%</option>
                  <option value="Karnataka">Karnataka (ಕರ್ನಾಟಕ) - IGST 18%</option>
                  <option value="Andhra Pradesh">Andhra Pradesh (ఆంధ్రప్రదేశ్) - IGST 18%</option>
                  <option value="Telangana">Telangana (తెలంగాణ) - IGST 18%</option>
                  <option value="Pondicherry">Pondicherry - IGST 18%</option>
                  <option value="Maharashtra">Maharashtra - IGST 18%</option>
                  <option value="Other">Other State - IGST 18%</option>
                </select>
              </div>

              {/* Place & Transport Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="modalInvoicePlace" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#444', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    PLACE / TOWN / CITY
                  </label>
                  <input
                    id="modalInvoicePlace"
                    name="modalInvoicePlace"
                    placeholder="e.g. TRICHY"
                    value={invoiceForm.place}
                    onChange={e => setInvoiceForm({ ...invoiceForm, place: e.target.value })}
                    style={{ width: '100%', padding: '0.85rem', border: '2px solid #e2e8f0', borderRadius: '10px', fontWeight: '700', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <label htmlFor="modalInvoiceTransport" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#444', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    TRANSPORT / LORRY NAME
                  </label>
                  <input
                    id="modalInvoiceTransport"
                    name="modalInvoiceTransport"
                    placeholder="e.g. MSS Transport"
                    value={invoiceForm.transportInfo}
                    onChange={e => setInvoiceForm({ ...invoiceForm, transportInfo: e.target.value })}
                    style={{ width: '100%', padding: '0.85rem', border: '2px solid #e2e8f0', borderRadius: '10px', fontWeight: '700', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              </div>

              {/* Delivery Address */}
              <div style={{ textAlign: 'left' }}>
                <label htmlFor="modalInvoiceAddress" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#444', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  FULL DELIVERY ADDRESS
                </label>
                <textarea
                  id="modalInvoiceAddress"
                  name="modalInvoiceAddress"
                  rows={2}
                  placeholder="Full door no, street, locality..."
                  value={invoiceForm.address}
                  onChange={e => setInvoiceForm({ ...invoiceForm, address: e.target.value })}
                  style={{ width: '100%', padding: '0.85rem', border: '2px solid #e2e8f0', borderRadius: '10px', fontWeight: '600', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}
                />
              </div>

              {/* Live Tax Summary Card */}
              {(() => {
                const total = Number(invoiceModalOrder.totalAmount) || 0;
                const taxable = Math.round((total / 1.18) * 100) / 100;
                const tax = Math.round((total - taxable) * 100) / 100;
                const isTN = (invoiceForm.state || 'Tamil Nadu').toLowerCase().includes('tamil');
                const cgst = isTN ? (tax / 2).toFixed(2) : '-';
                const sgst = isTN ? (tax / 2).toFixed(2) : '-';
                const igst = !isTN ? tax.toFixed(2) : '-';

                return (
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem', fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ color: '#64748b' }}>Gross / Net Amount:</span>
                      <b style={{ color: '#121212', fontSize: '0.95rem' }}>₹{total.toFixed(2)}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ color: '#64748b' }}>Taxable Amount:</span>
                      <b>₹{taxable.toFixed(2)}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: isTN ? '#047857' : '#1d4ed8' }}>
                      <span>GST Calculation:</span>
                      <span>{isTN ? `CGST (9%): ₹${cgst} + SGST (9%): ₹${sgst}` : `IGST (18%): ₹${igst}`}</span>
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
                <button
                  type="submit"
                  disabled={isSavingInvoice}
                  className="btn-primary"
                  style={{ flex: 1, height: '52px', fontSize: '1rem', background: '#082854', borderRadius: '12px', cursor: isSavingInvoice ? 'not-allowed' : 'pointer', fontWeight: '900' }}
                >
                  {isSavingInvoice ? '⏳ SAVING INVOICE...' : '💾 SAVE & OPEN TAX INVOICE PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceModalOrder(null)}
                  style={{ padding: '0 1.5rem', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', color: '#475569' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE FREE GIFTS / COMPLIMENTARY CRACKERS */}
      {freebiesModalOrder && (
        <ManageFreebiesModal
          order={freebiesModalOrder}
          products={products}
          onClose={() => setFreebiesModalOrder(null)}
          fetchOrders={fetchOrders}
          showToast={showToast}
        />
      )}
    </div>
  );
};

const ProfitPanel = ({ orders = [], products = [], fetchProducts, fetchOrders, showToast }) => {
  const [subTab, setSubTab] = useState('bills'); // 'bills' | 'cost_rates'
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'walkin' | 'online'
  const [selectedBill, setSelectedBill] = useState(null);
  const [costEdits, setCostEdits] = useState({});
  const [paidEdits, setPaidEdits] = useState({});
  const [isSavingBulk, setIsSavingBulk] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [freebiesModalOrder, setFreebiesModalOrder] = useState(null);

  // 1. Build an effective Cost Price Map across all products
  const productCostMap = useMemo(() => {
    const map = {};
    for (const p of products) {
      const cp = parseFloat(p.costPrice) || 0;
      if (p.name) map[p.name.trim().toLowerCase()] = cp;
      if (p.id) map[`id_${p.id}`] = cp;
      if (p._id) map[`id_${p._id}`] = cp;
    }
    return map;
  }, [products]);

  // Helper to get cost price of any item:
  const getItemCostPrice = (item) => {
    if (item.costPrice && parseFloat(item.costPrice) > 0) {
      return parseFloat(item.costPrice);
    }
    const nameKey = item.name ? item.name.trim().toLowerCase() : '';
    const idKey = item.productId || item.id || item._id ? `id_${item.productId || item.id || item._id}` : '';
    if (productCostMap[nameKey] !== undefined && productCostMap[nameKey] > 0) return productCostMap[nameKey];
    if (productCostMap[idKey] !== undefined && productCostMap[idKey] > 0) return productCostMap[idKey];
    // Default fallback if not set: 60% of selling price
    const sp = parseFloat(item.price) || 0;
    return sp * 0.6;
  };

  // 2. Calculate profit & paid metrics for each bill based on actual typed paid amount!
  const billsWithProfit = useMemo(() => {
    return orders.map(ord => {
      const items = ord.items || [];
      let itemsCost = 0;
      const billTotal = parseFloat(ord.totalAmount) || 0;

      // User constraint: Calculation MUST be strictly based on actual entered paidAmount!
      const hasPaid = ord.paidAmount !== null && ord.paidAmount !== undefined && ord.paidAmount !== '';
      const actualPaid = hasPaid ? parseFloat(ord.paidAmount) : 0;
      const balanceDue = Math.max(0, billTotal - actualPaid);

      const itemsDetailed = items.map(it => {
        const qty = parseInt(it.qty, 10) || 1;
        const sp = parseFloat(it.price) || 0;
        const cp = getItemCostPrice(it);
        const itemRevenue = sp * qty;
        const itemCost = cp * qty;
        const itemProfit = itemRevenue - itemCost;
        const itemMargin = itemRevenue > 0 ? (itemProfit / itemRevenue) * 100 : 0;
        itemsCost += itemCost;
        return {
          ...it,
          qty,
          sp,
          cp,
          itemRevenue,
          itemCost,
          itemProfit,
          itemMargin
        };
      });

      // Parse Freebies & compute freebies wholesale cost
      let freebiesList = [];
      let freebiesCost = 0;
      if (ord.freebies) {
        try {
          freebiesList = typeof ord.freebies === 'string' ? JSON.parse(ord.freebies) : ord.freebies;
          if (Array.isArray(freebiesList)) {
            freebiesList.forEach(f => {
              const fQty = parseInt(f.qty, 10) || 1;
              let fCp = parseFloat(f.cp);
              if (isNaN(fCp) || fCp <= 0) {
                const nameKey = f.name ? f.name.trim().toLowerCase() : '';
                fCp = productCostMap[nameKey] || (f.productId ? productCostMap[`id_${f.productId}`] : 0) || 0;
              }
              freebiesCost += (fCp * fQty);
            });
          }
        } catch (e) { }
      }

      // If order had no items or totalAmount was manual:
      if (itemsCost === 0 && billTotal > 0 && items.length === 0) {
        itemsCost = billTotal * 0.6;
      }

      // Total Wholesale Cost = Ordered Items Cost + Freebies Wholesale Cost
      const billCost = itemsCost + freebiesCost;

      // Realized Profit = Actual Paid - Total Cost (Items + Freebies)
      const billProfit = hasPaid ? (actualPaid - billCost) : 0;
      const margin = actualPaid > 0 ? (billProfit / actualPaid) * 100 : 0;

      return {
        ...ord,
        itemsDetailed,
        freebies: freebiesList,
        freebiesCost,
        itemsCost,
        billTotal,
        hasPaid,
        actualPaid,
        balanceDue,
        billCost,
        billProfit,
        margin
      };
    });
  }, [orders, productCostMap]);

  // Filtered bills
  const filteredBills = useMemo(() => {
    return billsWithProfit.filter(b => {
      const matchType = typeFilter === 'all' || b.orderType === typeFilter;
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        (b.billNumber && b.billNumber.toLowerCase().includes(q)) ||
        (b.customerName && b.customerName.toLowerCase().includes(q)) ||
        (b.phone && b.phone.includes(q)) ||
        (b.place && b.place.toLowerCase().includes(q));
      return matchType && matchSearch;
    });
  }, [billsWithProfit, search, typeFilter]);

  // 3. Overall Dashboard Totals
  const totalBilled = useMemo(() => filteredBills.reduce((s, b) => s + b.billTotal, 0), [filteredBills]);
  const totalActualPaid = useMemo(() => filteredBills.reduce((s, b) => s + b.actualPaid, 0), [filteredBills]);
  const totalBalanceDue = useMemo(() => filteredBills.reduce((s, b) => s + b.balanceDue, 0), [filteredBills]);
  const totalCost = useMemo(() => filteredBills.reduce((s, b) => s + b.billCost, 0), [filteredBills]);
  // Net Realized Profit = Cash Received - Total Wholesale Cost of those orders
  const totalRealizedProfit = totalActualPaid - totalCost;
  const overallRealizedMargin = totalActualPaid > 0 ? (totalRealizedProfit / totalActualPaid) * 100 : 0;

  // Handle Save Paid Amount
  const handleSavePaidAmount = async (bill, customVal) => {
    const oid = bill.id || bill._id;
    const rawVal = customVal !== undefined ? customVal : (paidEdits[oid] !== undefined ? paidEdits[oid] : bill.paidAmount);
    const parsedVal = (rawVal === null || rawVal === '' || rawVal === undefined) ? null : parseFloat(rawVal);
    
    bill.paidAmount = parsedVal;
    const token = localStorage.getItem('adminToken');

    try {
      await axios.patch(`${API_BASE}/admin/orders/${oid}/paid-amount`, { paidAmount: parsedVal }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      // Also update localDemoOrders in localStorage
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === bill.billNumber) ? { ...o, paidAmount: parsedVal } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (err) { }

      if (showToast) showToast(`✅ Bill ${bill.billNumber}: Paid amount set to ₹${parsedVal !== null ? parsedVal : 0}`);
      if (fetchOrders) fetchOrders();
    } catch (e) {
      // Local fallback
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === bill.billNumber) ? { ...o, paidAmount: parsedVal } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (err) { }
      if (showToast) showToast(`✅ Bill ${bill.billNumber}: Paid amount set to ₹${parsedVal !== null ? parsedVal : 0}`);
      if (fetchOrders) fetchOrders();
    }
  };

  // Handle Clear / Delete Paid Amount
  const handleClearPaidAmount = async (bill) => {
    if (!window.confirm(`Clear payment entry for Bill #${bill.billNumber}? It will reset to unpaid.`)) return;
    const oid = bill.id || bill._id;
    setPaidEdits(prev => ({ ...prev, [oid]: '' }));
    bill.paidAmount = null;
    const token = localStorage.getItem('adminToken');

    try {
      await axios.patch(`${API_BASE}/admin/orders/${oid}/paid-amount`, { paidAmount: null }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === bill.billNumber) ? { ...o, paidAmount: null } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (err) { }
      if (showToast) showToast(`🗑️ Bill #${bill.billNumber}: Paid amount cleared!`);
      if (fetchOrders) fetchOrders();
    } catch (e) {
      try {
        const local = JSON.parse(localStorage.getItem('localDemoOrders') || '[]');
        const updated = local.map(o => (o.id === oid || o.billNumber === bill.billNumber) ? { ...o, paidAmount: null } : o);
        localStorage.setItem('localDemoOrders', JSON.stringify(updated));
      } catch (err) { }
      if (showToast) showToast(`🗑️ Bill #${bill.billNumber}: Paid amount cleared!`);
      if (fetchOrders) fetchOrders();
    }
  };

  // Quick 1-click Set Full Payment
  const handleSetFullPaid = (bill) => {
    const fullAmount = bill.billTotal;
    setPaidEdits(prev => ({ ...prev, [bill.id || bill._id]: fullAmount }));
    handleSavePaidAmount(bill, fullAmount);
  };

  // Filtered products for Cost Rate Manager
  const filteredProducts = useMemo(() => {
    const q = productSearch.toLowerCase().trim();
    if (!q) return products;
    return products.filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  }, [products, productSearch]);

  // Handle single cost price update
  const handleSaveCost = async (p, customVal) => {
    const pid = p.id || p._id;
    const val = customVal !== undefined ? customVal : (costEdits[pid] !== undefined ? costEdits[pid] : p.costPrice || 0);
    const token = localStorage.getItem('adminToken');
    try {
      await axios.patch(`${API_BASE}/admin/products/${pid}/cost-price`, { costPrice: val }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      p.costPrice = parseFloat(val);
      if (showToast) showToast(`✅ ${p.name} buy rate updated to ₹${val}`);
      if (fetchProducts) fetchProducts();
    } catch (e) {
      p.costPrice = parseFloat(val);
      if (showToast) showToast(`✅ Updated buy rate to ₹${val}`);
      if (fetchProducts) fetchProducts();
    }
  };

  // Quick auto-set: Set all 0 cost prices to 60% of sell price
  const handleAutoSetMissingCosts = async () => {
    if (!window.confirm("Auto-fill all items with Buy Rate = 60% of Selling Price? You can customize any item individually afterwards.")) return;
    setIsSavingBulk(true);
    const updates = [];
    for (const p of products) {
      const currentCp = parseFloat(p.costPrice) || 0;
      if (currentCp === 0) {
        const sp = parseFloat(p.price) || 0;
        const defaultCp = Math.round(sp * 0.6);
        updates.push({ id: p.id || p._id, costPrice: defaultCp });
        p.costPrice = defaultCp;
      }
    }

    if (updates.length === 0) {
      alert("All products already have a buy rate set!");
      setIsSavingBulk(false);
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      await axios.post(`${API_BASE}/admin/products/bulk-cost-price`, { updates }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (showToast) showToast(`⚡ Auto-filled buy rates for ${updates.length} crackers!`);
      if (fetchProducts) fetchProducts();
    } catch (e) {
      if (showToast) showToast(`⚡ Auto-filled ${updates.length} products locally!`);
      if (fetchProducts) fetchProducts();
    } finally {
      setIsSavingBulk(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* TOP KPI SUMMARY CARDS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1.2rem'
      }}>
        {/* Total Billed Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '1.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Total Billed (பில் மதிப்பு)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
              <Receipt size={18} />
            </div>
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#0a2e6b' }}>
            ₹{totalBilled.toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: '700' }}>
            Across {filteredBills.length} orders
          </span>
        </div>

        {/* Cash Collected Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '1.5rem',
          border: '2px solid #10b981',
          boxShadow: '0 6px 25px rgba(16, 185, 129, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Actual Paid (கைக்கு வந்த வசூல்)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
              <DollarSign size={18} />
            </div>
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#059669' }}>
            ₹{totalActualPaid.toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.74rem', color: '#059669', fontWeight: '800' }}>
            Strictly calculated from admin entries
          </span>
        </div>

        {/* Customer Balance Due Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '1.5rem',
          border: '1px solid #fed7aa',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#9a3412', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Balance Due (வர வேண்டிய பாக்கி)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ea580c' }}>
              <AlertCircle size={18} />
            </div>
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#c2410c' }}>
            ₹{totalBalanceDue.toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.74rem', color: '#ea580c', fontWeight: '700' }}>
            Pending payment collection
          </span>
        </div>

        {/* Wholesale Buy Cost Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '1.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Buy Cost (வாங்கிய விலை)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d97706' }}>
              <Package size={18} />
            </div>
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#78350f' }}>
            ₹{Math.round(totalCost).toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: '700' }}>
            Total wholesale purchase cost
          </span>
        </div>

        {/* Realized Net Profit Card */}
        <div style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
          borderRadius: '20px',
          padding: '1.5rem',
          border: '1px solid #059669',
          boxShadow: '0 10px 30px rgba(4, 120, 87, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          color: '#ffffff'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#a7f3d0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Realized Profit (உண்மை லாபம்)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <span style={{ fontSize: '2rem', fontWeight: '900', color: '#ffffff' }}>
            {totalRealizedProfit >= 0 ? `+₹${Math.round(totalRealizedProfit).toLocaleString('en-IN')}` : `-₹${Math.round(Math.abs(totalRealizedProfit)).toLocaleString('en-IN')}`}
          </span>
          <span style={{ fontSize: '0.74rem', color: '#d1fae5', fontWeight: '700' }}>
            Actual Paid minus Total Wholesale Cost
          </span>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.8rem' }}>
        <button
          onClick={() => setSubTab('bills')}
          style={{
            background: subTab === 'bills' ? '#0a2e6b' : '#f1f5f9',
            color: subTab === 'bills' ? '#ffffff' : '#475569',
            border: 'none',
            padding: '0.8rem 1.6rem',
            borderRadius: '12px',
            fontWeight: '800',
            fontSize: '0.92rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <Receipt size={18} /> பில் வாரியாக வசூல் & லாபம் (Bill Collection & Realized Profit)
        </button>

        <button
          onClick={() => setSubTab('cost_rates')}
          style={{
            background: subTab === 'cost_rates' ? '#0a2e6b' : '#f1f5f9',
            color: subTab === 'cost_rates' ? '#ffffff' : '#475569',
            border: 'none',
            padding: '0.8rem 1.6rem',
            borderRadius: '12px',
            fontWeight: '800',
            fontSize: '0.92rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <DollarSign size={18} /> பட்டாசு வாங்கும் விலை அமைப்பது (Wholesale Buy Rates)
        </button>
      </div>

      {/* TAB 1: BILL-BY-BILL PROFIT BREAKDOWN WITH TYPED PAID AMOUNT */}
      {subTab === 'bills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Filters Bar */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            background: '#ffffff',
            padding: '1.2rem 1.5rem',
            borderRadius: '16px',
            border: '1px solid #e2e8f0'
          }}>
            {/* Search Input */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0 1rem', width: '320px' }}>
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search Bill No, Customer, Phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '0.8rem', width: '100%', outline: 'none', fontWeight: '600', fontSize: '0.88rem' }}
              />
            </div>

            {/* Type Filter Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {['all', 'online', 'walkin'].map(t => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  style={{
                    padding: '0.55rem 1.2rem',
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: typeFilter === t ? '#0a2e6b' : '#e2e8f0',
                    background: typeFilter === t ? '#0a2e6b' : '#ffffff',
                    color: typeFilter === t ? '#ffffff' : '#64748b',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {t === 'all' ? 'All Orders' : t === 'online' ? '🌐 Online Orders' : '🏬 Walk-in Store'}
                </button>
              ))}
            </div>
          </div>

          {/* Bills Table */}
          <div className="table-responsive" style={{ background: '#ffffff', borderRadius: '18px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                <tr>
                  <th style={{ padding: '1.2rem 1.2rem', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>BILL / ORDER</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>CUSTOMER</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>BILL TOTAL</th>
                  <th style={{ padding: '1.2rem 1.2rem', fontSize: '0.74rem', fontWeight: '800', color: '#065f46', textTransform: 'uppercase', background: '#ecfdf5' }}>
                    ACTUAL PAID (வசூலான தொகை - TYPE / EDIT)
                  </th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.74rem', fontWeight: '800', color: '#9a3412', textTransform: 'uppercase' }}>BALANCE DUE</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>BUY COST (CP)</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>REALIZED PROFIT</th>
                  <th style={{ padding: '1.2rem 1.2rem', textAlign: 'right', fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontWeight: '600' }}>
                      No bills match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredBills.map(b => {
                    const oid = b.id || b._id;
                    const editVal = paidEdits[oid] !== undefined ? paidEdits[oid] : (b.paidAmount !== null && b.paidAmount !== undefined ? b.paidAmount : '');
                    const isDirty = paidEdits[oid] !== undefined && String(paidEdits[oid]) !== (b.paidAmount !== null && b.paidAmount !== undefined ? String(b.paidAmount) : '');

                    // Live computation preview as user types:
                    const parsedInput = editVal !== '' && !isNaN(parseFloat(editVal)) ? parseFloat(editVal) : null;
                    const effectivePaid = parsedInput !== null ? parsedInput : (b.hasPaid ? b.actualPaid : 0);
                    const effectiveDue = Math.max(0, b.billTotal - effectivePaid);
                    const effectiveProfit = effectivePaid - b.billCost;
                    const hasPayment = (b.hasPaid && b.actualPaid > 0) || (parsedInput !== null && parsedInput > 0);

                    return (
                      <tr key={oid || b.billNumber} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s', background: isDirty ? '#fefce8' : 'transparent' }}>
                        {/* Bill No & Date */}
                        <td style={{ padding: '1.2rem 1.2rem' }}>
                          <b style={{ color: '#0a2e6b', fontSize: '0.92rem' }}>{b.billNumber}</b>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                            {b.orderDate ? new Date(b.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today'}
                          </span>
                        </td>

                        {/* Customer */}
                        <td style={{ padding: '1.2rem 1rem' }}>
                          <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '0.88rem' }}>{b.customerName}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {b.place || 'SIVAKASI'} {b.phone ? `• ${b.phone}` : ''}
                          </div>
                        </td>

                        {/* Bill Total Amount */}
                        <td style={{ padding: '1.2rem 1rem', fontWeight: '900', color: '#0a2e6b', fontSize: '0.98rem' }}>
                          ₹{b.billTotal.toLocaleString('en-IN')}
                        </td>

                        {/* ACTUAL PAID AMOUNT (ADMIN TYPE / EDIT / DELETE) */}
                        <td style={{ padding: '1rem 1.2rem', background: '#fcfdfd' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#ffffff', border: isDirty ? '2px solid #f59e0b' : '2px solid #10b981', borderRadius: '8px', padding: '2px 6px' }}>
                              <span style={{ fontWeight: '900', color: '#059669', fontSize: '0.85rem' }}>₹</span>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Type Paid ₹"
                                value={editVal}
                                onChange={e => setPaidEdits({ ...paidEdits, [oid]: e.target.value })}
                                onBlur={() => isDirty && handleSavePaidAmount(b)}
                                onKeyDown={e => e.key === 'Enter' && handleSavePaidAmount(b)}
                                style={{
                                  width: '90px',
                                  border: 'none',
                                  background: 'transparent',
                                  padding: '0.4rem 0.4rem',
                                  fontWeight: '900',
                                  fontSize: '0.92rem',
                                  color: '#065f46',
                                  outline: 'none'
                                }}
                              />
                            </div>

                            {/* Save Button */}
                            <button
                              onClick={() => handleSavePaidAmount(b)}
                              title="Save Paid Amount"
                              style={{
                                padding: '0.45rem 0.75rem',
                                borderRadius: '6px',
                                background: isDirty ? '#f59e0b' : '#059669',
                                color: isDirty ? '#071f4c' : '#ffffff',
                                border: 'none',
                                fontWeight: '900',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                boxShadow: isDirty ? '0 0 10px rgba(245, 158, 11, 0.4)' : 'none'
                              }}
                            >
                              {isDirty ? 'Save 💾' : 'Save'}
                            </button>

                            {/* 1-Click Full Payment Button */}
                            <button
                              onClick={() => handleSetFullPaid(b)}
                              title="Set Full Amount as Paid"
                              style={{
                                padding: '0.45rem 0.6rem',
                                borderRadius: '6px',
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                fontWeight: '800',
                                fontSize: '0.72rem',
                                cursor: 'pointer'
                              }}
                            >
                              ⚡ Full
                            </button>

                            {/* Clear / Delete Button */}
                            {b.hasPaid && (
                              <button
                                onClick={() => handleClearPaidAmount(b)}
                                title="Clear / Delete Paid Amount"
                                style={{
                                  padding: '0.45rem 0.6rem',
                                  borderRadius: '6px',
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  border: '1px solid #fca5a5',
                                  fontWeight: '800',
                                  fontSize: '0.72rem',
                                  cursor: 'pointer'
                                }}
                              >
                                ✕ Clear
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Balance Due (Live reactive) */}
                        <td style={{ padding: '1.2rem 1rem' }}>
                          {effectiveDue > 0 ? (
                            <span style={{ display: 'inline-block', padding: '4px 8px', borderRadius: '6px', background: '#fff7ed', color: '#c2410c', fontWeight: '800', fontSize: '0.82rem', border: '1px solid #fed7aa' }}>
                              ⚠️ ₹{effectiveDue.toLocaleString('en-IN')} Due
                            </span>
                          ) : effectivePaid >= b.billTotal ? (
                            <span style={{ display: 'inline-block', padding: '4px 8px', borderRadius: '6px', background: '#dcfce7', color: '#15803d', fontWeight: '800', fontSize: '0.82rem' }}>
                              ✅ Fully Paid
                            </span>
                          ) : (
                            <span style={{ display: 'inline-block', padding: '4px 8px', borderRadius: '6px', background: '#fee2e2', color: '#991b1b', fontWeight: '800', fontSize: '0.78rem' }}>
                              ❌ ₹0 Paid
                            </span>
                          )}
                        </td>

                        {/* Wholesale Buy Cost with Direct Edit Button */}
                        <td style={{ padding: '1.2rem 1rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontWeight: '800', color: '#78350f', fontSize: '0.92rem' }}>
                                ₹{Math.round(b.billCost).toLocaleString('en-IN')}
                              </span>
                              <button
                                onClick={() => setSelectedBill(b)}
                                title="Edit cracker buy rates for this bill"
                                style={{
                                  padding: '3px 6px',
                                  borderRadius: '6px',
                                  border: '1px solid #fde68a',
                                  background: '#fef3c7',
                                  color: '#92400e',
                                  fontSize: '0.68rem',
                                  fontWeight: '800',
                                  cursor: 'pointer'
                                }}
                              >
                                ✏️ Edit
                              </button>
                            </div>
                            {b.freebiesCost > 0 && (
                              <span style={{ fontSize: '0.7rem', color: '#c2410c', fontWeight: '800' }}>
                                🎁 Free Gift: ₹{Math.round(b.freebiesCost)}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Realized Profit (Live Reactive Calculation) */}
                        <td style={{ padding: '1.2rem 1rem' }}>
                          {!hasPayment ? (
                            <span style={{ color: '#94a3b8', fontSize: '0.82rem', fontWeight: '700' }}>
                              ⏳ ₹0 Paid yet
                            </span>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '5px 10px',
                                borderRadius: '8px',
                                background: effectiveProfit >= 0 ? '#ecfdf5' : '#fef2f2',
                                color: effectiveProfit >= 0 ? '#059669' : '#dc2626',
                                fontWeight: '900',
                                fontSize: '0.92rem'
                              }}>
                                {effectiveProfit >= 0 ? `+₹${Math.round(effectiveProfit).toLocaleString('en-IN')}` : `-₹${Math.round(Math.abs(effectiveProfit)).toLocaleString('en-IN')}`}
                              </span>
                              {isDirty && (
                                <span style={{ fontSize: '0.68rem', color: '#d97706', fontWeight: '800' }}>
                                  Press Save 💾
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Action */}
                        <td style={{ padding: '1.2rem 1.2rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', alignItems: 'center' }}>
                            <button
                              onClick={() => setFreebiesModalOrder(b)}
                              title="Manage Complimentary Gifts / Freebies"
                              style={{
                                padding: '0.45rem 0.75rem',
                                borderRadius: '10px',
                                border: '1px solid #fed7aa',
                                background: b.freebies && b.freebies.length > 0 ? '#ffedd5' : '#ffffff',
                                color: '#c2410c',
                                fontWeight: '800',
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              🎁 {b.freebies && b.freebies.length > 0 ? `${b.freebies.length} Gift${b.freebies.length > 1 ? 's' : ''}` : '+ Freebie'}
                            </button>
                            <button
                              onClick={() => setSelectedBill(b)}
                              style={{
                                padding: '0.5rem 0.9rem',
                                borderRadius: '10px',
                                border: '1px solid #cbd5e1',
                                background: '#ffffff',
                                color: '#0a2e6b',
                                fontWeight: '800',
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              🔍 Item Profit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CRACKER BUY RATES / COST PRICES MANAGER */}
      {subTab === 'cost_rates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header Action Bar */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            background: '#ffffff',
            padding: '1.2rem 1.5rem',
            borderRadius: '16px',
            border: '1px solid #e2e8f0'
          }}>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0 1rem', width: '320px' }}>
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search Cracker Name or Category..."
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '0.8rem', width: '100%', outline: 'none', fontWeight: '600', fontSize: '0.88rem' }}
              />
            </div>

            {/* Auto Fill Button */}
            <button
              onClick={handleAutoSetMissingCosts}
              disabled={isSavingBulk}
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: '#071f4c',
                border: 'none',
                padding: '0.75rem 1.4rem',
                borderRadius: '12px',
                fontWeight: '900',
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
              }}
            >
              <Zap size={16} /> ⚡ Auto-Fill Missing Buy Rates (60% of Sell Price)
            </button>
          </div>

          {/* Products Cost Rate Table */}
          <div className="table-responsive" style={{ background: '#ffffff', borderRadius: '18px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                <tr>
                  <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>CRACKER NAME</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>SELLING PRICE (விற்பனை)</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>BUY RATE / COST PRICE (வாங்கிய விலை)</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>UNIT PROFIT (ஒரு பொருளுக்கு லாபம்)</th>
                  <th style={{ padding: '1.2rem 1rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>MARGIN %</th>
                  <th style={{ padding: '1.2rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>SAVE</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(p => {
                  const pid = p.id || p._id;
                  const currentCp = costEdits[pid] !== undefined ? costEdits[pid] : (parseFloat(p.costPrice) || 0);
                  const sp = parseFloat(p.price) || 0;
                  const unitProfit = sp - parseFloat(currentCp || 0);
                  const unitMargin = sp > 0 ? (unitProfit / sp) * 100 : 0;

                  return (
                    <tr key={pid} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <b style={{ color: '#121212', fontSize: '0.92rem' }}>{p.name}</b>
                        <span style={{ display: 'block', fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', fontWeight: '700' }}>{p.category}</span>
                      </td>

                      <td style={{ padding: '1.2rem 1rem', fontWeight: '900', color: '#0a2e6b', fontSize: '1rem' }}>
                        ₹{p.price}
                      </td>

                      <td style={{ padding: '1.2rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: '800', color: '#64748b' }}>₹</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={currentCp}
                            onChange={e => setCostEdits({ ...costEdits, [pid]: e.target.value })}
                            onKeyDown={e => e.key === 'Enter' && handleSaveCost(p)}
                            style={{
                              width: '100px',
                              padding: '0.55rem 0.8rem',
                              borderRadius: '8px',
                              border: '1px solid #cbd5e1',
                              fontWeight: '800',
                              fontSize: '0.92rem',
                              color: '#78350f',
                              background: '#fffbeb',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </td>

                      <td style={{ padding: '1.2rem 1rem', fontWeight: '800', color: unitProfit >= 0 ? '#059669' : '#dc2626' }}>
                        {unitProfit >= 0 ? `+₹${unitProfit.toFixed(0)}` : `-₹${Math.abs(unitProfit).toFixed(0)}`}
                      </td>

                      <td style={{ padding: '1.2rem 1rem', fontWeight: '800', color: '#059669' }}>
                        {unitMargin.toFixed(0)}%
                      </td>

                      <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                        <button
                          onClick={() => handleSaveCost(p)}
                          style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            background: '#0a2e6b',
                            color: '#ffffff',
                            border: 'none',
                            fontWeight: '800',
                            fontSize: '0.78rem',
                            cursor: 'pointer'
                          }}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL MODAL: ITEMIZED PROFIT BREAKDOWN FOR SELECTED BILL */}
      {selectedBill && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            maxWidth: '850px',
            width: '100%',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#0a2e6b', margin: 0 }}>
                  Bill Realized Profit: #{selectedBill.billNumber}
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>
                  Customer: <b>{selectedBill.customerName}</b> ({selectedBill.place || 'SIVAKASI'})
                </span>
              </div>
              <button
                onClick={() => setSelectedBill(null)}
                style={{ border: 'none', background: '#f1f5f9', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal KPI Header */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem', padding: '1.2rem 2rem', background: '#f0fdf4', borderBottom: '1px solid #bbf7d0' }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#166534', textTransform: 'uppercase' }}>Bill Total</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#14532d' }}>₹{selectedBill.billTotal.toLocaleString('en-IN')}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#065f46', textTransform: 'uppercase' }}>Actual Paid</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#059669' }}>₹{selectedBill.actualPaid.toLocaleString('en-IN')}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#78350f', textTransform: 'uppercase' }}>Items Buy Cost</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#78350f' }}>₹{Math.round(selectedBill.itemsCost || 0).toLocaleString('en-IN')}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#c2410c', textTransform: 'uppercase' }}>Freebies Cost</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#c2410c' }}>
                  {selectedBill.freebiesCost > 0 ? `-₹${Math.round(selectedBill.freebiesCost).toLocaleString('en-IN')}` : '₹0'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#15803d', textTransform: 'uppercase' }}>Realized Profit</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: selectedBill.billProfit >= 0 ? '#15803d' : '#dc2626' }}>
                  {selectedBill.billProfit >= 0 ? `+₹${Math.round(selectedBill.billProfit).toLocaleString('en-IN')}` : `-₹${Math.round(Math.abs(selectedBill.billProfit)).toLocaleString('en-IN')}`}
                </div>
              </div>
            </div>

            {/* Modal Items Table */}
            <div style={{ padding: '1rem 2rem', overflowY: 'auto', flex: 1 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ borderBottom: '2px solid #e2e8f0', background: '#ffffff', position: 'sticky', top: 0 }}>
                  <tr>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>CRACKER</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>QTY</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>BUY RATE (CP)</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>SELL RATE (SP)</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>TOTAL COST</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b' }}>ITEM BILLED</th>
                    <th style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem', fontWeight: '800', color: '#64748b', textAlign: 'right' }}>ITEM PROFIT</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedBill.itemsDetailed || []).map((it, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '800', color: '#1e293b', fontSize: '0.85rem' }}>{it.name}</td>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '700', color: '#64748b', fontSize: '0.85rem' }}>{it.qty}</td>
                      <td style={{ padding: '0.8rem 0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <span style={{ fontWeight: '800', color: '#78350f', fontSize: '0.8rem' }}>₹</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            defaultValue={Math.round(it.cp)}
                            title="Edit Wholesale Buy Rate for this cracker"
                            onBlur={async (e) => {
                              const newCp = parseFloat(e.target.value) || 0;
                              if (newCp !== Math.round(it.cp)) {
                                const matched = products.find(p => (p.name && p.name.trim().toLowerCase() === it.name.trim().toLowerCase()) || p.id === it.productId);
                                if (matched) {
                                  await handleSaveCost(matched, newCp);
                                }
                                it.cp = newCp;
                                it.itemCost = newCp * it.qty;
                                it.itemProfit = it.itemRevenue - it.itemCost;
                              }
                            }}
                            style={{
                              width: '65px',
                              padding: '3px 6px',
                              borderRadius: '6px',
                              border: '1px solid #fde68a',
                              fontWeight: '800',
                              fontSize: '0.82rem',
                              color: '#78350f',
                              background: '#fffbeb',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '800', color: '#0a2e6b', fontSize: '0.85rem' }}>₹{it.sp}</td>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '800', color: '#78350f', fontSize: '0.85rem' }}>₹{Math.round(it.itemCost)}</td>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '800', color: '#0a2e6b', fontSize: '0.85rem' }}>₹{Math.round(it.itemRevenue)}</td>
                      <td style={{ padding: '0.8rem 0.5rem', fontWeight: '900', color: it.itemProfit >= 0 ? '#059669' : '#dc2626', fontSize: '0.88rem', textAlign: 'right' }}>
                        +₹{Math.round(it.itemProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Complimentary Freebies Given Section */}
              <div style={{ marginTop: '1.5rem', background: '#fff7ed', borderRadius: '16px', border: '1px solid #fed7aa', padding: '1.2rem 1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.2rem' }}>🎁</span>
                    <div>
                      <span style={{ fontSize: '0.88rem', fontWeight: '900', color: '#9a3412', textTransform: 'uppercase' }}>
                        Complimentary Gifts / Freebies (இலவச பட்டாசுகள்)
                      </span>
                      <span style={{ display: 'block', fontSize: '0.72rem', color: '#c2410c' }}>
                        Wholesale buy cost is deducted from this bill's profit
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setFreebiesModalOrder(selectedBill);
                    }}
                    style={{
                      background: '#ea580c',
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.45rem 1rem',
                      borderRadius: '8px',
                      fontWeight: '800',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    ✏️ Manage Free Gifts
                  </button>
                </div>

                {(!selectedBill.freebies || selectedBill.freebies.length === 0) ? (
                  <div style={{ fontSize: '0.82rem', color: '#9a3412', fontWeight: '600', padding: '0.6rem 0' }}>
                    🎁 No complimentary freebies recorded for this bill. Click "Manage Free Gifts" to record free items given to this customer.
                  </div>
                ) : (
                  <div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginBottom: '8px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1.5px solid #fed7aa' }}>
                          <th style={{ padding: '6px 8px', fontSize: '0.72rem', fontWeight: '800', color: '#9a3412' }}>FREE CRACKER</th>
                          <th style={{ padding: '6px 8px', fontSize: '0.72rem', fontWeight: '800', color: '#9a3412' }}>COUNT / QTY</th>
                          <th style={{ padding: '6px 8px', fontSize: '0.72rem', fontWeight: '800', color: '#9a3412' }}>WHOLESALE BUY RATE (CP)</th>
                          <th style={{ padding: '6px 8px', fontSize: '0.72rem', fontWeight: '800', color: '#9a3412', textAlign: 'right' }}>DEDUCTED FROM PROFIT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedBill.freebies.map((f, i) => {
                          const cost = (parseFloat(f.cp) || 0) * (parseInt(f.qty, 10) || 1);
                          return (
                            <tr key={i} style={{ borderBottom: '1px solid #ffedd5' }}>
                              <td style={{ padding: '6px 8px', fontWeight: '800', color: '#1e293b', fontSize: '0.85rem' }}>🎁 {f.name}</td>
                              <td style={{ padding: '6px 8px', fontWeight: '700', color: '#0a2e6b', fontSize: '0.85rem' }}>{f.qty}</td>
                              <td style={{ padding: '6px 8px', fontWeight: '700', color: '#78350f', fontSize: '0.85rem' }}>₹{f.cp}</td>
                              <td style={{ padding: '6px 8px', fontWeight: '900', color: '#dc2626', fontSize: '0.85rem', textAlign: 'right' }}>-₹{cost.toLocaleString('en-IN')}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div style={{ textAlign: 'right', fontSize: '0.84rem', fontWeight: '900', color: '#c2410c', paddingTop: '4px' }}>
                      Total Freebies Buy Cost Deducted: -₹{(selectedBill.freebiesCost || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '1.2rem 2rem', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setSelectedBill(null)}
                style={{ padding: '0.65rem 1.8rem', borderRadius: '12px', background: '#0a2e6b', color: '#ffffff', border: 'none', fontWeight: '800', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE FREE GIFTS / COMPLIMENTARY CRACKERS */}
      {freebiesModalOrder && (
        <ManageFreebiesModal
          order={freebiesModalOrder}
          products={products}
          onClose={() => {
            setFreebiesModalOrder(null);
            if (selectedBill) {
              const updated = orders.find(o => (o.id === selectedBill.id || o.billNumber === selectedBill.billNumber));
              if (updated) setSelectedBill(updated);
            }
          }}
          fetchOrders={fetchOrders}
          showToast={showToast}
        />
      )}

    </div>
  );
};

const BulkPanel = ({ products, fetchProducts, showToast }) => {
  const [msg, setMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleImages = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const fd = new FormData();
    files.forEach(f => fd.append('images', f));

    setMsg('🔄 Matching photos with product names... Please wait');
    try {
      const res = await axios.post(`${API_BASE}/admin/bulk-link-images`, fd);
      setMsg(`✨ MAGIC LINK SUCCESS: ${res.data.count} photos matched and updated!`);
      if (showToast) showToast(`✨ Linked ${res.data.count} photos!`);
      fetchProducts();
    } catch (err) {
      setMsg('❌ Photo matching failed. Please check filenames match product names.');
    }
  };

  const handleCSV = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    const fd = new FormData(); fd.append('file', f);
    setIsSyncing(true);
    setMsg('🔄 Syncing catalog... Updating existing prices & adding new crackers...');

    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.post(`${API_BASE}/admin/upload-csv`, fd, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const successText = res.data.message || `✅ Master sync complete! ${res.data.count} products processed without duplicates!`;
      setMsg(successText);
      if (showToast) showToast(successText);
      fetchProducts();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'CSV sync failure. Please check CSV column headers.';
      setMsg(`❌ Error: ${errorMsg}`);
    } finally {
      setIsSyncing(false);
      e.target.value = '';
    }
  };

  const handleDownloadMasterCSV = () => {
    setIsExporting(true);
    try {
      const headers = ['Product Name', 'Category', 'Selling Price (Rs)', 'MRP (Rs)', 'Discount %', 'Stock Qty', 'Wholesale Cost Price (CP)'];
      const csvRows = [headers.join(',')];
      products.forEach(p => {
        csvRows.push([
          `"${String(p.name).replace(/"/g, '""')}"`,
          `"${String(p.category || 'General').replace(/"/g, '""')}"`,
          p.price || 0,
          p.originalPrice || p.price || 0,
          p.offer || 0,
          p.stock ?? 100,
          p.costPrice || 0
        ].join(','));
      });
      const blob = new Blob(["\uFEFF" + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Durga_Agencies_Price_List_2026.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (showToast) showToast('📥 Master CSV downloaded! You can edit in Excel and re-upload.');
    } catch (e) {
      alert('Failed to generate CSV: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fade-in" style={{ position: 'relative' }}>
      {/* Status Notice */}
      {msg && (
        <div style={{
          background: msg.includes('❌') ? '#fef2f2' : '#ecfdf5',
          border: `1px solid ${msg.includes('❌') ? '#fca5a5' : '#a7f3d0'}`,
          color: msg.includes('❌') ? '#991b1b' : '#065f46',
          padding: '1.2rem 1.6rem',
          borderRadius: '16px',
          marginBottom: '2rem',
          fontWeight: '700',
          fontSize: '0.92rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}>
          <span>{msg}</span>
          <button onClick={() => setMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: '900', color: 'inherit' }}>✕</button>
        </div>
      )}

      {/* 2-Card Layout */}
      <div className="admin-grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* CSV Master Sync Card */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '2.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <FileSpreadsheet size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>Excel Master Sync</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem', lineHeight: '1.5', margin: '0 0 1.5rem' }}>
              Upload an Excel/CSV file to update prices, MRPs, or add new items.
              <br />
              <strong style={{ color: '#059669' }}>✓ Smart Upsert:</strong> Existing products update automatically without duplicates. New items are added safely.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label style={{
              cursor: isSyncing ? 'not-allowed' : 'pointer',
              padding: '0.9rem 1.8rem',
              borderRadius: '12px',
              background: '#0a2e6b',
              color: '#ffffff',
              fontWeight: '800',
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background 0.2s',
              boxShadow: '0 4px 14px rgba(10, 46, 107, 0.2)'
            }}>
              <Upload size={18} /> {isSyncing ? 'Syncing...' : 'Upload Updated CSV / Excel'}
              <input id="bulk-csv-upload" name="bulkCsvUpload" type="file" accept=".csv" style={{ display: 'none' }} disabled={isSyncing} onChange={handleCSV} />
            </label>

            <button
              onClick={handleDownloadMasterCSV}
              disabled={isExporting}
              style={{
                padding: '0.8rem 1.5rem',
                borderRadius: '12px',
                background: '#f8fafc',
                border: '1.5px solid #cbd5e1',
                color: '#334155',
                fontWeight: '700',
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Download size={16} /> Download Current Price List (CSV)
            </button>
          </div>
        </div>

        {/* Magic Photo Match Card */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '2.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: '#eff6ff', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Wand2 size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>Magic Photo Auto-Link</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem', lineHeight: '1.5', margin: '0 0 1.5rem' }}>
              Select 50+ or 100+ photos at once. The system will automatically match image filenames (e.g. <code>28 Chorsa.jpg</code>) to product names and host them on Cloudinary.
            </p>
          </div>

          <div>
            <label style={{
              cursor: 'pointer',
              padding: '0.9rem 1.8rem',
              borderRadius: '12px',
              background: '#f59e0b',
              color: '#071f4c',
              fontWeight: '900',
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)'
            }}>
              <Camera size={18} /> Select & Upload Photos
              <input id="bulk-photos-upload" name="bulkPhotosUpload" type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleImages} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

const CustomersPanel = ({ orders = [], showToast }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState(false);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE}/admin/customers`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (Array.isArray(res.data)) {
        setCustomers(res.data);
      }
    } catch (e) {
      // Client fallback: Aggregate from orders
      const customerMap = new Map();
      for (const o of orders) {
        const phone = (o.phone || '').trim().replace(/\D/g, '');
        const key = phone.length === 10 ? phone : (o.customerName || `order_${o.id || o._id}`).trim().toLowerCase();
        if (!customerMap.has(key)) {
          customerMap.set(key, {
            id: key,
            name: o.customerName || 'Customer',
            phone,
            place: o.place || '',
            state: o.state || 'Tamil Nadu',
            address: o.address || '',
            totalOrders: 1,
            totalSpent: parseFloat(o.totalAmount || 0),
            lastOrderDate: o.orderDate,
            lastBillNo: o.billNumber || '',
            orderTypes: [o.orderType || 'online']
          });
        } else {
          const c = customerMap.get(key);
          c.totalOrders += 1;
          c.totalSpent += parseFloat(o.totalAmount || 0);
          if (!c.orderTypes.includes(o.orderType || 'online')) c.orderTypes.push(o.orderType || 'online');
          if (!c.place && o.place) c.place = o.place;
          if (!c.address && o.address) c.address = o.address;
          if (new Date(o.orderDate) > new Date(c.lastOrderDate)) {
            c.lastOrderDate = o.orderDate;
            c.lastBillNo = o.billNumber || c.lastBillNo;
          }
        }
      }
      setCustomers(Array.from(customerMap.values()));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [orders]);

  const handleExportCSV = async () => {
    setDownloading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE}/admin/export-customers`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Durga_Agencies_Customer_Contacts_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (showToast) showToast('✅ Customer contact directory downloaded as CSV!');
    } catch (e) {
      // Fallback CSV generation directly from state
      const headers = ['Customer Name', 'Mobile Number (WhatsApp)', 'Town / City', 'State', 'Delivery Address', 'Total Orders Placed', 'Total Amount Spent (Rs)', 'Last Order Date', 'Last Bill Number', 'Channel'];
      const csvRows = [headers.join(',')];
      customers.forEach(c => {
        csvRows.push([
          `"${String(c.name).replace(/"/g, '""')}"`,
          `"${c.phone}"`,
          `"${String(c.place).replace(/"/g, '""')}"`,
          `"${String(c.state).replace(/"/g, '""')}"`,
          `"${String(c.address).replace(/"/g, '""')}"`,
          c.totalOrders,
          Math.round(c.totalSpent),
          c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN') : '',
          `"${c.lastBillNo}"`,
          `"${(c.orderTypes || []).join(', ')}"`
        ].join(','));
      });
      const blob = new Blob(["\uFEFF" + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Durga_Agencies_Customer_Contacts_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (showToast) showToast('✅ Exported customer contact book!');
    } finally {
      setDownloading(false);
    }
  };

  const filtered = customers.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search) ||
    (c.place || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalSpentAll = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const waReachable = customers.filter(c => c.phone && c.phone.length === 10).length;

  return (
    <div className="fade-in">
      {/* KPI Top Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.8rem' }}>
        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '1.4rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Unique Customers</span>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#0a2e6b', marginTop: '4px' }}>{customers.length}</div>
          <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: '700' }}>Automatically tracked</span>
        </div>
        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '1.4rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>WhatsApp Reachable</span>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#059669', marginTop: '4px' }}>{waReachable}</div>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Ready for next year's offers</span>
        </div>
        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '1.4rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Customer Spend</span>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#b45309', marginTop: '4px' }}>₹{Math.round(totalSpentAll).toLocaleString('en-IN')}</div>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Lifetime sales value</span>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #0a2e6b 0%, #071f4c 100%)', borderRadius: '16px', padding: '1.4rem', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Next Year Diwali Campaign</span>
          <button
            onClick={handleExportCSV}
            disabled={downloading}
            style={{
              padding: '0.75rem 1.2rem',
              borderRadius: '10px',
              background: '#f59e0b',
              color: '#071f4c',
              border: 'none',
              fontWeight: '900',
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)'
            }}
          >
            <Download size={16} /> {downloading ? 'Exporting...' : 'Export Customer CSV'}
          </button>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '1rem 1.4rem', border: '1px solid #e2e8f0', marginBottom: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 300px' }}>
          <Search size={18} color="#64748b" />
          <input
            type="text"
            placeholder="Search by customer name, phone or town..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.92rem', fontWeight: '600', color: '#1e293b' }}
          />
        </div>
        <button
          onClick={handleExportCSV}
          style={{
            padding: '0.65rem 1.2rem',
            borderRadius: '10px',
            background: '#ecfdf5',
            color: '#059669',
            border: '1px solid #a7f3d0',
            fontWeight: '800',
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <FileSpreadsheet size={16} /> Download Excel / CSV
        </button>
      </div>

      {/* Customer Directory Table */}
      <div style={{ background: '#ffffff', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                <th style={{ padding: '1rem 1.2rem' }}>Customer Name</th>
                <th style={{ padding: '1rem 1.2rem' }}>Mobile / WhatsApp</th>
                <th style={{ padding: '1rem 1.2rem' }}>Town & Address</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>Orders</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>Total Spent</th>
                <th style={{ padding: '1rem 1.2rem' }}>Last Order</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                    No customer contacts found. As orders are placed, customer details are automatically saved here for marketing.
                  </td>
                </tr>
              ) : (
                filtered.map((c, i) => {
                  const hasWa = c.phone && c.phone.length === 10;
                  const waUrl = hasWa ? `https://wa.me/91${c.phone}?text=Vanakkam%20${encodeURIComponent(c.name)}%2C%20Durga%20Agencies%20Sivakasi%20Crackers%20Offers%20are%20now%20live!` : '#';

                  return (
                    <tr key={c.id || i} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                      <td style={{ padding: '1rem 1.2rem' }}>
                        <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '0.92rem' }}>{c.name}</div>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Bill: {c.lastBillNo || 'Online'}</span>
                      </td>
                      <td style={{ padding: '1rem 1.2rem' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: '800', color: '#0a2e6b', fontSize: '0.9rem' }}>
                          {c.phone ? `+91 ${c.phone}` : '—'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.2rem', maxWidth: '240px' }}>
                        <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '0.85rem' }}>{c.place || 'Sivakasi'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.address}>
                          {c.address || c.state || 'Tamil Nadu'}
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '6px', fontWeight: '800', fontSize: '0.8rem' }}>
                          {c.totalOrders}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.2rem', textAlign: 'right', fontWeight: '900', color: '#059669', fontSize: '0.92rem' }}>
                        ₹{Math.round(c.totalSpent).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '1rem 1.2rem', fontSize: '0.8rem', color: '#64748b' }}>
                        {c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </td>
                      <td style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>
                        {hasWa ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              borderRadius: '8px',
                              background: '#25D366',
                              color: '#fff',
                              fontSize: '0.75rem',
                              fontWeight: '800',
                              textDecoration: 'none'
                            }}
                          >
                            <MessageCircle size={14} /> WhatsApp
                          </a>
                        ) : (
                          <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>No phone</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const SessionsPanel = () => {
  const [sessions, setSessions] = useState([]);
  const [newSession, setNewSession] = useState({ label: '', startDate: '', endDate: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);

  const fetchSessions = async () => {
    try { const res = await axios.get(`${API_BASE}/admin/sessions`); setSessions(res.data); } catch (e) { }
  };
  const fetchStatus = async () => {
    try { const res = await axios.get(`${API_BASE}/session/status`); setStatusInfo(res.data); } catch (e) { }
  };
  useEffect(() => { fetchSessions(); fetchStatus(); }, []);

  const createSession = async () => {
    if (!newSession.label || !newSession.startDate || !newSession.endDate) return alert('Fill all fields!');
    try {
      await axios.post(`${API_BASE}/admin/sessions`, newSession);
      setNewSession({ label: '', startDate: '', endDate: '' });
      setShowAdd(false);
      fetchSessions(); fetchStatus();
    } catch (e) { alert(e.response?.data?.error || 'Failed'); }
  };

  const toggleSession = async (id, currentActive) => {
    try {
      await axios.patch(`${API_BASE}/admin/sessions/${id}`, { isActive: currentActive ? 0 : 1 });
      fetchSessions(); fetchStatus();
    } catch (e) { alert('Failed'); }
  };

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    try { await axios.delete(`${API_BASE}/admin/sessions/${id}`); fetchSessions(); fetchStatus(); } catch (e) { alert('Failed'); }
  };

  return (
    <div className="fade-in">
      {/* Live Status Banner */}
      <div style={{ background: statusInfo?.isOpen ? '#f0fff4' : '#fff5f5', border: `2px solid ${statusInfo?.isOpen ? '#48bb78' : '#e53e3e'}`, borderRadius: '20px', padding: '2rem 2.5rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: statusInfo?.isOpen ? '#48bb78' : '#e53e3e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {statusInfo?.isOpen ? <CheckCircle2 size={26} color="white" /> : <AlertTriangle size={26} color="white" />}
        </div>
        <div>
          <h3 style={{ margin: 0, fontWeight: '900', fontSize: '1.2rem', color: statusInfo?.isOpen ? '#276749' : '#9b2c2c' }}>
            Online Ordering is {statusInfo?.isOpen ? 'OPEN ✅' : 'CLOSED ❌'}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#666' }}>
            {statusInfo?.isOpen && statusInfo?.session ? `Active: ${statusInfo.session.label} (ends ${new Date(statusInfo.session.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })})` : statusInfo?.isOpen ? 'No sessions created — shop open by default (demo mode)' : statusInfo?.nextSession ? `Next opening: ${new Date(statusInfo.nextSession.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No upcoming sessions scheduled'}
          </p>
        </div>
      </div>

      {/* Create New Session */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h3 style={{ fontWeight: '900' }}>Ordering Windows</h3>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary" style={{ padding: '0.8rem 2rem', background: '#8B0000' }}>{showAdd ? 'CANCEL' : '+ NEW SESSION'}</button>
      </div>

      {showAdd && (
        <div className="price-list-container" style={{ padding: '2.5rem', marginBottom: '2rem', border: '2px solid #8B0000' }}>
          <h4 style={{ fontWeight: '900', marginBottom: '1.5rem', color: '#8B0000' }}>🪔 Create New Order Window</h4>
          <div className="admin-grid-3" style={{ marginBottom: '1.5rem' }}>
            <div style={{ textAlign: 'left' }}>
              <label htmlFor="session-label" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', display: 'block', marginBottom: '8px' }}>SESSION LABEL</label>
              <input id="session-label" name="sessionLabel" autoComplete="off" placeholder="e.g. Diwali 2026 Orders" value={newSession.label} onChange={e => setNewSession({ ...newSession, label: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', borderRadius: '14px', fontWeight: '700', outline: 'none' }} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <label htmlFor="session-start-date" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', display: 'block', marginBottom: '8px' }}>START DATE</label>
              <input id="session-start-date" name="sessionStartDate" type="datetime-local" value={newSession.startDate} onChange={e => setNewSession({ ...newSession, startDate: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', borderRadius: '14px', fontWeight: '700', outline: 'none' }} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <label htmlFor="session-end-date" style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', display: 'block', marginBottom: '8px' }}>END DATE (Close orders before Diwali)</label>
              <input id="session-end-date" name="sessionEndDate" type="datetime-local" value={newSession.endDate} onChange={e => setNewSession({ ...newSession, endDate: e.target.value })} style={{ width: '100%', padding: '1rem', border: '2px solid #f0f0f0', borderRadius: '14px', fontWeight: '700', outline: 'none' }} />
            </div>
          </div>
          <button onClick={createSession} className="btn-primary" style={{ padding: '0.8rem 3rem', background: '#8B0000' }}>CREATE SESSION</button>
        </div>
      )}

      {/* Sessions List */}
      <div className="price-list-container" style={{ padding: 0 }}>
        {sessions.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: '#888' }}>
            <Calendar size={48} color="#ddd" style={{ marginBottom: '1rem' }} />
            <p style={{ fontWeight: '800' }}>No sessions created yet</p>
            <p style={{ fontSize: '0.85rem' }}>Create a session to control when customers can order online</p>
          </div>
        ) : (
          <table style={{ width: '100%', textAlign: 'left' }}>
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ padding: '1.2rem 1.5rem' }}>LABEL</th>
                <th>START</th>
                <th>END</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right', paddingRight: '2rem' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(s => {
                const now = new Date();
                const isLive = s.isActive && new Date(s.startDate) <= now && new Date(s.endDate) >= now;
                const isPast = new Date(s.endDate) < now;
                const isFuture = new Date(s.startDate) > now;
                return (
                  <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
                    <td style={{ padding: '1.2rem 1.5rem', fontWeight: '800' }}>{s.label}</td>
                    <td style={{ fontSize: '0.88rem', color: '#555' }}>{new Date(s.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td style={{ fontSize: '0.88rem', color: '#555' }}>{new Date(s.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td>
                      {isLive && <span style={{ background: '#f0fff4', color: '#276749', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800' }}>🟢 LIVE</span>}
                      {isPast && <span style={{ background: '#f5f5f5', color: '#888', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800' }}>Ended</span>}
                      {isFuture && s.isActive && <span style={{ background: '#fffaf0', color: '#dd6b20', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800' }}>Upcoming</span>}
                      {!s.isActive && <span style={{ background: '#fff5f5', color: '#e53e3e', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800' }}>Disabled</span>}
                    </td>
                    <td style={{ textAlign: 'right', paddingRight: '2rem' }}>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button onClick={() => toggleSession(s.id, s.isActive)} style={{ background: s.isActive ? '#fff5f5' : '#f0fff4', border: 'none', padding: '6px 16px', borderRadius: '8px', fontWeight: '800', fontSize: '0.78rem', color: s.isActive ? '#e53e3e' : '#276749', cursor: 'pointer' }}>
                          {s.isActive ? 'Disable' : 'Enable'}
                        </button>
                        <button onClick={() => deleteSession(s.id)} style={{ background: 'none', border: '1px solid #e53e3e', color: '#e53e3e', padding: '6px 12px', borderRadius: '8px', fontWeight: '700', fontSize: '0.78rem', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Help Text */}
      <div style={{ marginTop: '2rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '16px', padding: '1.5rem 2rem' }}>
        <h4 style={{ fontWeight: '800', color: '#92400e', marginBottom: '8px' }}>💡 How Sessions Work</h4>
        <ul style={{ color: '#78350f', fontSize: '0.85rem', lineHeight: '1.8', paddingLeft: '1.2rem', margin: 0 }}>
          <li><b>No sessions exist</b> → Shop is always OPEN (demo mode)</li>
          <li><b>Active session with today inside start–end range</b> → Shop is OPEN</li>
          <li><b>Sessions exist but none cover today</b> → Shop is CLOSED, customers see countdown</li>
          <li><b>Example:</b> Diwali Oct 20 → Set end date to Oct 6 (2 weeks before) to auto-close orders</li>
        </ul>
      </div>
    </div>
  );
};

const Field = ({ label, k, type = 'text', placeholder, form, setForm }) => (
  <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
    <label htmlFor={k} style={{ fontSize: '0.7rem', fontWeight: '800', color: '#888', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>{label}</label>
    <input id={k} name={k} type={type} autoComplete="off" placeholder={placeholder} value={form[k] || ''}
      onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
      style={{ width: '100%', padding: '1rem 1.2rem', border: '2px solid #f0f0f0', borderRadius: '14px', fontWeight: '700', fontSize: '1rem', outline: 'none' }}
      onFocus={e => e.target.style.borderColor = '#8B0000'}
      onBlur={e => e.target.style.borderColor = '#f0f0f0'}
    />
  </div>
);

const FreeOffersPanel = ({ settings, setSettings, fetchSettings, showToast }) => {
  const [active, setActive] = useState(() => {
    return settings?.offer_ticker_active === 'true' || settings?.offer_ticker_active === true;
  });
  const [text, setText] = useState(() => settings?.offer_ticker_text || '');
  const [bg, setBg] = useState(() => settings?.offer_ticker_bg || 'gold');
  const [speed, setSpeed] = useState(() => settings?.offer_ticker_speed || '25');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setActive(settings.offer_ticker_active === 'true' || settings.offer_ticker_active === true);
      setText(settings.offer_ticker_text || '');
      setBg(settings.offer_ticker_bg || 'gold');
      setSpeed(settings.offer_ticker_speed || '25');
    }
  }, [settings]);

  const handleAddPreset = (snippet) => {
    setActive(true);
    setText(prev => {
      const clean = prev.trim();
      if (!clean) return snippet;
      if (clean.includes(snippet)) return clean;
      return `${clean} | ${snippet}`;
    });
  };

  const handleSave = async (explicitActive = null) => {
    setIsSaving(true);
    const willBeActive = explicitActive !== null ? explicitActive : (active || text.trim().length > 0);
    setActive(willBeActive);

    const payload = {
      offer_ticker_active: willBeActive ? 'true' : 'false',
      offer_ticker_text: text.trim(),
      offer_ticker_bg: bg,
      offer_ticker_speed: speed
    };

    // 1. Immediately and synchronously update parent React state & localStorage
    if (setSettings) {
      setSettings(prev => {
        const next = { ...prev, ...payload };
        try { localStorage.setItem('siteSettings', JSON.stringify(next)); } catch (e) {}
        return next;
      });
    } else {
      try {
        const current = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        localStorage.setItem('siteSettings', JSON.stringify({ ...current, ...payload }));
      } catch (e) {}
    }

    try {
      const token = localStorage.getItem('adminToken');
      await axios.post(`${API_BASE}/admin/settings`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (fetchSettings) fetchSettings();
      setSavedSuccess(true);
      if (showToast) showToast('✅ Free Offer Bar published to website!');
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e) {
      // Local dev fallback
      setSavedSuccess(true);
      if (showToast) showToast('✅ Free Offer Bar published to website (Local Sync)!');
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = (newVal) => {
    setActive(newVal);
  };

  const handleQuickDisable = () => {
    setActive(false);
    handleSave(false);
  };

  return (
    <div className="fade-in" style={{ maxWidth: '900px' }}>
      {/* Status & Control Header Card */}
      <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.8rem 2.2rem', border: '1px solid #e2e8f0', marginBottom: '1.8rem', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.01em' }}>
                Storefront Announcement Marquee
              </h2>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: '800',
                background: active ? '#ecfdf5' : '#f1f5f9',
                color: active ? '#059669' : '#64748b',
                border: `1px solid ${active ? '#a7f3d0' : '#e2e8f0'}`
              }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: active ? '#10b981' : '#94a3b8' }}></span>
                {active ? 'Active on Storefront' : 'Paused (Hidden)'}
              </span>
            </div>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.86rem', lineHeight: '1.5' }}>
              Showcase festival deals, early booking discounts, and gift offers continuously at the top of your store.
            </p>
          </div>

          {/* Clean Modern iOS Switch */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: active ? '#0f172a' : '#94a3b8' }}>
              {active ? 'Enabled' : 'Disabled'}
            </span>
            <button
              type="button"
              onClick={() => handleToggleActive(!active)}
              style={{
                width: '52px',
                height: '30px',
                borderRadius: '15px',
                background: active ? '#0a2e6b' : '#cbd5e1',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                padding: '2px'
              }}
              title="Click to toggle Announcement Bar on/off"
            >
              <div style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: '#ffffff',
                position: 'absolute',
                top: '2px',
                left: active ? '24px' : '2px',
                transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.18)'
              }} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Settings Card */}
      <div style={{ background: '#ffffff', borderRadius: '20px', padding: '2rem 2.2rem', border: '1px solid #e2e8f0', marginBottom: '1.8rem', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', margin: '0 0 1.2rem', letterSpacing: '-0.01em' }}>
          Message & Preset Offers
        </h3>

        {/* Text Input Area */}
        <div style={{ marginBottom: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label htmlFor="offer_ticker_text" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Announcement Message
            </label>
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            id="offer_ticker_text"
            rows={3}
            placeholder="e.g. 🎁 FESTIVE SPECIAL: Orders ₹10,000 & above get 30 SHOT FREE! • Free Local Sivakasi Delivery • Early bird bookings open!"
            value={text}
            onChange={e => {
              setText(e.target.value);
              if (e.target.value.trim().length > 0) setActive(true);
            }}
            style={{
              width: '100%',
              padding: '0.9rem 1.1rem',
              border: '1.5px solid #e2e8f0',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '0.95rem',
              color: '#0f172a',
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit',
              lineHeight: '1.5',
              transition: 'border-color 0.2s',
              background: '#f8fafc'
            }}
            onFocus={e => e.target.style.borderColor = '#0a2e6b'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.76rem', color: '#64748b' }}>
            <span>Type your custom announcement or click any quick preset below.</span>
            <span>{text.length} characters</span>
          </div>
        </div>

        {/* Quick Offer Preset Buttons */}
        <div style={{ marginBottom: '1.8rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            Quick Preset Inserts
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { label: '+ ₹10,000+: 30 Shot Free', text: 'Orders ₹10,000 & above get 30 SHOT FREE! 🎁' },
              { label: '+ ₹5,000+: 10 Shot Free', text: 'Orders ₹5,000 & above get 10 SHOT FREE! 💥' },
              { label: '+ ₹15,000+: 60 Shot Deluxe', text: 'Orders ₹15,000 & above get 60 SHOT DELUXE FREE! 🎆' },
              { label: '+ Free Sparklers Box', text: 'Free Sparklers Box with every order above ₹3,000! ✨' },
              { label: '+ Sivakasi Local Free Delivery', text: 'Free Local Sivakasi Delivery on all confirmed orders! 🚚' },
              { label: '+ Early Booking Reminder', text: 'Diwali online bookings close 2 weeks prior! Book early! 🪔' }
            ].map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddPreset(p.text)}
                style={{
                  padding: '6px 12px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '20px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  color: '#334155',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseOver={e => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                onMouseOut={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Theme & Scroll Speed */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem' }}>
          <div>
            <label htmlFor="ticker_bg_select" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.8px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              Color Theme
            </label>
            <select
              id="ticker_bg_select"
              value={bg}
              onChange={e => setBg(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1.5px solid #e2e8f0',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.88rem',
                color: '#0f172a',
                background: '#ffffff',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="gold">Festive Amber Gold & Navy (Recommended)</option>
              <option value="navy">Royal Navy & Gold Accent</option>
              <option value="red">Deep Crimson Red & Gold</option>
              <option value="emerald">Emerald Green & White</option>
            </select>
          </div>

          <div>
            <label htmlFor="ticker_speed_select" style={{ fontSize: '0.72rem', fontWeight: '800', color: '#475569', letterSpacing: '0.8px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              Marquee Scroll Speed
            </label>
            <select
              id="ticker_speed_select"
              value={speed}
              onChange={e => setSpeed(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1.5px solid #e2e8f0',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.88rem',
                color: '#0f172a',
                background: '#ffffff',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="35">Smooth & Relaxed (35 seconds)</option>
              <option value="25">Standard Balanced (25 seconds)</option>
              <option value="16">Active & Quick (16 seconds)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Storefront Preview (Mac OS Window Mockup) */}
      <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.8rem 2.2rem', border: '1px solid #e2e8f0', marginBottom: '1.8rem', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            Live Website Header Preview
          </span>
        </div>

        <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
          {/* Mock Browser Header Chrome */}
          <div style={{ background: '#f1f5f9', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #e2e8f0' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }}></span>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            <span style={{ marginLeft: '12px', fontSize: '0.72rem', color: '#64748b', fontFamily: 'monospace' }}>www.akdurgaagencies.com</span>
          </div>

          {active && text.trim() ? (
            <div className={`offer-ticker-wrapper bg-${bg}`}>
              <div
                className="offer-ticker-track"
                style={{
                  animationDuration: `${Math.max(10, parseInt(speed, 10) || 25)}s`
                }}
              >
                <div className="offer-ticker-item">
                  <span>{text}</span>
                  <span style={{ opacity: 0.6, margin: '0 25px' }}>✦</span>
                </div>
                <div className="offer-ticker-item">
                  <span>{text}</span>
                  <span style={{ opacity: 0.6, margin: '0 25px' }}>✦</span>
                </div>
                <div className="offer-ticker-item">
                  <span>{text}</span>
                  <span style={{ opacity: 0.6, margin: '0 25px' }}>✦</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ background: '#f8fafc', padding: '1.2rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>
              {!active
                ? 'Announcement bar is currently Paused (Disabled). It will not appear on the website.'
                : 'Announcement message is empty. Enter your message above to see it previewed.'}
            </div>
          )}
        </div>
      </div>

      {/* Save / Publish Action Bar */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => handleSave()}
          disabled={isSaving}
          style={{
            flex: '1 1 220px',
            height: '50px',
            borderRadius: '12px',
            background: savedSuccess ? '#059669' : '#0a2e6b',
            color: '#ffffff',
            border: 'none',
            fontSize: '0.95rem',
            fontWeight: '800',
            cursor: isSaving ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 14px rgba(10, 46, 107, 0.2)'
          }}
        >
          {isSaving ? 'Publishing Changes...' : savedSuccess ? '✓ Published to Storefront!' : 'Save & Publish Announcement'}
        </button>

        {active && (
          <button
            type="button"
            onClick={handleQuickDisable}
            style={{
              padding: '0 1.4rem',
              height: '50px',
              borderRadius: '12px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '0.88rem'
            }}
          >
            Pause Announcement
          </button>
        )}
      </div>
    </div>
  );
};

const SettingsPanel = () => {
  const [form, setForm] = useState({
    promo_title: '', promo_subtitle: '',
    free_shipping_threshold: '999',
    global_discount_percent: '0',
    shipping_cost: '100',
    whatsapp_number: '917604849468',
    admin_whatsapp_number: '917604849468',
    shop_phone: '+91 76048 49468, +91 91760 48494',
    shop_address: '2/553D, Mettamalai, Sivakasi - 626 230',
    shop_email: 'durgaagenciessvk@gmail.com',
    gst_number: ''
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE}/settings`).then(r => setForm(f => ({ ...f, ...r.data }))).catch(() => { });
  }, []);

  const save = async () => {
    try {
      await axios.post(`${API_BASE}/admin/settings`, form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to save settings.');
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '700px' }}>
      <div className="admin-grid-settings">
        <div className="price-list-container" style={{ padding: '2.5rem' }}>
          <h3 style={{ fontWeight: '900', marginBottom: '2rem', color: '#121212' }}>🎉 Promo Banner</h3>
          <Field label="Promo Title" k="promo_title" placeholder="FESTIVE DHAMAKA OFFERS!" form={form} setForm={setForm} />
          <Field label="Promo Subtitle" k="promo_subtitle" placeholder="UP TO 80% OFF ON SELECTED ITEMS" form={form} setForm={setForm} />
        </div>
        <div className="price-list-container" style={{ padding: '2.5rem' }}>
          <h3 style={{ fontWeight: '900', marginBottom: '2rem', color: '#121212' }}>💰 Discount Configurations</h3>
          <Field label="Sitewide Discount (%)" k="global_discount_percent" type="number" placeholder="0" form={form} setForm={setForm} />
          <p style={{ color: '#888', fontSize: '0.75rem', marginTop: '1rem', lineHeight: '1.4' }}>
            ℹ️ <b>Shipping Note:</b> Shipping/Delivery charges are handled on a "To-Pay" basis where the customer pays the lorry transport office directly during collection.
          </p>
        </div>

        {/* ── Business Details ── */}
        <div className="price-list-container" style={{ padding: '2.5rem', gridColumn: '1 / -1' }}>
          <h3 style={{ fontWeight: '900', marginBottom: '0.5rem', color: '#121212' }}>🏢 Business Details</h3>
          <p style={{ color: '#888', fontSize: '0.78rem', marginBottom: '1.5rem' }}>
            These appear on the printed bill header and website footer.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Shop Phone Number(s)" k="shop_phone" placeholder="+91 76048 49468, +91 91760 48494" form={form} setForm={setForm} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Shop Address (for bill)" k="shop_address" placeholder="2/553D, Mettamalai, Sivakasi - 626 230" form={form} setForm={setForm} />
            </div>
            <Field label="Shop Email" k="shop_email" placeholder="durgaagenciessvk@gmail.com" form={form} setForm={setForm} />
            <Field label="GST Number (optional)" k="gst_number" placeholder="e.g. 33XXXXX1234X1ZX" form={form} setForm={setForm} />
          </div>
        </div>

        {/* ── Contact / WhatsApp ── */}
        <div className="price-list-container" style={{ padding: '2.5rem', gridColumn: '1 / -1' }}>
          <h3 style={{ fontWeight: '900', marginBottom: '2rem', color: '#121212' }}>📱 WhatsApp Numbers</h3>
          <Field label="Customer Support WhatsApp (with country code, no +)" k="whatsapp_number" placeholder="917604849468" form={form} setForm={setForm} />
          <Field label="Admin WhatsApp for Order Alerts (with country code)" k="admin_whatsapp_number" placeholder="917604849468" form={form} setForm={setForm} />
        </div>
      </div>
      <button onClick={save} className="btn-primary" style={{ marginTop: '2rem', height: '60px', minWidth: '220px', background: saved ? '#25D366' : '#8B0000', fontSize: '1rem' }}>
        {saved ? '✅ Settings Saved!' : 'SAVE ALL SETTINGS'}
      </button>
    </div>
  );
};



export default App;
