import React from "react";

const EmployeeStats = ({ employees = [] }) => {
  const total = employees.length;

  const active = employees.filter((e) => e.status === "active").length;
  const inactive = employees.filter((e) => e.status === "inactive").length;
  const probation = employees.filter((e) => e.status === "probation").length;

  return (
    <div className="bg-white rounded-2xl shadow-corporate border border-gray-100 p-4 mb-4">
      <h2 className="text-sm font-semibold text-gray-800 mb-3">
        Employee Overview
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div className="p-3 rounded-xl bg-blue-50">
          <p className="text-gray-500">Total</p>
          <p className="text-lg font-bold text-blue-700">{total}</p>
        </div>

        <div className="p-3 rounded-xl bg-green-50">
          <p className="text-gray-500">Active</p>
          <p className="text-lg font-bold text-green-700">{active}</p>
        </div>

        <div className="p-3 rounded-xl bg-yellow-50">
          <p className="text-gray-500">Probation</p>
          <p className="text-lg font-bold text-yellow-700">{probation}</p>
        </div>

        <div className="p-3 rounded-xl bg-red-50">
          <p className="text-gray-500">Inactive</p>
          <p className="text-lg font-bold text-red-700">{inactive}</p>
        </div>
      </div>
    </div>
  );
};

export default EmployeeStats;
