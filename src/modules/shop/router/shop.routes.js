// ✅ COPY-PASTE FINAL COMPLETO
// src/modules/shop/router/shop.routes.js

import ShopLayout from "@/modules/shop/layouts/ShopLayout.vue";

import ShopHome from "@/modules/shop/pages/ShopHome.vue";
const ShopCategory = () => import("@/modules/shop/pages/ShopCategory.vue");
const ShopSearch = () => import("@/modules/shop/pages/ShopSearch.vue");
const ShopProduct = () => import("@/modules/shop/pages/ShopProduct.vue");
const ShopCart = () => import("@/modules/shop/pages/ShopCart.vue");

// ✅ Checkout
const ShopCheckout = () => import("@/modules/shop/pages/ShopCheckout.vue");

// ✅ Comprobante / éxito de compra
const ShopCheckoutSuccess = () => import("@/modules/shop/pages/ShopCheckoutSuccess.vue");

// ✅ NUEVA pantalla full-screen de categorías
const ShopCategories = () => import("@/modules/shop/pages/ShopCategories.vue");

// ✅ NUEVAS pantallas mobile footer
const ShopClips = () => import("@/modules/shop/pages/ShopClips.vue");
const ShopMore = () => import("@/modules/shop/pages/ShopMore.vue");

// ✅ Mi cuenta
import shopAccountRoutes from "@/modules/shop/router/shop.account.routes";

export const shopRoutes = [
  // Papá Noel que habla: videollamada a pantalla completa, SIN ShopLayout
  // (sin header, footer ni burbujas). Va antes de /shop para que no la tome el layout.
  {
    path: "/shop/papa-noel",
    name: "shopPapaNoel",
    component: () => import("@/modules/shop/pages/ShopPapaNoel.vue"),
    meta: { public: true, title: "Videollamada con Papá Noel" },
  },
  {
    path: "/shop",
    component: ShopLayout,
    meta: { public: true },
    children: [
      // Home
      {
        path: "",
        name: "shopHome",
        component: ShopHome,
        meta: { public: true },
      },

      // ✅ SHOP LOGIN
      {
        path: "login",
        name: "shopLogin",
        component: () => import("@/modules/shop/pages/ShopLogin.vue"),
        meta: { public: true },
      },

      // ✅ CATEGORÍAS (FULL SCREEN)
      {
        path: "categories",
        name: "shopCategories",
        component: ShopCategories,
        meta: { public: true },
      },

      // ✅ compat: /shop/category -> /shop/categories
      {
        path: "category",
        redirect: "/shop/categories",
      },

      // ✅ BÚSQUEDA (resultados de búsqueda estilo ML)
      {
        path: "search",
        name: "shopSearch",
        component: ShopSearch,
        meta: { public: true },
      },

      // Categoría (estilo Mercado Libre)
      {
        path: "c/:id",
        name: "shopCategory",
        component: ShopCategory,
        meta: { public: true },
      },

      // ✅ compat opcional: /shop/category/:id -> /shop/c/:id
      {
        path: "category/:id",
        redirect: (to) => `/shop/c/${to.params.id}`,
      },

      // Producto
      {
        path: "product/:id",
        name: "shopProduct",
        component: ShopProduct,
        meta: { public: true },
      },

      // Carrito
      {
        path: "cart",
        name: "shopCart",
        component: ShopCart,
        meta: { public: true },
      },

      // Checkout
      {
        path: "checkout",
        name: "shopCheckout",
        component: ShopCheckout,
        meta: { public: true },
      },

      // ✅ ÉXITO / COMPROBANTE
      {
        path: "checkout/success",
        name: "shopCheckoutSuccess",
        component: ShopCheckoutSuccess,
        meta: { public: true },
      },

      // ✅ CLIPS
      {
        path: "clips",
        name: "shopClips",
        component: ShopClips,
        meta: { public: true },
      },

      // ✅ MÁS
      {
        path: "more",
        name: "shopMore",
        component: ShopMore,
        meta: { public: true },
      },

      // ✅ PORTADA INSTITUCIONAL
      // Direccion de prueba: la definitiva es la raiz del dominio, que hoy
      // pos360-edge redirige a /shop/. Ver ShopEmpresa.vue.
      {
        path: "empresa",
        name: "shopEmpresa",
        component: () => import("@/modules/shop/pages/ShopEmpresa.vue"),
        meta: { public: true },
      },

      // ✅ LANDINGS
      {
        path: "seguridad",
        name: "shopLandingSeguridad",
        component: () => import("@/modules/shop/pages/ShopLandingSeguridad.vue"),
        meta: { public: true },
      },
      {
        path: "sistemas",
        name: "shopLandingSistemas",
        component: () => import("@/modules/shop/pages/ShopLandingSistemas.vue"),
        meta: { public: true },
      },
      {
        path: "servicio-tecnico",
        name: "shopLandingServicioTecnico",
        component: () => import("@/modules/shop/pages/ShopLandingServicioTecnico.vue"),
        meta: { public: true },
      },

      // ✅ MI CUENTA (MIS COMPRAS / FAVORITOS)
      ...shopAccountRoutes,
    ],
  },
];
