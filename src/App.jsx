import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Check,
  ZoomIn,
  MessageCircle,
  Phone,
  Clock,
  Send,
  ArrowRight,
  Flame,
  ChefHat,
  PartyPopper,
  Play,
  Image as ImageIcon,
  Film,
  Sparkles
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc
} from 'firebase/firestore';

// ============================================================================
// CONFIGURACIÓN DE FIREBASE Y CONSTANTES DEL NEGOCIO (JYL CATERING)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: 'AIzaSyDl3PGabDSxVFVezfPpCJHU9fbQ4ZSIGRQ',
        authDomain: 'cabana-san-ignacio.firebaseapp.com',
        projectId: 'cabana-san-ignacio',
        storageBucket: 'cabana-san-ignacio.firebasestorage.app',
        messagingSenderId: '759261659964',
        appId: '1:759261659964:web:f5e7858c257391ce645439',
        measurementId: 'G-TGJN7ZGVD7'
      };

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'jyl-catering-exhibicion';

const WHATSAPP_NUMBER = '5493515131797';
const DISPLAY_PHONE = '351 513 1797';

// ============================================================================
// LISTA DE POSTRES Y MESA DULCE CON EMOJIS
// ============================================================================
const DESSERT_CATEGORIES = [
  {
    title: 'Postres Clásicos y en Vasitos',
    emoji: '🍨',
    items: [
      { name: 'Cheesecake de frutilla', emoji: '🍓' },
      { name: 'Chocotorta en vasitos', emoji: '🍫' },
      { name: 'Lemon pie en vasitos', emoji: '🍋' },
      { name: 'Tiramisú en vasitos', emoji: '☕' },
      { name: 'Mousse de chocolate', emoji: '🍮' },
      { name: 'Postre de dulce de leche', emoji: '🍯' }
    ]
  },
  {
    title: 'Tartas y Mini Tartitas',
    emoji: '🥧',
    items: [
      { name: 'Tartas y mini tartitas', emoji: '✨' },
      { name: 'Tarta de frutilla', emoji: '🍓' },
      { name: 'Tarta de durazno', emoji: '🍑' },
      { name: 'Lemon pie', emoji: '🍋' },
      { name: 'Tarta de coco y dulce de leche', emoji: '🥥' },
      { name: 'Mini tartitas surtidas', emoji: '🧁' }
    ]
  },
  {
    title: 'Bocaditos Dulces',
    emoji: '🍫',
    items: [
      { name: 'Bocaditos dulces', emoji: '🍬' },
      { name: 'Brownies', emoji: '🟫' },
      { name: 'Brownies con dulce de leche', emoji: '🍯' }
    ]
  }
];

// ============================================================================
// CARGA AUTOMÁTICA DE ARCHIVOS DESDE LA CARPETA "images" (FOTOS Y VIDEOS)
// ============================================================================
const localImageModules = import.meta.glob(
  ['./images/**/*.{png,jpg,jpeg,webp,avif,PNG,JPG,JPEG,WEBP}', '../images/**/*.{png,jpg,jpeg,webp,avif,PNG,JPG,JPEG,WEBP}'],
  { eager: true, import: 'default' }
);

const localVideoModules = import.meta.glob(
  ['./images/**/*.{mp4,webm,mov,MP4,WEBM,MOV}', '../images/**/*.{mp4,webm,mov,MP4,WEBM,MOV}'],
  { eager: true, import: 'default' }
);

const GALLERY_IMAGES = Object.values(localImageModules).map((url, idx) => ({
  id: `img-${idx}`,
  url
}));

const GALLERY_VIDEOS = Object.values(localVideoModules).map((url, idx) => ({
  id: `vid-${idx}`,
  url
}));

// ============================================================================
// LOGO E ÍCONO OFICIAL: JYL CATERING
// ============================================================================
const JYL_FAVICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="56" fill="#0c0a09" stroke="#d4af37" stroke-width="4"/>
  <path d="M46 34 C42 34 40 28 45 25 C47 20 53 18 60 18 C67 18 73 20 75 25 C80 28 78 34 74 34 L72 41 L48 41 Z" fill="none" stroke="#d4af37" stroke-width="2.5" stroke-linejoin="round"/>
  <text x="60" y="76" text-anchor="middle" fill="#d4af37" font-family="Georgia, serif" font-size="36" font-weight="bold" letter-spacing="2">JYL</text>
  <text x="60" y="92" text-anchor="middle" fill="#f5f5f4" font-family="system-ui, sans-serif" font-size="7.5" font-weight="bold" letter-spacing="1.8">CATERING</text>
