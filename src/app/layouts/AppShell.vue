<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<!-- src/app/layouts/AppShell.vue -->
<template>
  <v-app>
    <v-layout>
      <!-- ================= HEADER ================= -->
      <!-- ================= HEADER TELÉFONO (rediseño móvil aprobado) =================
           Banda azul de 56 px con el título de la sección y, a la derecha, la
           píldora de caja y la campana. Las vistas completas (meta.movilCompleta)
           traen su propia banda con flecha de volver: ahí no se muestra. -->
      <v-app-bar
        v-if="mobile && !esVistaCompleta"
        flat
        elevation="0"
        height="56"
        class="m-appbar"
      >
        <h1 class="m-appbar__tit">{{ tituloMovil }}</h1>
        <div id="m-barra-acc" class="m-appbar__acc"></div>
        <!-- Asistente a un toque en las pantallas principales (sólo si el comercio lo tiene habilitado). -->
        <router-link
          v-if="usaAsistente && bandaMovil.asistente"
          :to="{ name: 'asistente' }"
          class="mv-ib"
          aria-label="Asistente"
          title="Asistente"
        >
          <v-icon size="24">mdi-forum-outline</v-icon>
        </router-link>
        <span v-if="bandaMovil.sucursal && sucursalMovil" class="m-pill suc"><i></i><span>{{ sucursalMovil }}</span></span>
        <router-link
          v-if="bandaMovil.caja && cajaNav"
          :to="{ name: 'caja' }"
          class="m-pill"
          :class="{ cerrada: !cajaNav.abierta }"
        >
          <i></i><span>{{ textoPildoraCaja }}</span>
        </router-link>
        <router-link
          v-if="bandaMovil.campana === 'derivaciones'"
          :to="{ name: 'transfers', query: { estado: 'dispatched' } }"
          class="mv-ib m-appbar__aviso"
          aria-label="Por recibir"
        >
          <v-icon size="24">mdi-bell-outline</v-icon>
          <span v-if="porRecibirMio > 0" class="pt"></span>
        </router-link>
        <TransferNotificationBell v-else-if="bandaMovil.campana" class="m-appbar__campana" />
      </v-app-bar>

      <v-app-bar
        v-else-if="!mobile"
        flat
        elevation="0"
        height="72"
        class="pos-appbar"
      >

        <!-- Marca -->
        <router-link :to="{ name: 'home' }" class="brand-mark" title="POS 360">
          <img :src="BRAND_LOGO_WHITE" alt="POS 360" class="brand-mark__img" />
        </router-link>

        <!-- Dónde estoy: sucursal y estado de mi caja -->
        <template v-if="!mobile">
          <span class="nb-sep" />
          <span v-if="nbSucursal" class="nb-sucursal">{{ nbSucursal }}</span>
          <router-link
            v-if="cajaNav"
            :to="{ name: 'pos' }"
            class="nb-caja"
            :class="cajaNav.abierta ? 'is-abierta' : 'is-cerrada'"
          >
            <i></i><b>{{ cajaNav.abierta ? "Caja abierta" : "Caja cerrada" }}</b>
            <span v-if="cajaNav.desde">desde {{ cajaNav.desde }}</span>
          </router-link>
        </template>

        <v-spacer />

        <span v-if="!mobile" class="nb-fecha" :title="currentDateTime">{{ fechaCorta }}</span>

        <TransferNotificationBell class="nb-campana" />

        <button
          v-if="!mobile"
          type="button"
          class="nb-btn"
          :aria-label="enPantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'"
          @click="togglePantallaCompleta"
        >
          <v-icon size="22">{{ enPantallaCompleta ? "mdi-fullscreen-exit" : "mdi-fullscreen" }}</v-icon>
        </button>

        <button
          type="button"
          class="nb-btn"
          :aria-label="isDark ? 'Modo claro' : 'Modo oscuro'"
          @click="toggleDark"
        >
          <v-icon size="22">{{ isDark ? "mdi-white-balance-sunny" : "mdi-weather-night" }}</v-icon>
        </button>

        <!-- ===== Cuenta ===== -->
        <v-menu
          v-model="accountMenu"
          :close-on-content-click="false"
          location="bottom end"
          offset="12"
        >
          <template #activator="{ props }">
            <button v-bind="props" type="button" class="nb-cuenta" aria-label="Cuenta">
              <v-avatar size="32" class="nb-cuenta__avatar">
                <v-img
                  v-if="userAvatarFinal"
                  :key="userAvatarKey"
                  :src="userAvatarFinal"
                  class="avatar-img"
                  cover
                />
                <span v-else class="nb-cuenta__iniciales">{{ userInitials }}</span>
              </v-avatar>
              <span v-if="!mobile" class="nb-cuenta__txt">
                <span class="nb-cuenta__nombre">{{ userFullName || userEmailOrUsername }}</span>
                <span class="nb-cuenta__rol">{{ userRoleLabel }}</span>
              </span>
              <v-icon v-if="!mobile" size="20">mdi-chevron-down</v-icon>
            </button>
          </template>

          <div class="mc" role="menu">
            <div class="mc-quien">
              <v-avatar size="40" class="mc-quien__avatar">
                <v-img v-if="userAvatarFinal" :key="userAvatarKey + '-menu'" :src="userAvatarFinal" cover />
                <span v-else class="mc-quien__iniciales">{{ userInitials }}</span>
              </v-avatar>
              <span class="mc-quien__txt">
                <span class="mc-quien__nombre">{{ userFullName || userEmailOrUsername }}</span>
                <span class="mc-quien__sub">{{ userEmailOrUsername }}</span>
                <span class="mc-quien__rol">{{ userRoleLabel }}</span>
              </span>
            </div>
            <router-link :to="{ name: 'profile' }" class="mc-op" role="menuitem" @click="accountMenu = false">
              <v-icon size="20">mdi-account-outline</v-icon>Perfil
            </router-link>
            <div class="mc-sep" />
            <button type="button" class="mc-op" role="menuitem" @click="onLogout">
              <v-icon size="20">mdi-logout-variant</v-icon>Cerrar sesión
            </button>
          </div>
        </v-menu>
      </v-app-bar>

      <!-- ================= MENU (solo desktop / tablet) =================
           Con la forma del menú de la plataforma de gestión de la Caja
           (cajaprev.whitetec.org/gestion, pedido del usuario 2026-12-10): riel
           azul con un ícono por sección y, al lado, la columna blanca con las
           pantallas de la sección elegida, que se oculta. Las secciones de una
           sola pantalla van directo desde el riel. Ocultar la columna usa el
           mismo estado que el viejo "Contraer" (rail), que se guarda en el
           navegador y se activa solo al entrar al Punto de Venta. -->
      <v-navigation-drawer
        v-if="!mobile"
        v-model="drawer"
        permanent
        :width="anchoMenu"
        class="pos-drawer menu-gestion"
      >
        <div class="menu-caja">
          <nav class="menu-riel" aria-label="Secciones">
            <router-link :to="{ name: 'home' }" active-class="" exact-active-class="" class="riel-btn" :class="{ activo: isDashboard }" aria-label="Dashboard" :aria-current="isDashboard ? 'page' : undefined">
              <v-icon size="26">mdi-view-dashboard-outline</v-icon>
              <v-tooltip activator="parent" location="right">Dashboard</v-tooltip>
            </router-link>
            <router-link v-if="usaAsistente" :to="{ name: 'asistente' }" active-class="activo" class="riel-btn" aria-label="Asistente">
              <v-icon size="26">mdi-forum-outline</v-icon>
              <v-tooltip activator="parent" location="right">Asistente</v-tooltip>
            </router-link>
            <router-link :to="{ name: 'pos' }" active-class="" exact-active-class="activo" class="riel-btn" aria-label="Punto de Venta">
              <v-icon size="26">mdi-point-of-sale</v-icon>
              <v-tooltip activator="parent" location="right">Punto de Venta</v-tooltip>
            </router-link>
            <router-link :to="{ name: 'posSales' }" active-class="activo" class="riel-btn" aria-label="Ventas">
              <v-icon size="26">mdi-receipt-text-outline</v-icon>
              <v-tooltip activator="parent" location="right">Ventas</v-tooltip>
            </router-link>
            <router-link :to="{ name: 'posPrinter' }" active-class="activo" class="riel-btn" aria-label="Impresión">
              <v-icon size="26">mdi-printer-pos-outline</v-icon>
              <v-tooltip activator="parent" location="right">Impresión</v-tooltip>
            </router-link>

            <div class="riel-sep" role="separator" />

            <button
              v-for="sec in seccionesRiel"
              :key="sec.key"
              type="button"
              class="riel-btn"
              :class="{ activo: seccionActiva === sec.key, abierta: columnaVisible && elegida === sec.key && seccionActiva !== sec.key }"
              :aria-label="sec.titulo"
              :aria-expanded="columnaVisible && elegida === sec.key"
              @click="elegirSeccion(sec.key)"
            >
              <v-icon size="26">{{ sec.icono }}</v-icon>
              <v-tooltip activator="parent" location="right">{{ sec.titulo }}</v-tooltip>
            </button>
          </nav>

          <aside v-show="columnaVisible" class="menu-columna" :aria-label="seccionElegida ? `Pantallas de ${seccionElegida.titulo}` : undefined">
            <div v-if="seccionElegida" class="columna-cab">
              <div class="columna-textos">
                <p class="columna-titulo">{{ seccionElegida.titulo }}</p>
                <p class="columna-detalle">{{ seccionElegida.detalle }}</p>
              </div>
              <button type="button" class="columna-ocultar" aria-label="Ocultar la columna" title="Ocultar la columna" @click="toggleRail">
                <v-icon size="24">mdi-chevron-left</v-icon>
              </button>
            </div>
            <v-list nav density="compact" class="pos-nav-list columna-lista">
            <div v-show="elegida === 'gestion'" class="nav-section">
              <v-list-item :to="{ name: 'products' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-package-variant-closed</v-icon>
                </template>
                <v-list-item-title>Productos</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Productos</v-tooltip>
              </v-list-item>

              <v-list-item v-if="hasRoute('suppliers')" :to="{ name: 'suppliers' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-truck-outline</v-icon>
                </template>
                <v-list-item-title>Proveedores</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Proveedores</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('costsMissing')" :to="{ name: 'costsMissing' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-cash-edit</v-icon>
                </template>
                <v-list-item-title>Costos faltantes</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Costos faltantes</v-tooltip>
              </v-list-item>

              <!-- Stock e Inventario removidos: la nueva vista de Productos
                   ya cubre la matriz por sucursal y la gestión de stock. -->

              <v-list-item v-if="hasRoute('budgets')" :to="{ name: 'budgets' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-file-document-edit-outline</v-icon>
                </template>
                <v-list-item-title>Presupuestos</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Presupuestos</v-tooltip>
              </v-list-item>

              <v-list-item v-if="hasRoute('serviceOrders')" :to="{ name: 'serviceOrders' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-tools</v-icon>
                </template>
                <v-list-item-title>Servicio técnico</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Servicio técnico</v-tooltip>
              </v-list-item>

              <v-list-item v-if="hasRoute('categories')" :to="{ name: 'categories' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-shape-outline</v-icon>
                </template>
                <v-list-item-title>Categorías</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Categorías</v-tooltip>
              </v-list-item>

              <v-list-item v-if="hasRoute('productsLabels')" :to="{ name: 'productsLabels' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-printer-pos</v-icon>
                </template>
                <v-list-item-title>Etiquetas</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Etiquetas</v-tooltip>
              </v-list-item>

              <v-list-item v-if="hasRoute('transfers')" :to="{ name: 'transfers' }" class="nav-item">
                <template #prepend>
                  <v-badge
                    v-if="transferUnreadCount > 0"
                    :content="transferUnreadCount > 9 ? '9+' : String(transferUnreadCount)"
                    color="warning"
                    floating
                  >
                    <v-icon size="18">mdi-truck-fast-outline</v-icon>
                  </v-badge>
                  <v-icon v-else size="18">mdi-truck-fast-outline</v-icon>
                </template>
                <v-list-item-title>
                  Derivaciones
                  <v-chip v-if="transferUnreadCount > 0 && !rail" size="x-small" color="warning" class="ml-2">
                    {{ transferUnreadCount }}
                  </v-chip>
                </v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">
                  Derivaciones{{ transferUnreadCount > 0 ? ` (${transferUnreadCount})` : '' }}
                </v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('adminCashRegisters')" :to="{ name: 'adminCashRegisters' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-cash-register</v-icon>
                </template>
                <v-list-item-title>Cajas</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Cajas</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('reports')" :to="{ name: 'reports' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-chart-line</v-icon>
                </template>
                <v-list-item-title>Reportes</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Reportes</v-tooltip>
              </v-list-item>

            </div>
            <div v-show="elegida === 'crm'" class="nav-section">
              <v-list-item
                v-if="hasRoute('adminCustomers')"
                :to="{ name: 'adminCustomers' }"
                                class="nav-item"
              >
                <template #prepend>
                  <v-icon size="18">mdi-account-group-outline</v-icon>
                </template>
                <v-list-item-title>Clientes</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Clientes</v-tooltip>
              </v-list-item>

              <v-list-item
                v-if="isSuperAdmin && hasRoute('emailPromoBlocks')"
                :to="{ name: 'emailPromoBlocks' }"
                                class="nav-item"
              >
                <template #prepend>
                  <v-icon size="18">mdi-tag-multiple-outline</v-icon>
                </template>
                <v-list-item-title>Promociones email</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Promociones email</v-tooltip>
              </v-list-item>
              <v-list-item v-if="isAdmin && hasRoute('adminContenidos')" :to="{ name: 'adminContenidos' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-movie-open-play-outline</v-icon>
                </template>
                <v-list-item-title>Gestión de contenidos</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Gestión de contenidos</v-tooltip>
              </v-list-item>
            </div>
            <div v-show="elegida === 'sistema'" class="nav-section">
              <v-list-item v-if="isAdmin && hasRoute('users')" :to="{ name: 'users' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-account-multiple-outline</v-icon>
                </template>
                <v-list-item-title>Usuarios</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Usuarios</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('priceSettings')" :to="{ name: 'priceSettings' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-tune-variant</v-icon>
                </template>
                <v-list-item-title>Parámetros de precios</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Parámetros de precios</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('adminPaymentMethods')" :to="{ name: 'adminPaymentMethods' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-credit-card-outline</v-icon>
                </template>
                <v-list-item-title>Medios de pago</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Medios de pago</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isAdmin && hasRoute('adminFiscal')" :to="{ name: 'adminFiscal' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-file-document-outline</v-icon>
                </template>
                <v-list-item-title>Fiscal</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Fiscal</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('adminTelegram')" :to="{ name: 'adminTelegram' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-send-variant</v-icon>
                </template>
                <v-list-item-title>Alertas Telegram</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Alertas Telegram</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopBranding') && !showShopMenu" :to="{ name: 'shopBranding' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-storefront-outline</v-icon>
                </template>
                <v-list-item-title>Tienda</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Tienda</v-tooltip>
              </v-list-item>
            </div>
            <div v-show="elegida === 'tienda'" class="nav-section">
              <v-list-item v-if="isSuperAdmin && hasRoute('shopBranding')" :to="{ name: 'shopBranding' }" exact class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-palette-outline</v-icon>
                </template>
                <v-list-item-title>Marca</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Marca</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopHero')" :to="{ name: 'shopHero' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-view-carousel-outline</v-icon>
                </template>
                <v-list-item-title>Banner principal</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Banner principal</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopBrandingContact')" :to="{ name: 'shopBrandingContact' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-card-account-phone-outline</v-icon>
                </template>
                <v-list-item-title>Contacto</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Contacto</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopBrandingSocial')" :to="{ name: 'shopBrandingSocial' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-share-variant-outline</v-icon>
                </template>
                <v-list-item-title>Redes</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Redes</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('adminBranches')" :to="{ name: 'adminBranches' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-map-marker-multiple-outline</v-icon>
                </template>
                <v-list-item-title>Sucursales</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Sucursales</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopBrandingShare')" :to="{ name: 'shopBrandingShare' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-image-text</v-icon>
                </template>
                <v-list-item-title>Vista al compartir</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Vista al compartir</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopOrders')" :to="{ name: 'shopOrders' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-receipt-text-outline</v-icon>
                </template>
                <v-list-item-title>Pedidos</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Pedidos</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopPaymentsSettings')" :to="{ name: 'shopPaymentsSettings' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-credit-card-outline</v-icon>
                </template>
                <v-list-item-title>Pagos</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Pagos</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopLinks')" :to="{ name: 'shopLinks' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-link-variant</v-icon>
                </template>
                <v-list-item-title>Links Tienda</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Links Tienda</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('shopQA')" :to="{ name: 'shopQA' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-message-question-outline</v-icon>
                </template>
                <v-list-item-title>Consultas web</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Consultas web</v-tooltip>
              </v-list-item>

              <v-list-item v-if="isSuperAdmin && hasRoute('adminGaleriaMultimedia')" :to="{ name: 'adminGaleriaMultimedia' }" class="nav-item">
                <template #prepend>
                  <v-icon size="18">mdi-image-multiple-outline</v-icon>
                </template>
                <v-list-item-title>Galería multimedia</v-list-item-title>
                <v-tooltip v-if="rail" activator="parent" location="right">Galería multimedia</v-tooltip>
              </v-list-item>
            </div>
            </v-list>
          </aside>
        </div>
      </v-navigation-drawer>

      <!-- ================= MAIN ================= -->
      <v-main
        class="pos-main"
        :class="{
          'pos-main--full': $route.meta.fullPage || esVistaCompleta,
          'pos-main--mobile': mobile,
          'pos-main--nav': mobile && navInferiorVisible,
          'pos-main--completa': esVistaCompleta,
        }"
      >
        <template v-if="$route.meta.fullPage || esVistaCompleta">
          <router-view />
        </template>
        <v-container v-else fluid class="pos-container">
          <router-view />
        </v-container>
      </v-main>

      <!-- ================= BOTTOM NAV (solo mobile) ================= -->
      <AppBottomNav
        v-if="mobile && navInferiorVisible"
        :transfer-unread-count="porRecibirMio"
        :pedidos-pendientes="pedidosPendientes"
      />

    </v-layout>
  </v-app>
</template>

<script setup>
import { computed, reactive, ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter, useRoute } from "vue-router";

import { useAuthStore } from "../store/auth.store";
import { useThemeStore } from "../store/theme.store";
import TransferNotificationBell from "@/modules/dashboard/components/TransferNotificationBell.vue";
import { useTransferNotifications } from "@/modules/dashboard/composables/useTransferNotifications";
import { loadAuth } from "../utils/storage";
import { setDarkMode } from "@/app/theme/darkMode";
import { getBreadcrumbs } from "@/app/utils/routeTree";
import AppBottomNav from "@/app/components/AppBottomNav.vue";
import { useDisplay } from "vuetify";
import { getCurrentCashRegister } from "@/modules/pos/services/posCashRegisters.service";
import http from "@/app/api/http";

const { mobile } = useDisplay();

const drawer = ref(true);
// Plegado o desplegado: lo que eligio el usuario, y si nunca eligio, la
// pantalla (por debajo de 1440 arranca plegado, como Zondito).
const NAV_RAIL_KEY = "pos360.nav_plegado";
const rail = ref((() => {
  try {
    const g = localStorage.getItem(NAV_RAIL_KEY);
    if (g !== null) return g === "1";
  } catch (_) {}
  return typeof window !== "undefined" && window.innerWidth < 1440;
})());
const accountMenu = ref(false);

// ─── Reloj del header (Martes 28 de Abril 15:58) ────────────────────────
const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MONTH_NAMES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const currentDateTime = ref("");
let clockTimer = null;
let cajaTimer = null;
function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  currentDateTime.value = `${DAY_NAMES[d.getDay()]} ${d.getDate()} de ${MONTH_NAMES[d.getMonth()]} ${hh}:${mm}`;
}

// Fecha corta del encabezado: "Vie 9/10 · 19:20"
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const fechaCorta = ref("");
function actualizarFechaCorta() {
  const d = new Date();
  fechaCorta.value = `${DIAS_CORTOS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// Estado de la caja del usuario en el encabezado (se refresca cada minuto y al navegar)
const cajaNav = ref(null);
async function cargarCajaNav() {
  if (!auth.isAuthed && !auth.user) { cajaNav.value = null; return; }
  try {
    const res = await getCurrentCashRegister();
    const c = res?.data || null;
    if (c && String(c.status || "OPEN").toUpperCase() === "OPEN" && c.id) {
      const at = c.opened_at ? new Date(c.opened_at) : null;
      let desde = "";
      if (at) {
        const hh = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
        desde = at.toDateString() === new Date().toDateString() ? hh : `${at.getDate()}/${at.getMonth() + 1} ${hh}`;
      }
      const bid = Number(c.branch_id || 0);
      const sucursal = c.branch_name || c.branch?.name
        || (auth.branches || []).find((b) => Number(b.id) === bid)?.name || "";
      cajaNav.value = { abierta: true, desde, sucursal, id: Number(c.id) || null };
    } else {
      cajaNav.value = { abierta: false, desde: "", sucursal: "" };
    }
  } catch {
    cajaNav.value = null;
  }
}
// La sucursal de la caja abierta manda: es donde está vendiendo ahora
const nbSucursal = computed(() =>
  cajaNav.value?.sucursal || userBranchLabel.value || (auth.isSuperAdmin ? "Todas las sucursales" : "")
);

// Pantalla completa
const enPantallaCompleta = ref(false);
function togglePantallaCompleta() {
  try {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  } catch { /* el navegador puede negarlo */ }
}
function onFullscreenChange() { enPantallaCompleta.value = !!document.fullscreenElement; }

// Marca POS 360 — versión optimizada para el header.
const BRAND_LOGO_HEADER = "https://storage-files.cingulado.org/pos360/media/1777345911123-fc15363786567e40.webp";
const BRAND_LOGO_WHITE = BRAND_LOGO_HEADER; // alias para el template existente

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const themeStore = useThemeStore();

const isDashboard = computed(() => route.name === "home");

// ─── Teléfono: título de la banda, vistas completas y barra inferior ──────
// Las vistas completas (cobro, caja, anular...) traen su propia banda con
// flecha de volver y no muestran la barra inferior (informe 2.1 y 4.2).
const esVistaCompleta = computed(() => mobile.value && route.meta?.movilCompleta === true);
const navInferiorVisible = computed(() => !esVistaCompleta.value && route.meta?.movilSinNav !== true);
const TITULOS_MOVIL = {
  home: "Inicio",
  pos: "Vender",
  posSales: "Ventas",
  posSaleDetail: "Venta",
  products: "Productos",
  productView: "Producto",
  mas: "Más",
  caja: "Caja",
  asistente: "Asistente",
  transfers: "Derivaciones",
  profile: "Perfil",
  shopOrders: "Pedidos",
  serviceOrders: "Órdenes",
  serviceOrderEdit: "Orden",
  adminCashRegisters: "Cajas",
};
const tituloMovil = computed(() => {
  const n = String(route.name || "");
  return TITULOS_MOVIL[n] || route.meta?.title || getBreadcrumbs(n, route.query, {}).slice(-1)[0]?.label || "POS 360";
});

// En la pantalla Caja la píldora dice el estado; en las demás, el número.
const textoPildoraCaja = computed(() => {
  const c = cajaNav.value;
  if (!c) return "";
  if (route.name === "caja") return c.abierta ? "Abierta" : "Cerrada";
  return c.abierta ? (c.id ? `Caja #${c.id}` : "Caja abierta") : "Caja cerrada";
});

// Pedidos web sin preparar (badge de Más). Si el pedido falla o el rol no
// tiene acceso a la tienda, queda en 0 y el badge suma solo derivaciones.
const pedidosPendientes = ref(0);
async function cargarPedidosPendientes() {
  if (!mobile.value || !auth.isSuperAdmin) { pedidosPendientes.value = 0; return; }
  try {
    const { data } = await http.get("/admin/shop/orders", { params: { page: 1, limit: 1, status: "created" } });
    const total = Number(data?.meta?.total ?? data?.total ?? data?.data?.total ?? 0);
    pedidosPendientes.value = Number.isFinite(total) ? total : 0;
  } catch {
    pedidosPendientes.value = 0;
  }
}
// ─── Breadcrumbs ──────────────────────────────────────────────────────────────
// Árbol de rutas centralizado en utils/routeTree.js (también lo usa AppPageHeader).
const TAB_LABELS = { sales: "Ventas", stock: "Stock", inventory: "Inventario", cash: "Caja" };
const breadcrumbs = computed(() => getBreadcrumbs(route.name, route.query, TAB_LABELS));

/* ===== Dark Mode ===== */
const isDark = computed(() => themeStore.isDark);

function toggleDark() {
  const v = !themeStore.isDark;
  themeStore.setDark(v);
  setDarkMode(v);
}

onMounted(() => {
  themeStore.syncFromStorage?.();
});

/* ===== Asistente (mostrador) =====
   Lo habilita la plataforma en la ficha del comercio (consola), no este sistema. Se pregunta
   una vez: sin 200 (no configurado, ficha apagada, servicio caído) la entrada no aparece. */
const usaAsistente = ref(false);
onMounted(async () => {
  try {
    const { data } = await http.get("asistente/estado");
    // Un rol sin ninguna consulta permitida no ve la entrada.
    usaAsistente.value = (data?.puede || []).length > 0;
  } catch {
    usaAsistente.value = false;
  }
});

/* ===== Transfer notifications badge in nav ===== */
// Muestra el badge mientras haya derivaciones pendientes (dispatched) para mi sucursal,
// sin importar si ya las abrió — se va solo cuando se recepciona.
const { pendingForMe: transferPending } = useTransferNotifications();
const transferUnreadCount = computed(() => transferPending.value.length);
// Teléfono: sólo las que vienen a la sucursal del usuario (pendingForMe le da todas al admin).
const porRecibirMio = computed(() =>
  transferPending.value.filter((t) => Number(t.to_branch_id) === Number(auth.branchId || 0)).length
);

// Banda del teléfono por pantalla (maqueta diseno-cargador): Inicio lleva la
// sucursal y el aviso de por recibir; Productos y Derivaciones su "+";
// Más sólo el título. El resto (Ventas, Caja...) sigue con la caja y la campana.
const bandaMovil = computed(() => {
  const n = String(route.name || "");
  if (n === "home") return { asistente: true, sucursal: true, caja: false, campana: "derivaciones" };
  if (n === "products" || n === "transfers") return { asistente: true, sucursal: false, caja: false, campana: false };
  if (n === "mas" || n === "asistente") return { asistente: false, sucursal: false, caja: false, campana: false };
  return { asistente: true, sucursal: false, caja: true, campana: true };
});
const sucursalMovil = computed(() =>
  (auth.branches || []).find((b) => Number(b.id) === Number(auth.branchId || 0))?.name || ""
);

/* ===== Roles / Ámbitos =====
 * - isAdmin       → "puede actuar como admin" (super_admin O admin de sucursal).
 *                   Habilita módulos administrativos (reportes, cajas, productos,
 *                   inventario de SU sucursal, métodos de pago de SU sucursal, etc.).
 * - isSuperAdmin  → SOLO super_admin/root/owner. Habilita módulos GLOBALES
 *                   (configuración Telegram, branding del shop, sucursales, etc.).
 * - isCajero      → ni admin ni super; ve solo sus ventas/caja.
 *
 * El backend ya scopea los datos. Esto es para que la UI no muestre opciones
 * que sirvan de poco al rol del usuario.
 */
const isAdmin       = computed(() => auth.isAdmin === true);
const isSuperAdmin  = computed(() => auth.isSuperAdmin === true);

// ── Estado de secciones colapsables del nav drawer ────────────────────────
// Persiste en localStorage para que el usuario mantenga sus preferencias
// entre recargas / sesiones. Default: gestión abierto, sistema cerrado.
const NAV_STATE_KEY = "pos.nav.sectionsOpen.v2";
function loadNavState() {
  try {
    const raw = localStorage.getItem(NAV_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
  } catch (_) {}
  return null;
}
const navOpen = reactive({
  gestion: true,
  crm: true,
  sistema: false,
  tienda: false,
  ...(loadNavState() || {}),
});
function toggleSection(name) {
  navOpen[name] = !navOpen[name];
  try {
    localStorage.setItem(NAV_STATE_KEY, JSON.stringify({ ...navOpen }));
  } catch (_) {}
}

// En rail: clic en header de grupo expande el drawer (no togglea hijos
// porque no hay espacio para mostrarlos). En expandido: togglea normal.
// Con el menú colapsado, el encabezado del grupo se marca cuando la página
// actual es de ese grupo (también sus páginas internas: /products/12/edit).
const SECCIONES = {
  gestion: ["products", "suppliers", "costsMissing", "budgets", "serviceOrders", "categories", "productsLabels", "transfers", "adminCashRegisters", "reports"],
  crm: ["adminCustomers", "emailPromoBlocks", "adminContenidos"],
  sistema: ["users", "priceSettings", "adminPaymentMethods", "adminFiscal", "adminTelegram"],
  tienda: ["shopBranding", "shopHero", "shopBrandingContact", "shopBrandingSocial", "shopBrandingShare", "shopOrders", "adminBranches", "shopPaymentsSettings", "shopLinks", "shopQA", "adminGaleriaMultimedia"],
};
const seccionActiva = computed(() => {
  const p = route.path;
  for (const [seccion, nombres] of Object.entries(SECCIONES)) {
    for (const n of nombres) {
      if (!router.hasRoute(n)) continue;
      const base = router.resolve({ name: n }).path.replace(/\/$/, "");
      if (p === base || p.startsWith(`${base}/`)) return seccion;
    }
  }
  return null;
});

// ── Menú con la forma de la plataforma de gestión de la Caja ──────────────
// Riel + columna. La columna muestra la sección elegida (sigue a la pantalla
// abierta); ocultarla es el mismo estado que el viejo rail.
const seccionesRiel = computed(() => [
  { key: "gestion", titulo: "Gestión", detalle: "Productos, compras, servicio técnico y cajas", icono: "mdi-briefcase-outline", ver: true },
  { key: "crm", titulo: "CRM", detalle: "Clientes, promociones y contenidos", icono: "mdi-account-heart-outline", ver: showCrmSection.value },
  { key: "sistema", titulo: "Sistema", detalle: "Usuarios, precios, cobros y fiscal", icono: "mdi-cog-outline", ver: showSistemaSection.value },
  { key: "tienda", titulo: "Tienda", detalle: "Marca, banner, pedidos y pagos de la tienda", icono: "mdi-storefront-outline", ver: isSuperAdmin.value && showShopMenu.value },
].filter((s) => s.ver));
const elegida = ref(seccionActiva.value);
watch(seccionActiva, (s) => { elegida.value = s; });
const seccionElegida = computed(() => seccionesRiel.value.find((s) => s.key === elegida.value) || null);
const columnaVisible = computed(() => !rail.value && !!seccionElegida.value);
const anchoMenu = computed(() => (columnaVisible.value ? 88 + 288 : 88));
function elegirSeccion(key) {
  if (columnaVisible.value && elegida.value === key) {
    toggleRail();
    return;
  }
  elegida.value = key;
  if (rail.value) toggleRail();
}

function onSectionHeadClick(name) {
  if (rail.value) {
    rail.value = false;
    if (!navOpen[name]) toggleSection(name);
  } else {
    toggleSection(name);
  }
}

// La sección Sistema solo aparece si el usuario tiene acceso a alguna ruta
// dentro de ella; si no, no mostramos ni el header (evita una sección vacía).
const showSistemaSection = computed(() => {
  return (
    (isAdmin.value && hasRoute("users")) ||
    (isAdmin.value && hasRoute("priceSettings")) ||
    (isAdmin.value && hasRoute("adminPaymentMethods")) ||
    (isAdmin.value && hasRoute("adminFiscal")) ||
    (isSuperAdmin.value && hasRoute("adminTelegram")) ||
    (isSuperAdmin.value && hasRoute("shopBranding") && !showShopMenu.value)
  );
});

// La sección CRM aparece si hay al menos una ruta del grupo accesible.
const showCrmSection = computed(() => {
  return (
    hasRoute("adminCustomers") ||
    (isSuperAdmin.value && hasRoute("emailPromoBlocks")) ||
    (isAdmin.value && hasRoute("adminContenidos"))
  );
});
const isCajero      = computed(() => auth.isCajero === true);

/* ===== Router helpers ===== */
function hasRoute(name) {
  try {
    return router?.hasRoute?.(name) === true;
  } catch {
    return false;
  }
}

const showConfig = computed(() => {
  return (
    hasRoute("stock") ||
    hasRoute("inventory") ||
    hasRoute("categories") ||
    hasRoute("adminFiscal") ||
    hasRoute("adminPaymentMethods") ||
    hasRoute("adminTelegram") ||
    hasRoute("shopBranding") ||
    hasRoute("users") ||
    hasRoute("adminCustomers") ||
    hasRoute("serviceOrders")
  );
});

const showShopMenu = computed(() => {
  return (
    hasRoute("shopOrders") ||
    hasRoute("shopPaymentsSettings") ||
    hasRoute("shopLinks") ||
    hasRoute("shopQA") ||
    hasRoute("adminGaleriaMultimedia")
  );
});

const configLandingRoute = computed(() => {
  if (hasRoute("stock")) return { name: "stock" };
  if (hasRoute("inventory")) return { name: "inventory" };
  if (hasRoute("categories")) return { name: "categories" };
  if (hasRoute("adminFiscal")) return { name: "adminFiscal" };
  if (hasRoute("adminPaymentMethods")) return { name: "adminPaymentMethods" };
  if (hasRoute("adminTelegram")) return { name: "adminTelegram" };
  if (hasRoute("shopBranding")) return { name: "shopBranding" };
  if (hasRoute("users")) return { name: "users" };
  return null;
});

const shopLandingRoute = computed(() => {
  if (hasRoute("shopBranding")) return { name: "shopBranding" };
  if (hasRoute("shopOrders")) return { name: "shopOrders" };
  if (hasRoute("shopPaymentsSettings")) return { name: "shopPaymentsSettings" };
  if (hasRoute("shopLinks")) return { name: "shopLinks" };
  if (hasRoute("shopQA")) return { name: "shopQA" };
  if (hasRoute("adminGaleriaMultimedia")) return { name: "adminGaleriaMultimedia" };
  return null;
});

/* =========================
   Avatar persistente
========================= */
const authTick = ref(0);
const avatarVer = ref(Date.now());

function bumpAuthTick() {
  authTick.value++;
}
function bumpAvatarVer() {
  avatarVer.value = Date.now();
}

watch(
  () => auth.user?.avatar_url || auth.user?.avatarUrl || "",
  () => {
    bumpAuthTick();
    bumpAvatarVer();
  }
);

function pickUser() {
  authTick.value;
  const u = auth.user || {};
  const stored = loadAuth?.() || {};
  const su = stored.user || stored.profile || {};
  return { u, su };
}

const userAvatarRaw = computed(() => {
  const { u, su } = pickUser();
  const v =
    u.avatar_url || u.avatarUrl || su.avatar_url || su.avatarUrl || "";
  return String(v || "").trim();
});

const userAvatarFinal = computed(() => {
  const raw = userAvatarRaw.value;
  if (!raw) return "";
  const join = raw.includes("?") ? "&" : "?";
  return `${raw}${join}v=${avatarVer.value}`;
});

const userAvatarKey = computed(() => userAvatarFinal.value || "no-avatar");

const userEmailOrUsername = computed(() => {
  const { u, su } = pickUser();
  return u.email || u.username || su.email || su.username || "";
});

const userFullName = computed(() => {
  const { u, su } = pickUser();
  const first =
    u.first_name ?? u.firstName ?? su.first_name ?? su.firstName ?? "";
  const last =
    u.last_name ?? u.lastName ?? su.last_name ?? su.lastName ?? "";
  return [first, last].filter(Boolean).join(" ").trim();
});

const userFirstName = computed(() => {
  const { u, su } = pickUser();
  const first = String(
    u.first_name ?? u.firstName ?? su.first_name ?? su.firstName ?? ""
  ).trim();
  return first;
});

const userInitials = computed(() => {
  const { u, su } = pickUser();
  const first = String(
    u.first_name ?? u.firstName ?? su.first_name ?? su.firstName ?? ""
  ).trim();
  const last = String(
    u.last_name ?? u.lastName ?? su.last_name ?? su.lastName ?? ""
  ).trim();
  const i1 = first ? first[0].toUpperCase() : "";
  const i2 = last ? last[0].toUpperCase() : "";
  return (i1 + i2) || "U";
});

const userBranchLabel = computed(() => {
  const roles = Array.isArray(auth.roles) ? auth.roles : [];
  const isSuperAdmin = roles.includes("super_admin") || roles.includes("superadmin");

  // Super admin tiene acceso a todas — no mostramos sucursal
  if (isSuperAdmin) return null;

  const { u, su } = pickUser();
  const bid = Number(u.branch_id ?? u.branchId ?? su.branch_id ?? su.branchId ?? 0) || null;
  if (!bid) return null;

  // Buscar nombre en el array branches del auth store (viene del login)
  const storeBranches = auth.branches || [];
  const found = storeBranches.find((b) => Number(b.id) === bid);
  if (found?.name) return found.name;

  // Fallback: buscar en el objeto user directo
  const rawBranches = [].concat(u.branches || su.branches || []);
  const fromRaw = rawBranches.find((b) => Number(b?.id ?? b?.branch_id) === bid);
  if (fromRaw?.name) return fromRaw.name;

  return `Sucursal #${bid}`;
});

const userRoleLabel = computed(() => {
  const roles = Array.isArray(auth.roles) ? auth.roles : auth.user?.roles || [];
  if (roles.includes("super_admin") || roles.includes("superadmin")) return "Super Admin";
  if (roles.includes("admin")) return "Administrador";
  if (roles.includes("manager")) return "Supervisor";
  if (roles.includes("cajero") || roles.includes("cashier")) return "Cajero";
  if (roles.includes("vendedor") || roles.includes("seller")) return "Vendedor";
  return roles?.[0] || "Usuario";
});

// Texto descriptivo del ámbito que ve el usuario, para que sea intuitivo
// qué está mirando en cada vista. Se muestra como tooltip / hint.
const userScopeHint = computed(() => {
  if (auth.isSuperAdmin) return "Tenés acceso a todas las sucursales del sistema.";
  if (auth.isBranchAdmin && userBranchLabel.value)
    return `Administrás la sucursal ${userBranchLabel.value}. Solo vas a ver y gestionar datos de esa sucursal.`;
  if (auth.isCajero && userBranchLabel.value)
    return `Trabajás como cajero en ${userBranchLabel.value}. Solo vas a ver tus propias ventas y caja.`;
  return null;
});

function onStorage() {
  bumpAuthTick();
  bumpAvatarVer();
}
function onFocus() {
  bumpAuthTick();
  bumpAvatarVer();
}
function onVisibility() {
  if (document.visibilityState === "visible") {
    bumpAuthTick();
    bumpAvatarVer();
  }
}

onMounted(() => {
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);
  updateClock();
  clockTimer = setInterval(() => { updateClock(); actualizarFechaCorta(); }, 30000);
  actualizarFechaCorta();
  cargarCajaNav();
  cargarPedidosPendientes();
  cajaTimer = setInterval(() => { cargarCajaNav(); cargarPedidosPendientes(); }, 60000);
  window.addEventListener("pos:caja-cambio", onCajaCambio);
  document.addEventListener("fullscreenchange", onFullscreenChange);
});

onBeforeUnmount(() => {
  clearInterval(cajaTimer);
  window.removeEventListener("pos:caja-cambio", onCajaCambio);
  document.removeEventListener("fullscreenchange", onFullscreenChange);
});
// Al salir del POS o de las vistas de caja, la caja pudo abrirse o cerrarse
const RUTAS_CAJA = ["pos", "caja", "cajaAbrir", "cajaCerrar", "cajaMovimiento", "posCobrar"];
watch(() => route.name, (nuevo, viejo) => {
  if (RUTAS_CAJA.includes(nuevo) || RUTAS_CAJA.includes(viejo)) cargarCajaNav();
});
// La caja también cambia desde las vistas completas del teléfono.
function onCajaCambio() { cargarCajaNav(); }

onBeforeUnmount(() => {
  window.removeEventListener("storage", onStorage);
  window.removeEventListener("focus", onFocus);
  document.removeEventListener("visibilitychange", onVisibility);
  if (clockTimer) clearInterval(clockTimer);
});

function toggleRail() {
  rail.value = !rail.value;
  try { localStorage.setItem(NAV_RAIL_KEY, rail.value ? "1" : "0"); } catch (_) {}
}

// Entrar al Punto de Venta pliega el menu (la grilla de productos necesita el
// ancho). Solo al ENTRAR: adentro se puede volver a abrir a mano.
watch(() => route.name, (nuevo, previo) => {
  if (nuevo === "pos" && previo && previo !== "pos" && !rail.value) {
    rail.value = true;
    try { localStorage.setItem(NAV_RAIL_KEY, "1"); } catch (_) {}
  }
});

function onLogout() {
  accountMenu.value = false;
  auth.logout?.();
  router.push({ name: "login" });
}
</script>

<style scoped>
/* =========================
   COLOR FIJO NAVBAR + SIDEBAR
========================= */

/* =========================
   Brand mark compacta
========================= */

/* Logo brand del header — versión con texto integrado, formato horizontal. */
.brand-mark {
  display: inline-flex;
  align-items: center;
  height: 60px;
  flex-shrink: 0;
  margin-right: 8px;
}
@media (max-width: 600px) {
  .brand-mark {
    height: 44px;
    margin-right: 12px;
    margin-left: 14px;
  }
}
.brand-mark__img {
  height: 100%;
  width: auto;
  object-fit: contain;
  display: block;
}

/* =========================
   Header separator + breadcrumbs
========================= */

.header-divider {
  width: 1px;
  height: 22px;
  background: rgba(255, 255, 255, 0.22);
  margin: 0 14px 0 4px;
  flex-shrink: 0;
}

/* Wordmark "POS 360" — composición tipográfica con dos pesos / dos colores.
   "POS" delicado en blanco · "360" en celeste con énfasis. */
.header-wordmark {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  font-family: "Inter", system-ui, sans-serif;
  line-height: 1;
}
.header-wordmark__pos {
  font-size: 19px;
  font-weight: 300;
  letter-spacing: 0.18em;
  color: rgba(255, 255, 255, 0.95);
  text-transform: uppercase;
}
.header-wordmark__num {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #4fb6f5;
  background: linear-gradient(135deg, #4fb6f5 0%, #2bb0f3 50%, #c8e8ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Encabezado aprobado en el canvas (Encabezado.dc.html): azul noche con filo celeste */
.pos-appbar {
  background: #0b2a45 !important;
  color: #fff !important;
  border-bottom: 3px solid #1488d1 !important;
  position: relative;
}
.pos-appbar :deep(.v-toolbar__content) { gap: 12px; padding: 0 16px 0 12px; }
.v-theme--dark .pos-appbar,
.v-theme--adminDark .pos-appbar,
.v-theme--shopDark .pos-appbar {
  background: #0d1520 !important;
}
.pos-appbar .brand-mark { height: 34px; margin-right: 0; }
.nb-sep { width: 1px; height: 24px; background: rgba(255, 255, 255, 0.16); flex-shrink: 0; }
.nb-sucursal { font-size: 15px; font-weight: 700; white-space: nowrap; }
.nb-caja {
  display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 12px;
  border-radius: 10px; color: #ffffff !important; text-decoration: none; white-space: nowrap; font-size: 13px;
}
.nb-caja i { width: 8px; height: 8px; border-radius: 9999px; display: block; }
.nb-caja b { font-weight: 700; }
.nb-caja span { font-weight: 500; color: rgba(255, 255, 255, 0.7); font-size: 12px; }
.nb-caja.is-abierta { background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(74, 222, 128, 0.45); }
.nb-caja.is-abierta i { background: #4ade80; }
.nb-caja.is-cerrada { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.5); }
.nb-caja.is-cerrada i { background: #f87171; }
.nb-fecha { font-size: 14px; font-weight: 600; color: rgba(255, 255, 255, 0.85); white-space: nowrap; }
.nb-btn {
  width: 40px; height: 40px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.18); background: transparent; color: #ffffff; cursor: pointer;
}
.nb-btn:hover, .nb-cuenta:hover { background: rgba(255, 255, 255, 0.08); }
.pos-appbar .nb-campana :deep(.v-btn.v-btn--icon) { width: 40px !important; height: 40px !important; border-radius: 10px !important; border: 1px solid rgba(255, 255, 255, 0.18) !important; }
.nb-cuenta {
  display: inline-flex; align-items: center; gap: 10px; height: 44px; padding: 0 10px 0 6px;
  border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.18); background: transparent; color: #ffffff; cursor: pointer;
  font-family: inherit; max-width: 260px;
}
.nb-cuenta__avatar { background: #1488d1; }
.nb-cuenta__iniciales { font-size: 13px; font-weight: 800; color: #ffffff; }
.nb-cuenta__txt { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.15; min-width: 0; }
.nb-cuenta__nombre { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px; }
.nb-cuenta__rol { font-size: 11px; font-weight: 700; color: #7dc0ec; }
@media (max-width: 600px) {
  .pos-appbar .brand-mark { height: 30px; margin-left: 2px; }
  .nb-cuenta { padding: 0 4px; height: 42px; }
}

.pos-drawer {
  background: #1488d1 !important;
  color: #fff !important;
  border-right: none !important;

  /* Drawer como contenedor flex column → permite que el __content
     ocupe el alto restante con scroll interno cuando excede. */
  display: flex !important;
  flex-direction: column !important;
}
/* Dark: el menú queda en el tono más profundo, por debajo de las piezas */
.v-theme--dark .pos-drawer,
.v-theme--adminDark .pos-drawer,
.v-theme--shopDark .pos-drawer {
  background: #0d0f13 !important;
}

/* Dejamos que Vuetify maneje la altura del drawer (se adapta al layout
   con o sin app-bar). El __content lo posicionamos absoluto para que
   llene completamente el drawer y dispare overflow correctamente. */
.pos-drawer :deep(.v-navigation-drawer__content) {
  background: #1488d1 !important;
  box-shadow: none;

  /* Como flex-item dentro del drawer: ocupa el alto restante.
     min-height: 0 es CRÍTICO para que pueda shrinkear y disparar overflow. */
  flex: 1 1 0 !important;
  min-height: 0 !important;
  height: auto !important;
  max-height: none !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  position: relative !important;

  /* Firefox */
  scrollbar-width: auto;
  scrollbar-color: rgba(255, 255, 255, 0.55) rgba(255, 255, 255, 0.08);
  scrollbar-gutter: stable;
}
/* Dark: drawer content match surface */
.v-theme--dark .pos-drawer :deep(.v-navigation-drawer__content),
.v-theme--adminDark .pos-drawer :deep(.v-navigation-drawer__content),
.v-theme--shopDark .pos-drawer :deep(.v-navigation-drawer__content) {
  background: #0d0f13 !important;
  box-shadow: none;
}

/* Webkit (Chrome/Edge/Safari): scrollbar más gruesa y con buen contraste */
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar) {
  width: 12px;
}
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar-track) {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  margin-block: 4px;
}
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar-thumb) {
  background-color: rgba(255, 255, 255, 0.55);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
  min-height: 40px;
}
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar-thumb:hover) {
  background-color: rgba(255, 255, 255, 0.75);
  background-clip: padding-box;
}
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar-thumb:active) {
  background-color: rgba(255, 255, 255, 0.9);
  background-clip: padding-box;
}

/* Footer del drawer: simplemente al final del contenido. Cuando el
   contenido cabe entero, queda al final visible; cuando excede, queda
   accesible al hacer scroll hasta abajo (Gmail también funciona así). */
.pos-drawer .drawer-version {
  opacity: 0.6;
}


/* =========================
   Texto general navbar/drawer
========================= */

.pos-appbar,
.pos-appbar .brand-subtitle,
.pos-drawer,
.pos-drawer .section-caption,
.pos-drawer .drawer-version {
  color: rgba(255, 255, 255, 0.95) !important;
}

.pos-appbar-toggle {
  margin-inline-start: 2px;
}

/* Reloj del header: fecha + hora actual */
.appbar-datetime {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.10);
  color: rgba(255, 255, 255, 0.92);
  font-size: 12.5px;
  font-weight: 400;
  letter-spacing: 0.01em;
  white-space: nowrap;
  text-transform: capitalize;
}
.appbar-datetime__icon {
  opacity: 0.85;
}
@media (max-width: 720px) {
  .appbar-datetime__text { display: none; }
  .appbar-datetime { padding: 6px 8px; }
}

.section-caption,
.drawer-version {
  opacity: 0.85;
}

.pos-nav-list {
  padding-top: 6px;
  padding-bottom: 8px;
}

/* =========================
   Sections compact / collapsable
========================= */
/* Caption fijo (Operación) — header decorativo con icono. */
.nav-section-cap {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 14px 18px 4px;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: rgba(255, 255, 255, 0.55);
}
.nav-section-cap__ic { opacity: 0.6; }
.nav-section-cap:first-child { padding-top: 6px; }

/* Header colapsable (Gestión, Sistema, Tienda) — usa el mismo look que un
   list-item normal pero con la chevron animada que rota al expandir. */
.pos-drawer :deep(.v-list-item.nav-section-head) {
  margin-top: 8px;
  cursor: pointer;
}
/* Header de grupo (Gestión, CRM, Sistema, Tienda) — mismo peso fino que
   los demás items para que la jerarquía la marque solo el indicador. */
.pos-drawer :deep(.v-list-item.nav-section-head .v-list-item-title) {
  font-weight: 300 !important;
}
.nav-section-head__chev {
  opacity: 0.7;
  transition: transform 0.22s ease;
}
.nav-section-head__chev.is-open {
  transform: rotate(180deg);
}

/* Items dentro de la sección — estilo Gmail: simplemente indentados
   con padding-left mayor para alinear iconos con el texto del padre,
   sin línea guía. La jerarquía la marca el indent y el chevron del padre. */
.nav-section {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0 0 4px 0;
}
.pos-drawer :deep(.nav-section .v-list-item.nav-item) {
  padding-inline-start: 32px !important;
}

/* Items principales — pill, padding generoso, tamaño coherente con rail */
.pos-drawer :deep(.v-list-item.nav-item) {
  min-height: 40px !important;
  padding-inline: 14px !important;
  margin-inline: 8px !important;
  margin-block: 3px !important;
  border-radius: 999px !important;
}
.pos-drawer :deep(.v-list-item.nav-item .v-list-item-title) {
  font-size: 13.5px;
  letter-spacing: 0.005em;
  line-height: 1.2;
}
.pos-drawer :deep(.v-list-item.nav-item .v-list-item__prepend) {
  min-width: 24px !important;
  width: 24px !important;
  margin-inline-end: 14px !important;
}
/* FORZAR tamaño de iconos uniforme (override de size="18" del template). */
.pos-drawer :deep(.v-list-item.nav-item .v-list-item__prepend > .v-icon),
.pos-drawer :deep(.v-list-item.nav-item .v-list-item__prepend .v-icon) {
  font-size: 22px !important;
  width: 22px !important;
  height: 22px !important;
}

/* Header de grupo expandido: sin tinte de fondo (Gmail no lo usa),
   solo la chevron rotada lo marca. */

/* =========================
   Modo RAIL (drawer colapsado a 72px)
   - Items como CÁPSULAS CIRCULARES de 40×40, centradas en el rail.
   - Esconde título/contenido (Vuetify normalmente lo hace, pero con
     nuestros overrides hay que forzarlo).
========================= */
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item.nav-item) {
  width: 44px !important;
  min-width: 44px !important;
  max-width: 44px !important;
  height: 40px !important;
  min-height: 40px !important;
  padding: 0 !important;
  margin-block: 3px !important;
  margin-inline: auto !important;
  border-radius: 999px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex: 0 0 auto !important;
}
/* Iconos del rail al mismo tamaño que en expandido (continuidad visual) */
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item__prepend > .v-icon),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item__prepend .v-icon) {
  font-size: 22px !important;
  width: 22px !important;
  height: 22px !important;
}
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item .v-list-item__prepend),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item.nav-item .v-list-item__prepend) {
  min-width: 0 !important;
  width: auto !important;
  margin: 0 !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
/* Ocultar título y append en rail: solo ícono visible */
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item .v-list-item-title),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item .v-list-item__content),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item .v-list-item__append) {
  display: none !important;
}
/* Asegurar que el ícono SÍ se vea (a veces queda con opacity 0) */
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item__prepend > .v-icon),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item__prepend .v-icon) {
  display: inline-flex !important;
  opacity: 1 !important;
  visibility: visible !important;
}
/* En rail: items hijos sin indent (no hay tree-line ni padding-left) */
.pos-drawer.v-navigation-drawer--rail :deep(.nav-section .v-list-item.nav-item) {
  padding-inline-start: 0 !important;
}
/* En rail: contenedor de sección sin margins extra */
.pos-drawer.v-navigation-drawer--rail :deep(.nav-section) {
  margin: 0 !important;
}

