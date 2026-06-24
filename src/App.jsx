import { useState, useEffect, useRef, useCallback } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ─── CONSTANTS ──────────────────────────────────────────────────────────────
const CATEGORIES = {
  income: ["Salary","Freelance","Business","Investment","Gift","Other Income"],
  expense: ["Food","Transport","Shopping","Entertainment","Health","Education","Utilities","Rent","Other"],
  savings: ["Emergency Fund","Investment","Retirement","Travel Fund","Other Savings"],
};

const PALETTE = {
  indigo: "#6366F1", teal: "#14B8A6", rose: "#F43F5E",
  amber: "#F59E0B", violet: "#8B5CF6", cyan: "#06B6D4",
  green: "#10B981", orange: "#F97316",
};

const PIE_COLORS = ["#6366F1","#14B8A6","#F43F5E","#F59E0B","#8B5CF6","#06B6D4","#10B981","#F97316","#EC4899"];

const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ─── HELPERS ────────────────────────────────────────────────────────────────
const fmtINR = (n) => `₹${Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
const today = () => new Date().toISOString().split("T")[0];
const genId = () => Math.random().toString(36).slice(2, 10);

function getWeekRange() {
  const now = new Date();
  const day = now.getDay() || 7;
  const mon = new Date(now); mon.setDate(now.getDate() - day + 1);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  return [mon, sun];
}

function inWeek(dateStr) {
  const d = new Date(dateStr);
  const [mon, sun] = getWeekRange();
  return d >= mon && d <= sun;
}

function inMonth(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function inToday(dateStr) {
  return dateStr === today();
}

// ─── STYLES ─────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0A0F1E;
    --bg2: #0F1629;
    --surface: rgba(255,255,255,0.04);
    --surface2: rgba(255,255,255,0.08);
    --border: rgba(255,255,255,0.08);
    --text: #F1F5F9;
    --muted: #94A3B8;
    --indigo: #6366F1;
    --teal: #14B8A6;
    --rose: #F43F5E;
    --amber: #F59E0B;
    --green: #10B981;
    --violet: #8B5CF6;
  }

  .light {
    --bg: #F0F4FF;
    --bg2: #E8EEFF;
    --surface: rgba(255,255,255,0.7);
    --surface2: rgba(255,255,255,0.9);
    --border: rgba(99,102,241,0.15);
    --text: #0F172A;
    --muted: #64748B;
  }

  html, body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); overflow-x: hidden; }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.4); border-radius: 99px; }

  /* AURORA BACKGROUND */
  .aurora-bg {
    position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none;
  }
  .aurora-bg::before, .aurora-bg::after {
    content: ''; position: absolute; border-radius: 50%;
    filter: blur(80px); opacity: 0.12;
    animation: aurora 12s ease-in-out infinite alternate;
  }
  .aurora-bg::before {
    width: 600px; height: 600px; top: -200px; left: -100px;
    background: radial-gradient(circle, #6366F1, #8B5CF6);
  }
  .aurora-bg::after {
    width: 500px; height: 500px; bottom: -100px; right: -100px;
    background: radial-gradient(circle, #14B8A6, #06B6D4);
    animation-delay: -6s;
  }
  @keyframes aurora {
    from { transform: scale(1) translate(0,0); }
    to { transform: scale(1.3) translate(60px, 40px); }
  }

  /* LAYOUT */
  .app { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; }

  /* NAVBAR */
  .navbar {
    position: sticky; top: 0; z-index: 100;
    background: rgba(10,15,30,0.85); backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    padding: 0 24px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    transition: background 0.3s;
  }
  .light .navbar { background: rgba(240,244,255,0.85); }
  .navbar-brand { display: flex; align-items: center; gap: 10px; }
  .navbar-logo {
    width: 36px; height: 36px; border-radius: 10px;
    background: linear-gradient(135deg, var(--indigo), var(--teal));
    display: grid; place-items: center; font-size: 18px;
  }
  .navbar-title { font-family: 'Sora', sans-serif; font-weight: 700; font-size: 18px; letter-spacing: -0.3px; }
  .navbar-actions { display: flex; align-items: center; gap: 12px; }
  .icon-btn {
    width: 38px; height: 38px; border-radius: 10px;
    background: var(--surface2); border: 1px solid var(--border);
    cursor: pointer; display: grid; place-items: center; font-size: 16px;
    color: var(--text); transition: all 0.2s;
  }
  .icon-btn:hover { background: var(--indigo); border-color: var(--indigo); transform: scale(1.05); }
  .avatar {
    width: 38px; height: 38px; border-radius: 10px;
    background: linear-gradient(135deg, var(--violet), var(--indigo));
    display: grid; place-items: center; font-size: 14px; font-weight: 700;
    cursor: pointer; border: 2px solid var(--indigo);
  }

  /* MAIN */
  .main { flex: 1; max-width: 1400px; margin: 0 auto; width: 100%; padding: 24px 20px 100px; }

  /* HERO */
  .hero {
    background: linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(20,184,166,0.1) 50%, rgba(139,92,246,0.1) 100%);
    border: 1px solid rgba(99,102,241,0.2);
    border-radius: 24px; padding: 40px 36px;
    backdrop-filter: blur(20px);
    margin-bottom: 28px; position: relative; overflow: hidden;
    animation: fadeIn 0.8s ease;
  }
  .hero::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse at 80% 50%, rgba(99,102,241,0.08) 0%, transparent 60%);
  }
  .hero-greeting {
    font-size: 14px; font-weight: 500; color: var(--teal);
    letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px;
  }
  .hero-name {
    font-family: 'Sora', sans-serif; font-size: clamp(28px, 4vw, 44px);
    font-weight: 800; line-height: 1.1; margin-bottom: 8px;
    background: linear-gradient(135deg, #F1F5F9, var(--indigo), var(--teal));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .light .hero-name { background: linear-gradient(135deg, #0F172A, var(--indigo), var(--teal)); -webkit-background-clip: text; background-clip: text; }
  .hero-sub { color: var(--muted); font-size: 15px; max-width: 500px; }
  .hero-badges { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
  .hero-badge {
    padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 600;
    border: 1px solid; display: flex; align-items: center; gap: 6px;
  }
  .badge-green { color: var(--green); border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.08); }
  .badge-indigo { color: var(--indigo); border-color: rgba(99,102,241,0.3); background: rgba(99,102,241,0.08); }
  .badge-teal { color: var(--teal); border-color: rgba(20,184,166,0.3); background: rgba(20,184,166,0.08); }
  .hero-stat {
    position: absolute; right: 40px; top: 50%; transform: translateY(-50%);
    text-align: right; display: none;
  }
  @media (min-width: 768px) { .hero-stat { display: block; } }
  .hero-stat-val { font-family: 'Sora', sans-serif; font-size: 42px; font-weight: 800; color: var(--indigo); }
  .hero-stat-label { color: var(--muted); font-size: 13px; margin-top: 4px; }

  /* SECTION TITLE */
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .section-title {
    font-family: 'Sora', sans-serif; font-size: 17px; font-weight: 700;
    display: flex; align-items: center; gap: 8px;
  }
  .section-pill {
    padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 600;
    background: rgba(99,102,241,0.15); color: var(--indigo); border: 1px solid rgba(99,102,241,0.2);
  }

  /* GRID */
  .grid-4 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); margin-bottom: 24px; }
  .grid-3 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); margin-bottom: 24px; }
  .grid-2 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); margin-bottom: 24px; }

  /* GLASS CARD */
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 20px; padding: 22px; backdrop-filter: blur(20px);
    transition: all 0.25s; animation: fadeIn 0.5s ease;
  }
  .card:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(0,0,0,0.3); border-color: rgba(99,102,241,0.2); }
  .light .card { background: rgba(255,255,255,0.7); box-shadow: 0 2px 12px rgba(99,102,241,0.06); }
  .light .card:hover { box-shadow: 0 16px 40px rgba(99,102,241,0.12); }

  /* SUMMARY CARDS */
  .summ-card { position: relative; overflow: hidden; }
  .summ-card-glow {
    position: absolute; width: 80px; height: 80px; border-radius: 50%;
    right: -20px; top: -20px; opacity: 0.15; filter: blur(20px);
  }
  .summ-icon {
    width: 44px; height: 44px; border-radius: 12px; display: grid;
    place-items: center; font-size: 20px; margin-bottom: 12px;
  }
  .summ-label { font-size: 12px; color: var(--muted); font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
  .summ-val { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .summ-change { font-size: 11px; color: var(--muted); margin-top: 4px; }

  /* FORM */
  .form-card { padding: 28px; }
  .form-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-label { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
  .form-input, .form-select, .form-textarea {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 10px; padding: 10px 14px; color: var(--text); font-size: 14px;
    font-family: 'Inter', sans-serif; outline: none; transition: border-color 0.2s;
    width: 100%;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus {
    border-color: var(--indigo); box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
  }
  .form-select option { background: #1E2A3A; }
  .light .form-input, .light .form-select, .light .form-textarea {
    background: white; border-color: rgba(99,102,241,0.2); color: #0F172A;
  }
  .light .form-select option { background: white; color: #0F172A; }
  .form-textarea { resize: vertical; min-height: 70px; }
  .btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }

  /* BUTTONS */
  .btn {
    padding: 10px 20px; border-radius: 10px; font-size: 14px; font-weight: 600;
    border: none; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 6px;
    font-family: 'Inter', sans-serif;
  }
  .btn:hover { transform: translateY(-1px); }
  .btn:active { transform: translateY(0); }
  .btn-primary { background: linear-gradient(135deg, var(--indigo), var(--violet)); color: white; box-shadow: 0 4px 14px rgba(99,102,241,0.3); }
  .btn-secondary { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .btn-danger { background: rgba(244,63,94,0.15); color: var(--rose); border: 1px solid rgba(244,63,94,0.2); }
  .btn-sm { padding: 6px 12px; font-size: 12px; border-radius: 8px; }
  .btn-icon { width: 32px; height: 32px; padding: 0; justify-content: center; border-radius: 8px; }

  /* TYPE TABS */
  .type-tabs { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
  .type-tab {
    padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 600;
    cursor: pointer; border: 1px solid var(--border); background: var(--surface);
    color: var(--muted); transition: all 0.2s;
  }
  .type-tab.active-income { background: rgba(16,185,129,0.15); color: var(--green); border-color: rgba(16,185,129,0.3); }
  .type-tab.active-expense { background: rgba(244,63,94,0.15); color: var(--rose); border-color: rgba(244,63,94,0.3); }
  .type-tab.active-savings { background: rgba(99,102,241,0.15); color: var(--indigo); border-color: rgba(99,102,241,0.3); }

  /* BUDGET CARDS */
  .budget-card { padding: 24px; }
  .budget-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .budget-icon { width: 48px; height: 48px; border-radius: 14px; display: grid; place-items: center; font-size: 22px; }
  .budget-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700; margin-bottom: 2px; }
  .budget-sub { font-size: 12px; color: var(--muted); }
  .budget-input-row { display: flex; gap: 8px; margin-bottom: 16px; }
  .budget-input-row .form-input { flex: 1; }
  .progress-wrap { margin-top: 14px; }
  .progress-bar-bg { height: 8px; background: var(--surface2); border-radius: 99px; overflow: hidden; margin: 8px 0; }
  .progress-bar-fill { height: 100%; border-radius: 99px; transition: width 0.5s ease, background 0.3s; }
  .progress-info { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
  .progress-pct { font-weight: 700; font-size: 14px; }
  .status-safe { color: var(--green); }
  .status-warn { color: var(--amber); }
  .status-danger { color: var(--rose); }
  .status-exceeded { color: #FF2D55; animation: blink 0.8s infinite; }
  @keyframes blink { 0%,100%{ opacity:1; } 50%{ opacity:0.4; } }

  /* TRANSACTION LIST */
  .tx-list { display: flex; flex-direction: column; gap: 10px; }
  .tx-item {
    display: flex; align-items: center; gap: 14px; padding: 14px 18px;
    background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
    transition: all 0.2s; animation: slideIn 0.3s ease;
  }
  .tx-item:hover { background: var(--surface2); transform: translateX(3px); }
  .tx-emoji { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
  .tx-info { flex: 1; min-width: 0; }
  .tx-title { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tx-meta { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .tx-amount { font-family: 'Sora', sans-serif; font-weight: 700; font-size: 16px; white-space: nowrap; margin-right: 10px; }
  .tx-actions { display: flex; gap: 6px; }
  .tx-income { color: var(--green); }
  .tx-expense { color: var(--rose); }
  .tx-savings { color: var(--indigo); }

  /* FILTER BAR */
  .filter-bar {
    display: flex; gap: 10px; flex-wrap: wrap; align-items: center;
    padding: 16px 20px; background: var(--surface); border: 1px solid var(--border);
    border-radius: 16px; margin-bottom: 16px;
  }
  .search-wrap { position: relative; flex: 1; min-width: 180px; }
  .search-wrap input { padding-left: 36px; }
  .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 14px; }
  .filter-select { min-width: 130px; }

  /* CHARTS */
  .chart-card { padding: 24px; }
  .chart-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; margin-bottom: 6px; }
  .chart-sub { font-size: 12px; color: var(--muted); margin-bottom: 20px; }

  /* TOAST */
  .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; width: 320px; }
  .toast {
    padding: 14px 18px; border-radius: 14px; font-size: 13px; font-weight: 500;
    display: flex; align-items: flex-start; gap: 10px;
    backdrop-filter: blur(20px); border: 1px solid;
    animation: toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1);
    box-shadow: 0 8px 30px rgba(0,0,0,0.3);
  }
  @keyframes toastIn { from { transform: translateX(120%); opacity:0; } to { transform: translateX(0); opacity:1; } }
  .toast.fade-out { animation: toastOut 0.3s ease forwards; }
  @keyframes toastOut { to { transform: translateX(120%); opacity:0; } }
  .toast-success { background: rgba(16,185,129,0.15); border-color: rgba(16,185,129,0.3); color: var(--green); }
  .toast-error { background: rgba(244,63,94,0.15); border-color: rgba(244,63,94,0.3); color: var(--rose); }
  .toast-warn { background: rgba(245,158,11,0.15); border-color: rgba(245,158,11,0.3); color: var(--amber); }
  .toast-info { background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.3); color: var(--indigo); }
  .toast-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
  .toast-close { margin-left: auto; cursor: pointer; opacity: 0.6; flex-shrink: 0; font-size: 16px; }

  /* ALERT CARD */
  .alert-card {
    padding: 14px 18px; border-radius: 14px; margin-bottom: 12px;
    display: flex; align-items: flex-start; gap: 12px;
    border: 1px solid; animation: fadeIn 0.4s ease;
  }
  .alert-exceeded { background: rgba(244,63,94,0.1); border-color: rgba(244,63,94,0.3); border-left: 4px solid var(--rose); }
  .alert-title { font-weight: 700; font-size: 14px; color: var(--rose); }
  .alert-body { font-size: 13px; color: var(--muted); margin-top: 2px; }

  /* MODAL */
  .modal-overlay {
    position: fixed; inset: 0; z-index: 500;
    background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center; padding: 20px;
    animation: fadeIn 0.2s ease;
  }
  .modal {
    background: #0F1629; border: 1px solid var(--border);
    border-radius: 24px; padding: 32px; width: 100%; max-width: 540px;
    max-height: 90vh; overflow-y: auto; animation: modalIn 0.3s cubic-bezier(0.34,1.2,0.64,1);
  }
  .light .modal { background: #F8FAFF; }
  @keyframes modalIn { from { transform: scale(0.9); opacity:0; } to { transform:scale(1); opacity:1; } }
  .modal-title { font-family:'Sora',sans-serif; font-size:20px; font-weight:700; margin-bottom:20px; }

  /* TABS */
  .nav-tabs { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 6px; margin-bottom: 24px; flex-wrap: wrap; }
  .nav-tab {
    flex: 1; min-width: 80px; padding: 10px 14px; border-radius: 10px; font-size: 13px; font-weight: 600;
    cursor: pointer; text-align: center; color: var(--muted); transition: all 0.2s;
    border: none; background: transparent; font-family: 'Inter',sans-serif;
  }
  .nav-tab:hover { color: var(--text); background: var(--surface2); }
  .nav-tab.active { background: var(--indigo); color: white; box-shadow: 0 4px 12px rgba(99,102,241,0.3); }

  /* FOOTER */
  .footer {
    text-align: center; padding: 20px; color: var(--muted); font-size: 13px;
    border-top: 1px solid var(--border); margin-top: 40px;
  }
  .footer span { color: var(--rose); }

  /* ANIMATIONS */
  @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn { from { opacity:0; transform:translateX(-10px); } to { opacity:1; transform:translateX(0); } }

  /* EMPTY STATE */
  .empty-state { text-align: center; padding: 60px 20px; color: var(--muted); }
  .empty-state-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
  .empty-state p { font-size: 14px; }

  /* EXPORT */
  .export-btn { background: rgba(20,184,166,0.15); color: var(--teal); border: 1px solid rgba(20,184,166,0.3); }
  .export-btn:hover { background: rgba(20,184,166,0.25); }

  /* MOBILE NAV */
  .mobile-nav {
    display: none; position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
    background: rgba(10,15,30,0.95); backdrop-filter: blur(20px);
    border-top: 1px solid var(--border); padding: 8px 16px;
    justify-content: space-around; align-items: center;
  }
  .light .mobile-nav { background: rgba(240,244,255,0.95); }
  .mob-nav-item { display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; padding: 6px 12px; border-radius: 10px; transition: all 0.2s; color: var(--muted); font-size: 10px; }
  .mob-nav-item.active { color: var(--indigo); background: rgba(99,102,241,0.1); }
  .mob-nav-icon { font-size: 20px; }

  @media (max-width: 640px) {
    .mobile-nav { display: flex; }
    .nav-tabs { display: none; }
    .main { padding: 16px 12px 90px; }
    .hero { padding: 28px 20px; }
    .grid-4, .grid-3, .grid-2 { grid-template-columns: 1fr; }
    .form-grid { grid-template-columns: 1fr; }
  }

  @media (min-width: 641px) and (max-width: 1024px) {
    .grid-4 { grid-template-columns: repeat(2, 1fr); }
    .grid-3 { grid-template-columns: repeat(2, 1fr); }
  }

  /* CUSTOM TOOLTIP */
  .recharts-tooltip-wrapper .recharts-default-tooltip {
    background: #1E293B !important; border: 1px solid rgba(99,102,241,0.3) !important;
    border-radius: 10px !important; font-size: 13px !important;
  }
`;

