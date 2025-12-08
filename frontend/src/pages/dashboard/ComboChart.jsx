//ComboChart.jsx
import { useDashboard } from "../../context/DashboardContext";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function ComboChart() {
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
    <div className="card shadow-sm mt-4">
      <div className="card-header bg-primary text-white">
        <h5 className="mb-0">📈 مقارنة شهرية بين Devis و Factures</h5>
      </div>
      <div className="card-body" style={{ height: 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            {/* Bar chart for Devis */}
            <Bar dataKey="devis" barSize={40} fill="#8884d8" name="Devis" />
            {/* Line chart for Factures */}
            <Line
              type="monotone"
              dataKey="factures"
              stroke="#82ca9d"
              strokeWidth={3}
              activeDot={{ r: 6 }}
              name="Factures"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
