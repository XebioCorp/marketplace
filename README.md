# 🚀 Marketplace 360°

**Plataforma B2B de comercio mayorista** construida con Next.js 16, PostgreSQL, Firebase Auth y lista para Docker Swarm.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)
![Docker](https://img.shields.io/badge/Docker_Swarm-Ready-2496ED?logo=docker)

---

## ⚡ Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 16 (React 19) + TailwindCSS 4 |
| Backend | Next.js API Routes (RSC) |
| Base de Datos | PostgreSQL + Prisma ORM |
| Auth | Firebase Auth (Google Sign-In) |
| Pagos | Stripe Checkout |
| IA | Gemini API (chat, SEO, pricing) |
| Deploy | Docker Swarm / Cloud Run |

---

## 🏗️ Setup Rápido (Desarrollo)

```bash
# 1. Clonar
git clone https://github.com/TU_USUARIO/marketplace-360.git
cd marketplace-360

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 4. Levantar PostgreSQL local (requiere Docker)
docker run -d --name pg-marketplace \
  -e POSTGRES_DB=marketplace360 \
  -e POSTGRES_USER=marketplace \
  -e POSTGRES_PASSWORD=dev123 \
  -p 5432:5432 postgres:16-alpine

# 5. Migrar la base de datos
npx prisma db push

# 6. Iniciar el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) 🎉

---

## 🐳 Deploy con Docker Swarm

### Requisitos
- Docker Swarm inicializado (`docker swarm init`)
- PostgreSQL accesible desde el Swarm
- Red externa `web` creada (`docker network create --driver overlay web`)

### Pasos

```bash
# 1. Build de la imagen
docker build -t marketplace360:latest .

# 2. Migrar la DB (solo la primera vez)
DATABASE_URL="postgresql://user:pass@tu-postgres:5432/marketplace360" npx prisma db push

# 3. Editar docker-compose.yml con tus valores
#    - DATABASE_URL → tu PostgreSQL externo
#    - Variables de Firebase Auth
#    - (Opcional) Stripe, Gemini keys

# 4. Deploy al Swarm
docker stack deploy -c docker-compose.yml marketplace

# 5. Verificar
docker service ls
docker service logs marketplace_app
```

### Conectar a PostgreSQL externo

En `docker-compose.yml`, cambia la variable `DATABASE_URL`:

```yaml
DATABASE_URL: "postgresql://marketplace_user:TU_PASSWORD@IP_DE_TU_SERVIDOR:5432/marketplace360?schema=public"
```

Si tu Postgres está en otro nodo del Swarm, usa el nombre del servicio:
```yaml
DATABASE_URL: "postgresql://marketplace_user:TU_PASSWORD@postgres:5432/marketplace360?schema=public"
```

---

## 📁 Estructura del Proyecto

```
marketplace-360/
├── prisma/
│   └── schema.prisma          # Esquema de la DB (User, Product, Order, Favorite)
├── src/
│   ├── app/
│   │   ├── api/               # API Routes (auth, products, checkout, AI)
│   │   ├── login/             # Página de login (Google + Email)
│   │   ├── catalogo/          # Catálogo de productos
│   │   ├── cart/              # Carrito de compras
│   │   ├── seller/dashboard/  # Panel del vendedor
│   │   └── product/[slug]/    # Página de producto individual
│   ├── components/            # Header, Footer, ProductCard, etc.
│   ├── context/AppContext.tsx  # Estado global (auth, cart, favorites)
│   └── lib/
│       ├── prisma.ts          # Prisma Client singleton
│       ├── firebase.ts        # Firebase Client (auth popup)
│       └── firebase-admin.ts  # Firebase Admin (token verification)
├── Dockerfile                 # Multi-stage build para producción
├── docker-compose.yml         # Stack de Docker Swarm
└── .env.example               # Variables de entorno de ejemplo
```

---

## 🔐 Seguridad

- **NUNCA** commitees `.env.local`, `.env`, ni archivos `*-firebase-adminsdk-*.json`
- Las claves `NEXT_PUBLIC_*` de Firebase son **públicas por diseño** (solo configuran el SDK del cliente)
- `FIREBASE_PRIVATE_KEY` es **secreto** — usar Docker Secrets o variables de entorno del host
- Stripe Webhook Secret debe configurarse en producción

---

## 📝 Licencia

MIT
