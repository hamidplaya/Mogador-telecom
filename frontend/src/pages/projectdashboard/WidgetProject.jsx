
// WidgetProject.jsx

import { useProjectDashboard } from "../../context/ProjectDashboarContext";


export default function WidgetProject() {
    const { loading, error, prjStats } = useProjectDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!prjStats) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="row clearfix">
            {/* 📊 Devis */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-success">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>Total Devis</h6>
                            <h2>{prjStats.devis_count}</h2>
                        </div>
                        <i className="ik ik-file-text"></i>
                    </div>
                </div>
            </div>

            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-primary">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>Approuvés</h6>
                            <h2>{prjStats.devis_approved}</h2>
                        </div>
                        <i className="ik ik-check"></i>
                    </div>
                </div>
            </div>

            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-danger">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>Rejetés</h6>
                            <h2>{prjStats.devis_rejected}</h2>
                        </div>
                        <i className="ik ik-x"></i>
                    </div>
                </div>
            </div>

            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-warning">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>En attente</h6>
                            <h2>{prjStats.devis_pending}</h2>
                        </div>
                        <i className="ik ik-clock"></i>
                    </div>
                </div>
            </div>

            {/* 💰 Finances */}
            <div className="col-lg-4 col-md-6 col-sm-12">
                <div className="widget bg-info">
                    <div className="widget-body">
                        <h6>Total devis (MAD)</h6>
                        <h2>{prjStats.total_devis_amount.toLocaleString()}</h2>
                    </div>
                </div>
            </div>

            <div className="col-lg-4 col-md-6 col-sm-12">
                <div className="widget bg-secondary">
                    <div className="widget-body">
                        <h6>Coût projet (MAD)</h6>
                        <h2>{prjStats.total_project_cost.toLocaleString()}</h2>
                    </div>
                </div>
            </div>

            <div className="col-lg-4 col-md-6 col-sm-12">
                <div className="widget bg-dark">
                    <div className="widget-body">
                        <h6>Dépenses (MAD)</h6>
                        <h2>{prjStats.total_expenses.toLocaleString()}</h2>
                    </div>
                </div>
            </div>

            {/* ✅ Tasks */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-primary">
                    <div className="widget-body">
                        <h6>Total Tasks</h6>
                        <h2>{prjStats.total_tasks}</h2>
                    </div>
                </div>
            </div>

            <div className="col-lg-12 col-md-12 col-sm-12">
                <div className="widget bg-success">
                    <div className="widget-body">
                        <h6>Bénéfice</h6>
                        <h2>{prjStats.profit.toLocaleString()} MAD</h2>
                    </div>
                </div>
            </div>

            {/* 📊 Progress Devis
            <div className="col-lg-12 col-md-12">
                <div className="card">
                    <div className="card-header">
                        <h6>Répartition des devis (%)</h6>
                    </div>
                    <div className="card-body">
                        <div className="progress" style={{ height: "25px" }}>
                            <div className="progress-bar bg-success" style={{ width: `${prjStats.percent_approved}%` }}>
                                {prjStats.percent_approved}%
                            </div>
                            <div className="progress-bar bg-danger" style={{ width: `${prjStats.percent_rejected}%` }}>
                                {prjStats.percent_rejected}%
                            </div>
                            <div className="progress-bar bg-warning text-dark" style={{ width: `${prjStats.percent_pending}%` }}>
                                {prjStats.percent_pending}%
                            </div>
                        </div>

                        <div className="mt-2 d-flex justify-content-between">
                            <small className="text-success">✔ Approved</small>
                            <small className="text-danger">✖ Rejected</small>
                            <small className="text-warning">⏳ Pending</small>
                        </div>
                    </div>
                </div>
            </div>*/}
        </div>
    );
}
