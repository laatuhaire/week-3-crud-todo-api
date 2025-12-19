require('dotenv').config();

const express = require('express');
const app = express();
app.use(express.json());

let todos = [
    { id: 1, task: 'Learn Node.js', completed: false },
    { id: 2, task: 'Build a CRUD API', completed: false },
];

//GET ALL - Read
app.get('/todos', (req, res) => {
    res.status(200).json(todos); // Send array as JSON
});

//const createTodo = (req, res) => {
//    const newTodo = { id: todos.length + 1, ...req.body };  //Auto.ID
//    todos.push(newTodo);
//    res.status(201).json(newTodo); // Send created object as JSON, Echo back
//};
//app.post('/todos/create', createTodo);

// POST New - Create
app.post('/todos', (req, res) => {
    const newTodo = { id: todos.length + 1, ...req.body }; //Auto.ID
    todos.push(newTodo);
    res.status(201).json(newTodo); // Send created object as JSON, Echo back
});

//PATCH Update - Partial
app.patch("/todos/:id", (req, res) => {
    const todo = todos.find(t => t.id === parseInt(req.params.id)); //Array.find
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    Object.assign(todo, req.body); //Merge: e.g., { completed: true }
    res.status(200).json(todo); // Send updated object as JSON
});

// DELETE - Remove
app.delete('/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;
    todos = todos.filter(t => t.id !== id); //Array.filter{} - non.destructive
    if (todos.length === initialLength) return res.status(404).json({ error: "Not found" });
    res.status(204).send(); // Silent success
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`App is listening on port ${PORT}`);
});