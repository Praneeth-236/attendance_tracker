import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

export default function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [statusMap, setStatusMap] = useState({});
  const navigate = useNavigate();
  const teacher = JSON.parse(localStorage.getItem("user")) || {};

  useEffect(() => {
    if (!teacher || !teacher._id) return navigate("/");
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subjects = Array.isArray(teacher?.subjects)
    ? teacher.subjects
    : teacher?.subject
    ? [teacher.subject]
    : [];

  useEffect(() => {
    if (subjects.length > 0 && !subject) setSubject(subjects[0]);
  }, [subjects]);

  async function fetchStudents() {
    try {
      const res = await API.get("/auth/students");
      const data = res?.data || [];
      setStudents(data);
      const initial = {};
      data.forEach((s) => { if (s && s._id) initial[s._id] = "Absent"; });
      setStatusMap(initial);
    } catch (err) {
      console.error("[MarkAttendance] fetchStudents error:", err);
      alert("Could not fetch students");
    }
  }

  function toggleStatus(id) { setStatusMap((p) => ({ ...p, [id]: p[id] === "Present" ? "Absent" : "Present" })); }
  function markAll(s) { const next = {}; students.forEach((st) => { if (st && st._id) next[st._id] = s; }); setStatusMap(next); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!subject || !date) return alert("Please select subject and date");
    // Build per-student attendance entries (single entry per date)
    const attendanceArray = students.filter((s) => s && s._id).map((s) => ({ studentId: s._id, teacherId: teacher._id, subject, date, status: statusMap[s._id] || "Absent" }));

    if (attendanceArray.length === 0) return alert("No valid students to mark");
    try {
      console.log("[MarkAttendance] sending attendance payload:", attendanceArray);
      const res = await API.post("/attendance/bulk", { attendance: attendanceArray });
      console.log("[MarkAttendance] bulk save response:", res?.data);
      const saved = res?.data?.savedCount ?? 0; const skipped = res?.data?.skippedEntries ?? [];
      alert(`Attendance saved. Records processed: ${saved}. Skipped: ${skipped.length}`);
      if (skipped.length > 0) console.warn("[MarkAttendance] skipped:", skipped);
      navigate("/teacher-dashboard");
    } catch (err) {
      console.error("[MarkAttendance] bulk save error:", err);
      const serverMsg = err?.response?.data || err.message || "Unknown error";
      alert("Error saving attendance: " + JSON.stringify(serverMsg));
    }
  }

  function logout() { localStorage.clear(); navigate("/"); }

  return (
    <>
      <div className="sidebar">
        <div className="profile"><div className="avatar">{(teacher?.name || "T").charAt(0).toUpperCase()}</div><div className="profile-name">{teacher?.name || teacher?.username}</div></div>
        <Link to="/teacher-dashboard">Dashboard</Link>
        <Link to="/mark-attendance" className="active-link">Mark Attendance</Link>
        <Link to="/add">Add-student</Link>
        <Link to="/students">Students</Link>
        <Link to="/leave-requests">Leave Requests</Link>
        <a onClick={logout} style={{ marginTop: 12, cursor: "pointer", padding: "8px 12px", borderRadius: 8, display: "inline-block", color: "var(--text)" }}>Logout</a>
      </div>

      <section className="form-section">
        <div className="card" style={{ width: "100%", maxWidth: 900 }}>
          <form style={{ width: "100%" }} onSubmit={handleSubmit}>
            <label>Subject:</label>
            {subjects.length > 0 ? (
              <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
                <option value="">-- Select Subject --</option>
                {subjects.map((sub) => (<option key={sub} value={sub}>{sub}</option>))}
              </select>
            ) : (
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter subject" required />
            )}



            <label>Date:</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

          
             

            <div style={{ margin: "10px 0", display: "flex", gap: 10 }}>
              <button type="button" className="btn" onClick={() => markAll("Present")}>Mark All Present</button>
              <button type="button" className="btn ghost" onClick={() => markAll("Absent")}>Mark All Absent</button>
            </div>

            <table className="leave-table" style={{ marginTop: 20 }}>
              <thead>
                <tr><th>Student</th><th>Status</th></tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}><td>{s.name || s.username}</td><td><button type="button" onClick={() => toggleStatus(s._id)} className={statusMap[s._id] === "Present" ? "btn-approve" : "btn-reject"}>{statusMap[s._id]}</button></td></tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 20 }}><button type="submit" className="btn">Save Attendance</button></div>
          </form>
        </div>
      </section>
    </>
  );
}
