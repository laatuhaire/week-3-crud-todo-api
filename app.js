require('dotenv').config();
const express = require('express');
const cors = require('cors');

const logRequest = require('./middlewares/logger');
const { validateCreateTodo, validatePatchTodo } = require('./middlewares/validator');
const errorHandler = require('./middlewares/errorHandler');
const connectDB = require('./database/db');
const Todo = require('./modules/todomodel');

const app = express();

app.use(express.json());
app.use(cors());
app.use(logRequest);

// CONNECT DATABASE
(async () => {
    try {
        await connectDB();
        console.log('Database connected');
    } catch (err) {
        console.error('DB connection failed:', err);
        process.exit(1);
    }
})();

// GET ALL TODOS
app.get('/todos', async (req, res, next) => {
    try {
        const todos = await Todo.find();
        res.status(200).json(todos);
    } catch (error) {
        next(error);
    }
});

app.get('/todos', async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.completed !== undefined) {
            filter.completed = req.query.completed === 'true';
        }

        const todos = await Todo.find(filter);
        res.status(200).json(todos);
    } catch (err) {
        next(err);
    }
});


// GET COMPLETED TODOS
app.get('/todos/completed', async (req, res, next) => {
    try {
        const completed = await Todo.find({ completed: true });
        res.status(200).json(completed);
    } catch (error) {
        next(error);
    }
});

// GET ACTIVE TODOS
app.get('/todos/active', async (req, res, next) => {
    try {
        const active = await Todo.find({ completed: false });
        res.status(200).json(active);
    } catch (error) {
        next(error);
    }
});

// GET ONE TODO
app.get('/todos/:id', async (req, res, next) => {
    try {
        const todo = await Todo.findById(req.params.id);
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        res.status(200).json(todo);
    } catch (error) {
        next(error);
    }
});

// CREATE TODO
app.post('/todos', validateCreateTodo, async (req, res, next) => {
    try {
        const { task, completed } = req.body;
        const newTodo = new Todo({ task, completed });
        await newTodo.save();
        res.status(201).json(newTodo);
    } catch (error) {
        next(error);
    }
});

// PATCH TODO (ONLY completed → false)
app.patch('/todos/:id', validatePatchTodo, async (req, res, next) => {
    try {
        const todo = await Todo.findByIdAndUpdate(
            req.params.id,
            { completed: false },
            { new: true }
        );

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json(todo);
    } catch (error) {
        next(error);
    }
});

// DELETE TODO
app.delete('/todos/:id', async (req, res, next) => {
    try {
        const deleted = await Todo.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send(); 
    } catch (err) {
        next(err); // sends the error to your global error handler
    }
});


// GLOBAL ERROR HANDLER (MUST BE LAST)
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
