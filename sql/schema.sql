-- ==============================================================================
-- El Rincón del Sazón — Esquema relacional MySQL 8.0 / TiDB Cloud Serverless
-- Proyecto Formativo #5 (ADSO — Ficha 3407799)
-- Normalización: 1FN – 3FN | Motor: InnoDB | Codificación: UTF8MB4
-- Alineado con evidences/mer/draw/MER.drawio y SRS (RF-01 a RF-12, RN-01 a RN-06)
-- ==============================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS el_rincon_del_sazon
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE el_rincon_del_sazon;

-- ------------------------------------------------------------------------------
-- 1. Tabla: roles
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id_rol INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  descripcion VARCHAR(150) NULL,
  CONSTRAINT pk_roles PRIMARY KEY (id_rol),
  CONSTRAINT uq_roles_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Tabla: usuarios (desactivación lógica mediante activo — RN-06)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT NOT NULL AUTO_INCREMENT,
  id_rol INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_usuarios PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuarios_correo UNIQUE (correo),
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol)
    REFERENCES roles (id_rol)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_usuarios_rol (id_rol),
  INDEX idx_usuarios_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Tabla: mesas (control de estado — RF-07, RN-05)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mesas (
  id_mesa INT NOT NULL AUTO_INCREMENT,
  numero INT NOT NULL,
  capacidad INT NOT NULL,
  estado ENUM('disponible', 'ocupada', 'reservada') NOT NULL DEFAULT 'disponible',
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_mesas PRIMARY KEY (id_mesa),
  CONSTRAINT uq_mesas_numero UNIQUE (numero),
  CONSTRAINT chk_mesas_numero CHECK (numero > 0),
  CONSTRAINT chk_mesas_capacidad CHECK (capacidad > 0),
  INDEX idx_mesas_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Tabla: categorias (desactivación lógica — RF-04, RN-01, RN-06)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(60) NOT NULL,
  descripcion VARCHAR(200) NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_categorias PRIMARY KEY (id_categoria),
  CONSTRAINT uq_categorias_nombre UNIQUE (nombre),
  INDEX idx_categorias_activa (activa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. Tabla: productos (disponibilidad y desactivación lógica — RF-05, RF-06)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
  id_producto INT NOT NULL AUTO_INCREMENT,
  id_categoria INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NULL,
  precio DECIMAL(10,2) NOT NULL,
  disponible BOOLEAN NOT NULL DEFAULT TRUE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_productos PRIMARY KEY (id_producto),
  CONSTRAINT fk_productos_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias (id_categoria)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_productos_precio CHECK (precio > 0),
  INDEX idx_productos_categoria (id_categoria),
  INDEX idx_productos_disponible_activo (disponible, activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. Tabla: pedidos (flujo de cocina y reportes — RF-08 a RF-12, RN-02 a RN-05)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
  id_pedido INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  id_mesa INT NOT NULL,
  estado ENUM('pendiente', 'en_preparacion', 'listo', 'entregado', 'cancelado') NOT NULL DEFAULT 'pendiente',
  total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  observaciones VARCHAR(255) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_pedidos PRIMARY KEY (id_pedido),
  CONSTRAINT fk_pedidos_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id_usuario)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_pedidos_mesa FOREIGN KEY (id_mesa)
    REFERENCES mesas (id_mesa)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_pedidos_total CHECK (total >= 0),
  INDEX idx_pedidos_estado_creado (estado, creado_en),
  INDEX idx_pedidos_mesa (id_mesa),
  INDEX idx_pedidos_usuario (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. Tabla: detalle_pedidos (precio histórico y subtotales — RF-08, RN-02)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS detalle_pedidos (
  id_detalle_pedido INT NOT NULL AUTO_INCREMENT,
  id_pedido INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  notas VARCHAR(200) NULL,
  CONSTRAINT pk_detalle_pedidos PRIMARY KEY (id_detalle_pedido),
  CONSTRAINT fk_detalle_pedido FOREIGN KEY (id_pedido)
    REFERENCES pedidos (id_pedido)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto)
    REFERENCES productos (id_producto)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_detalle_cantidad CHECK (cantidad > 0),
  CONSTRAINT chk_detalle_precio CHECK (precio_unitario > 0),
  CONSTRAINT chk_detalle_subtotal CHECK (subtotal > 0),
  INDEX idx_detalle_pedido (id_pedido),
  INDEX idx_detalle_producto (id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. Tabla: revoked_tokens (revocación persistente de sesiones JWT en logout)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS revoked_tokens (
  jti VARCHAR(64) NOT NULL,
  id_usuario INT NOT NULL,
  expira_en DATETIME NOT NULL,
  revocado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_revoked_tokens PRIMARY KEY (jti),
  CONSTRAINT fk_revoked_tokens_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id_usuario)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  INDEX idx_revoked_tokens_expira (expira_en),
  INDEX idx_revoked_tokens_usuario (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
