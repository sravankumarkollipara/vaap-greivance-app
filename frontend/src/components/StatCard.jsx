import React from "react";

export default function StatCard({ label, value, icon: Icon, accent = "navy" }) {
  const accentClasses = {
    navy: "text-brand-navy bg-brand-navy/5",
    orange: "text-brand-orange bg-brand-orange/10",
    green: "text-emerald-600 bg-emerald-50",
    red: "text-red-600 bg-red-50",
  };

  return (
    <div className="bg-white rounded-xl shadow-card p-5 flex items-center gap-4">
      {Icon && (
        <div className={`p-3 rounded-lg ${accentClasses[accent] || accentClasses.navy}`}>
          <Icon size={22} />
        </div>
      )}
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}
