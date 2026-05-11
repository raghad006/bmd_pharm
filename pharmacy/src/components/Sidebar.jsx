// components/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  AlertCircle, 
  Truck, 
  PlusCircle,
  Pill,
  Settings,
    Building2,
    ClipboardList
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/clinics', icon: Building2, label: 'Clinics' },
    { path: '/pharmacist', icon: ClipboardList, label: 'Pharmacist View' },
    { path: '/inventory', icon: Package, label: 'Inventory' },
    { path: '/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/suppliers', icon: Truck, label: 'Suppliers' },
    { path: '/inventory/add', icon: PlusCircle, label: 'Add Medicine' },
  ];

  const bottomNavItems = [
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-56 z-50 bg-gradient-to-b from-blue-900 to-blue-800 border-r border-blue-700 shadow-xl">
      {/* Logo Area */}
      <div className="h-20 flex items-center px-4 border-b border-blue-700">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-400 to-blue-500 flex items-center justify-center shadow-lg">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-lg text-white">PharmaCare</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="h-[calc(100vh-5rem)] flex flex-col justify-between py-6">
        <div className="space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all
                ${isActive 
                  ? 'bg-blue-700 text-white shadow-lg' 
                  : 'text-blue-200 hover:bg-blue-700/50 hover:text-white'
                }
              `}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Bottom Navigation */}
        <div className="space-y-1 px-3">
          {bottomNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all
                ${isActive 
                  ? 'bg-blue-700 text-white' 
                  : 'text-blue-200 hover:bg-blue-700/50 hover:text-white'
                }
              `}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Bottom Decoration */}
      <div className="absolute bottom-4 left-0 right-0 px-4">
        <div className="text-xs text-blue-400 text-center">
          v1.0.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;