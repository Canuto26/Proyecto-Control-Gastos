# ControlGastos - Aplicación de Gestión de Gastos Personales

Aplicación full-stack para registrar, visualizar y gestionar gastos mensuales. Desarrollada con React, TypeScript, Node.js, Express y PostgreSQL.

## Requisitos Previos

Asegúrate de tener instalado en tu sistema:

- **Node.js** (v18 o superior)
- **npm** (v9 o superior)
- **PostgreSQL** (v18 o superior)
- **Git**

## Clonar el repositorio
git clone https://github.com/tu-usuario/control-gastos.git
cd control-gastos

## Guía de Instalación Rápida

### FRONTEND
-  React 19

* npm install
* npm install react react-dom
* npm install -D @vitejs/plugin-react vite
* npm install -D globals


- TypeScript

* npm install -D typescript @types/node @types/react @types/react-dom
* npm install -D eslint @eslint/js typescript-eslint
* npm install -D eslint-plugin-react-hooks eslint-plugin-react-refresh

#### Configuracion
1. Entrar al directorio del frontend (desde la raíz del proyecto)
- cd frontend

2. Configurar la URL de la API en .env
- VITE_API_URL=http://localhost:3000/api

3. Iniciar la aplicación en modo desarrollo
- npm run dev

#### Scripts disponibles
1. npm run dev          # Inicia servidor de desarrollo
2. npm run build        # Compila para producción
3. npm run preview      # Vista previa de la compilación
4. npm run lint         # Ejecuta linter

### BACKEND

- Node.js
`npm install`
`npm install express cors helmet morgan dotenv express-validator`
`npm install @prisma/client`

- Typescript

`npm install -D typescript @types/node @types/express @types/cors @types/morgan`
`npm install -D prisma ts-node nodemon`
`npm install -D @types/express-validator`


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
* CREATE DATABASE blue_building_db;

4. Ejecutar migraciones de Prisma
* npx prisma migrate dev --name init

5. Iniciar el servidor en modo desarrollo
* npm run dev

Nota: El backend estará disponible en `http://localhost:3000`

#### Scripts disponibles

1. npm run dev            # Inicia servidor en desarrollo 
2. npm run build        # Compila TypeScript a JavaScript
3. npm start            # Inicia servidor en producción
4. npm run prisma:generate  # Genera cliente Prisma
5. npm run prisma:studio    # Abre Prisma Studio (interfaz gráfica)




### Base de datos


```Modelo Prisma 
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