/* =========================
   Drawer clean
========================= */

.pos-drawer :deep(.v-list),
.pos-drawer :deep(.v-list-item),
.pos-drawer :deep(.v-list-item__content),
.pos-drawer :deep(.v-list-item__overlay),
.pos-drawer :deep(.v-list-item__underlay) {
  box-shadow: none !important;
  filter: none !important;
  text-shadow: none !important;
}

.pos-drawer :deep(.v-list-item) {
  position: relative;
  background: transparent !important;
  background-color: transparent !important;
  border: 0 !important;
  border-radius: 999px !important;
  margin-inline: 8px !important;
  min-height: 32px !important;
  color: rgba(255, 255, 255, 0.88) !important;
}

.pos-drawer :deep(.v-list-group__items .v-list-item) {
  margin-inline: 10px !important;
}

.pos-drawer :deep(.v-list-item__overlay),
.pos-drawer :deep(.v-list-item__underlay) {
  opacity: 0 !important;
}

/* =========================
   Hover / Active
========================= */

/* Hover súper sutil — estilo Gmail */
.pos-drawer :deep(.v-list-item:hover) {
  background: rgba(255, 255, 255, 0.05) !important;
}

/* Active: pill con buen contraste, SIN barra lateral.
   El pill ocupa todo el item y por sí solo marca el activo. */
