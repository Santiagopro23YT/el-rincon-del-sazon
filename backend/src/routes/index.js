const { Router } = require("express");
const { createHealthRouter } = require("./health.routes");
const { createAuthRouter } = require("./auth.routes");
const { createUsuarioRouter } = require("./usuario.routes");
const { createCategoriaRouter } = require("./categoria.routes");
const { createProductoRouter } = require("./producto.routes");
const { MySQLUsuarioRepository } = require("../repositories/mysqlUsuario.repository");
const { MySQLCategoriaRepository } = require("../repositories/mysqlCategoria.repository");
const { MySQLProductoRepository } = require("../repositories/mysqlProducto.repository");
const { AuthService } = require("../services/auth.service");
const { UsuarioService } = require("../services/usuario.service");
const { CategoriaService } = require("../services/categoria.service");
const { ProductoService } = require("../services/producto.service");
const { createAuthenticateJWT } = require("../middlewares/auth.middleware");

function createApiRouter(options = {}) {
  const router = Router();

  const usuarioRepository = options.usuarioRepository || new MySQLUsuarioRepository();
  const categoriaRepository = options.categoriaRepository || new MySQLCategoriaRepository();
  const productoRepository = options.productoRepository || new MySQLProductoRepository();

  const authService = options.authService || new AuthService(usuarioRepository);
  const usuarioService = options.usuarioService || new UsuarioService(usuarioRepository);
  const categoriaService = options.categoriaService || new CategoriaService(categoriaRepository);
  const productoService =
    options.productoService || new ProductoService(productoRepository, categoriaRepository);

  const authenticateJWT = options.authenticateJWT || createAuthenticateJWT(authService);

  router.use(createHealthRouter(options));
  router.use("/auth", createAuthRouter({ authService, authenticateJWT }));
  router.use("/usuarios", createUsuarioRouter({ usuarioService, authenticateJWT }));
  router.use("/categorias", createCategoriaRouter({ categoriaService, authenticateJWT }));
  router.use("/productos", createProductoRouter({ productoService, authenticateJWT }));

  return router;
}

module.exports = { createApiRouter };
