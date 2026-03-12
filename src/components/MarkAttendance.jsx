// import React, { useEffect, useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import API from "../api";

// export default function MarkAttendance() {
//   const navigate = useNavigate();
//   const teacher = JSON.parse(localStorage.getItem("user")) || {};

//   const [students, setStudents] = useState([]);
//   const [subject, setSubject] = useState("");
//   const [date, setDate] = useState("");
//   const [statusMap, setStatusMap] = useState({});

//   useEffect(() => {
//     if (!teacher || !teacher._id) return navigate("/");
//     fetchStudents();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const subjects = Array.isArray(teacher?.subjects)
//     ? teacher.subjects
//     : teacher?.subject
//     ? [teacher.subject]
//     : [];

//   useEffect(() => {
//     if (subjects.length > 0 && !subject) setSubject(subjects[0]);
//   }, [subjects]);

//   async function fetchStudents() {
//     try {
//       const res = await API.get("/auth/students");
//       const data = res?.data || [];
//       setStudents(data);
//       const initial = {};
//       data.forEach((s) => {
//         if (s && s._id) initial[s._id] = "Absent";
//       });
//       setStatusMap(initial);
//     } catch (err) {
//       console.error("[MarkAttendance] fetchStudents error:", err);
//       alert("Could not fetch students");
//     }
//   }

//   // load existing attendance for selected date+subject
//   useEffect(() => {
//     if (!date || !subject) return;

//     const load = async () => {
//       try {
//         const res = await API.get("/attendance/by-date", { params: { date, subject } });
//         const docs = res?.data?.docs || [];
//         const existing = {};
//         docs.forEach((d) => {
//           if (d && d.studentId) existing[d.studentId.toString()] = d.status;
//         });
//         const next = {};
//         students.forEach((s) => {
//           if (s && s._id) next[s._id] = existing[s._id] || "Absent";
//         });
//         setStatusMap(next);
//       } catch (err) {
//         console.error("[MarkAttendance] load existing error:", err);
//       }
//     };

//     load();
//   }, [date, subject, students]);

//   const toggleStatus = (id) =>
//     setStatusMap((p) => ({ ...p, [id]: p[id] === "Present" ? "Absent" : "Present" }));

//   const markAll = (s) => {
//     const next = {};
//     students.forEach((st) => {
//       if (st && st._id) next[st._id] = s;
//     });
//     setStatusMap(next);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!subject || !date) return alert("Please select subject and date");

//     const attendanceArray = students
//       .filter((s) => s && s._id)
//       .map((s) => ({
//         studentId: s._id,
//         teacherId: teacher._id,
//         subject,
//         date,
//         status: statusMap[s._id] || "Absent",
//       }));

//     if (attendanceArray.length === 0) return alert("No valid students to mark");

//     try {
//       console.log("[MarkAttendance] sending attendance payload:", attendanceArray);
//       const res = await API.post("/attendance/bulk", { attendance: attendanceArray });
//       console.log("[MarkAttendance] bulk save response:", res?.data);

//       const processed = res?.data?.processed ?? res?.data?.savedCount ?? 0;
//       const skipped = res?.data?.skippedEntries ?? [];

//       alert(`Attendance saved. Processed: ${processed}. Skipped: ${skipped.length}`);
//       if (skipped.length > 0) console.warn("[MarkAttendance] skipped:", skipped);
//       navigate("/teacher-dashboard");
//     } catch (err) {
//       console.error("[MarkAttendance] bulk save error:", err);
//       const serverMsg = err?.response?.data || err.message || "Unknown error";
//       alert("Error saving attendance: " + JSON.stringify(serverMsg));
//     }
//   };

//   const logout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   return (
//     <>
//       <div className="sidebar">
//         <div className="profile">
//           <div className="avatar">{(teacher?.name || "T").charAt(0).toUpperCase()}</div>
//           <div className="profile-name">{teacher?.name || teacher?.username}</div>
//         </div>
//         <Link to="/teacher-dashboard">Dashboard</Link>
//         <Link to="/mark-attendance" className="active-link">
//           Mark Attendance
//         </Link>
//         <Link to="/add">Add-student</Link>
//         <Link to="/students">Students</Link>
//         <Link to="/leave-requests">Leave Requests</Link>
//         <a
//           onClick={logout}
//           style={{ marginTop: 12, cursor: "pointer", padding: "8px 12px", borderRadius: 8, display: "inline-block", color: "var(--text)" }}
//         >
//           Logout
//         </a>
//       </div>

