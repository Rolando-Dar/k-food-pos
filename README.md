# K-Food POS

Sistema sencillo de punto de venta (POS) y control de stock para un restaurante de comida coreana. Permite registrar ventas de platos preparados y productos coreanos consumibles, administrar inventario, y consultar reportes básicos.

Construido con **Angular 21**, componentes standalone y signals.

## Requisitos

- Node.js **24.15.0**
- Angular CLI **21.2.11**

Verifica tus versiones:

```bash
node -v
ng version
```

## Instalación

```bash
npm install
```

## Ejecutar en desarrollo

```bash
ng serve
```

La aplicación quedará disponible en `http://localhost:4200`.

## Build de producción

```bash
ng build
```

Los archivos compilados estarán en la carpeta `dist/`.

## Credenciales demo

El sistema usa un login simulado. Puedes ingresar con **cualquier usuario y contraseña** (por ejemplo `admin / admin`).

## Pantallas incluidas

1. **Login** – Ingreso al sistema.
2. **Dashboard / Resumen General** – KPIs del día, últimas ventas, alertas de stock.
3. **Nueva venta** – POS con catálogo, carrito, tipo de venta y método de pago.
4. **Platos** – Administración de platos preparados (CRUD).
5. **Productos** – Administración de productos coreanos con control de stock.
6. **Stock / Inventario** – Movimientos de stock (ingreso, ajuste, salida).
7. **Reportes** – KPIs, métodos de pago, ranking de ventas, historial.
8. **Configuración** – Datos del negocio, métodos de pago, categorías.

## Características

- ✅ Standalone components + lazy routes
- ✅ Signals para gestión de estado
- ✅ Diseño responsive (laptop, tablet, mobile)
- ✅ Auto descuento de stock al vender productos
- ✅ Sidebar colapsable en mobile
- ✅ Modales de confirmación y recibo
- ✅ Persistencia básica en `localStorage` (login y configuración)

## Estructura

```
src/
├── app/
│   ├── core/
│   │   ├── models/        # Interfaces y tipos
│   │   ├── services/      # DataService, AuthService
│   │   └── guards/        # authGuard
│   ├── shared/
│   │   └── components/
│   │       └── layout/    # Sidebar + header
│   └── features/
│       ├── login/
│       ├── dashboard/
│       ├── sales/
│       ├── dishes/
│       ├── products/
│       ├── stock/
│       ├── reports/
│       └── settings/
├── environments/
├── styles.scss
└── index.html
```

## Datos de ejemplo

El `DataService` incluye datos semilla realistas de un restaurante coreano: Ramen clásico, Dakgangjeong, Bibimbap, Shin Ramyun, Soju, Kimchi, etc.

## Notas

- No incluye gestión de mesas, cocina, delivery, clientes, ni multi-sucursal.
- No incluye recetas ni inventario de ingredientes.
- Pensado para una sola caja.
