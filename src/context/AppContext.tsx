"use client";

import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo, useState } from "react";
import { type Product, products as baseProducts } from "@/data/mock-products";
import {
  onAuthStateChanged,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

/* ===== TYPES ===== */

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message?: string;
  duration?: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  type: "buyer" | "seller";
  avatar: string;
}

export interface AppState {
  cart: CartItem[];
  favorites: string[];
  toasts: Toast[];
  isAuthModalOpen: boolean;
  authMode: "login" | "register";
  user: UserProfile | null;
  searchQuery: string;
  recentSearches: string[];
  notifications: { id: string; message: string; time: string; read: boolean }[];
  sellerProducts: Product[];
  dbProducts: Product[];
  authLoading: boolean;
}

type AppAction =
  | { type: "ADD_TO_CART"; payload: { product: Product; quantity: number } }
  | { type: "UPDATE_CART_QUANTITY"; payload: { productId: string; quantity: number } }
  | { type: "REMOVE_FROM_CART"; payload: string }
  | { type: "CLEAR_CART" }
  | { type: "SET_CART"; payload: CartItem[] }
  | { type: "TOGGLE_FAVORITE"; payload: string }
  | { type: "SET_FAVORITES"; payload: string[] }
  | { type: "ADD_TOAST"; payload: Toast }
  | { type: "REMOVE_TOAST"; payload: string }
  | { type: "SET_AUTH_MODAL"; payload: { open: boolean; mode?: "login" | "register" } }
  | { type: "LOGIN"; payload: UserProfile }
  | { type: "LOGOUT" }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "ADD_RECENT_SEARCH"; payload: string }
  | { type: "MARK_NOTIFICATION_READ"; payload: string }
  | { type: "MARK_ALL_NOTIFICATIONS_READ" }
  | { type: "ADD_SELLER_PRODUCT"; payload: Product }
  | { type: "SET_DB_PRODUCTS"; payload: Product[] }
  | { type: "SET_AUTH_LOADING"; payload: boolean };

/* ===== INITIAL STATE ===== */

const initialNotifications = [
  { id: "n1", message: "🔥 ¡Flash Sale! 30% OFF en Electrónica hasta medianoche", time: "Hace 5 min", read: false },
  { id: "n2", message: "📦 Tu pedido #M360-4818 ha sido enviado", time: "Hace 1h", read: false },
  { id: "n3", message: "🤖 El Agente IA cerró 3 ventas automáticas hoy", time: "Hace 3h", read: false },
  { id: "n4", message: "📊 Tu producto 'Auriculares TWS' subió al Top 5", time: "Hace 5h", read: true },
];

const initialState: AppState = {
  cart: [],
  favorites: [],
  toasts: [],
  isAuthModalOpen: false,
  authMode: "login",
  user: null,
  searchQuery: "",
  recentSearches: [],
  notifications: initialNotifications,
  sellerProducts: [],
  dbProducts: [],
  authLoading: true,
};

/* ===== REDUCER ===== */

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "ADD_TO_CART": {
      const existing = state.cart.find((item) => item.product.id === action.payload.product.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.payload.product.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, action.payload] };
    }
    case "UPDATE_CART_QUANTITY":
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.product.id === action.payload.productId
            ? { ...item, quantity: Math.max(item.product.minOrder, action.payload.quantity) }
            : item
        ),
      };
    case "REMOVE_FROM_CART":
      return { ...state, cart: state.cart.filter((item) => item.product.id !== action.payload) };
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "SET_CART":
      return { ...state, cart: action.payload };
    case "TOGGLE_FAVORITE": {
      const isFav = state.favorites.includes(action.payload);
      return {
        ...state,
        favorites: isFav
          ? state.favorites.filter((id) => id !== action.payload)
          : [...state.favorites, action.payload],
      };
    }
    case "SET_FAVORITES":
      return { ...state, favorites: action.payload };
    case "ADD_TOAST":
      return { ...state, toasts: [...state.toasts, action.payload] };
    case "REMOVE_TOAST":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };
    case "SET_AUTH_MODAL":
      return {
        ...state,
        isAuthModalOpen: action.payload.open,
        authMode: action.payload.mode ?? state.authMode,
      };
    case "LOGIN":
      return { ...state, user: action.payload, isAuthModalOpen: false, authLoading: false };
    case "LOGOUT":
      return { ...state, user: null, cart: [], favorites: [], authLoading: false };
    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload };
    case "ADD_RECENT_SEARCH":
      return {
        ...state,
        recentSearches: [action.payload, ...state.recentSearches.filter((s) => s !== action.payload)].slice(0, 5),
      };
    case "MARK_NOTIFICATION_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    case "MARK_ALL_NOTIFICATIONS_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    case "ADD_SELLER_PRODUCT":
      return { ...state, sellerProducts: [...state.sellerProducts, action.payload] };
    case "SET_DB_PRODUCTS":
      return { ...state, dbProducts: action.payload };
    case "SET_AUTH_LOADING":
      return { ...state, authLoading: action.payload };
    default:
      return state;
  }
}