//       <section className="form-section">
//         <div className="card" style={{ width: "100%", maxWidth: 900 }}>
//           <form style={{ width: "100%" }} onSubmit={handleSubmit}>
//             <label>Subject:</label>
//             {subjects.length > 0 ? (
//               <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
//                 <option value="">-- Select Subject --</option>
//                 {subjects.map((sub) => (
//                   <option key={sub} value={sub}>
//                     {sub}
//                   </option>
//                 ))}
//               </select>
//             ) : (
//               <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter subject" required />
//             )}

//             <label>Date:</label>
//             <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

//             <div style={{ margin: "10px 0", display: "flex", gap: 10 }}>
//               <button type="button" className="btn" onClick={() => markAll("Present")}>
//                 Mark All Present
//               </button>
//               <button type="button" className="btn ghost" onClick={() => markAll("Absent")}>
//                 Mark All Absent
//               </button>
//             </div>

//             <table className="leave-table" style={{ marginTop: 20 }}>
//               <thead>
//                 <tr>
//                   <th>Student</th>
//                   <th>Status</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {students.map((s) => (
//                   <tr key={s._id}>
//                     <td>{s.name || s.username}</td>
//                     <td>
//                       <button type="button" onClick={() => toggleStatus(s._id)} className={statusMap[s._id] === "Present" ? "btn-approve" : "btn-reject"}>
//                         {statusMap[s._id]}
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>

//             <div style={{ marginTop: 20 }}>
//               <button type="submit" className="btn">
//                 Save Attendance
//               </button>
//             </div>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }
// import React, { useEffect, useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import API from "../api";

// export default function MarkAttendance() {
//   const [students, setStudents] = useState([]);
//   const [subject, setSubject] = useState("");
//   const [date, setDate] = useState("");
//   const [statusMap, setStatusMap] = useState({});
//   const navigate = useNavigate();
//   const teacher = JSON.parse(localStorage.getItem("user")) || {};

//   useEffect(() => {
//     if (!teacher || !teacher._id) return navigate("/");
//     fetchStudents();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const subjects = Array.isArray(teacher?.subjects)
//     ? teacher.subjects
//     : teacher?.subject
//     ? [teacher.subject]
//     : [];

//   useEffect(() => {
//     if (subjects.length > 0 && !subject) setSubject(subjects[0]);
//   }, [subjects]);

//   // When date or subject changes, fetch any existing attendance for that teacher/subject/date
//   useEffect(() => {
//     async function fetchExisting() {
//       if (!date || !subject) return;
//       try {
//         const res = await API.get(`/attendance/by-date?date=${date}&subject=${encodeURIComponent(subject)}`);
//         const docs = res?.data?.docs || [];
//         // build status map from returned docs
//         const existingMap = {};
//         docs.forEach((d) => {
//           if (d && d.studentId) existingMap[d.studentId.toString()] = d.status;
//         });

//         // ensure all students have a status (existing or default Absent)
//         const next = {};
//         students.forEach((s) => { if (s && s._id) next[s._id] = existingMap[s._id] || "Absent"; });
//         setStatusMap(next);
//       } catch (err) {
//         console.error('[MarkAttendance] fetchExisting error:', err);
//       }
//     }

//     fetchExisting();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [date, subject, students]);

//   async function fetchStudents() {
//     try {
//       const res = await API.get("/auth/students");
//       const data = res?.data || [];
//       setStudents(data);
//       const initial = {};
//       data.forEach((s) => { if (s && s._id) initial[s._id] = "Absent"; });
//       setStatusMap(initial);
//     } catch (err) {
//       console.error("[MarkAttendance] fetchStudents error:", err);
//       alert("Could not fetch students");
//     }
//   }

