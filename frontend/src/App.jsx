

import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api'

function App() {
  const [active, setActive] = useState('Dashboard')
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('hostelAdminLoggedIn') === 'true')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [students, setStudents] = useState([])
  const [rooms, setRooms] = useState([])
  const [fees, setFees] = useState([])
  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState({})
  const [editing, setEditing] = useState(null)

  const [studentForm, setStudentForm] = useState({
    name: '', email: '', phone: '', course: '', room: ''
  })

  const [roomForm, setRoomForm] = useState({
    number: '', capacity: ''
  })

  const [feeForm, setFeeForm] = useState({
    studentName: '', studentEmail: '', amount: '',
    status: 'Pending', dueDate: '', paidDate: ''
  })

  const [complaintForm, setComplaintForm] = useState({
    studentName: '', room: '', title: '',
    description: '', status: 'Pending'
  })

  const request = async (url, method = 'GET', body = null) => {
    const options = { method, headers: {} }

    if (body) {
      options.headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }

    const response = await fetch(API + url, options)
    const data = await response.json()

    if (!response.ok) throw new Error(data.message || 'Something went wrong')
    return data
  }

  const loadData = async () => {
    try {
      const [s, r, f, c, d] = await Promise.all([
        request('/students'),
        request('/rooms'),
        request('/fees'),
        request('/complaints'),
        request('/dashboard')
      ])

      setStudents(s)
      setRooms(r)
      setFees(f)
      setComplaints(c)
      setStats(d)
    } catch (error) {
      console.error(error)
      alert('Backend connection error: ' + error.message)
    }
  }

  useEffect(() => {
    if (isLoggedIn) loadData()
  }, [isLoggedIn])

  const handleLogin = (e) => {
    e.preventDefault()

    // Demo admin credentials for this college project.
    if (loginEmail.trim() === 'admin@hostel.com' && loginPassword === 'Admin@123') {
      sessionStorage.setItem('hostelAdminLoggedIn', 'true')
      setIsLoggedIn(true)
      setLoginError('')
      setLoginEmail('')
      setLoginPassword('')
    } else {
      setLoginError('Invalid email or password. Please try again.')
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('hostelAdminLoggedIn')
    setIsLoggedIn(false)
    setActive('Dashboard')
    setEditing(null)
  }

  const handleSubmit = async (e, url, method, form, reset) => {
    e.preventDefault()

    try {
      await request(url, method, form)
      alert('Saved successfully!')
      reset()
      setEditing(null)
      loadData()
    } catch (error) {
      alert(error.message)
    }
  }

  const removeItem = async (url) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return

    try {
      await request(url, 'DELETE')
      alert('Deleted successfully!')
      loadData()
    } catch (error) {
      alert(error.message)
    }
  }

  const editStudent = (s) => {
    setEditing(s._id)
    setStudentForm({
      name: s.name,
      email: s.email,
      phone: s.phone,
      course: s.course,
      room: s.room
    })
  }

  const editRoom = (r) => {
    setEditing(r._id)
    setRoomForm({ number: r.number, capacity: r.capacity })
  }

  const editFee = (f) => {
    setEditing(f._id)
    setFeeForm({
      studentName: f.studentName,
      studentEmail: f.studentEmail,
      amount: f.amount,
      status: f.status,
      dueDate: f.dueDate || '',
      paidDate: f.paidDate || ''
    })
  }

  const editComplaint = (c) => {
    setEditing(c._id)
    setComplaintForm({
      studentName: c.studentName,
      room: c.room,
      title: c.title,
      description: c.description,
      status: c.status
    })
  }

  const menu = ['Dashboard', 'Students', 'Rooms', 'Fees', 'Complaints']

  const field = (label, value, onChange, type = 'text', required = true) => (
    <input
      placeholder={label}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
    />
  )

  const actions = (edit, remove) => (
    <div style={{ display: 'flex', gap: 8 }}>
      <button type="button" onClick={edit}>Edit</button>
      <button type="button" onClick={remove}>Delete</button>
    </div>
  )

  const heading = (title) => <h3>{title}</h3>

  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'linear-gradient(135deg, #101b3f, #263b70)' }}>
        <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: 400, padding: 32, borderRadius: 16, background: '#fff', boxShadow: '0 18px 50px rgba(0,0,0,0.25)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <h1 style={{ margin: 0, color: '#172554' }}>Hostel<span style={{ color: '#4776e6' }}>Hub</span></h1>
            <h2 style={{ marginBottom: 6, color: '#1f2937' }}>Admin Login</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Sign in to manage the hostel</p>
          </div>
          <label style={{ display: 'block', marginBottom: 6, color: '#334155', fontWeight: 600 }}>Admin Email</label>
          <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="Enter admin email" required style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 16, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 15 }} />
          <label style={{ display: 'block', marginBottom: 6, color: '#334155', fontWeight: 600 }}>Password</label>
          <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Enter password" required style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 16, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 15 }} />
          {loginError && <p style={{ color: '#dc2626', margin: '0 0 14px' }}>{loginError}</p>}
          <button type="submit" style={{ width: '100%', padding: 13, border: 0, borderRadius: 8, background: '#3157b7', color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>Login</button>
          <p style={{ margin: '18px 0 0', textAlign: 'center', color: '#64748b', fontSize: 13 }}>Admin access only</p>
        </form>
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Hostel<span>Hub</span></h2>
        <p className="side-label">MAIN MENU</p>

        {menu.map(item => (
          <button
            key={item}
            className={active === item ? 'menu active' : 'menu'}
            onClick={() => setActive(item)}
          >
            {item}
          </button>
        ))}

        <button className="menu logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>{active}</h2>
            <p>Welcome to Hostel Management System</p>
          </div>
          <div className="admin">Admin 👤</div>
        </header>

        {/* DASHBOARD */}
        {active === 'Dashboard' && (
          <>
            <h2 className="welcome">Dashboard Overview</h2>

            <div className="cards">
              <div className="card">
                <p>Total Students</p>
                <h1>{stats.totalStudents || 0}</h1>
                <span>Registered students</span>
              </div>
              <div className="card">
                <p>Total Rooms</p>
                <h1>{stats.totalRooms || 0}</h1>
                <span>Hostel rooms</span>
              </div>
              <div className="card">
                <p>Collected Fees</p>
                <h1>₹{stats.collectedFees || 0}</h1>
                <span>Paid amount</span>
              </div>
              <div className="card">
                <p>Pending Fees</p>
                <h1>₹{stats.pendingFees || 0}</h1>
                <span>Amount due</span>
              </div>
              <div className="card">
                <p>Complaints</p>
                <h1>{stats.pendingComplaints || 0}</h1>
                <span>Pending complaints</span>
              </div>
            </div>

            <section className="content-box">
              {heading('Recent Students')}
              <table>
                <thead>
                  <tr><th>Name</th><th>Room</th><th>Course</th><th>Email</th></tr>
                </thead>
                <tbody>
                  {students.slice(0, 5).map(s => (
                    <tr key={s._id}>
                      <td>{s.name}</td><td>{s.room}</td>
                      <td>{s.course}</td><td>{s.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* STUDENTS */}
        {active === 'Students' && (
          <>
            <section className="content-box">
              {heading(editing ? 'Edit Student' : 'Add New Student')}
              <form className="student-form" onSubmit={e =>
                handleSubmit(
                  e,
                  editing ? `/students/${editing}` : '/students/add',
                  editing ? 'PUT' : 'POST',
                  studentForm,
                  () => setStudentForm({ name: '', email: '', phone: '', course: '', room: '' })
                )
              }>
                {field('Student Name', studentForm.name, e => setStudentForm({ ...studentForm, name: e.target.value }))}
                {field('Email Address', studentForm.email, e => setStudentForm({ ...studentForm, email: e.target.value }), 'email')}
                {field('Phone Number', studentForm.phone, e => setStudentForm({ ...studentForm, phone: e.target.value }))}
                {field('Course', studentForm.course, e => setStudentForm({ ...studentForm, course: e.target.value }))}

                <select value={studentForm.room} onChange={e => setStudentForm({ ...studentForm, room: e.target.value })} required>
                  <option value="">Select Room</option>
                  {rooms.filter(r => r.available > 0 || r.number === studentForm.room).map(r => (
                    <option key={r._id} value={r.number}>
                      Room {r.number} - {r.available} available
                    </option>
                  ))}
                </select>

                <button className="add-btn" type="submit">
                  {editing ? 'Update Student' : 'Add Student'}
                </button>
                {editing && <button type="button" onClick={() => { setEditing(null); setStudentForm({ name: '', email: '', phone: '', course: '', room: '' }) }}>Cancel</button>}
              </form>
            </section>

            <section className="content-box">
              {heading('Student Records')}
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Course</th><th>Room</th><th>Actions</th></tr></thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s._id}>
                      <td>{s.name}</td><td>{s.email}</td><td>{s.phone}</td>
                      <td>{s.course}</td><td>{s.room}</td>
                      <td>{actions(() => editStudent(s), () => removeItem(`/students/${s._id}`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* ROOMS */}
        {active === 'Rooms' && (
          <>
            <section className="content-box">
              {heading(editing ? 'Edit Room' : 'Add New Room')}
              <form className="student-form" onSubmit={e =>
                handleSubmit(
                  e,
                  editing ? `/rooms/${editing}` : '/rooms',
                  editing ? 'PUT' : 'POST',
                  { ...roomForm, capacity: Number(roomForm.capacity) },
                  () => setRoomForm({ number: '', capacity: '' })
                )
              }>
                {field('Room Number', roomForm.number, e => setRoomForm({ ...roomForm, number: e.target.value }))}
                {field('Room Capacity', roomForm.capacity, e => setRoomForm({ ...roomForm, capacity: e.target.value }), 'number')}
                <button className="add-btn" type="submit">{editing ? 'Update Room' : 'Add Room'}</button>
                {editing && <button type="button" onClick={() => { setEditing(null); setRoomForm({ number: '', capacity: '' }) }}>Cancel</button>}
              </form>
            </section>

            <section className="content-box">
              {heading('Room Details')}
              <table>
                <thead><tr><th>Room</th><th>Capacity</th><th>Occupied</th><th>Available</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {rooms.map(r => (
                    <tr key={r._id}>
                      <td>{r.number}</td><td>{r.capacity}</td><td>{r.occupied}</td>
                      <td>{r.available}</td><td>{r.status}</td>
                      <td>{actions(() => editRoom(r), () => removeItem(`/rooms/${r._id}`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* FEES */}
        {active === 'Fees' && (
          <>
            <section className="content-box">
              {heading(editing ? 'Edit Fee' : 'Add Fee Record')}
              <form className="student-form" onSubmit={e =>
                handleSubmit(
                  e,
                  editing ? `/fees/${editing}` : '/fees',
                  editing ? 'PUT' : 'POST',
                  { ...feeForm, amount: Number(feeForm.amount) },
                  () => setFeeForm({ studentName: '', studentEmail: '', amount: '', status: 'Pending', dueDate: '', paidDate: '' })
                )
              }>
                <select value={feeForm.studentEmail} required onChange={e => {
                  const s = students.find(x => x.email === e.target.value)
                  setFeeForm({ ...feeForm, studentEmail: e.target.value, studentName: s?.name || '' })
                }}>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s._id} value={s.email}>{s.name}</option>)}
                </select>
                {field('Fee Amount', feeForm.amount, e => setFeeForm({ ...feeForm, amount: e.target.value }), 'number')}
                <select value={feeForm.status} onChange={e => setFeeForm({ ...feeForm, status: e.target.value, paidDate: e.target.value === 'Paid' ? new Date().toISOString().slice(0, 10) : '' })}>
                  <option>Pending</option><option>Paid</option>
                </select>
                {field('Due Date', feeForm.dueDate, e => setFeeForm({ ...feeForm, dueDate: e.target.value }), 'date', false)}
                <button className="add-btn" type="submit">{editing ? 'Update Fee' : 'Add Fee'}</button>
                {editing && <button type="button" onClick={() => { setEditing(null); setFeeForm({ studentName: '', studentEmail: '', amount: '', status: 'Pending', dueDate: '', paidDate: '' }) }}>Cancel</button>}
              </form>
            </section>

            <section className="content-box">
              {heading('Fee Records')}
              <table>
                <thead><tr><th>Student</th><th>Email</th><th>Amount</th><th>Status</th><th>Due Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {fees.map(f => (
                    <tr key={f._id}>
                      <td>{f.studentName}</td><td>{f.studentEmail}</td>
                      <td>₹{f.amount}</td><td>{f.status}</td><td>{f.dueDate}</td>
                      <td>{actions(() => editFee(f), () => removeItem(`/fees/${f._id}`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* COMPLAINTS */}
        {active === 'Complaints' && (
          <>
            <section className="content-box">
              {heading(editing ? 'Edit Complaint' : 'Submit Complaint')}
              <form className="student-form" onSubmit={e =>
                handleSubmit(
                  e,
                  editing ? `/complaints/${editing}` : '/complaints',
                  editing ? 'PUT' : 'POST',
                  complaintForm,
                  () => setComplaintForm({ studentName: '', room: '', title: '', description: '', status: 'Pending' })
                )
              }>
                {field('Student Name', complaintForm.studentName, e => setComplaintForm({ ...complaintForm, studentName: e.target.value }))}
                {field('Room Number', complaintForm.room, e => setComplaintForm({ ...complaintForm, room: e.target.value }))}
                {field('Complaint Title', complaintForm.title, e => setComplaintForm({ ...complaintForm, title: e.target.value }))}
                <textarea placeholder="Complaint Description" value={complaintForm.description} onChange={e => setComplaintForm({ ...complaintForm, description: e.target.value })} required />
                <select value={complaintForm.status} onChange={e => setComplaintForm({ ...complaintForm, status: e.target.value })}>
                  <option>Pending</option><option>Resolved</option>
                </select>
                <button className="add-btn" type="submit">{editing ? 'Update Complaint' : 'Submit Complaint'}</button>
                {editing && <button type="button" onClick={() => { setEditing(null); setComplaintForm({ studentName: '', room: '', title: '', description: '', status: 'Pending' }) }}>Cancel</button>}
              </form>
            </section>

            <section className="content-box">
              {heading('Complaint Records')}
              <table>
                <thead><tr><th>Student</th><th>Room</th><th>Title</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c._id}>
                      <td>{c.studentName}</td><td>{c.room}</td><td>{c.title}</td>
                      <td>{c.description}</td><td>{c.status}</td>
                      <td>{actions(() => editComplaint(c), () => removeItem(`/complaints/${c._id}`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
