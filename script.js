import express from "express";
import fs from "fs"
import { v4 as uuidv4 } from 'uuid';

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

app.listen(port, () => {
    console.log(`http://localhost:${port}`);
});

app.get("/", (req, res) => {
    res.send("Hello");
});

let { students } = JSON.parse(fs.readFileSync("db.json"))

app.get("/api/students", (req, res) => {
    try {
        res.status(200).json({ message: "Success", data: students })
    }
    catch (error) {
        res.status(404).json({ message: "Server Error" })

    }
});
app.get("/api/students/:id", (req, res) => {
    try {
        const { id } = req.params;
        const studentfinder = students.find((student) => student.id == id);
        if (!studentfinder) {
            res.status(404).json({ message: "Wrong id" });

        }
        res.status(200).json({ message: "Success", data: studentfinder });



    } catch (error) {
        res.status(502).json({ message: "Internal server error" })

    }
});

app.post("/api/students", (req, res) => {
    try {
        const newStudent = req.body;
        if (!newStudent.Name || !newStudent.Surname || newStudent.isStudent === undefined || !newStudent.Age) {
            return res.status(400).json({ message: "Bad request" });
        }


        students.push({ id: uuidv4(), ...newStudent });

        fs.writeFileSync("db.json", JSON.stringify({ students }));

        res.status(201).json({ messages: "Data added to database" })
    } catch (error) {
        res.status(401).json({ message: "Unauthorized, don't try bypass tecniques." })
    }
})

app.delete("/api/students/:id", (req, res) => {
    try {
        const { id } = req.params;
        let exitsIndex = students.findIndex((student) => student.id == id)
        if (exitsIndex === -1) {
            res.status(404).json({ message: "Student not found" })
        }
        students.splice(exitsIndex, 1)
        res.status(200).json({ message: "Data deleted from database" })
        fs.writeFileSync("db.json", JSON.stringify({ students }))
    } catch (error) {
        res.status(401).json({ message: "Unauthorized" })
    }
});


app.put("/api/students/:id", (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = req.body;

        const exitst = students.findIndex(student => student.id == id);

        if (exitst === -1) {
            return res.status(404).json({ message: "Data not found" });
        }
        students[exitst] = { id: Number(id), ...updatedData };

        fs.writeFileSync("db.json", JSON.stringify({ students }, null, 2));

        return res.status(200).json({ message: "Data updated", data: students[exitst] });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});
app.patch("/api/students/:id", (req, res) => {
    try {
       const { id } = req.params;
       const updater = req.body;

       const existsIndex = students.findIndex(student => student.id == id);

       if (existsIndex === -1) {
           return res.status(404).json({ message: "Student not found" });
       }

       students[existsIndex] = { ...students[existsIndex], ...updater };

       fs.writeFileSync("db.json", JSON.stringify({ students }));

       return res.status(200).json({ message: "Student updated", data: students[existsIndex] });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});