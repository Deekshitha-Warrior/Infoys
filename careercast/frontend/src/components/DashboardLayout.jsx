import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";
import CareerHelper from "./CareerHelper";
import "../workspace.css";
import "../standard.css";
export default function DashboardLayout({ title, children }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="cc-workspace standard-workspace">
      <Sidebar />
      <div className="workspace-body">
        <TopNav title={title} />
        <main className="workspace-main">{children}</main>
        <footer className="workspace-footer">
          Built around your potential.
          <span>CareerCast · Career Intelligence Platform</span>
        </footer>
      </div>
      <CareerHelper />
    </div>
  );
}
