//FuelVouchersWidgets.jsx

export default function FuelVouchersWidgets({ totals, loading }) {
  const {
    totalAmount = 0,
    finishedCount = 0,
    inProgressCount = 0,
    todayCount = 0,
    totalCount = 0,
  } = totals || {};

  return (
    <div className="row mb-3">
      {/* Total bons */}
      <div className="col-md-3 col-sm-6 mb-2">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Nombre total</div>
                <div className="h4 mb-0">{loading ? "..." : totalCount}</div>
              </div>
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                <i className="ik ik-layers"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Montant total */}
      <div className="col-md-3 col-sm-6 mb-2">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Montant total</div>
                <div className="h4 mb-0">
                  {loading ? "..." : `${totalAmount.toFixed(2)} DH`}
                </div>
              </div>
              <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                <i className="ik ik-dollar-sign"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Terminés */}
      <div className="col-md-3 col-sm-6 mb-2">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Terminés</div>
                <div className="h4 mb-0">
                  {loading ? "..." : finishedCount}
                </div>
              </div>
              <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                <i className="ik ik-check"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* En cours aujourd'hui */}
      <div className="col-md-3 col-sm-6 mb-2">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Bons du jour</div>
                <div className="h4 mb-0">
                  {loading ? "..." : todayCount}
                </div>
              </div>
              <div className="rounded-circle bg-warning text-white d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                <i className="ik ik-sun"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
