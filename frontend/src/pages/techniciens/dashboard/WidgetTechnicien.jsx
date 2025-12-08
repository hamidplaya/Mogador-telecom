// WidgetTechnicien.jsx

export default function WidgetTechnicien({widgets,loading}) {

    if (loading) return <p>⏳ جاري تحميل الإحصائيات...</p>;
    if (!widgets) return <p>لا توجد بيانات متاحة.</p>;

    return (
        <>
            {/* ---------------- WIDGETS SECTION ---------------- */}
            <div className="row g-3 mb-3">
                <div className="col-md-3 col-sm-6">
                    <div className="card text-center border-0 shadow-sm p-3 bg-light">
                    <h6 className="text-muted mb-1">📅 مهام اليوم</h6>
                    <h4 className="fw-bold text-primary">{widgets.todayTasks}</h4>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6">
                    <div className="card text-center border-0 shadow-sm p-3 bg-light">
                    <h6 className="text-muted mb-1">🕒 إجمالي الساعات</h6>
                    <h4 className="fw-bold text-success">{widgets.totalHours.toFixed(1)}</h4>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6">
                    <div className="card text-center border-0 shadow-sm p-3 bg-light">
                    <h6 className="text-muted mb-1">💰 التكلفة الإجمالية</h6>
                    <h4 className="fw-bold text-danger">{widgets.totalCost.toLocaleString()} DH</h4>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6">
                    <div className="card text-center border-0 shadow-sm p-3 bg-light">
                    <h6 className="text-muted mb-1">🚗 عدد المركبات</h6>
                    <h4 className="fw-bold text-info">{widgets.totalVehicles}</h4>
                    </div>
                </div>
            </div>

        </>
    );
}
