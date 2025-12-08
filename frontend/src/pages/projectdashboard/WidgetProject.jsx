
// WidgetProject.jsx

import { useProjectDashboard } from "../../context/ProjectDashboarContext";

function WidgetCard({ title, value, icon, bg, fullWidth = false }) {
    return (
        <div className={`${fullWidth ? "col-lg-12" : "col-lg-3 col-md-6 col-sm-12"}`}>
            <div className={`widget ${bg} text-white`}>
                <div className="widget-body d-flex justify-content-between align-items-center">
                    <div className="state">
                        <h6>{title}</h6>
                        <h2>{value}</h2>
                    </div>
                    {icon && <i className={icon}></i>}
                </div>
            </div>
        </div>
    );
}

export default function WidgetProject() {
    const { loading, error, prjStats } = useProjectDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!prjStats) return <p>لا توجد بيانات متاحة.</p>;

    const stats = [
        { title: "Total Devis", value: prjStats.devis_count, icon: "ik ik-file-text", bg: "bg-success" },
        { title: "Approuvés", value: prjStats.devis_approved, icon: "ik ik-check", bg: "bg-primary" },
        { title: "Rejetés", value: prjStats.devis_rejected, icon: "ik ik-x", bg: "bg-danger" },
        { title: "En attente", value: prjStats.devis_pending, icon: "ik ik-clock", bg: "bg-warning" },
        { title: "Total devis (MAD)", value: prjStats.total_devis_amount.toLocaleString(), bg: "bg-info", fullWidth: false, col: "col-lg-4" },
        { title: "Coût projet (MAD)", value: prjStats.total_project_cost.toLocaleString(), bg: "bg-secondary", col: "col-lg-4" },
        { title: "Dépenses (MAD)", value: prjStats.total_expenses.toLocaleString(), bg: "bg-dark", col: "col-lg-4" },
        { title: "Total Tasks", value: prjStats.total_tasks, bg: "bg-primary" },
        { title: "Bénéfice", value: `${prjStats.profit.toLocaleString()} MAD`, bg: "bg-success", fullWidth: true },
    ];

    return (
        <div className="row clearfix">
            {stats.map((s, idx) => (
                <div
                    key={idx}
                    className={s.col || (s.fullWidth ? "col-lg-12 col-md-12 col-sm-12" : "col-lg-3 col-md-6 col-sm-12")}
                >
                    <div className={`widget ${s.bg} text-white`}>
                        <div className="widget-body d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>{s.title}</h6>
                                <h2>{s.value}</h2>
                            </div>
                            {s.icon && <i className={s.icon}></i>}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
