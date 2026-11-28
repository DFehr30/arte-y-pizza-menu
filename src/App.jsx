import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Pizza,
  ShoppingBag,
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
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff,
  MapPin,
  Phone,
  User,
  FileText,
  Sparkles,
} from 'lucide-react';

const WHATSAPP_TIENDA = '50499887766';
const LS_ORDERS_KEY = 'arte_y_pizza_pedidos_online_v2';
const LS_MY_IDS_KEY = 'arte_y_pizza_mis_pedidos_ids';
const LS_FB_KEY = 'arte_y_pizza_firebase_url';
const CHANNEL_NAME = 'arte_y_pizza_sync_v2';

const MENU_PIZZAS = [
  {
    id: 'margarita',
    nombre: 'Margarita Artesanal',
    descripcion: 'Masa fermentada 48 h, salsa de tomate natural, mozzarella fresca y albahaca.',
    etiqueta: 'Clásica',
    precios: { '8"': 145, '10"': 210, '12"': 285 },
  },
  {
    id: 'pepperoni',
    nombre: 'Pepperoni de la Casa',
    descripcion: 'Generosa capa de pepperoni dorado sobre mozzarella fundida y borde crujiente.',
    etiqueta: 'Más pedida',
    precios: { '8"': 165, '10"': 235, '12"': 315 },
  },
  {
    id: 'suprema',
    nombre: 'Suprema Arte y Pizza',
    descripcion: 'Pepperoni, jamón, carne sazonada, chile dulce, cebolla y hongos frescos.',
    etiqueta: 'Favorita',
    precios: { '8"': 185, '10"': 265, '12"': 350 },
  },
  {
    id: 'pollo_hongos',
    nombre: 'Pollo y Hongos',
    descripcion: 'Pechuga de pollo horneada, hongos laminados, queso mozzarella y toque de orégano.',
    etiqueta: 'Especial',
    precios: { '8"': 175, '10"': 250, '12"': 330 },
  },
  {
    id: 'cuatro_quesos',
    nombre: 'Cuatro Quesos',
    descripcion: 'Mezcla cremosa de mozzarella, parmesano, provolone y queso cheddar suave.',
    etiqueta: 'Quesos',
    precios: { '8"': 170, '10"': 245, '12"': 325 },
  },
  {
    id: 'saludable',
    nombre: 'Especial Saludable',
    descripcion: 'Receta ligera baja en grasa y sal con vegetales frescos y mozzarella seleccionada.',
    etiqueta: 'Ligera',
    precios: { '8"': 155, '10"': 220, '12"': 295 },
  },
];

const TAMANOS = [
  { key: '8"', label: '8" Personal' },
  { key: '10"', label: '10" Mediana' },
  { key: '12"', label: '12" Familiar' },
];

