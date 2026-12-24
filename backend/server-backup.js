
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const rateLimit = require("express-rate-limit");
const { Resend } = require("resend");
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const { randomUUID } = require("crypto");

const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Only PNG, JPG, and WebP images are allowed.")
      );
    }

    callback(null, true);
  },
});

const supabaseStorage = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);

const resend = new Resend(process.env.RESEND_API_KEY);

const app = express();
app.set("trust proxy", 1);

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: true,
    ca: fs.readFileSync(
      process.env.NODE_ENV === "production"
        ? "/etc/secrets/supabase-ca.crt"
        : path.join(__dirname, "supabase-ca.crt"),
      "utf8"
    ),
  },
});

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);


app.use(express.json({ limit: "10kb" }));

async function requireAdmin(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please sign in to continue.",
      });
    }

    const { data, error } = await supabaseAuth.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or expired. Please sign in again.",
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userEmail = data.user.email?.trim().toLowerCase();

    if (!adminEmail || !userEmail || userEmail !== adminEmail) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to manage projects.",
      });
    }

    req.adminUser = data.user;
    next();
  } catch (error) {
    console.error("Admin authentication failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify admin access.",
    });
  }
}

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many messages. Please try again in 15 minutes.",
  },
});

const validProjectFields = (body) => {
  const {
    title,
    description,
    image_url,
    project_url,
    github_url,
    technologies,
    display_order,
    is_published,
  } = body;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 200 ||
    typeof description !== "string" ||
    !description.trim() ||
    description.trim().length > 5000
  ) {
    return { error: "Title and description are required." };
  }

  for (const value of [image_url, project_url, github_url]) {
    if (
      value != null &&
      (typeof value !== "string" || value.length > 2048)
    ) {
      return { error: "Image and project links must be valid text." };
    }

    if (typeof value === "string" && value.trim()) {
      try {
        const url = new URL(value.trim());
        if (!["http:", "https:"].includes(url.protocol)) {
          return { error: "Links must use HTTP or HTTPS." };
        }
      } catch {
        return { error: "Please enter valid URLs for project links." };
      }
    }
  }

  if (
    technologies != null &&
    (!Array.isArray(technologies) ||
      technologies.length > 30 ||
      !technologies.every(
        (item) => typeof item === "string" && item.trim().length <= 50
      ))
  ) {
    return { error: "Technologies must be a list of text values." };
  }

  if (
    display_order != null &&
    (!Number.isInteger(display_order) ||
      display_order < 0 ||
      display_order > 100000)
  ) {
    return { error: "Display order must be a non-negative whole number." };
  }

  if (is_published != null && typeof is_published !== "boolean") {
    return { error: "Publish status must be true or false." };
  }

  return {
    values: {
      title: title.trim(),
      description: description.trim(),
      image_url: image_url?.trim() || null,
      project_url: project_url?.trim() || null,
      github_url: github_url?.trim() || null,
      technologies: (technologies || []).map((item) => item.trim()),
      display_order: display_order ?? 0,
      is_published: is_published ?? false,
    },
  };
};

// View all projects, including unpublished drafts.
app.get("/api/admin/projects", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, image_url, project_url,
              github_url, technologies, display_order, is_published,
              created_at, updated_at
       FROM public.projects
       ORDER BY display_order ASC, created_at DESC`
    );

    res.json({ success: true, projects: result.rows });
  } catch (error) {
    console.error("Unable to fetch admin projects:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to load projects.",
    });
  }
});

// Add a project.
app.post("/api/admin/projects", requireAdmin, async (req, res) => {
  const validation = validProjectFields(req.body || {});

  if (validation.error) {
    return res.status(400).json({
      success: false,
      message: validation.error,
    });
  }

  const p = validation.values;

  try {
    const result = await pool.query(
      `INSERT INTO public.projects
       (title, description, image_url, project_url, github_url,
        technologies, display_order, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        p.title,
        p.description,
        p.image_url,
        p.project_url,
        p.github_url,
        p.technologies,
        p.display_order,
        p.is_published,
      ]
    );

    res.status(201).json({
      success: true,
      project: result.rows[0],
    });
  } catch (error) {
    console.error("Unable to create project:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to create project.",
    });
  }
});

