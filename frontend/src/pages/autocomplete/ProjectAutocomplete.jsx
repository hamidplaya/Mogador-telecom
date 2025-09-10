import { Route_Api_Projects } from "../../router";
import { axiosClient } from "../../api/axios";
import { useEffect, useState } from "react";

export default function ProjectAutocomplete({ onSelect, value = "" }) {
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

    if (value.length >= 2) {
      const response = await axiosClient.get(
        `${Route_Api_Projects}?search=${encodeURIComponent(value)}&page=1&per_page=200`
      );
      const data = response.data?.data || response.data;
      setResults(Array.isArray(data) ? data : []);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
      setResults([]);
    }
  };

  const handleSelect = (project) => {
    setQuery(project.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(project);
  };

  return (
    <div className="position-relative col col-sm-5">
      <input
        type="text"
        className="form-control"
        placeholder="Sélectionner un project..."
        value={query}
        onChange={handleChange}
      />
      {showDropdown && results.length > 0 && (
        <ul className="list-group position-absolute w-90" style={{ zIndex: 1000 }}>
          {results.map((project) => (
            <li
              key={project.id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelect(project)}
              style={{ cursor: "pointer" }}
            >
              {project.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
