import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("voluntrack.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS volunteers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dni TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    registration_date TEXT,
    department TEXT,
    activity_type TEXT,
    photo TEXT
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    responsible TEXT,
    location TEXT,
    volunteer_count INTEGER,
    start_date TEXT,
    end_date TEXT
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    volunteer_id INTEGER,
    activity_id INTEGER,
    date TEXT,
    status TEXT, -- P (Present), A (Absent), T (Tardy), NA
    FOREIGN KEY(volunteer_id) REFERENCES volunteers(id),
    FOREIGN KEY(activity_id) REFERENCES activities(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    volunteer_id INTEGER,
    activity_id INTEGER,
    role TEXT,
    assigned_task TEXT,
    schedule TEXT,
    status TEXT, -- Asignado, Pendiente, Sin tarea
    FOREIGN KEY(volunteer_id) REFERENCES volunteers(id),
    FOREIGN KEY(activity_id) REFERENCES activities(id)
  );

  -- Insert sample data if empty
  INSERT OR IGNORE INTO volunteers (id, name, dni, email, phone, registration_date, department, activity_type)
  VALUES (1, 'Juan Sanchez', '77889900', 'juan.sanchez@ejemplo.com', '+51 987 654 321', '2026-02-18', 'STORE', 'PRESENCIAL');
  
  INSERT OR IGNORE INTO activities (id, name, description, responsible, location, volunteer_count, start_date, end_date)
  VALUES (1, 'Taller de Sostenibilidad', 'Un taller práctico sobre prácticas sostenibles en el hogar.', 'EcoOrg', 'Lima - San Miguel', 15, '2026-03-01', '2026-03-01');

  INSERT OR IGNORE INTO attendance (volunteer_id, activity_id, date, status)
  VALUES (1, 1, '2026-03-01', 'P');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/volunteers/:id", (req, res) => {
    const volunteer = db.prepare("SELECT * FROM volunteers WHERE id = ?").get(req.params.id);
    if (!volunteer) return res.status(404).json({ error: "Volunteer not found" });
    
    // Also get activities they are involved in (via attendance or tasks)
    const activities = db.prepare(`
      SELECT DISTINCT a.* FROM activities a
      LEFT JOIN attendance att ON a.id = att.activity_id
      LEFT JOIN tasks t ON a.id = t.activity_id
      WHERE att.volunteer_id = ? OR t.volunteer_id = ?
    `).all(req.params.id, req.params.id);
    
    res.json({ ...volunteer, activities });
  });

  app.get("/api/activities/:id", (req, res) => {
    const activity = db.prepare("SELECT * FROM activities WHERE id = ?").get(req.params.id);
    if (!activity) return res.status(404).json({ error: "Activity not found" });
    
    const { volunteer_id } = req.query;
    let volunteerStats = null;
    
    if (volunteer_id) {
      // Get attendance count for this specific volunteer in this activity
      const attendance = db.prepare(`
        SELECT COUNT(*) as count FROM attendance 
        WHERE activity_id = ? AND volunteer_id = ? AND status = 'P'
      `).get(req.params.id, volunteer_id);
      
      // Assuming each attendance 'P' counts as 4 hours for this example
      volunteerStats = {
        attendanceCount: attendance.count,
        totalHours: attendance.count * 4 
      };
    }
    
    res.json({ ...activity, volunteerStats });
  });

  app.get("/api/volunteers", (req, res) => {
    const volunteers = db.prepare("SELECT * FROM volunteers").all();
    res.json(volunteers);
  });

  app.post("/api/volunteers", (req, res) => {
    const { name, dni, email, phone, registration_date, department, activity_type, photo } = req.body;
    const info = db.prepare(`
      INSERT INTO volunteers (name, dni, email, phone, registration_date, department, activity_type, photo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, dni, email, phone, registration_date, department, activity_type, photo);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/volunteers/:id", (req, res) => {
    const { name, dni, email, phone, registration_date, department, activity_type, photo } = req.body;
    db.prepare(`
      UPDATE volunteers 
      SET name = ?, dni = ?, email = ?, phone = ?, registration_date = ?, department = ?, activity_type = ?, photo = ?
      WHERE id = ?
    `).run(name, dni, email, phone, registration_date, department, activity_type, photo, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/activities", (req, res) => {
    const activities = db.prepare("SELECT * FROM activities").all();
    res.json(activities);
  });

  app.post("/api/activities", (req, res) => {
    const { name, description, responsible, location, volunteer_count, start_date, end_date } = req.body;
    const info = db.prepare(`
      INSERT INTO activities (name, description, responsible, location, volunteer_count, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, description, responsible, location, volunteer_count, start_date, end_date);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/attendance", (req, res) => {
    const { activity_id, month } = req.query;
    const attendance = db.prepare("SELECT * FROM attendance WHERE activity_id = ?").all(activity_id);
    res.json(attendance);
  });

  app.post("/api/attendance", (req, res) => {
    const { volunteer_id, activity_id, date, status } = req.body;
    db.prepare(`
      INSERT OR REPLACE INTO attendance (volunteer_id, activity_id, date, status)
      VALUES (?, ?, ?, ?)
    `).run(volunteer_id, activity_id, date, status);
    res.json({ success: true });
  });

  app.get("/api/reports/summary", (req, res) => {
    const volunteerCount = db.prepare("SELECT COUNT(*) as count FROM volunteers").get().count;
    const activityCount = db.prepare("SELECT COUNT(*) as count FROM activities").get().count;
    const attendanceCount = db.prepare("SELECT COUNT(*) as count FROM attendance WHERE status = 'P'").get().count;
    
    const volunteersByDept = db.prepare(`
      SELECT department, COUNT(*) as count 
      FROM volunteers 
      GROUP BY department
    `).all();
    
    const attendanceByActivity = db.prepare(`
      SELECT a.name, COUNT(att.id) as count
      FROM activities a
      LEFT JOIN attendance att ON a.id = att.activity_id AND att.status = 'P'
      GROUP BY a.id
    `).all();

    res.json({
      volunteerCount,
      activityCount,
      attendanceCount,
      volunteersByDept,
      attendanceByActivity
    });
  });

  app.get("/api/tasks", (req, res) => {
    const { activity_id } = req.query;
    const tasks = db.prepare("SELECT * FROM tasks WHERE activity_id = ?").all(activity_id);
    res.json(tasks);
  });

  app.get("/api/activities/:id/volunteers", (req, res) => {
    const volunteers = db.prepare(`
      SELECT DISTINCT v.* FROM volunteers v
      JOIN attendance att ON v.id = att.volunteer_id
      WHERE att.activity_id = ?
    `).all(req.params.id);
    res.json(volunteers);
  });

  app.post("/api/tasks", (req, res) => {
    const { volunteer_id, activity_id, role, assigned_task, schedule, status } = req.body;
    db.prepare(`
      INSERT OR REPLACE INTO tasks (volunteer_id, activity_id, role, assigned_task, schedule, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(volunteer_id, activity_id, role, assigned_task, schedule, status);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
