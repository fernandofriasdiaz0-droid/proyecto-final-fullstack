# 🩺 Medisys v4.0 — Plataforma Full Stack (Angular + Next.js + Node.js/Express + MongoDB)

> **Proyecto Final — Desarrollo de Aplicación Web Full Stack**  
> **Autor:** Jose Fernando Frias Diaz (`@fernandofriasdiaz0-droid`) , FRANCO RODRIGO OGANEKU FERNANDEZ (`@Caffecito86`), YANHIRA LIZETH GUTIERREZ PEREZ (`@yanhirapegut`)
> **Repositorio GitHub:** [`https://github.com/fernandofriasdiaz0-droid/proyecto-final-fullstack`](https://github.com/fernandofriasdiaz0-droid/proyecto-final-fullstack)  
> **Frontend 1 — Panel Administrativo Angular (Vercel):** [`https://medisys-admin-angular.vercel.app`](https://medisys-admin-angular.vercel.app)  
> **Frontend 2 — Plataforma de Clientes Next.js (Vercel):** [`https://medisys-clientes-nextjs.vercel.app`](https://medisys-clientes-nextjs.vercel.app)  
> **Backend API REST (Render + MongoDB Atlas):** [`https://proyecto-pa4-fullstack.onrender.com/api/health`](https://proyecto-pa4-fullstack.onrender.com/api/health)  
> **Caso Práctico:** Sistema de gestión de citas y servicios médicos (Administración interna + Portal de clientes)

---

## 1. Arquitectura General del Sistema

El sistema implementa **dos aplicaciones frontend independientes** que consumen el mismo **Backend API REST centralizado** y persisten toda la información en **MongoDB**:

```text
PROYECTO-FULLSTACK/
├── frontend-angular/          # Frontend 1: Panel Administrativo (Angular + TypeScript + Reactive Forms + Guards)
│   ├── src/app/components/    # Login, Dashboard KPIs, CRUD Servicios, Gestión Citas, Gestión Usuarios
│   ├── src/app/services/      # AuthService, AdminApiService
│   ├── src/app/guards/        # adminGuard (protección RBAC)
│   └── src/app/interceptors/  # authInterceptor (Bearer JWT + cierre ante 401)
├── frontend-nextjs/           # Frontend 2: Plataforma para Clientes (React + Next.js App Router + Context API)
│   ├── src/app/               # Catálogo (/), Reservar (/reservar), Mis Citas (/mis-citas), Login, Registro
│   ├── src/components/        # Navbar, ServiceCard
│   ├── src/context/           # AuthContext (gestión global de sesión JWT)
│   └── src/services/          # Cliente HTTP hacia la API REST
├── backend/                   # Backend Centralizado (Node.js + Express + TypeScript + Mongoose + JWT + Bcrypt)
│   ├── src/config/            # Conexión MongoDB Atlas / Local
│   ├── src/models/            # Colecciones relacionadas: Usuario, Servicio, Cita (ObjectId ref)
│   ├── src/controllers/       # Auth, Servicios, Citas, Dashboard
│   ├── src/middleware/        # verificarToken (JWT), autorizarRoles (RBAC), errorHandler
│   ├── src/routes/            # Endpoints REST (/api/auth, /api/servicios, /api/citas, /api/dashboard)
│   └── src/server.ts          # Servidor Express + CORS + Seguridad + Seed inicial
├── render.yaml                # Configuración lista para desplegar el Backend en Render
├── README.md                  # Documentación técnica y guía de despliegue en la nube
└── .gitignore                 # Protección de credenciales (.env) y carpetas compiladas
```

---

## 2. Diseño de Colecciones en MongoDB (Mongoose)

1. **`usuarios` (`UsuarioModel`)**:
   - `nombre`, `email` (único), `password` (hash con `bcryptjs`, 10 rondas), `telefono`, `rol` (`'admin' | 'cliente'`), `activo`, `ultimoAcceso`.
2. **`servicios` (`ServicioModel`)**:
   - `nombre`, `descripcion`, `especialidad`, `medico`, `precio`, `duracionMin`, `disponible`, `destacado`, `icono`.
3. **`citas` (`CitaModel`)** — *Relacionada mediante referencias `ObjectId`*:
   - `codigoReserva` (único, ej. `MED-2026-1001`), `usuarioId` (`ref: 'Usuario'`), `servicioId` (`ref: 'Servicio'`), `pacienteNombre`, `pacienteEmail`, `pacienteTelefono`, `fecha`, `hora`, `motivo`, `precioTotal`, `estado` (`Pendiente`, `Confirmada`, `En Atención`, `Completada`, `Cancelada`), `prioridad`.

---

## 3. Credenciales de Prueba (Seed Automático)

Al iniciar el backend por primera vez en una base vacía, se crean automáticamente usuarios, 8 servicios médicos y 4 citas relacionadas:

| Rol | Plataforma | Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador (`admin`)** | Panel Angular (`:4200`) | `admin@medisys.com` | `Admin123!` | Dashboard KPIs, CRUD Servicios, Gestión de Estados de Citas y Roles de Usuarios |
| **Cliente (`cliente`)** | Portal Next.js (`:3000`) | `cliente@medisys.com` | `Cliente123!` | Explorar servicios, reservar citas, consultar historial y cancelar reservas |

---

## 4. Instalación y Ejecución Local

### Requisitos previos
- **Node.js** v18 o superior
- **MongoDB** local o cadena de conexión **MongoDB Atlas** (si no hay MongoDB local en desarrollo, el servidor levanta automáticamente una instancia temporal en memoria para pruebas rápidas).

### Paso 1: Instalar dependencias de los 3 proyectos
Desde la carpeta raíz `proyecto-final-fullstack`:
```bash
npm run install:all
```

### Paso 2: Configurar variables de entorno
- Copia `backend/.env.example` a `backend/.env`
- Copia `frontend-nextjs/.env.example` a `frontend-nextjs/.env.local`

### Paso 3: Levantar los 3 servidores
Presiona **`Ctrl + Shift + B`** en VS Code, o abre 3 terminales:
```bash
# Terminal 1 — Backend Express (:4000)
npm run dev:backend

# Terminal 2 — Panel Administrativo Angular (:4200)
npm run dev:angular

# Terminal 3 — Plataforma de Clientes Next.js (:3000)
npm run dev:nextjs
```

---

## 5. Guía Paso a Paso para Desplegar en la Nube (Producción Gratuita)

### A. Base de Datos en MongoDB Atlas (Gratis)
1. Ingresa a [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) y crea un clúster gratuito (**M0 Free**).
2. En **Database Access**, crea un usuario de base de datos (ej. `medisys_user` y una contraseña segura).
3. En **Network Access**, haz clic en **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)** (necesario para que Render se conecte).
4. Haz clic en **Connect → Drivers** y copia tu cadena `MONGODB_URI`, por ejemplo:
   `mongodb+srv://medisys_user:<TU_PASSWORD>@cluster0.xxxxx.mongodb.net/medisys_final?retryWrites=true&w=majority`

### B. Backend Node.js + Express en Render (Gratis)
1. Entra a [https://render.com](https://render.com) e inicia sesión con tu cuenta de **GitHub** (`fernandofriasdiaz0-droid`).
2. Haz clic en **New + → Web Service** y selecciona este repositorio de GitHub.
3. Configura:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
4. En **Environment Variables**, agrega:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(pega tu cadena de MongoDB Atlas)*
   - `JWT_SECRET` = *(escribe una frase secreta larga, ej. `medisys_jwt_prod_2026_fernando_seguro`)*
   - `CORS_ORIGINS` = `*` *(o las URLs de Vercel cuando las tengas)*
5. Haz clic en **Create Web Service**. Render te dará una URL pública como:
   `https://medisys-final-api.onrender.com` (puedes verificarla abriendo `/api/health`).

### C. Frontend 2 (Clientes Next.js) en Vercel (Gratis)
1. Entra a [https://vercel.com](https://vercel.com) con tu cuenta de **GitHub**.
2. Haz clic en **Add New → Project** e importa el mismo repositorio.
3. En **Root Directory**, haz clic en **Edit** y selecciona **`frontend-nextjs`** (Framework Preset: **Next.js**).
4. En **Environment Variables**, agrega:
   - `NEXT_PUBLIC_API_URL` = `https://TU-BACKEND.onrender.com/api`
   - `NEXT_PUBLIC_ADMIN_URL` = *(la URL de tu Angular en Vercel)*
5. Haz clic en **Deploy**. Obtendrás el enlace público de clientes, ej.: `https://medisys-clientes.vercel.app`.

### D. Frontend 1 (Admin Angular) en Vercel (Gratis)
1. Antes de desplegar (o editando desde GitHub), coloca la URL real de tu backend de Render en `frontend-angular/src/environments/environment.prod.ts` (`apiUrl: 'https://TU-BACKEND.onrender.com/api'`).
2. En **Vercel**, haz clic nuevamente en **Add New → Project** e importa el mismo repositorio.
3. En **Root Directory**, selecciona **`frontend-angular`**.
4. Verifica la configuración de compilación:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist/medisys-admin/browser`
5. Haz clic en **Deploy**. Obtendrás el enlace público del panel administrativo, ej.: `https://medisys-admin.vercel.app`.
