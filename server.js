import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "./db.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -------------------------
//  MIDDLEWARES IMPORTANTES
// -------------------------

// Necesario para que req.body tenga JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos públicos
app.use(express.static(path.join(__dirname, "public")));

// Motor de vistas
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// -------------------------
//        RUTAS
// -------------------------

// Página principal
app.get("/", (req, res) => {
    res.render("index");
});

// Guardar reservación
app.post("/reservar", async (req, res) => {
  const { name, people, date, time } = req.body;

  console.log("Body recibido:", req.body);

  // Si no llega time → error del front
  if (!time) {
    return res.status(400).send("Error: no se recibió la hora.");
  }

  // Validar horario
  const horaNum = parseInt(time.replace(":", ""));
  if (horaNum < 800 || horaNum > 2000) {
    return res.send("El horario debe ser entre 8:00 AM y 8:00 PM");
  }

  try {
    await db.query(
      "INSERT INTO reservaciones (`name`, `people`, `date`, `time`) VALUES (?, ?, ?, ?)",
      [name, people, date, time]
    );

    res.redirect("/reservaciones");
  } catch (error) {
    console.error("Error insertando en MySQL:", error);
    res.send("Error guardando la reservación.");
  }
});

// Ver todas las reservaciones
app.get("/reservaciones", async (req, res) => {
    const [rows] = await db.execute(
        "SELECT * FROM reservaciones ORDER BY date, time"
    );
    res.render("reservas", { reservaciones: rows });
});


// -------------------------
//        SERVIDOR
// -------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
