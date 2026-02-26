# Verificación de Requisitos Funcionales - Control de Gastos

## Resumen

| RF   | Requisito                         | Estado   | Notas |
|------|-----------------------------------|----------|--------|
| RF-01 | Gestión de Categorías             | ✅ Cumple | |
| RF-02 | Registro de Gastos (Create)       | ✅ Cumple | |
| RF-03 | Listado de Gastos (Read)         | ✅ Cumple | |
| RF-04 | Visualización de Total            | ⚠️ Parcial | Ver nota RF-04 |
| RF-05 | Ordenamiento de Gastos           | ✅ Cumple | |
| RF-06 | Validaciones de Datos            | ✅ Cumple (frontend) | Backend debe replicar |

---

## RF-01: Gestión de Categorías

- **Crear categoría con nombre**: Implementado en `CategoriaForm.tsx`. El usuario escribe el nombre y al enviar se llama `createCategoria`. Validación: nombre requerido y mínimo 2 caracteres (en servicio).
- **Visualizar categorías**: Implementado en `CategoriaList.tsx` y `CategoriaItem.tsx`. Las categorías se muestran y se pueden seleccionar para filtrar gastos y para asignar al registrar un gasto.

**Componentes**: `CategoriaForm`, `CategoriaList`, `CategoriaItem`. Servicio: `categoriaService.ts` (GET/POST categorías). Hook: `useCategorias` en el mismo servicio.

---

## RF-02: Registro de Gastos (Create)

- **Formulario**: `GastoForm.tsx` con campos Descripción, Monto, Fecha y Hora (`datetime-local`), Categoría (select con categorías existentes).
- **Guardado**: Al enviar se llama `onSubmit` → `createGasto` del hook `useGastos` → `gastoService.createGasto` (POST al backend). El monto se envía como número.

**Cumple** con el formulario y el flujo de guardado. El backend debe persistir con Prisma y devolver el gasto creado.

---

## RF-03: Listado de Gastos (Read)

- **Tabla/lista**: `GastoTable.tsx` con columnas Descripción, Monto, Fecha y Hora, Categoría y Acciones. Cada fila es `GastoRow.tsx`.
- **Datos**: Los gastos vienen de `useGastos` → `getGastos` (GET con paginación y ordenamiento).

**Cumple**: se muestran todos los campos requeridos.

---

## RF-04: Visualización de Total

- **Implementación actual**: El total mostrado se calcula en `App.tsx` con `estadisticas.totalGastos` como suma de `gastos.reduce((sum, g) => sum + g.monto, 0)`.
- **Limitación**: `gastos` es solo la página actual (paginación). Por tanto, **el total mostrado es la suma de la página actual**, no de todos los gastos registrados.

**Recomendación**: Que el backend incluya en la respuesta de `GET /gastos` (o en un endpoint auxiliar) la **suma total de montos** de todos los gastos (p. ej. `totalMonto`). El frontend puede entonces mostrar ese valor como “Total general” y, si se desea, mantener un “Total página actual” aparte.

---

## RF-05: Ordenamiento de Gastos

- **Por Fecha y Hora**: En `App.tsx` hay botones de orden (Fecha, Monto, Descripción) que llaman `handleSort(field, order)`. En `GastoTable.tsx` las columnas tienen botones que llaman `onSort(field)` y se alterna asc/desc según la columna activa.
- **Backend**: `getGastos` envía `sortBy` y `order` en la query; el servidor debe ordenar por ese campo (p. ej. `fechaHora`) en orden ascendente o descendente.

**Cumple**: el usuario puede ordenar por Fecha y Hora (y por otros campos) desde la cabecera de la tabla y desde la barra de controles.

---

## RF-06: Validaciones de Datos

- **Frontend** (`GastoForm.tsx`):
  - **Monto**: Requerido, debe ser número válido y **mayor que cero** (`montoNum <= 0` → error). Input con `min="0.01"`, `step="0.01"`.
  - **Descripción**: Requerida, mínimo 3 caracteres.
  - **Categoría**: Requerida.
  - **Fecha y Hora**: Campo `required`.
  - Validación por campo y al enviar; si hay errores no se envía el formulario.

- **Backend**: El frontend asume que el API rechaza montos ≤ 0 y campos vacíos. Es importante que el backend (Express + Prisma) replique estas validaciones (p. ej. con express-validator o similar).

**Cumple** en frontend; backend debe implementar las mismas reglas.

---

## Correcciones realizadas durante la verificación

1. **Tipo `ApiResponse`**: No existía en `src/types/index.ts`. Se añadió para que `categoriaService` compile correctamente.
2. **Hook `useCategorias`**: Los métodos del hook llamaban a sí mismos (recursión) en lugar de a las funciones del API. Se introdujeron alias `createCategoriaApi`, `updateCategoriaApi`, `deleteCategoriaApi` y el hook los usa para las peticiones HTTP.
3. **`refresh` en `useCategorias`**: `App` esperaba `refresh` para refrescar categorías. El hook ahora devuelve `refresh: fetchCategorias`.
4. **Icono de orden en App**: El className del icono “Descripción” usaba comillas y no interpretaba la variable. Se cambió a template literal para que el icono de orden (up/down) se muestre bien.
5. **Paginación**: La página total y el botón “Siguiente” usaban `gastos.length` (solo la página actual). Se actualizó para usar `totalGastosCount` (total de registros devuelto por el API) y así calcular bien el número de páginas y deshabilitar “Siguiente” en la última página.

---

## Backend (fuera de este repo)

Este proyecto contiene solo el frontend (React + TypeScript + Vite). Para cumplir al 100% los RF se necesita:

- **Express**: Rutas `GET/POST /api/categorias`, `GET/POST/PUT/DELETE /api/gastos` (y opcionalmente paginación con `totalMonto` para RF-04).
- **Prisma**: Modelos `Categoria` (id, nombre) y `Gasto` (id, descripcion, monto, fechaHora, categoriaId), con las validaciones de monto > 0 y campos obligatorios.
- **PostgreSQL**: Base de datos configurada en el schema de Prisma.

Si tienes el backend en otro repositorio, conviene aplicar allí las validaciones de RF-06 y, si se desea total global correcto con paginación, incluir `totalMonto` en la respuesta de listado de gastos.
