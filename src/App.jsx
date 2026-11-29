import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Search,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
  Truck,
  ChefHat,
  ClipboardCheck,
  Settings,
  X,
  MessageCircle,
  Calendar,
  Building2,
  PartyPopper,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff,
  MapPin,
  Phone,
  User,
  FileText,
  Star,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  RotateCcw,
  Store,
  Briefcase,
  GraduationCap,
  LocateFixed,
  Ticket,
  History,
  AlertTriangle,
  Megaphone,
} from 'lucide-react';

const DEFAULT_FIREBASE_URL = 'https://arte-y-pizza-default-rtdb.firebaseio.com';
const WHATSAPP_TIENDA = '50495800389';
const TELEFONO_VISIBLE = '+504 9580-0389';
const LS_ORDERS_KEY = 'arte_y_pizza_pedidos_online_v2';
const LS_MY_IDS_KEY = 'arte_y_pizza_mis_pedidos_ids';
const LS_CATALOGO_KEY = 'arte_y_pizza_catalogo_v3';
const LS_FB_KEY = 'arte_y_pizza_firebase_url';
const CHANNEL_NAME = 'arte_y_pizza_sync_v3';
const LS_HIDDEN_IDS_KEY = 'arte_y_pizza_hidden_orders_v4';
const LS_CUSTOMER_KEY = 'arte_y_pizza_cliente_guardado_v4';
const LS_CONFIG_TIENDA_KEY = 'arte_y_pizza_config_tienda_v4';
const LS_CUPONES_KEY = 'arte_y_pizza_cupones_v4';

const DEFAULT_CONFIG_TIENDA = {
  estadoTienda: 'abierto', // 'abierto' | 'alta_demanda' | 'cerrado'
  tiempoEstimado: '25–35 min',
  horarioTexto: 'Lun–Dom 10:00 AM – 9:00 PM',
  bannerActivo: false,
  bannerTexto: '',
  tarifaEnvio: 50,
  envioGratisDesde: 500,
};

const EXTRAS_PIZZA = [
  { id: 'ext_queso', nombre: 'Queso mozzarella extra', precio: 35 },
  { id: 'ext_pepp', nombre: 'Pepperoni extra', precio: 40 },
  { id: 'ext_borde', nombre: 'Borde relleno de queso', precio: 45 },
];

const FORMAS_PIZZA = [
  { id: 'clasica', nombre: 'Clásica redonda', precio: 0 },
  { id: 'corazon', nombre: 'Forma de Corazón (Arte)', precio: 25 },
  { id: 'estrella', nombre: 'Forma de Estrella (Arte)', precio: 25 },
];

const PREFERENCIAS_RAPIDAS = ['Sin cebolla', 'Sin chile dulce', 'Extra dorada', 'Masa delgada'];

const DEFAULT_CATALOGO = [
  {
    id: 'combo_duo',
    nombre: '2 Pizzas Personales (8")',
    descripcion: 'Dos pizzas artesanales de 8" recién horneadas con masa artesanal. Ideales para compartir.',
    categoria: 'Promos',
    imagen: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 142,
    masVendido: true,
    descuentoPct: 25,
    disponible: true,
    oculto: false,
    esCombo: true,
    precios: { Único: 310 },
    especialidades: [
      'Pepperoni y Margarita',
      'Doble Pepperoni',
      'Jamón y Pollo con Hongos',
      'Especial Saludable y Margarita',
    ],
  },
  {
    id: 'combo_familiar',
    nombre: 'Combo Familiar Arte y Pizza',
    descripcion: '1 Pizza Familiar (12") + 1 Pizza Personal (8") recién horneadas. Ideal para compartir en familia.',
    categoria: 'Combos',
    imagen: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 96,
    masVendido: true,
    descuentoPct: 20,
    disponible: true,
    oculto: false,
    esCombo: true,
    precios: { Único: 450 },
    especialidades: [
      'Suprema (12") + Margarita (8")',
      'Pepperoni (12") + Cuatro Quesos (8")',
      'Pollo y Hongos (12") + Pepperoni (8")',
    ],
  },
  {
    id: 'pepperoni',
    nombre: 'Pepperoni de la Casa',
    descripcion: 'Generosa capa de pepperoni dorado sobre mozzarella fundida, salsa natural y borde crujiente.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 215,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 165, '10"': 235, '12"': 315 },
  },
  {
    id: 'margarita',
    nombre: 'Margarita Artesanal',
    descripcion: 'Masa artesanal, salsa de tomate natural, mozzarella fresca y hojas de albahaca.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 88,
    masVendido: false,
    descuentoPct: 15,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 145, '10"': 210, '12"': 285 },
  },
  {
    id: 'suprema',
    nombre: 'Suprema Arte y Pizza',
    descripcion: 'Pepperoni, jamón, carne sazonada, chile dulce, cebolla y hongos frescos sobre mozzarella.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 134,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 185, '10"': 265, '12"': 350 },
  },
  {
    id: 'pollo_hongos',
    nombre: 'Pollo y Hongos',
    descripcion: 'Pechuga de pollo horneada, hongos laminados, queso mozzarella y un toque de orégano.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 64,
    masVendido: false,
    descuentoPct: 10,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 175, '10"': 250, '12"': 330 },
  },
  {
    id: 'cuatro_quesos',
    nombre: 'Cuatro Quesos',
    descripcion: 'Mezcla cremosa de mozzarella, parmesano, provolone y queso cheddar suave.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=640&q=80',
    rating: 4.6,
    resenas: 53,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 170, '10"': 245, '12"': 325 },
  },
  {
    id: 'saludable',
    nombre: 'Especial Saludable',
    descripcion: 'Receta ligera baja en grasa y sal con vegetales frescos y mozzarella seleccionada.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 71,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 155, '10"': 220, '12"': 295 },
  },
];

const CATEGORIAS = ['Todas', 'Promos', 'Combos', 'Pizzas clásicas', 'Especiales'];

const TIPOS_GRANDE = [
  {
    id: 'Centro educativo',
    canal: 'Centro educativo crédito',
    titulo: 'Centros educativos',
    desc: 'Escuelas, colegios y universidades: raciones saludables empacadas individualmente pieza por pieza.',
    precioUnidad: 145,
    unidad: 'porciones/cajas',
    icon: GraduationCap,
  },
  {
    id: 'Empresa',
    canal: 'Empresa',
    titulo: 'Empresas y oficinas',
    desc: 'Almuerzos corporativos, capacitaciones y reuniones con facturación con RTN y entrega puntual.',
    precioUnidad: 225,
    unidad: 'pizzas estimadas',
    icon: Briefcase,
  },
  {
    id: 'Evento en vivo',
    canal: 'Evento en vivo',
    titulo: 'Eventos en vivo',
    desc: 'Preparamos pizzas recién horneadas frente a tus invitados en bodas, cumpleaños y celebraciones.',
    precioUnidad: 240,
    unidad: 'pizzas estimadas',
    icon: PartyPopper,
  },
  {
    id: 'Mayorista',
    canal: 'Mayorista',
    titulo: 'Mayoristas y puntos de venta',
    desc: 'Lotes de pizzas precocinadas y congeladas (programación con 3 días de anticipación).',
    precioUnidad: 455,
    unidad: 'cajas',
    icon: Building2,
  },
];

function cleanDbUrl(url) {
  if (!url) return '';
  return url.trim().replace(/\/+$/, '');
}

