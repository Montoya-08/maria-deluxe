import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Package, ShieldCheck, User as UserIcon, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { localStore } from '../services/localStore';
import type { Order } from '../types';
import { COLOMBIA_DEPARTMENTS, formatCop } from '../utils/format';

export default function AccountPage() {
  const { user, login, register, logout, refreshUser, notify } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileDepartment, setProfileDepartment] = useState(user?.department || 'Bogotá D.C.');
  const [profileCity, setProfileCity] = useState(user?.city || '');
  const [profileAddress, setProfileAddress] = useState(user?.address || '');

  useEffect(() => {
    if (!user) return;
    setProfileName(user.fullName || '');
    setProfilePhone(user.phone || '');
    setProfileDepartment(user.department || 'Bogotá D.C.');
    setProfileCity(user.city || '');
    setProfileAddress(user.address || '');
    localStore
      .getMyOrders()
      .then((res) => setOrders(res.orders))
      .catch(() => {});
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(email, password);
        notify('¡Bienvenida de nuevo a María Deluxe!');
      } else {
        await register({ email, password, fullName, phone });
        notify('Tu cuenta María Deluxe ha sido creada.');
      }
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await localStore.updateMe({
        fullName: profileName,
        phone: profilePhone,
        department: profileDepartment,
        city: profileCity,
        address: profileAddress,
      });
      await refreshUser();
      notify('Datos de envío actualizados.');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  if (!user) {
    return (
      <div className="luxury-gradient-bg min-h-screen px-4 pt-36 pb-20">
        <div className="mx-auto max-w-md rounded-[30px] border border-[#C9A465]/35 bg-white p-8 shadow-xl">
          <div className="text-center">
            <img
              src="/assets/md-logo.png"
              alt="MD"
              className="mx-auto h-14 w-auto object-contain"
            />
            <h1 className="font-serif-editorial mt-3 text-3xl font-semibold text-[#1D181A]">
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </h1>
            <p className="mt-1 text-xs text-[#6C5D62]">
              Accede a tus pedidos, favoritos y beneficios María Deluxe.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-full bg-[#F5EDE4] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full py-2 transition ${
                mode === 'login' ? 'bg-[#1D181A] text-white' : 'text-[#6C5D62]'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-full py-2 transition ${
                mode === 'register' ? 'bg-[#1D181A] text-white' : 'text-[#6C5D62]'
              }`}
            >
              Registrarme
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Nombre completo
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Camila Restrepo"
                    className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-3 text-sm outline-none focus:border-[#B56279]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="3001234567"
                    className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-3 text-sm outline-none focus:border-[#B56279]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Correo electrónico
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-3 text-sm outline-none focus:border-[#B56279]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Contraseña
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-3 text-sm outline-none focus:border-[#B56279]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D181A] py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-md transition hover:bg-[#B56279] disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5 text-[#E4CBA0]" />
              {submitting
                ? 'Procesando...'
                : mode === 'login'
                  ? 'Ingresar a mi cuenta'
                  : 'Crear mi cuenta'}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#EBD5C8] bg-[#FCF9F5] p-3.5 text-[11px] text-[#6C5D62]">
            <p className="font-semibold text-[#1D181A]">Tu cuenta María Deluxe</p>
            <p className="mt-1">
              Inicia sesión o crea una cuenta para guardar tus favoritos y consultar tus pedidos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EBD5C8] pb-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7DCE4] text-[#1D181A]">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif-editorial text-3xl font-semibold text-[#1D181A]">
                Hola, {user.fullName || user.email}
              </h1>
              <p className="text-xs text-[#6C5D62]">
                {user.email} · Rol: <strong className="uppercase">{user.role}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-2 rounded-full bg-[#1D181A] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#E4CBA0] uppercase transition hover:bg-[#B56279] hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Ir al Panel Admin
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 rounded-full border border-[#EBD5C8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D181A] hover:border-[#B56279]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Profile Form */}
          <form
            onSubmit={handleProfileSave}
            className="space-y-4 rounded-[26px] border border-[#EBD5C8] bg-white p-6 shadow-xs lg:col-span-5"
          >
            <h2 className="font-serif-editorial text-2xl font-semibold">Mis datos de envío</h2>
            <div>
              <label className="text-xs font-semibold text-[#6C5D62]">Nombre</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#6C5D62]">WhatsApp</label>
              <input
                type="text"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#6C5D62]">Departamento</label>
                <select
                  value={profileDepartment}
                  onChange={(e) => setProfileDepartment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3 py-2.5 text-sm outline-none"
                >
                  {COLOMBIA_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#6C5D62]">Ciudad</label>
                <input
                  type="text"
                  value={profileCity}
                  onChange={(e) => setProfileCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#6C5D62]">Dirección</label>
              <input
                type="text"
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#1D181A] px-6 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B56279]"
            >
              Guardar cambios
            </button>
          </form>

          {/* Orders History */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif-editorial flex items-center gap-2 text-2xl font-semibold">
              <Package className="h-5 w-5 text-[#9C763B]" />
              Historial de pedidos
            </h2>
            {orders.length === 0 ? (
              <div className="rounded-[26px] border border-[#EBD5C8] bg-white p-8 text-center text-sm text-[#6C5D62]">
                Aún no tienes pedidos registrados.
              </div>
            ) : (
              orders.map((ord) => (
                <Link
                  key={ord.id}
                  to={`/pedido/${ord.reference}`}
                  className="block rounded-2xl border border-[#EBD5C8] bg-white p-5 transition hover:border-[#C9A465]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#1D181A]">{ord.reference}</span>
                    <span className="rounded-full bg-[#F7DCE4] px-3 py-1 text-[11px] font-semibold uppercase text-[#1D181A]">
                      {ord.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6C5D62]">
                    {new Date(ord.createdAt).toLocaleDateString('es-CO')} · {ord.items.length}{' '}
                    productos · {ord.paymentMethod}
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#9C763B]">
                    {formatCop(ord.totalCop)} COP
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
