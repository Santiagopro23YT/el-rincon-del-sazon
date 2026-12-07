const http = require("node:http");

const port = Number(process.env.PORT) || 3000;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        status: "ok",
        service: "el-rincon-del-sazon-backend",
        stage: "docker-bootstrap",
        databaseTarget: `${process.env.DB_HOST || "mysql"}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME || "el_rincon_del_sazon"}`,
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ message: "Ruta no encontrada" }));
});

server.listen(port, () => {
  console.log(`[backend] Servidor base escuchando en puerto ${port}`);
});