//   function toggleStatus(id) { setStatusMap((p) => ({ ...p, [id]: p[id] === "Present" ? "Absent" : "Present" })); }
//   function markAll(s) { const next = {}; students.forEach((st) => { if (st && st._id) next[st._id] = s; }); setStatusMap(next); }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     if (!subject || !date) return alert("Please select subject and date");
//     const attendanceArray = students.filter((s) => s && s._id).map((s) => ({ studentId: s._id, teacherId: teacher._id, subject, date, status: statusMap[s._id] || "Absent" }));
//     if (attendanceArray.length === 0) return alert("No valid students to mark");
//     try {
//       console.log("[MarkAttendance] sending attendance payload:", attendanceArray);
//       const res = await API.post("/attendance/bulk", { attendance: attendanceArray });
//       console.log("[MarkAttendance] bulk save response:", res?.data);
//       const saved = res?.data?.savedCount ?? 0; const skipped = res?.data?.skippedEntries ?? [];
//       alert(`Attendance saved. Records processed: ${saved}. Skipped: ${skipped.length}`);
//       if (skipped.length > 0) console.warn("[MarkAttendance] skipped:", skipped);
//       navigate("/teacher-dashboard");
//     } catch (err) {
//       console.error("[MarkAttendance] bulk save error:", err);
//       const serverMsg = err?.response?.data || err.message || "Unknown error";
//       alert("Error saving attendance: " + JSON.stringify(serverMsg));
//     }
//   }

//   function logout() { localStorage.clear(); navigate("/"); }

//   return (
//     <>
//       <div className="sidebar">
//         <div className="profile"><div className="avatar">{(teacher?.name || "T").charAt(0).toUpperCase()}</div><div className="profile-name">{teacher?.name || teacher?.username}</div></div>
//         <Link to="/teacher-dashboard">Dashboard</Link>
//         <Link to="/mark-attendance" className="active-link">Mark Attendance</Link>
//         <Link to="/add">Add-student</Link>
//         <Link to="/students">Students</Link>
//         <Link to="/leave-requests">Leave Requests</Link>
//         <a onClick={logout} style={{ marginTop: 12, cursor: "pointer", padding: "8px 12px", borderRadius: 8, display: "inline-block", color: "var(--text)" }}>Logout</a>
//       </div>

//       <section className="form-section">
//         <div className="card" style={{ width: "100%", maxWidth: 900 }}>
//           <form style={{ width: "100%" }} onSubmit={handleSubmit}>
//             <label>Subject:</label>
//             {subjects.length > 0 ? (
//               <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
//                 <option value="">-- Select Subject --</option>
//                 {subjects.map((sub) => (<option key={sub} value={sub}>{sub}</option>))}
//               </select>
//             ) : (
//               <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter subject" required />
//             )}

//             <label>Date:</label>
//             <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

//             <div style={{ margin: "10px 0", display: "flex", gap: 10 }}>
//               <button type="button" className="btn" onClick={() => markAll("Present")}>Mark All Present</button>
//               <button type="button" className="btn ghost" onClick={() => markAll("Absent")}>Mark All Absent</button>
//             </div>

//             <table className="leave-table" style={{ marginTop: 20 }}>
//               <thead>
//                 <tr><th>Student</th><th>Status</th></tr>
//               </thead>
//               <tbody>
//                 {students.map((s) => (
//                   <tr key={s._id}><td>{s.name || s.username}</td><td><button type="button" onClick={() => toggleStatus(s._id)} className={statusMap[s._id] === "Present" ? "btn-approve" : "btn-reject"}>{statusMap[s._id]}</button></td></tr>
//                 ))}
//               </tbody>
//             </table>

//             <div style={{ marginTop: 20 }}><button type="submit" className="btn">Save Attendance</button></div>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }
// import React, { useEffect, useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import API from "../api";

// export default function MarkAttendance() {
//   const [students, setStudents] = useState([]);
//   const [subject, setSubject] = useState("");
//   const [date, setDate] = useState("");
//   const [statusMap, setStatusMap] = useState({});
//   const navigate = useNavigate();
//   const teacher = JSON.parse(localStorage.getItem("user")) || {};

