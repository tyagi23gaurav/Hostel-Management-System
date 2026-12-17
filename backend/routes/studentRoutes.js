
console.log('Student Routes Loaded Successfully!');

const express = require('express');
const router = express.Router();

const Student = require('../models/Student');

// Add Student API
router.post('/add', async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();

        res.status(201).json({
            message: 'Student added successfully!',
            student
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get All Students API
router.get('/', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
