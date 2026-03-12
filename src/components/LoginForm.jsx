
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

function LoginForm() {
  const [role, setRole] = useState("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // send role to server and also validate returned role
      const res = await API.post("/auth/login", { username, password, role });
      const { user, token } = res.data;

      // ensure server returned a role and it matches the selected role
      if (user?.role && user.role !== role) {
        alert(`Logged-in account role is \"${user.role}\" but you selected \"${role}\". Please select the correct role.`);
        setLoading(false);
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.role);
      localStorage.setItem("token", token);

      if (user.role === "student") navigate("/dashboard");
      else if (user.role === "teacher") navigate("/teacher-dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // keep inputs dark when browser autofills or user pastes saved values
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    const els = [usernameRef.current, passwordRef.current].filter(Boolean);
    if (els.length === 0) return;

    const themeText = getComputedStyle(document.documentElement).getPropertyValue('--text') || '#e6eef8';
    const bg = 'rgba(255,255,255,0.02)';

    const apply = (el) => {
      try {
        el.style.background = bg;
        el.style.color = themeText.trim();
        el.style.boxShadow = 'none';
      } catch (e) {}
    };

    // attach handlers to keep style on paste/input/change
    const onInput = (e) => apply(e.target);
    els.forEach((el) => {
      apply(el);
      el.addEventListener('input', onInput);
      el.addEventListener('change', onInput);
      el.addEventListener('paste', (ev) => { setTimeout(() => apply(el), 50); });
    });

    // short polling to catch autofill shortly after load
    let cancelled = false;
    const start = Date.now();
    const poll = () => {
      if (cancelled) return;
      els.forEach((el) => { if (el.value) apply(el); });
      if (Date.now() - start < 2000) requestAnimationFrame(poll);
    };
    poll();

    return () => {
      cancelled = true;
      els.forEach((el) => {
        el.removeEventListener('input', onInput);
        el.removeEventListener('change', onInput);
      });
    };
  }, []);

  return (
    <section className="login-page">
      <div className="login-left">
        <div className="login-hero">
          <h1>Welcome Back</h1>
          <p className="muted">Sign in to access your attendance, leave requests and schedules.</p>
        </div>
      </div>

      <div className="login-card">
        <div className="login-box">
            <div className="login-heading" aria-hidden>
              <span className="login-logo" aria-hidden>
                {/* simple attendance SVG icon */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="4" width="18" height="16" rx="2" stroke="url(#g)" strokeWidth="1.2" fill="rgba(255,255,255,0.02)" />
                  <path d="M7 10h5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
                  <path d="M7 14h3" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
                  <defs>
                    <linearGradient id="g" x1="0" x2="1">
                      <stop offset="0" stopColor="#4F8CFF" />
                      <stop offset="1" stopColor="#1F6FE8" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <span className="login-heading-main">Attendance Tracker</span>
            </div>

          <form onSubmit={handleLogin} aria-label="login form">
          <label htmlFor="role">Role</label>
          <select id="role" value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>

          <label htmlFor="username">Username</label>
          <input id="username" placeholder="Enter username or ID" value={username} onChange={e => setUsername(e.target.value)} />

          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} />

          <div style={{display:'flex',gap:10,alignItems:'center',marginTop:14}}>
            <button className="btn" type="submit" disabled={loading}>{loading? 'Logging in...' : 'Log in'}</button>
          </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default LoginForm;


