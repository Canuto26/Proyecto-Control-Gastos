-- CreateTable
CREATE TABLE "categorias" (
    "id" TEXT NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gastos" (
    "id" TEXT NOT NULL,
    "descripcion" VARCHAR(255) NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gastos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categorias_nombre_key" ON "categorias"("nombre");

-- CreateIndex
CREATE INDEX "gastos_fecha_hora_idx" ON "gastos"("fecha_hora");

-- CreateIndex
CREATE INDEX "gastos_categoria_id_idx" ON "gastos"("categoria_id");

-- CreateIndex
CREATE UNIQUE INDEX "gastos_descripcion_monto_fecha_hora_key" ON "gastos"("descripcion", "monto", "fecha_hora");

-- AddForeignKey
ALTER TABLE "gastos" ADD CONSTRAINT "gastos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