</svg>
`.trim();

function JylEmblemBadge({ sizeClass = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${sizeClass} flex-shrink-0 drop-shadow-sm`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="57" fill="#0c0a09" stroke="#d4af37" strokeWidth="3.5" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#d4af37" strokeWidth="0.9" strokeOpacity="0.6" />
      <path
        d="M46 34 C42 34 40 28 45 25 C47 20 53 18 60 18 C67 18 73 20 75 25 C80 28 78 34 74 34 L72 41 L48 41 Z"
        fill="none"
        stroke="#d4af37"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <line x1="49" y1="37" x2="71" y2="37" stroke="#d4af37" strokeWidth="1.5" />
      <text
        x="60"
        y="76"
        textAnchor="middle"
        fill="#d4af37"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="35"
        fontWeight="bold"
        letterSpacing="2"
      >
        JYL
      </text>
      <path d="M44 83 Q52 80 60 83 T76 83" fill="none" stroke="#d4af37" strokeWidth="1.4" />
      <text
        x="60"
        y="95"
        textAnchor="middle"
        fill="#fafaf9"
        fontFamily="system-ui, sans-serif"
        fontSize="6.8"
        fontWeight="700"
        letterSpacing="1.6"
      >
        CATERING &amp; EVENTOS
      </text>
    </svg>
  );
}

