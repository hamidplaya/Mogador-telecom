import { Route_Api_Clients } from "../../router";
import { axiosClient } from "../../api/axios";
import { useEffect, useState } from "react";

export default function ClientAutocomplete({ onSelect, value = "" }) {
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
        `${Route_Api_Clients}?search=${encodeURIComponent(value)}&page=1&per_page=200`
      );
      const data = response.data?.data || response.data;
      setResults(Array.isArray(data) ? data : []);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
      setResults([]);
    }
  };

  const handleSelect = (client) => {
    setQuery(client.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(client);
  };

  return (
    <div className="position-relative col col-sm-5">
      <input
        type="text"
        className="form-control"
        placeholder="Sélectionner un client..."
        value={query}
        onChange={handleChange}
      />
      {showDropdown && results.length > 0 && (
        <ul className="list-group position-absolute w-90" style={{ zIndex: 1000 }}>
          {results.map((client) => (
            <li
              key={client.id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelect(client)}
              style={{ cursor: "pointer" }}
            >
              {client.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/*export default function ClientAutocomplete({ onSelect, value = "" }) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleChange = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length >= 2) {
      const response = await axiosClient.get( `${Route_Api_Clients}?search=${encodeURIComponent(value)}&page=1&per_page=200`);
      const data = response.data?.data || response.data;
      setResults(Array.isArray(data) ? data : []);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
      setResults([]);
    }
  };

  const handleSelect = (client) => {
    setQuery(client.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(client);
  };

  return (
    <div className="position-relative col col-sm-5">
      <input
        type="text"
        className="form-control"
        placeholder="Sélectionner un client..."
        value={query}
        onChange={handleChange}
      />
      {showDropdown && results.length > 0 && (
        <ul className="list-group position-absolute w-90" style={{ zIndex: 1000 }}>
          {results.map((client) => (
            <li
              key={client.id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelect(client)}
              style={{ cursor: "pointer" }}
            >
              {client.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}*/