.pos-drawer :deep(.v-list-item--active),
.pos-drawer :deep(.v-list-item--active:hover) {
  background: rgba(255, 255, 255, 0.16) !important;
  color: #ffffff !important;
}

/* Texto del activo en peso 400 para leve énfasis (Gmail usa bold). */
.pos-drawer :deep(.v-list-item--active .v-list-item-title) {
  font-weight: 400 !important;
  color: #ffffff !important;
}

/* Item activo: SOLO la barra lateral (::before de arriba) lo marca.
   No subimos el peso de la fuente — todos quedan al mismo nivel. */
.pos-drawer :deep(.v-list-item--active .v-list-item-title),
.pos-drawer :deep(.v-list-item--active .v-list-item__content) {
  font-weight: 300 !important;
  color: rgba(255, 255, 255, 1) !important;
}

.nav-divider {
  opacity: 0.18;
  color: rgba(255, 255, 255, 0.18) !important;
}


/* =========================
   Focus off
========================= */

.pos-drawer :deep(.v-list-item:focus),
.pos-drawer :deep(.v-list-item:focus-visible),
.pos-drawer :deep(.v-list-item--link:focus),
.pos-drawer :deep(.v-list-item--link:focus-visible),
.pos-drawer :deep(.v-list-group__header:focus),
.pos-drawer :deep(.v-list-group__header:focus-visible),
.pos-drawer :deep(a:focus),
.pos-drawer :deep(a:focus-visible),
.pos-drawer :deep(button:focus),
.pos-drawer :deep(button:focus-visible),
.pos-drawer :deep(.v-btn:focus),
.pos-drawer :deep(.v-btn:focus-visible) {
  outline: none !important;
  box-shadow: none !important;
}

