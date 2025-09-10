import { Route_Api_Techniciens } from "../../router";
import { axiosClient } from "../../api/axios";
import { useEffect, useState } from "react";

export default function TechnicianAutocomplete({ onSelect, value = "" }) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  //  الحل هنا:
  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  /*const handleChange = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length >= 2) {
      const response = await axiosClient.get(
        `${Route_Api_Techniciens}?search=${encodeURIComponent(value)}&page=1&per_page=200`
      );
      const data = response.data?.data || response.data;
      setResults(Array.isArray(data) ? data : []);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
      setResults([]);
    }
  };*/
    const handleChange = async (e) => {
        const value = e.target.value;
        setQuery(value);

        // ✅ إذا القيمة فارغة، إحذف الاختيار وأخفي القائمة
        if (value.trim() === "") {
            setShowDropdown(false);
            setResults([]);
            onSelect(null); // ← هذا هو المهم
            return;
        }

        // ✅ فقط إذا طول القيمة أكبر أو يساوي 2 يتم البحث
        if (value.length >= 2) {
            try {
                const response = await axiosClient.get(
                        `${Route_Api_Techniciens}?search=${encodeURIComponent(value)}&page=1&per_page=200`
                );
                const data = response.data?.data || response.data;
                setResults(Array.isArray(data) ? data : []);
                setShowDropdown(true);
            } catch (error) {
                setResults([]);
                setShowDropdown(false);
            }
        } else {
            setShowDropdown(false);
            setResults([]);
        }
    };

  const handleSelect = (technician) => {
    setQuery(technician.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(technician);
  };

  return (
    <div className="position-relative col col-sm-5">
      <input
        type="text"
        className="form-control"
        placeholder="Sélectionner un technicien..."
        value={query}
        onChange={handleChange}
      />
      {showDropdown && results.length > 0 && (
        <ul className="list-group position-absolute w-90" style={{ zIndex: 1000 }}>
          {results.map((technician) => (
            <li
              key={technician.id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelect(technician)}
              style={{ cursor: "pointer" }}
            >
              {technician.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
