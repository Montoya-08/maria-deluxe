import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  FolderKanban,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  Edit3,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { localStore } from '../services/localStore';
import type {
  AdminStats,
  Category,
  Coupon,
  Model3DType,
  Order,
  OrderStatus,
  Product,
  UserProfile,
} from '../types';
import { formatCop } from '../utils/format';

type AdminTab = 'resumen' | 'productos' | 'categorias' | 'pedidos' | 'cupones' | 'clientes';

const ORDER_STATUSES: OrderStatus[] = [
  'pendiente',
  'pagado',
  'enviado',
  'entregado',
  'rechazado',
  'cancelado',
];

const MODEL_3D_OPTIONS: Array<{ value: '' | Model3DType; label: string }> = [
  { value: '', label: 'Sin modelo 3D' },
  { value: 'nail_polish', label: 'Esmalte de uñas 3D' },
  { value: 'lipstick', label: 'Labial Velvet 3D' },
  { value: 'serum', label: 'Sérum / Base Gotero 3D' },
  { value: 'compact', label: 'Polvo Compacto / Rubor 3D' },
  { value: 'palette', label: 'Paleta de Sombras 3D' },
  { value: 'cream_jar', label: 'Tarro Crema / Mascarilla 3D' },
  { value: 'mascara', label: 'Pestañina / Corrector 3D' },
  { value: 'hair_bottle', label: 'Botella Capilar / Limpiador 3D' },
  { value: 'brush', label: 'Brocha / Herramienta 3D' },
  { value: 'perfume', label: 'Frasco Cristal / Tónico 3D' },
  { value: 'toothpaste', label: 'Crema Dental 3D' },
];

