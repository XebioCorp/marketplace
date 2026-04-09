"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  Bell,
  ChevronDown,
  Sparkles,
  LayoutDashboard,
  Store,
  Heart,
  LogOut,
  Settings,
  Package,
  CheckCheck,
} from "lucide-react";
import { categories, products } from "@/data/mock-products";
import { useApp } from "@/context/AppContext";

export default function Header() {
  const router = useRouter();
  const { state, dispatch, cartCount, unreadNotifications, logout } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchResults, setSearchResults] = useState<typeof products>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Live search
  useEffect(() => {
    if (searchInput.trim().length > 0) {
      const q = searchInput.toLowerCase();
      const results = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
      ).slice(0, 5);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchInput]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      dispatch({ type: "ADD_RECENT_SEARCH", payload: searchInput.trim() });
      router.push(`/catalogo?search=${encodeURIComponent(searchInput.trim())}`);
      setSearchFocused(false);
      setSearchInput("");
    }
  };

  const handleSearchResultClick = (slug: string) => {
    setSearchFocused(false);
    setSearchInput("");
    router.push(`/product/${slug}`);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white border-b border-[#E5E7EB] shadow-sm"
          : "bg-white"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <motion.div
              className="relative w-10 h-10 rounded-xl overflow-hidden"
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-cyan-500 animate-gradient" style={{ backgroundSize: "200% 200%" }} />
              <div className="absolute inset-0 flex items-center justify-center text-[#111] font-bold text-lg">M</div>
            </motion.div>
            <div className="hidden sm:block">
              <span className="text-xl font-bold text-[#111] font-semibold">Marketplace</span>
              <span className="text-xl font-bold text-[#111] ml-0.5">360°</span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xl mx-8" ref={searchRef}>
            <div className="relative w-full">
              <form onSubmit={handleSearch}>
                <div
                  className={`flex items-center w-full rounded-full overflow-hidden transition-all duration-300 ${
                    searchFocused
                      ? "ring-2 ring-[#111]/10 border-[#111]"
                      : "ring-1 ring-[#E5E7EB]"
                  }`}
                  style={{ background: "#F7F7F8" }}
                >
                  <Search className="w-4 h-4 text-[#6B7280] ml-4" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Buscar productos mayoristas..."
                    className="w-full bg-white text-[#111] text-sm py-3 px-3 outline-none placeholder:text-[#9CA3AF]"
                    onFocus={() => setSearchFocused(true)}
                  />
                  {searchInput && (
                    <button type="button" onClick={() => setSearchInput("")} className="text-[#6B7280] hover:text-[#111] mr-2">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <div className="flex items-center gap-1 pr-2">
                    <span className="ai-badge text-xs"><Sparkles className="w-3 h-3" />IA</span>
                  </div>
                </div>
              </form>

              {/* Search Dropdown */}
              <AnimatePresence>
                {searchFocused && (searchResults.length > 0 || state.recentSearches.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute top-full mt-2 left-0 right-0 glass rounded-xl shadow-xl overflow-hidden"
                  >
                    {searchResults.length > 0 ? (
                      <div className="p-2">
                        <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase px-3 py-1">Resultados</span>
                        {searchResults.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => handleSearchResultClick(p.slug)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F7F7F8] transition-colors text-left"
                          >
                            <div className="w-10 h-10 rounded-lg overflow-hidden relative shrink-0">
                              <Image src={p.images[0]} alt="" fill className="object-cover" sizes="40px" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-sm text-[#111] block truncate">{p.name}</span>
                              <span className="text-xs text-[#6B7280]">${p.price.toFixed(2)}/ud · {p.category}</span>
                            </div>
                          </button>
                        ))}
                        <button
                          onClick={handleSearch as any}
                          className="w-full text-center py-2 text-xs text-[#111] hover:text-[#374151] border-t border-[#E5E7EB] mt-1"
                        >
                          Ver todos los resultados →
                        </button>
                      </div>
                    ) : state.recentSearches.length > 0 ? (
                      <div className="p-2">
                        <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase px-3 py-1">Búsquedas recientes</span>
                        {state.recentSearches.map((s, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setSearchInput(s);
                              router.push(`/catalogo?search=${encodeURIComponent(s)}`);
                              setSearchFocused(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F7F8] transition-colors text-left text-sm text-[#374151]"
                          >
                            <Search className="w-3.5 h-3.5 text-[#9CA3AF]" />
                            {s}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {/* Categories Dropdown */}
            <div className="relative">
              <button
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
              >
                <Store className="w-4 h-4" />
                Categorías
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${categoriesOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {categoriesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute top-full mt-2 left-0 w-64 glass rounded-xl p-2 shadow-xl"
                  >
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/catalogo?category=${cat.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                      >
                        <span className="text-lg">{cat.icon}</span>
                        <span>{cat.name}</span>
                        <span className="ml-auto text-xs text-[#9CA3AF]">{cat.count.toLocaleString()}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link href="/catalogo" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
              Catálogo
            </Link>
            <Link href="/seller/dashboard" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
              <LayoutDashboard className="w-4 h-4" />
              Vender
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            {/* Notifications */}
            <div className="relative hidden sm:block" ref={notifRef}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-2.5 rounded-lg text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-[#111] text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {unreadNotifications}
                  </motion.span>
                )}
              </motion.button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute top-full mt-2 right-0 w-80 glass rounded-xl shadow-xl overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB]">
                      <span className="text-sm font-semibold text-[#111]">Notificaciones</span>
                      {unreadNotifications > 0 && (
                        <button
                          onClick={() => dispatch({ type: "MARK_ALL_NOTIFICATIONS_READ" })}
                          className="text-xs text-[#111] hover:text-[#374151] flex items-center gap-1"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Marcar leídas
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {state.notifications.map((notif) => (
                        <button
                          key={notif.id}
                          onClick={() => {
                            dispatch({ type: "MARK_NOTIFICATION_READ", payload: notif.id });
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F7F7F8] transition-colors border-b border-[#F1F1F3] ${
                            !notif.read ? "bg-blue-50" : ""
                          }`}
                        >
                          <p className="text-xs text-[#374151] leading-relaxed">{notif.message}</p>
                          <span className="text-[10px] text-[#9CA3AF] mt-1 block">{notif.time}</span>
                          {!notif.read && <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#111] mt-1" />}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Favorites */}
            <Link href="/catalogo?favorites=true">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-2.5 rounded-lg text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors hidden sm:flex"
              >
                <Heart className={`w-5 h-5 ${state.favorites.length > 0 ? "text-red-600 fill-red-400" : ""}`} />
                {state.favorites.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-[#111] text-[9px] font-bold rounded-full flex items-center justify-center">
                    {state.favorites.length}
                  </span>
                )}
              </motion.button>
            </Link>

            {/* Cart */}
            <Link href="/cart">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-2.5 rounded-lg text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[#111] text-[#111] text-xs font-bold rounded-full flex items-center justify-center"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </motion.div>
            </Link>

            {/* User */}
            {state.user ? (
              <div className="relative" ref={userRef}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-[#F7F7F8] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden relative ring-2 ring-[#E5E7EB]">
                    <Image src={state.user.avatar} alt="" fill className="object-cover" sizes="32px" />
                  </div>
                  <span className="hidden sm:inline text-sm text-[#111] font-medium">{state.user.name.split(" ")[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] hidden sm:block" />
                </motion.button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute top-full mt-2 right-0 w-56 glass rounded-xl p-2 shadow-xl"
                    >
                      <div className="px-3 py-2 mb-1 border-b border-[#E5E7EB]">
                        <p className="text-sm font-semibold text-[#111]">{state.user.name}</p>
                        <p className="text-xs text-[#6B7280]">{state.user.email}</p>
                        <span className="inline-flex mt-1 text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-[#374151] font-medium">
                          {state.user.type === "buyer" ? "🛒 Comprador" : "🏪 Vendedor"}
                        </span>
                      </div>
                      {state.user.type === "seller" && (
                        <Link href="/seller/dashboard" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
                          <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </Link>
                      )}
                      <Link href="/cart" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
                        <Package className="w-4 h-4" /> Mis Pedidos
                      </Link>
                      <button onClick={() => { setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
                        <Settings className="w-4 h-4" /> Configuración
                      </button>
                      <div className="border-t border-[#E5E7EB] mt-1 pt-1">
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Cerrar Sesión
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-[#111] bg-[#111]  hover:bg-[#333] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Ingresar</span>
                </motion.button>
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden p-2.5 rounded-lg text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t border-[#E5E7EB]"
            style={{ background: "#FFFFFF" }}
          >
            <div className="px-4 py-4 space-y-1">
              {/* Mobile Search */}
              <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }}>
                <div className="flex items-center rounded-xl px-4 py-3 mb-4" style={{ background: "#F7F7F8" }}>
                  <Search className="w-4 h-4 text-[#6B7280] mr-3" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Buscar productos..."
                    className="w-full bg-white text-[#111] text-sm outline-none"
                  />
                </div>
              </form>
              <Link href="/catalogo" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8]">
                <Store className="w-5 h-5" /> Catálogo
              </Link>
              <Link href="/seller/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8]">
                <LayoutDashboard className="w-5 h-5" /> Panel Vendedor
              </Link>
              <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#374151] hover:text-[#111] hover:bg-[#F7F7F8]">
                <ShoppingCart className="w-5 h-5" /> Carrito ({cartCount})
              </Link>
              <div className="border-t border-[#E5E7EB] pt-2 mt-2">
                {categories.slice(0, 5).map((cat) => (
                  <Link key={cat.id} href={`/catalogo?category=${cat.slug}`} onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] ml-2"
                  >
                    <span>{cat.icon}</span>{cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
