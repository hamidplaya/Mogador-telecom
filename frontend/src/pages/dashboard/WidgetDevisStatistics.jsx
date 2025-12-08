//WidgetDevisStatistics.jsx
import { useDashboard } from "../../context/DashboardContext";

export default function WidgetDevisStatistics() {
    const { loading, error, devStats } = useDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!devStats || !devStats.data) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="col-xl-4 col-md-6">
            <div className="card table-card">
                <div className="card-header">
                    <h3>Statistiques des Devis</h3>
                    <div className="card-header-right">
                        <ul className="list-unstyled card-option">
                            <li><i className="ik ik-chevron-left action-toggle"></i></li>
                            <li><i className="ik ik-minus minimize-card"></i></li>
                            <li><i className="ik ik-x close-card"></i></li>
                        </ul>
                    </div>
                </div>

                <div className="card-block pb-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0 without-header">
                            <tbody>
                                {devStats.data.map((item, index) => (
                                    <tr key={index}>
                                        <td><h3>{item.count}</h3></td>
                                        <td><p>{item.label}</p></td>
                                        <td className="text-right">
                                            <label className={`badge badge-${item.badge}`}>
                                                {item.percent}%
                                            </label>
                                        </td>
                                    </tr>
                                ))}
                                <tr className="font-weight-bold">
                                    <td colSpan="2">Total</td>
                                    <td className="text-right">{devStats.total}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
