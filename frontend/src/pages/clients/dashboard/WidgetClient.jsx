// WidgetClient.jsx
import { useClientDashboard } from "../../../context/ClientDashboarContext";

export default function WidgetClient() {
    const { loading, error, cltStats } = useClientDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!cltStats) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="row clearfix">
            {/* عدد المشاريع */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-primary">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Projects</h6>
                                <h2>{cltStats.projects_count}</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-box"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* عدد العروض */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-success">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Devis</h6>
                                <h2>{cltStats.devis_count}</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-file-text"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* العروض الموافق عليها */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-warning">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Approuvé</h6>
                                <h2>{cltStats.devis_approved}</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-check"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* العروض المرفوضة */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-danger">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Rejeté</h6>
                                <h2>{cltStats.devis_rejected}</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 💰 إجمالي تكلفة المشاريع */}
            <div className="col-lg-6 col-md-6 col-sm-12">
                <div className="widget bg-info">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Coût total du projet</h6>
                                <h2>{cltStats.total_project_cost.toLocaleString()} MAD</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-briefcase"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 💰 إجمالي قيمة العروض */}
            <div className="col-lg-6 col-md-6 col-sm-12">
                <div className="widget bg-secondary">
                    <div className="widget-body">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="state">
                                <h6>Montant total du devis</h6>
                                <h2>{cltStats.total_devis_amount.toLocaleString()} MAD</h2>
                            </div>
                            <div className="icon">
                                <i className="ik ik-dollar-sign"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
