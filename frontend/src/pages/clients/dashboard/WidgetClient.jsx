// WidgetClient.jsx
import { useClientDashboard } from "../../../context/ClientDashboarContext";

export default function WidgetClient() {
    const { loading, error, cltStats } = useClientDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!cltStats) return <p>لا توجد بيانات متاحة.</p>;

    const widgets = [
        { label: "Projects", value: cltStats.projects_count, bg: "bg-primary", icon: "ik ik-box" },
        { label: "Devis", value: cltStats.devis_count, bg: "bg-success", icon: "ik ik-file-text" },
        { label: "Approuvé", value: cltStats.devis_approved, bg: "bg-warning", icon: "ik ik-check" },
        { label: "Rejeté", value: cltStats.devis_rejected, bg: "bg-danger", icon: "ik ik-x" },
        { label: "Coût total du projet", value: cltStats.total_project_cost.toLocaleString() + " MAD", bg: "bg-info", icon: "ik ik-briefcase" },
        { label: "Montant total du devis", value: cltStats.total_devis_amount.toLocaleString() + " MAD", bg: "bg-secondary", icon: "ik ik-dollar-sign" },
        { label: "Montant total payé", value: cltStats.total_payments.toLocaleString() + " MAD", bg: "bg-dark", icon: "ik ik-credit-card" },
    ];

    return (
        <div className="row clearfix">
            {widgets.map((w, index) => (
                <div key={index} className="col-lg-3 col-md-6 col-sm-12 mb-3">
                    <div className={`widget ${w.bg}`}>
                        <div className="widget-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <div className="state">
                                    <h6>{w.label}</h6>
                                    <h2>{w.value}</h2>
                                </div>
                                <div className="icon">
                                    <i className={w.icon}></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
