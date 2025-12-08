//MonthlyStatsLineChart.jsx
import { useDashboard } from "../../context/DashboardContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function MonthlyStatsLineChart() {
  const { loading, error, monthlyStats } = useDashboard();

  if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
  if (error) return <p className="text-danger">{error}</p>;
  if (!monthlyStats) return <p>لا توجد بيانات متاحة.</p>;

  // ✅ تجهيز البيانات للمخطط
  const chartData =
    monthlyStats.labels?.map((label, index) => ({
      month: label,
      devis: monthlyStats.devis[index] || 0,
      factures: monthlyStats.factures[index] || 0,
    })) || [];

  return (
    <div className="col-xl-4 col-md-6">
        <div className="card table-card">
            <div className="card-header">
                    <h3 className="mb-0">الاتجاه الشهري (Devis & Factures) </h3>
                    <div className="card-header-right">
                        <ul className="list-unstyled card-option">
                            <li><i className="ik ik-chevron-left action-toggle"></i></li>
                            <li><i className="ik ik-minus minimize-card"></i></li>
                            <li><i className="ik ik-x close-card"></i></li>
                        </ul>
                    </div>
            </div>
            <div className="card-body" style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line
                    type="monotone"
                    dataKey="devis"
                    stroke="#8884d8"
                    name="Devis"
                    strokeWidth={2}
                    activeDot={{ r: 6 }}
                    />
                    <Line
                    type="monotone"
                    dataKey="factures"
                    stroke="#82ca9d"
                    name="Factures"
                    strokeWidth={2}
                    />
                </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    </div>
  );
}
