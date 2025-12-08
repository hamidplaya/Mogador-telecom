//MonthlyStatsChart.jsx
import { useDashboard } from "../../context/DashboardContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function MonthlyStatsChart() {
  const { loading, error, monthlyStats } = useDashboard();

  if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
  if (error) return <p className="text-danger">{error}</p>;
  if (!monthlyStats) return <p>لا توجد بيانات متاحة.</p>;

  // ✅ تحويل البيانات القادمة من Laravel إلى شكل مناسب لـ Recharts
  const chartData =
    monthlyStats.labels?.map((label, index) => ({
      month: label,
      devis: monthlyStats.devis[index] || 0,
      factures: monthlyStats.factures[index] || 0,
    })) || [];

  if (!chartData.length) return <p>لا توجد بيانات للمخطط.</p>;

  return (
    <div className="col-xl-4 col-md-6">
        <div className="card table-card">
            <div className="card-header">
                <h5 className="mb-0">إحصائيات شهرية (Devis & Factures)</h5>
                <div className="card-header-right">
                    <ul className="list-unstyled card-option">
                        <li><i className="ik ik-chevron-left action-toggle"></i></li>
                        <li><i className="ik ik-minus minimize-card"></i></li>
                        <li><i className="ik ik-x close-card"></i></li>
                    </ul>
                </div>
            </div>
            <div className="card-block pb-0">
            <div className="card-body" style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={chartData}
                    margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="devis" fill="#8884d8" name="Devis" />
                    <Bar dataKey="factures" fill="#82ca9d" name="Factures" />
                </BarChart>
                </ResponsiveContainer>
            </div>
            </div>
        </div>
    </div>
  );
}