// ─── COMPONENTS ─────────────────────────────────────────────────────────────

function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} ${t.fading ? "fade-out" : ""}`}>
          <span className="toast-icon">{t.icon}</span>
          <div style={{ flex: 1 }}>
            {t.title && <div style={{ fontWeight: 700, marginBottom: 2 }}>{t.title}</div>}
            <div>{t.message}</div>
          </div>
          <span className="toast-close" onClick={() => removeToast(t.id)}>×</span>
        </div>
      ))}
    </div>
  );
}

function SummaryCard({ icon, label, value, color, bg, change }) {
  return (
    <div className="card summ-card">
      <div className="summ-card-glow" style={{ background: color }} />
      <div className="summ-icon" style={{ background: `${bg}` }}>{icon}</div>
      <div className="summ-label">{label}</div>
      <div className="summ-val" style={{ color }}>{value}</div>
      {change && <div className="summ-change">{change}</div>}
    </div>
  );
}

function ProgressBar({ pct }) {
  const clamped = Math.min(pct, 100);
  const color = pct > 100 ? "#FF2D55" : pct > 90 ? "#F43F5E" : pct > 70 ? "#F59E0B" : "#10B981";
  return (
    <div className="progress-bar-bg">
      <div className="progress-bar-fill" style={{ width: `${clamped}%`, background: `linear-gradient(90deg, ${color}99, ${color})` }} />
    </div>
  );
}

function BudgetCard({ title, icon, color, bg, budgetKey, expenses, showToast }) {
  const [saved, setSaved] = useState(() => {
    const s = localStorage.getItem(`budget_${budgetKey}`);
    return s ? parseFloat(s) : 0;
  });
  const [input, setInput] = useState(saved || "");
  const [editing, setEditing] = useState(!saved);

  const spent = expenses;
  const pct = saved > 0 ? (spent / saved) * 100 : 0;
  const remaining = saved - spent;
  const statusLabel = pct > 100 ? "🚨 Exceeded" : pct > 90 ? "🔴 Danger" : pct > 70 ? "🟠 Warning" : "🟢 Safe";
  const statusClass = pct > 100 ? "status-exceeded" : pct > 90 ? "status-danger" : pct > 70 ? "status-warn" : "status-safe";

  const handleSave = () => {
    const v = parseFloat(input);
    if (!v || v <= 0) { showToast("error", "⚠️", "Invalid amount", "Enter a valid budget amount."); return; }
    setSaved(v);
    localStorage.setItem(`budget_${budgetKey}`, v);
    setEditing(false);
    showToast("success", "✅", "Budget saved!", `${title} set to ${fmtINR(v)}`);
  };

  const handleReset = () => {
    setSaved(0); setInput(""); setEditing(true);
    localStorage.removeItem(`budget_${budgetKey}`);
    showToast("info", "🔄", "Budget reset", `${title} has been cleared.`);
  };

  return (
    <div className="card budget-card">
      <div className="budget-header">
        <div>
          <div className="budget-title">{title}</div>
          <div className="budget-sub">{saved > 0 ? `Budget: ${fmtINR(saved)}` : "No budget set"}</div>
        </div>
        <div className="budget-icon" style={{ background: bg }}>{icon}</div>
      </div>

      {(editing || !saved) ? (
        <div className="budget-input-row">
          <input
            className="form-input" type="number" placeholder="Enter amount ₹"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSave()}
          />
          <button className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
        </div>
      ) : (
        <div className="btn-row" style={{ marginTop: 0, marginBottom: 14 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
          <button className="btn btn-danger btn-sm" onClick={handleReset}>🔄 Reset</button>
        </div>
      )}

      {saved > 0 && (
        <div className="progress-wrap">
          <div className="progress-info">
            <span style={{ fontSize: 13 }}>Spent: <strong>{fmtINR(spent)}</strong></span>
            <span className={`progress-pct ${statusClass}`}>{pct.toFixed(1)}%</span>
          </div>
          <ProgressBar pct={pct} />
          <div className="progress-info">
            <span className={statusClass} style={{ fontWeight: 600 }}>{statusLabel}</span>
            <span style={{ fontSize: 12 }}>Remaining: <strong style={{ color: remaining >= 0 ? "var(--green)" : "var(--rose)" }}>{fmtINR(remaining)}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [transactions, setTransactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("txns") || "[]"); } catch { return []; }
  });
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null); // {mode: "add"|"edit", tx: obj}
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [alerts, setAlerts] = useState([]);

  // Persist
  useEffect(() => { localStorage.setItem("txns", JSON.stringify(transactions)); }, [transactions]);

  // Toast system
  const showToast = useCallback((type, icon, title, message) => {
    const id = genId();
    setToasts(p => [...p, { id, type, icon, title, message }]);
    setTimeout(() => setToasts(p => p.map(t => t.id === id ? { ...t, fading: true } : t)), 3200);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3600);
  }, []);

  const removeToast = (id) => setToasts(p => p.filter(t => t.id !== id));

  // Computed aggregates
  const todayTx = transactions.filter(t => inToday(t.date));
  const weekTx = transactions.filter(t => inWeek(t.date));
  const monthTx = transactions.filter(t => inMonth(t.date));

  const totalIncome = transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const totalSavings = transactions.filter(t => t.type === "savings").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense - totalSavings;

  const dailyExp = todayTx.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const weeklyExp = weekTx.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const monthlyExp = monthTx.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  // Budget alerts
  useEffect(() => {
    const newAlerts = [];
    const budgets = [
      { key: "daily", label: "Daily", exp: dailyExp },
      { key: "weekly", label: "Weekly", exp: weeklyExp },
      { key: "monthly", label: "Monthly", exp: monthlyExp },
    ];
    budgets.forEach(b => {
      const saved = parseFloat(localStorage.getItem(`budget_${b.key}`) || "0");
      if (saved > 0 && b.exp > saved) {
        newAlerts.push({ key: b.key, label: b.label, exp: b.exp, budget: saved, excess: b.exp - saved });
      }
    });
    setAlerts(newAlerts);
  }, [dailyExp, weeklyExp, monthlyExp]);

  // ── CHART DATA ──────────────────────────────────────────────────────────
  const pieData = (() => {
    const cats = {};
    transactions.filter(t => t.type === "expense").forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  })();

  const barData = (() => {
    const months = {};
    transactions.forEach(t => {
      const m = MONTHS[new Date(t.date).getMonth()];
      if (!months[m]) months[m] = { month: m, Income: 0, Expense: 0, Savings: 0 };
      if (t.type === "income") months[m].Income += t.amount;
      if (t.type === "expense") months[m].Expense += t.amount;
      if (t.type === "savings") months[m].Savings += t.amount;
    });
    return Object.values(months).slice(-6);
  })();

  const lineData = barData;

  const weeklyData = (() => {
    const [mon] = getWeekRange();
    return DAYS.map((d, i) => {
      const date = new Date(mon); date.setDate(mon.getDate() + i);
      const ds = date.toISOString().split("T")[0];
      const dayTxs = transactions.filter(t => t.date === ds);
      return {
        day: d,
        Income: dayTxs.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0),
        Expense: dayTxs.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0),
        Savings: dayTxs.filter(t => t.type === "savings").reduce((a, t) => a + t.amount, 0),
      };
    });
  })();

  // ── FILTER & SORT ───────────────────────────────────────────────────────
  const filtered = transactions
    .filter(t => filterType === "all" || t.type === filterType)
    .filter(t => filterCat === "all" || t.category === filterCat)
    .filter(t => !filterDate || t.date === filterDate)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.date) - new Date(a.date);
      if (sortBy === "oldest") return new Date(a.date) - new Date(b.date);
      if (sortBy === "highest") return b.amount - a.amount;
      return a.amount - b.amount;
    });

  // ── TRANSACTION CRUD ────────────────────────────────────────────────────
  const addTx = (tx) => {
    setTransactions(p => [{ ...tx, id: genId() }, ...p]);
    showToast("success", "✅", "Transaction added", `${tx.title} — ${fmtINR(tx.amount)}`);
    setModal(null);
  };

  const editTx = (tx) => {
    setTransactions(p => p.map(t => t.id === tx.id ? tx : t));
    showToast("info", "✏️", "Transaction updated", `${tx.title} saved.`);
    setModal(null);
  };

  const deleteTx = (id) => {
    const tx = transactions.find(t => t.id === id);
    setTransactions(p => p.filter(t => t.id !== id));
    showToast("error", "🗑️", "Transaction deleted", tx?.title || "Item removed.");
  };

  const resetAll = () => {
    setTransactions([]);
    showToast("info", "🔄", "All data cleared", "Transactions reset.");
  };

  // ── CSV EXPORT ──────────────────────────────────────────────────────────
  const exportCSV = () => {
    const cols = ["Title","Amount","Type","Category","Date","Notes"];
    const rows = transactions.map(t => [t.title, t.amount, t.type, t.category, t.date, t.notes || ""].join(","));
    const csv = [cols.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "expenses.csv"; a.click();
    showToast("success", "📥", "Export complete", "expenses.csv downloaded.");
  };

  const TABS = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "transactions", icon: "💳", label: "Transactions" },
    { id: "budget", icon: "🎯", label: "Budget" },
    { id: "analytics", icon: "📈", label: "Analytics" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className={`app ${dark ? "" : "light"}`}>
        <div className="aurora-bg" />

        {/* NAVBAR */}
        <nav className="navbar">
          <div className="navbar-brand">
            <div className="navbar-logo">💎</div>
            <span className="navbar-title">Tracker</span>
          </div>
          <div className="navbar-actions">
            <button className="icon-btn" onClick={exportCSV} title="Export CSV">📥</button>
            <button className="icon-btn" onClick={() => setDark(d => !d)} title="Toggle theme">{dark ? "☀️" : "🌙"}</button>
            <div className="avatar">SS</div>
          </div>
        </nav>

        {/* TOAST */}
        <Toast toasts={toasts} removeToast={removeToast} />

        {/* MODAL */}
        {modal && <TxModal modal={modal} onSave={modal.mode === "add" ? addTx : editTx} onClose={() => setModal(null)} />}

        <main className="main">
          {/* HERO */}
          <div className="hero">
            <div className="hero-greeting">👋 Welcome back</div>
            <div className="hero-name">I am Sahana Samrin</div>
            <p className="hero-sub">Welcome to my Daily Expense Analytics Dashboard — track, manage and optimize your finances.</p>
            <div className="hero-badges">
              <span className="hero-badge badge-green">💰 Balance: {fmtINR(balance)}</span>
              <span className="hero-badge badge-indigo">📊 {transactions.length} Transactions</span>
              <span className="hero-badge badge-teal">📅 {new Date().toLocaleDateString("en-IN", { weekday:"long", month:"short", day:"numeric" })}</span>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-val">{fmtINR(totalIncome)}</div>
              <div className="hero-stat-label">Total Income Tracked</div>
            </div>
          </div>

          {/* ALERTS */}
          {alerts.map(a => (
            <div key={a.key} className="alert-card alert-exceeded">
              <span style={{ fontSize: 22 }}>🚨</span>
              <div>
                <div className="alert-title">⚠️ {a.label} Budget Exceeded!</div>
                <div className="alert-body">You exceeded your {a.label.toLowerCase()} budget by <strong>{fmtINR(a.excess)}</strong>. Spent: {fmtINR(a.exp)} / Budget: {fmtINR(a.budget)}</div>
              </div>
            </div>
          ))}

          {/* DESKTOP TABS */}
          <div className="nav-tabs">
            {TABS.map(t => (
              <button key={t.id} className={`nav-tab ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          {activeTab === "dashboard" && <DashboardTab
            balance={balance} totalIncome={totalIncome} totalExpense={totalExpense} totalSavings={totalSavings}
            dailyExp={dailyExp} weeklyExp={weeklyExp} monthlyExp={monthlyExp}
            onAdd={() => setModal({ mode: "add", tx: null })}
            onExport={exportCSV} onReset={resetAll}
            pieData={pieData} barData={barData}
          />}
          {activeTab === "transactions" && <TransactionsTab
            transactions={filtered} filterType={filterType} setFilterType={setFilterType}
            filterCat={filterCat} setFilterCat={setFilterCat}
            filterDate={filterDate} setFilterDate={setFilterDate}
            search={search} setSearch={setSearch}
            sortBy={sortBy} setSortBy={setSortBy}
            onAdd={() => setModal({ mode: "add", tx: null })}
            onEdit={(tx) => setModal({ mode: "edit", tx })}
            onDelete={deleteTx}
          />}
          {activeTab === "budget" && <BudgetTab dailyExp={dailyExp} weeklyExp={weeklyExp} monthlyExp={monthlyExp} showToast={showToast} />}
          {activeTab === "analytics" && <AnalyticsTab pieData={pieData} barData={barData} lineData={lineData} weeklyData={weeklyData} />}
        </main>

        {/* FOOTER */}
        <footer className="footer">
          Made with <span>♥</span> by Sahana Samrin · Tracker Dashboard © 2025 · All data stored locally
        </footer>

        {/* MOBILE NAV */}
        <nav className="mobile-nav">
          {TABS.map(t => (
            <div key={t.id} className={`mob-nav-item ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
              <span className="mob-nav-icon">{t.icon}</span>
              <span>{t.label}</span>
            </div>
          ))}
        </nav>
      </div>
    </>
  );
}

// ─── DASHBOARD TAB ───────────────────────────────────────────────────────────
function DashboardTab({ balance, totalIncome, totalExpense, totalSavings, dailyExp, weeklyExp, monthlyExp, onAdd, onExport, onReset, pieData, barData }) {
  const dailyBudget = parseFloat(localStorage.getItem("budget_daily") || "0");
  const weeklyBudget = parseFloat(localStorage.getItem("budget_weekly") || "0");
  const monthlyBudget = parseFloat(localStorage.getItem("budget_monthly") || "0");

  const summCards = [
    { icon: "💰", label: "Total Balance", value: fmtINR(balance), color: balance >= 0 ? "#10B981" : "#F43F5E", bg: "rgba(16,185,129,0.15)" },
    { icon: "📈", label: "Total Income", value: fmtINR(totalIncome), color: "#10B981", bg: "rgba(16,185,129,0.12)" },
    { icon: "📉", label: "Total Expense", value: fmtINR(totalExpense), color: "#F43F5E", bg: "rgba(244,63,94,0.12)" },
    { icon: "🏦", label: "Total Savings", value: fmtINR(totalSavings), color: "#6366F1", bg: "rgba(99,102,241,0.12)" },
    { icon: "🎯", label: "Daily Spent", value: fmtINR(dailyExp), color: "#F59E0B", bg: "rgba(245,158,11,0.12)", change: dailyBudget > 0 ? `${((dailyExp/dailyBudget)*100).toFixed(1)}% of budget` : "No budget set" },
    { icon: "📆", label: "Weekly Spent", value: fmtINR(weeklyExp), color: "#06B6D4", bg: "rgba(6,182,212,0.12)", change: weeklyBudget > 0 ? `${((weeklyExp/weeklyBudget)*100).toFixed(1)}% of budget` : "No budget set" },
    { icon: "🗓️", label: "Monthly Spent", value: fmtINR(monthlyExp), color: "#8B5CF6", bg: "rgba(139,92,246,0.12)", change: monthlyBudget > 0 ? `${((monthlyExp/monthlyBudget)*100).toFixed(1)}% of budget` : "No budget set" },
  ];

  return (
    <>
      <div className="section-header">
        <div className="section-title">📊 Overview <span className="section-pill">Live</span></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={onExport}>📥 Export</button>
          <button className="btn btn-primary btn-sm" onClick={onAdd}>+ Add Transaction</button>
        </div>
      </div>
      <div className="grid-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
        {summCards.map((c, i) => <SummaryCard key={i} {...c} />)}
      </div>

      {/* Mini charts */}
      <div className="grid-2">
        <div className="card chart-card">
          <div className="chart-title">Expense by Category</div>
          <div className="chart-sub">All-time distribution</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => fmtINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><div className="empty-state-icon">🥧</div><p>No expense data yet</p></div>}
        </div>
        <div className="card chart-card">
          <div className="chart-title">Monthly Overview</div>
          <div className="chart-sub">Income · Expense · Savings</div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "#1E293B", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 10 }} />
                <Legend />
                <Bar dataKey="Income" fill="#10B981" radius={[4,4,0,0]} />
                <Bar dataKey="Expense" fill="#F43F5E" radius={[4,4,0,0]} />
                <Bar dataKey="Savings" fill="#6366F1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><div className="empty-state-icon">📊</div><p>Add transactions to see chart</p></div>}
        </div>
      </div>
    </>
  );
}

// ─── TRANSACTIONS TAB ────────────────────────────────────────────────────────
function TransactionsTab({ transactions, filterType, setFilterType, filterCat, setFilterCat, filterDate, setFilterDate, search, setSearch, sortBy, setSortBy, onAdd, onEdit, onDelete }) {
  const allCats = ["all", ...Object.values(CATEGORIES).flat()];
  return (
    <>
      <div className="section-header">
        <div className="section-title">💳 Transactions <span className="section-pill">{transactions.length}</span></div>
        <button className="btn btn-primary btn-sm" onClick={onAdd}>+ Add</button>
      </div>

      {/* FILTER BAR */}
      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">💰 Income</option>
          <option value="expense">💸 Expense</option>
          <option value="savings">🏦 Savings</option>
        </select>
        <select className="form-select filter-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {allCats.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input className="form-input" type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ maxWidth: 160 }} />
        <select className="form-select filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="newest">⬇ Newest</option>
          <option value="oldest">⬆ Oldest</option>
          <option value="highest">💰 Highest</option>
          <option value="lowest">🔻 Lowest</option>
        </select>
      </div>

      {transactions.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-state-icon">💳</div><p>No transactions found. Add one to get started!</p></div></div>
      ) : (
        <div className="tx-list">
          {transactions.map(tx => <TxItem key={tx.id} tx={tx} onEdit={onEdit} onDelete={onDelete} />)}
        </div>
      )}
    </>
  );
}

const TX_ICONS = { income: "💰", expense: "💸", savings: "🏦" };
const TX_BG = { income: "rgba(16,185,129,0.15)", expense: "rgba(244,63,94,0.15)", savings: "rgba(99,102,241,0.15)" };

function TxItem({ tx, onEdit, onDelete }) {
  return (
    <div className="tx-item">
      <div className="tx-emoji" style={{ background: TX_BG[tx.type] }}>{TX_ICONS[tx.type]}</div>
      <div className="tx-info">
        <div className="tx-title">{tx.title}</div>
        <div className="tx-meta">{tx.category} · {new Date(tx.date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}{tx.notes && ` · ${tx.notes}`}</div>
      </div>
      <div className={`tx-amount tx-${tx.type}`}>{tx.type === "expense" ? "-" : "+"}{fmtINR(tx.amount)}</div>
      <div className="tx-actions">
        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => onEdit(tx)}>✏️</button>
        <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(tx.id)}>🗑️</button>
      </div>
    </div>
  );
}

// ─── BUDGET TAB ──────────────────────────────────────────────────────────────
function BudgetTab({ dailyExp, weeklyExp, monthlyExp, showToast }) {
  return (
    <>
      <div className="section-header">
        <div className="section-title">🎯 Budget Management</div>
      </div>
      <div className="grid-3">
        <BudgetCard title="Daily Budget" icon="📅" color="#F59E0B" bg="rgba(245,158,11,0.15)" budgetKey="daily" expenses={dailyExp} showToast={showToast} />
        <BudgetCard title="Weekly Budget" icon="📆" color="#06B6D4" bg="rgba(6,182,212,0.15)" budgetKey="weekly" expenses={weeklyExp} showToast={showToast} />
        <BudgetCard title="Monthly Budget" icon="🗓️" color="#8B5CF6" bg="rgba(139,92,246,0.15)" budgetKey="monthly" expenses={monthlyExp} showToast={showToast} />
      </div>
      <div className="card" style={{ padding: "20px 24px" }}>
        <div className="section-title" style={{ marginBottom: 12 }}>📋 Budget Status Guide</div>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {[["🟢","0–70%","Safe","#10B981"],["🟠","71–90%","Warning","#F59E0B"],["🔴","91–100%","Danger","#F43F5E"],["🚨","100%+","Exceeded","#FF2D55"]].map(([ic,range,lbl,col]) => (
            <div key={lbl} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 20 }}>{ic}</span>
              <div>
                <div style={{ fontWeight: 700, color: col, fontSize: 13 }}>{lbl}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{range}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── ANALYTICS TAB ───────────────────────────────────────────────────────────
function AnalyticsTab({ pieData, barData, lineData, weeklyData }) {
  const noData = <div className="empty-state"><div className="empty-state-icon">📈</div><p>Add transactions to generate charts</p></div>;
  return (
    <>
      <div className="section-header"><div className="section-title">📈 Analytics</div></div>
      <div className="grid-2">
        <div className="card chart-card">
          <div className="chart-title">Expense Distribution</div>
          <div className="chart-sub">Pie chart by category</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "#1E293B", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 10 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : noData}
        </div>
        <div className="card chart-card">
          <div className="chart-title">Monthly Bar Chart</div>
          <div className="chart-sub">Income vs Expense vs Savings</div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "#1E293B", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 10 }} />
                <Legend />
                <Bar dataKey="Income" fill="#10B981" radius={[4,4,0,0]} />
                <Bar dataKey="Expense" fill="#F43F5E" radius={[4,4,0,0]} />
                <Bar dataKey="Savings" fill="#6366F1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : noData}
        </div>
        <div className="card chart-card">
          <div className="chart-title">Trend Line Chart</div>
          <div className="chart-sub">Monthly income, expense & savings over time</div>
          {lineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "#1E293B", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 10 }} />
                <Legend />
                <Line type="monotone" dataKey="Income" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Expense" stroke="#F43F5E" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Savings" stroke="#6366F1" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : noData}
        </div>
        <div className="card chart-card">
          <div className="chart-title">Weekly Chart</div>
          <div className="chart-sub">Mon → Sun this week</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: "#94A3B8", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
              <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "#1E293B", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 10 }} />
              <Legend />
              <Bar dataKey="Income" fill="#10B981" radius={[3,3,0,0]} />
              <Bar dataKey="Expense" fill="#F43F5E" radius={[3,3,0,0]} />
              <Bar dataKey="Savings" fill="#6366F1" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

// ─── TRANSACTION MODAL ───────────────────────────────────────────────────────
function TxModal({ modal, onSave, onClose }) {
  const init = modal.tx || { title: "", amount: "", type: "expense", category: "", date: today(), notes: "" };
  const [form, setForm] = useState(init);

  const cats = CATEGORIES[form.type] || [];
  useEffect(() => { if (!cats.includes(form.category)) setForm(f => ({ ...f, category: cats[0] || "" })); }, [form.type]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.title.trim()) { alert("Title required"); return; }
    if (!form.amount || parseFloat(form.amount) <= 0) { alert("Valid amount required"); return; }
    if (!form.category) { alert("Category required"); return; }
    onSave({ ...form, amount: parseFloat(form.amount) });
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{modal.mode === "add" ? "➕ Add Transaction" : "✏️ Edit Transaction"}</div>

        <div className="type-tabs">
          {["income","expense","savings"].map(t => (
            <div key={t} className={`type-tab ${form.type === t ? `active-${t}` : ""}`} onClick={() => set("type", t)}>
              {t === "income" ? "💰" : t === "expense" ? "💸" : "🏦"} {t.charAt(0).toUpperCase()+t.slice(1)}
            </div>
          ))}
        </div>

        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: "1/-1" }}>
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="e.g. Monthly salary, Groceries..." value={form.title} onChange={e => set("title", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Amount (₹) *</label>
            <input className="form-input" type="number" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select className="form-select" value={form.category} onChange={e => set("category", e.target.value)}>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set("date", e.target.value)} />
          </div>
          <div className="form-group" style={{ gridColumn: "1/-1" }}>
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" placeholder="Optional notes..." value={form.notes} onChange={e => set("notes", e.target.value)} />
          </div>
        </div>

        <div className="btn-row">
          <button className="btn btn-primary" onClick={handleSubmit}>{modal.mode === "add" ? "Add Transaction" : "Save Changes"}</button>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}