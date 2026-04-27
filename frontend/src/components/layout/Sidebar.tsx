import { useNavigate, useLocation } from "react-router-dom";
import { Users, UserPlus, Upload, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { path: "/", label: "All Customers", icon: Users },
  { path: "/customer/new", label: "New Customer", icon: UserPlus },
  { path: "/bulk-import", label: "Bulk Import", icon: Upload },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[90] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="flex items-center justify-between lg:block mb-6 lg:mb-0">
          <div className="sidebar-logo">
            <h2>⬡ CustManager</h2>
            <span>Management System</span>
          </div>
          <button className="lg:hidden p-2 text-gray-400" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              className={`nav-item ${location.pathname === path ? "active" : ""}`}
              onClick={() => handleNav(path)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div
          style={{
            padding: "16px",
            borderTop: "1px solid var(--border)",
            marginTop: "auto",
          }}
        >
          <div className="text-xs text-muted">
            Developed by Nishmika Ekanayaka{" "}
          </div>
          <div
            style={{ fontSize: "11px", color: "var(--text-dim)", marginTop: 2 }}
          >
            React · Spring Boot · Java 8 · MariaDB
          </div>
        </div>
      </aside>
    </>
  );
}
