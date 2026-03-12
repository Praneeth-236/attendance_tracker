import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

function BunkCalculator() {
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) return;
    fetchAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/attendance/student/${user._id}`);
      const map = {};
      (res.data || []).forEach((rec) => {
        const s = rec.subject || "Unknown";
        if (!map[s]) map[s] = { present: 0, total: 0 };
        map[s].total += 1;
        if (String(rec.status).toLowerCase().startsWith("p")) map[s].present += 1;
      });

      const computed = {};
      Object.entries(map).forEach(([sub, data]) => {
        const p = data.present;
        const t = data.total;
        const percent = t === 0 ? 0 : Math.round((p / t) * 100);
        // Solve p/(t+x) >= 0.75 -> x <= (4p - 3t)/3
        const raw = Math.floor((4 * p - 3 * t) / 3);
        const maxBunks = raw > 0 ? raw : 0;
        computed[sub] = { present: p, total: t, percent, maxBunks };
      });

      setSummary(computed);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch attendance data");
    } finally {
      setLoading(false);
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
        <Link to="/leaveu">Leave Updates</Link>
        <Link to="/bunk" className="active-link">Bunk Calculator</Link>
        <a onClick={() => { localStorage.clear(); window.location.href = '/'; }} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard">
        <div style={{ width: "90%", maxWidth: 900 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3>📈 How many classes can I bunk?</h3>
            <button className="btn" onClick={fetchAttendance} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {Object.keys(summary).length === 0 ? (
            <div className="card">
              <p className="muted">No attendance records yet.</p>
            </div>
          ) : (
            <div className="dashboard-grid">
              {Object.entries(summary).map(([sub, data]) => (
                <div key={sub} className="subject-card card">
                  <h4>{sub}</h4>
                  <div className="subject-stats">
                    <div>
                      <small>Total</small>
                      <div>{data.total}</div>
                    </div>
                    <div>
                      <small>Present</small>
                      <div>{data.present}</div>
                    </div>
                    <div>
                      <small>Percent</small>
                      <div>{data.percent}%</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    {data.maxBunks > 0 ? (
                      <div style={{ color: "#155724", fontWeight: 700 }}>
                        ✅ You can bunk <span style={{ fontSize: 18 }}>{data.maxBunks}</span> more class(es) and remain ≥75%.
                      </div>
                    ) : (
                      <div style={{ color: "#721c24", fontWeight: 700 }}>
                        ⚠️ No more bunks allowed to stay ≥75%.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default BunkCalculator;