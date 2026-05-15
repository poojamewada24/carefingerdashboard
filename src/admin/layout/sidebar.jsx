import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  GraduationCap,
  Package,
  Timer,
  CheckCircle,
  CreditCard,
  Landmark,
  AlertTriangle,
  FileText,
  Lock,
  Settings,
  ClipboardList   // ✅ New icon for Plans
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ isOpen }) {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const menuItems = [
    {
      section: 'Dashboard',
      items: [
        { path: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> }
      ]
    },
    {
      section: 'User Management',
      items: [
        { path: '/admin/patient', label: 'Patients', icon: <Users size={18} /> }
      ]
    },
    {
      section: 'Care Providers',
      items: [
        { path: '/admin/approved-providers', label: 'Approved Providers', icon: <Stethoscope size={18} /> },
        { path: '/admin/provider-onboarding', label: 'Provider Onboarding', icon: <GraduationCap size={18} /> }
      ]
    },
    {
      section: 'Bookings',
      items: [
        { path: '/admin/bookings', label: 'All Bookings', icon: <Package size={18} /> },
        { path: '/admin/live-bookings', label: 'Live Services', icon: <Timer size={18} /> },
        { path: '/admin/completed-bookings', label: 'Completed', icon: <CheckCircle size={18} /> }
      ]
    },
    {
      section: 'Payments',
      items: [
        { path: '/admin/transactions', label: 'Transactions', icon: <CreditCard size={18} /> },
        { path: '/admin/provider-payouts', label: 'Provider Payouts', icon: <Landmark size={18} /> }
      ]
    },
    {
      section: 'Plans',
      items: [
        { path: '/admin/plans', label: 'Plans', icon: <ClipboardList size={18} /> }   // ✅ New Section & Route
      ]
    },
    {
      section: 'Support',
      items: [
        { path: '/admin/complaints', label: 'Complaints', icon: <AlertTriangle size={18} /> }
      ]
    },
    {
      section: 'Settings',
      items: [
        { path: '/admin/terms_condition', label: 'Terms & Conditions', icon: <FileText size={18} /> },
        { path: '/admin/privacy_policy', label: 'Privacy Policy', icon: <Lock size={18} /> },
        { path: '/admin/settings', label: 'Settings', icon: <Settings size={18} /> }
      ]
    }
  ];

  const filteredMenuItems = menuItems
    .map(section => ({
      ...section,
      items: section.items.filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }))
    .filter(section => section.items.length > 0);

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="logo">
          {isOpen && <span className="logo-text">
            {/* <img src="/May_13finger-bg.png" alt="" style={}/> */}

            <img
  src="/May_13finger-bg.png"
  alt=""
  style={{
    width: "45px",
    height: "45px",
    objectFit: "cover",
    marginLeft: "60px",
  }}
/>
            </span>}
        </div>
      </div>

      {isOpen && (
        <div className="search-menu">
          <input
            type="text"
            placeholder="Search Menu"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      )}

      <nav className="sidebar-nav">
        {filteredMenuItems.map((section, idx) => (
          <div key={idx} className="menu-section">
            {isOpen && <div className="section-title">{section.section}</div>}
            <ul>
              {section.items.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={location.pathname === item.path ? 'active' : ''}
                  >
                    <span className="menu-icon">{item.icon}</span>
                    {isOpen && <span className="menu-label">{item.label}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}