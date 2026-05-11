// components/OrdersTable.jsx
import React from 'react';
import { Eye, Download, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';

function OrdersTable({ orders, onProcessOrder }) {
  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return 'bg-green-100 text-green-600';
      case 'Processing': return 'bg-yellow-100 text-yellow-600';
      case 'Pending': return 'bg-blue-100 text-blue-600';
      case 'Cancelled': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="text-left p-3 text-gray-500 font-medium">Order ID</th>
            <th className="text-left p-3 text-gray-500 font-medium">Date & Time</th>
            <th className="text-left p-3 text-gray-500 font-medium">Patient</th>
            <th className="text-left p-3 text-gray-500 font-medium">Items</th>
            <th className="text-left p-3 text-gray-500 font-medium">Total</th>
            <th className="text-left p-3 text-gray-500 font-medium">Status</th>
            <th className="text-left p-3 text-gray-500 font-medium">Payment</th>
            <th className="text-left p-3 text-gray-500 font-medium">Pharmacist</th>
            <th className="text-left p-3 text-gray-500 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-gray-200 hover:bg-gray-50">
              <td className="p-3 font-medium text-blue-600">{order.id}</td>
              <td className="p-3">
                <div className="text-gray-900">{order.date}</div>
                <div className="text-xs text-gray-500">{order.time}</div>
              </td>
              <td className="p-3 font-medium text-gray-900">{order.patientName || order.patient}</td>
              <td className="p-3 text-gray-600">
                {Array.isArray(order.items)
                  ? order.items.map(i => i.name).join(', ')
                  : `${order.items} items`}
              </td>
              <td className="p-3 font-medium text-gray-900">{(order.total || 0).toFixed(2)} EGP</td>
              <td className="p-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td className="p-3 text-gray-600">{order.paymentMethod || order.payment}</td>
              <td className="p-3 text-gray-600">{order.patientName || order.pharmacist}</td>
              <td className="p-3">
                <div className="flex gap-2">
                  {order.status !== 'Completed' && order.status !== 'Cancelled' && !order.isIncomingPrescription && (
                    <button
                      onClick={() => onProcessOrder && onProcessOrder(order.id)}
                      className="text-green-500 hover:text-green-700"
                      title="Process Order"
                    >
                      Process
                    </button>
                  )}
                  {order.isIncomingPrescription ? (
                    <button className="text-gray-400 cursor-not-allowed" title="Incoming prescription">
                      Incoming
                    </button>
                  ) : (
                    <Link to={`/orders/${order.id}`}>
                      <button className="text-blue-500">View</button>
                    </Link>
                  )}
                  <button className="text-gray-400 hover:text-green-500">
                    <Printer size={16} />
                  </button>
                  <button className="text-gray-400 hover:text-purple-500">
                    <Download size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrdersTable;