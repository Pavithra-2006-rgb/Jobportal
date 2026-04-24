const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.json());

// DB
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "pavi@2006",
  database: "jobportal_v2"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected...");
});


// ================= REGISTER =================
app.post("/register", async (req, res) => {
  console.log("Register hit:", req.body); // 👈 add this
  const { id, name, email, password, role, company } = req.body;
  
  if (!name || !email || !password) return res.status(400).send("Missing fields");
  
  const hash = await bcrypt.hash(password, 10);
  
  db.query(
    "INSERT INTO users (id, name, email, password, role, company) VALUES (?, ?, ?, ?, ?, ?)",
    [id, name, email, hash, role, company || name],
    (err) => {
      if (err) {
        console.log("DB Error:", err.message); // 👈 add this
        if (err.code === "ER_DUP_ENTRY") return res.status(400).send("Email already registered");
        return res.status(500).send(err.message);
      }
      res.send("User registered");
    }
  );
});


// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  db.query("SELECT * FROM users WHERE email=?", [email], async (err, result) => {
    if (err) return res.status(500).send(err.message);
    if (result.length === 0) return res.status(400).send("User not found");
    const match = await bcrypt.compare(password, result[0].password);
    if (!match) return res.status(400).send("Wrong password");
    const user = { ...result[0] };
    delete user.password; // never send password to client
    res.json(user);
  });
});


// ================= GET USER BY ID =================
app.get("/users/:id", (req, res) => {
  db.query("SELECT id, name, email, role, company, location, title, about, skills, experience, education, phone, linkedin, github, industry, size, founded, website FROM users WHERE id=?", [req.params.id], (err, result) => {
    if (err) return res.status(500).send(err.message);
    if (result.length === 0) return res.status(404).send("User not found");
    res.json(result[0]);
  });
});


// ================= UPDATE USER PROFILE =================
app.put("/users/:id", (req, res) => {
  const {
    name, title, company, location, about, skills,
    experience, education, phone, linkedin, github,
    industry, size, founded, website
  } = req.body;

  db.query(
    "UPDATE users SET name=?, title=?, company=?, location=?, about=?, skills=?, experience=?, education=?, phone=?, linkedin=?, github=?, industry=?, size=?, founded=?, website=? WHERE id=?",
    [
      name || null,
      title || null,
      company || null,
      location || null,
      about || null,
      skills || null,
      experience || null,
      education || null,
      phone || null,
      linkedin || null,
      github || null,
      industry || null,
      size || null,
      founded || null,
      website || null,
      req.params.id
    ],
    (err) => {
      if (err) {
        console.log("Profile update error:", err.message);
        return res.status(500).send(err.message);
      }
      res.send("Profile updated");
    }
  );
});


// ================= GET ALL JOBS =================
app.get("/jobs", (req, res) => {
  db.query("SELECT * FROM jobs ORDER BY postedAt DESC", (err, result) => {
    if (err) return res.status(500).send(err.message);
    res.json(result);
  });
});


// ================= POST JOB =================
app.post("/jobs", (req, res) => {
  const { id, title, description, location, type, salary, deadline, employerId, company, logo, requirements, tags, status, postedAt } = req.body;
  db.query(
    "INSERT INTO jobs (id, title, description, location, type, salary, deadline, employerId, company, logo, requirements, tags, status, postedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [id, title, description, location, type, salary, deadline || null, employerId, company, logo, requirements, tags, status, postedAt],
    (err) => {
      if (err) return res.status(500).send(err.message);
      res.send("Job added");
    }
  );
});


// ================= UPDATE JOB =================
app.put("/jobs/:id", (req, res) => {
  const { title, description, location, type, salary, deadline, requirements, tags } = req.body;
  db.query(
    "UPDATE jobs SET title=?, description=?, location=?, type=?, salary=?, deadline=?, requirements=?, tags=? WHERE id=?",
    [title, description, location, type, salary, deadline || null, requirements, tags, req.params.id],
    (err) => {
      if (err) return res.status(500).send(err.message);
      res.send("Job updated");
    }
  );
});


// ================= UPDATE JOB STATUS =================
app.patch("/jobs/:id/status", (req, res) => {
  const { status } = req.body;
  db.query("UPDATE jobs SET status=? WHERE id=?", [status, req.params.id], (err) => {
    if (err) return res.status(500).send(err.message);
    res.send("Status updated");
  });
});


// ================= DELETE JOB =================
app.delete("/jobs/:id", (req, res) => {
  db.query("DELETE FROM jobs WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).send(err.message);
    res.send("Job deleted");
  });
});


// ================= APPLY =================
app.post("/apply", (req, res) => {
  const { id, jobId, seekerId, status, coverLetter, appliedAt } = req.body;
  db.query(
    "INSERT INTO applications (id, jobId, seekerId, status, coverLetter, appliedAt) VALUES (?,?,?,?,?,?)",
    [id, jobId, seekerId, status, coverLetter, appliedAt],
    (err) => {
      if (err) return res.status(500).send(err.message);
      res.send("Applied");
    }
  );
});


// ================= GET APPLICATIONS FOR A USER =================
// Returns all apps for a seeker, or all apps for all jobs by this employer
app.get("/applications/:userId", (req, res) => {
  const { userId } = req.params;
  // Try seeker first, then employer
  db.query("SELECT role FROM users WHERE id=?", [userId], (err, result) => {
    if (err) return res.status(500).send(err.message);
    if (result.length === 0) return res.json([]);
    if (result[0].role === "seeker") {
      db.query("SELECT * FROM applications WHERE seekerId=?", [userId], (err2, apps) => {
        if (err2) return res.status(500).send(err2.message);
        res.json(apps);
      });
    } else {
      // Employer: return all applications for their jobs
      db.query(
        "SELECT a.* FROM applications a JOIN jobs j ON a.jobId = j.id WHERE j.employerId=?",
        [userId],
        (err2, apps) => {
          if (err2) return res.status(500).send(err2.message);
          res.json(apps);
        }
      );
    }
  });
});


// ================= UPDATE APPLICATION STATUS =================
app.patch("/applications/:id/status", (req, res) => {
  const { status } = req.body;
  db.query("UPDATE applications SET status=? WHERE id=?", [status, req.params.id], (err) => {
    if (err) return res.status(500).send(err.message);
    res.send("Status updated");
  });
});


app.listen(5000, () => console.log("Server running on port 5000"));