//   useEffect(() => {
//     if (!teacher || !teacher._id) return navigate("/");
//     fetchStudents();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const subjects = Array.isArray(teacher?.subjects)
//     ? teacher.subjects
//     : teacher?.subject
//     ? [teacher.subject]
//     : [];

//   useEffect(() => {
//     if (subjects.length > 0 && !subject) setSubject(subjects[0]);
//   }, [subjects]);

//   async function fetchStudents() {
//     try {
//       const res = await API.get("/auth/students");
//       const data = res?.data || [];
//       setStudents(data);
//       const initial = {};
//       data.forEach((s) => { if (s && s._id) initial[s._id] = "Absent"; });
//       setStatusMap(initial);
//     } catch (err) {
//       console.error("[MarkAttendance] fetchStudents error:", err);
//       alert("Could not fetch students");
//     }
//   }

//   // fetch existing attendance for selected date+subject and populate statusMap
//   useEffect(() => {
//     async function fetchExisting() {
//       if (!date || !subject) return;
//       try {
//         const res = await API.get('/attendance/by-date', { params: { date, subject } });
//         const docs = res?.data?.docs || [];
//         const existing = {};
//         docs.forEach((d) => { if (d && d.studentId) existing[d.studentId.toString()] = d.status; });
//         const next = {};
//         students.forEach((s) => { if (s && s._id) next[s._id] = existing[s._id] || "Absent"; });
//         setStatusMap(next);
//       } catch (err) {
//         console.error('[MarkAttendance] fetchExisting error:', err);
//       }
//     }
//     fetchExisting();
//   }, [date, subject, students]);

//   function toggleStatus(id) { setStatusMap((p) => ({ ...p, [id]: p[id] === "Present" ? "Absent" : "Present" })); }
//   function markAll(s) { const next = {}; students.forEach((st) => { if (st && st._id) next[st._id] = s; }); setStatusMap(next); }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     if (!subject || !date) return alert("Please select subject and date");
//     const attendanceArray = students.filter((s) => s && s._id).map((s) => ({ studentId: s._id, teacherId: teacher._id, subject, date, status: statusMap[s._id] || "Absent" }));
//     if (attendanceArray.length === 0) return alert("No valid students to mark");
//     try {
//       console.log("[MarkAttendance] sending attendance payload:", attendanceArray);
//       const res = await API.post("/attendance/bulk", { attendance: attendanceArray });
//       console.log("[MarkAttendance] bulk save response:", res?.data);
//       const saved = res?.data?.savedCount ?? res?.data?.processed ?? 0;
//       const skipped = res?.data?.skippedEntries ?? [];
//       alert(`Attendance saved. Records processed: ${saved}. Skipped: ${skipped.length}`);
//       if (skipped.length > 0) console.warn("[MarkAttendance] skipped:", skipped);
//       navigate("/teacher-dashboard");
//     } catch (err) {
//       console.error("[MarkAttendance] bulk save error:", err);
//       const serverMsg = err?.response?.data || err.message || "Unknown error";
//       alert("Error saving attendance: " + JSON.stringify(serverMsg));
//     }
//   }

//   function logout() { localStorage.clear(); navigate("/"); }

//   return (
//     <>
//       <div className="sidebar">
//         <div className="profile"><div className="avatar">{(teacher?.name || "T").charAt(0).toUpperCase()}</div><div className="profile-name">{teacher?.name || teacher?.username}</div></div>
//         <Link to="/teacher-dashboard">Dashboard</Link>
//         <Link to="/mark-attendance" className="active-link">Mark Attendance</Link>
//         <Link to="/add">Add-student</Link>
//         <Link to="/students">Students</Link>
//         <Link to="/leave-requests">Leave Requests</Link>
//         <a onClick={logout} style={{ marginTop: 12, cursor: "pointer", padding: "8px 12px", borderRadius: 8, display: "inline-block", color: "var(--text)" }}>Logout</a>
//       </div>

