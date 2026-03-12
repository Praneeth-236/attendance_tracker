// src/components/StudentLeaveUpdates.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

function StudentLeave() {
  const [leaves, setLeaves] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) return navigate("/");
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await API.get("/leave");
      // Filter only this student's leaves
      const studentLeaves = res.data.filter(
        (leave) => leave.student._id === user._id
      );
      setLeaves(studentLeaves);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch leave updates");
    }
  };

  return (
    <div className="fade">
      <div className="sidebar">
        {(() => {
          const displayUser = JSON.parse(localStorage.getItem("user")) || {};
          const name = displayUser.name || displayUser.username || 'User';
          return (
            <div className="profile">
              <div className="avatar">{(name||'U').charAt(0).toUpperCase()}</div>
              <div className="profile-name">{name}</div>
            </div>
          );
        })()}
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/leave">Apply Leave</Link>
        <Link to="/leaveu" className="active-link">Leave Updates</Link>
        <Link to="/bunk">Bunk calculator</Link>
        <a onClick={() => { localStorage.clear(); navigate('/'); }} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard">
        <div className="card" style={{ gridColumn: "span 2" }}>
          <h3>📝 Leave Requests</h3>
          {leaves.length === 0 ? (
            <p>No leave requests submitted yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="leave-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave._id}>
                      <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                      <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                      <td>{leave.reason}</td>
                      <td
                        style={{
                          color:
                            leave.status === "approved"
                              ? "#28a745"
                              : leave.status === "rejected"
                              ? "#dc3545"
                              : "#ff9800",
                          fontWeight: 600,
                          textTransform: "capitalize",
                        }}
                      >
                        {leave.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default StudentLeave;

