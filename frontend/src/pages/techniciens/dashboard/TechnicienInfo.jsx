//TechnicienInfo.jsx

export function TechnicienInfo({ TechnicienInfo }) {

    /** ---------- render ---------- */
  return (
    <>
      {TechnicienInfo && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <h5 className="mb-1 text-primary">
                  <i className="ik ik-building"></i> {TechnicienInfo.name}
                </h5>
                <p className="mb-0 text-muted">
                  Tel :<span>{TechnicienInfo?.phone || "—"}</span>

                </p>
                <p className="mb-0 text-muted">
                  Email : <span>{TechnicienInfo?.email || "—"}</span>
                </p>
              </div>
              <div className="text-end">
                <p className="mb-1">
                  <i className="ik ik-calendar"></i>{" "}
                  <strong>Adresse :</strong> {TechnicienInfo.adresse}
                </p>

                <p className="mb-0">
                  <strong>Type :</strong>{" "}
                  <span
                    className={`badge ${
                      TechnicienInfo.type_level === "junior"
                        ? "bg-success"
                        : TechnicienInfo.type_level === "senior"
                        ? "bg-warning"
                        : "bg-secondary"
                    }`}
                  >
                    {TechnicienInfo.type_level}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
