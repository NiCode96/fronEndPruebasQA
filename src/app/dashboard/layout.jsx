"use client";
import { useState, useEffect } from "react";
import { Michroma } from "next/font/google";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import Image from "next/image";


const michroma = Michroma({
  weight: "400",
  subsets: ["latin"],
});

export default function DashboardLayout({ children }) {
  const [autenticado, setAutenticado] = useState(false);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [usuarioAutenticado, setUsuarioAutenticado] = useState("");
  const [rol, setRol] = useState("");
  const [open, setOpen] = useState(false);
  const [checkingLogin, setCheckingLogin] = useState(true);
  const [showExpirationWarning, setShowExpirationWarning] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const navItemClass = (href) =>
    `${pathname && pathname.startsWith(href) ? "bg-white text-gray-900 shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"} flex items-center gap-3 w-full rounded-lg px-4 py-3 transition-colors`;

  const Sidebar = () => (
    <>
      <div className="mb-6">
        <div className="text-center">
          <h1 className={`${michroma.className} text-3xl md:text-4xl font-extrabold tracking-wider text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]`}>
            Medify
          </h1>
          <h2 className={`${michroma.className} text-sm md:text-base tracking-wide text-white/80`}>
            Clínica en la Nube
          </h2>
        </div>
      </div>

      <nav>
        <div className="text-[10px] uppercase tracking-widest text-white/40 px-2 mb-2">Módulos</div>
        <ul className="flex flex-col gap-1">
          <li>
            <Link className={navItemClass("/dashboard/Calendario")} href="/dashboard/Calendario">
              Modulo Agenda
            </Link>
          </li>
          <li>
            <Link className={navItemClass("/dashboard/GestionAgendas")} href="/dashboard/GestionAgendas">
              Gestión de Agendas
            </Link>
          </li>
          <li>
            <Link className={navItemClass("/dashboard/GestionPaciente")} href="/dashboard/GestionPaciente">
              Ingreso de Pacientes
            </Link>
          </li>
          <li>
            <Link className={navItemClass("/dashboard/FichaClinica")} href="/dashboard/FichaClinica">
              Ficha Clinica
            </Link>
          </li>

        </ul>

        <div className="text-[10px] uppercase tracking-widest text-white/40 px-2 mt-6 mb-2">Ajustes</div>
        <ul className="flex flex-col gap-1">
          <li>
            <button
              className={`flex items-center justify-between w-full rounded-lg px-4 py-3 text-left transition-colors ${open ? "bg-white text-gray-900" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
              onClick={() => setOpen(!open)}
              type="button"
            >
              <span className="flex items-center gap-3">
                Ajustes Página Web
              </span>
            </button>
            {open && (
              <ul className="ml-2 border-l border-white/10 pl-4 mt-2 flex flex-col gap-1">
                <li>
                  <Link className={navItemClass("/dashboard/EdicionTextos")} href="/dashboard/EdicionTextos">
                    Edición de Pagina Principal
                  </Link>
                </li>
                <li>
                  <Link className={navItemClass("/dashboard/Publicaciones")} href="/dashboard/Publicaciones">
                    Gestión de Publicaciones
                  </Link>
                </li>
              </ul>
            )}
          </li>
          {rol === "admin" && (
            <li>
              <Link className={navItemClass("/dashboard/registrarUsuario")} href="/dashboard/registrarUsuario">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM2 20a8 8 0 0 1 16 0"/></svg>
                Registrar Usuario
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <div className="mt-8">
        <Link 
          href="/"
          className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-4 py-3 text-white hover:bg-white/[0.06] transition-all duration-300 shadow-sm"
        >
          Ver Página Principal
        </Link>
      </div>

      <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white/80">{usuarioAutenticado || "Usuario"}</div>
            <div className="text-[11px] text-white/50">{rol || "usuario"}</div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-white text-sm font-medium hover:bg-blue-700 shadow transition"
          >
            Cerrar sesión
          </button>
        </div>
        <div className="mt-3 text-[11px] text-white/50">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              onChange={(e) => toggleSessionPersistence(!e.target.checked)}
              className="w-3 h-3 rounded"
            />
            Cerrar sesión al cerrar navegador
          </label>
        </div>
      </div>
    </>
  );

  useEffect(() => {
    const checkAuthentication = async () => {
      const usuarioStr = localStorage.getItem("usuario");
      const token = localStorage.getItem("token");
      const sessionExpiry = localStorage.getItem("sessionExpiry");
      
      // Verificar si la sesión ha expirado
      if (sessionExpiry && new Date().getTime() > parseInt(sessionExpiry)) {
        console.log('⏰ Sesión expirada, limpiando datos...');
        handleLogout();
        setCheckingLogin(false);
        return;
      }
      
      if (usuarioStr && usuarioStr !== "undefined" && token) {
        try {
          // Validar token con el backend
          const response = await fetch('http://localhost:3001/auth/validate', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const userObj = JSON.parse(usuarioStr);
            setAutenticado(true);
            setUsuarioAutenticado(userObj.nombre || userObj.correo);
            setRol(userObj.rol || "");
            
            // Extender la sesión por 2 horas más
            const newExpiry = new Date().getTime() + (2 * 60 * 60 * 1000);
            localStorage.setItem("sessionExpiry", newExpiry.toString());
          } else {
            console.log('Token inválido, limpiando sesión...');
            handleLogout();
          }
        } catch (error) {
          console.error('Error validando token:', error);
          handleLogout();
        }
      } else {
        setAutenticado(false);
        setUsuarioAutenticado("");
        setRol("");
      }
      setCheckingLogin(false);
    };
    
    checkAuthentication();
    
    // Verificar expiración cada 5 minutos
    const interval = setInterval(() => {
      const sessionExpiry = localStorage.getItem("sessionExpiry");
      if (sessionExpiry) {
        const timeLeft = parseInt(sessionExpiry) - new Date().getTime();
        
        // Si quedan menos de 10 minutos, mostrar aviso
        if (timeLeft > 0 && timeLeft < 10 * 60 * 1000) {
          setShowExpirationWarning(true);
        }
        
        // Si ya expiró, cerrar sesión
        if (timeLeft <= 0) {
          console.log('Sesión expirada por intervalo...');
          handleLogout();
        }
      }
    }, 5 * 60 * 1000); // 5 minutos
    
    // Detectar cierre de ventana/pestaña
    const handleBeforeUnload = (e) => {
      // En navegadores modernos, usar sessionStorage en lugar de localStorage
      // para datos que deben eliminarse al cerrar el navegador
      const shouldClearOnClose = localStorage.getItem("clearSessionOnClose");
      if (shouldClearOnClose === "true") {
        localStorage.removeItem("usuario");
        localStorage.removeItem("token");
        localStorage.removeItem("sessionExpiry");
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoadingLogin(true);
    try {
      const res = await fetch('http://localhost:3001/auth/login', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contraseña: clave }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Usuario o clave incorrectos");
        setLoadingLogin(false);
        return;
      }
      // Usar data.user (no data.usuario)
      setAutenticado(true);
      setUsuarioAutenticado(data.user.nombre || data.user.correo);
      setRol(data.user.rol || "");
      localStorage.setItem("usuario", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
      // Establecer expiración de sesión (2 horas)
      const sessionExpiry = new Date().getTime() + (2 * 60 * 60 * 1000);
      localStorage.setItem("sessionExpiry", sessionExpiry.toString());
      // Por defecto, cerrar sesión al cerrar navegador
      localStorage.setItem("clearSessionOnClose", "true");
      console.log('Sesión iniciada, expira en 2 horas');
      setLoadingLogin(false);
    } catch (err) {
      setError("Error de conexión");
      setLoadingLogin(false);
    }
  };

  const handleLogout = () => {
    console.log('🚪 Cerrando sesión...');
    setAutenticado(false);
    setCorreo("");
    setClave("");
    setUsuarioAutenticado("");
    setRol("");
    
    // Limpiar todo el localStorage relacionado con la sesión
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    localStorage.removeItem("sessionExpiry");
    
    // Opcional: limpiar todo el localStorage
    // localStorage.clear();
    
    router.push("/dashboard");
  };

  const extenderSesion = () => {
    const newExpiry = new Date().getTime() + (2 * 60 * 60 * 1000);
    localStorage.setItem("sessionExpiry", newExpiry.toString());
    setShowExpirationWarning(false);
    console.log('⏰ Sesión extendida por 2 horas más');
  };

  const toggleSessionPersistence = (persist) => {
    if (persist) {
      localStorage.removeItem("clearSessionOnClose");
    } else {
      localStorage.setItem("clearSessionOnClose", "true");
    }
  };

  if (checkingLogin) {
    return null;
  }

  if (!autenticado) {
    return (
      <div className="relative min-h-[100dvh] flex items-center justify-center overflow-x-hidden bg-transparent">
        {/* Fondo global fijo para evitar franjas blancas en el borde inferior */}
        <div className="fixed inset-0 -z-10 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
        {/* Background accents */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-5xl px-6 pb-12">
          <div className="grid gap-8 lg:grid-cols-2 items-center pb-6">
            {/* Left: Brand + value prop */}
            <div className="hidden lg:flex lg:flex-col lg:items-center lg:text-center">
              <div className="mb-6 flex items-center justify-center gap-3 overflow-visible">
                <div className="relative h-16 w-30 shrink-0">
                  <Image src="/medify.png" alt="Medify" fill sizes="120px" className="object-contain" />
                </div>
                <h1 className={`${michroma.className} text-5xl font-extrabold leading-[1.2] whitespace-nowrap tracking-wider bg-gradient-to-r from-blue-300 via-cyan-200 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(56,189,248,0.25)] pb-0.5`}>Medify</h1>
              </div>

              <h2 className={`${michroma.className} text-white text-3xl font-semibold leading-tight mt-1`}>Gestión clínica en la nube, segura y veloz</h2>
              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                  <span>Agenda de pacientes</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3"/></svg>
                  <span>Horarios de atención</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h18M3 10h18M3 16h18"/></svg>
                  <span>Página web</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6l4 2"/></svg>
                  <span>Fichas clínicas en la nube</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8"/></svg>
                  <span>Recordatorios por correo</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M22 8.52v6.96a2 2 0 01-1.1 1.79l-6.3 3.15a2 2 0 01-1.8 0l-6.3-3.15A2 2 0 013 15.48V8.52a2 2 0 011.1-1.79l6.3-3.15a2 2 0 011.8 0l6.3 3.15A2 2 0 0122 8.52z"/></svg>
                  <span>Recordatorios WhatsApp</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-2.21 0-4 1.79-4 4v6h8v-6c0-2.21-1.79-4-4-4z"/></svg>
                  <span>Pasarela de pago</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                  <span>Soporte exclusivo y acompañamiento</span>
                </li>
                <li className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/80 text-sm sm:col-span-2">
                  <svg className="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7h18M3 12h12M3 17h8"/></svg>
                  <span>Tu propia página (no aplicaciones genéricas)</span>
                </li>
              </ul>
              <p className="mt-6 mb-10 text-white/75 text-sm leading-relaxed max-w-xl">
                Lleva la atención de tus pacientes al siguiente nivel con la clínica en la nube. Libérate de la gestión manual y automatiza tus procesos: enfócate en la atención, nosotros nos encargamos del resto.
              </p>

            </div>

            {/* Right: Auth card */}
            <div>
              {/* Brand (mobile) */}
              <div className="mb-6 flex flex-col items-center justify-center gap-1 lg:hidden">
                <div className="flex items-center gap-3">
                  <div className="relative h-20 w-20">
                    <Image src="/medify.png" alt="Medify" fill sizes="80px" className="object-contain" />
                  </div>
                  <h1 className={`${michroma.className} text-2xl font-semibold tracking-wider text-white`}>Medify</h1>
                </div>
                <h2 className={`${michroma.className} text-sm font-normal tracking-wide text-white/80`}>Clínica en la Nube</h2>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white text-xl font-semibold">Inicia sesión</h3>
                    <p className="mt-1 text-sm text-white/60">Accede a tu panel de control clínico.</p>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-white/40">v1.0</div>
                </div>

                <form onSubmit={handleLogin} className="mt-6 space-y-4" aria-describedby={error ? "login-error" : undefined}>
                  {/* Correo */}
                  <div>
                    <label className="block text-sm text-white/80 mb-1" htmlFor="correo">Correo</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                        <svg className="h-4 w-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12H8m12 0a8 8 0 11-16 0 8 8 0 0116 0z"/></svg>
                      </span>
                      <input
                        id="correo"
                        type="email"
                        placeholder="tu@correo.com"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-3 py-2 text-white placeholder-white/40 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  {/* Clave */}
                  <div>
                    <label className="block text-sm text-white/80 mb-1" htmlFor="clave">Clave</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                        <svg className="h-4 w-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM5 21a7 7 0 0114 0"/></svg>
                      </span>
                      <input
                        id="clave"
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        value={clave}
                        onChange={(e) => setClave(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-10 py-2 text-white placeholder-white/40 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30"
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute inset-y-0 right-2 my-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-white/70 hover:text-white/100"
                        aria-label={showPass ? "Ocultar clave" : "Mostrar clave"}
                        title={showPass ? "Ocultar clave" : "Mostrar clave"}
                      >
                        {showPass ? (
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9.27-3.11-11-7.5a12.36 12.36 0 013.05-4.42M9.88 9.88a3 3 0 104.24 4.24M6.1 6.1l11.8 11.8"/></svg>
                        ) : (
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Opciones */}
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-white/70">
                      <input 
                        type="checkbox" 
                        onChange={(e) => toggleSessionPersistence(!e.target.checked)}
                        className="h-4 w-4 rounded border-white/20 bg-transparent text-blue-600 focus:ring-blue-500"
                      />
                      Cerrar sesión al cerrar navegador
                    </label>
                    <Link href="#" className="text-sm text-blue-300 hover:text-blue-200">¿Olvidaste tu clave?</Link>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loadingLogin}
                    className={`w-full rounded-lg px-4 py-2.5 font-medium text-white focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition ${loadingLogin ? "bg-blue-600/70 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                  >
                    {loadingLogin ? (
                      <span className="inline-flex items-center gap-2">
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                        Ingresando...
                      </span>
                    ) : (
                      "Ingresar"
                    )}
                  </button>

                  {/* Error */}
                  {error && (
                    <div id="login-error" role="alert" aria-live="polite" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                      {error}
                    </div>
                  )}
                </form>

                {/* Compliance footer */}
                <div className="mt-6 flex items-center justify-between text-xs text-white/50">
                  <div>
                    Cifrado en tránsito (TLS). <span className="hidden sm:inline">No compartas tu clave.</span>
                  </div>
                  <div>
                    <a href="#" className="underline hover:text-white/70">Términos</a> • <a href="#" className="underline hover:text-white/70">Privacidad</a>
                  </div>
                </div>
              </div>

              <div className="mt-6 text-center text-white/50 text-xs">
                © {new Date().getFullYear()} Medify. Todos los derechos reservados.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Si está autenticado, muestra el menú, la imagen y el contenido
  return (
    <div className="min-h-screen bg-white overflow-y-auto">
      {/* Header móvil */}
      <header className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="h-14 px-4 flex items-center justify-between">
          <button
            aria-label="Abrir menú"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-md border border-gray-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6h18M3 12h18M3 18h18"/>
            </svg>
          </button>
          <div className="flex flex-col items-center gap-0">
            <div className="flex items-center gap-2">
              <div className="relative w-50 h-50">
                <Image src="/medify.png" alt="Medify" fill sizes="200px" className="object-contain" />
              </div>
              <span className={`${michroma.className} text-base text-gray-900`}>Medify</span>
            </div>
            <span className={`${michroma.className} text-xs text-gray-500`} style={{ lineHeight: "1" }}>Clínica en la Nube</span>
          </div>
          <div className="w-9" />
        </div>
      </header>

      {/* Layout principal */}
      <div className="grid lg:grid-cols-5">
        {/* Sidebar desktop */}
        <aside className="hidden lg:block col-span-1 sticky top-0 h-screen overflow-y-auto bg-gradient-to-b from-slate-950 to-slate-900 text-white p-6 border-r border-white/10">
          <Sidebar />
        </aside>

        {/* Contenido */}
        <main className="col-span-4 bg-white text-black p-6 lg:p-8 min-h-screen lg:max-h-screen lg:overflow-y-auto">{children}</main>
      </div>

      {/* Drawer móvil */}
      <div className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity ${mobileOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setMobileOpen(false)}
        />
        <aside className={`absolute left-0 top-0 h-full w-80 max-w-[85%] bg-gradient-to-b from-slate-950 to-slate-900 text-white p-6 border-r border-white/10 transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8">
                  <Image src="/medify.png" alt="Medify" fill sizes="32px" className="object-contain" />
                </div>
                <span className={`${michroma.className} text-lg`}>Medify</span>
              </div>
              <span className={`${michroma.className} text-xs text-white/80`} style={{ lineHeight: "1" }}>Clínica en la Nube</span>
            </div>
            <button
              aria-label="Cerrar menú"
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-md border border-white/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div className="mt-4 overflow-y-auto h-[calc(100%-3rem)]">
            <Sidebar />
          </div>
        </aside>
      </div>

      {/* Modal de aviso de expiración de sesión */}
      {showExpirationWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-yellow-500 text-2xl">⚠️</div>
              <h3 className="text-lg font-bold text-gray-800">Sesión próxima a expirar</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Tu sesión expirará en menos de 10 minutos. ¿Deseas extender la sesión por 2 horas más?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cerrar sesión
              </button>
              <button
                onClick={extenderSesion}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Extender sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}