//       <section className="form-section">
//         <div className="card" style={{ width: "100%", maxWidth: 900 }}>
//           <form style={{ width: "100%" }} onSubmit={handleSubmit}>
//             <label>Subject:</label>
//             {subjects.length > 0 ? (
//               <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
//                 <option value="">-- Select Subject --</option>
//                 {subjects.map((sub) => (<option key={sub} value={sub}>{sub}</option>))}
//               </select>
//             ) : (
//               <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter subject" required />
//             )}

//             <label>Date:</label>
//             <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

//             <div style={{ margin: "10px 0", display: "flex", gap: 10 }}>
//               <button type="button" className="btn" onClick={() => markAll("Present")}>Mark All Present</button>
//               <button type="button" className="btn ghost" onClick={() => markAll("Absent")}>Mark All Absent</button>
//             </div>

//             <table className="leave-table" style={{ marginTop: 20 }}>
//               <thead>
//                 <tr><th>Student</th><th>Status</th></tr>
//               </thead>
//               <tbody>
//                 {students.map((s) => (
//                   <tr key={s._id}><td>{s.name || s.username}</td><td><button type="button" onClick={() => toggleStatus(s._id)} className={statusMap[s._id] === "Present" ? "btn-approve" : "btn-reject"}>{statusMap[s._id]}</button></td></tr>
//                 ))}
//               </tbody>
//             </table>

//             <div style={{ marginTop: 20 }}><button type="submit" className="btn">Save Attendance</button></div>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }

// // //           />

// // //           <table className="leave-table" style={{ marginTop: "20px" }}>
// // //             <thead>
// // //               <tr>
// // //                 <th>Student</th>
// // //                 <th>Status</th>
// // //               </tr>
// // //             </thead>
// // //             <tbody>
// // //               {students.map((s) => (
// // //                 <tr key={s._id}>
// // //                   <td>{s.name || s.username}</td>
// // //                   <td>
// // //                     <button
// // //                       type="button"
// // //                       onClick={() => toggleStatus(s._id)}
// // //                       className={
// // //                         statusMap[s._id] === "present" ? "btn-approve" : "btn-reject"
// // //                       }
// // //                     >
// // //                       {statusMap[s._id] || "absent"}
// // //                     </button>
// // //                   </td>
// // //                 </tr>
// // //               ))}
// // //             </tbody>
// // //           </table>

// // //           <button type="submit" style={{ marginTop: "20px" }}>
// // //             Save Attendance
// // //           </button>
// // //         </form>
// // //       </section>
// // //     </>
// // //   );
// // // }

// // // export default MarkAttendance;
// // import React, { useEffect, useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import {  Link } from "react-router-dom"; 
// // import API from "../api";

// // function MarkAttendance() {
// //   const [students, setStudents] = useState([]);
// //   const [subject, setSubject] = useState("");
// //   const [date, setDate] = useState("");
// //   const [statusMap, setStatusMap] = useState({});
// //   const navigate = useNavigate();

// //   const teacher = JSON.parse(localStorage.getItem("user"));

// //   useEffect(() => {
// //     if (!teacher) return navigate("/");
// //     fetchStudents();
// //   }, []);

// //   const fetchStudents = async () => {
// //     try {
// //       const res = await API.get("/auth/students");
// //       setStudents(res.data);
// //     } catch (err) {
// //       console.error(err);
// //       alert("Could not fetch students");
// //     }
// //   };

// //   const toggleStatus = (id) => {
// //     setStatusMap((prev) => ({
// //       ...prev,
// //       [id]: prev[id] === "Present" ? "Absent" : "Present",
// //     }));
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();

// //     if (!subject || !date)
// //       return alert("Please select subject and date");

// //     const entries = Object.entries(statusMap);
// //     if (entries.length === 0)
// //       return alert("No students marked");

// //     const attendanceArray = entries.map(([studentId, status]) => ({
// //       studentId,
// //       teacherId: teacher._id,   // ✅ REQUIRED
// //       subject,
// //       date,
// //       status,                   // "Present"/"Absent" matches schema
// //     }));

// //     try {
// //       await API.post("/attendance/bulk", { attendance: attendanceArray });

