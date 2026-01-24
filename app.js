require('dotenv').config();
const express = require('express');
const cors = require('cors');

const logRequest = require('./middlewares/logger');
const { validateCreateTodo, validatePatchTodo } = require('./middlewares/validator');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());
app.use(cors());
app.use(logRequest);

// In-memory database
let todos = [
    { id: 1, task: 'Learn Node.js', completed: true },
    { id: 2, task: 'Build a CRUD API', completed: false }
];

// GET ALL
app.get('/todos', (req, res) => {
    res.status(200).json(todos);
});

// GET COMPLETED
app.get('/todos/completed', (req, res, next) => {
    try {
        const completed = todos.filter(t => t.completed);
        res.status(200).json(completed);
    } catch (err) {
        next(err);
    }
});

// GET ACTIVE
app.get('/todos/active', (req, res) => {
    const active = todos.filter(t => !t.completed);
    res.status(200).json(active);
});

// GET ONE
app.get('/todos/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) throw new Error('Invalid ID');

        const todo = todos.find(t => t.id === id);
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json(todo);
    } catch (err) {
        next(err);
    }
});

// POST (create) — task required, min 3 chars
app.post('/todos', validateCreateTodo, (req, res, next) => {
    try {
        const newTodo = {
            id: todos.length + 1,
            task: req.body.task,
            completed: false
        };

        todos.push(newTodo);
        res.status(201).json(newTodo);
    } catch (err) {
        next(err);
    }
});

// PATCH — ONLY allow completed → false
app.patch('/todos/:id', validatePatchTodo, (req, res, next) => {
    try {
        const id = parseInt(req.params.id);
        const todo = todos.find(t => t.id === id);

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        todo.completed = false;
        res.status(200).json(todo);
    } catch (err) {
        next(err);
    }
});

// DELETE
app.delete('/todos/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id);
        const lengthBefore = todos.length;

        todos = todos.filter(t => t.id !== id);

        if (todos.length === lengthBefore) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();
    } catch (err) {
        next(err);
    }
});

// Global error handler (MUST be last)
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
