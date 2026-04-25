// components/Header.jsx
import React, { useState, useRef, useEffect } from "react";
import { Bell, Search, LogOut, User, Settings, HelpCircle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const Header = () => {
  const [showMenu, setShowMenu] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [userRole, setUserRole] = useState("");
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const firstName = localStorage.getItem("user_first_name") || "Raghad";
    const lastName = localStorage.getItem("user_last_name") || "Almaghraby";
    const role = (localStorage.getItem("user_role") || "pharmacist").toLowerCase();

    let prefix = "";
    let roleDisplay = "";

    switch (role) {
      case "doctor":
        prefix = "Dr.";
        roleDisplay = "Doctor";
        break;
      case "nurse":
        prefix = "Nrs.";
        roleDisplay = "Nurse";
        break;
      case "admin":
        prefix = "Admin";
        roleDisplay = "Administrator";
        break;
      case "pharmacist":
        prefix = "Ph.";
        roleDisplay = "Pharmacist";
        break;
      default:
        roleDisplay = role;
    }

    setDisplayName(`${prefix} ${firstName} ${lastName}`.trim());
    setUserRole(roleDisplay);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowMenu(false);
    localStorage.clear();
    navigate("/login");
  };

  const handleSettings = () => {
    setShowMenu(false);
    navigate("/settings");
  };

  const getPageTitle = () => {
    switch(location.pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/inventory':
        return 'Inventory Management';
      case '/inventory/add':
        return 'Add New Medicine';
      case '/orders':
        return 'Orders Management';
      case '/alerts':
        return 'Expiry Alerts';
      case '/suppliers':
        return 'Suppliers';
      default:
        if(location.pathname.startsWith('/orders/')) {
          return 'Order Details';
        }
        return 'Dashboard';
    }
  };

  return (
    <header
      className="fixed top-0 left-56 right-0 h-20 z-40 bg-gradient-to-r from-blue-800 to-blue-900 shadow-lg border-b border-blue-700
        flex items-center justify-between px-6"
    >
      {/* Left Section */}
      <div>
        <h1 className="text-xl font-semibold text-white">{getPageTitle()}</h1>
        <p className="text-sm text-blue-200">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-300" />
          <input
            type="text"
            placeholder="Search medicines, orders, patients..."
            className="w-full py-2 pl-10 pr-4 bg-blue-700/30 border border-blue-600 rounded-lg text-sm text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors group">
          <Bell className="w-5 h-5 text-blue-200" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-400 rounded-full"></span>
          <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-blue-800 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 border border-blue-700">
            Notifications
            <div className="absolute bottom-full right-3 -mb-1 w-2 h-2 bg-blue-800 transform rotate-45 border-t border-l border-blue-700"></div>
          </div>
        </button>

        {/* User Profile */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu((prev) => !prev)}
            className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-blue-500 flex items-center justify-center shadow-lg">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-white">{displayName}</p>
              <p className="text-xs text-blue-300">{userRole}</p>
            </div>
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-gradient-to-b from-blue-800 to-blue-900 rounded-xl shadow-2xl border border-blue-700 overflow-hidden z-50">
              {/* User Info */}
              <div className="p-4 border-b border-blue-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-500 flex items-center justify-center shadow-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{displayName}</p>
                    <p className="text-xs text-blue-300">{userRole}</p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <button
                  onClick={handleSettings}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-blue-200 hover:bg-blue-700 transition-colors"
                >
                  <Settings className="w-4 h-4 text-blue-300" />
                  Settings
                </button>
                <button
                  onClick={() => console.log("Help clicked")}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-blue-200 hover:bg-blue-700 transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-blue-300" />
                  Help & Support
                </button>
              </div>

              {/* Logout */}
              <div className="border-t border-blue-700">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-300 hover:bg-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red-300" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;