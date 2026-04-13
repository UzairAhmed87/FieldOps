const Job = require('../models/Job');
const User = require('../models/User');

exports.getAnalytics = async (req, res) => {
  try {
    const [jobs, technicianCount, clientCount] = await Promise.all([
      Job.find().populate('category', 'name'),
      User.countDocuments({ role: 'technician' }),
      User.countDocuments({ role: 'client' }),
    ]);

    // Status breakdown
    const statusCounts = { pending: 0, assigned: 0, 'in-progress': 0, completed: 0, cancelled: 0 };
    jobs.forEach(j => { if (statusCounts[j.status] !== undefined) statusCounts[j.status]++; });

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Jobs per category
    const catMap = {};
    jobs.forEach(j => {
      const name = j.category?.name || 'Uncategorized';
      catMap[name] = (catMap[name] || 0) + 1;
    });
    const categoryData = Object.entries(catMap).map(([name, count]) => ({ name, count }));

    // Jobs per month (last 6 months)
    const now = new Date();
    const monthlyMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyMap[key] = 0;
    }
    jobs.forEach(j => {
      const d = new Date(j.createdAt);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (monthlyMap[key] !== undefined) monthlyMap[key]++;
    });
    const monthlyData = Object.entries(monthlyMap).map(([month, count]) => ({ month, count }));

    // Completion rate
    const completionRate = jobs.length
      ? Math.round((statusCounts.completed / jobs.length) * 100)
      : 0;

    res.json({
      totals: {
        jobs: jobs.length,
        technicians: technicianCount,
        clients: clientCount,
        completionRate,
      },
      statusData,
      categoryData,
      monthlyData,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
