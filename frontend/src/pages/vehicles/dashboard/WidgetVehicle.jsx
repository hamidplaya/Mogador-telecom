

// WidgetVehicle.jsx

import { useVehicleDashboard } from "../../../context/VehicleDashboardContext";


export default function WidgetVehicle() {
    const { loading, error, vehStats } = useVehicleDashboard();

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (error) return <p className="text-danger">{error}</p>;
    if (!vehStats) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <div className="row clearfix">
            {/* 🛻 معلومات عامة */}
            <div className="col-lg-4 col-md-6 col-sm-12">
                <div className="widget bg-dark">
                    <div className="widget-body">
                        <h6>السيارة</h6>
                        <h5>{vehStats.vehicle} ({vehStats.license_plate})</h5>
                        <small>{vehStats.description}</small>
                    </div>
                </div>
            </div>

            {/* 📊 إجمالي المهام */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-primary">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>عدد المهام</h6>
                            <h2>{vehStats.total_tasks}</h2>
                        </div>
                        <i className="ik ik-list"></i>
                    </div>
                </div>
            </div>

            {/* 🏗️ المشاريع */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-success">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>المشاريع</h6>
                            <h2>{vehStats.total_projects}</h2>
                        </div>
                        <i className="ik ik-briefcase"></i>
                    </div>
                </div>
            </div>

            {/* 👷 الفنيين */}
            <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget bg-warning">
                    <div className="widget-body d-flex justify-content-between">
                        <div className="state">
                            <h6>الفنيون</h6>
                            <h2>{vehStats.total_technicians}</h2>
                        </div>
                        <i className="ik ik-users"></i>
                    </div>
                </div>
            </div>

            {/* ⏱️ الساعات */}
            <div className="col-lg-4 col-md-6 col-sm-12">
                <div className="widget bg-info">
                    <div className="widget-body">
                        <h6>إجمالي الساعات</h6>
                        <h2>{vehStats.total_hours}</h2>
                    </div>
                </div>
            </div>
        </div>
    );
}
