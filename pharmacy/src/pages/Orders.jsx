// pages/Orders.jsx
import React, { useState } from 'react';
import { Search, Filter, Clock, Eye, Download, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useInventory } from '../contexts/InventoryContext';
import { useOrders } from '../contexts/OrdersContext';
import OrdersTable from '../components/OrdersTable';

function Orders() {
  const [dateRange, setDateRange] = useState('today');
  const [statusFilter, setStatusFilter] = useState('all');

  const { deductStock, checkStock } = useInventory();
  const { orders, loading, error, processOrder } = useOrders();

  // Calculate statistics from real data
  const totalOrders = orders.length;
  const completedOrders = orders.filter(order => order.status === 'Completed').length;
  const pendingOrders = orders.filter(order => order.status === 'Pending').length;
  const totalRevenue = orders
    .filter(order => order.status === 'Completed')
    .reduce((sum, order) => sum + (order.total || 0), 0);

  // Function to export report
  const handleExportReport = () => {
    alert('Export Report functionality - This would generate and download a report');
  };

  // Function to select dates
  const handleSelectDates = () => {
    alert('Select Dates functionality - This would open a date range picker');
  };

  // Function to handle bulk update
  const handleBulkUpdate = () => {
    alert('Bulk Update functionality - This would open a bulk update modal');
  };

  // Function to print summary
  const handlePrintSummary = () => {
    alert('Print Summary functionality - This would generate and print a summary');
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading orders</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
            <div className="mt-4">
              <button
                onClick={() => window.location.reload()}
                className="bg-red-100 hover:bg-red-200 text-red-800 px-3 py-2 rounded-md text-sm font-medium"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl text-gray-900">Orders Management</h2>
        <button 
          onClick={handleExportReport}
          className="px-4 py-2 bg-blue-500 text-white rounded-md flex items-center gap-1.5 text-sm hover:bg-blue-600"
        >
          <Download size={18} />
          Export Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-sm text-blue-600 mb-1">Total Orders</div>
          <div className="text-2xl font-semibold text-blue-700">{totalOrders}</div>
          <div className="text-xs text-blue-500 mt-1">All time</div>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="text-sm text-green-600 mb-1">Completed</div>
          <div className="text-2xl font-semibold text-green-700">{completedOrders}</div>
          <div className="text-xs text-green-500 mt-1">{totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(1) : 0}% success rate</div>
        </div>
        <div className="p-4 bg-yellow-50 rounded-lg">
          <div className="text-sm text-yellow-600 mb-1">Pending</div>
          <div className="text-2xl font-semibold text-yellow-700">{pendingOrders}</div>
          <div className="text-xs text-yellow-500 mt-1">Need attention</div>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <div className="text-sm text-purple-600 mb-1">Revenue</div>
          <div className="text-2xl font-semibold text-purple-700">{totalRevenue.toFixed(2)} EGP</div>
          <div className="text-xs text-purple-500 mt-1">From completed orders</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by order ID or patient name..."
            className="w-full py-2.5 pl-10 pr-4 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <select 
          className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="custom">Custom Range</option>
        </select>

        <select 
          className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="completed">Completed</option>
          <option value="processing">Processing</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <button 
          onClick={handleSelectDates}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg flex items-center gap-1.5 text-sm hover:bg-gray-100"
        >
          <Calendar size={18} />
          Select Dates
        </button>
      </div>

      {/* Orders Table */}
      <OrdersTable orders={orders} onProcessOrder={processOrder} />

      {/* Quick Actions */}
      <div className="mt-4 flex gap-2 justify-end">
        <button 
          onClick={handleBulkUpdate}
          className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50"
        >
          Bulk Update
        </button>
        <button 
          onClick={handlePrintSummary}
          className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50"
        >
          Print Summary
        </button>
      </div>
    </div>
  );
}

export default Orders;