// //       alert("Attendance saved successfully!");
// //       navigate("/teacher-dashboard");
// //     } catch (err) {
// //       console.error(err);
// //       alert("Error saving attendance");
// //     }
// //   };

// //   const logout = () => {
// //     localStorage.clear();
// //     navigate("/");
// //   };

// //   return (
// //     <>
// //       <nav className="navbar">
// //         <h2>📋 Mark Attendance</h2>
// //         <div>
// //           <button onClick={logout}>Logout</button>
// //         </div>
// //       </nav>
      
// //       <div className="sidebar">
// //         <Link to="/teacher-dashboard" >Dashboard</Link>
// //         <Link to="/mark-attendance"  style={{ background: "#004ecc", color: "white" }}>Mark Attendance</Link>
// //         <Link to="/add">Add-student</Link>
// //         <Link to="/students">Students</Link>
// //         <Link to="/leave-requests">Leave Request</Link>
// //       </div>

// //       <section className="form-section">
// //         <form
// //           onSubmit={handleSubmit}
// //           style={{ width: "90%", maxWidth: "800px" }}
// //         >
// //           <label>Subject:</label>
// //           <select
// //             value={subject}
// //             onChange={(e) => setSubject(e.target.value)}
// //             required
// //           >
// //             <option value="">-- Select Subject --</option>
// //             {teacher?.subjects?.map((sub) => (
// //               <option key={sub} value={sub}>{sub}</option>
// //             ))}
// //           </select>

// //           <label>Date:</label>
// //           <input
// //             type="date"
// //             value={date}
// //             onChange={(e) => setDate(e.target.value)}
// //             required
// //           />

// //           <table className="leave-table" style={{ marginTop: "20px" }}>
// //             <thead>
// //               <tr>
// //                 <th>Student</th>
// //                 <th>Status</th>
// //               </tr>
// //             </thead>
// //             <tbody>
// //               {students.map((s) => (
// //                 <tr key={s._id}>
// //                   <td>{s.name || s.username}</td>
// //                   <td>
// //                     <button
// //                       type="button"
// //                       onClick={() => toggleStatus(s._id)}
// //                       className={
// //                         statusMap[s._id] === "Present"
// //                           ? "btn-approve"
// //                           : "btn-reject"
// //                       }
// //                     >
// //                       {statusMap[s._id] || "Absent"}
// //                     </button>
// //                   </td>
// //                 </tr>
// //               ))}
// //             </tbody>
// //           </table>

// //           <button type="submit" style={{ marginTop: "20px" }}>
// //             Save Attendance
// //           </button>
// //         </form>
// //       </section>
// //     </>
// //   );
// // }
//       console.log("[MarkAttendance] sending attendance payload:", attendanceArray);
//       const res = await API.post("/attendance/bulk", { attendance: attendanceArray });
//       console.log("[MarkAttendance] bulk save response:", res?.data);

//       // show a clearer message with saved count / skipped info
//       const saved = res?.data?.savedCount ?? 0;
//       const skipped = res?.data?.skippedEntries ?? [];

//       alert(`Attendance saved. Records processed: ${saved}. Skipped: ${skipped.length}`);
//       if (skipped.length > 0) console.warn("Skipped attendance entries:", skipped);

//       navigate("/teacher-dashboard");
// import API from "../api";
//       console.error("[MarkAttendance] bulk save error:", err);
//       const serverMsg = err?.response?.data || err.message || "Unknown error";
//       alert("Error saving attendance: " + JSON.stringify(serverMsg));
//   const [statusMap, setStatusMap] = useState({});
//   const navigate = useNavigate();
//   const teacher = JSON.parse(localStorage.getItem("user"));

//   useEffect(() => {
//     if (!teacher) return navigate("/");
//     fetchStudents();
//   }, []);

//   // normalize subjects: support either `subject: string` or `subjects: string[]` in user object
//   const subjects = Array.isArray(teacher?.subjects)
//     ? teacher.subjects
//     : teacher?.subject
//     ? [teacher.subject]
//     : [];

