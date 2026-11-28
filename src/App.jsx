import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Users,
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
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';

const WHATSAPP_TIENDA = '50495800389';
const TELEFONO_VISIBLE = '+504 9580-0389';
const LS_ORDERS_KEY = 'arte_y_pizza_pedidos_online_v2';
const LS_MY_IDS_KEY = 'arte_y_pizza_mis_pedidos_ids';
const LS_CATALOGO_KEY = 'arte_y_pizza_catalogo_v2';
const LS_FB_KEY = 'arte_y_pizza_firebase_url';
const CHANNEL_NAME = 'arte_y_pizza_sync_v2';

const DEFAULT_CATALOGO = [
  {
    id: 'combo_duo',
    nombre: '2 Pizzas Personales (8")',
    descripcion: 'Dos pizzas artesanales de 8" recién horneadas con masa fermentada 48 h. Ideales para compartir.',
    categoria: 'Promos',
    imagen: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 142,
    masVendido: true,
    descuentoPct: 25,
    disponible: true,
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
    descripcion: '1 Pizza Familiar (12") + 1 Pizza Personal (8") + bebida familiar de 2 litros.',
    categoria: 'Combos',
    imagen: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 96,
    masVendido: true,
    descuentoPct: 20,
    disponible: true,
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
    esCombo: false,
    precios: { '8"': 165, '10"': 235, '12"': 315 },
  },
  {
    id: 'margarita',
    nombre: 'Margarita Artesanal',
    descripcion: 'Masa fermentada 48 horas, salsa de tomate natural, mozzarella fresca y hojas de albahaca.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 88,
    masVendido: false,
    descuentoPct: 15,
    disponible: true,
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
    esCombo: false,
    precios: { '8"': 155, '10"': 220, '12"': 295 },
  },
];

const CATEGORIAS = ['Todas', 'Promos', 'Combos', 'Pizzas clásicas', 'Especiales'];

const TIPOS_GRANDE = [
  {
    id: 'Escuela',
    titulo: 'Escuelas y colegios',
    desc: 'Raciones saludables empacadas individualmente pieza por pieza para recreos y actividades.',
    precioUnidad: 145,
    unidad: 'porciones/cajas',
    icon: Users,
  },
  {
    id: 'Evento en vivo',
    titulo: 'Eventos en vivo',
    desc: 'Preparamos pizzas recién horneadas frente a tus invitados en bodas y celebraciones.',
    precioUnidad: 240,
    unidad: 'pizzas estimadas',
    icon: PartyPopper,
  },
  {
    id: 'Mayorista',
    titulo: 'Mayoristas y puntos de venta',
    desc: 'Lotes de pizzas precocinadas y congeladas (programación con 3 días de anticipación).',
    precioUnidad: 455,
    unidad: 'cajas',
    icon: Building2,
  },
];

