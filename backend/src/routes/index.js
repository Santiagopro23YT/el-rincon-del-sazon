const { Router } = require("express");
const { createHealthRouter } = require("./health.routes");
const { createAuthRouter } = require("./auth.routes");
const { createUsuarioRouter } = require("./usuario.routes");
const { createCategoriaRouter } = require("./categoria.routes");
const { createProductoRouter } = require("./producto.routes");
const { createMesaRouter } = require("./mesa.routes");
const { createPedidoRouter } = require("./pedido.routes");
const { createCocinaRouter } = require("./cocina.routes");
const { createReporteRouter } = require("./reporte.routes");
const { MySQLUsuarioRepository } = require("../repositories/mysqlUsuario.repository");
const { MySQLCategoriaRepository } = require("../repositories/mysqlCategoria.repository");
const { MySQLProductoRepository } = require("../repositories/mysqlProducto.repository");
const { MySQLMesaRepository } = require("../repositories/mysqlMesa.repository");
const { MySQLPedidoRepository } = require("../repositories/mysqlPedido.repository");
const { MySQLReporteRepository } = require("../repositories/mysqlReporte.repository");
const {
  MySQLTokenRevocationRepository,
  InMemoryTokenRevocationRepository,
} = require("../repositories/mysqlTokenRevocation.repository");
const { AuthService } = require("../services/auth.service");
const { UsuarioService } = require("../services/usuario.service");
const { CategoriaService } = require("../services/categoria.service");
const { ProductoService } = require("../services/producto.service");
const { MesaService } = require("../services/mesa.service");
const { PedidoService } = require("../services/pedido.service");
const { CocinaService } = require("../services/cocina.service");
const { ReporteService } = require("../services/reporte.service");
const { createAuthenticateJWT } = require("../middlewares/auth.middleware");
const { createLoginRateLimiter } = require("../middlewares/loginRateLimiter");

function createApiRouter(options = {}) {
  const router = Router();

  const usuarioRepository = options.usuarioRepository || new MySQLUsuarioRepository();
  const tokenRevocationRepository =
    options.tokenRevocationRepository ||
    (options.usuarioRepository
      ? new InMemoryTokenRevocationRepository()
      : new MySQLTokenRevocationRepository());
  const categoriaRepository = options.categoriaRepository || new MySQLCategoriaRepository();
  const productoRepository = options.productoRepository || new MySQLProductoRepository();
  const mesaRepository = options.mesaRepository || new MySQLMesaRepository();
  const pedidoRepository = options.pedidoRepository || new MySQLPedidoRepository();
  const reporteRepository = options.reporteRepository || new MySQLReporteRepository();

  const authService =
    options.authService || new AuthService(usuarioRepository, undefined, tokenRevocationRepository);
  const usuarioService = options.usuarioService || new UsuarioService(usuarioRepository);
  const categoriaService = options.categoriaService || new CategoriaService(categoriaRepository);
  const productoService =
    options.productoService || new ProductoService(productoRepository, categoriaRepository);
  const mesaService = options.mesaService || new MesaService(mesaRepository);
  const pedidoService =
    options.pedidoService ||
    new PedidoService(pedidoRepository, mesaRepository, productoRepository);
  const cocinaService = options.cocinaService || new CocinaService(pedidoRepository);
  const reporteService = options.reporteService || new ReporteService(reporteRepository);

  const authenticateJWT = options.authenticateJWT || createAuthenticateJWT(authService);
  const loginRateLimiter =
    options.loginRateLimiter || createLoginRateLimiter(options.loginRateLimit);

  router.use(createHealthRouter(options));
  router.use("/auth", createAuthRouter({ authService, authenticateJWT, loginRateLimiter }));
  router.use("/usuarios", createUsuarioRouter({ usuarioService, authenticateJWT }));
  router.use("/categorias", createCategoriaRouter({ categoriaService, authenticateJWT }));
  router.use("/productos", createProductoRouter({ productoService, authenticateJWT }));
  router.use("/mesas", createMesaRouter({ mesaService, authenticateJWT }));
  router.use("/pedidos", createPedidoRouter({ pedidoService, cocinaService, authenticateJWT }));
  router.use("/cocina", createCocinaRouter({ cocinaService, authenticateJWT }));
  router.use("/reportes", createReporteRouter({ reporteService, authenticateJWT }));

  return router;
}

module.exports = { createApiRouter };
