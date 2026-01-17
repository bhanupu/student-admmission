import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  addDoc,
  updateDoc
} from "firebase/firestore";

import DashboardCard from "./DashboardCard";
import StudentAdmissionForm from "./StudentAdmissionForm";

export default function AdminDashboard({ onLogout }) {
  const [active, setActive] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("All");

  const [staffName, setStaffName] = useState("");
  const [staffUser, setStaffUser] = useState("");
  const [staffPass, setStaffPass] = useState("");

  const [courseName, setCourseName] = useState("");
  const [courseFees, setCourseFees] = useState("");

  const [batches, setBatches] = useState([]);
  const [batchName, setBatchName] = useState("");
  const [batchTime, setBatchTime] = useState("");

  const [feeUpdateId, setFeeUpdateId] = useState(null);
  const [newPayment, setNewPayment] = useState("");

  // --- NEW CERTIFICATE STATE ---
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    const unsubStudents = onSnapshot(query(collection(db, "students"), orderBy("createdAt", "desc")), (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setLoading(false);
    });

    const unsubStaff = onSnapshot(query(collection(db, "staff"), orderBy("name", "asc")), (snapshot) => {
      setStaff(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    const unsubCourses = onSnapshot(query(collection(db, "courses"), orderBy("name", "asc")), (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    const unsubBatches = onSnapshot(query(collection(db, "batches"), orderBy("name", "asc")), (snapshot) => {
      setBatches(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    return () => {
      unsubStudents();
      unsubStaff();
      unsubCourses();
      unsubBatches();
    };
  }, []);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!staffName || !staffUser || !staffPass) return alert("Please fill all fields");
    await addDoc(collection(db, "staff"), { name: staffName, username: staffUser, password: staffPass, role: "staff" });
    setStaffName(""); setStaffUser(""); setStaffPass("");
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!courseName || !courseFees) return alert("Please fill all fields");
    await addDoc(collection(db, "courses"), { name: courseName, fees: Number(courseFees) });
    setCourseName(""); setCourseFees("");
  };

  const handleAddBatch = async (e) => {
    e.preventDefault();
    if (!batchName || !batchTime) return alert("Fill all fields");
    await addDoc(collection(db, "batches"), { name: batchName, time: batchTime });
    setBatchName(""); setBatchTime("");
  };

  const handleUpdatePayment = async (student) => {
    const paymentAmount = Number(newPayment);
    if (!paymentAmount || paymentAmount <= 0) return alert("Enter a valid amount");
    if (paymentAmount > student.remainingAmount) return alert("Payment exceeds balance!");

    const studentRef = doc(db, "students", student.id);
    try {
      await updateDoc(studentRef, {
        paidAmount: (Number(student.paidAmount) || 0) + paymentAmount,
        remainingAmount: student.remainingAmount - paymentAmount
      });
      setFeeUpdateId(null);
      setNewPayment("");
      alert("Payment updated!");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (window.confirm("Remove this course?")) await deleteDoc(doc(db, "courses", id));
  };

  const handleDeleteStaff = async (id) => {
    if (window.confirm("Remove this staff member?")) await deleteDoc(doc(db, "staff", id));
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to remove this student?")) await deleteDoc(doc(db, "students", id));
  };

  const totalStudents = students.length;
  const totalRevenue = students.reduce((sum, s) => sum + (Number(s.paidAmount) || 0), 0);
  const activeCoursesCount = courses.length;

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.phone.includes(searchTerm);
    const matchesCourse = filterCourse === "All" || s.course === filterCourse;
    return matchesSearch && matchesCourse;
  });

  const menu = [
    "Dashboard", "Student Admission", "Students", "Manage Staff", "Courses", "Batches", "Fees", "Reports", "Certificates",
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      {/* Sidebar */}
      <div className="no-print" style={{ width: 260, background: "#fff", borderRight: "1px solid #e5e7eb" }}>
        <h2 style={{ padding: 20, color: "#2563eb" }}>Admin Panel</h2>
        {menu.map((m) => (
          <div key={m} onClick={() => setActive(m)} style={{
            padding: "12px 20px", cursor: "pointer",
            background: active === m ? "#e0ecff" : "transparent",
            color: active === m ? "#2563eb" : "#374151",
            fontWeight: active === m ? 600 : 400, transition: "0.2s"
          }}>{m}</div>
        ))}
      </div>

      <div style={{ flex: 1 }}>
        {/* Top Header */}
        <div className="no-print" style={{ height: 56, background: "#2563eb", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 24px" }}>
          <h3 style={{ margin: 0 }}>{active}</h3>
          <button onClick={onLogout} style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}>Logout</button>
        </div>

        <div style={{ padding: 24 }}>
          {/* ... PREVIOUS MODULES UNCHANGED ... */}
          {active === "Dashboard" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
              <DashboardCard title="Total Students" value={loading ? "..." : totalStudents} />
              <DashboardCard title="Active Courses" value={loading ? "..." : activeCoursesCount} />
              <DashboardCard title="Total Staff" value={staff.length} />
              <DashboardCard title="Total Revenue" value={loading ? "..." : `₹${totalRevenue.toLocaleString()}`} />
            </div>
          )}

          {active === "Student Admission" && <StudentAdmissionForm />}

          {active === "Students" && (
            <div style={{ background: "#fff", padding: 20, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <h4 style={{ margin: 0 }}>Student Directory</h4>
                <div style={{ display: "flex", gap: 10 }}>
                  <input placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }} />
                  <select value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}>
                    <option value="All">All Courses</option>
                    {courses.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "2px solid #eee" }}>
                    <th style={{ padding: 12 }}>Name</th>
                    <th style={{ padding: 12 }}>Course</th>
                    <th style={{ padding: 12 }}>Paid</th>
                    <th style={{ padding: 12 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map(s => (
                    <tr key={s.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: 12 }}>{s.name}</td>
                      <td style={{ padding: 12 }}>{s.course}</td>
                      <td style={{ padding: 12 }}>₹{s.paidAmount || 0}</td>
                      <td style={{ padding: 12 }}>
                        <button onClick={() => handleDeleteStudent(s.id)} style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {active === "Manage Staff" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>Add New Staff</h4>
                <form onSubmit={handleAddStaff} style={{ display: "flex", gap: 12 }}>
                  <input placeholder="Name" value={staffName} onChange={e => setStaffName(e.target.value)} style={{ padding: "10px", flex: 1, border: "1px solid #ddd" }} />
                  <input placeholder="Username" value={staffUser} onChange={e => setStaffUser(e.target.value)} style={{ padding: "10px", flex: 1, border: "1px solid #ddd" }} />
                  <input type="password" placeholder="Password" value={staffPass} onChange={e => setStaffPass(e.target.value)} style={{ padding: "10px", flex: 1, border: "1px solid #ddd" }} />
                  <button type="submit" style={{ background: "#2563eb", color: "white", padding: "10px 20px", border: "none", cursor: "pointer" }}>Add Staff</button>
                </form>
              </div>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>Staff List</h4>
                {staff.map(s => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: 10, borderBottom: "1px solid #eee" }}>
                    <span>{s.name} ({s.username})</span>
                    <button onClick={() => handleDeleteStaff(s.id)} style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "Courses" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>Add New Course</h4>
                <form onSubmit={handleAddCourse} style={{ display: "flex", gap: 12 }}>
                  <input placeholder="Course Name" value={courseName} onChange={e => setCourseName(e.target.value)} style={{ padding: "10px", flex: 2, border: "1px solid #ddd" }} />
                  <input type="number" placeholder="Fees" value={courseFees} onChange={e => setCourseFees(e.target.value)} style={{ padding: "10px", flex: 1, border: "1px solid #ddd" }} />
                  <button type="submit" style={{ background: "#2563eb", color: "white", padding: "10px 20px", border: "none", cursor: "pointer" }}>Add Course</button>
                </form>
              </div>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>Available Courses</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 15 }}>
                  {courses.map(c => (
                    <div key={c.id} style={{ border: "1px solid #ddd", padding: 15, borderRadius: 8 }}>
                      <h5 style={{ margin: 0 }}>{c.name}</h5>
                      <p style={{ margin: "5px 0", fontWeight: "bold" }}>₹{c.fees}</p>
                      <button onClick={() => handleDeleteCourse(c.id)} style={{ color: "#ef4444", fontSize: "12px", background: "none", border: "none", cursor: "pointer", padding: 0 }}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "Batches" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4>Add New Batch</h4>
                <form onSubmit={handleAddBatch} style={{ display: "flex", gap: 12 }}>
                  <input placeholder="Batch Name" value={batchName} onChange={e => setBatchName(e.target.value)} style={{ padding: 10, flex: 1, border: "1px solid #ddd" }} />
                  <input placeholder="Timing (e.g. 10AM - 12PM)" value={batchTime} onChange={e => setBatchTime(e.target.value)} style={{ padding: 10, flex: 1, border: "1px solid #ddd" }} />
                  <button type="submit" style={{ background: "#2563eb", color: "white", padding: "10px 20px", border: "none", cursor: "pointer" }}>Add</button>
                </form>
              </div>
              <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
                <h4>Existing Batches</h4>
                {batches.map(b => (
                  <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: 10, borderBottom: "1px solid #eee" }}>
                    <span>{b.name} ({b.time})</span>
                    <button onClick={async () => await deleteDoc(doc(db, "batches", b.id))} style={{ color: "red", border: "none", background: "none", cursor: "pointer" }}>Delete</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "Fees" && (
            <div style={{ background: "#fff", padding: 20, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
              <h4 style={{ margin: "0 0 20px 0" }}>Fee Collection & Dues</h4>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "2px solid #eee", color: "#666" }}>
                    <th style={{ padding: 12 }}>Student</th>
                    <th style={{ padding: 12 }}>Total Fee</th>
                    <th style={{ padding: 12 }}>Paid</th>
                    <th style={{ padding: 12 }}>Balance</th>
                    <th style={{ padding: 12 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: 12 }}>
                        <div>{s.name}</div>
                        <div style={{ fontSize: "11px", color: "#888" }}>{s.course}</div>
                      </td>
                      <td style={{ padding: 12 }}>₹{s.fees}</td>
                      <td style={{ padding: 12, color: "green" }}>₹{s.paidAmount || 0}</td>
                      <td style={{ padding: 12, color: s.remainingAmount > 0 ? "red" : "green", fontWeight: "bold" }}>₹{s.remainingAmount || 0}</td>
                      <td style={{ padding: 12 }}>
                        {s.remainingAmount > 0 ? (
                          feeUpdateId === s.id ? (
                            <div style={{ display: "flex", gap: 5 }}>
                              <input type="number" placeholder="Amt" value={newPayment} onChange={e => setNewPayment(e.target.value)} style={{ width: 60, padding: 4 }} />
                              <button onClick={() => handleUpdatePayment(s)} style={{ background: "#22c55e", color: "white", border: "none", padding: "4px 8px", borderRadius: 4 }}>Save</button>
                              <button onClick={() => setFeeUpdateId(null)} style={{ background: "#eee", border: "none", padding: "4px 8px" }}>X</button>
                            </div>
                          ) : (
                            <button onClick={() => setFeeUpdateId(s.id)} style={{ background: "#2563eb", color: "white", border: "none", padding: "6px 12px", borderRadius: 4 }}>Collect</button>
                          )
                        ) : <span>Full Paid</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {active === "Reports" && (
  <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
    <style>
      {`@media print { 
          body * { visibility: hidden; } 
          .printable-report, .printable-report * { visibility: visible; } 
          .printable-report { position: absolute; left: 0; top: 0; width: 100%; } 
          .no-print { display: none !important; } 
        }`}
    </style>
    
    <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", padding: "15px 24px", borderRadius: 8 }}>
      <h4 style={{ margin: 0 }}>Detailed Financial Report</h4>
      <button onClick={() => window.print()} style={{ background: "#2563eb", color: "white", padding: "8px 16px", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold" }}>
        🖨️ Print Full Report
      </button>
    </div>

    <div className="printable-report">
      {/* Financial Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 24 }}>
        <div style={{ background: "#fff", padding: 20, borderRadius: 8, borderLeft: "5px solid #2563eb", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
          <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>Potential Revenue</p>
          <h2 style={{ margin: "10px 0 0 0" }}>₹{students.reduce((sum, s) => sum + (Number(s.fees) || 0), 0).toLocaleString()}</h2>
        </div>
        <div style={{ background: "#fff", padding: 20, borderRadius: 8, borderLeft: "5px solid #10b981", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
          <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>Total Collected</p>
          <h2 style={{ margin: "10px 0 0 0", color: "#10b981" }}>₹{totalRevenue.toLocaleString()}</h2>
        </div>
        <div style={{ background: "#fff", padding: 20, borderRadius: 8, borderLeft: "5px solid #ef4444", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
          <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>Total Outstanding</p>
          <h2 style={{ margin: "10px 0 0 0", color: "#ef4444" }}>₹{students.reduce((sum, s) => sum + (Number(s.remainingAmount) || 0), 0).toLocaleString()}</h2>
        </div>
      </div>

      {/* Detailed Student Ledger Table */}
      <div style={{ background: "#fff", padding: 24, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
        <h4 style={{ marginTop: 0, marginBottom: 20, borderBottom: "1px solid #eee", paddingBottom: "10px" }}>Student Payment Ledger</h4>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
              <th style={{ padding: 12 }}>Student Name</th>
              <th style={{ padding: 12 }}>Course</th>
              <th style={{ padding: 12 }}>Total Fee</th>
              <th style={{ padding: 12 }}>Paid</th>
              <th style={{ padding: 12 }}>Balance</th>
              <th style={{ padding: 12 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: 12, fontWeight: "500" }}>{s.name}</td>
                <td style={{ padding: 12, color: "#64748b" }}>{s.course}</td>
                <td style={{ padding: 12 }}>₹{Number(s.fees).toLocaleString()}</td>
                <td style={{ padding: 12, color: "#10b981" }}>₹{Number(s.paidAmount || 0).toLocaleString()}</td>
                <td style={{ padding: 12, color: s.remainingAmount > 0 ? "#ef4444" : "#10b981" }}>
                  ₹{Number(s.remainingAmount || 0).toLocaleString()}
                </td>
                <td style={{ padding: 12 }}>
                  <span style={{ 
                    padding: "4px 8px", 
                    borderRadius: "4px", 
                    fontSize: "12px", 
                    fontWeight: "bold",
                    background: s.remainingAmount <= 0 ? "#dcfce7" : "#fee2e2",
                    color: s.remainingAmount <= 0 ? "#166534" : "#991b1b"
                  }}>
                    {s.remainingAmount <= 0 ? "PAID" : "DUE"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div style={{ marginTop: 20, textAlign: "right", color: "#64748b", fontSize: "12px" }}>
          Report Generated on: {new Date().toLocaleString()}
        </div>
      </div>
    </div>
  </div>
)}

          {/* --- NEW CERTIFICATES MODULE --- */}
          {/* --- PREMIUM CERTIFICATES MODULE --- */}
          
          {/* --- PREMIUM CERTIFICATES MODULE WITH DATE SELECTION --- */}
{active === "Certificates" && (
  <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
    <style>
      {`
        @media print {
          body * { visibility: hidden; }
          .cert-print-area, .cert-print-area * { visibility: visible; }
          .cert-print-area { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            height: 100vh;
            display: flex !important; 
            align-items: center; 
            justify-content: center;
            background: white;
          }
          .no-print { display: none !important; }
          @page { size: landscape; margin: 0; }
        }
      `}
    </style>

    {/* Search & Eligible Students List */}
    <div className="no-print" style={{ background: "#fff", padding: 24, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h4 style={{ margin: 0 }}>Issue Professional Certificate</h4>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <label style={{ fontSize: "14px", fontWeight: "bold" }}>Certificate Date:</label>
          <input 
            type="date" 
            defaultValue={new Date().toISOString().split('T')[0]}
            id="certIssueDate"
            style={{ padding: "8px", borderRadius: 4, border: "1px solid #ddd" }}
          />
        </div>
      </div>
      
      <input 
        placeholder="Search student by name or phone..." 
        value={searchTerm} 
        onChange={(e) => setSearchTerm(e.target.value)} 
        style={{ width: "100%", padding: 12, borderRadius: 4, border: "1px solid #ddd", marginBottom: 20 }}
      />
      
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #eee" }}>
            <th style={{ padding: 12 }}>Student Name</th>
            <th style={{ padding: 12 }}>Phone</th>
            <th style={{ padding: 12 }}>Course</th>
            <th style={{ padding: 12 }}>Payment</th>
            <th style={{ padding: 12 }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredStudents.map(s => (
            <tr key={s.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: 12, fontWeight: "500" }}>{s.name}</td>
              <td style={{ padding: 12, color: "#64748b" }}>{s.phone}</td>
              <td style={{ padding: 12 }}>{s.course}</td>
              <td style={{ padding: 12 }}>
                {s.remainingAmount <= 0 ? 
                  <span style={{ color: "#10b981", fontSize: "13px" }}>✅ Fully Paid</span> : 
                  <span style={{ color: "#ef4444", fontSize: "13px" }}>❌ Dues: ₹{s.remainingAmount}</span>
                }
              </td>
              <td style={{ padding: 12 }}>
                <button 
                  disabled={s.remainingAmount > 0}
                  onClick={() => { 
                    const pickedDate = document.getElementById('certIssueDate').value;
                    setSelectedCert({ ...s, customDate: pickedDate }); 
                    setTimeout(() => window.print(), 200); 
                  }}
                  style={{ 
                    background: s.remainingAmount <= 0 ? "#1e40af" : "#cbd5e1", 
                    color: "white", border: "none", padding: "8px 16px", borderRadius: 4, 
                    cursor: s.remainingAmount <= 0 ? "pointer" : "not-allowed" 
                  }}
                >
                  Generate & Print
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* --- THE PREMIUM CERTIFICATE DESIGN --- */}
    {selectedCert && (
      <div className="cert-print-area" style={{ display: "none" }}>
        <div style={{ 
          width: "1000px", height: "700px", padding: "10px", 
          background: "#1e40af", position: "relative" 
        }}>
          <div style={{ 
            height: "100%", border: "5px solid #d4af37", background: "white", 
            padding: "40px", boxSizing: "border-box", textAlign: "center",
            position: "relative", overflow: "hidden"
          }}>
            
            {/* Watermark Logo Effect */}
            <div style={{
              position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(-30deg)",
              fontSize: "100px", color: "rgba(30, 64, 175, 0.05)", fontWeight: "bold", zIndex: 0, whiteSpace: "nowrap"
            }}>
              COACHING CENTER
            </div>

            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ 
                width: "80px", height: "80px", background: "#1e40af", borderRadius: "50%", 
                margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontSize: "24px", fontWeight: "bold", border: "3px solid #d4af37"
              }}>C.C</div>
              
              <h1 style={{ color: "#1e40af", fontSize: "42px", margin: "0", letterSpacing: "2px", textTransform: "uppercase" }}>
                YOUR COACHING CENTER NAME
              </h1>
              <p style={{ letterSpacing: "4px", color: "#64748b", margin: "10px 0 30px" }}>PROUDLY PRESENTED TO</p>

              <h2 style={{ 
                fontFamily: "serif", fontSize: "54px", color: "#334155", 
                margin: "20px 0", fontStyle: "italic", borderBottom: "2px solid #e2e8f0", display: "inline-block", padding: "0 40px" 
              }}>
                {selectedCert.name}
              </h2>

              <div style={{ 
                background: "#1e40af", color: "white", padding: "12px 40px", 
                width: "fit-content", margin: "30px auto", clipPath: "polygon(5% 0%, 95% 0%, 100% 50%, 95% 100%, 5% 100%, 0% 50%)" 
              }}>
                <span style={{ fontSize: "24px", fontWeight: "bold", letterSpacing: "1px" }}>CERTIFICATE OF ACHIEVEMENT</span>
              </div>

              <p style={{ fontSize: "18px", color: "#475569", lineHeight: "1.6", maxWidth: "700px", margin: "0 auto" }}>
                For successfully completing the comprehensive training program in <br/>
                <strong style={{ fontSize: "26px", color: "#1e40af" }}>“{selectedCert.course}”</strong> <br/>
                demonstrating exceptional skill, dedication, and knowledge.
              </p>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "60px", padding: "0 50px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ borderBottom: "2px solid #334155", width: "180px", paddingBottom: "5px", marginBottom: "5px" }}>
                    {selectedCert.customDate || new Date().toLocaleDateString()}
                  </div>
                  <p style={{ margin: 0, fontWeight: "bold" }}>Date</p>
                </div>

                <div style={{ 
                  width: "100px", height: "100px", border: "4px dotted #d4af37", 
                  borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "12px", color: "#d4af37", fontWeight: "bold"
                }}>
                  OFFICIAL SEAL
                </div>

                <div style={{ textAlign: "center" }}>
                  <div style={{ borderBottom: "2px solid #334155", width: "180px", paddingBottom: "5px", marginBottom: "5px" }}>
                    {/* Placeholder for Signature */}
                  </div>
                  <p style={{ margin: 0, fontWeight: "bold" }}>Director's Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
)}

          {/* Catch-all for undefined modules */}
          {active !== "Dashboard" && active !== "Student Admission" && active !== "Students" && active !== "Manage Staff" && active !== "Courses" && active !== "Fees" && active !== "Batches" && active !== "Reports" && active !== "Certificates" && (
            <div style={{ background: "#fff", padding: 20, borderRadius: 6 }}>
              <h4>{active}</h4>
              <p>Module content for {active} is coming soon.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}