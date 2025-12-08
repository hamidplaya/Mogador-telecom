//WidgetDashboard.jsx
import { useDashboard } from "../../context/DashboardContext";

export default function WidgetDashboard() {
    const { loading, error, dashStats } = useDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!dashStats) return <p>لا توجد بيانات متاحة.</p>;

    const widgets = [
        { label: "Clients", value: dashStats.clients_count, bg: "bg-primary", icon: "bi-people-fill" },
        { label: "Projects", value: dashStats.projects_count, bg: "bg-success", icon: "bi-kanban-fill" },
        { label: "العروض (Devis)", value: dashStats.devis_count, bg: "bg-info", icon: "bi-file-earmark-text" },
        { label: "Factures", value: dashStats.invoices_count, bg: "bg-warning", icon: "bi-receipt" },
        { label: "Paiements", value: dashStats.payments_count, bg: "bg-danger", icon: "bi-cash-stack" },
        { label: "Devis non facturés", value: dashStats.devis_non_factures, bg: "bg-secondary", icon: "bi-file-earmark-minus" },
        { label: "Factures non payées", value: dashStats.factures_non_payees, bg: "bg-dark", icon: "bi-exclamation-octagon" },
        { label: "Projets non terminés", value: dashStats.projets_non_termines, bg: "bg-light text-dark", icon: "bi-hourglass-split" },
    ];

    return <>

        <div className="row g-3">
            {widgets.map((w, index) => (
                <div key={index} className="col-xl-3 col-lg-4 col-md-6 col-sm-12">
                    <div className={`card text-white ${w.bg} shadow-sm h-100`}>
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <h6 className="mb-1">{w.label}</h6>
                                <h3 className="fw-bold">{w.value ?? 0}</h3>
                            </div>
                            <i className={`bi ${w.icon} fs-2 opacity-75`}></i>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </>
}
