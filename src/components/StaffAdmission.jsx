import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  Container,
  Typography,
  TextField,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Box,
  MenuItem,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function StaffAdmission({ onLogout }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [batchTime, setBatchTime] = useState("");
  const [fees, setFees] = useState("");
  
  const [paidAmount, setPaidAmount] = useState("");
  const [remainingAmount, setRemainingAmount] = useState(0);

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]); 
  // --- NEW STATE FOR DYNAMIC BATCHES ---
  const [batches, setBatches] = useState([]); 

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // --- 1. FETCH DATA (REAL-TIME) ---
  useEffect(() => {
    // Listen for Students
    const qS = query(collection(db, "students"), orderBy("createdAt", "desc"));
    const unsubS = onSnapshot(qS, (snapshot) => {
      setStudents(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });

    // Listen for Courses
    const qC = query(collection(db, "courses"), orderBy("name", "asc"));
    const unsubC = onSnapshot(qC, (snapshot) => {
      setCourses(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });

    // --- NEW: LISTEN FOR BATCHES FROM ADMIN ---
    const qB = query(collection(db, "batches"), orderBy("name", "asc"));
    const unsubB = onSnapshot(qB, (snapshot) => {
      setBatches(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });

    return () => { unsubS(); unsubC(); unsubB(); };
  }, []);

  const handleCourseChange = (selectedCourse) => {
    setCourse(selectedCourse);
    const selected = courses.find((c) => c.name === selectedCourse);
    const feeVal = selected ? selected.fees : 0;
    setFees(feeVal);
    setRemainingAmount(feeVal - (Number(paidAmount) || 0));
  };

  const handlePaidChange = (val) => {
    setPaidAmount(val);
    setRemainingAmount(Number(fees) - (Number(val) || 0));
  };

  // --- 2. ADD STUDENT ---
  const handleAddStudent = async () => {
    setError("");
    if (!name || !phone || !email || !course || !batchTime) {
      setError("All fields are required!");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "students"), {
        name,
        phone,
        email,
        course,
        batchTime,
        fees: Number(fees),
        paidAmount: Number(paidAmount) || 0,
        remainingAmount: Number(remainingAmount),
        createdAt: new Date(),
        status: "Active"
      });

      // Clear Form
      setName(""); setPhone(""); setEmail(""); setCourse("");
      setBatchTime(""); setFees(""); setPaidAmount(""); setRemainingAmount(0);
      setSnackbarOpen(true);
    } catch (err) {
      setError("Cloud Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await deleteDoc(doc(db, "students", id));
      } catch (err) {
        setError("Delete failed.");
      }
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="primary">Staff Panel</Typography>
          <Typography variant="body2" color="textSecondary">Admission Management System</Typography>
        </Box>
        <Button variant="contained" color="error" onClick={onLogout}>Logout</Button>
      </Box>

      <Paper elevation={4} sx={{ p: 4, mb: 4, borderRadius: 3, borderTop: "5px solid #1976d2" }}>
        <Typography variant="h6" sx={{ mb: 3 }}>New Enrollment</Typography>

        {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 3 }}>
          <TextField label="Full Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth variant="outlined" />
          <TextField label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} fullWidth />
          <TextField label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
          
          <TextField select label="Select Course" value={course} onChange={(e) => handleCourseChange(e.target.value)} fullWidth>
            {courses.map((c) => (
              <MenuItem key={c.id} value={c.name}>{c.name} (₹{c.fees})</MenuItem>
            ))}
          </TextField>

          {/* --- UPDATED DYNAMIC BATCH DROPDOWN --- */}
          <TextField select label="Batch" value={batchTime} onChange={(e) => setBatchTime(e.target.value)} fullWidth>
            {batches.length > 0 ? (
              batches.map((b) => (
                <MenuItem key={b.id} value={`${b.name} (${b.time})`}>
                  {b.name} — {b.time}
                </MenuItem>
              ))
            ) : (
              <MenuItem disabled>No Batches Available (Contact Admin)</MenuItem>
            )}
          </TextField>

          <TextField label="Total Fees" value={fees ? `₹${fees}` : ""} InputProps={{ readOnly: true }} fullWidth sx={{ bgcolor: "#f0f7ff" }} />
          <TextField label="Paid Amount" type="number" value={paidAmount} onChange={(e) => handlePaidChange(e.target.value)} fullWidth />
          <TextField label="Remaining Fees" value={`₹${remainingAmount}`} InputProps={{ readOnly: true }} fullWidth sx={{ bgcolor: "#fff5f5" }} />
        </Box>

        <Button 
          variant="contained" 
          size="large"
          fullWidth 
          sx={{ mt: 4, py: 1.5, fontWeight: "bold" }} 
          onClick={handleAddStudent}
          disabled={loading}
        >
          {loading ? "Registering..." : "Submit Admission"}
        </Button>
      </Paper>

      <Paper elevation={2} sx={{ borderRadius: 3, overflow: "hidden" }}>
        <Box sx={{ p: 2.5, bgcolor: "#1976d2", color: "white" }}>
          <Typography variant="h6">Recent Students ({students.length})</Typography>
        </Box>
        <Table>
          <TableHead sx={{ bgcolor: "#f5f5f5" }}>
            <TableRow>
              <TableCell><b>Name</b></TableCell>
              <TableCell><b>Course</b></TableCell>
              <TableCell><b>Paid</b></TableCell>
              <TableCell><b>Balance</b></TableCell>
              <TableCell align="right"><b>Action</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell>{student.name}</TableCell>
                <TableCell>{student.course}</TableCell>
                <TableCell>₹{student.paidAmount || 0}</TableCell>
                <TableCell sx={{ color: student.remainingAmount > 0 ? "red" : "green", fontWeight: "bold" }}>
                   ₹{student.remainingAmount || 0}
                </TableCell>
                <TableCell align="right">
                  <IconButton color="error" onClick={() => handleDeleteStudent(student.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
        <Alert severity="success" variant="filled">Student Added to Database!</Alert>
      </Snackbar>
    </Container>
  );
}