
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// ================= DATABASE MODELS =================

const Student = mongoose.model('Student', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  course: { type: String, required: true },
  room: { type: String, required: true }
}, { timestamps: true }));

const Room = mongoose.model('Room', new mongoose.Schema({
  number: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true, min: 1 }
}, { timestamps: true }));

const Fee = mongoose.model('Fee', new mongoose.Schema({
  studentName: { type: String, required: true },
  studentEmail: { type: String, required: true },
  amount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  dueDate: { type: String, default: '' },
  paidDate: { type: String, default: '' }
}, { timestamps: true }));

const Complaint = mongoose.model('Complaint', new mongoose.Schema({
  studentName: { type: String, required: true },
  room: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending' }
}, { timestamps: true }));

// ================= HOME =================

app.get('/', (req, res) => {
  res.send('Hostel Management System Backend is Running!');
});

// ================= STUDENT APIs =================

app.get('/api/students', async (req, res) => {
  try {
    res.json(await Student.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/students/add', async (req, res) => {
  try {
    const { name, email, phone, course, room } = req.body;

    const selectedRoom = await Room.findOne({ number: room });
    if (!selectedRoom) {
      return res.status(400).json({ message: 'Room does not exist. Add the room first.' });
    }

    const occupied = await Student.countDocuments({ room });
    if (occupied >= selectedRoom.capacity) {
      return res.status(400).json({ message: 'Room is already full!' });
    }

    const student = await Student.create({ name, email, phone, course, room });
    res.status(201).json({ message: 'Student added successfully!', student });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const { room } = req.body;

    if (room) {
      const selectedRoom = await Room.findOne({ number: room });
      if (!selectedRoom) {
        return res.status(400).json({ message: 'Room does not exist!' });
      }

      const occupied = await Student.countDocuments({
        room,
        _id: { $ne: req.params.id }
      });

      if (occupied >= selectedRoom.capacity) {
        return res.status(400).json({ message: 'Room is already full!' });
      }
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student updated successfully!', student });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= ROOM APIs =================

app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ number: 1 });
    const result = await Promise.all(rooms.map(async (room) => {
      const occupied = await Student.countDocuments({ room: room.number });
      return {
        ...room.toObject(),
        occupied,
        available: room.capacity - occupied,
        status: occupied >= room.capacity ? 'Full' : 'Available'
      };
    }));
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/rooms', async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ message: 'Room added successfully!', room });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/rooms/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const occupied = await Student.countDocuments({ room: room.number });
    if (Number(req.body.capacity) < occupied) {
      return res.status(400).json({ message: 'Capacity cannot be less than occupied beds!' });
    }

    room.number = req.body.number ?? room.number;
    room.capacity = req.body.capacity ?? room.capacity;
    await room.save();

    if (room.number !== req.body.number) {
      await Student.updateMany({ room: room.number }, { room: room.number });
    }

    res.json({ message: 'Room updated successfully!', room });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/rooms/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const occupied = await Student.countDocuments({ room: room.number });
    if (occupied > 0) {
      return res.status(400).json({ message: 'Cannot delete an occupied room!' });
    }

    await room.deleteOne();
    res.json({ message: 'Room deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= FEES APIs =================

app.get('/api/fees', async (req, res) => {
  try {
    res.json(await Fee.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/fees', async (req, res) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json({ message: 'Fee record added!', fee });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/fees/:id', async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    res.json({ message: 'Fee updated!', fee });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/fees/:id', async (req, res) => {
  try {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    res.json({ message: 'Fee deleted!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= COMPLAINT APIs =================

app.get('/api/complaints', async (req, res) => {
  try {
    res.json(await Complaint.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/complaints', async (req, res) => {
  try {
    const complaint = await Complaint.create(req.body);
    res.status(201).json({ message: 'Complaint submitted!', complaint });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Complaint updated!', complaint });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Complaint deleted!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= DASHBOARD API =================

app.get('/api/dashboard', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalRooms = await Room.countDocuments();
    const paidFees = await Fee.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const pendingFees = await Fee.aggregate([
      { $match: { status: 'Pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });

    res.json({
      totalStudents,
      totalRooms,
      collectedFees: paidFees[0]?.total || 0,
      pendingFees: pendingFees[0]?.total || 0,
      pendingComplaints
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= SERVER =================

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected Successfully!');

    // Create initial rooms only if none exist
    if (await Room.countDocuments() === 0) {
      await Room.insertMany([
        { number: '101', capacity: 3 },
        { number: '102', capacity: 2 },
        { number: '103', capacity: 3 },
        { number: '104', capacity: 2 }
      ]);
      console.log('Default rooms created!');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log('MongoDB Connection Error:', error.message);
  });