/* ===== CONTEXT ===== */

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  showToast: (type: Toast["type"], title: string, message?: string) => void;
  cartTotal: number;
  cartCount: number;
  unreadNotifications: number;
  login: (name: string, email: string, type: "buyer" | "seller") => void;
  logout: () => void;
  openWhatsApp: (product?: Product, quantity?: number) => void;
  shareProduct: (product: Product) => void;
  addSellerProduct: (product: Product) => void;
  allProducts: Product[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [firebaseReady, setFirebaseReady] = useState(false);

  // ===== FIREBASE AUTH LISTENER =====
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Firebase not configured — skip auth, use demo mode
      dispatch({ type: "SET_AUTH_LOADING", payload: false });
      setFirebaseReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in — sync profile via server API (bypasses Firestore rules)
        try {
          const idToken = await firebaseUser.getIdToken();

          // Call server endpoint that uses Admin SDK (no Firestore rules issues)
          const res = await fetch("/api/auth/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          });

          if (res.ok) {
            const data = await res.json();
            dispatch({ type: "LOGIN", payload: data.profile });
          } else {
            // Fallback: use Firebase Auth data directly (no Firestore needed)
            const profile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
              email: firebaseUser.email || "",
              type: "buyer",
              avatar: firebaseUser.photoURL || "",
            };
            dispatch({ type: "LOGIN", payload: profile });
          }

          // Load favorites from localStorage
          try {
            const savedFavs = localStorage.getItem(`m360_favs_${firebaseUser.uid}`);
            if (savedFavs) {
              dispatch({ type: "SET_FAVORITES", payload: JSON.parse(savedFavs) });
            }
          } catch { /* fallback to empty */ }

        } catch (error) {
          console.error("Auth state error:", error);
          // Even if server call fails, still log in with basic info
          const profile: UserProfile = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
            email: firebaseUser.email || "",
            type: "buyer",
            avatar: firebaseUser.photoURL || "",
          };
          dispatch({ type: "LOGIN", payload: profile });
        }
      } else {
        // User signed out
        dispatch({ type: "LOGOUT" });

        // Clear session cookie
        await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
      }
      setFirebaseReady(true);
    });

    return () => unsubscribe();
  }, []);

  // ===== LOAD PRODUCTS FROM POSTGRES =====
  useEffect(() => {
    if (!firebaseReady) return;

    fetch("/api/products")
      .then((res) => res.ok ? res.json() : { products: [] })
      .then((data) => {
        if (data.products && data.products.length > 0) {
          dispatch({ type: "SET_DB_PRODUCTS", payload: data.products });
        }
      })
      .catch((error) => {
        console.error("Products load error:", error);
      });
  }, [firebaseReady]);

  // ===== PERSIST CART TO LOCALSTORAGE (offline fallback) =====
  useEffect(() => {
    if (!firebaseReady) return;
    try {
      localStorage.setItem("m360_cart", JSON.stringify(state.cart));
    } catch { /* ignore */ }
  }, [state.cart, firebaseReady]);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("m360_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          dispatch({ type: "SET_CART", payload: parsed });
        }
      }
    } catch { /* ignore */ }
  }, []);

  // Auto-remove toasts
  useEffect(() => {
    state.toasts.forEach((toast) => {
      const timer = setTimeout(() => {
        dispatch({ type: "REMOVE_TOAST", payload: toast.id });
      }, toast.duration || 4000);
      return () => clearTimeout(timer);
    });
  }, [state.toasts]);

  const showToast = useCallback((type: Toast["type"], title: string, message?: string) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    dispatch({ type: "ADD_TOAST", payload: { id, type, title, message } });
  }, []);

  const addToCart = useCallback((product: Product, quantity: number) => {
    dispatch({ type: "ADD_TO_CART", payload: { product, quantity } });
    showToast("success", "¡Agregado al carrito!", `${product.name} × ${quantity} unidades`);
  }, [showToast]);

  const removeFromCart = useCallback((productId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: productId });
    showToast("info", "Producto eliminado del carrito");
  }, [showToast]);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: "UPDATE_CART_QUANTITY", payload: { productId, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const toggleFavorite = useCallback(async (productId: string) => {
    const isFav = state.favorites.includes(productId);
    dispatch({ type: "TOGGLE_FAVORITE", payload: productId });
    showToast(isFav ? "info" : "success", isFav ? "Eliminado de favoritos" : "¡Agregado a favoritos! ❤️");

    // Persist favorites to localStorage
    if (state.user) {
      try {
        const newFavs = isFav
          ? state.favorites.filter((id) => id !== productId)
          : [...state.favorites, productId];
        localStorage.setItem(`m360_favs_${state.user.uid}`, JSON.stringify(newFavs));
      } catch (error) {
        console.error("Favorite sync error:", error);
      }
    }
  }, [state.favorites, state.user, showToast]);

  const isFavorite = useCallback((productId: string) => {
    return state.favorites.includes(productId);
  }, [state.favorites]);

  const cartTotal = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = state.cart.reduce((sum) => sum + 1, 0);
  const unreadNotifications = state.notifications.filter((n) => !n.read).length;

  // Login helper (used by LoginPage after Firebase Auth)
  const login = useCallback((name: string, email: string, type: "buyer" | "seller") => {
    dispatch({
      type: "LOGIN",
      payload: {
        uid: "",
        name,
        email,
        type,
        avatar: "",
      },
    });
    showToast("success", `¡Bienvenido, ${name}!`, `Sesión iniciada como ${type === "buyer" ? "Comprador" : "Vendedor"}`);
  }, [showToast]);

  const logout = useCallback(async () => {
    try {
      await signOut(getFirebaseAuth());
    } catch (error) {
      console.error("Logout error:", error);
    }
    dispatch({ type: "LOGOUT" });
    showToast("info", "Sesión cerrada", "Hasta pronto 👋");
  }, [showToast]);

  const openWhatsApp = useCallback((product?: Product, quantity?: number) => {
    let message = "¡Hola! Estoy interesado en comprar desde Marketplace 360°.";
    if (product) {
      message = `¡Hola! Quiero comprar:\n\n📦 *${product.name}*\n💰 Precio: $${product.price.toFixed(2)}/ud\n📊 Cantidad: ${quantity || product.minOrder} unidades\n💵 Total: $${((quantity || product.minOrder) * product.price).toFixed(2)}\n\n¿Está disponible?`;
    }
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
    showToast("success", "Abriendo WhatsApp...", "Se generó tu link de pago inteligente");
  }, [showToast]);

  const shareProduct = useCallback(async (product: Product) => {
    const url = `${window.location.origin}/product/${product.slug}`;
    const text = `${product.name} - $${product.price.toFixed(2)}/ud | Marketplace 360°`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url });
        showToast("success", "¡Producto compartido!");
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      showToast("success", "¡Link copiado!", "El enlace del producto fue copiado al portapapeles");
    }
  }, [showToast]);

  const addSellerProduct = useCallback((product: Product) => {
    dispatch({ type: "ADD_SELLER_PRODUCT", payload: product });
    showToast("success", "¡Producto publicado! 🎉", `${product.name} está live en el marketplace`);
  }, [showToast]);

  // Combine mock products + DB products + seller local products
  const allProducts = useMemo(
    () => [...baseProducts, ...state.dbProducts, ...state.sellerProducts],
    [state.dbProducts, state.sellerProducts]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleFavorite,
        isFavorite,
        showToast,
        cartTotal,
        cartCount,
        unreadNotifications,
        login,
        logout,
        openWhatsApp,
        shareProduct,
        addSellerProduct,
        allProducts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
