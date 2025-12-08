//WidgetProjectStatistics.jsx
import { useDashboard } from "../../context/DashboardContext";

export default function WidgetProjectStatistics() {
    const { loading, error, prjStats } = useDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!prjStats) return <p>لا توجد بيانات متاحة.</p>;

    const rows = [
        { label: "Draft (مسودات)", data: prjStats.draft, badge: "badge-warning" },
        { label: "En cours (قيد التنفيذ)", data: prjStats.in_progress, badge: "badge-success" },
        { label: "Complétés  (منتهية)", data: prjStats.completed, badge: "badge-primary" },
        { label: "Annulés (ملغاة)", data: prjStats.canceled, badge: "badge-danger" },
    ];

    return (
        <div className="col-xl-4 col-md-6">
            <div className="card table-card shadow-sm">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">📊 Statistiques du projet</h5>
                    <div className="card-header-right">
                        <ul className="list-unstyled card-option mb-0">
                            <li><i className="bi bi-chevron-left action-toggle"></i></li>
                            <li><i className="bi bi-dash-lg minimize-card"></i></li>
                            <li><i className="bi bi-x-lg close-card"></i></li>
                        </ul>
                    </div>
                </div>
                <div className="card-body pb-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <tbody>
                                {rows.map((r, index) => (
                                    <tr key={index}>
                                        <td><h5>{r.data.count}</h5></td>
                                        <td><p className="mb-0">{r.label}</p></td>
                                        <td className="text-end">
                                            <span className={`badge ${r.badge}`}>{r.data.percent}%</span>
                                        </td>
                                    </tr>
                                ))}
                                <tr className="font-weight-bold">
                                    <td colSpan="2">Total</td>
                                    <td className="text-right"> {prjStats.total} </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
