//WidgetProjectlists.jsx
import { useDashboard } from "../../context/DashboardContext";

export default function WidgetProjectlists() {
    const { loading, error, prjLists } = useDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!prjLists || !prjLists.data) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="col-md-12">
            <div className="card table-card">
                <div className="card-header">
                    <h3>Liste des projets</h3>
                    <div className="card-header-right">
                        <ul className="list-unstyled card-option">
                            <li><i className="ik ik-chevron-left action-toggle"></i></li>
                            <li><i className="ik ik-minus minimize-card"></i></li>
                            <li><i className="ik ik-x close-card"></i></li>
                        </ul>
                    </div>
                </div>
                <div className="card-block">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Client</th>
                                    <th>Status</th>
                                    <th>Coût Total</th>
                                    <th>Dépenses</th>
                                    <th>Bénéfice</th>
                                    <th>Date Début</th>
                                    <th>Date Fin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {prjLists.data.map((p) => (
                                    <tr key={p.id}>
                                        <td>{p.name}</td>
                                        <td>{p.client}</td>
                                        <td>
                                            <span className={`badge ${p.badge}`}>{p.status}</span>
                                        </td>
                                        <td>{p.total_cost} DH</td>
                                        <td>{p.total_expenses} DH</td>
                                        <td>{p.profit} DH</td>
                                        <td>{p.start_date || '—'}</td>
                                        <td>{p.end_date || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