/* =========================
   Icons
========================= */

.pos-drawer :deep(.v-list-item__prepend) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 30px !important;
  width: 30px !important;
  margin-inline-end: 8px !important;
}

.pos-drawer :deep(.v-list-item__prepend > .v-icon),
.pos-drawer :deep(.v-list-item-title),
.pos-drawer :deep(.v-list-item__content),
.pos-drawer :deep(.v-list-subheader),
.pos-drawer :deep(.v-list-group__header .v-icon),
.pos-appbar :deep(.v-icon),
.pos-appbar :deep(.v-btn),
.pos-appbar :deep(.v-btn .v-icon) {
  color: rgba(255, 255, 255, 0.95) !important;
  opacity: 1 !important;
  visibility: visible !important;
}

.pos-drawer :deep(.v-list-item__prepend > .v-icon) {
  background: transparent !important;
  box-shadow: none !important;
  filter: none !important;
}

/* =========================
   Group append cleanup
========================= */

.pos-drawer :deep(.v-list-group__header__append),
.pos-drawer :deep(.v-list-group__header .v-list-item__append),
.pos-drawer :deep(.v-list-group__header .v-list-item-action),
.pos-drawer :deep(.v-list-group__header .v-list-item-action__content) {
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  border: 0 !important;
  outline: 0 !important;
  filter: none !important;
}

