const express = require("express");
const app = express();

const http = require("http");
const server = http.createServer(app);

const { Server } = require("socket.io");

const io = new Server(server);

// ---------------------------------
// SERVIR ARCHIVOS DE /public
// ---------------------------------

app.use(
  express.static("public")
);

// ---------------------------------
// SOCKETS
// ---------------------------------

io.on("connection", (socket) => {

  console.log(
    "usuario conectado:",
    socket.id
  );

  socket.on(
    "mouseData",
    (data) => {

      // enviar a todos excepto quien envió
      socket.broadcast.emit(
        "mouseData",
        data
      );
    }
  );

  socket.on(
    "disconnect",
    () => {

      console.log(
        "usuario desconectado:",
        socket.id
      );

      // avisar a clientes
      io.emit(
        "userDisconnected",
        socket.id
      );
    }
  );
});

// ---------------------------------
// PUERTO
// ---------------------------------

const PORT =
  process.env.PORT || 3000;

// ---------------------------------
// INICIAR SERVIDOR
// ---------------------------------

server.listen(
  PORT,
  "0.0.0.0",
  () => {

    console.log(
      `Servidor público en puerto ${PORT}`
    );
  }
);