const { getPool } = require("../config/db");

function mapUsuarioRow(row, { includePassword = false } = {}) {
  if (!row) return null;
  const user = {
    idUsuario: row.id_usuario,
    idRol: row.id_rol,
    rol: row.rol_nombre,
    nombre: row.nombre,
    correo: row.correo,
    activo: Boolean(row.activo),
    creadoEn: row.creado_en,
    actualizadoEn: row.actualizado_en,
  };
  if (includePassword) {
    user.passwordHash = row.password_hash;
  }
  return user;
}

class MySQLUsuarioRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async buscarPorCorreo(correo) {
    const [rows] = await this.pool.execute(
      `SELECT u.id_usuario, u.id_rol, r.nombre AS rol_nombre, u.nombre, u.correo,
              u.password_hash, u.activo, u.creado_en, u.actualizado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE LOWER(u.correo) = LOWER(?)
       LIMIT 1`,
      [correo]
    );
    return mapUsuarioRow(rows[0], { includePassword: true });
  }

  async buscarPorId(idUsuario, { includePassword = false } = {}) {
    const [rows] = await this.pool.execute(
      `SELECT u.id_usuario, u.id_rol, r.nombre AS rol_nombre, u.nombre, u.correo,
              u.password_hash, u.activo, u.creado_en, u.actualizado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = ?
       LIMIT 1`,
      [idUsuario]
    );
    return mapUsuarioRow(rows[0], { includePassword });
  }

  async listarTodos() {
    const [rows] = await this.pool.execute(
      `SELECT u.id_usuario, u.id_rol, r.nombre AS rol_nombre, u.nombre, u.correo,
              u.activo, u.creado_en, u.actualizado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id_rol = u.id_rol
       ORDER BY u.id_usuario ASC`
    );
    return rows.map((row) => mapUsuarioRow(row));
  }

  async listarRoles() {
    const [rows] = await this.pool.execute(
      `SELECT id_rol AS idRol, nombre, descripcion
       FROM roles
       ORDER BY id_rol ASC`
    );
    return rows;
  }

  async buscarRolPorId(idRol) {
    const [rows] = await this.pool.execute(
      `SELECT id_rol AS idRol, nombre, descripcion
       FROM roles
       WHERE id_rol = ?
       LIMIT 1`,
      [idRol]
    );
    return rows[0] || null;
  }

  async guardar({ nombre, correo, passwordHash, idRol }) {
    const [result] = await this.pool.execute(
      `INSERT INTO usuarios (id_rol, nombre, correo, password_hash, activo)
       VALUES (?, ?, ?, ?, TRUE)`,
      [idRol, nombre, correo, passwordHash]
    );
    return this.buscarPorId(result.insertId);
  }

  async actualizar(idUsuario, { nombre, correo, idRol, passwordHash, activo }) {
    const fields = [];
    const params = [];

    if (nombre !== undefined) {
      fields.push("nombre = ?");
      params.push(nombre);
    }
    if (correo !== undefined) {
      fields.push("correo = ?");
      params.push(correo);
    }
    if (idRol !== undefined) {
      fields.push("id_rol = ?");
      params.push(idRol);
    }
    if (passwordHash !== undefined) {
      fields.push("password_hash = ?");
      params.push(passwordHash);
    }
    if (activo !== undefined) {
      fields.push("activo = ?");
      params.push(Boolean(activo));
    }

    if (fields.length === 0) {
      return this.buscarPorId(idUsuario);
    }

    params.push(idUsuario);
    await this.pool.execute(
      `UPDATE usuarios SET ${fields.join(", ")} WHERE id_usuario = ?`,
      params
    );
    return this.buscarPorId(idUsuario);
  }

  async desactivar(idUsuario) {
    await this.pool.execute(
      `UPDATE usuarios SET activo = FALSE WHERE id_usuario = ?`,
      [idUsuario]
    );
    return this.buscarPorId(idUsuario);
  }
}

module.exports = { MySQLUsuarioRepository };