const PASOS_ESTADO = [
  { key: 'recibido', label: 'Recibido', icon: ShoppingBag },
  { key: 'por_revisar', label: 'En revisión', icon: ClipboardCheck },
  { key: 'en_cocina', label: 'En cocina', icon: ChefHat },
  { key: 'en_camino', label: 'En camino', icon: Truck },
  { key: 'entregado', label: 'Entregado', icon: CheckCircle2 },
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
    case 'listo':
      return 2;
    case 'en_camino':
      return 3;
    case 'entregado':
      return 4;
    default:
      return 0;
  }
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
          className="w-14 h-14 object-contain rounded-full bg-white p-1 shadow-xs"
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
  // Views: 'menu' | 'grandes' | 'mis_pedidos'
  const [view, setView] = useState('menu');
  const [catalogo, setCatalogo] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_CATALOGO_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return DEFAULT_CATALOGO;
  });

  // Search & PedidosYa-style filters
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('todos'); // 'todos' | 'descuentos' | 'mas_vendidos' | 'precio_bajo'
  const [activeCategory, setActiveCategory] = useState('Todas');

  // Product detail modal (like PedidosYa item view)
  const [detailItem, setDetailItem] = useState(null);
  const [detailOption, setDetailOption] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [detailNota, setDetailNota] = useState('');

  // Cart: array of { key, itemId, nombre, tamano, precio, precioOriginal, cantidad, nota, imagen }
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);

  // Checkout form
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [rtn, setRtn] = useState('');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [notas, setNotas] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Large order form
  const [tipoGrande, setTipoGrande] = useState('Escuela');
  const [grandeNombre, setGrandeNombre] = useState('');
  const [grandeContacto, setGrandeContacto] = useState('');
  const [grandeTelefono, setGrandeTelefono] = useState('');
  const [grandeDireccion, setGrandeDireccion] = useState('');
  const [grandeFecha, setGrandeFecha] = useState('');
  const [grandeCantidad, setGrandeCantidad] = useState('40');
  const [grandeTamano, setGrandeTamano] = useState('10"');
  const [grandeNotas, setGrandeNotas] = useState('');
  const [grandeError, setGrandeError] = useState('');

  // Firebase sync
  const [fbUrl, setFbUrl] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromParam = cleanDbUrl(params.get('db') || '');
      if (fromParam) {
        localStorage.setItem(LS_FB_KEY, fromParam);
        return fromParam;
      }
      return cleanDbUrl(localStorage.getItem(LS_FB_KEY) || '');
    } catch {
      return '';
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

  // Poll Firebase for both orders & live menu/promos catalog
  const syncFromSource = useCallback(async () => {
    if (fbUrl) {
      try {
        const [resOrders, resCat] = await Promise.all([
          fetch(`${fbUrl}/pedidos_online.json`),
          fetch(`${fbUrl}/catalogo_menu_v2.json`),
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
            setCatalogo(remoteCat);
            try {
              localStorage.setItem(LS_CATALOGO_KEY, JSON.stringify(remoteCat));
            } catch {}
          }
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

  const myOrders = useMemo(
    () => allOnlineOrders.filter((o) => myOrderIds.includes(o.id)),
    [allOnlineOrders, myOrderIds]
  );

  const activeMyOrdersCount = useMemo(
    () => myOrders.filter((o) => !['entregado', 'cancelado'].includes(o.estado)).length,
    [myOrders]
  );

  // Open detail modal (PedidosYa style)
  const openProductDetail = (item) => {
    if (item.disponible === false) {
      showToast('Este producto está agotado temporalmente', 'warning');
      return;
    }
    setDetailItem(item);
    setDetailQty(1);
    setDetailNota('');
    if (item.esCombo) {
      setDetailOption((item.especialidades && item.especialidades[0]) || 'Único');
    } else {
      setDetailOption('10"');
    }
  };

  // Price of selected option in detail modal
  const detailPricing = useMemo(() => {
    if (!detailItem) return { original: 0, final: 0 };
    const base = detailItem.esCombo
      ? Number(detailItem.precios?.Único || precioBaseMinimo(detailItem))
      : Number(detailItem.precios?.[detailOption] || precioBaseMinimo(detailItem));
    return {
      original: base,
      final: precioConDescuento(base, detailItem.descuentoPct),
    };
  }, [detailItem, detailOption]);

  const handleAddFromDetail = () => {
    if (!detailItem) return;
    const tamanoLabel = detailItem.esCombo ? detailOption : detailOption;
    const key = `${detailItem.id}__${tamanoLabel}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key
            ? {
                ...c,
                cantidad: c.cantidad + detailQty,
                nota: detailNota.trim() || c.nota,
              }
            : c
        );
      }
      return [
        ...prev,
        {
          key,
          itemId: detailItem.id,
          nombre: detailItem.nombre,
          tamano: tamanoLabel,
          precio: detailPricing.final,
          precioOriginal: detailPricing.original,
          cantidad: detailQty,
          nota: detailNota.trim(),
          imagen: detailItem.imagen,
        },
      ];
    });
    showToast(`Agregado: ${detailQty}x ${detailItem.nombre}`);
    setDetailItem(null);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, cantidad: c.cantidad + delta } : c))
        .filter((c) => c.cantidad > 0)
    );
  };

  const totalUnidades = useMemo(
    () => cart.reduce((acc, i) => acc + i.cantidad, 0),
    [cart]
  );
  const subtotal = useMemo(
    () => cart.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
    [cart]
  );
  const isv = useMemo(() => +(subtotal * 0.15).toFixed(2), [subtotal]);
  const total = useMemo(() => +(subtotal + isv).toFixed(2), [subtotal, isv]);

  // Filtered catalog lists
  const descuentosList = useMemo(
    () => catalogo.filter((i) => i.disponible !== false && Number(i.descuentoPct) > 0),
    [catalogo]
  );

  const masVendidosList = useMemo(
    () => catalogo.filter((i) => i.disponible !== false && i.masVendido),
    [catalogo]
  );

  const filteredCatalogo = useMemo(() => {
    let list = [...catalogo];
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
  }, [catalogo, searchQuery, activeCategory, quickFilter]);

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
    if (!cliente.trim() || !telefono.trim() || !direccion.trim()) {
      setFormError('Completa tu nombre, teléfono y dirección de entrega.');
      return;
    }
    if (cart.length === 0) {
      setFormError('Agrega al menos un producto a tu pedido.');
      return;
    }
    setFormError('');
    setSubmitting(true);

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const notasItems = cart
      .filter((c) => c.nota)
      .map((c) => `${c.nombre}: ${c.nota}`)
      .join(' | ');
    const notaCombinada = [notas.trim(), notasItems].filter(Boolean).join(' · ');

    const orderObj = {
      id,
      tipoSolicitud: 'normal',
      canal: 'Particular',
      cliente: cliente.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      rtn: rtn.trim(),
      metodoPago,
      referenciaPago: metodoPago === 'Transferencia bancaria' ? referenciaPago.trim() : '',
      notas: notaCombinada,
      items: cart.map((i) => ({
        nombre: i.nombre,
        tamano: i.tamano,
        cantidad: i.cantidad,
        precio: i.precio,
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
    setSubmitting(false);
    setCart([]);
    setShowCheckout(false);
    setNotas('');
    setReferenciaPago('');
    setView('mis_pedidos');
    showToast(`¡Pedido ${id} enviado directo a Caja!`);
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
    if (!grandeNombre.trim() || !grandeTelefono.trim() || !grandeDireccion.trim() || !grandeFecha) {
      setGrandeError('Completa el nombre, teléfono, dirección y fecha de entrega.');
      return;
    }
    setGrandeError('');
    setSubmitting(true);

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const notaEscuela = tipoGrande === 'Escuela' ? 'Empaque individual pieza por pieza | ' : '';
    const orderObj = {
      id,
      tipoSolicitud: 'grande',
      canal: tipoGrande === 'Escuela' ? 'Escuela crédito' : tipoGrande,
      cliente: grandeNombre.trim(),
      contacto: grandeContacto.trim(),
      telefono: grandeTelefono.trim(),
      direccion: grandeDireccion.trim(),
      fechaProgramada: grandeFecha,
      metodoPago:
        tipoGrande === 'Mayorista'
          ? 'Crédito (2-6 semanas)'
          : tipoGrande === 'Escuela'
          ? 'Crédito (1 semana)'
          : 'Anticipo 50% + Saldo',
      notas: `${notaEscuela}${grandeNotas.trim()}${
        grandeContacto.trim() ? ` | Contacto: ${grandeContacto.trim()}` : ''
      } | Fecha entrega: ${grandeFecha}`.trim(),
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
    setView('mis_pedidos');
    showToast(`¡Solicitud ${id} enviada a Arte y Pizza!`);
  };

  const saveConfig = () => {
    const cleaned = cleanDbUrl(tempFbUrl);
    setFbUrl(cleaned);
    try {
      if (cleaned) localStorage.setItem(LS_FB_KEY, cleaned);
      else localStorage.removeItem(LS_FB_KEY);
    } catch {}
    setShowConfig(false);
    showToast(cleaned ? 'Conexión en vivo guardada' : 'Modo local activado');
  };

  const buildWhatsappUrl = (order) => {
    const detalle = (order.items || [])
      .map((i) => `• ${i.cantidad}x ${i.nombre} (${i.tamano})`)
      .join('\n');
    const msg = `Hola Arte y Pizza 🍕\nAcabo de enviar mi pedido *${order.id}*:\n${detalle}\nTotal: *${formatL2(
      order.total
    )}*\nNombre: ${order.cliente}\nDirección: ${order.direccion}\nPago: ${order.metodoPago}${
      order.referenciaPago ? ` (Ref: ${order.referenciaPago})` : ''
    }\n\nEnvío mi confirmación / comprobante por aquí.`;
    return `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(msg)}`;
  };

  const getCartCountForItem = (itemId) =>
    cart.filter((c) => c.itemId === itemId).reduce((a, b) => a + b.cantidad, 0);

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-28">
      {/* Toast */}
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

      {/* PedidosYa-style Sticky Top Header */}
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
              <p className="text-[11px] text-gray-500 truncate">
                Tegucigalpa · Masa artesanal 48 h
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {view === 'menu' && (
              <button
                onClick={() => setShowSearch((s) => !s)}
                aria-label="Buscar en el menú"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  showSearch ? 'bg-[#1B4332] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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
              title="Conexión en vivo"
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

        {/* Search Input Bar */}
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

        {/* Quick Filter Pills (PedidosYa style: Descuentos, Más vendidos, Precio más bajo, Pedidos grandes) */}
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

        {/* Category Underline Tabs (PedidosYa style) */}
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

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        {/* VIEW 1: MENU ESTILO PEDIDOSYA */}
        {view === 'menu' && (
          <div className="space-y-6">
            {/* Brand Strip */}
            {!searchQuery && activeCategory === 'Todas' && quickFilter === 'todos' && (
              <>
                <div className="rounded-2xl bg-[#F8F6F2] border border-stone-200 p-3.5 flex items-center gap-3.5">
                  <img
                    src="/logo-arte-y-pizza.jpg"
                    alt="Logo Arte y Pizza"
                    className="w-14 h-14 rounded-2xl object-contain bg-white p-1 border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gray-900">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        4.9
                      </span>
                      <span className="text-xs text-gray-500">· Horno encendido · Envío rápido</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 italic">
                      "El secreto del arte está en tu paladar"
                    </p>
                  </div>
                </div>

                {/* Carousel 1: Encontramos lo que buscas (Soft gray container like a12.jpeg) */}
                {masVendidosList.length > 0 && (
                  <section className="bg-[#EDEDED] rounded-3xl p-4 space-y-3">
                    <h2 className="text-lg font-extrabold text-gray-900">
                      Encontramos lo que buscas
                    </h2>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                      {masVendidosList.map((item) => {
                        const basePrice = precioBaseMinimo(item);
                        const finalPrice = precioConDescuento(basePrice, item.descuentoPct);
                        const inCart = getCartCountForItem(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => openProductDetail(item)}
                            className="w-44 shrink-0 bg-white rounded-2xl overflow-hidden shadow-xs cursor-pointer active:scale-[0.99] transition"
                          >
                            <div className="relative h-36 bg-gray-100">
                              <ProductImage
                                src={item.imagen}
                                alt={item.nombre}
                                className="w-full h-full"
                              />
                              {Number(item.descuentoPct) > 0 && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[11px] font-extrabold shadow-xs">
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

                {/* Carousel 2: Los mejores descuentos (like a12.jpeg) */}
                {descuentosList.length > 0 && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-gray-900">
                        Los mejores descuentos
                      </h2>
                      <span className="text-xs font-bold text-[#8B261D] flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        Promos activas
                      </span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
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
                              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[11px] font-extrabold shadow-xs">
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

            {/* Vertical Product List (PedidosYa style like 123.jpeg) */}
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
                              {!item.esCombo && <span className="text-[11px] font-normal text-gray-500 mr-1">Desde</span>}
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
                Pedidos para escuelas, eventos y mayoristas
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Selecciona el tipo de solicitud y nuestro equipo de ventas te confirmará horario y
                entrega.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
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
                          ? 'border-[#1B4332] bg-white shadow-xs'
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
                    onChange={(e) => setGrandeNombre(e.target.value)}
                    placeholder="Ej. Escuela Bilingüe del Valle"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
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
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={grandeTelefono}
                    onChange={(e) => setGrandeTelefono(e.target.value)}
                    placeholder="+504 9580-0389"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Fecha requerida de entrega *
                  </label>
                  <input
                    type="date"
                    value={grandeFecha}
                    onChange={(e) => setGrandeFecha(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Dirección o ciudad de entrega *
                </label>
                <input
                  type="text"
                  value={grandeDireccion}
                  onChange={(e) => setGrandeDireccion(e.target.value)}
                  placeholder="Colonia, referencia o ciudad"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300"
                />
              </div>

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
                  Detalles especiales (sabores, horario, temática)
                </label>
                <textarea
                  rows="2"
                  value={grandeNotas}
                  onChange={(e) => setGrandeNotas(e.target.value)}
                  placeholder="Ej. Mitad pepperoni, mitad saludable; entrega a las 9:30 AM."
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
                {submitting ? 'Enviando...' : 'Enviar solicitud de pedido grande'}
              </button>
            </form>
          </div>
        )}

        {/* VIEW 3: MIS PEDIDOS (SEGUIMIENTO EN VIVO) */}
        {view === 'mis_pedidos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-arte-y-pizza.jpg"
                  alt="Arte y Pizza"
                  className="w-10 h-10 rounded-full object-contain border border-gray-200 p-0.5 bg-white"
                />
                <div>
                  <h2 className="font-extrabold text-gray-900 text-base">Seguimiento en vivo</h2>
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
                <h3 className="font-extrabold text-gray-900">Aún no tienes pedidos activos</h3>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  Elige tu pizza favorita y sigue en vivo cada paso desde el horno hasta tu puerta.
                </p>
                <button
                  onClick={() => setView('menu')}
                  className="px-5 py-2.5 rounded-full bg-[#8B261D] text-white text-xs font-bold"
                >
                  Ver el menú
                </button>
              </div>
            ) : (
              myOrders.map((order) => {
                const stepIdx = getStepIndex(order.estado);
                const isCancelled = order.estado === 'cancelado';
                const isCorrection = order.estado === 'correccion';

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-gray-200 rounded-3xl p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-base text-gray-900">
                            Pedido {order.id}
                          </span>
                          {order.numeroInterno && (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              Orden #{order.numeroInterno}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {order.fecha} · {order.hora} · {order.canal}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-base text-[#1B4332]">
                          {formatL2(order.total)}
                        </span>
                        <p className="text-[11px] text-gray-500">{order.metodoPago}</p>
                      </div>
                    </div>

                    {isCancelled ? (
                      <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Este pedido fue cancelado por caja. Puedes realizar uno nuevo cuando gustes.
                      </div>
                    ) : isCorrection ? (
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">Necesitamos confirmar un dato</span>
                          Nuestro equipo de ventas te escribió para confirmar un detalle o comprobante
                          de pago antes de pasar tu pedido a cocina.
                        </div>
                      </div>
                    ) : (
                      <div className="py-1">
                        <div className="grid grid-cols-5 gap-1">
                          {PASOS_ESTADO.map((paso, idx) => {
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
                        {order.motorista && order.estado === 'en_camino' && (
                          <p className="mt-3 text-center text-xs font-bold text-[#1B4332] bg-emerald-50 py-2 px-3 rounded-xl">
                            Tu repartidor asignado es: {order.motorista}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="bg-gray-50 rounded-2xl p-3.5 space-y-1 text-xs text-gray-700">
                      {(order.items || []).map((it, i) => (
                        <div key={i} className="flex justify-between">
                          <span>
                            <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                          </span>
                          <span className="font-semibold">{formatL2(it.precio * it.cantidad)}</span>
                        </div>
                      ))}
                      <div className="pt-1.5 mt-1.5 border-t border-gray-200 flex justify-between text-[11px] text-gray-500">
                        <span>Entrega: {order.direccion}</span>
                        <span>Incluye 15% ISV</span>
                      </div>
                    </div>

                    <a
                      href={buildWhatsappUrl(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Enviar comprobante por WhatsApp ({TELEFONO_VISIBLE})
                    </a>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* ==================== FLOATING CART BAR (PedidosYa style) ==================== */}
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

      {/* ==================== PRODUCT DETAIL SHEET (Matches b12.jpeg) ==================== */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1">
              {/* Top Hero Image */}
              <div className="relative h-60 bg-gray-100">
                <ProductImage
                  src={detailItem.imagen}
                  alt={detailItem.nombre}
                  className="w-full h-full"
                />
                <button
                  onClick={() => setDetailItem(null)}
                  className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-gray-900"
                >
                  <ChevronLeft className="w-5 h-5" />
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

              {/* Info Section */}
              <div className="p-5 space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">{detailItem.nombre}</h2>
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    {detailItem.descripcion}
                  </p>
                </div>

                {/* Discount Badge + Price (like b12.jpeg) */}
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

                {/* Required Selection Section (like ESPECIALIDAD Requerido in b12.jpeg) */}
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

                {/* Optional note */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Notas para cocina (opcional)
                  </label>
                  <input
                    type="text"
                    value={detailNota}
                    onChange={(e) => setDetailNota(e.target.value)}
                    placeholder="Ej. Sin cebolla, bien dorada..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                  />
                </div>
              </div>
            </div>

            {/* Fixed Bottom Action Bar (like b12.jpeg: Tu producto + price, - 1 + and Agregar) */}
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

      {/* ==================== CHECKOUT MODAL ==================== */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Tu pedido en Arte y Pizza</h3>
                <p className="text-xs text-gray-500">
                  Llega directo a nuestra caja para validación rápida.
                </p>
              </div>
              <button
                onClick={() => setShowCheckout(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnviarPedidoAhora} className="p-5 space-y-4">
              {/* Cart items with +/- */}
              <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2.5">
                {cart.map((it) => (
                  <div key={it.key} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-gray-900 truncate">{it.nombre}</div>
                      <div className="text-[11px] text-gray-500">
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
                      <span className="font-extrabold text-gray-900 w-16 text-right">
                        {formatL(it.precio * it.cantidad)}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="pt-2 mt-2 border-t border-gray-200 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>{formatL2(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>ISV (15%)</span>
                    <span>{formatL2(isv)}</span>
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

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+504 9580-0389"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300"
                    />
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

                <div>
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    Dirección exacta de entrega *
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Colonia, calle, casa o referencia"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300"
                  />
                </div>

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
                    Indicaciones de entrega (opcional)
                  </label>
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej. Llamar al llegar al portón"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-gray-300"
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

      {/* ==================== CONNECTION MODAL ==================== */}
      {showConfig && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4">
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
              Si entraste escaneando el código QR del sistema, esto ya está conectado
              automáticamente.
            </p>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Enlace de Firebase Realtime Database
              </label>
              <input
                type="url"
                value={tempFbUrl}
                onChange={(e) => setTempFbUrl(e.target.value)}
                placeholder="https://arte-y-pizza-xxxxx-default-rtdb.firebaseio.com"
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
    </div>
  );
}
