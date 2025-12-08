//ProjectStatusChart.jsx
import { useDashboard } from "../../context/DashboardContext";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#0088FE"];

export default function ProjectStatusChart() {
  const { loading, error, projectChart } = useDashboard();

  if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
  if (error) return <p className="text-danger">{error}</p>;
  if (!projectChart) return <p>لا توجد بيانات متاحة.</p>;

  // ✅ تحويل البيانات القادمة من Laravel إلى شكل مناسب لـ Recharts
  const chartData =
    projectChart.labels && projectChart.values
      ? projectChart.labels.map((label, index) => ({
          name: label,
          value: projectChart.values[index],
        }))
      : [];

  if (!chartData.length) return <p>لا توجد بيانات للمخطط.</p>;

  return (
    <div className="col-xl-4 col-md-6">
        <div className="card table-card">

        <div className="card-header">
                <h3 className="mb-0">État des projets </h3>
                <div className="card-header-right">
                    <ul className="list-unstyled card-option">
                        <li><i className="ik ik-chevron-left action-toggle"></i></li>
                        <li><i className="ik ik-minus minimize-card"></i></li>
                        <li><i className="ik ik-x close-card"></i></li>
                    </ul>
                </div>
            </div>
      <div className="card-body" style={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      </div>
    </div>
  );
}
