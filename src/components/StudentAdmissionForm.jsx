import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";

export default function StudentAdmissionForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    course: "",
    batch: "",
    paidAmount: ""
  });

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);

  // Fetch courses and batches for the dropdowns
  useEffect(() => {
    const unsubCourses = onSnapshot(query(collection(db, "courses"), orderBy("name", "asc")), (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });
    const unsubBatches = onSnapshot(query(collection(db, "batches"), orderBy("name", "asc")), (snapshot) => {
      setBatches(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });
    return () => { unsubCourses(); unsubBatches(); };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Find selected course to get the total fee
    const selectedCourse = courses.find(c => c.name === formData.course);
    const totalFees = selectedCourse ? Number(selectedCourse.fees) : 0;
    const paid = Number(formData.paidAmount) || 0;

    try {
      await addDoc(collection(db, "students"), {
        name: formData.name,
        phone: formData.phone,
        course: formData.course,
        batch: formData.batch,
        fees: totalFees,
        paidAmount: paid,
        remainingAmount: totalFees - paid,
        createdAt: new Date()
      });
      
      alert("Student Admitted Successfully!");
      setFormData({ name: "", phone: "", course: "", batch: "", paidAmount: "" });
    } catch (error) {
      alert("Error adding student: " + error.message);
    }
  };

  return (
    <div style={{ background: "#fff", padding: 24, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
      <h4 style={{ marginTop: 0, marginBottom: 20 }}>New Student Admission</h4>
      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
        <input
          placeholder="Student Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
          required
        />
        <input
          placeholder="Phone Number"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
          required
        />
        <select
          value={formData.course}
          onChange={(e) => setFormData({ ...formData, course: e.target.value })}
          style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
          required
        >
          <option value="">Select Course</option>
          {courses.map(c => <option key={c.id} value={c.name}>{c.name} (₹{c.fees})</option>)}
        </select>
        <select
          value={formData.batch}
          onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
          style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
          required
        >
          <option value="">Select Batch</option>
          {batches.map(b => <option key={b.id} value={b.name}>{b.name} - {b.time}</option>)}
        </select>
        <input
          type="number"
          placeholder="Initial Payment (₹)"
          value={formData.paidAmount}
          onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
          style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
          required
        />
        <button
          type="submit"
          style={{
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Register Student
        </button>
      </form>
    </div>
  );
}