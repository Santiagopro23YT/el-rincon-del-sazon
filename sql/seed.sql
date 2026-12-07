-- ==============================================================================
-- El Rincón del Sazón — Datos semilla ficticios para desarrollo y pruebas
-- Compatible con MySQL 8.0 (Docker Compose) y TiDB Cloud Serverless
-- Contraseña ficticia de prueba para todos los usuarios demo: Sazon2026!
-- ==============================================================================

SET NAMES utf8mb4;

USE el_rincon_del_sazon;

-- ------------------------------------------------------------------------------
-- 1. Roles operativos (RF-02)
-- ------------------------------------------------------------------------------
INSERT IGNORE INTO roles (id_rol, nombre, descripcion) VALUES
  (1, 'Administrador', 'Acceso total a usuarios, menú, mesas, pedidos, cocina y reportes.'),
  (2, 'Mesero', 'Consulta menú, gestiona mesas, toma/edita pedidos pendientes y confirma entrega.'),
  (3, 'Cocinero', 'Consulta tablero FIFO de cocina y avanza estados de preparación.');

-- ------------------------------------------------------------------------------
-- 2. Usuarios ficticios de prueba (hashes bcrypt reales para "Sazon2026!")
-- ------------------------------------------------------------------------------
INSERT IGNORE INTO usuarios (id_usuario, id_rol, nombre, correo, password_hash, activo) VALUES
  (1, 1, 'Samuel Ramirez', 'admin@elrincondelsazon.co', '$2b$10$uQy00PvyNAv6FxEXAN7m5.V0J8T2ahVmkLPaRBdBHXIwc3y.gzilC', TRUE),
  (2, 2, 'Camila Torres', 'mesero@elrincondelsazon.co', '$2b$10$.3Ad7zSvU4Nb17PWTeHu2OSraflolArXsY1Ah.SaRyt74iIq5CFCK', TRUE),
  (3, 3, 'Laura Gómez', 'cocinero@elrincondelsazon.co', '$2b$10$UxsFC2GMROcBRk53/4BpaOjLROyEVsWtuMi9ea6AknJoYsKBwDuI.', TRUE),
  (4, 2, 'Diego Ruiz', 'inactivo@elrincondelsazon.co', '$2b$10$Msmk3tUfrbbLL0EEJgKCx.k8Z4dYvVjol6/QbEWwrBpmxzGUx.Hly', FALSE);

-- ------------------------------------------------------------------------------
-- 3. Mesas del salón (RF-07, RN-05)
-- ------------------------------------------------------------------------------
INSERT IGNORE INTO mesas (id_mesa, numero, capacidad, estado, activa) VALUES
  (1, 1, 4, 'disponible', TRUE),
  (2, 2, 2, 'disponible', TRUE),
  (3, 3, 4, 'disponible', TRUE),
  (4, 4, 6, 'reservada', TRUE),
  (5, 5, 4, 'disponible', TRUE),
  (6, 6, 2, 'disponible', TRUE),
  (7, 7, 6, 'disponible', TRUE),
  (8, 8, 4, 'disponible', TRUE);

-- ------------------------------------------------------------------------------
-- 4. Categorías del menú (RF-04)
-- ------------------------------------------------------------------------------
INSERT IGNORE INTO categorias (id_categoria, nombre, descripcion, activa) VALUES
  (1, 'Entradas', 'Acompañamientos y entradas típicas para abrir el apetito.', TRUE),
  (2, 'Platos fuertes', 'Especialidades tradicionales de la casa.', TRUE),
  (3, 'Bebidas', 'Jugos naturales y bebidas refrescantes.', TRUE),
  (4, 'Postres', 'Dulces y postres artesanales colombianos.', TRUE);

-- ------------------------------------------------------------------------------
-- 5. Productos del menú (RF-05, RF-06, RN-01)
-- Nota: "Trucha a la Plancha" inicia agotada (disponible = FALSE) para pruebas RN-01.
-- ------------------------------------------------------------------------------
INSERT IGNORE INTO productos (id_producto, id_categoria, nombre, descripcion, precio, disponible, activo) VALUES
  (1, 1, 'Patacones con Hogao', 'Cuatro monedas de plátano verde crocante con hogao casero.', 12000.00, TRUE, TRUE),
  (2, 1, 'Empanadas Criollas (x4)', 'Empanadas de maíz rellenas de carne desmechada y papa con ají.', 10000.00, TRUE, TRUE),
  (3, 2, 'Bandeja Paisa', 'Frijoles, arroz, chicharrón, carne molida, huevo, aguacate y arepa.', 32000.00, TRUE, TRUE),
  (4, 2, 'Ajiaco Santafereño', 'Tres papas, pollo desmechado, mazorca, guascas, crema y alcaparras.', 26000.00, TRUE, TRUE),
  (5, 2, 'Sancocho de Gallina', 'Caldo tradicional con yuca, plátano, papa, arroz y ensalada fresca.', 28000.00, TRUE, TRUE),
  (6, 2, 'Trucha a la Plancha', 'Trucha fresca al ajillo acompañada de patacón y ensalada de la casa.', 34000.00, FALSE, TRUE),
  (7, 3, 'Limonada de Coco', 'Bebida natural cremosa recién licuada con limón tahití y coco.', 10000.00, TRUE, TRUE),
  (8, 3, 'Jugo de Lulo en Agua', 'Jugo natural de lulo fresco recién preparado.', 7500.00, TRUE, TRUE),
  (9, 4, 'Arroz con Leche', 'Postre casero con canela, uvas pasas y queso campesino rallado.', 8500.00, TRUE, TRUE),
  (10, 4, 'Postre de Natas', 'Dulce artesanal en almíbar suave de panela y canela.', 9000.00, TRUE, TRUE);
