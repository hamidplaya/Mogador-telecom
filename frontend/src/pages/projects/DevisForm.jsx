import { useEffect, useState } from "react";
import { useProjects } from "../../context/ProjectsContext";
import { useDevis } from "../../context/DevisContext";
import { useClientDashboard } from "../../context/ClientDashboarContext";

export default function DevisForm({ projectId, clientId, projectName, onClose }) {

  const generateDevisNumber = ()=> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        return `DEV-${year}${month}-${random}`;
  }
  const { addDevis,refreshProjects } = useProjects();
  const { refreshStats } = useClientDashboard();
  const { refreshDevis } = useDevis();
  const [form, setForm] = useState({
    number: "",
    date: "",
    tva_rate: 20,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const dataToSend = {
      ...form,
      project_id: projectId,
      client_id: clientId,
      name: projectName,
    };
    const { message, errors: apiErrors } = await addDevis(dataToSend);
    if (apiErrors) {
      setErrors(apiErrors);
    } else {
      setErrors({});
      refreshStats()
      refreshDevis()
      refreshProjects()
      onClose(); // أغلق المودال
    }
    setLoading(false);
  };
      // number devis
    useEffect(() => {
        setForm({ ...form, number: generateDevisNumber() });
    }, []);
  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-group">
          <label>Numéro</label>
          <input name="number" value={form.number} onChange={handleChange} className="form-control" />
          {errors.number && <div className="text-danger">{errors.number[0]}</div>}
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" name="date" value={form.date} onChange={handleChange} className="form-control" />
          {errors.date && <div className="text-danger">{errors.date[0]}</div>}
        </div>
        <div className="form-group">
          <label>TVA (%)</label>
          <input name="tva_rate" type="number" value={form.tva_rate} onChange={handleChange} className="form-control" />
          {errors.tva_rate && <div className="text-danger">{errors.tva_rate[0]}</div>}
        </div>
      </div>
      <div className="modal-footer">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Création..." : "Créer"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Annuler
        </button>
      </div>
    </form>
  );
}
