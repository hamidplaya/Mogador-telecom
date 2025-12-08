//FormRow.jsx
export default function FormRow({ label, name, value, onChange, error, type = "text", col = "12", options = [] }) {

   if (type === "select") {
    return (
      <div className={`form-group col-md-${col}`}>
        <label>{label}</label>
        <select className="form-control" name={name} value={value} onChange={onChange}>
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        {error && <div className="text-danger">{error[0]}</div>}
      </div>
    );
  }
  return (
    <div className={`form-group col-md-${col}`}>
      <label>{label}</label>
      <input type={type} className="form-control" name={name} value={value || ""} onChange={onChange} />
      {error && <div className="text-danger">{error[0]}</div>}
    </div>
  );
}
