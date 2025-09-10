// WidgetTechnicien.jsx
import { useTechnicienDashboard } from "../../../context/TechnicienDashboardContext";

export default function WidgetTechnicien() {
    const { loading, error, tchStats } = useTechnicienDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!tchStats) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="row clearfix">

                 {/* ✅ Total Tasks */}
                <div className="col-lg-3 col-md-6 col-sm-12">
                    <div className="widget bg-primary text-white">
                        <div className="widget-body">
                            <h6>Total Tasks</h6>
                            <h2>{tchStats.total_tasks}</h2>
                        </div>
                    </div>
                </div>

                {/* ✅ Total Hours */}
                <div className="col-lg-3 col-md-6 col-sm-12">
                    <div className="widget bg-success text-white">
                        <div className="widget-body">
                            <h6>Total Hours</h6>
                            <h2>{tchStats.total_hours}</h2>
                        </div>
                    </div>
                </div>

                {/* ✅ Total Cost */}
                <div className="col-lg-3 col-md-6 col-sm-12">
                    <div className="widget bg-warning text-white">
                        <div className="widget-body">
                            <h6>Total Cost</h6>
                            <h2>{tchStats.total_cost} DH</h2>
                        </div>
                    </div>
                </div>

                {/* ✅ Vehicles Used */}
                <div className="col-lg-3 col-md-6 col-sm-12">
                    <div className="widget bg-danger text-white">
                        <div className="widget-body">
                            <h6>Vehicles Used</h6>
                            <h2>{tchStats.vehicles_used}</h2>
                        </div>
                    </div>
                </div>

        </div>
    );
}
