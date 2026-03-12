// import React, { useEffect, useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import API from "../api";
// import Addstudent from "./Addstudent";
// import "../teacher.css"


// function TeacherDashboard() {
//   const [leaves, setLeaves] = useState([]);
//   const navigate = useNavigate();
//   const teacher = JSON.parse(localStorage.getItem("user"));

//   useEffect(() => {
//     if (!teacher) return navigate("/");
//     fetchLeaves();
//   }, []);

//   const fetchLeaves = async () => {
//     try {
//       const res = await API.get("/leave");
//       setLeaves(res.data);
//     } catch (err) {
//       console.error(err);
//       alert("Failed to fetch leave requests");
//     }
//   };

//   const handleReview = async (id, status) => {
//     try {
//       await API.patch(`/leave/${id}/review`, {
//         status,
//         reviewerId: teacher._id,
//       });
//       alert(`Leave ${status}!`);
//       fetchLeaves(); // refresh list
//     } catch (err) {
//       console.error(err);
//       alert("Failed to update leave status");
//     }
//   };

//   const logout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   return (
//     <div className="fade">
//       {/* Navbar */}
//       <nav className="navbar">
//         <h2>👩‍🏫 {teacher?.name || "Teacher"} Dashboard</h2>
//         <div>
         

//           <button onClick={logout}>Logout</button>
//         </div>
//       </nav>
      
//       <div className="sidebar">
//           <Link to="/mark-attendance">Mark Attendance</Link>
//           <Link to="/add">Add-student</Link>
//           <Link to="/students">Students</Link>
//           <Link to="/LeaveReq">Leave Request</Link>

//       </div>
      
//       <section className="dashboard">
//         {/* Summary Card */}
//         <div className="card" style={{ background: "#EAF2FF" }}>
//           <h3>📋 Teacher Overview</h3>
//           <p>Total Leaves: <strong>{leaves.length}</strong></p>
//           <p>
//             Pending:{" "}
//             <strong>
//               {leaves.filter((l) => l.status === "pending").length}
//             </strong>
//           </p>
//           <p>
//             Approved:{" "}
//             <strong>
//               {leaves.filter((l) => l.status === "approved").length}
//             </strong>
//           </p>
//           <p>
//             Rejected:{" "}
//             <strong>
//               {leaves.filter((l) => l.status === "rejected").length}
//             </strong>
//           </p>
//         </div>

//         {/* Leave Requests Table */}
//         <div className="card" style={{ gridColumn: "span 2" }}>
//           <h3>📝 Student Leave Requests</h3>
//           {leaves.length === 0 ? (
//             <p>No leave requests yet.</p>
//           ) : (
//             <div style={{ overflowX: "auto" }}>
//               <table className="leave-table">
//                 <thead>
//                   <tr>
//                     <th>Student</th>
//                     <th>From</th>
//                     <th>To</th>
//                     <th>Reason</th>
//                     <th>Status</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {leaves.map((leave) => (
//                     <tr key={leave._id}>
//                       <td>{leave.student?.name || leave.student?.username}</td>
//                       <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
//                       <td>{new Date(leave.toDate).toLocaleDateString()}</td>
//                       <td>{leave.reason}</td>
//                       <td
//                         style={{
//                           color:
//                             leave.status === "approved"
//                               ? "#28a745"
//                               : leave.status === "rejected"
//                               ? "#dc3545"
//                               : "#ff9800",
//                           fontWeight: 600,
//                           textTransform: "capitalize",
//                         }}
//                       >
//                         {leave.status}
//                       </td>
//                       <td>
//                         {leave.status === "pending" ? (
//                           <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
//                             <button
//                               className="btn-approve"
//                               onClick={() => handleReview(leave._id, "approved")}
//                             >
//                               ✅ Approve
//                             </button>
//                             <button
//                               className="btn-reject"
//                               onClick={() => handleReview(leave._id, "rejected")}
//                             >
//                               ❌ Reject
//                             </button>
//                           </div>
//                         ) : (
//                           <span>
//                             {leave.status === "approved" ? "✅ Approved" : "❌ Rejected"}
//                           </span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       </section>
      
//       </div>
   
//   );
// }

// export default TeacherDashboard;
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";
import "../teacher.css";

function TeacherDashboard() {
  const navigate = useNavigate();
  const teacher = JSON.parse(localStorage.getItem("user"));
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    if (!teacher) return navigate("/");
    fetchLeaves();
  }, [teacher, navigate]);

  const fetchLeaves = async () => {
    try {
      const res = await API.get("/leave"); // Fetch all leave requests
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch leave requests");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // sidebar is fixed; remove toggle behavior

  // Calculate counts
  const totalLeaves = leaves.length;
  const pendingLeaves = leaves.filter((l) => l.status === "pending").length;
  const approvedLeaves = leaves.filter((l) => l.status === "approved").length;
  const rejectedLeaves = leaves.filter((l) => l.status === "rejected").length;

  return (
    <div className="fade">
      <div className="sidebar">
        <div className="profile">
          <div className="avatar">{(teacher?.name || 'T').charAt(0).toUpperCase()}</div>
          <div className="profile-name">{teacher?.name || teacher?.username}</div>
        </div>
        <Link to="/teacher-dashboard" className="active-link">Dashboard</Link>
        <Link to="/mark-attendance">Mark Attendance</Link>
        <Link to="/add">Add-student</Link>
        <Link to="/students">Students</Link>
        <Link to="/leave-requests">Leave Request</Link>
        <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard">
        <div className="card overview-card">
          <h3>📋 Teacher Overview</h3>
          <p>Total Leaves: <strong>{totalLeaves}</strong></p>
          <p>Pending: <strong>{pendingLeaves}</strong></p>
          <p>Approved: <strong>{approvedLeaves}</strong></p>
          <p>Rejected: <strong>{rejectedLeaves}</strong></p>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3>📝 Recent Leave Requests</h3>
          {leaves.length === 0 ? (
            <p className="muted">No leave requests yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="leave-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.slice(0,8).map((leave) => (
                    <tr key={leave._id}>
                      <td>{leave.student?.name || leave.student?.username}</td>
                      <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                      <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                      <td>{leave.reason}</td>
                      <td style={{textTransform:'capitalize',fontWeight:600}}>{leave.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>⚡ Quick Actions</h3>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <Link to="/mark-attendance" className="btn">Mark Attendance</Link>
            <Link to="/add" className="btn ghost">Add Student</Link>
            <Link to="/leave-requests" className="btn">Review Leaves</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TeacherDashboard;


