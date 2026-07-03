import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import AppLayout from "../components/AppLayout";
import api from "../api/axios";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";

export default function TrackGrievance() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/grievances/my")
      .then(({ data }) => setGrievances(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-brand-navy mb-1">Track my grievances</h2>
      <p className="text-gray-500 mb-6">Status and updates for everything you've submitted.</p>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : grievances.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card p-10 text-center text-gray-500">
          <Inbox className="mx-auto mb-3 text-gray-400" size={32} />
          You haven't submitted any grievances yet.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Ticket</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {grievances.map((g) => (
                <tr key={g._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/grievance/${g._id}`}
                      className="font-medium text-brand-orange hover:underline"
                    >
                      {g.ticketId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate">{g.title}</td>
                  <td className="px-4 py-3 text-gray-600">{g.category}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={g.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={g.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(g.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
