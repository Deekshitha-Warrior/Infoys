import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  LayoutDashboard,
  Compass,
  ChartNoAxesCombined,
  Route,
  FileText,
  UserRound,
  FlaskConical,
  Settings2,
  CircleHelp,
  LogOut,
  ArrowUpRight,
  ClipboardCheck,
  MessagesSquare,
  Award,
  BriefcaseBusiness,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
const items = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/careers", "Career Intelligence", Compass],
  ["/skills", "Skill Analysis", ChartNoAxesCombined],
  ["/learning", "Learning Path", Route],
  ["/resume", "Resume Analyzer", FileText],
  ["/profile", "My Profile", UserRound],
  ["/models", "Model Evaluation", FlaskConical],
  ["/assessments", "Assessments", ClipboardCheck],
  ["/interview", "Mock Interview", MessagesSquare],
  ["/certificates", "Certificates", Award],
  ["/opportunities", "Opportunities", BriefcaseBusiness],
  ["/progress", "My Progress", ChartNoAxesCombined],
  ["/notifications", "Notifications", Bell],
];
export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside className="cc-sidebar">
      <NavLink to="/dashboard" className="cc-brand">
        <span className="brand-icon">
          <BrainCircuit size={27} />
        </span>
        <span>
          Career<b>Cast</b>
          <small>YOUR NEXT CHAPTER</small>
        </span>
      </NavLink>
      <p className="nav-caption">
        YOUR WORKSPACE <span>01 — 13</span>
      </p>
      <nav aria-label="Main navigation">
        {items.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `side-link ${isActive ? "selected" : ""}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-guide">
        <span>✦</span>
        <h3>
          Big dreams
          <br />
          need a clear plan.
        </h3>
        <p>Let’s build yours.</p>
        <NavLink to="/learning" aria-label="Explore your learning path">
          Explore your path <ArrowUpRight size={15} />
        </NavLink>
      </div>
      <nav className="sidebar-bottom">
        <NavLink to="/settings" className="side-link">
          <Settings2 size={18} />
          Settings
        </NavLink>
        <NavLink to="/help" className="side-link">
          <CircleHelp size={18} />
          Help & support
        </NavLink>
        <button
          className="side-link"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut size={18} />
          Sign out
        </button>
      </nav>
      <div className="sidebar-version">
        <i />
        Intelligence for your next chapter
      </div>
    </aside>
  );
}