function formatL(num) {
  const n = Number(num || 0);
  const hasDecimals = Math.abs(n - Math.round(n)) > 0.001;
  return `L ${n.toLocaleString('es-HN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatL2(num) {
  return `L ${Number(num || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function precioConDescuento(precioBase, descuentoPct) {
  const pct = Math.min(80, Math.max(0, Number(descuentoPct) || 0));
  if (!pct) return Number(precioBase || 0);
  return Math.round(Number(precioBase || 0) * (1 - pct / 100));
}

function precioBaseMinimo(item) {
  const vals = Object.values(item.precios || {}).map(Number).filter((v) => v > 0);
  return vals.length ? Math.min(...vals) : 0;
}

function getStepIndex(estado) {
  switch (estado) {
    case 'por_revisar':
      return 1;
    case 'en_cocina':
      return 2;
    case 'listo':
    case 'en_camino':
      return 3;
    case 'entregado':
      return 4;
    default:
      return 0;
  }
}

function formatHnLocal(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('504') && d.length > 8) d = d.slice(3);
  d = d.slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return d;
}

function hnDigitsCount(raw) {
  return String(raw || '').replace(/\D/g, '').length;
}

function toFullHnPhone(localFormatted) {
  const f = formatHnLocal(localFormatted);
  return f ? `+504 ${f}` : '';
}

function fieldClass(hasError, extra = '') {
  return `${
    hasError
      ? 'bg-red-50/90 border-red-400 ring-2 ring-red-200 focus:border-red-500'
      : 'bg-white border-gray-300 focus:border-[#1B4332]'
  } border focus:outline-none transition ${extra}`;
}

function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        className={`bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-3 ${className}`}
      >
        <img
          src="/logo-arte-y-pizza.jpg"
          alt="Arte y Pizza"
          className="w-14 h-14 object-contain rounded-full bg-white p-1 shadow-sm"
        />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export default function App() {
  const [view, setView] = useState('menu');
  const [catalogo, setCatalogo] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_CATALOGO_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return DEFAULT_CATALOGO;
  });

  const popularScrollRef = useRef(null);
  const promosScrollRef = useRef(null);

  const scrollCarousel = (ref, dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('todos');
  const [activeCategory, setActiveCategory] = useState('Todas');

  // Live store config & coupons synced from App 2 via Firebase
  const [configTienda, setConfigTienda] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(LS_CONFIG_TIENDA_KEY) || 'null');
      return s && typeof s === 'object' ? { ...DEFAULT_CONFIG_TIENDA, ...s } : { ...DEFAULT_CONFIG_TIENDA };
    } catch {
      return { ...DEFAULT_CONFIG_TIENDA };
    }
  });
  const [cuponesRemotos, setCuponesRemotos] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(LS_CUPONES_KEY) || '[]');
      return Array.isArray(s) ? s : [];
    } catch {
      return [];
    }
  });

  // Saved customer memory
  const savedCustomer = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_CUSTOMER_KEY) || 'null') || {};
    } catch {
      return {};
    }
  }, []);

  // Detail modal customization states
  const [detailItem, setDetailItem] = useState(null);
  const [detailOption, setDetailOption] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [detailNota, setDetailNota] = useState('');
  const [detailMitadActivo, setDetailMitadActivo] = useState(false);
  const [detailSegundaMitadId, setDetailSegundaMitadId] = useState('');
  const [detailExtras, setDetailExtras] = useState([]);
  const [detailForma, setDetailForma] = useState('clasica');
  const [detailPrefs, setDetailPrefs] = useState([]);

  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [modalidadEntrega, setModalidadEntrega] = useState('domicilio');
  const [checkoutProgramado, setCheckoutProgramado] = useState(false);
  const [checkoutFechaProg, setCheckoutFechaProg] = useState('');
  const [checkoutHoraProg, setCheckoutHoraProg] = useState('12:00');
  const [cliente, setCliente] = useState(savedCustomer.cliente || '');
  const [telefono, setTelefono] = useState(formatHnLocal(savedCustomer.telefono || ''));
  const [direccion, setDireccion] = useState(savedCustomer.direccion || '');
  const [ubicacionMaps, setUbicacionMaps] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [rtn, setRtn] = useState(savedCustomer.rtn || '');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [notas, setNotas] = useState('');
  const [cuponInput, setCuponInput] = useState('');
  const [cuponAplicado, setCuponAplicado] = useState(null);
  const [cuponMsg, setCuponMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [tipoGrande, setTipoGrande] = useState('Centro educativo');
  const [grandeNombre, setGrandeNombre] = useState('');
  const [grandeContacto, setGrandeContacto] = useState('');
  const [grandeTelefono, setGrandeTelefono] = useState(formatHnLocal(savedCustomer.telefono || ''));
  const [grandeDireccion, setGrandeDireccion] = useState('');
  const [grandeFecha, setGrandeFecha] = useState('');
  const [grandeHora, setGrandeHora] = useState('10:00');
  const [grandeCantidad, setGrandeCantidad] = useState('40');
  const [grandeTamano, setGrandeTamano] = useState('10"');
  const [grandeTematica, setGrandeTematica] = useState('');
  const [grandeNotas, setGrandeNotas] = useState('');
  const [grandeError, setGrandeError] = useState('');
  const [grandeErrors, setGrandeErrors] = useState({});

  const [hiddenOrderIds, setHiddenOrderIds] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(LS_HIDDEN_IDS_KEY) || '[]');
      return Array.isArray(s) ? s : [];
    } catch {
      return [];
    }
  });
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState(null);

  const [surveyDraft, setSurveyDraft] = useState({});

  // Connected live to Firebase by default!
  const [fbUrl, setFbUrl] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromParam = cleanDbUrl(params.get('db') || '');
      if (fromParam) {
        localStorage.setItem(LS_FB_KEY, fromParam);
        return fromParam;
      }
      const saved = cleanDbUrl(localStorage.getItem(LS_FB_KEY) || '');
      return saved || DEFAULT_FIREBASE_URL;
    } catch {
      return DEFAULT_FIREBASE_URL;
    }
  });
  const [showConfig, setShowConfig] = useState(false);
  const [tempFbUrl, setTempFbUrl] = useState(fbUrl);
  const [syncOk, setSyncOk] = useState(false);

  const [myOrderIds, setMyOrderIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_MY_IDS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [allOnlineOrders, setAllOnlineOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmDeleteOrder) setConfirmDeleteOrder(null);
        else if (detailItem) setDetailItem(null);
        else if (showCheckout) setShowCheckout(false);
        else if (confirmedOrder) setConfirmedOrder(null);
        else if (showConfig) setShowConfig(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailItem, showCheckout, confirmedOrder, showConfig, confirmDeleteOrder]);

  const syncFromSource = useCallback(async () => {
    if (fbUrl) {
      try {
        const [resOrders, resCat, resTienda, resCupones] = await Promise.all([
          fetch(`${fbUrl}/pedidos_online.json`, { cache: 'no-store' }),
          fetch(`${fbUrl}/catalogo_menu_v3.json`, { cache: 'no-store' }),
          fetch(`${fbUrl}/config_tienda_v4.json`, { cache: 'no-store' }),
          fetch(`${fbUrl}/cupones_v4.json`, { cache: 'no-store' }),
        ]);

        if (resOrders.ok) {
          const data = await resOrders.json();
          const list = data ? Object.values(data).filter(Boolean) : [];
          list.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
          setAllOnlineOrders(list);
          try {
            localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(list));
          } catch {}
          setSyncOk(true);
        } else {
          setSyncOk(false);
        }

        if (resCat.ok) {
          const remoteCat = await resCat.json();
          if (Array.isArray(remoteCat) && remoteCat.length > 0) {
            const cleanedCat = remoteCat.map((item) => ({
              ...item,
              descripcion: String(item.descripcion || '')
                .replace(/con masa fermentada 48 h/gi, 'con masa artesanal')
                .replace(/Masa fermentada 48 horas/gi, 'Masa artesanal')
                .replace(/\s*\+\s*bebida familiar de 2 litros/gi, ''),
            }));
            setCatalogo(cleanedCat);
            try {
              localStorage.setItem(LS_CATALOGO_KEY, JSON.stringify(cleanedCat));
            } catch {}
          }
        }

        if (resTienda && resTienda.ok) {
          const remoteTienda = await resTienda.json();
          if (remoteTienda && typeof remoteTienda === 'object') {
            const merged = { ...DEFAULT_CONFIG_TIENDA, ...remoteTienda };
            setConfigTienda(merged);
            try {
              localStorage.setItem(LS_CONFIG_TIENDA_KEY, JSON.stringify(merged));
            } catch {}
          }
        }

        if (resCupones && resCupones.ok) {
          const remoteCup = await resCupones.json();
          const listCup = Array.isArray(remoteCup)
            ? remoteCup.filter(Boolean)
            : remoteCup && typeof remoteCup === 'object'
            ? Object.values(remoteCup).filter(Boolean)
            : [];
          setCuponesRemotos(listCup);
          try {
            localStorage.setItem(LS_CUPONES_KEY, JSON.stringify(listCup));
          } catch {}
        }
      } catch {
        setSyncOk(false);
      }
    } else {
      try {
        const localOrders = JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || '[]');
        if (Array.isArray(localOrders)) setAllOnlineOrders(localOrders);
        const localCat = JSON.parse(localStorage.getItem(LS_CATALOGO_KEY) || 'null');
        if (Array.isArray(localCat) && localCat.length > 0) setCatalogo(localCat);
      } catch {}
    }
  }, [fbUrl]);

  useEffect(() => {
    syncFromSource();
    const interval = setInterval(syncFromSource, 2500);

    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => syncFromSource();
    } catch {}

    const onStorage = (e) => {
      if (e.key === LS_ORDERS_KEY || e.key === LS_CATALOGO_KEY) syncFromSource();
    };
    window.addEventListener('storage', onStorage);

    return () => {
      clearInterval(interval);
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
    };
  }, [syncFromSource]);

  const visibleCatalogo = useMemo(
    () => catalogo.filter((i) => !i.oculto),
    [catalogo]
  );

  const pizzasIndividuales = useMemo(
    () => visibleCatalogo.filter((i) => !i.esCombo && i.disponible !== false),
    [visibleCatalogo]
  );

  const myOrders = useMemo(
    () =>
      allOnlineOrders.filter(
        (o) => myOrderIds.includes(o.id) && !hiddenOrderIds.includes(o.id)
      ),
    [allOnlineOrders, myOrderIds, hiddenOrderIds]
  );

  const activeMyOrders = useMemo(
    () => myOrders.filter((o) => !['entregado', 'cancelado'].includes(o.estado)),
    [myOrders]
  );

  const historyMyOrders = useMemo(
    () => myOrders.filter((o) => ['entregado', 'cancelado'].includes(o.estado)),
    [myOrders]
  );

  const activeMyOrdersCount = activeMyOrders.length;

  const openProductDetail = (item) => {
    if (item.disponible === false) {
      showToast('Este producto está agotado temporalmente', 'warning');
      return;
    }
    setDetailItem(item);
    setDetailQty(1);
    setDetailNota('');
    setDetailMitadActivo(false);
    const otraPizza = pizzasIndividuales.find((p) => p.id !== item.id);
    setDetailSegundaMitadId(otraPizza ? otraPizza.id : '');
    setDetailExtras([]);
    setDetailForma('clasica');
    setDetailPrefs([]);
    if (item.esCombo) {
      setDetailOption((item.especialidades && item.especialidades[0]) || 'Único');
    } else {
      setDetailOption('10"');
    }
  };

  const detailPricing = useMemo(() => {
    if (!detailItem) return { original: 0, final: 0, extrasTotal: 0, formaExtra: 0 };
    const base1 = detailItem.esCombo
      ? Number(detailItem.precios?.Único || precioBaseMinimo(detailItem))
      : Number(detailItem.precios?.[detailOption] || precioBaseMinimo(detailItem));
    const final1 = precioConDescuento(base1, detailItem.descuentoPct);

    let basePizza = base1;
    let finalPizza = final1;
    const puedeMitad = !detailItem.esCombo && (detailOption === '10"' || detailOption === '12"');
    if (puedeMitad && detailMitadActivo && detailSegundaMitadId) {
      const p2 = pizzasIndividuales.find((p) => p.id === detailSegundaMitadId);
      if (p2) {
        const base2 = Number(p2.precios?.[detailOption] || precioBaseMinimo(p2));
        const final2 = precioConDescuento(base2, p2.descuentoPct);
        basePizza = Math.max(base1, base2);
        finalPizza = Math.max(final1, final2);
      }
    }

    const extrasTotal = !detailItem.esCombo
      ? detailExtras.reduce((acc, exId) => {
          const ex = EXTRAS_PIZZA.find((x) => x.id === exId);
          return acc + (ex ? ex.precio : 0);
        }, 0)
      : 0;

    const formaObj = !detailItem.esCombo
      ? FORMAS_PIZZA.find((f) => f.id === detailForma) || FORMAS_PIZZA[0]
      : FORMAS_PIZZA[0];
    const formaExtra = formaObj.precio || 0;

    return {
      original: basePizza + extrasTotal + formaExtra,
      final: finalPizza + extrasTotal + formaExtra,
      extrasTotal,
      formaExtra,
    };
  }, [detailItem, detailOption, detailMitadActivo, detailSegundaMitadId, detailExtras, detailForma, pizzasIndividuales]);

  const handleAddFromDetail = () => {
    if (!detailItem) return;
    const puedeMitad = !detailItem.esCombo && (detailOption === '10"' || detailOption === '12"');
    const p2 =
      puedeMitad && detailMitadActivo && detailSegundaMitadId
        ? pizzasIndividuales.find((p) => p.id === detailSegundaMitadId)
        : null;

    const nombreFinal = p2 ? `Mitad ${detailItem.nombre} / Mitad ${p2.nombre}` : detailItem.nombre;
    const extrasNombres = !detailItem.esCombo
      ? detailExtras
          .map((id) => EXTRAS_PIZZA.find((x) => x.id === id)?.nombre)
          .filter(Boolean)
      : [];
    const formaObj = !detailItem.esCombo
      ? FORMAS_PIZZA.find((f) => f.id === detailForma)
      : null;
    const formaTxt = formaObj && formaObj.id !== 'clasica' ? formaObj.nombre : '';

    const notaPartes = [
      formaTxt,
      extrasNombres.length ? `Extras: ${extrasNombres.join(', ')}` : '',
      detailPrefs.length ? detailPrefs.join(', ') : '',
      detailNota.trim(),
    ].filter(Boolean);
    const notaCompleta = notaPartes.join(' · ');

    const tamanoLabel = detailOption;
    const key = `${detailItem.id}__${tamanoLabel}__${p2 ? p2.id : 'full'}__${[...detailExtras].sort().join(',')}__${detailForma}__${[...detailPrefs].sort().join(',')}__${detailNota.trim()}`;

    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key ? { ...c, cantidad: c.cantidad + detailQty } : c
        );
      }
      return [
        ...prev,
        {
          key,
          itemId: detailItem.id,
          nombre: nombreFinal,
          tamano: tamanoLabel,
          precio: detailPricing.final,
          precioOriginal: detailPricing.original,
          cantidad: detailQty,
          nota: notaCompleta,
          imagen: detailItem.imagen,
        },
      ];
    });
    showToast(`Agregado: ${detailQty}x ${nombreFinal}`);
    setDetailItem(null);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, cantidad: c.cantidad + delta } : c))
        .filter((c) => c.cantidad > 0)
    );
  };

  const handlePedirDeNuevo = (order) => {
    let agotados = 0;
    const newItems = [];
    (order.items || []).forEach((it, idx) => {
      const baseName = String(it.nombre || '').replace(/^Mitad\s+/i, '').split('/')[0].trim();
      const found = visibleCatalogo.find(
        (c) => c.nombre === it.nombre || c.nombre === baseName
      );
      if (found && found.disponible === false) {
        agotados += 1;
        return;
      }
      newItems.push({
        key: `repeat_${Date.now()}_${idx}_${it.nombre}__${it.tamano}`,
        itemId: found?.id || `repeat_${idx}`,
        nombre: it.nombre,
        tamano: it.tamano,
        precio: Number(it.precio || 0),
        precioOriginal: Number(it.precio || 0),
        cantidad: Number(it.cantidad || 1),
        nota: it.nota || '',
        imagen: found?.imagen || '',
      });
    });

    if (newItems.length === 0) {
      showToast('Los productos de ese pedido no están disponibles en este momento', 'warning');
      return;
    }
    setCart(newItems);
    setView('menu');
    setShowCheckout(true);
    showToast(
      agotados > 0
        ? `Cargamos tu pedido (${agotados} producto(s) agotado(s) se omitieron)`
        : '¡Cargamos exactamente tu pedido anterior al carrito!'
    );
  };

  const handleOcultarPedidoHistorial = (orderId) => {
    const next = [...new Set([...hiddenOrderIds, orderId])];
    setHiddenOrderIds(next);
    try {
      localStorage.setItem(LS_HIDDEN_IDS_KEY, JSON.stringify(next));
    } catch {}
    setConfirmDeleteOrder(null);
    showToast('Pedido eliminado de tu historial');
  };

  const handleAplicarCupon = () => {
    const codeClean = cuponInput.trim().toUpperCase();
    if (!codeClean) {
      setCuponMsg('Escribe un código de cupón.');
      return;
    }
    const found = (cuponesRemotos || []).find(
      (c) => String(c.codigo || '').trim().toUpperCase() === codeClean && c.activo !== false
    );
    if (!found) {
      setCuponAplicado(null);
      setCuponMsg('Cupón no válido o vencido.');
      return;
    }
    setCuponAplicado(found);
    setCuponMsg(`¡Cupón ${found.codigo} aplicado (${found.descuentoPct}% OFF)!`);
    showToast(`Cupón ${found.codigo} aplicado (-${found.descuentoPct}%)`);
  };

  const handleUsarGPS = () => {
    if (!navigator.geolocation) {
      showToast('Tu navegador no soporta ubicación GPS', 'warning');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const link = `https://www.google.com/maps?q=${lat},${lng}`;
        setUbicacionMaps(link);
        if (!direccion.trim()) {
          setDireccion(`Ubicación GPS (${lat}, ${lng})`);
        }
        setFieldErrors((prev) => ({ ...prev, direccion: false }));
        setGpsLoading(false);
        showToast('Ubicación GPS adjuntada para el repartidor');
      },
      () => {
        setGpsLoading(false);
        showToast('No se pudo obtener el GPS. Escribe tu dirección manual.', 'warning');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const totalUnidades = useMemo(
    () => cart.reduce((acc, i) => acc + i.cantidad, 0),
    [cart]
  );
  const subtotalBruto = useMemo(
    () => cart.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
    [cart]
  );
  const descuentoCupon = useMemo(() => {
    if (!cuponAplicado) return 0;
    const pct = Math.min(80, Math.max(0, Number(cuponAplicado.descuentoPct || 0)));
    return +((subtotalBruto * pct) / 100).toFixed(2);
  }, [subtotalBruto, cuponAplicado]);

  const subtotal = useMemo(
    () => Math.max(0, +(subtotalBruto - descuentoCupon).toFixed(2)),
    [subtotalBruto, descuentoCupon]
  );
  const ahorroTotal = useMemo(
    () =>
      cart.reduce(
        (acc, i) => acc + Math.max(0, (i.precioOriginal || i.precio) - i.precio) * i.cantidad,
        0
      ) + descuentoCupon,
    [cart, descuentoCupon]
  );
  const costoEnvio = useMemo(() => {
    if (modalidadEntrega === 'recoger' || cart.length === 0) return 0;
    const tarifa = Math.max(0, Number(configTienda.tarifaEnvio || 0));
    const gratisDesde = Number(configTienda.envioGratisDesde || 0);
    if (gratisDesde > 0 && subtotalBruto >= gratisDesde) return 0;
    return tarifa;
  }, [modalidadEntrega, cart.length, configTienda, subtotalBruto]);

  const faltaEnvioGratis = useMemo(() => {
    const gratisDesde = Number(configTienda.envioGratisDesde || 0);
    if (modalidadEntrega === 'recoger' || !gratisDesde || Number(configTienda.tarifaEnvio || 0) <= 0)
      return 0;
    return Math.max(0, +(gratisDesde - subtotalBruto).toFixed(2));
  }, [modalidadEntrega, configTienda, subtotalBruto]);

  const isv = useMemo(() => +(subtotal * 0.15).toFixed(2), [subtotal]);
  const total = useMemo(() => +(subtotal + isv + costoEnvio).toFixed(2), [subtotal, isv, costoEnvio]);
  const tiendaCerrada = configTienda.estadoTienda === 'cerrado';

  const descuentosList = useMemo(
    () => visibleCatalogo.filter((i) => i.disponible !== false && Number(i.descuentoPct) > 0),
    [visibleCatalogo]
  );

  const masVendidosList = useMemo(
    () => visibleCatalogo.filter((i) => i.disponible !== false && i.masVendido),
    [visibleCatalogo]
  );

  const filteredCatalogo = useMemo(() => {
    let list = [...visibleCatalogo];
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.nombre.toLowerCase().includes(q) ||
          (i.descripcion || '').toLowerCase().includes(q) ||
          (i.categoria || '').toLowerCase().includes(q)
      );
    }
    if (activeCategory !== 'Todas') {
      list = list.filter((i) => i.categoria === activeCategory);
    }
    if (quickFilter === 'descuentos') {
      list = list.filter((i) => Number(i.descuentoPct) > 0);
    } else if (quickFilter === 'mas_vendidos') {
      list = list.filter((i) => i.masVendido);
    } else if (quickFilter === 'precio_bajo') {
      list.sort(
        (a, b) =>
          precioConDescuento(precioBaseMinimo(a), a.descuentoPct) -
          precioConDescuento(precioBaseMinimo(b), b.descuentoPct)
      );
    }
    return list;
  }, [visibleCatalogo, searchQuery, activeCategory, quickFilter]);

  const pushOrder = async (orderObj) => {
    let currentLocal = [];
    try {
      currentLocal = JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || '[]');
    } catch {}
    const updatedLocal = [orderObj, ...currentLocal.filter((o) => o.id !== orderObj.id)];
    try {
      localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(updatedLocal));
    } catch {}

    const nextIds = [orderObj.id, ...myOrderIds.filter((id) => id !== orderObj.id)];
    setMyOrderIds(nextIds);
    try {
      localStorage.setItem(LS_MY_IDS_KEY, JSON.stringify(nextIds));
    } catch {}

    setAllOnlineOrders(updatedLocal);

    try {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage({ type: 'nuevo_pedido', id: orderObj.id });
      bc.close();
    } catch {}

    if (fbUrl) {
      try {
        const res = await fetch(`${fbUrl}/pedidos_online/${orderObj.id}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderObj),
        });
        if (!res.ok) {
          setSyncOk(false);
          showToast('Guardado localmente (revisa conexión Firebase)', 'warning');
          return;
        }
        setSyncOk(true);
      } catch {
        setSyncOk(false);
      }
    }
  };

  const handleEnviarPedidoAhora = async (e) => {
    e.preventDefault();
    const esRecoger = modalidadEntrega === 'recoger';
    const debeProgramar = tiendaCerrada || checkoutProgramado;
    const errs = {};
    if (!cliente.trim()) errs.cliente = 'Ingresa tu nombre completo';
    if (hnDigitsCount(telefono) < 8) errs.telefono = 'Escribe los 8 dígitos de tu número';
    if (!esRecoger && !direccion.trim()) errs.direccion = 'Ingresa tu dirección o usa tu GPS';
    if (debeProgramar && !checkoutFechaProg) errs.fechaProg = 'Elige la fecha programada';

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setFormError('Revisa los campos resaltados en rojo antes de confirmar tu pedido.');
      return;
    }
    if (cart.length === 0) {
      setFormError('Agrega al menos una pizza a tu pedido.');
      return;
    }
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    const telFull = toFullHnPhone(telefono);
    try {
      localStorage.setItem(
        LS_CUSTOMER_KEY,
        JSON.stringify({
          cliente: cliente.trim(),
          telefono: formatHnLocal(telefono),
          direccion: direccion.trim(),
          rtn: rtn.trim(),
        })
      );
    } catch {}

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const notasItems = cart
      .filter((c) => c.nota)
      .map((c) => `${c.nombre}: ${c.nota}`)
      .join(' | ');
    const notaCupon = cuponAplicado
      ? `Cupón ${cuponAplicado.codigo} (-${cuponAplicado.descuentoPct}%)`
      : '';
    const notaCombinada = [notaCupon, notas.trim(), notasItems].filter(Boolean).join(' · ');

    const orderObj = {
      id,
      tipoSolicitud: 'normal',
      esProgramado: Boolean(debeProgramar),
      fechaProgramada: debeProgramar ? checkoutFechaProg : '',
      horaProgramada: debeProgramar ? checkoutHoraProg || '12:00' : '',
      modalidadEntrega,
      canal: 'Particular',
      cliente: cliente.trim(),
      telefono: telFull,
      direccion: esRecoger ? 'Recoger en local (Arte y Pizza)' : direccion.trim(),
      ubicacionMaps: !esRecoger ? ubicacionMaps : '',
      rtn: rtn.trim(),
      metodoPago,
      referenciaPago: metodoPago === 'Transferencia bancaria' ? referenciaPago.trim() : '',
      cuponCodigo: cuponAplicado ? cuponAplicado.codigo : '',
      descuentoCupon,
      costoEnvio,
      notas: notaCombinada,
      items: cart.map((i) => ({
        nombre: i.nombre,
        tamano: i.tamano,
        cantidad: i.cantidad,
        precio: i.precio,
        nota: i.nota || '',
      })),
      subtotal,
      isv,
      total,
      estado: 'por_revisar',
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      creadoEn: Date.now(),
    };

    await pushOrder(orderObj);

    // Increment coupon usage counter in Firebase if a coupon was used
    if (cuponAplicado && fbUrl) {
      try {
        const updatedCoupons = cuponesRemotos.map((c) =>
          c.id === cuponAplicado.id ? { ...c, usos: Number(c.usos || 0) + 1 } : c
        );
        setCuponesRemotos(updatedCoupons);
        await fetch(`${fbUrl}/cupones_v4.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedCoupons),
        });
      } catch {}
    }

    setSubmitting(false);
    setCart([]);
    setShowCheckout(false);
    setNotas('');
    setReferenciaPago('');
    setUbicacionMaps('');
    setCuponAplicado(null);
    setCuponInput('');
    setCuponMsg('');
    setCheckoutProgramado(false);
    setConfirmedOrder(orderObj);
  };

  const grandeConfig = useMemo(
    () => TIPOS_GRANDE.find((t) => t.id === tipoGrande) || TIPOS_GRANDE[0],
    [tipoGrande]
  );

  const estimadoGrande = useMemo(() => {
    const qty = Math.max(1, parseInt(grandeCantidad, 10) || 0);
    const sub = qty * grandeConfig.precioUnidad;
    const tax = +(sub * 0.15).toFixed(2);
    return { qty, sub, tax, total: +(sub + tax).toFixed(2) };
  }, [grandeCantidad, grandeConfig]);

  const handleEnviarPedidoGrande = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!grandeNombre.trim()) errs.nombre = 'Ingresa el nombre de la institución, empresa o cliente';
    if (hnDigitsCount(grandeTelefono) < 8) errs.telefono = 'Escribe los 8 dígitos del número';
    if (!grandeDireccion.trim()) errs.direccion = 'Ingresa la dirección o ciudad de entrega';
    if (!grandeFecha) errs.fecha = 'Selecciona la fecha de entrega';

    if (Object.keys(errs).length > 0) {
      setGrandeErrors(errs);
      setGrandeError('Revisa los campos resaltados en rojo para programar tu pedido.');
      return;
    }
    setGrandeErrors({});
    setGrandeError('');
    setSubmitting(true);

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const esEvento = tipoGrande === 'Evento en vivo';
    const notaCentro =
      tipoGrande === 'Centro educativo' ? 'Empaque individual pieza por pieza | ' : '';
    const notaTematica = esEvento && grandeTematica.trim() ? `Temática: ${grandeTematica.trim()} | ` : '';

    const orderObj = {
      id,
      tipoSolicitud: 'grande',
      esProgramado: true,
      modalidadEntrega: 'domicilio',
      canal: grandeConfig.canal,
      cliente: grandeNombre.trim(),
      contacto: grandeContacto.trim(),
      telefono: toFullHnPhone(grandeTelefono),
      direccion: grandeDireccion.trim(),
      fechaProgramada: grandeFecha,
      horaProgramada: grandeHora || '10:00',
      eventoTematica: esEvento ? grandeTematica.trim() : '',
      eventoAnticipoPagado: false,
      eventoAnticipoMonto: esEvento ? +(estimadoGrande.total * 0.5).toFixed(2) : 0,
      metodoPago:
        tipoGrande === 'Mayorista'
          ? 'Crédito (2-6 semanas)'
          : tipoGrande === 'Centro educativo'
          ? 'Crédito (1 semana)'
          : tipoGrande === 'Empresa'
          ? 'Transferencia bancaria'
          : 'Anticipo 50% + Saldo',
      notas: `${notaCentro}${notaTematica}${grandeNotas.trim()}${
        grandeContacto.trim() ? ` | Contacto: ${grandeContacto.trim()}` : ''
      } | Programado: ${grandeFecha} ${grandeHora || ''}`.trim(),
      items: [
        {
          nombre: `Pedido especial (${grandeConfig.titulo})`,
          tamano: grandeTamano,
          cantidad: estimadoGrande.qty,
          precio: grandeConfig.precioUnidad,
        },
      ],
      subtotal: estimadoGrande.sub,
      isv: estimadoGrande.tax,
      total: estimadoGrande.total,
      estado: 'por_revisar',
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      creadoEn: Date.now(),
    };

    await pushOrder(orderObj);
    setSubmitting(false);
    setGrandeNotas('');
    setGrandeTematica('');
    setConfirmedOrder(orderObj);
  };

  const handleEnviarEncuesta = async (order) => {
    const draft = surveyDraft[order.id] || {};
    const estrellas = draft.estrellas || 0;
    if (estrellas < 1) {
      showToast('Selecciona de 1 a 5 estrellas antes de enviar', 'warning');
      return;
    }
    const comentario = (draft.comentario || '').trim();
    const encuesta = {
      orderId: order.id,
      numeroInterno: order.numeroInterno || '',
      cliente: order.cliente,
      estrellas,
      comentario,
      fecha: new Date().toLocaleDateString('es-HN'),
      hora: new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      creadoEn: Date.now(),
    };

    const updated = allOnlineOrders.map((o) =>
      o.id === order.id ? { ...o, calificacion: estrellas, comentarioPosventa: comentario } : o
    );
    setAllOnlineOrders(updated);
    try {
      localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(updated));
    } catch {}

    if (fbUrl) {
      try {
        await Promise.all([
          fetch(`${fbUrl}/pedidos_online/${order.id}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ calificacion: estrellas, comentarioPosventa: comentario }),
          }),
          fetch(`${fbUrl}/encuestas_v3/${order.id}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(encuesta),
          }),
        ]);
      } catch {}
    }

    showToast('¡Gracias por tu calificación! Nos ayuda a mejorar.');
  };

  const saveConfig = () => {
    const cleaned = cleanDbUrl(tempFbUrl) || DEFAULT_FIREBASE_URL;
    setFbUrl(cleaned);
    try {
      localStorage.setItem(LS_FB_KEY, cleaned);
    } catch {}
    setShowConfig(false);
    showToast('Conexión en vivo actualizada');
  };

  const buildWhatsappUrl = (order) => {
    const detalle = (order.items || [])
      .map((i) => `• ${i.cantidad}x ${i.nombre} (${i.tamano})`)
      .join('\n');
    const entregaTxt =
      order.modalidadEntrega === 'recoger'
        ? 'Recoger en local'
        : `Entrega: ${order.direccion}`;
    const msg = `Hola Arte y Pizza 🍕\nAcabo de enviar mi pedido *${order.id}*:\n${detalle}\nTotal: *${formatL2(
      order.total
    )}*\nNombre: ${order.cliente}\n${entregaTxt}\nPago: ${order.metodoPago}${
      order.referenciaPago ? ` (Ref: ${order.referenciaPago})` : ''
    }\n\nEnvío mi confirmación / comprobante por aquí.`;
    return `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(msg)}`;
  };

  const getCartCountForItem = (itemId) =>
    cart.filter((c) => c.itemId === itemId).reduce((a, b) => a + b.cantidad, 0);

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-28">
      {toast && (
        <div
          className={`fixed bottom-24 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'warning' ? 'bg-amber-600 text-white' : 'bg-[#1B4332] text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {view !== 'menu' ? (
              <button
                onClick={() => setView('menu')}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center shrink-0"
              >
                <ChevronLeft className="w-5 h-5 text-gray-800" />
              </button>
            ) : (
              <img
                src="/logo-arte-y-pizza.jpg"
                alt="Arte y Pizza"
                className="w-10 h-10 rounded-full object-contain border border-gray-200 bg-white p-0.5 shrink-0"
              />
            )}
            <div className="truncate">
              <h1 className="font-extrabold text-base text-gray-900 leading-tight truncate">
                Arte y Pizza
              </h1>
              <p className="text-[11px] text-gray-500 flex items-center gap-1.5 truncate">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    configTienda.estadoTienda === 'cerrado'
                      ? 'bg-red-500'
                      : configTienda.estadoTienda === 'alta_demanda'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                />
                <span>
                  {configTienda.estadoTienda === 'cerrado'
                    ? `Cerrado · ${configTienda.horarioTexto}`
                    : configTienda.estadoTienda === 'alta_demanda'
                    ? `Alta demanda · Entrega aprox. ${configTienda.tiempoEstimado}`
                    : `Abierto · Entrega aprox. ${configTienda.tiempoEstimado}`}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {view === 'menu' && (
              <button
                onClick={() => setShowSearch((s) => !s)}
                aria-label="Buscar en el menú"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  showSearch
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setView('mis_pedidos')}
              className={`relative px-3 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
                view === 'mis_pedidos'
                  ? 'bg-[#8B261D] text-white'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Mis pedidos</span>
              {activeMyOrdersCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-[#8B261D] text-white ring-2 ring-white">
                  {activeMyOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setTempFbUrl(fbUrl);
                setShowConfig(true);
              }}
              title="Estado de conexión en vivo"
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center relative"
            >
              <Settings className="w-4 h-4" />
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                  fbUrl && syncOk ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
        </div>

        {view === 'menu' && showSearch && (
          <div className="max-w-2xl mx-auto px-4 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar pizza, promo o combo..."
                className="w-full pl-10 pr-9 py-2.5 text-sm rounded-full bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {view === 'menu' && (
          <div className="max-w-2xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'descuentos', label: 'Descuentos' },
              { id: 'mas_vendidos', label: 'Más vendidos' },
              { id: 'precio_bajo', label: 'Precio más bajo primero' },
            ].map((pill) => {
              const active = quickFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  onClick={() => setQuickFilter(active ? 'todos' : pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition border ${
                    active
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-gray-100 text-gray-800 border-transparent hover:bg-gray-200'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
            <button
              onClick={() => setView('grandes')}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-[#8B261D]/10 text-[#8B261D] hover:bg-[#8B261D]/15 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Pedidos grandes
            </button>
          </div>
        )}

        {view === 'menu' && (
          <div className="max-w-2xl mx-auto px-4 flex items-center gap-5 overflow-x-auto no-scrollbar border-t border-gray-100">
            {CATEGORIAS.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-2.5 text-xs sm:text-sm whitespace-nowrap border-b-2 transition ${
                    active
                      ? 'border-gray-900 font-extrabold text-gray-900'
                      : 'border-transparent font-semibold text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-4">
        {configTienda.bannerActivo && configTienda.bannerTexto && view === 'menu' && (
          <div className="mb-3 rounded-2xl bg-[#1B4332] text-white px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow-sm">
            <Megaphone className="w-4 h-4 text-[#FDE047] shrink-0" />
            <span>{configTienda.bannerTexto}</span>
          </div>
        )}
        {tiendaCerrada && view === 'menu' && (
          <div className="mb-3 rounded-2xl bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block">Cocina cerrada en este momento ({configTienda.horarioTexto})</strong>
              Puedes armar tu pedido y enviarlo como <strong>pedido programado</strong> para la próxima apertura.
            </div>
          </div>
        )}
        {view === 'menu' && (
          <div className="space-y-6">
            {!searchQuery && activeCategory === 'Todas' && quickFilter === 'todos' && (
              <>
                <div className="rounded-2xl bg-[#F8F6F2] border border-stone-200 p-3.5 flex items-center gap-3.5">
                  <img
                    src="/logo-arte-y-pizza.jpg"
                    alt="Logo Arte y Pizza"
                    className="w-14 h-14 rounded-2xl object-contain bg-white p-1 border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gray-900">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        4.9
                      </span>
                      <span className="text-xs text-gray-500">
                        · Masa artesanal · Envío o recoger en local
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 italic">
                      "El secreto del arte está en tu paladar"
                    </p>
                  </div>
                </div>

                {masVendidosList.length > 0 && (
                  <section className="bg-[#EDEDED] rounded-3xl p-4 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-gray-900">
                        Encontramos lo que buscas
                      </h2>
                      <div className="hidden sm:flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => scrollCarousel(popularScrollRef, -1)}
                          aria-label="Anterior"
                          className="w-8 h-8 rounded-full bg-white hover:bg-gray-50 shadow-sm flex items-center justify-center text-gray-700"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollCarousel(popularScrollRef, 1)}
                          aria-label="Siguiente"
                          className="w-8 h-8 rounded-full bg-white hover:bg-gray-50 shadow-sm flex items-center justify-center text-gray-700"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={popularScrollRef}
                      className="flex gap-3 overflow-x-auto no-scrollbar pb-1 scroll-smooth"
                    >
                      {masVendidosList.map((item) => {
                        const basePrice = precioBaseMinimo(item);
                        const finalPrice = precioConDescuento(basePrice, item.descuentoPct);
                        const inCart = getCartCountForItem(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => openProductDetail(item)}
                            className="w-44 shrink-0 bg-white rounded-2xl overflow-hidden shadow-sm cursor-pointer active:scale-[0.99] transition"
                          >
                            <div className="relative h-36 bg-gray-100">
                              <ProductImage
                                src={item.imagen}
                                alt={item.nombre}
                                className="w-full h-full"
                              />
                              {Number(item.descuentoPct) > 0 && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[11px] font-extrabold shadow-sm">
                                  {item.descuentoPct}% OFF
                                </span>
                              )}
                              <button
                                type="button"
                                className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900 font-bold"
                              >
                                {inCart > 0 ? (
                                  <span className="text-xs font-extrabold text-[#8B261D]">
                                    {inCart}
                                  </span>
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <div className="p-3">
                              <div className="text-xs font-bold text-gray-900 line-clamp-2 min-h-[32px]">
                                {item.nombre}
                              </div>
                              <div className="mt-1.5 flex items-baseline gap-1.5">
                                <span className="text-sm font-extrabold text-gray-900">
                                  {formatL(finalPrice)}
                                </span>
                                {Number(item.descuentoPct) > 0 && (
                                  <span className="text-[11px] text-gray-400 line-through">
                                    {formatL(basePrice)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {descuentosList.length > 0 && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-extrabold text-gray-900">
                          Los mejores descuentos
                        </h2>
                        <Tag className="w-4 h-4 text-[#8B261D]" />
                      </div>
                      <div className="hidden sm:flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => scrollCarousel(promosScrollRef, -1)}
                          aria-label="Anterior"
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollCarousel(promosScrollRef, 1)}
                          aria-label="Siguiente"
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={promosScrollRef}
                      className="flex gap-3 overflow-x-auto no-scrollbar pb-1 scroll-smooth"
                    >
                      {descuentosList.map((item) => {
                        const basePrice = precioBaseMinimo(item);
                        const finalPrice = precioConDescuento(basePrice, item.descuentoPct);
                        const inCart = getCartCountForItem(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => openProductDetail(item)}
                            className="w-44 shrink-0 cursor-pointer active:scale-[0.99] transition"
                          >
                            <div className="relative h-36 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                              <ProductImage
                                src={item.imagen}
                                alt={item.nombre}
                                className="w-full h-full"
                              />
                              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[11px] font-extrabold shadow-sm">
                                {item.descuentoPct}% OFF
                              </span>
                              <button
                                type="button"
                                className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900"
                              >
                                {inCart > 0 ? (
                                  <span className="text-xs font-extrabold text-[#8B261D]">
                                    {inCart}
                                  </span>
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <div className="pt-2">
                              <div className="text-xs font-bold text-gray-900 line-clamp-1">
                                {item.nombre}
                              </div>
                              <div className="flex items-baseline gap-1.5 mt-0.5">
                                <span className="text-sm font-extrabold text-gray-900">
                                  {formatL(finalPrice)}
                                </span>
                                <span className="text-[11px] text-gray-400 line-through">
                                  {formatL(basePrice)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </>
            )}

            <section className="space-y-2">
              <h2 className="text-lg font-extrabold text-gray-900 pb-1">
                {activeCategory === 'Todas' ? 'Todo el menú' : activeCategory}
              </h2>

              {filteredCatalogo.length === 0 ? (
                <div className="py-10 text-center text-sm text-gray-500">
                  No encontramos productos con ese filtro.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredCatalogo.map((item) => {
                    const basePrice = precioBaseMinimo(item);
                    const finalPrice = precioConDescuento(basePrice, item.descuentoPct);
                    const inCart = getCartCountForItem(item.id);
                    const agotado = item.disponible === false;

                    return (
                      <div
                        key={item.id}
                        onClick={() => openProductDetail(item)}
                        className={`py-4 flex items-center justify-between gap-4 cursor-pointer transition ${
                          agotado ? 'opacity-55' : 'hover:bg-gray-50/70'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs text-gray-700 font-semibold">
                            <Star className="w-3.5 h-3.5 fill-gray-900 text-gray-900" />
                            <span>{item.rating || 4.8}</span>
                            <span className="text-gray-400 font-normal">
                              ({item.resenas || 45})
                            </span>
                            {item.masVendido && (
                              <span className="text-gray-900 font-bold">· Más vendido</span>
                            )}
                          </div>

                          <h3 className="font-extrabold text-sm sm:text-base text-gray-900 leading-snug">
                            {item.nombre}
                          </h3>

                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                            {item.descripcion}
                          </p>

                          <div className="pt-1 flex items-center flex-wrap gap-2">
                            {Number(item.descuentoPct) > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[10px] font-extrabold">
                                {item.descuentoPct}% DTO
                              </span>
                            )}
                            <span className="text-sm sm:text-base font-extrabold text-gray-900">
                              {!item.esCombo && (
                                <span className="text-[11px] font-normal text-gray-500 mr-1">
                                  Desde
                                </span>
                              )}
                              {formatL(finalPrice)}
                            </span>
                            {Number(item.descuentoPct) > 0 && (
                              <span className="text-xs text-gray-400 line-through">
                                {formatL(basePrice)}
                              </span>
                            )}
                            {agotado && (
                              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                                Agotado
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="relative w-28 h-28 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                          <ProductImage
                            src={item.imagen}
                            alt={item.nombre}
                            className="w-full h-full"
                          />
                          {!agotado && (
                            <button
                              type="button"
                              className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900"
                            >
                              {inCart > 0 ? (
                                <span className="text-xs font-extrabold text-[#8B261D]">
                                  {inCart}
                                </span>
                              ) : (
                                <Plus className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* VIEW 2: PEDIDOS GRANDES */}
        {view === 'grandes' && (
          <div className="space-y-4">
            <div className="bg-[#F8F6F2] border border-stone-200 rounded-2xl p-4">
              <h2 className="font-extrabold text-gray-900 text-base">
                Pedidos programados y grandes
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Para centros educativos, empresas, eventos en vivo y mayoristas. Elige fecha y hora
                para programarlo con anticipación.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
                {TIPOS_GRANDE.map((item) => {
                  const Icon = item.icon;
                  const active = tipoGrande === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTipoGrande(item.id)}
                      className={`text-left p-3.5 rounded-2xl border-2 transition ${
                        active
                          ? 'border-[#1B4332] bg-white shadow-sm'
                          : 'border-stone-200 bg-white/70 hover:border-stone-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                          active ? 'bg-[#1B4332] text-white' : 'bg-stone-100 text-gray-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="font-bold text-sm text-gray-900">{item.titulo}</div>
                      <p className="text-[11px] text-gray-500 mt-1 leading-snug">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleEnviarPedidoGrande}
              className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-bold text-gray-900 text-sm">
                  Solicitud — {grandeConfig.titulo}
                </h3>
                <span className="text-xs font-bold text-[#8B261D]">
                  Ref. {formatL(grandeConfig.precioUnidad)} / ud
                </span>
              </div>

              {grandeError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {grandeError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Institución, empresa o nombre *
                  </label>
                  <input
                    type="text"
                    value={grandeNombre}
                    onChange={(e) => {
                      setGrandeNombre(e.target.value);
                      setGrandeErrors((p) => ({ ...p, nombre: '' }));
                    }}
                    placeholder="Ej. Instituto Del Valle / Empresa XYZ"
                    className={`w-full px-3 py-2.5 text-sm rounded-xl ${fieldClass(grandeErrors.nombre)}`}
                  />
                  {grandeErrors.nombre && (
                    <span className="text-[11px] text-red-600 font-semibold mt-0.5 block">
                      {grandeErrors.nombre}
                    </span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Persona de contacto
                  </label>
                  <input
                    type="text"
                    value={grandeContacto}
                    onChange={(e) => setGrandeContacto(e.target.value)}
                    placeholder="Ej. Lic. Ana Morales"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Teléfono / WhatsApp (Honduras) *
                  </label>
                  <div
                    className={`flex items-center rounded-xl overflow-hidden ${fieldClass(
                      grandeErrors.telefono
                    )}`}
                  >
                    <span className="px-3 py-2.5 bg-stone-100 text-gray-700 text-xs font-extrabold border-r border-stone-200 select-none">
                      +504
                    </span>
                    <input
                      type="tel"
                      value={grandeTelefono}
                      onChange={(e) => {
                        setGrandeTelefono(formatHnLocal(e.target.value));
                        setGrandeErrors((p) => ({ ...p, telefono: '' }));
                      }}
                      placeholder="9580-0389"
                      className="w-full px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                    />
                  </div>
                  {grandeErrors.telefono && (
                    <span className="text-[11px] text-red-600 font-semibold mt-0.5 block">
                      {grandeErrors.telefono}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Fecha entrega *
                    </label>
                    <input
                      type="date"
                      value={grandeFecha}
                      onChange={(e) => {
                        setGrandeFecha(e.target.value);
                        setGrandeErrors((p) => ({ ...p, fecha: '' }));
                      }}
                      className={`w-full px-2.5 py-2.5 text-xs rounded-xl ${fieldClass(
                        grandeErrors.fecha
                      )}`}
                    />
                    {grandeErrors.fecha && (
                      <span className="text-[10px] text-red-600 font-semibold mt-0.5 block">
                        Requerida
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Hora aprox.
                    </label>
                    <input
                      type="time"
                      value={grandeHora}
                      onChange={(e) => setGrandeHora(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs rounded-xl border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Dirección o ciudad de entrega *
                </label>
                <input
                  type="text"
                  value={grandeDireccion}
                  onChange={(e) => {
                    setGrandeDireccion(e.target.value);
                    setGrandeErrors((p) => ({ ...p, direccion: '' }));
                  }}
                  placeholder="Colonia, referencia o ciudad"
                  className={`w-full px-3 py-2.5 text-sm rounded-xl ${fieldClass(
                    grandeErrors.direccion
                  )}`}
                />
                {grandeErrors.direccion && (
                  <span className="text-[11px] text-red-600 font-semibold mt-0.5 block">
                    {grandeErrors.direccion}
                  </span>
                )}
              </div>

              {tipoGrande === 'Evento en vivo' && (
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-1.5">
                  <label className="block text-xs font-bold text-purple-900">
                    Temática o colores del evento (Show Cooking)
                  </label>
                  <input
                    type="text"
                    value={grandeTematica}
                    onChange={(e) => setGrandeTematica(e.target.value)}
                    placeholder="Ej. Cumpleaños Dorado y Verde / Boda Vintage"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-purple-300 bg-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Cantidad ({grandeConfig.unidad})
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={grandeCantidad}
                    onChange={(e) => setGrandeCantidad(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tamaño preferido
                  </label>
                  <select
                    value={grandeTamano}
                    onChange={(e) => setGrandeTamano(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300 bg-white"
                  >
                    <option value='8"'>8" Personal</option>
                    <option value='10"'>10" Mediana</option>
                    <option value='12"'>12" Familiar</option>
                    <option value='Surtido (8"/10"/12")'>Surtido (8", 10" y 12")</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Detalles especiales (sabores, empaque, temática)
                </label>
                <textarea
                  rows="2"
                  value={grandeNotas}
                  onChange={(e) => setGrandeNotas(e.target.value)}
                  placeholder="Ej. Mitad pepperoni, mitad saludable; factura con RTN."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 flex items-center justify-between">
                <div className="text-xs text-gray-600">
                  <div>Subtotal estimado: {formatL2(estimadoGrande.sub)}</div>
                  <div>ISV (15%): {formatL2(estimadoGrande.tax)}</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-gray-500 block">Total estimado</span>
                  <span className="text-lg font-extrabold text-[#1B4332]">
                    {formatL2(estimadoGrande.total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
              >
                <Calendar className="w-4 h-4" />
                {submitting ? 'Enviando...' : 'Programar pedido grande'}
              </button>
            </form>
          </div>
        )}

        {/* VIEW 3: MIS PEDIDOS */}
        {view === 'mis_pedidos' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-arte-y-pizza.jpg"
                  alt="Arte y Pizza"
                  className="w-10 h-10 rounded-full object-contain border border-gray-200 p-0.5 bg-white"
                />
                <div>
                  <h2 className="font-extrabold text-gray-900 text-base">Mis pedidos e historial</h2>
                  <p className="text-xs text-gray-500">Contacto: {TELEFONO_VISIBLE}</p>
                </div>
              </div>
              <button
                onClick={syncFromSource}
                className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualizar
              </button>
            </div>

            {myOrders.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 text-center">
                <img
                  src="/logo-arte-y-pizza.jpg"
                  alt="Arte y Pizza"
                  className="w-16 h-16 rounded-full object-contain mx-auto mb-3 bg-white p-1 border border-gray-200"
                />
                <h3 className="font-extrabold text-gray-900">Aún no tienes pedidos</h3>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  Elige tu pizza favorita, personalízala y sigue en vivo cada paso desde el horno hasta tu puerta.
                </p>
                <button
                  onClick={() => setView('menu')}
                  className="px-5 py-2.5 rounded-full bg-[#8B261D] text-white text-xs font-bold"
                >
                  Ver el menú
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* SECTION A: ACTIVE ORDERS */}
                {activeMyOrders.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1B4332] flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      Pedidos en curso ({activeMyOrders.length})
                    </h3>
                    {activeMyOrders.map((order) => {
                      const stepIdx = getStepIndex(order.estado);
                      const isCorrection = order.estado === 'correccion';
                      const esRecoger = order.modalidadEntrega === 'recoger';
                      const pasos = [
                        { key: 'recibido', label: 'Recibido', icon: ShoppingBag },
                        { key: 'por_revisar', label: 'En revisión', icon: ClipboardCheck },
                        { key: 'en_cocina', label: 'En cocina', icon: ChefHat },
                        {
                          key: 'en_camino',
                          label: esRecoger ? 'Listo recoger' : 'En camino',
                          icon: esRecoger ? Store : Truck,
                        },
                        { key: 'entregado', label: 'Entregado', icon: CheckCircle2 },
                      ];

                      return (
                        <div
                          key={order.id}
                          className="bg-white border-2 border-[#1B4332]/30 rounded-3xl p-5 shadow-sm space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-100 pb-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-base text-gray-900">
                                  Pedido {order.id}
                                </span>
                                {order.numeroInterno && (
                                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                                    Orden #{order.numeroInterno}
                                  </span>
                                )}
                                {order.esProgramado && (
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800">
                                    Programado {order.fechaProgramada} {order.horaProgramada || ''}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {order.fecha} · {order.hora} ·{' '}
                                {esRecoger ? 'Recoger en local' : order.canal}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold text-base text-[#1B4332]">
                                {formatL2(order.total)}
                              </span>
                              <p className="text-[11px] text-gray-500">{order.metodoPago}</p>
                            </div>
                          </div>

                          {isCorrection ? (
                            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold block">Necesitamos confirmar un dato</span>
                                Nuestro equipo de ventas te escribió para confirmar un detalle o comprobante de pago antes de pasar tu pedido a cocina.
                              </div>
                            </div>
                          ) : (
                            <div className="py-1">
                              <div className="grid grid-cols-5 gap-1">
                                {pasos.map((paso, idx) => {
                                  const Icon = paso.icon;
                                  const done = idx <= stepIdx;
                                  const current = idx === stepIdx;
                                  return (
                                    <div key={paso.key} className="flex flex-col items-center text-center">
                                      <div
                                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border-2 transition ${
                                          done
                                            ? 'bg-[#1B4332] border-[#1B4332] text-white'
                                            : 'bg-gray-50 border-gray-200 text-gray-400'
                                        } ${current ? 'ring-4 ring-emerald-100' : ''}`}
                                      >
                                        <Icon className="w-4 h-4" />
                                      </div>
                                      <span
                                        className={`mt-1.5 text-[10px] sm:text-xs leading-tight ${
                                          done ? 'font-bold text-[#1B4332]' : 'text-gray-400'
                                        }`}
                                      >
                                        {paso.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                              {order.motorista && order.estado === 'en_camino' && !esRecoger && (
                                <p className="mt-3 text-center text-xs font-bold text-[#1B4332] bg-emerald-50 py-2 px-3 rounded-xl">
                                  Tu repartidor asignado es: {order.motorista}
                                </p>
                              )}
                              {esRecoger && order.estado === 'listo' && (
                                <p className="mt-3 text-center text-xs font-bold text-[#1B4332] bg-emerald-50 py-2 px-3 rounded-xl">
                                  ¡Tu pedido está listo! Ya puedes pasar a recogerlo en el local.
                                </p>
                              )}
                            </div>
                          )}

                          <div className="bg-gray-50 rounded-2xl p-3.5 space-y-1.5 text-xs text-gray-700">
                            {(order.items || []).map((it, i) => (
                              <div key={i} className="flex justify-between gap-2">
                                <div>
                                  <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                                  {it.nota && (
                                    <span className="block text-[10px] text-gray-500">{it.nota}</span>
                                  )}
                                </div>
                                <span className="font-semibold shrink-0">{formatL2(it.precio * it.cantidad)}</span>
                              </div>
                            ))}
                            <div className="pt-1.5 mt-1.5 border-t border-gray-200 flex justify-between text-[11px] text-gray-500">
                              <span>
                                {esRecoger ? 'Modalidad: Recoger en local' : `Entrega: ${order.direccion}`}
                              </span>
                              <span>Incluye 15% ISV</span>
                            </div>
                          </div>

                          <a
                            href={buildWhatsappUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <MessageCircle className="w-4 h-4" />
                            WhatsApp ({TELEFONO_VISIBLE})
                          </a>
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* SECTION B: DELIVERED / PAST ORDERS HISTORY */}
                {historyMyOrders.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                      <History className="w-4 h-4" />
                      Historial de pedidos anteriores ({historyMyOrders.length})
                    </h3>
                    {historyMyOrders.map((order) => {
                      const isCancelled = order.estado === 'cancelado';
                      const esRecoger = order.modalidadEntrega === 'recoger';
                      const draft = surveyDraft[order.id] || { estrellas: 0, comentario: '' };

                      return (
                        <div
                          key={order.id}
                          className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-100 pb-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-base text-gray-900">
                                  Pedido {order.id}
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                    isCancelled
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {isCancelled ? 'Cancelado' : 'Entregado'}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {order.fecha} · {order.hora} ·{' '}
                                {esRecoger ? 'Recoger en local' : order.canal}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold text-base text-[#1B4332]">
                                {formatL2(order.total)}
                              </span>
                              <p className="text-[11px] text-gray-500">{order.metodoPago}</p>
                            </div>
                          </div>

                          {isCancelled && (
                            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs">
                              <strong>Motivo:</strong>{' '}
                              {order.motivoCancelacion || 'Pedido cancelado.'}
                            </div>
                          )}

                          <div className="bg-gray-50 rounded-2xl p-3.5 space-y-1.5 text-xs text-gray-700">
                            {(order.items || []).map((it, i) => (
                              <div key={i} className="flex justify-between gap-2">
                                <div>
                                  <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                                  {it.nota && (
                                    <span className="block text-[10px] text-gray-500">{it.nota}</span>
                                  )}
                                </div>
                                <span className="font-semibold shrink-0">
                                  {formatL2(it.precio * it.cantidad)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {order.estado === 'entregado' && (
                            <div className="p-4 rounded-2xl bg-[#F8F6F2] border border-stone-200 space-y-2.5">
                              {order.calificacion ? (
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="text-xs font-bold text-[#1B4332] block">
                                      ¡Gracias por calificarnos!
                                    </span>
                                    {order.comentarioPosventa && (
                                      <span className="text-xs text-gray-600 italic">
                                        "{order.comentarioPosventa}"
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <Star
                                        key={n}
                                        className={`w-4 h-4 ${
                                          n <= order.calificacion
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="text-xs font-extrabold text-gray-900">
                                    ¿Llegó caliente y a tiempo? Califica tu pedido:
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <button
                                        key={n}
                                        type="button"
                                        onClick={() =>
                                          setSurveyDraft((prev) => ({
                                            ...prev,
                                            [order.id]: { ...draft, estrellas: n },
                                          }))
                                        }
                                        className="p-1"
                                      >
                                        <Star
                                          className={`w-6 h-6 transition ${
                                            n <= (draft.estrellas || 0)
                                              ? 'fill-amber-400 text-amber-400 scale-110'
                                              : 'text-gray-300 hover:text-amber-300'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={draft.comentario || ''}
                                      onChange={(e) =>
                                        setSurveyDraft((prev) => ({
                                          ...prev,
                                          [order.id]: { ...draft, comentario: e.target.value },
                                        }))
                                      }
                                      placeholder="Comentario breve (opcional)"
                                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-300 bg-white"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleEnviarEncuesta(order)}
                                      className="px-3.5 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold shrink-0"
                                    >
                                      Enviar
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2">
                            {order.tipoSolicitud !== 'grande' && (
                              <button
                                type="button"
                                onClick={() => handlePedirDeNuevo(order)}
                                className="flex-1 py-2.5 px-4 rounded-full bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Volver a pedir
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOrder(order)}
                              className="py-2.5 px-4 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Eliminar
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {view === 'menu' && totalUnidades > 0 && !detailItem && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 shadow-2xl px-4 py-3">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => {
                setFormError('');
                setShowCheckout(true);
              }}
              className="w-full py-3.5 px-5 rounded-full bg-[#8B261D] hover:bg-[#731F17] text-white font-extrabold text-sm flex items-center justify-between shadow-lg transition"
            >
              <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-extrabold">
                {totalUnidades}
              </span>
              <span>Ver mi pedido</span>
              <span>{formatL2(total)}</span>
            </button>
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL SHEET (Backdrop click + Esc + X + Back) */}
      {detailItem && (
        <div
          onClick={() => setDetailItem(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="overflow-y-auto flex-1">
              <div className="relative h-60 bg-gray-100">
                <ProductImage
                  src={detailItem.imagen}
                  alt={detailItem.nombre}
                  className="w-full h-full"
                />
                <button
                  onClick={() => setDetailItem(null)}
                  aria-label="Volver"
                  className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900 hover:bg-gray-100"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setDetailItem(null)}
                  aria-label="Cerrar"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900 hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 py-3 text-white">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-white text-white" />
                    <span>{detailItem.rating || 4.8}</span>
                    <span className="font-normal text-white/80">({detailItem.resenas || 60})</span>
                    {detailItem.masVendido && <span>· Más vendido</span>}
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">{detailItem.nombre}</h2>
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    {detailItem.descripcion}
                  </p>
                </div>

                <div className="space-y-1">
                  {Number(detailItem.descuentoPct) > 0 && (
                    <span className="inline-block px-3 py-1 rounded-full bg-[#FDE047] text-gray-900 text-xs font-extrabold">
                      {detailItem.descuentoPct}% DTO
                    </span>
                  )}
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold text-gray-900">
                      {formatL(detailPricing.final)}
                    </span>
                    {Number(detailItem.descuentoPct) > 0 && (
                      <span className="text-sm text-gray-400 line-through">
                        {formatL(detailPricing.original)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">
                        {detailItem.esCombo ? 'Especialidad' : 'Tamaño'}
                      </h3>
                      <p className="text-xs text-gray-500">Elige 1 opción</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-bold">
                      Requerido
                    </span>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {detailItem.esCombo
                      ? (detailItem.especialidades || ['Clásica de la casa']).map((opt, idx) => {
                          const selected = detailOption === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setDetailOption(opt)}
                              className="w-full py-3.5 flex items-center justify-between text-left"
                            >
                              <div>
                                {idx === 0 && (
                                  <span className="text-[11px] font-bold text-[#8B261D] block">
                                    Más popular
                                  </span>
                                )}
                                <span className="text-sm font-semibold text-gray-900">{opt}</span>
                              </div>
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                  selected ? 'border-[#8B261D]' : 'border-gray-300'
                                }`}
                              >
                                {selected && (
                                  <div className="w-2.5 h-2.5 rounded-full bg-[#8B261D]" />
                                )}
                              </div>
                            </button>
                          );
                        })
                      : [
                          { key: '8"', label: '8" Personal (4 porciones)' },
                          { key: '10"', label: '10" Mediana (6 porciones)', popular: true },
                          { key: '12"', label: '12" Familiar (8 porciones)' },
                        ].map((sz) => {
                          const selected = detailOption === sz.key;
                          const raw = Number(detailItem.precios?.[sz.key] || 0);
                          const finalP = precioConDescuento(raw, detailItem.descuentoPct);
                          return (
                            <button
                              key={sz.key}
                              type="button"
                              onClick={() => setDetailOption(sz.key)}
                              className="w-full py-3.5 flex items-center justify-between text-left"
                            >
                              <div>
                                {sz.popular && (
                                  <span className="text-[11px] font-bold text-[#8B261D] block">
                                    Más popular
                                  </span>
                                )}
                                <span className="text-sm font-semibold text-gray-900 block">
                                  {sz.label}
                                </span>
                                <span className="text-xs font-bold text-gray-500">
                                  {formatL(finalP)}
                                  {Number(detailItem.descuentoPct) > 0 && (
                                    <span className="ml-1.5 line-through text-gray-400 font-normal">
                                      {formatL(raw)}
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                  selected ? 'border-[#8B261D]' : 'border-gray-300'
                                }`}
                              >
                                {selected && (
                                  <div className="w-2.5 h-2.5 rounded-full bg-[#8B261D]" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                  </div>
                </div>

                {!detailItem.esCombo && (detailOption === '10"' || detailOption === '12"') && pizzasIndividuales.length > 1 && (
                  <div className="pt-3 border-t border-gray-100 space-y-2.5">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <div>
                        <span className="text-sm font-extrabold text-gray-900 block">
                          ¿Hacerla Mitad y Mitad?
                        </span>
                        <span className="text-xs text-gray-500">
                          Combina 2 especialidades (se cobra el precio de la especialidad mayor)
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={detailMitadActivo}
                        onChange={(e) => setDetailMitadActivo(e.target.checked)}
                        className="w-5 h-5 accent-[#8B261D]"
                      />
                    </label>
                    {detailMitadActivo && (
                      <select
                        value={detailSegundaMitadId}
                        onChange={(e) => setDetailSegundaMitadId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white font-semibold"
                      >
                        {pizzasIndividuales
                          .filter((p) => p.id !== detailItem.id)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              Segunda mitad: {p.nombre} ({formatL(precioConDescuento(p.precios?.[detailOption] || 0, p.descuentoPct))})
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                )}

                {!detailItem.esCombo && (
                  <div className="pt-3 border-t border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wide">
                        Extras en tu pizza
                      </h3>
                      <span className="text-[11px] text-gray-500 font-semibold">Opcional</span>
                    </div>
                    <div className="space-y-1.5">
                      {EXTRAS_PIZZA.map((ex) => {
                        const checked = detailExtras.includes(ex.id);
                        return (
                          <label
                            key={ex.id}
                            className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                              checked
                                ? 'border-[#1B4332] bg-emerald-50/50 font-bold text-gray-900'
                                : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setDetailExtras((prev) =>
                                    prev.includes(ex.id)
                                      ? prev.filter((x) => x !== ex.id)
                                      : [...prev, ex.id]
                                  )
                                }
                                className="accent-[#1B4332]"
                              />
                              {ex.nombre}
                            </span>
                            <span className="font-extrabold text-[#1B4332]">+{formatL(ex.precio)}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!detailItem.esCombo && (
                  <div className="pt-3 border-t border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wide">
                        Forma Pizza Arte
                      </h3>
                      <span className="text-[11px] text-gray-500 font-semibold">Especial</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {FORMAS_PIZZA.map((f) => {
                        const sel = detailForma === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setDetailForma(f.id)}
                            className={`p-2 rounded-xl border text-center text-[11px] font-bold transition ${
                              sel
                                ? 'border-[#8B261D] bg-[#8B261D]/10 text-[#8B261D]'
                                : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span className="block leading-tight">{f.nombre.replace(' (Arte)', '')}</span>
                            <span className="text-[10px] font-extrabold opacity-80">
                              {f.precio > 0 ? `+${formatL(f.precio)}` : 'Incluida'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    Preferencias y notas para cocina (opcional)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PREFERENCIAS_RAPIDAS.map((pref) => {
                      const active = detailPrefs.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() =>
                            setDetailPrefs((prev) =>
                              prev.includes(pref)
                                ? prev.filter((x) => x !== pref)
                                : [...prev, pref]
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            active
                              ? 'bg-[#1B4332] text-white border-[#1B4332]'
                              : 'bg-gray-100 text-gray-700 border-transparent hover:bg-gray-200'
                          }`}
                        >
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={detailNota}
                    onChange={(e) => setDetailNota(e.target.value)}
                    placeholder="Otra indicación (Ej. Corte en cuadros...)"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 bg-white px-5 py-4 space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-base font-extrabold text-gray-900">Tu producto</span>
                <div className="text-right">
                  {Number(detailItem.descuentoPct) > 0 && (
                    <span className="text-xs text-gray-400 line-through block leading-none">
                      {formatL(detailPricing.original * detailQty)}
                    </span>
                  )}
                  <span className="text-xl font-extrabold text-gray-900">
                    {formatL(detailPricing.final * detailQty)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center justify-between bg-gray-100 rounded-full px-3 py-2.5 w-32 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="text-gray-700 hover:text-gray-900"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-extrabold text-sm text-gray-900">{detailQty}</span>
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => q + 1)}
                    className="text-gray-700 hover:text-gray-900"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddFromDetail}
                  className="flex-1 py-3 rounded-full bg-[#8B261D] hover:bg-[#731F17] text-white font-extrabold text-sm shadow-md transition"
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {showCheckout && (
        <div
          onClick={() => setShowCheckout(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Tu pedido en Arte y Pizza</h3>
                <p className="text-xs text-gray-500">
                  Llega directo a nuestra caja para validación rápida.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCart([]);
                      setShowCheckout(false);
                      showToast('Pedido vaciado');
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vaciar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleEnviarPedidoAhora} className="p-5 space-y-4">
              <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2.5">
                {cart.map((it) => (
                  <div key={it.key} className="flex items-center justify-between gap-2.5 text-xs">
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0">
                      <ProductImage src={it.imagen} alt={it.nombre} className="w-full h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-gray-900 truncate">{it.nombre}</div>
                      <div className="text-[11px] text-gray-500 truncate">
                        {it.tamano}
                        {it.nota ? ` · ${it.nota}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(it.key, -1)}
                          className="text-gray-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-gray-900 w-4 text-center">
                          {it.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(it.key, 1)}
                          className="text-gray-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-extrabold text-gray-900 w-14 text-right">
                        {formatL(it.precio * it.cantidad)}
                      </span>
                    </div>
                  </div>
                ))}

                {ahorroTotal > 0 && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold flex items-center justify-between">
                    <span>¡Ahorras con nuestras promociones!</span>
                    <span>-{formatL(ahorroTotal)}</span>
                  </div>
                )}

                {/* Coupon Box */}
                <div className="pt-2 mt-2 border-t border-gray-200 space-y-1.5">
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Ticket className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cuponInput}
                        onChange={(e) => setCuponInput(e.target.value.toUpperCase())}
                        placeholder="¿Tienes un código de cupón?"
                        className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-gray-300 bg-white uppercase font-semibold"
                      />
                    </div>
                    {cuponAplicado ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCuponAplicado(null);
                          setCuponInput('');
                          setCuponMsg('');
                        }}
                        className="px-3 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-bold"
                      >
                        Quitar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleAplicarCupon}
                        className="px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold"
                      >
                        Aplicar
                      </button>
                    )}
                  </div>
                  {cuponMsg && (
                    <div
                      className={`text-[11px] font-bold ${
                        cuponAplicado ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {cuponMsg}
                    </div>
                  )}
                </div>

                {faltaEnvioGratis > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
                    Agrega <strong>{formatL2(faltaEnvioGratis)}</strong> más para obtener{' '}
                    <strong>envío gratis</strong>.
                  </div>
                )}

                <div className="pt-2 mt-2 border-t border-gray-200 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>{formatL2(subtotalBruto)}</span>
                  </div>
                  {descuentoCupon > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Descuento cupón ({cuponAplicado?.codigo})</span>
                      <span>-{formatL2(descuentoCupon)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-500">
                    <span>ISV (15%)</span>
                    <span>{formatL2(isv)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Envío ({modalidadEntrega === 'recoger' ? 'Recoger en local' : 'Domicilio'})</span>
                    <span className={costoEnvio === 0 ? 'text-emerald-700 font-bold' : ''}>
                      {costoEnvio === 0 ? 'Gratis' : formatL2(costoEnvio)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#1B4332] pt-1">
                    <span>Total a pagar</span>
                    <span>{formatL2(total)}</span>
                  </div>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  ¿Cómo deseas recibir tu pedido?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModalidadEntrega('domicilio')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      modalidadEntrega === 'domicilio'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    Envío a domicilio
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalidadEntrega('recoger')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      modalidadEntrega === 'recoger'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    Recoger en local
                  </button>
                </div>
              </div>

              {(tiendaCerrada || checkoutProgramado) ? (
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-indigo-900">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {tiendaCerrada ? 'Tienda cerrada — Programar entrega *' : 'Entrega programada *'}
                    </span>
                    {!tiendaCerrada && (
                      <button
                        type="button"
                        onClick={() => setCheckoutProgramado(false)}
                        className="text-[11px] text-indigo-700 underline"
                      >
                        Pedir para ahora
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={checkoutFechaProg}
                      onChange={(e) => {
                        setCheckoutFechaProg(e.target.value);
                        setFieldErrors((p) => ({ ...p, fechaProg: '' }));
                      }}
                      className={`px-2.5 py-2 text-xs rounded-xl ${fieldClass(fieldErrors.fechaProg)}`}
                    />
                    <input
                      type="time"
                      value={checkoutHoraProg}
                      onChange={(e) => setCheckoutHoraProg(e.target.value)}
                      className="px-2.5 py-2 text-xs rounded-xl border border-indigo-300 bg-white"
                    />
                  </div>
                  {fieldErrors.fechaProg && (
                    <span className="text-[11px] text-red-600 font-semibold block">
                      {fieldErrors.fechaProg}
                    </span>
                  )}
                </div>
              ) : (
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkoutProgramado}
                    onChange={(e) => setCheckoutProgramado(e.target.checked)}
                  />
                  Programar este pedido para otra fecha u hora
                </label>
              )}

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={cliente}
                    onChange={(e) => {
                      setCliente(e.target.value);
                      setFieldErrors((p) => ({ ...p, cliente: '' }));
                    }}
                    placeholder="Ej. Carlos Mendoza"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl ${fieldClass(fieldErrors.cliente)}`}
                  />
                  {fieldErrors.cliente && (
                    <span className="text-[11px] text-red-600 font-semibold mt-0.5 block">
                      {fieldErrors.cliente}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      Teléfono / WhatsApp *
                    </label>
                    <div
                      className={`flex items-center rounded-xl overflow-hidden ${fieldClass(
                        fieldErrors.telefono
                      )}`}
                    >
                      <span className="px-3 py-2.5 bg-stone-100 text-gray-700 text-xs font-extrabold border-r border-stone-200 select-none">
                        +504
                      </span>
                      <input
                        type="tel"
                        value={telefono}
                        onChange={(e) => {
                          setTelefono(formatHnLocal(e.target.value));
                          setFieldErrors((p) => ({ ...p, telefono: '' }));
                        }}
                        placeholder="9580-0389"
                        className="w-full px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                      />
                    </div>
                    {fieldErrors.telefono && (
                      <span className="text-[11px] text-red-600 font-semibold mt-0.5 block">
                        {fieldErrors.telefono}
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                      <FileText className="w-3.5 h-3.5 text-gray-400" />
                      RTN (opcional)
                    </label>
                    <input
                      type="text"
                      value={rtn}
                      onChange={(e) => setRtn(e.target.value)}
                      placeholder="Solo si ocupas RTN"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300"
                    />
                  </div>
                </div>

                {modalidadEntrega === 'domicilio' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        Dirección exacta de entrega *
                      </label>
                      <button
                        type="button"
                        onClick={handleUsarGPS}
                        disabled={gpsLoading}
                        className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#1B4332] border border-emerald-200 text-[11px] font-bold flex items-center gap-1 transition"
                      >
                        <LocateFixed className="w-3 h-3" />
                        {gpsLoading ? 'Ubicando...' : ubicacionMaps ? 'GPS listo ✓' : 'Usar mi GPS'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={direccion}
                      onChange={(e) => {
                        setDireccion(e.target.value);
                        setFieldErrors((p) => ({ ...p, direccion: '' }));
                      }}
                      placeholder="Colonia, calle, casa o referencia"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-xl ${fieldClass(fieldErrors.direccion)}`}
                    />
                    {fieldErrors.direccion && (
                      <span className="text-[11px] text-red-600 font-semibold block">
                        {fieldErrors.direccion}
                      </span>
                    )}
                    {ubicacionMaps && (
                      <div className="text-[11px] text-emerald-700 font-semibold flex items-center justify-between bg-emerald-50 px-2.5 py-1 rounded-lg">
                        <span>Pin de Google Maps adjunto para el motorista</span>
                        <button
                          type="button"
                          onClick={() => setUbicacionMaps('')}
                          className="text-red-600 underline"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <strong>Recolección en local:</strong> Te avisaremos en tu seguimiento en vivo en
                    cuanto tus pizzas salgan del horno.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Forma de pago
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Efectivo', 'Transferencia bancaria', 'Tarjeta (POS)'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMetodoPago(m)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                          metodoPago === m
                            ? 'bg-[#1B4332] text-white border-[#1B4332]'
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {metodoPago === 'Transferencia bancaria' && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <p className="text-[11px] text-amber-900">
                      Anota el número de referencia o envía la captura a nuestro WhatsApp (
                      {TELEFONO_VISIBLE}) al confirmar.
                    </p>
                    <input
                      type="text"
                      value={referenciaPago}
                      onChange={(e) => setReferenciaPago(e.target.value)}
                      placeholder="N° de referencia bancaria (opcional)"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-amber-300 bg-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Indicaciones adicionales (opcional)
                  </label>
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej. Llamar al llegar al portón"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#8B261D] hover:bg-[#731F17] text-white font-extrabold text-sm shadow-md transition disabled:opacity-60"
              >
                {submitting ? 'Enviando pedido...' : `Confirmar pedido · ${formatL2(total)}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmedOrder && (
        <div
          onClick={() => {
            setConfirmedOrder(null);
            setView('mis_pedidos');
          }}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl text-center space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-gray-900">
                ¡Pedido {confirmedOrder.id} enviado!
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Ya llegó a nuestra caja en Arte y Pizza. En un momento comenzamos a prepararlo.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200 text-xs text-left space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Cliente:</span>
                <span className="font-bold text-gray-900">{confirmedOrder.cliente}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Modalidad:</span>
                <span className="font-bold text-gray-900">
                  {confirmedOrder.modalidadEntrega === 'recoger'
                    ? 'Recoger en local'
                    : confirmedOrder.esProgramado
                    ? `Programado (${confirmedOrder.fechaProgramada})`
                    : 'Envío a domicilio'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total (con ISV):</span>
                <span className="font-extrabold text-[#1B4332]">
                  {formatL2(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setView('mis_pedidos');
                }}
                className="w-full py-3 rounded-full bg-[#1B4332] hover:bg-[#143326] text-white font-extrabold text-sm transition"
              >
                Ver seguimiento en vivo
              </button>
              <a
                href={buildWhatsappUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar comprobante por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* CONNECTION MODAL */}
      {showConfig && (
        <div
          onClick={() => setShowConfig(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                {fbUrl && syncOk ? (
                  <Wifi className="w-4 h-4 text-emerald-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-amber-500" />
                )}
                Conexión con Caja de Arte y Pizza
              </h3>
              <button
                onClick={() => setShowConfig(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Esta aplicación arranca conectada en vivo automáticamente con la base de datos oficial
              de Arte y Pizza.
            </p>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Enlace de Firebase Realtime Database
              </label>
              <input
                type="url"
                value={tempFbUrl}
                onChange={(e) => setTempFbUrl(e.target.value)}
                placeholder={DEFAULT_FIREBASE_URL}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowConfig(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
              >
                Cerrar
              </button>
              <button
                onClick={saveConfig}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* CONFIRM DELETE ORDER FROM HISTORY MODAL */}
      {confirmDeleteOrder && (
        <div
          onClick={() => setConfirmDeleteOrder(null)}
          className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-gray-900 text-base">
                Eliminar del historial
              </h3>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              ¿Seguro que deseas quitar el <strong>Pedido {confirmDeleteOrder.id}</strong> de tu
              lista de historial en este dispositivo?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setConfirmDeleteOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleOcultarPedidoHistorial(confirmDeleteOrder.id)}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