.pos-drawer :deep(.v-list-group__header__append .v-icon),
.pos-drawer :deep(.v-list-group__header .v-list-item__append .v-icon) {
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  border: 0 !important;
  outline: 0 !important;
  filter: none !important;
  padding: 0 !important;
  border-radius: 0 !important;
}

.pos-drawer :deep(.v-list-group__header__append .v-btn__overlay),
.pos-drawer :deep(.v-list-group__header__append .v-btn__underlay),
.pos-drawer :deep(.v-list-group__header__append .v-list-item__overlay),
.pos-drawer :deep(.v-list-group__header__append .v-list-item__underlay),
.pos-drawer :deep(.v-list-group__header .v-list-item__append .v-list-item__overlay),
.pos-drawer :deep(.v-list-group__header .v-list-item__append .v-list-item__underlay) {
  opacity: 0 !important;
}

.pos-drawer :deep(.v-list-group__header__append::before),
.pos-drawer :deep(.v-list-group__header__append::after),
.pos-drawer :deep(.v-list-group__header .v-list-item__append::before),
.pos-drawer :deep(.v-list-group__header .v-list-item__append::after) {
  content: none !important;
  display: none !important;
}

/* =========================
   Ripples off del drawer para matar el celeste
========================= */

.pos-drawer :deep(.v-ripple__container) {
  display: none !important;
}