const TIPOS_GRANDE = [
  {
    id: 'Escuela',
    titulo: 'Escuelas y colegios',
    desc: 'Raciones saludables empacadas por pieza para recreos y actividades escolares.',
    precioUnidad: 145,
    unidad: 'porciones/cajas',
    icon: Users,
  },
  {
    id: 'Evento en vivo',
    titulo: 'Eventos en vivo',
    desc: 'Preparamos pizzas recién horneadas frente a tus invitados en bodas y cumpleaños.',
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
  return `L ${Number(num || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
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

export default function App() {
  const [activeTab, setActiveTab] = useState('ahora'); // 'ahora' | 'grandes' | 'mis_pedidos'
  const [selectedSizes, setSelectedSizes] = useState(() => {
    const init = {};
    MENU_PIZZAS.forEach((p) => {
      init[p.id] = '10"';
    });
    return init;
  });

  // Cart: { "pepperoni__10\"": { pizzaId, nombre, tamano, precio, cantidad } }
  const [cart, setCart] = useState({});
  const [showCheckout, setShowCheckout] = useState(false);

  // Checkout form (Pedir ahora)
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [rtn, setRtn] = useState('');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [notas, setNotas] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Large order form (Pedidos grandes)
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

  // Orders & Firebase sync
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
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Poll Firebase or read localStorage
  const fetchOrders = useCallback(async () => {
    if (fbUrl) {
      try {
        const res = await fetch(`${fbUrl}/pedidos_online.json`);
        if (res.ok) {
          const data = await res.json();
          const list = data ? Object.values(data).filter(Boolean) : [];
          list.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
          setAllOnlineOrders(list);
          try {
            localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(list));
          } catch {}
          setSyncOk(true);
          return;
        }
        setSyncOk(false);
      } catch {
        setSyncOk(false);
      }
    } else {
      try {
        const local = JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || '[]');
        setAllOnlineOrders(local);
      } catch {}
    }
  }, [fbUrl]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 2500);

    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => fetchOrders();
    } catch {}

    const onStorage = (e) => {
      if (e.key === LS_ORDERS_KEY) fetchOrders();
    };
    window.addEventListener('storage', onStorage);

    return () => {
      clearInterval(interval);
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
    };
  }, [fetchOrders]);

  const myOrders = useMemo(() => {
    return allOnlineOrders.filter((o) => myOrderIds.includes(o.id));
  }, [allOnlineOrders, myOrderIds]);

  const activeMyOrdersCount = useMemo(() => {
    return myOrders.filter((o) => !['entregado', 'cancelado'].includes(o.estado)).length;
  }, [myOrders]);

  // Cart calculations
  const cartItems = useMemo(() => Object.values(cart).filter((i) => i.cantidad > 0), [cart]);
  const totalUnidades = useMemo(
    () => cartItems.reduce((acc, i) => acc + i.cantidad, 0),
    [cartItems]
  );
  const subtotal = useMemo(
    () => cartItems.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
    [cartItems]
  );
  const isv = useMemo(() => +(subtotal * 0.15).toFixed(2), [subtotal]);
  const total = useMemo(() => +(subtotal + isv).toFixed(2), [subtotal, isv]);

  const updateCart = (pizza, tamano, delta) => {
    const key = `${pizza.id}__${tamano}`;
    setCart((prev) => {
      const current = prev[key]?.cantidad || 0;
      const nextQty = Math.max(0, current + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return {
        ...prev,
        [key]: {
          pizzaId: pizza.id,
          nombre: pizza.nombre,
          tamano,
          precio: pizza.precios[tamano],
          cantidad: nextQty,
        },
      };
    });
  };

  const getQtyInCart = (pizzaId, tamano) => {
    return cart[`${pizzaId}__${tamano}`]?.cantidad || 0;
  };

  const pushOrder = async (orderObj) => {
    // Save locally first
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

    // Notify local tabs
    try {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage({ type: 'nuevo_pedido', id: orderObj.id });
      bc.close();
    } catch {}

    // Push to Firebase if configured
    if (fbUrl) {
      try {
        const res = await fetch(`${fbUrl}/pedidos_online/${orderObj.id}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderObj),
        });
        if (!res.ok) {
          setSyncOk(false);
          showToast('Pedido guardado localmente (revisa el enlace de Firebase)', 'warning');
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
      setFormError('Por favor completa tu nombre, teléfono y dirección de entrega.');
      return;
    }
    if (cartItems.length === 0) {
      setFormError('Agrega al menos una pizza a tu pedido.');
      return;
    }
    setFormError('');
    setSubmitting(true);

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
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
      notas: notas.trim(),
      items: cartItems.map((i) => ({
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
    setCart({});
    setShowCheckout(false);
    setNotas('');
    setReferenciaPago('');
    setActiveTab('mis_pedidos');
    showToast(`¡Pedido ${id} enviado! Ya llegó a nuestra caja.`);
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
      setGrandeError('Completa el nombre de la institución/empresa, teléfono, dirección y fecha.');
      return;
    }
    setGrandeError('');
    setSubmitting(true);

    const id = `WEB-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const orderObj = {
      id,
      tipoSolicitud: 'grande',
      canal: tipoGrande,
      cliente: grandeNombre.trim(),
      contacto: grandeContacto.trim(),
      telefono: grandeTelefono.trim(),
      direccion: grandeDireccion.trim(),
      fechaProgramada: grandeFecha,
      metodoPago: tipoGrande === 'Mayorista' ? 'Crédito (2-6 semanas)' : tipoGrande === 'Escuela' ? 'Crédito (1 semana) / Contado' : 'Anticipo 50% + Saldo',
      notas: `${grandeNotas.trim()}${grandeContacto.trim() ? ` | Contacto: ${grandeContacto.trim()}` : ''} | Fecha entrega: ${grandeFecha}`.trim(),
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
    setActiveTab('mis_pedidos');
    showToast(`¡Solicitud ${id} enviada! Ventas la revisará en breve.`);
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
    const msg = `Hola Arte y Pizza 🍕\nAcabo de enviar mi pedido *${order.id}*:\n${detalle}\nTotal: *${formatL(order.total)}*\nNombre: ${order.cliente}\nDirección: ${order.direccion}\nPago: ${order.metodoPago}${order.referenciaPago ? ` (Ref: ${order.referenciaPago})` : ''}\n\nEnvío mi confirmación / comprobante por aquí.`;
    return `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-gray-800 pb-28">
      {/* Top Toast */}
      {toast && (
        <div
          className={`fixed bottom-24 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 transition-all ${
            toast.type === 'warning'
              ? 'bg-amber-600 text-white'
              : 'bg-[#1B4332] text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#1B4332] text-white shadow-md">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#8B261D] flex items-center justify-center shadow-inner shrink-0 border border-white/20">
              <Pizza className="w-5 h-5 text-white" />
            </div>
            <div className="truncate">
              <h1 className="font-bold text-base sm:text-lg leading-tight tracking-tight">
                Arte y Pizza
              </h1>
              <p className="text-[11px] text-emerald-100/85 italic truncate">
                "El secreto del arte está en tu paladar"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('mis_pedidos')}
              className={`relative px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'mis_pedidos'
                  ? 'bg-white text-[#1B4332]'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Mis pedidos</span>
              {activeMyOrdersCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#D94E41] text-white">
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
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition relative"
            >
              <Settings className="w-4 h-4" />
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                  fbUrl && syncOk ? 'bg-emerald-400' : 'bg-amber-300'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-3xl mx-auto px-4 pb-3">
          <div className="grid grid-cols-2 gap-2 bg-[#143326] p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('ahora')}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'ahora'
                  ? 'bg-white text-[#1B4332] shadow-sm'
                  : 'text-emerald-100/80 hover:text-white'
              }`}
            >
              <Pizza className="w-4 h-4" />
              Pedir pizza ahora
            </button>
            <button
              onClick={() => setActiveTab('grandes')}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'grandes'
                  ? 'bg-white text-[#1B4332] shadow-sm'
                  : 'text-emerald-100/80 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Pedidos grandes
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-5">
        {/* TAB 1: PEDIR PIZZA AHORA */}
        {activeTab === 'ahora' && (
          <div className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
              <div>
                <h2 className="font-bold text-gray-900 text-base">
                  Masa artesanal con 48 horas de reposo
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Elige tu tamaño (8", 10" o 12"), arma tu pedido y síguelo en vivo hasta tu puerta.
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Horno encendido
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MENU_PIZZAS.map((pizza) => {
                const activeSize = selectedSizes[pizza.id] || '10"';
                const currentPrice = pizza.precios[activeSize];
                const qty = getQtyInCart(pizza.id, activeSize);

                return (
                  <div
                    key={pizza.id}
                    className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-col justify-between hover:border-[#8B261D]/40 transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 text-base leading-snug">
                          {pizza.nombre}
                        </h3>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#8B261D]/10 text-[#8B261D] shrink-0">
                          {pizza.etiqueta}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                        {pizza.descripcion}
                      </p>

                      {/* Size selector */}
                      <div className="mt-3">
                        <p className="text-[11px] font-medium text-gray-500 mb-1.5">
                          Tamaño:
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {TAMANOS.map((t) => {
                            const isSelected = activeSize === t.key;
                            const countInThisSize = getQtyInCart(pizza.id, t.key);
                            return (
                              <button
                                key={t.key}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({
                                    ...prev,
                                    [pizza.id]: t.key,
                                  }))
                                }
                                className={`relative py-1.5 px-2 rounded-lg text-xs font-semibold border transition ${
                                  isSelected
                                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                                    : 'bg-stone-50 text-gray-700 border-stone-200 hover:bg-stone-100'
                                }`}
                              >
                                {t.key}
                                {countInThisSize > 0 && (
                                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#8B261D] text-white text-[10px] flex items-center justify-center font-bold">
                                    {countInThisSize}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-gray-400 block leading-none">
                          Precio ({activeSize})
                        </span>
                        <span className="text-lg font-extrabold text-gray-900">
                          {formatL(currentPrice)}
                        </span>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateCart(pizza, activeSize, 1)}
                          className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                        >
                          <Plus className="w-4 h-4" />
                          Agregar
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-stone-100 rounded-xl p-1 border border-stone-200">
                          <button
                            type="button"
                            onClick={() => updateCart(pizza, activeSize, -1)}
                            className="w-7 h-7 rounded-lg bg-white text-gray-700 hover:text-[#8B261D] flex items-center justify-center shadow-sm"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold text-gray-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCart(pizza, activeSize, 1)}
                            className="w-7 h-7 rounded-lg bg-[#1B4332] text-white hover:bg-[#143326] flex items-center justify-center shadow-sm"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: PEDIDOS GRANDES */}
        {activeTab === 'grandes' && (
          <div className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
              <h2 className="font-bold text-gray-900 text-base">
                Pedidos para escuelas, eventos y mayoristas
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Selecciona el tipo de solicitud y nuestro equipo de ventas te confirmará horario,
                condiciones de pago y entrega.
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
                      className={`text-left p-3.5 rounded-xl border-2 transition ${
                        active
                          ? 'border-[#1B4332] bg-emerald-50/60'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                          active
                            ? 'bg-[#1B4332] text-white'
                            : 'bg-stone-100 text-gray-600'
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
              className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-bold text-gray-900 text-sm">
                  Datos de tu solicitud — {grandeConfig.titulo}
                </h3>
                <span className="text-xs font-semibold text-[#8B261D]">
                  Ref. {formatL(grandeConfig.precioUnidad)} / unidad
                </span>
              </div>

              {grandeError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {grandeError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Institución, empresa o nombre *
                  </label>
                  <input
                    type="text"
                    value={grandeNombre}
                    onChange={(e) => setGrandeNombre(e.target.value)}
                    placeholder="Ej. Escuela Bilingüe del Valle"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                    placeholder="+504 9999-0000"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                  placeholder="Colonia, referencia o ciudad de entrega"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Cantidad ({grandeConfig.unidad})
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={grandeCantidad}
                    onChange={(e) => setGrandeCantidad(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tamaño preferido
                  </label>
                  <select
                    value={grandeTamano}
                    onChange={(e) => setGrandeTamano(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                  Detalles especiales (sabores, temática, empaque por pieza)
                </label>
                <textarea
                  rows="2"
                  value={grandeNotas}
                  onChange={(e) => setGrandeNotas(e.target.value)}
                  placeholder="Ej. Mitad pepperoni, mitad saludable; entrega a las 9:30 AM."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>

              <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 flex items-center justify-between">
                <div className="text-xs text-gray-600">
                  <div>Subtotal estimado: {formatL(estimadoGrande.sub)}</div>
                  <div>ISV (15%): {formatL(estimadoGrande.tax)}</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-gray-500 block">Total estimado</span>
                  <span className="text-lg font-extrabold text-[#1B4332]">
                    {formatL(estimadoGrande.total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
              >
                <Calendar className="w-4 h-4" />
                {submitting ? 'Enviando solicitud...' : 'Enviar solicitud de pedido grande'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: MIS PEDIDOS (SEGUIMIENTO EN VIVO) */}
        {activeTab === 'mis_pedidos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-900 text-lg">Seguimiento en vivo</h2>
                <p className="text-xs text-gray-500">
                  El estado se actualiza automáticamente conforme avanzamos tu pedido.
                </p>
              </div>
              <button
                onClick={fetchOrders}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-gray-700 hover:bg-stone-50 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualizar
              </button>
            </div>

            {myOrders.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-3">
                  <Pizza className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800">Aún no tienes pedidos activos</h3>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  Arma tu pizza en el menú y aquí verás paso a paso cuando pase a cocina y salga en
                  camino.
                </p>
                <button
                  onClick={() => setActiveTab('ahora')}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                >
                  Ir al menú de pizzas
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
                    className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-base text-gray-900">
                            Pedido {order.id}
                          </span>
                          {order.numeroInterno && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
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
                          {formatL(order.total)}
                        </span>
                        <p className="text-[11px] text-gray-500">{order.metodoPago}</p>
                      </div>
                    </div>

                    {/* Status alert or 5-step tracker */}
                    {isCancelled ? (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Este pedido fue cancelado por caja. Si deseas volver a ordenar, puedes
                        hacerlo desde el menú.
                      </div>
                    ) : isCorrection ? (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">Necesitamos confirmar un dato</span>
                          Nuestro equipo de ventas te escribió para aclarar un detalle o comprobar
                          el pago antes de pasar tu pedido a cocina.
                        </div>
                      </div>
                    ) : (
                      <div className="py-2">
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
                                      : 'bg-stone-50 border-stone-200 text-stone-400'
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
                          <p className="mt-3 text-center text-xs font-semibold text-[#1B4332] bg-emerald-50 py-1.5 px-3 rounded-lg">
                            Tu repartidor asignado es: {order.motorista}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Items summary */}
                    <div className="bg-stone-50 rounded-xl p-3 space-y-1 text-xs text-gray-700">
                      {(order.items || []).map((it, i) => (
                        <div key={i} className="flex justify-between">
                          <span>
                            <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                          </span>
                          <span className="font-medium">{formatL(it.precio * it.cantidad)}</span>
                        </div>
                      ))}
                      <div className="pt-1.5 mt-1.5 border-t border-stone-200 flex justify-between text-[11px] text-gray-500">
                        <span>Entrega en: {order.direccion}</span>
                        <span>Incluye 15% ISV</span>
                      </div>
                    </div>

                    {/* WhatsApp button */}
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={buildWhatsappUrl(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Enviar comprobante o escribir por WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar (only on Pedir ahora) */}
      {activeTab === 'ahora' && totalUnidades > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200 shadow-2xl">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-gray-500">
                {totalUnidades} {totalUnidades === 1 ? 'pizza' : 'pizzas'} · Incluye 15% ISV
              </div>
              <div className="text-lg font-extrabold text-[#1B4332] leading-tight">
                {formatL(total)}
              </div>
            </div>
            <button
              onClick={() => {
                setFormError('');
                setShowCheckout(true);
              }}
              className="px-5 py-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm flex items-center gap-2 shadow-md transition"
            >
              <span>Confirmar pedido</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-stone-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Confirmar tu pedido</h3>
                <p className="text-xs text-gray-500">
                  Tus datos llegan directo a nuestra caja para validación rápida.
                </p>
              </div>
              <button
                onClick={() => setShowCheckout(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnviarPedidoAhora} className="p-5 space-y-4">
              {/* Summary */}
              <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200 space-y-1.5">
                {cartItems.map((it) => (
                  <div
                    key={`${it.pizzaId}-${it.tamano}`}
                    className="flex justify-between text-xs text-gray-700"
                  >
                    <span>
                      <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                    </span>
                    <span className="font-semibold">{formatL(it.precio * it.cantidad)}</span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-stone-200 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>{formatL(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>ISV (15%)</span>
                    <span>{formatL(isv)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#1B4332] pt-1">
                    <span>Total a pagar</span>
                    <span>{formatL(total)}</span>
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
                  <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+504 9988-1122"
                      className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1">
                      <FileText className="w-3.5 h-3.5 text-gray-400" />
                      RTN (opcional)
                    </label>
                    <input
                      type="text"
                      value={rtn}
                      onChange={(e) => setRtn(e.target.value)}
                      placeholder="Solo si ocupas factura con RTN"
                      className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    Dirección exacta de entrega *
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Colonia, calle, número de casa o punto de referencia"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Forma de pago
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Efectivo', 'Transferencia bancaria', 'Tarjeta (POS)'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMetodoPago(m)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                          metodoPago === m
                            ? 'bg-[#1B4332] text-white border-[#1B4332]'
                            : 'bg-white text-gray-700 border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {metodoPago === 'Transferencia bancaria' && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <p className="text-[11px] text-emerald-900">
                      Puedes anotar el número de referencia aquí o enviar la captura por WhatsApp al
                      confirmar tu pedido.
                    </p>
                    <input
                      type="text"
                      value={referenciaPago}
                      onChange={(e) => setReferenciaPago(e.target.value)}
                      placeholder="N° de referencia de transferencia (opcional)"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-emerald-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Indicaciones adicionales (opcional)
                  </label>
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej. Sin cebolla, tocar el portón blanco"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm shadow-md transition disabled:opacity-60"
              >
                {submitting ? 'Enviando a caja...' : `Enviar pedido · ${formatL(total)}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Connection Config Modal */}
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
                className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Si entraste escaneando el código QR del sistema, esto ya queda conectado
              automáticamente. También puedes pegar aquí tu enlace de Firebase Realtime Database
              para pruebas manuales.
            </p>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Enlace de Firebase Realtime Database
              </label>
              <input
                type="url"
                value={tempFbUrl}
                onChange={(e) => setTempFbUrl(e.target.value)}
                placeholder="https://arte-y-pizza-xxxxx-default-rtdb.firebaseio.com"
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowConfig(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-stone-100"
              >
                Cerrar
              </button>
              <button
                onClick={saveConfig}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-semibold hover:bg-[#143326]"
              >
                Guardar conexión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
