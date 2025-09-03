const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const pool = require("./db");

const app = express();
const port = 5144;

app.use(cors());
app.use(bodyParser.json());

app.get("/api/projects", async (req, res)=> {
    try {
        const {category} = req.query;
        let result;

        if(category){
            result = await pool.query("SELECT * FROM projects WHERE category=$1", [category]);
        }else{
            result = await pool.query("SELECT * FROM projects");
        }
        res.json(result.rows);
    } catch (error) {
        console.error("Error fetching projects:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})

app.get("/api/projects/:id", async (req, res) => {
    try {
        const {id} = req.params;
        const result = await pool.query("SELECT * FROM projects WHERE id=$1", [id]);

        if(!result.rows[0]){
            return res.status(404).json({error: "Project not found"});
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error fetching Project:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})

app.post("/api/projects", async (req, res) => {
    try {
        const {title, category, completion_date, description,image_path, project_url} = req.body;

        if (!title || !category || !completion_date || !description) {
            return res.status(400).json({ error: "All fields are required" });
        }

// if (project_url && !/^https?:\/\/.+$/.test(project_url)) {
//       return res.status(400).json({ error: "Invalid project link format" });
//     }

    const formattedDate = completion_date ? completion_date.split('T')[0] : null;
    // print("Formatted Date:", formattedDate);

    const result = await pool.query(
      "INSERT INTO projects (title, category, completion_date, description, image_path, project_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [title, category, formattedDate, description, image_path || null, project_url || null]
    );
    // print(result);

    res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Error creating Project:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})


app.put("/api/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, completion_date, description, image_path, project_url } = req.body;

    const formattedDate = completion_date ? completion_date.split('T')[0] : null;
    const result = await pool.query(
      "UPDATE projects SET title=$1, category=$2, completion_date=$3, description=$4, image_path=$5, project_url=$6 WHERE id=$7 RETURNING *",
      [title, category, formattedDate, description, image_path || null, project_url || null, id]
    );
    print(result);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`Project API running at http://localhost:${port}`));


app.delete("/api/projects/:id", async (req, res) => {
    try {
        const {id} = req.params;
        const result = await pool.query("DELETE FROM projects WHERE id=$1 RETURNING *", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Project not found" });
        }

        res.json({ message: "Project deleted successfully" });
    } catch (error) {
        console.error("Error deleting Project:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})