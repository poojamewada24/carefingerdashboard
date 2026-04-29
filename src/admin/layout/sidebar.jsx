import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar({ isOpen }) {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const menuItems = [
    {
      section: 'Dashboard',
      items: [
        {
          path: '/admin/dashboard',
          label: 'Dashboard',
          icon: '📊'
        }
      ]
    },
    {
      section: 'User Management',
      items: [
        {
          path: '/admin/patient',
          label: 'Patients',
          icon: '👤'
        }
      ]
    },
    {
      section: 'Care Providers',
      items: [
        {
          path: '/admin/providers',
          label: 'Providers',
          icon: '🧑‍⚕️'
        },
        {
          path: '/admin/provider-verification',
          label: 'Verification',
          icon: '✅'
        },

        // 🔥 NEW (IMPORTANT AS PER DOC)
        {
          path: '/admin/provider-training',
          label: 'Training',
          icon: '🎓'
        },
        {
          path: '/admin/provider-quiz',
          label: 'Quiz',
          icon: '📝'
        }
      ]
    },
    {
      section: 'Bookings',
      items: [
        {
          path: '/admin/bookings',
          label: 'All Bookings',
          icon: '📦'
        },
        {
          path: '/admin/live-bookings',
          label: 'Live Services',
          icon: '⏳'
        },
        {
          path: '/admin/completed-bookings',
          label: 'Completed',
          icon: '✔️'
        }
      ]
    },
    {
      section: 'Payments',
      items: [
        {
          path: '/admin/transactions',
          label: 'Transactions',
          icon: '💳'
        },
        {
          path: '/admin/provider-payouts',
          label: 'Provider Payouts',
          icon: '🏦'
        }
      ]
    },
    {
      section: 'Support',
      items: [
        {
          path: '/admin/complaints',
          label: 'Complaints',
          icon: '⚠️'
        }
      ]
    },
    {
      section: 'Settings',
      items: [
        {
          path: '/admin/terms_condition',
          label: 'Terms & Conditions',
          icon: '📄'
        },
        {
          path: '/admin/privacy_policy',
          label: 'Privacy Policy',
          icon: '🔐'
        }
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
          {isOpen && <span className="logo-text">CareFinger Admin</span>}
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