function JylLogo({ compact = false, darkBg = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <JylEmblemBadge sizeClass={compact ? 'w-10 h-10' : 'w-12 h-12 sm:w-14 sm:h-14'} />
      <div className="leading-none text-left flex flex-col">
        <span
          className={`${
            compact ? 'text-lg' : 'text-xl sm:text-2xl'
          } font-black tracking-wider font-serif ${
            darkBg ? 'text-amber-400' : 'text-stone-950'
          }`}
        >
          JYL
        </span>
        <span
          className={`${
            compact ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'
          } font-extrabold tracking-[0.16em] uppercase mt-0.5 ${
            darkBg ? 'text-stone-200' : 'text-red-800'
          }`}
        >
          Catering &amp; Eventos
        </span>
        {!compact && (
          <span
            className={`text-[10px] italic mt-0.5 hidden sm:block ${
              darkBg ? 'text-amber-300/80' : 'text-stone-500'
            }`}
          >
            Sabores que hacen momentos
          </span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ANIMACIÓN REVEAL AL HACER SCROLL
// ============================================================================
function ScrollReveal({ children, className = '', delay = 0 }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ============================================================================
// BOTÓN FLOTANTE DE WHATSAPP PARA CONSULTAS DE CATERING
// ============================================================================
function FloatingWhatsAppWidget() {
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);

  const handleOpenChat = (topic) => {
    const text = `Hola *JYL Catering*! Vengo desde la web y quiero consultar sobre: ${topic}.`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsWidgetOpen(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {isWidgetOpen && (
        <div className="w-72 sm:w-80 bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
          <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-black leading-none">Consultanos</h4>
                <span className="text-[11px] text-emerald-100">
                  WhatsApp: {DISPLAY_PHONE}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsWidgetOpen(false)}
              className="p-1.5 rounded-full hover:bg-emerald-700 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 bg-stone-50 space-y-2">
            <button
              type="button"
              onClick={() => handleOpenChat('Presupuesto para Fiesta o Evento')}
              className="w-full p-3 rounded-2xl bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-left flex items-center justify-between transition-all group"
            >
              <div>
                <span className="text-xs font-black text-stone-900 block group-hover:text-emerald-800">
                  Presupuesto de Catering
                </span>
                <span className="text-[11px] text-stone-500">
                  Patas flambeadas, bandejeo y mesas
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-600" />
            </button>

            <button
              type="button"
              onClick={() => handleOpenChat('Variedades y Disponibilidad de Fechas')}
              className="w-full p-3 rounded-2xl bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-left flex items-center justify-between transition-all group"
            >
              <div>
                <span className="text-xs font-black text-stone-900 block group-hover:text-emerald-800">
                  Consultar Fechas y Variedades
                </span>
                <span className="text-[11px] text-stone-500">
                  Cumpleaños, reuniones y eventos
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-600" />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsWidgetOpen((prev) => !prev)}
        aria-label="Contactar por WhatsApp"
        className="group flex items-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-3.5 rounded-full shadow-2xl border-2 border-white transition-all hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-6 h-6 fill-white text-emerald-600" />
        <span className="text-xs font-black tracking-wide hidden sm:inline">
          Consultar por WhatsApp
        </span>
      </button>
    </div>
  );
}

// ============================================================================
// MODAL AMPLIAR IMAGEN DEL MOSAICO (LIGHTBOX)
// ============================================================================
function ImageLightboxModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full bg-stone-950 rounded-3xl overflow-hidden border border-amber-500/40 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/70 hover:bg-red-800 text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <img
          src={item.url}
          alt="Variedad JYL Catering"
          className="w-full max-h-[80vh] object-contain bg-stone-950"
        />
        <div className="p-4 sm:p-5 bg-stone-950 border-t border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-amber-400 block">
              JYL Catering &amp; Eventos
            </span>
          </div>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hola JYL Catering! Vi una variedad en su galería y quiero pedir presupuesto.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Consultar esta variedad</span>
          </a>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL: PÁGINA DE EXHIBICIÓN DE CATERING JYL
// ============================================================================
export default function App() {
  const [fbUser, setFbUser] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [contactForm, setContactForm] = useState({
    fullName: '',
    phone: '',
    eventDate: '',
    guests: '',
    message: ''
  });
  const [sendingContact, setSendingContact] = useState(false);

  // Favicon y título
  useEffect(() => {
    document.title = 'JYL Catering & Eventos • Variedades y Galería';
    const encodedSvg = encodeURIComponent(JYL_FAVICON_SVG);
    const faviconDataUrl = `data:image/svg+xml;utf8,${encodedSvg}`;
    let link = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/svg+xml';
    link.href = faviconDataUrl;
  }, []);

  // Conexión Firebase para guardar consultas del formulario
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error auth Firebase:', err);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (user) => setFbUser(user));
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const heroBackground =
    GALLERY_IMAGES[0]?.url ||
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80';

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.fullName.trim() || !contactForm.phone.trim() || !contactForm.message.trim()) {
      showToast('Completá los campos obligatorios (*) para enviar tu consulta.');
      return;
    }
    setSendingContact(true);
    try {
      if (fbUser) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'consultas_catering'), {
          ...contactForm,
          createdAtMs: Date.now()
        });
      }
      const waText = [
        `Hola *JYL Catering*! Quiero solicitar información para un evento:`,
        `• *Nombre:* ${contactForm.fullName}`,
        `• *Teléfono:* ${contactForm.phone}`,
        contactForm.eventDate ? `• *Fecha:* ${contactForm.eventDate}` : null,
        contactForm.guests ? `• *Invitados:* ${contactForm.guests}` : null,
        `• *Consulta:* ${contactForm.message}`
      ]
        .filter(Boolean)
        .join('\n');

      showToast('¡Consulta registrada! Abriendo WhatsApp para atención directa...');
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`,
        '_blank',
        'noopener,noreferrer'
      );
      setContactForm({ fullName: '', phone: '', eventDate: '', guests: '', message: '' });
    } catch (err) {
      console.error('Error enviando consulta:', err);
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <div id="inicio" className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      {/* BARRA SUPERIOR */}
      <div className="bg-black text-amber-200 text-xs py-2 px-4 border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors font-bold flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Consultas y Presupuestos: {DISPLAY_PHONE}</span>
            </a>
          </div>
          <span className="text-amber-300/90 font-semibold">
            Catering • Patas Flambeadas • Pastas Caseras • Postres • Eventos
          </span>
        </div>
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <a href="#inicio">
            <JylLogo darkBg />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-extrabold text-stone-300">
            <a href="#inicio" className="hover:text-amber-400 transition-colors">
              Inicio
            </a>
            <a href="#variedades" className="hover:text-amber-400 transition-colors">
              Variedades
            </a>
            <a href="#postres" className="hover:text-amber-400 transition-colors">
              Postres
            </a>
            <a href="#videos" className="hover:text-amber-400 transition-colors">
              Videos
            </a>
            <a href="#el-chef" className="hover:text-amber-400 transition-colors">
              Nuestro Catering
            </a>
            <a href="#contacto" className="hover:text-amber-400 transition-colors">
              Contacto
            </a>
          </nav>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hola JYL Catering! Quiero pedir presupuesto para un evento.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs sm:text-sm font-black shadow-md transition-all flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Pedir Presupuesto</span>
          </a>
        </div>
      </header>

      {/* HERO DE EXHIBICIÓN */}
      <section className="relative min-h-[500px] sm:min-h-[580px] w-full flex items-center overflow-hidden bg-stone-950 border-b border-amber-500/20">
        <img
          src={heroBackground}
          alt="JYL Catering y Eventos"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/85 to-stone-950/50" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-16">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-black uppercase tracking-widest">
              <PartyPopper className="w-4 h-4" />
              <span>Exhibición Gastronómica &amp; Catering</span>
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
              Sabores que hacen momentos inolvidables.
            </h1>
            <p className="text-sm sm:text-lg text-stone-300 leading-relaxed">
              Conocé nuestras variedades artesanales para fiestas, cumpleaños, casamientos y reuniones empresariales. Patas flambeadas, bandejeo gourmet, pastas caseras y mesas dulces y saladas.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#variedades"
                className="px-7 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm sm:text-base shadow-xl transition-all flex items-center gap-2"
              >
                <ImageIcon className="w-5 h-5" />
                <span>Ver Variedades</span>
              </a>
              <a
                href="#videos"
                className="px-7 py-4 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-amber-400/35 font-extrabold text-sm sm:text-base transition-all flex items-center gap-2"
              >
                <Play className="w-5 h-5 text-amber-400" />
                <span>Ver Videos</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* APARTADO 1: TODAS LAS VARIEDADES EN MOSAICO                          */}
      {/* ==================================================================== */}
      <section
        id="variedades"
        className="py-20 px-4 sm:px-6 max-w-7xl w-full mx-auto"
      >
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-stone-800 pb-6">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-amber-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Galería de Exhibición</span>
              </span>
              <h2 className="text-3xl sm:text-5xl font-black text-white">
                Variedades de Catering
              </h2>
              <p className="text-sm text-stone-400 max-w-2xl">
                Explorá en mosaico nuestras preparaciones, presentaciones, patas flambeadas, pastas caseras y mesas para eventos. Hacé clic en cualquier imagen para verla en tamaño completo.
              </p>
            </div>
            <span className="px-4 py-2 rounded-full bg-stone-900 border border-amber-500/30 text-amber-300 text-xs font-black self-start md:self-end">
              {GALLERY_IMAGES.length}{' '}
              {GALLERY_IMAGES.length === 1 ? 'variedad en exhibición' : 'variedades en exhibición'}
            </span>
          </div>
        </ScrollReveal>

        {GALLERY_IMAGES.length === 0 ? (
          <div className="rounded-3xl bg-stone-900/80 border border-dashed border-amber-500/40 p-12 text-center space-y-3">
            <ImageIcon className="w-12 h-12 text-amber-400/70 mx-auto" />
            <h3 className="text-lg font-black text-white">
              Colocá tus fotos en la carpeta <code className="text-amber-400">src/images/</code>
            </h3>
            <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
              Todas las imágenes que guardes dentro de la carpeta <code>images</code> aparecerán automáticamente aquí en formato mosaico.
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {GALLERY_IMAGES.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => setLightboxItem(item)}
                className="break-inside-avoid group relative rounded-3xl overflow-hidden bg-stone-900 border border-stone-800 hover:border-amber-400/60 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              >
                <img
                  src={item.url}
                  alt={`Variedad JYL Catering ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500 block"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="absolute top-3.5 right-3.5 p-2.5 rounded-full bg-black/65 text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* APARTADO 1.5: POSTRES Y MESA DULCE                                   */}
      {/* ==================================================================== */}
      <section
        id="postres"
        className="py-20 px-4 sm:px-6 max-w-7xl w-full mx-auto border-t border-stone-800/80"
      >
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-stone-800 pb-6">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-amber-400 flex items-center gap-2">
                <span>🍰</span>
                <span>Mesa Dulce &amp; Pastelería</span>
              </span>
              <h2 className="text-3xl sm:text-5xl font-black text-white">
                Postres y Delicias Dulces
              </h2>
              <p className="text-sm text-stone-400 max-w-2xl">
                El cierre ideal para tu evento: postres individuales en vasitos, tartas artesanales, mini tartitas y bocaditos dulces preparados de forma casera.
              </p>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hola JYL Catering! Quiero hacer un pedido de postres.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black self-start md:self-end shadow-lg transition-all inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hacer Pedido de Postres</span>
            </a>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DESSERT_CATEGORIES.map((category, idx) => (
            <ScrollReveal key={category.title} delay={idx * 100}>
              <div className="h-full rounded-3xl bg-stone-900/90 border border-stone-800 hover:border-amber-400/50 p-6 sm:p-7 shadow-xl transition-all">
                <div className="flex items-center gap-3 pb-4 mb-5 border-b border-stone-800">
                  <span className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-2xl">
                    {category.emoji}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-amber-400 leading-snug">
                    {category.title}
                  </h3>
                </div>

                <ul className="space-y-3">
                  {category.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-stone-950/70 border border-stone-800/80 hover:border-amber-500/30 transition-colors"
                    >
                      <span className="text-xl flex-shrink-0" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="text-sm font-bold text-stone-200">
                        {item.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* APARTADO 2: VIDEOS DE CATERING Y EVENTOS                             */}
      {/* ==================================================================== */}
      <section
        id="videos"
        className="py-20 px-4 sm:px-6 bg-stone-900/70 border-y border-stone-800"
      >
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-stone-800 pb-6">
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-amber-400 flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  <span>Producciones y Eventos en Vivo</span>
                </span>
                <h2 className="text-3xl sm:text-5xl font-black text-white">
                  Videos de Nuestro Catering
                </h2>
                <p className="text-sm text-stone-400 max-w-2xl">
                  Mirá nuestras patas flambeadas en acción, el armado de mesas, servicio en fiestas y preparaciones artesanales.
                </p>
              </div>
              <span className="px-4 py-2 rounded-full bg-stone-950 border border-amber-500/30 text-amber-300 text-xs font-black self-start md:self-end">
                {GALLERY_VIDEOS.length}{' '}
                {GALLERY_VIDEOS.length === 1 ? 'video disponible' : 'videos disponibles'}
              </span>
            </div>
          </ScrollReveal>

          {GALLERY_VIDEOS.length === 0 ? (
            <div className="rounded-3xl bg-stone-950/80 border border-dashed border-amber-500/40 p-12 text-center space-y-3">
              <Film className="w-12 h-12 text-amber-400/70 mx-auto" />
              <h3 className="text-lg font-black text-white">
                Colocá tus videos en la carpeta <code className="text-amber-400">src/images/</code>
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
                Todos los archivos de video que guardes dentro de la carpeta <code>images</code> se mostrarán automáticamente en esta sección.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {GALLERY_VIDEOS.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-3xl overflow-hidden bg-stone-950 border border-stone-800 hover:border-amber-400/50 shadow-xl flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <video
                      src={vid.url}
                      controls
                      preload="metadata"
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                      JYL Catering &amp; Eventos
                    </span>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        'Hola JYL Catering! Vi uno de sus videos en la web y me gustaría consultar.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 transition-colors flex items-center gap-1.5 text-xs font-black flex-shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Consultar</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECCIÓN SOBRE NUESTRO CHEF Y SERVICIO DE CATERING                    */}
      {/* ==================================================================== */}
      <section id="el-chef" className="py-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-red-950/60 border border-amber-500/25 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-black uppercase tracking-wider">
                <ChefHat className="w-4 h-4" />
                <span>Nuestro Servicio de Catering</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                Gastronomía artesanal pensada a medida de tu celebración
              </h2>
              <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                En <strong>JYL Catering</strong> nos encargamos de que vos y tus invitados disfruten al máximo sin preocuparse por la cocina. Preparamos cada evento con materia prima fresca, cocciones lentas y presentación cuidada al detalle.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-black/40 border border-stone-800">
                  <Flame className="w-5 h-5 text-amber-400 mb-2" />
                  <h4 className="text-sm font-black text-white">Patas Flambeadas</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Con panes saborizados y variedad de salsas caseras.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-stone-800">
                  <PartyPopper className="w-5 h-5 text-amber-400 mb-2" />
                  <h4 className="text-sm font-black text-white">Bandejeo Gourmet</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Mini burgers, figacitas, empanadas y bocados salados.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-stone-800">
                  <ChefHat className="w-5 h-5 text-amber-400 mb-2" />
                  <h4 className="text-sm font-black text-white">Pastas y Postres</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Pastas caseras, vasitos dulces, tartas y brownies.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-black/50 rounded-3xl p-6 sm:p-8 border border-amber-500/30 space-y-4">
              <h3 className="text-xl font-black text-amber-400">
                ¿Tenés un evento próximo?
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Contanos la fecha, el tipo de festejo y la cantidad aproximada de invitados para armarte una propuesta personalizada.
              </p>
              <div className="space-y-2 text-xs text-stone-300 pt-2">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp directo: <strong>{DISPLAY_PHONE}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Reservas con anticipación para fiestas y eventos</span>
                </div>
              </div>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hola JYL Catering! Quiero consultar disponibilidad y variedades para un evento.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 mt-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Escribir por WhatsApp</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==================================================================== */}
      {/* FORMULARIO DE CONTACTO Y PRESUPUESTO                                  */}
      {/* ==================================================================== */}
      <section
        id="contacto"
        className="py-20 px-4 sm:px-6 bg-stone-900/50 border-t border-stone-800"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-amber-400">
              Contacto Directo
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Consultá por tu Evento
            </h2>
            <p className="text-sm text-stone-400">
              Completá los datos y te respondemos por WhatsApp a la brevedad.
            </p>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="bg-stone-950 rounded-3xl p-6 sm:p-8 border border-stone-800 shadow-2xl space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-extrabold text-stone-300 block mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={contactForm.fullName}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, fullName: e.target.value })
                  }
                  placeholder="Tu nombre"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-stone-300 block mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={contactForm.phone}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, phone: e.target.value })
                  }
                  placeholder="Ej. 351 513 1797"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-extrabold text-stone-300 block mb-1">
                  Fecha Estimada del Evento
                </label>
                <input
                  type="text"
                  value={contactForm.eventDate}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, eventDate: e.target.value })
                  }
                  placeholder="Ej. 20 de Diciembre"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-stone-300 block mb-1">
                  Cantidad de Invitados
                </label>
                <input
                  type="text"
                  value={contactForm.guests}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, guests: e.target.value })
                  }
                  placeholder="Ej. 30 personas"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold text-stone-300 block mb-1">
                Contanos qué necesitás *
              </label>
              <textarea
                rows={3}
                required
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm({ ...contactForm, message: e.target.value })
                }
                placeholder="Ej. Quisiera consultar por una pata flambeada, bandejeo y postres para un cumpleaños..."
                className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={sendingContact}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{sendingContact ? 'Enviando...' : 'Enviar Consulta por WhatsApp'}</span>
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black text-stone-400 py-10 px-4 sm:px-6 border-t border-amber-500/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <JylLogo compact darkBg />
          <p className="text-xs text-center sm:text-right">
            JYL CATERING &amp; EVENTOS © {new Date().getFullYear()} • Sabores que hacen momentos • WhatsApp: {DISPLAY_PHONE}
          </p>
        </div>
      </footer>

      {/* WIDGET FLOTANTE DE WHATSAPP */}
      <FloatingWhatsAppWidget />

      {/* MODAL AMPLIAR FOTO DEL MOSAICO */}
      <ImageLightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
      />

      {/* NOTIFICACIÓN FLOTANTE */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-stone-900 text-white text-xs sm:text-sm font-bold shadow-2xl border border-amber-500/40 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}