/* =========================
   Main
========================= */

.pos-main {
  background: rgb(var(--v-theme-background));
}

.pos-main--full {
  display: flex;
  flex-direction: column;
}
.pos-main--full > * {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.pos-container {
  padding-top: 16px;
  padding-bottom: 24px;
  max-width: 1400px;
}

/* ─── Teléfono: márgenes de 16 px y lugar para la barra inferior ─────────── */
.pos-main--mobile {
  background: var(--m-canvas);
}
.pos-main--mobile .pos-container {
  padding-left: 16px;
  padding-right: 16px;
  padding-bottom: 24px;
}
.pos-main--mobile.pos-main--nav .pos-container {
  padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
}
/* fullPage en el teléfono (POS, ProductFormPage): el child ya gestiona su
   altura; se reserva el alto de la barra inferior para que no lo tape. */
.pos-main--mobile.pos-main--full.pos-main--nav {
  padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px));
}
/* Vistas completas: sin barras del shell, la vista ocupa toda la pantalla. */
.pos-main--completa { padding-top: 0 !important; padding-bottom: 0 !important; }

/* ─── Banda superior del teléfono ─────────────────────────────────────── */
.m-appbar {
  background: var(--m-banda) !important;
  color: var(--m-banda-ink) !important;
}
.m-appbar :deep(.v-toolbar__content) { gap: 6px; padding: 0 8px 0 16px; }
.m-appbar__tit {
  flex: 1; min-width: 0; margin: 0; font: 700 19px Inter, sans-serif; letter-spacing: -0.01em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--m-banda-ink);
}
.m-appbar__acc { display: flex; align-items: center; }
.m-appbar__acc:empty { display: none; }
.m-appbar__aviso { position: relative; }
.m-appbar__aviso .pt { position: absolute; top: 9px; right: 9px; width: 9px; height: 9px; border-radius: 50%; background: #ffb4ae; box-shadow: 0 0 0 2px var(--m-banda); }
.m-appbar__campana :deep(.v-btn) { width: 44px !important; height: 44px !important; border-radius: 10px !important; color: var(--m-banda-ink) !important; }

/* =========================
   Avatar
========================= */

.pos-avatar-btn {
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

/* =========================
   Menú de la cuenta (sobrio: quién soy, mi perfil, cerrar sesión)
========================= */
.mc { width: 300px; padding: 6px 0; border-radius: 12px; background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-border-color), 0.16); box-shadow: 0 12px 28px rgba(10, 70, 110, 0.16); }
.mc-quien { display: flex; align-items: center; gap: 12px; padding: 10px 16px 12px; border-bottom: 1px solid rgba(var(--v-border-color), 0.10); }
.mc-quien__avatar { background: #0f6fae; flex-shrink: 0; }
.mc-quien__iniciales { font-size: 15px; font-weight: 700; color: #ffffff; }
.mc-quien__txt { display: flex; flex-direction: column; min-width: 0; }
.mc-quien__nombre { font-size: 15px; font-weight: 700; color: rgb(var(--v-theme-on-surface)); }
.mc-quien__sub { font-size: 12px; color: rgba(var(--v-theme-on-surface), 0.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-quien__rol { font-size: 12px; font-weight: 700; color: rgba(var(--v-theme-on-surface), 0.6); }
.mc-op { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 16px; border: 0; background: transparent; font-family: inherit; font-size: 14px; font-weight: 600; color: rgb(var(--v-theme-on-surface)) !important; text-decoration: none; cursor: pointer; text-align: left; }
.mc-op:hover { background: rgba(var(--v-theme-on-surface), 0.05); }
.mc-op .v-icon { color: rgba(var(--v-theme-on-surface), 0.55) !important; }
.mc-sep { height: 1px; margin: 4px 0; background: rgba(var(--v-border-color), 0.10); }

/* =========================
   Header buttons clean
========================= */

.pos-appbar :deep(.v-btn--icon),
.pos-appbar :deep(.v-btn--icon .v-btn__content) {
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  border: 0 !important;
  outline: 0 !important;
  filter: none !important;
}

.pos-appbar :deep(.v-btn--icon .v-btn__overlay),
.pos-appbar :deep(.v-btn--icon .v-btn__underlay) {
  opacity: 0 !important;
}

.pos-appbar :deep(.v-btn--icon:focus),
.pos-appbar :deep(.v-btn--icon:focus-visible) {
  outline: none !important;
  box-shadow: none !important;
}

.pos-appbar :deep(.v-btn--icon .v-icon),
.pos-appbar :deep(.v-btn--icon i),
.pos-appbar :deep(.v-btn--icon svg) {
  opacity: 1 !important;
  visibility: visible !important;
  display: inline-flex !important;
  background: transparent !important;
  box-shadow: none !important;
  filter: none !important;
}

/* =========================
   Responsive
========================= */

@media (max-width: 600px) {
  .header-wordmark {
    display: none;
  }
}

/* =========================
   MENU LATERAL CON EL ESTILO DE ZONDITO (2026-10-09)
   Medido en app.zondito.com (NavLateral de Sazonik) y con la paleta de POS
   360: plegado 76 px con icono y nombre corto, desplegado 248 px; filas de
   40 px y radio 10; el activo relleno en el color de marca. Va al final para
   ganarle a los estilos anteriores del drawer.
========================= */
.pos-drawer {
  background: #eaf4fb !important;
  color: #1f2a3a !important;
  border-right: 2px solid #8cc4e8 !important;
}
.pos-drawer :deep(.v-navigation-drawer__content) {
  background: #eaf4fb !important;
  scrollbar-width: none;
}
.pos-drawer :deep(.v-navigation-drawer__content::-webkit-scrollbar) { width: 0; }
.v-theme--dark .pos-drawer,
.v-theme--adminDark .pos-drawer,
.v-theme--shopDark .pos-drawer,
.v-theme--dark .pos-drawer :deep(.v-navigation-drawer__content),
.v-theme--adminDark .pos-drawer :deep(.v-navigation-drawer__content),
.v-theme--shopDark .pos-drawer :deep(.v-navigation-drawer__content) {
  background: #10141b !important;
  color: #e3e8f0 !important;
  border-right-color: rgba(255, 255, 255, 0.10) !important;
}

/* Boton de plegar, arriba del menu */
.nav-plegar {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 48px;
  padding: 0 20px;
  border: 0;
  border-bottom: 1px solid rgba(15, 23, 42, 0.10);
  background: transparent;
  color: #1f2a3a;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.nav-plegar:hover { background: rgba(15, 23, 42, 0.05); }
.pos-drawer.v-navigation-drawer--rail .nav-plegar { justify-content: center; padding: 0; }
.v-theme--dark .nav-plegar, .v-theme--adminDark .nav-plegar, .v-theme--shopDark .nav-plegar {
  color: #e3e8f0;
  border-bottom-color: rgba(255, 255, 255, 0.10);
}

/* Rotulo de seccion */
.nav-rotulo {
  padding: 12px 20px 4px;
  font-size: 11.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #5a6678;
}
.v-theme--dark .nav-rotulo, .v-theme--adminDark .nav-rotulo, .v-theme--shopDark .nav-rotulo { color: #9aa5b6; }

.pos-nav-list { padding-top: 8px !important; padding-bottom: 8px !important; }

/* Filas (desplegado) */
.pos-drawer :deep(.v-list-item),
.pos-drawer :deep(.v-list-item.nav-item) {
  min-height: 40px !important;
  height: 40px;
  padding-inline: 12px !important;
  margin-inline: 8px !important;
  margin-block: 0 2px !important;
  border-radius: 10px !important;
  color: #1f2a3a !important;
}
.pos-drawer :deep(.v-list-item.nav-section-head) { margin-top: 0 !important; }
.pos-drawer :deep(.v-list-item.nav-item .v-list-item__prepend) {
  min-width: 21px !important;
  width: 21px !important;
  margin-inline-end: 12px !important;
}
.pos-drawer :deep(.v-list-item.nav-item .v-list-item__prepend .v-icon) {
  font-size: 21px !important;
  width: 21px !important;
  height: 21px !important;
  opacity: 1 !important;
}
.pos-drawer :deep(.v-list-item .v-list-item-title),
.pos-drawer :deep(.v-list-item.nav-section-head .v-list-item-title) {
  font-size: 14.5px !important;
  font-weight: 600 !important;
  letter-spacing: 0 !important;
}
.pos-drawer :deep(.v-list-item:hover) { background: rgba(15, 23, 42, 0.06) !important; }
.v-theme--dark .pos-drawer :deep(.v-list-item),
.v-theme--adminDark .pos-drawer :deep(.v-list-item),
.v-theme--shopDark .pos-drawer :deep(.v-list-item) { color: #e3e8f0 !important; }
.v-theme--dark .pos-drawer :deep(.v-list-item:hover),
.v-theme--adminDark .pos-drawer :deep(.v-list-item:hover),
.v-theme--shopDark .pos-drawer :deep(.v-list-item:hover) { background: rgba(255, 255, 255, 0.07) !important; }

/* Activo: relleno en el color de marca, texto blanco */
.pos-drawer :deep(.v-list-item.v-list-item--active),
.pos-drawer :deep(.v-list-item.v-list-item--active:hover) {
  background: rgb(var(--v-theme-primary)) !important;
  color: #fff !important;
}
.pos-drawer :deep(.v-list-item.v-list-item--active .v-list-item-title) { font-weight: 800 !important; }
.pos-drawer :deep(.v-list-item.v-list-item--active .v-icon) { color: #fff !important; }

/* Hijos de un grupo: sin icono, adentro */
.pos-drawer :deep(.nav-section .v-list-item.nav-item) {
  height: 36px;
  min-height: 36px !important;
  padding-inline-start: 46px !important;
}
.pos-drawer :deep(.nav-section .v-list-item.nav-item .v-list-item__prepend) { display: none !important; }
.pos-drawer :deep(.nav-section .v-list-item .v-list-item-title) { font-size: 14px !important; }

/* Nombre corto: solo en el rail */
.nav-corto { display: none; }

/* Plegado (rail): icono arriba y nombre corto abajo, 62 x 56 */
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item),
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item.nav-item) {
  width: 62px !important;
  min-width: 62px !important;
  max-width: 62px !important;
  height: 56px !important;
  min-height: 56px !important;
  margin: 0 auto 2px !important;
  padding: 0 4px !important;
  border-radius: 10px !important;
}
.pos-drawer.v-navigation-drawer--rail :deep(.v-list-item .v-list-item__prepend) {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 2px !important;
  width: 100% !important;
}
.pos-drawer.v-navigation-drawer--rail .nav-corto {
  display: block;
  max-width: 100%;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* En el rail no se despliegan los grupos: se ven los accesos y los grupos */
.pos-drawer.v-navigation-drawer--rail :deep(.nav-section) { display: none !important; }

/* Texto e iconos: los estilos viejos los forzaban a blanco (fondo azul). */
.pos-drawer :deep(.v-list-item__prepend > .v-icon),
.pos-drawer :deep(.v-list-item__append .v-icon),
.pos-drawer :deep(.v-list-item-title),
.pos-drawer :deep(.v-list-item__content) {
  color: #1f2a3a !important;
}
.pos-drawer :deep(.v-list-item--active .v-list-item__prepend > .v-icon),
.pos-drawer :deep(.v-list-item--active .v-list-item__append .v-icon),
.pos-drawer :deep(.v-list-item--active .v-list-item-title),
.pos-drawer :deep(.v-list-item--active .v-list-item__content) {
  color: #fff !important;
  font-weight: 800 !important;
}
.v-theme--dark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item__prepend > .v-icon),
.v-theme--dark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item-title),
.v-theme--dark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item__append .v-icon),
.v-theme--adminDark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item__prepend > .v-icon),
.v-theme--adminDark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item-title),
.v-theme--adminDark .pos-drawer :deep(.v-list-item:not(.v-list-item--active) .v-list-item__append .v-icon) {
  color: #e3e8f0 !important;
}
/* =========================
   MENU CON LA FORMA DE LA PLATAFORMA DE GESTION DE LA CAJA (2026-12-10)
   Calcado de cajaprev.whitetec.org/gestion (components/panel/Armazon.tsx):
   riel de 88 px en el azul de la barra superior con iconos de 56 px (la
   seccion actual en blanco), columna blanca de 288 px con titulo, detalle y
   boton para ocultarla, filas de 52 px sin redondeo y la pantalla actual en
   cuadro lleno del azul de accion del kit (#0f6fae) con letra blanca.
========================= */
.pos-drawer.menu-gestion {
  background: #fff !important;
  border-right: 1px solid #dbe3ec !important;
}
.pos-drawer.menu-gestion :deep(.v-navigation-drawer__content) {
  background: #fff !important;
  overflow: hidden !important;
}
.menu-caja { display: flex; height: 100%; }

.menu-riel {
  width: 88px;
  flex: 0 0 88px;
  background: #0b2a45;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 0;
  overflow-y: auto;
  scrollbar-width: none;
}
.riel-btn {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
}
.riel-btn .v-icon { color: inherit !important; }
.riel-btn:hover { background: rgba(255, 255, 255, 0.12); color: #fff; }
.riel-btn.abierta { background: rgba(255, 255, 255, 0.15); color: #fff; }
.riel-btn.activo { background: #fff; color: #0b2a45; }
.riel-btn:focus-visible { outline: 3px solid #8cc4e8; outline-offset: 2px; }
.riel-sep { width: 44px; height: 1px; margin: 6px 0; flex-shrink: 0; background: rgba(255, 255, 255, 0.25); }

.menu-columna {
  width: 288px;
  flex: 0 0 288px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 24px 12px;
  background: #fff;
  scrollbar-width: thin;
}
.columna-cab { display: flex; align-items: flex-start; gap: 8px; padding: 0 4px 16px 12px; }
.columna-textos { min-width: 0; flex: 1; }
.columna-titulo { margin: 0; font-size: 22px; font-weight: 800 !important; line-height: 1.15; letter-spacing: -0.01em; color: #0b2a45; }
.columna-detalle { margin: 4px 0 0; font-size: 14.5px; line-height: 1.35; color: #5a6678; }
.columna-ocultar {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: #5a6678;
  cursor: pointer;
}
.columna-ocultar:hover { background: #eef3f8; color: #0b2a45; }
.columna-ocultar:focus-visible { outline: 3px solid #0f6fae; }
.columna-lista { padding: 0 !important; background: transparent !important; }

.pos-drawer .menu-columna :deep(.v-list-item),
.pos-drawer .menu-columna :deep(.nav-section .v-list-item.nav-item) {
  height: 52px !important;
  min-height: 52px !important;
  margin: 0 0 2px !important;
  padding-inline: 14px !important;
  border-radius: 0 !important;
  color: #2b3646 !important;
  box-shadow: none !important;
}
.pos-drawer .menu-columna :deep(.nav-section .v-list-item.nav-item .v-list-item__prepend) {
  display: flex !important;
  width: 22px !important;
  min-width: 22px !important;
  margin-inline-end: 14px !important;
}
.pos-drawer .menu-columna :deep(.v-list-item .v-list-item__prepend .v-icon) {
  font-size: 22px !important;
  width: 22px !important;
  height: 22px !important;
  color: #6b7686 !important;
}
.pos-drawer .menu-columna :deep(.v-list-item .v-list-item-title) {
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #2b3646 !important;
}
.pos-drawer .menu-columna :deep(.v-list-item:hover) { background: #eef3f8 !important; }
.pos-drawer .menu-columna :deep(.v-list-item.v-list-item--active),
.pos-drawer .menu-columna :deep(.v-list-item.v-list-item--active:hover) {
  background: #0f6fae !important;
}
.pos-drawer .menu-columna :deep(.v-list-item.v-list-item--active .v-list-item__prepend .v-icon),
.pos-drawer .menu-columna :deep(.v-list-item.v-list-item--active .v-list-item-title) {
  color: #fff !important;
  font-weight: 800 !important;
}

/* Modo oscuro: el riel queda igual; la columna toma el fondo oscuro */
.v-theme--dark .pos-drawer.menu-gestion,
.v-theme--adminDark .pos-drawer.menu-gestion,
.v-theme--dark .pos-drawer.menu-gestion :deep(.v-navigation-drawer__content),
.v-theme--adminDark .pos-drawer.menu-gestion :deep(.v-navigation-drawer__content),
.v-theme--dark .menu-columna,
.v-theme--adminDark .menu-columna {
  background: #10141b !important;
  border-right-color: rgba(255, 255, 255, 0.10) !important;
}
.v-theme--dark .columna-titulo, .v-theme--adminDark .columna-titulo { color: #e3e8f0; }
.v-theme--dark .columna-detalle, .v-theme--adminDark .columna-detalle { color: #9aa5b6; }
.v-theme--dark .pos-drawer .menu-columna :deep(.v-list-item:not(.v-list-item--active) .v-list-item-title),
.v-theme--adminDark .pos-drawer .menu-columna :deep(.v-list-item:not(.v-list-item--active) .v-list-item-title),
.v-theme--dark .pos-drawer .menu-columna :deep(.v-list-item:not(.v-list-item--active) .v-icon),
.v-theme--adminDark .pos-drawer .menu-columna :deep(.v-list-item:not(.v-list-item--active) .v-icon) {
  color: #e3e8f0 !important;
}
.v-theme--dark .pos-drawer .menu-columna :deep(.v-list-item:hover),
.v-theme--adminDark .pos-drawer .menu-columna :deep(.v-list-item:hover) { background: rgba(255, 255, 255, 0.07) !important; }
/* Una regla general (html body .v-application .v-navigation-drawer *) fuerza
   peso 300 en todo el drawer: el titulo de la columna le gana por especificidad. */
html body .v-application .pos-drawer .columna-titulo { font-weight: 800 !important; }
html body .v-application .pos-drawer .columna-detalle { font-weight: 500 !important; }

/* Barra superior en escala con el menu nuevo (pedido del usuario 2026-12-10,
   "quedo medio chico"): 72 px como la de /gestion, marca, textos y botones
   mas grandes. Solo escritorio; el telefono tiene su propia barra. */
.pos-appbar .brand-mark { height: 44px; }
.pos-appbar :deep(.v-toolbar__content) { gap: 14px; padding: 0 20px 0 18px; }
.pos-appbar .nb-sep { height: 30px; }
.pos-appbar .nb-sucursal { font-size: 17px; }
.pos-appbar .nb-caja { height: 40px; padding: 0 14px; font-size: 15px; gap: 9px; }
.pos-appbar .nb-caja i { width: 10px; height: 10px; }
.pos-appbar .nb-fecha { font-size: 16px; }
.pos-appbar .nb-btn { width: 48px; height: 48px; }
.pos-appbar .nb-btn :deep(.v-icon) { font-size: 26px !important; width: 26px; height: 26px; }
.pos-appbar .nb-campana :deep(.v-btn.v-btn--icon) { width: 48px !important; height: 48px !important; }
.pos-appbar .nb-campana :deep(.v-icon) { font-size: 26px !important; }
.pos-appbar .nb-cuenta { height: 52px; gap: 12px; padding: 0 12px 0 7px; max-width: 300px; }
.pos-appbar .nb-cuenta :deep(.nb-cuenta__avatar) { width: 40px !important; height: 40px !important; }
.pos-appbar .nb-cuenta__iniciales { font-size: 15px; }
.pos-appbar .nb-cuenta__nombre { font-size: 16px; max-width: 180px; }
/* Pantallas angostas: la fecha cede lugar para que la cuenta entre entera */
@media (max-width: 1180px) { .pos-appbar .nb-fecha { display: none; } }
.pos-appbar .nb-cuenta__rol { font-size: 13px; }
</style>