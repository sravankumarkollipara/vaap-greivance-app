const asyncHandler = require("express-async-handler");
const Grievance = require("../models/Grievance");

// @desc    Aggregate stats for the HR analytics & reporting page
// @route   GET /api/dashboard/stats
// @access  Private/Staff
const getStats = asyncHandler(async (req, res) => {
  const [
    statusBreakdown,
    categoryBreakdown,
    priorityBreakdown,
    monthlyTrend,
    totals,
    avgResolutionAgg,
  ] = await Promise.all([
    Grievance.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Grievance.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    Grievance.aggregate([{ $group: { _id: "$priority", count: { $sum: 1 } } }]),
    Grievance.aggregate([
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]),
    Grievance.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: {
              $cond: [{ $in: ["$status", ["Resolved", "Closed", "Rejected"]] }, 0, 1],
            },
          },
          anonymous: { $sum: { $cond: ["$isAnonymous", 1, 0] } },
        },
      },
    ]),
    Grievance.aggregate([
      { $match: { resolvedAt: { $ne: null } } },
      {
        $project: {
          resolutionDays: {
            $divide: [{ $subtract: ["$resolvedAt", "$createdAt"] }, 1000 * 60 * 60 * 24],
          },
        },
      },
      { $group: { _id: null, avgDays: { $avg: "$resolutionDays" } } },
    ]),
  ]);

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  res.json({
    statusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
    categoryBreakdown: categoryBreakdown.map((c) => ({ category: c._id, count: c.count })),
    priorityBreakdown: priorityBreakdown.map((p) => ({ priority: p._id, count: p.count })),
    monthlyTrend: monthlyTrend.map((m) => ({
      label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      count: m.count,
    })),
    totals: totals[0] || { total: 0, open: 0, anonymous: 0 },
    avgResolutionDays: avgResolutionAgg[0]?.avgDays
      ? Number(avgResolutionAgg[0].avgDays.toFixed(1))
      : null,
  });
});

module.exports = { getStats };
