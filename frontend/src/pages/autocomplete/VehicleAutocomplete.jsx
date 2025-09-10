
import { Route_Api_Vehicles } from "../../router";
import { axiosClient } from "../../api/axios";
import { useEffect, useState } from "react";

export default function VehicleAutocomplete({ onSelect, value = "" }) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  //  الحل هنا:
  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  const handleChange = async (e) => {
    const value = e.target.value;
    setQuery(value);

    // تمرير onChange إلى الأعلى إن وجد
    /*if (onChange) {
        onChange(e);
    }*/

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
            `${Route_Api_Vehicles}?search=${encodeURIComponent(value)}&page=1&per_page=200`
        );
        const data = response.data?.data || response.data;
        setResults(Array.isArray(data) ? data : []);
        setShowDropdown(true);
        } catch (error) {
        console.error("Vehicle search error:", error);
        setResults([]);
        setShowDropdown(false);
        }
    } else {
        setShowDropdown(false);
        setResults([]);
    }
    };

  const handleSelect = (vehicle) => {
    setQuery(vehicle.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(vehicle);
  };

  return (
    <div className="position-relative col col-sm-5">
      <input
        type="text"
        className="form-control"
        placeholder="Sélectionner un véhicule..."
        value={query}
        onChange={handleChange}
      />
      {showDropdown && results.length > 0 && (
        <ul className="list-group position-absolute w-90" style={{ zIndex: 1000 }}>
          {results.map((vehicle) => (
            <li
              key={vehicle.id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelect(vehicle)}
              style={{ cursor: "pointer" }}
            >
              {vehicle.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