//   // if teacher has a single subject, pre-select it
//   useEffect(() => {
//     if (subjects.length > 0 && !subject) setSubject(subjects[0]);
//   }, [teacher]);

//   const fetchStudents = async () => {
//     try {
//       const res = await API.get("/auth/students");
//       setStudents(res.data);
//       // Initialize all students as Absent
//       const initialStatus = {};
//       res.data.forEach((s) => (initialStatus[s._id] = "Absent"));
//       setStatusMap(initialStatus);
//     } catch (err) {
//       console.error(err);
//       alert("Could not fetch students");
//     }
//   };

//   const toggleStatus = (id) => {
//     setStatusMap((prev) => ({
//       ...prev,
//       [id]: prev[id] === "Present" ? "Absent" : "Present",
//     }));
//   };

//   const markAll = (status) => {
//     const updated = {};
//     students.forEach((s) => {
//       if (s._id) updated[s._id] = status;
//     });
//     setStatusMap(updated);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!subject || !date) return alert("Please select subject and date");

//     const attendanceArray = students
//       .filter((s) => s._id)
//       .map((s) => ({
//         studentId: s._id,
//         teacherId: teacher._id,
//         subject,
//         date,
//         status: statusMap[s._id] || "Absent",
//       }));

//     if (attendanceArray.length === 0) return alert("No valid students to mark");

//     try {
//       await API.post("/attendance/bulk", { attendance: attendanceArray });
//       alert("Attendance saved successfully!");
//       navigate("/teacher-dashboard");
//     } catch (err) {
//       console.error(err);
//       alert(
//         err.response?.data?.error ||
//           "Error saving attendance. Some records may already exist."
//       );
//     }
//   };

//   const logout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   return (
//     <>
//       <div className="sidebar">
//         <div className="profile">
//           <div className="avatar">{(teacher?.name || 'T').charAt(0).toUpperCase()}</div>
//           <div className="profile-name">{teacher?.name || teacher?.username}</div>
//         </div>
//         <Link to="/teacher-dashboard">Dashboard</Link>
//         <Link to="/mark-attendance" className="active-link">Mark Attendance</Link>
//         <Link to="/add">Add-student</Link>
//         <Link to="/students">Students</Link>
//         <Link to="/leave-requests">Leave Requests</Link>
//         <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
//       </div>

//       <section className="form-section">
//         <div className="card" style={{ width: "100%", maxWidth: "900px" }}>
//           <form style={{ width: "100%" }} onSubmit={handleSubmit}>
//           <label>Subject:</label>
//           {subjects.length > 0 ? (
//             <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
//               <option value="">-- Select Subject --</option>
//               {subjects.map((sub) => (
//                 <option key={sub} value={sub}>
//                   {sub}
//                 </option>
//               ))}
//             </select>
//           ) : (
//             <input
//               type="text"
//               value={subject}
//               onChange={(e) => setSubject(e.target.value)}
//               placeholder="Enter subject"
//               required
//             />
//           )}

//           <label>Date:</label>
//           <input
//             type="date"
//             value={date}
//             onChange={(e) => setDate(e.target.value)}
//             required
//           />

//           <div style={{ margin: "10px 0", display: 'flex', gap: 10 }}>
//             <button type="button" className="btn" onClick={() => markAll("Present")}>Mark All Present</button>
//             <button type="button" className="btn ghost" onClick={() => markAll("Absent")}>Mark All Absent</button>
//           </div>

//           <table className="leave-table" style={{ marginTop: "20px" }}>
//             <thead>
//               <tr>
//                 <th>Student</th>
//                 <th>Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {students.map((s) => (
//                 <tr key={s._id}>
//                   <td>{s.name || s.username}</td>
//                   <td>
//                     <button
//                       type="button"
//                       onClick={() => toggleStatus(s._id)}
//                       className={
//                         statusMap[s._id] === "Present"
//                           ? "btn-approve"
//                           : "btn-reject"
//                       }
//                     >
//                       {statusMap[s._id]}
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           <div style={{ marginTop: 20 }}>
//             <button type="submit" className="btn">Save Attendance</button>
//           </div>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }

// export default MarkAttendance;
