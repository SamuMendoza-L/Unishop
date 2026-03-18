# UniShop — Sistema de Gestión de Inventarios

Stack: React + Tailwind (frontend) · Node.js + Express (backend) · PostgreSQL + Prisma (DB)

---

## Requisitos previos
- Node.js v18+
- PostgreSQL instalado y corriendo
- npm

---

## Instalación paso a paso

### 1. Clonar / descomprimir el proyecto

### 2. Configurar la base de datos

Crea la base de datos en PostgreSQL:
```sql
CREATE DATABASE unishop_db;
```

### 3. Backend

```bash
cd backend
npm install
```

Edita el archivo `.env` con tus credenciales de PostgreSQL:
```
DATABASE_URL="postgresql://TU_USUARIO:TU_PASSWORD@localhost:5432/unishop_db"
JWT_SECRET="unishop_dev_secret_2025"
PORT=4000
FRONTEND_URL="http://localhost:5173"
```

Corre las migraciones y el seed:
```bash
npx prisma migrate dev --name init
npm run db:seed
```

Inicia el servidor:
```bash
npm run dev
```
El backend corre en http://localhost:4000

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```
El frontend corre en http://localhost:5173

---

## Cuentas de prueba (seed)

| Rol    | Email               | Contraseña  |
|--------|---------------------|-------------|
| Admin  | admin@unishop.co    | admin123    |
| Cliente| laura@unishop.co    | cliente123  |

---

## Módulos del dashboard Admin

| Módulo      | Descripción                                      |
|-------------|--------------------------------------------------|
| Dashboard   | Estadísticas, pedidos recientes, stock crítico   |
| Productos   | CRUD completo de productos e inventario          |
| Pedidos     | Gestión de pedidos con flujo de estados          |
| Ventas      | Historial de ventas completadas con métricas     |
| Gastos      | Registro y categorización de gastos              |
| Mensajes    | Chat en tiempo real con clientes vía Socket.io   |
| Reportes    | Gráficas de ventas por categoría y método de pago|

---

## Estructura del proyecto

```
unishop/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Modelos de la BD
│   │   └── seed.js            # Datos de prueba
│   ├── src/
│   │   ├── controllers/       # Lógica de negocio
│   │   ├── routes/            # Endpoints API
│   │   ├── middlewares/       # Auth JWT
│   │   ├── prisma/            # Cliente Prisma
│   │   └── index.js           # Entrada del servidor
│   └── .env
└── frontend/
    └── src/
        ├── context/           # AuthContext
        ├── services/          # Axios config
        ├── pages/admin/       # Dashboard, Productos, etc.
        ├── components/layout/ # AdminLayout, Sidebar
        └── App.jsx
```

---

## API Endpoints principales

```
POST   /api/auth/login
POST   /api/auth/registrar
GET    /api/dashboard/resumen
GET    /api/productos
POST   /api/productos
PUT    /api/productos/:id
DELETE /api/productos/:id
GET    /api/pedidos
PATCH  /api/pedidos/:id/estado
GET    /api/mensajes
POST   /api/mensajes
GET    /api/gastos
POST   /api/gastos
DELETE /api/gastos/:id
POST   /api/movimientos
```
