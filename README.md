# ControlGastos - Aplicación de Gestión de Gastos Personales

Aplicación full-stack para registrar, visualizar y gestionar gastos mensuales. Desarrollada con React, TypeScript, Node.js, Express y PostgreSQL.

## Requisitos Previos

Asegúrate de tener instalado en tu sistema:

- **Node.js** (v18 o superior)
- **npm** (v9 o superior)
- **PostgreSQL** (v18 o superior)
- **Git**

## Clonar el repositorio
```bash
git clone https://github.com/Canuto26/Proyecto-Control-Gastos.git
cd Proyecto-Control-Gastos
```
## Guía de Instalación Rápida

### FRONTEND
-  React 19
```bash
npm install
npm install react react-dom
npm install -D @vitejs/plugin-react vite
npm install -D globals
```

- TypeScript
```bash
npm install -D typescript @types/node @types/react @types/react-dom
npm install -D eslint @eslint/js typescript-eslint
npm install -D eslint-plugin-react-hooks eslint-plugin-react-refresh
```
#### Configuracion
1. Entrar al directorio del frontend (desde la raíz del proyecto)
```bash
cd frontend
```
2. Configurar la URL de la API en .env
```env
VITE_API_URL=http://localhost:3000/api
```
3. Iniciar la aplicación en modo desarrollo
```bash
npm run dev
```
#### Scripts disponibles
```bash
npm run dev          # Inicia servidor de desarrollo
npm run build        # Compila para producción
npm run preview      # Vista previa de la compilación
npm run lint         # Ejecuta linter
```
### BACKEND

- Node.js
```bash
npm install
npm install express cors helmet morgan dotenv express-validator
npm install @prisma/client
```
- Typescript
```bash
npm install -D typescript @types/node @types/express @types/cors @types/morgan
npm install -D prisma ts-node nodemon
npm install -D @types/express-validator
```

#### Configuración

1. Entrar al directorio del backend
- cd backend

2. Configurar la base de datos en .env
* Edita el archivo .env con tus credenciales de PostgreSQL:
```.env
 DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/control_gastos_db?schema=public"
 PORT=3000
 CLIENT_URL="http://localhost:5173"
```
3. Crear la base de datos en PostgreSQL
```sql
CREATE DATABASE blue_building_db;
```
4. Ejecutar migraciones de Prisma
```bash
npx prisma migrate dev --name init
```
5. Iniciar el servidor en modo desarrollo
```bash
npm run dev
```
Nota: El backend estará disponible en `http://localhost:3000`

#### Scripts disponibles
```bash
npm run dev            # Inicia servidor en desarrollo 
npm run build        # Compila TypeScript a JavaScript
npm start            # Inicia servidor en producción
npm run prisma:generate  # Genera cliente Prisma
npm run prisma:studio    # Abre Prisma Studio (interfaz gráfica)
```



### Base de datos


```Prisma 
model Categoria {
  id        String   @id @default(uuid())
  nombre    String   @unique
  gastos    Gasto[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Gasto {
  id          String   @id @default(uuid())
  descripcion String
  monto       Decimal  @db.Decimal(10, 2)
  fechaHora   DateTime
  categoria   Categoria @relation(fields: [categoriaId], references: [id])
  categoriaId String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([descripcion, monto, fechaHora])
  @@index([fechaHora])
  @@index([categoriaId])
}
```