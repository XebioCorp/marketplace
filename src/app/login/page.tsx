"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { getFirebaseAuth } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Store,
  ShoppingCart,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { showToast, state } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState<"buyer" | "seller">("buyer");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState("");

  // If already logged in, redirect
  if (state.user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-[#111] mb-2">Ya tenés sesión iniciada</h2>
          <p className="text-[#6B7280] text-sm mb-6">Hola, {state.user.name} 👋</p>
          <div className="flex gap-3">
            <Link href="/" className="flex-1"><button className="w-full btn-secondary py-3 text-sm">Inicio</button></Link>
            <Link href={state.user.type === "seller" ? "/seller/dashboard" : "/catalogo"} className="flex-1">
              <button className="w-full btn-primary py-3 text-sm">{state.user.type === "seller" ? "Dashboard" : "Catálogo"}</button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!isLogin && !formData.name.trim()) errs.name = "Requerido";
    if (!formData.email.trim()) errs.email = "Requerido";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Email inválido";
    if (!formData.password.trim()) errs.password = "Requerido";
    else if (formData.password.length < 6) errs.password = "Mínimo 6 caracteres";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const getFirebaseErrorMessage = (code: string): string => {
    const messages: Record<string, string> = {
      "auth/user-not-found": "No existe una cuenta con este email",
      "auth/wrong-password": "Contraseña incorrecta",
      "auth/invalid-credential": "Email o contraseña incorrectos",
      "auth/email-already-in-use": "Este email ya está registrado",
      "auth/weak-password": "La contraseña debe tener al menos 6 caracteres",
      "auth/invalid-email": "Email inválido",
      "auth/too-many-requests": "Demasiados intentos. Intentá de nuevo en unos minutos",
      "auth/network-request-failed": "Error de conexión. Verificá tu internet",
      "auth/popup-closed-by-user": "Ventana de login cerrada",
    };
    return messages[code] || "Error de autenticación. Intentá de nuevo";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setAuthError("");

    try {
      if (isLogin) {
        // SIGN IN
        await signInWithEmailAndPassword(getFirebaseAuth(), formData.email, formData.password);
      } else {
        // SIGN UP
        const userCredential = await createUserWithEmailAndPassword(getFirebaseAuth(), formData.email, formData.password);

        // Update display name
        await updateProfile(userCredential.user, { displayName: formData.name });

        // Profile creation in PostgreSQL is handled by AppContext via /api/auth/profile
        // when onAuthStateChanged fires
      }

      showToast("success", isLogin ? "¡Bienvenido de vuelta!" : "¡Cuenta creada exitosamente!");

      // Redirect
      if (userType === "seller") {
        router.push("/seller/dashboard");
      } else {
        router.push("/catalogo");
      }
    } catch (error: unknown) {
      const firebaseError = error as { code?: string; message?: string };
      const errorMessage = getFirebaseErrorMessage(firebaseError.code || "");
      setAuthError(errorMessage);
      showToast("error", "Error de autenticación", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    setAuthError("");

    try {
      if (provider === "Google") {
        const googleProvider = new GoogleAuthProvider();
        const result = await signInWithPopup(getFirebaseAuth(), googleProvider);

        // Profile creation is now handled by AppContext via /api/auth/profile
        // Just show success and redirect
        showToast("success", `¡Bienvenido, ${result.user.displayName}!`);
        router.push(userType === "seller" ? "/seller/dashboard" : "/catalogo");
      } else {
        showToast("info", `Login con ${provider}`, "Próximamente disponible");
      }
    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if (firebaseError.code !== "auth/popup-closed-by-user") {
        const errorMessage = getFirebaseErrorMessage(firebaseError.code || "");
        setAuthError(errorMessage);
        showToast("error", "Error", errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#111] flex items-center justify-center text-white font-bold text-lg">M</div>
            <span className="text-xl font-bold gradient-text">Marketplace</span>
            <span className="text-xl font-bold text-[#111]">360°</span>
          </Link>

          <h1 className="text-3xl font-bold text-[#111] mb-2">{isLogin ? "Bienvenido de vuelta" : "Crear cuenta"}</h1>
          <p className="text-[#6B7280] mb-8">{isLogin ? "Ingresá a tu cuenta para continuar" : "Empezá a vender o comprar al por mayor"}</p>

          {/* User Type Toggle */}
          <div className="flex gap-1 mb-6 p-1 rounded-xl glass">
            {([
              { type: "buyer" as const, icon: ShoppingCart, label: "Comprador" },
              { type: "seller" as const, icon: Store, label: "Vendedor" },
            ]).map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => setUserType(type)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  userType === type
                    ? "bg-[#111] text-white shadow-sm"
                    : "text-[#6B7280] hover:text-[#111]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
                  <input
                    type="text"
                    placeholder={userType === "seller" ? "Nombre de tu empresa" : "Nombre completo"}
                    value={formData.name}
                    onChange={(e) => { setFormData((f) => ({ ...f, name: e.target.value })); setErrors((e2) => ({ ...e2, name: "" })); }}
                    className={`w-full bg-[#F7F7F8] border rounded-xl py-3.5 pl-12 pr-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-all ${
                      errors.name ? "border-red-500/50" : "border-[#E5E7EB]"
                    }`}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-400 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
              </div>
            )}

            <div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => { setFormData((f) => ({ ...f, email: e.target.value })); setErrors((e2) => ({ ...e2, email: "" })); }}
                  className={`w-full bg-[#F7F7F8] border rounded-xl py-3.5 pl-12 pr-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-all ${
                    errors.email ? "border-red-500/50" : "border-[#E5E7EB]"
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
            </div>

            <div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Contraseña"
                  value={formData.password}
                  onChange={(e) => { setFormData((f) => ({ ...f, password: e.target.value })); setErrors((e2) => ({ ...e2, password: "" })); }}
                  className={`w-full bg-[#F7F7F8] border rounded-xl py-3.5 pl-12 pr-12 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-all ${
                    errors.password ? "border-red-500/50" : "border-[#E5E7EB]"
                  }`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#374151]">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.password}</p>}
            </div>

            {isLogin && (
              <div className="flex justify-end">
                <button type="button" onClick={() => showToast("info", "Recuperación de contraseña", "Se enviará un link a tu email (demo)")} className="text-sm text-[#111] hover:text-[#374151]">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {authError}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              disabled={isLoading}
              type="submit"
              className="w-full btn-primary py-4 flex items-center justify-center gap-2 text-base disabled:opacity-80"
            >
              {isLoading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                  {isLogin ? "Ingresando..." : "Creando cuenta..."}
                </>
              ) : (
                <>
                  {isLogin ? "Ingresar" : "Crear Cuenta"} <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-[#E5E7EB]" />
            <span className="text-xs text-[#9CA3AF]">o continuar con</span>
            <div className="flex-1 h-px bg-[#E5E7EB]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialLogin("Google")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#E5E7EB] text-sm text-[#374151] hover:border-[#E5E7EB]"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialLogin("Facebook")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#E5E7EB] text-sm text-[#374151] hover:border-[#E5E7EB]"
            >
              <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              Facebook
            </motion.button>
          </div>

          <p className="text-sm text-[#6B7280] text-center mt-8">
            {isLogin ? "¿No tenés cuenta?" : "¿Ya tenés cuenta?"}{" "}
            <button onClick={() => { setIsLogin(!isLogin); setErrors({}); }} className="text-[#111] hover:text-[#374151] font-medium">
              {isLogin ? "Registrate gratis" : "Ingresá"}
            </button>
          </p>
        </motion.div>
      </div>

      {/* Right - Visual */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative overflow-hidden bg-[#F7F7F8]">
        <div className="absolute inset-0 bg-[#F7F7F8]" />

        <div className="relative z-10 text-center max-w-lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="ai-badge mb-6 inline-flex text-sm"><Sparkles className="w-4 h-4" />Potenciado por IA</div>
            <h2 className="text-3xl font-bold text-[#111] mb-4">
              Comercio Mayorista <span className="gradient-text">Inteligente</span>
            </h2>
            <p className="text-[#6B7280] leading-relaxed mb-8">
              {userType === "seller"
                ? "Publicá tu catálogo, automatizá tus ventas con IA y llegá a miles de compradores mayoristas."
                : "Accedé a los mejores precios mayoristas, negociación automática por IA y pago por WhatsApp."}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {(userType === "seller"
                ? ["Panel de control", "Agente IA 24/7", "SEO Autopilot", "WhatsApp Commerce"]
                : ["Precios mayoristas", "Pago seguro", "WhatsApp Commerce", "Envío rápido"]
              ).map((feat) => (
                <span key={feat} className="px-4 py-2 rounded-full text-xs font-medium text-[#374151] border border-[#E5E7EB] bg-white">
                  ✓ {feat}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