// Edit an existing project.
app.put("/api/admin/projects/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id) || id === "0") {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
  }

  const validation = validProjectFields(req.body || {});

  if (validation.error) {
    return res.status(400).json({
      success: false,
      message: validation.error,
    });
  }

  const p = validation.values;

  try {
    const result = await pool.query(
      `UPDATE public.projects
       SET title = $1, description = $2, image_url = $3,
           project_url = $4, github_url = $5, technologies = $6,
           display_order = $7, is_published = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        p.title,
        p.description,
        p.image_url,
        p.project_url,
        p.github_url,
        p.technologies,
        p.display_order,
        p.is_published,
        id,
      ]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.json({ success: true, project: result.rows[0] });
  } catch (error) {
    console.error("Unable to update project:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update project.",
    });
  }
});

// Publish or unpublish a project.
app.patch(
  "/api/admin/projects/:id/publish",
  requireAdmin,
  async (req, res) => {
    const { id } = req.params;
    const { is_published } = req.body || {};

    if (!/^\d+$/.test(id) || id === "0") {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    if (typeof is_published !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Provide is_published as true or false.",
      });
    }

    try {
      const result = await pool.query(
        `UPDATE public.projects
         SET is_published = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [is_published, id]
      );

      if (!result.rowCount) {
        return res.status(404).json({
          success: false,
          message: "Project not found.",
        });
      }

      res.json({ success: true, project: result.rows[0] });
    } catch (error) {
      console.error("Unable to change publish status:", error.message);
      res.status(500).json({
        success: false,
        message: "Unable to change publish status.",
      });
    }
  }
);

// Delete a project.
app.delete("/api/admin/projects/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id) || id === "0") {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM public.projects WHERE id = $1 RETURNING id`,
      [id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.json({ success: true, message: "Project deleted successfully." });
  } catch (error) {
    console.error("Unable to delete project:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to delete project.",
    });
  }
});

// Test the database connection
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      success: true,
      message: "Portfolio backend and PostgreSQL are connected!",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// Receive contact form messages
app.post("/api/contact", contactLimiter, async (req, res) => {
  const { name, email, message } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim() ||
    name.trim().length > 100 ||
    email.trim().length > 254 ||
    message.trim().length > 5000 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Please enter valid contact details and a message.",
    });
  }

  try {
    // 1. Save the message to Supabase
    const result = await pool.query(
      `INSERT INTO public.contact_messages (name, email, message)
       VALUES ($1, $2, $3)
       RETURNING id, created_at`,
      [name.trim(), email.trim(), message.trim()]
    );

    // 2. Send email notification (without failing the form if email fails)
    try {
      const { data, error } = await resend.emails.send({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: ["shreyamirajkar.05@gmail.com"],
        subject: `New portfolio message from ${name.trim()}`,
        text: `You received a new message through your portfolio.

Name: ${name.trim()}
Email: ${email.trim()}

Message:
${message.trim()}`,
      });

      if (error) {
        console.error("Email notification failed:", error);
      } else {
        console.log("Email notification sent:", data.id);
      }
    } catch (emailError) {
      console.error(
        "Email notification failed:",
        emailError.message
      );
    }

    // 3. Return success when the message is saved
    return res.status(201).json({
      success: true,
      message: "Your message was saved successfully!",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error("Contact submission failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save your message. Please try again.",
    });
  }
});

const PORT = process.env.PORT || 5000;
app.post(
  "/api/admin/upload-image",
  requireAdmin,
  (req, res, next) => {
    imageUpload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error: err.message || "Image upload failed.",
        });
      }

      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "Please select an image.",
        });
      }

      const extensions = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
      };

      const filePath =
        `projects/${randomUUID()}.${extensions[req.file.mimetype]}`;

      const { error: uploadError } = await supabaseStorage
        .storage
        .from("project-images")
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Supabase image upload failed:", uploadError.message);

        return res.status(500).json({
          error: "Could not upload the image. Please try again.",
        });
      }

      const { data } = supabaseStorage
        .storage
        .from("project-images")
        .getPublicUrl(filePath);

      return res.status(201).json({
        image_url: data.publicUrl,
        path: filePath,
      });
    } catch (error) {
      console.error("Image upload error:", error.message);

      return res.status(500).json({
        error: "An unexpected image upload error occurred.",
      });
    }
  }
);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("SIGINT", async () => {
  await pool.end();
  process.exit(0);
});