export default function AdminPage() {
  const { user, authLoading, products, categories, refreshCatalog, notify } = useStore();
  const [tab, setTab] = useState<AdminTab>('resumen');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [customers, setCustomers] = useState<
    Array<UserProfile & { ordersCount: number; totalSpentCop: number }>
  >([]);

  // Product Form Modal/Drawer State
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form
  const [newCategory, setNewCategory] = useState<Partial<Category>>({
    name: '',
    slug: '',
    subtitle: '',
    description: '',
    imageUrl: '/assets/md-logo.png',
    isFeatured: true,
  });

  // Coupon Form
  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minPurchaseCop: 50000,
    isActive: true,
  });

  const loadAdminData = useCallback(async () => {
    try {
      const [statsRes, ordRes, coupRes, custRes] = await Promise.all([
        localStore.getAdminStats(),
        localStore.getAdminOrders(),
        localStore.getAdminCoupons(),
        localStore.getAdminCustomers(),
      ]);
      setStats(statsRes.stats);
      setOrders(ordRes.orders);
      setCoupons(coupRes.coupons);
      setCustomers(custRes.customers);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }, [notify]);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadAdminData();
    }
  }, [user, loadAdminData]);

  if (authLoading) {
    return (
      <div className="pt-40 text-center text-sm text-[#6C5D62]">Verificando permisos...</div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 pt-36 pb-24 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-[#B56279]" />
        <h1 className="font-serif-editorial mt-4 text-4xl font-semibold text-[#1D181A]">
          Acceso exclusivo para administradores
        </h1>
        <p className="mt-2 text-sm text-[#6C5D62]">
          Inicia sesión con una cuenta de administrador para gestionar productos, inventario,
          pedidos y cupones de María Deluxe.
        </p>
        <Link
          to="/cuenta"
          className="mt-6 inline-block rounded-full bg-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      const res = await localStore.uploadImage(file);
      setEditingProduct((prev) =>
        prev ? { ...prev, images: [res.url, ...(prev.images || [])] } : prev
      );
      notify('Imagen subida correctamente.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.categorySlug) return;
    try {
      await localStore.saveProduct(editingProduct);
      notify('Producto guardado en el catálogo.');
      setEditingProduct(null);
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('¿Eliminar este producto del catálogo?')) return;
    await localStore.deleteProduct(id);
    notify('Producto eliminado.');
    await Promise.all([refreshCatalog(), loadAdminData()]);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name) return;
    const slug =
      newCategory.slug ||
      newCategory.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-');
    await localStore.saveCategory({ ...newCategory, slug });
    setNewCategory({
      name: '',
      slug: '',
      subtitle: '',
      description: '',
      imageUrl: '/assets/md-logo.png',
      isFeatured: true,
    });
    notify('Categoría guardada.');
    await refreshCatalog();
  };

  const handleOrderStatus = async (reference: string, status: OrderStatus) => {
    await localStore.updateOrderStatus(reference, status);
    notify(`Pedido ${reference} actualizado a "${status}".`);
    await loadAdminData();
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code) return;
    await localStore.saveCoupon(newCoupon);
    setNewCoupon({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 10,
      minPurchaseCop: 50000,
      isActive: true,
    });
    notify('Cupón creado.');
    await loadAdminData();
  };

  const maxCategoryRevenue = Math.max(
    1,
    ...(stats?.revenueByCategory.map((c) => c.revenueCop) || [1])
  );

  return (
    <div className="min-h-screen bg-[#FCF9F5] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EBD5C8] pb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
              Atelier Privado María Deluxe
            </p>
            <h1 className="font-serif-editorial mt-1 text-4xl font-semibold text-[#1D181A]">
              Panel Administrativo
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setTab('productos');
              setEditingProduct({
                name: '',
                brand: 'María Deluxe',
                categorySlug: categories[0]?.slug || 'labiales',
                shortDescription: '',
                description: '',
                priceCop: 34900,
                compareAtPriceCop: null,
                stock: 20,
                isFeatured: true,
                isNew: true,
                model3dType: 'lipstick',
                images: ['/assets/md-logo.png'],
                variants: [
                  {
                    id: `var-${Date.now()}`,
                    name: 'Rosa Pastel',
                    hexColor: '#E88CB4',
                    sku: `MD-${Math.floor(100 + Math.random() * 900)}`,
                    stock: 20,
                  },
                ],
              });
            }}
            className="flex items-center gap-2 rounded-full bg-[#1D181A] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
          >
            <Plus className="h-4 w-4 text-[#E4CBA0]" />
            Nuevo producto
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'resumen' as const, label: 'Estadísticas', icon: BarChart3 },
            { id: 'productos' as const, label: `Productos (${products.length})`, icon: ShoppingBag },
            { id: 'categorias' as const, label: `Categorías (${categories.length})`, icon: FolderKanban },
            { id: 'pedidos' as const, label: `Pedidos (${orders.length})`, icon: Package },
            { id: 'cupones' as const, label: `Cupones (${coupons.length})`, icon: Tag },
            { id: 'clientes' as const, label: `Clientes (${customers.length})`, icon: Users },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                tab === id
                  ? 'bg-[#1D181A] text-[#E4CBA0] shadow-sm'
                  : 'border border-[#EBD5C8] bg-white text-[#1D181A] hover:border-[#C9A465]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* ==================== TAB 1: RESUMEN Y ESTADÍSTICAS ==================== */}
        {tab === 'resumen' && stats && (
          <div className="mt-8 space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Ventas Totales',
                  value: `${formatCop(stats.totalRevenueCop)} COP`,
                  sub: `${stats.paidOrdersCount} pedidos pagados`,
                },
                {
                  title: 'Ticket Promedio',
                  value: `${formatCop(stats.averageOrderCop)} COP`,
                  sub: `${stats.totalOrdersCount} pedidos totales`,
                },
                {
                  title: 'Catálogo Activo',
                  value: String(stats.totalProducts),
                  sub: `${stats.lowStockProducts.length} con stock bajo`,
                },
                {
                  title: 'Clientas Registradas',
                  value: String(stats.totalCustomers),
                  sub: 'Comunidad María Deluxe',
                },
              ].map((kpi) => (
                <div
                  key={kpi.title}
                  className="rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs"
                >
                  <p className="text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                    {kpi.title}
                  </p>
                  <p className="font-serif-editorial mt-2 text-3xl font-bold text-[#1D181A]">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-[#6C5D62]">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs lg:col-span-7">
                <h2 className="font-serif-editorial flex items-center gap-2 text-2xl font-semibold">
                  <TrendingUp className="h-5 w-5 text-[#B56279]" />
                  Ingresos por categoría
                </h2>
                <div className="mt-5 space-y-4">
                  {stats.revenueByCategory.length === 0 ? (
                    <p className="text-sm text-[#6C5D62]">Sin ventas registradas aún.</p>
                  ) : (
                    stats.revenueByCategory.map((item) => {
                      const pct = Math.round((item.revenueCop / maxCategoryRevenue) * 100);
                      return (
                        <div key={item.category}>
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{item.category}</span>
                            <span>{formatCop(item.revenueCop)} COP</span>
                          </div>
                          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F5EDE4]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#E8A5B8] to-[#C9A465]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs lg:col-span-5">
                <h2 className="font-serif-editorial text-2xl font-semibold">
                  Alertas de inventario bajo
                </h2>
                <div className="mt-4 space-y-3">
                  {stats.lowStockProducts.length === 0 ? (
                    <p className="text-sm text-[#226B45]">
                      Todo el inventario tiene niveles óptimos (+10 unidades).
                    </p>
                  ) : (
                    stats.lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-[#1D181A]">{p.name}</span>
                        <span className="rounded-full bg-[#FBEAEA] px-2.5 py-0.5 font-bold text-[#A23535]">
                          {p.stock} uds
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: PRODUCTOS CRUD ==================== */}
        {tab === 'productos' && (
          <div className="mt-8 space-y-6">
            {editingProduct && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-[26px] border border-[#C9A465]/40 bg-white p-6 shadow-md"
              >
                <div className="flex items-center justify-between border-b border-[#EBD5C8] pb-4">
                  <h2 className="font-serif-editorial text-2xl font-semibold">
                    {editingProduct.id ? 'Editar producto' : 'Crear nuevo producto'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-xs font-semibold text-[#B56279] hover:underline"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Nombre *</label>
                    <input
                      required
                      type="text"
                      value={editingProduct.name || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Línea / Marca</label>
                    <input
                      type="text"
                      value={editingProduct.brand || 'María Deluxe'}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, brand: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Logo de marca (URL)</label>
                    <input
                      type="text"
                      value={editingProduct.brandLogo || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, brandLogo: e.target.value || null })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Categoría *</label>
                    <select
                      value={editingProduct.categorySlug || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, categorySlug: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Precio COP *</label>
                    <input
                      required
                      type="number"
                      value={editingProduct.priceCop || 0}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, priceCop: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">
                      Precio anterior (descuento)
                    </label>
                    <input
                      type="number"
                      value={editingProduct.compareAtPriceCop || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          compareAtPriceCop: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Inventario *</label>
                    <input
                      required
                      type="number"
                      value={editingProduct.stock ?? 0}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6C5D62]">Modelo 3D</label>
                    <select
                      value={editingProduct.model3dType || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          model3dType: (e.target.value || null) as Model3DType | null,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    >
                      {MODEL_3D_OPTIONS.map((m) => (
                        <option key={m.label} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-[#6C5D62]">
                      Descripción corta
                    </label>
                    <input
                      type="text"
                      value={editingProduct.shortDescription || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-semibold text-[#6C5D62]">
                      Descripción completa
                    </label>
                    <textarea
                      rows={2}
                      value={editingProduct.description || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-semibold text-[#6C5D62]">
                      Subir fotografía del producto
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C9A465] bg-[#F5EDE4] px-4 py-2 text-xs font-semibold text-[#1D181A]">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingImage ? 'Subiendo...' : 'Subir imagen'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleImageUpload(f);
                          }}
                        />
                      </label>
                      {editingProduct.images?.[0] && (
                        <img
                          src={editingProduct.images[0]}
                          alt="Preview"
                          className="h-12 w-12 rounded-xl object-cover"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#EBD5C8] pt-4">
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isFeatured)}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                        }
                      />
                      Destacado
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isBestseller)}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isBestseller: e.target.checked })
                        }
                      />
                      Más vendido
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isNew)}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isNew: e.target.checked })
                        }
                      />
                      Etiqueta Nuevo
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#1D181A] px-7 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B56279]"
                  >
                    Guardar producto
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-[24px] border border-[#EBD5C8] bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EBD5C8] bg-[#FCF9F5] text-xs uppercase text-[#6C5D62]">
                  <tr>
                    <th className="px-5 py-3.5">Producto</th>
                    <th className="px-4 py-3.5">Categoría</th>
                    <th className="px-4 py-3.5">Precio</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EDE4]">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FCF9F5]">
                      <td className="flex items-center gap-3 px-5 py-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#1D181A]">{p.name}</p>
                          <p className="text-xs text-[#6C5D62]">{p.brand}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs uppercase text-[#6C5D62]">
                        {p.categorySlug}
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatCop(p.priceCop)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            p.stock <= 10
                              ? 'bg-[#FBEAEA] text-[#A23535]'
                              : 'bg-[#E9F5EE] text-[#226B45]'
                          }`}
                        >
                          {p.stock} uds
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="rounded-full p-1.5 text-[#1D181A] hover:bg-[#F7DCE4]"
                            title="Editar"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="rounded-full p-1.5 text-[#B56279] hover:bg-[#FBEAEA]"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CATEGORÍAS ==================== */}
        {tab === 'categorias' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveCategory}
              className="space-y-4 rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs lg:col-span-4"
            >
              <h2 className="font-serif-editorial text-2xl font-semibold">Nueva categoría</h2>
              <input
                required
                type="text"
                value={newCategory.name || ''}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                placeholder="Nombre (ej. Fragancias)"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                type="text"
                value={newCategory.subtitle || ''}
                onChange={(e) => setNewCategory({ ...newCategory, subtitle: e.target.value })}
                placeholder="Subtítulo editorial"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
              <textarea
                rows={2}
                value={newCategory.description || ''}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                placeholder="Descripción"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#1D181A] py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B56279]"
              >
                Guardar categoría
              </button>
            </form>

            <div className="space-y-3 lg:col-span-8">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-2xl border border-[#EBD5C8] bg-white p-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#1D181A]">{cat.name}</p>
                      <p className="text-xs text-[#6C5D62]">/{cat.slug} · {cat.subtitle}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await localStore.deleteCategory(cat.id);
                      notify('Categoría eliminada.');
                      await refreshCatalog();
                    }}
                    className="rounded-full p-2 text-[#B56279] hover:bg-[#FBEAEA]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PEDIDOS ==================== */}
        {tab === 'pedidos' && (
          <div className="mt-8 space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-[24px] border border-[#EBD5C8] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-[#1D181A]">{ord.reference}</span>
                      <span className="rounded-full bg-[#F5EDE4] px-2.5 py-0.5 text-[11px] font-semibold text-[#9C763B]">
                        {ord.paymentMethod}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6C5D62]">
                      {ord.customerName} ({ord.customerEmail}) · {ord.shippingCity},{' '}
                      {ord.shippingDepartment}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-base font-bold text-[#1D181A]">
                      {formatCop(ord.totalCop)} COP
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        handleOrderStatus(ord.reference, e.target.value as OrderStatus)
                      }
                      className="rounded-full border border-[#C9A465] bg-[#FCF9F5] px-3.5 py-1.5 text-xs font-semibold uppercase outline-none"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 5: CUPONES ==================== */}
        {tab === 'cupones' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveCoupon}
              className="space-y-4 rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs lg:col-span-4"
            >
              <h2 className="font-serif-editorial text-2xl font-semibold">Crear cupón</h2>
              <input
                required
                type="text"
                value={newCoupon.code || ''}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
                }
                placeholder="Código (ej. ROSA20)"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm uppercase outline-none"
              />
              <input
                type="text"
                value={newCoupon.description || ''}
                onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                placeholder="Descripción del beneficio"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newCoupon.discountType}
                  onChange={(e) =>
                    setNewCoupon({
                      ...newCoupon,
                      discountType: e.target.value as 'percentage' | 'fixed',
                    })
                  }
                  className="rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3 py-2.5 text-sm outline-none"
                >
                  <option value="percentage">Porcentaje (%)</option>
                  <option value="fixed">Valor fijo (COP)</option>
                </select>
                <input
                  required
                  type="number"
                  value={newCoupon.discountValue || 0}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })
                  }
                  className="rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <input
                type="number"
                value={newCoupon.minPurchaseCop || 0}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, minPurchaseCop: Number(e.target.value) })
                }
                placeholder="Compra mínima COP"
                className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#1D181A] py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B56279]"
              >
                Guardar cupón
              </button>
            </form>

            <div className="space-y-3 lg:col-span-8">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EBD5C8] bg-white p-4"
                >
                  <div>
                    <p className="font-bold text-[#1D181A]">
                      {c.code} ·{' '}
                      <span className="text-[#B56279]">
                        {c.discountType === 'percentage'
                          ? `${c.discountValue}%`
                          : formatCop(c.discountValue)}
                      </span>
                    </p>
                    <p className="text-xs text-[#6C5D62]">
                      {c.description} · Mínimo: {formatCop(c.minPurchaseCop)} · Usos: {c.usedCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await localStore.saveCoupon({ ...c, isActive: !c.isActive });
                        await loadAdminData();
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        c.isActive
                          ? 'bg-[#E9F5EE] text-[#226B45]'
                          : 'bg-[#F5EDE4] text-[#6C5D62]'
                      }`}
                    >
                      {c.isActive ? 'Activo' : 'Pausado'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await localStore.deleteCoupon(c.id);
                        await loadAdminData();
                      }}
                      className="rounded-full p-2 text-[#B56279] hover:bg-[#FBEAEA]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 6: CLIENTES ==================== */}
        {tab === 'clientes' && (
          <div className="mt-8 overflow-x-auto rounded-[24px] border border-[#EBD5C8] bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBD5C8] bg-[#FCF9F5] text-xs uppercase text-[#6C5D62]">
                <tr>
                  <th className="px-5 py-3.5">Cliente</th>
                  <th className="px-4 py-3.5">Correo</th>
                  <th className="px-4 py-3.5">Ciudad</th>
                  <th className="px-4 py-3.5">Pedidos</th>
                  <th className="px-4 py-3.5">Total Invertido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EDE4]">
                {customers.map((cust) => (
                  <tr key={cust.id}>
                    <td className="px-5 py-3 font-semibold text-[#1D181A]">
                      {cust.fullName || 'Sin nombre'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6C5D62]">{cust.email}</td>
                    <td className="px-4 py-3 text-xs">
                      {cust.city ? `${cust.city}, ${cust.department}` : '—'}
                    </td>
                    <td className="px-4 py-3">{cust.ordersCount}</td>
                    <td className="px-4 py-3 font-semibold text-[#9C763B]">
                      {formatCop(cust.totalSpentCop)} COP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
