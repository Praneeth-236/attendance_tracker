import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

function LeaveForm() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!user?._id) return alert("Please log in again");

      await API.post("/leave", {
        studentId: user._id,
        fromDate: from,
        toDate: to,
        reason,
      });

      alert("Leave submitted!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to submit leave");
    }
  };

  return (
    <>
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
        <Link to="/leave" className="active-link">Apply Leave</Link>
        <Link to="/leaveu">Leave Updates</Link>
        <Link to="/bunk">Bunk Calculator</Link>
        <a onClick={() => { localStorage.clear(); navigate('/'); }} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="form-section">
        <form onSubmit={handleSubmit}>
          <label>From Date:</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            required
          />

          <label>To Date:</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            required
          />

          <label>Reason:</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for leave"
            required
          ></textarea>

          <button type="submit">Submit Leave</button>
        </form>
      </section>
    </>
  );
}

export default LeaveForm;
